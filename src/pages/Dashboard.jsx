import { useEffect, useState, useMemo } from "react";
import { motion } from "framer-motion";
import {
  UtilityPole,
  Wallet,
  CheckCircle2,
  AlertCircle,
  Plus,
  RefreshCw,
  Calendar,
  TrendingUp,
} from "lucide-react";
import { Link, useNavigate } from "react-router-dom";

import { GetProject } from "../api/ProjectService";
import { GetAnggaran } from "../api/AnggaranService";

import SummaryCard from "../components/dashboard/SummaryCard";
import BudgetBreakdown from "../components/dashboard/BudgetBreakdown";
import ProjectDistribution from "../components/dashboard/ProjectDistribution";
import WorkPillars from "../components/dashboard/WorkPillars";
import DashboardTable from "../components/dashboard/DashboardTable";

const currencyFormatter = new Intl.NumberFormat("id-ID", {
  style: "currency",
  currency: "IDR",
  maximumFractionDigits: 0,
});

export default function Dashboard() {
  const navigate = useNavigate();

  const [projects, setProjects] = useState([]);
  const [anggaran, setAnggaran] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");
  const [selectedProjectId, setSelectedProjectId] = useState("ALL");

  // Load Data
  const loadDashboardData = async (isManualRefresh = false) => {
    if (isManualRefresh) setRefreshing(true);
    else setLoading(true);
    setError("");

    try {
      const [projRes, anggRes] = await Promise.allSettled([
        GetProject(),
        GetAnggaran(),
      ]);

      let rawProjects = [];
      if (projRes.status === "fulfilled") {
        const val = projRes.value;
        rawProjects = Array.isArray(val) ? val : val?.data || [];
      } else {
        console.warn("Gagal memuat proyek:", projRes.reason);
      }

      let rawAnggaran = [];
      if (anggRes.status === "fulfilled") {
        const val = anggRes.value;
        rawAnggaran = Array.isArray(val) ? val : val?.data || [];
      } else {
        console.warn("Gagal memuat anggaran:", anggRes.reason);
      }

      // Buat map project
      const pMap = {};
      rawProjects.forEach((p) => {
        const id = p.ProyekId ?? p.proyekId ?? p.id;
        const name = p.NamaProyek ?? p.namaProyek ?? p.nama ?? "";
        if (id !== undefined && id !== null) {
          pMap[String(id)] = name;
        }
      });

      // Normalisasi anggaran dengan NamaProyek
      const normalizedAnggaran = rawAnggaran.map((item) => ({
        ...item,
        id: item.id ?? item.AnggaranId ?? item.Id,
        NamaProyek:
          (item.ProyekId !== undefined && item.ProyekId !== null
            ? pMap[String(item.ProyekId)]
            : undefined) ??
          item.NamaProyek ??
          item.namaProyek ??
          "—",
      }));

      setProjects(rawProjects);
      setAnggaran(normalizedAnggaran);
    } catch (err) {
      console.error("Error dashboard data:", err);
      setError("Sebagian data gagal disinkronkan dari server backend.");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    loadDashboardData();
  }, []);

  // Filtered data based on selected project
  const filteredAnggaran = useMemo(() => {
    if (selectedProjectId === "ALL") return anggaran;
    return anggaran.filter(
      (a) => String(a.ProyekId) === String(selectedProjectId),
    );
  }, [anggaran, selectedProjectId]);

  // Project Types count
  const suttCount = projects.filter((p) => p.Jenis === "SUTT").length;
  const giCount = projects.filter((p) => p.Jenis === "GI").length;
  const pembangkitCount = projects.filter(
    (p) => p.Jenis === "Pembangkit",
  ).length;

  // Financial Stats
  const totalRencana = useMemo(() => {
    return filteredAnggaran.reduce(
      (sum, item) => sum + Number(item.RencanaAnggaran || 0),
      0,
    );
  }, [filteredAnggaran]);

  const totalRealisasi = useMemo(() => {
    return filteredAnggaran.reduce(
      (sum, item) => sum + Number(item.Realisasi || 0),
      0,
    );
  }, [filteredAnggaran]);

  const sisaAnggaran = Math.max(0, totalRencana - totalRealisasi);
  const serapanPercentage =
    totalRencana > 0 ? (totalRealisasi / totalRencana) * 100 : 0;

  // Bidang Stats aggregation
  const bidangStatsMap = useMemo(() => {
    const map = {
      Perizinan: { rencana: 0, realisasi: 0, count: 0 },
      "Pengadaan Tanah": { rencana: 0, realisasi: 0, count: 0 },
      "Kompensasi ROW": { rencana: 0, realisasi: 0, count: 0 },
      Sertifikasi: { rencana: 0, realisasi: 0, count: 0 },
    };

    filteredAnggaran.forEach((item) => {
      const bidangKey = item.Bidang?.trim();
      if (bidangKey && map[bidangKey]) {
        map[bidangKey].rencana += Number(item.RencanaAnggaran || 0);
        map[bidangKey].realisasi += Number(item.Realisasi || 0);
        map[bidangKey].count += 1;
      }
    });

    return map;
  }, [filteredAnggaran]);

  const bidangStatsArray = useMemo(() => {
    return Object.entries(bidangStatsMap).map(([bidang, stats]) => ({
      bidang,
      ...stats,
    }));
  }, [bidangStatsMap]);

  // Perizinan Matrix aggregation
  const perizinanStats = useMemo(() => {
    const stats = {};
    projects.forEach((p) => {
      const izin = p.Perizinan?.trim() || "Belum Diidentifikasi";
      stats[izin] = (stats[izin] || 0) + 1;
    });
    return stats;
  }, [projects]);

  // Tanggal Hari Ini dalam Bahasa Indonesia
  const currentDate = new Intl.DateTimeFormat("id-ID", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(new Date());

  return (
    <div className="space-y-4 pb-8">
      {/* Dashboard Hero — PLN Blue */}
      <section className="relative isolate overflow-hidden rounded-xl bg-[#0875D1] p-5 lg:p-6 text-white">
        {/* Subtle background pattern */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 -z-10 opacity-30"
          style={{
            backgroundImage: `
              radial-gradient(circle at 82% 18%, rgba(75, 220, 230, 0.42), transparent 27%),
              repeating-linear-gradient(
                135deg,
                transparent 0px,
                transparent 30px,
                rgba(255,255,255,0.07) 31px,
                transparent 32px
              )
            `,
          }}
        />

        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-12 -top-20 -z-10 h-64 w-64 rounded-full border border-white/15"
        />

        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-2 -top-10 -z-10 h-44 w-44 rounded-full border border-white/10"
        />

        <div className="relative flex flex-col xl:flex-row xl:items-start xl:justify-between gap-5">
          <div className="max-w-2xl">
            <div className="inline-flex items-center gap-2 text-[11px] font-medium text-blue-100">
              <Calendar size={14} />
              <span>{currentDate}</span>
            </div>

            <h2 className="mt-2 text-xl lg:text-2xl font-bold tracking-tight text-white">
              Dashboard Monitoring Proyek
            </h2>

            <p className="mt-1.5 text-xs sm:text-sm leading-relaxed text-blue-100">
              Ringkasan capaian bidang pekerjaan, lintas seluruh proyek SUTT dan
              GI.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => loadDashboardData(true)}
              disabled={refreshing || loading}
              title="Perbarui Data"
              className="inline-flex items-center gap-2 rounded-lg border border-white/25 bg-white/10 px-3 py-2 text-xs font-semibold text-white transition-colors hover:bg-white/20 disabled:opacity-50"
            >
              <RefreshCw
                size={14}
                className={refreshing ? "animate-spin" : ""}
              />
              Refresh
            </button>

            <Link
              to="/proyek"
              className="inline-flex items-center gap-2 rounded-lg bg-white px-3.5 py-2 text-xs font-semibold text-[#0875D1] transition-colors hover:bg-blue-50"
            >
              <Plus size={14} />
              Input Proyek
            </Link>

            <Link
              to="/anggaran"
              className="inline-flex items-center gap-2 rounded-lg bg-[#29B9C8] px-3.5 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#20A9B8]"
            >
              <Wallet size={14} />
              Input Anggaran
            </Link>
          </div>
        </div>

        {/* Project Filter */}
        <div className="relative mt-5 flex flex-col gap-2 border-t border-white/20 pt-4 sm:flex-row sm:items-center">
          <label
            htmlFor="dashboard-project-filter"
            className="shrink-0 text-xs font-semibold text-blue-100"
          >
            Filter Fokus Proyek
          </label>

          <select
            id="dashboard-project-filter"
            value={selectedProjectId}
            onChange={(e) => setSelectedProjectId(e.target.value)}
            className="w-full sm:w-auto min-w-[220px] rounded-lg border border-white/25 bg-white/10 px-3 py-2 text-xs font-medium text-white outline-none transition-colors focus:border-white/60 focus:ring-2 focus:ring-white/20"
          >
            <option value="ALL" className="text-slate-800">
              Semua Proyek (Konsolidasi Keseluruhan)
            </option>

            {projects.map((p) => {
              const id = p.ProyekId ?? p.proyekId ?? p.id;

              return (
                <option key={id} value={id} className="text-slate-800">
                  {p.NamaProyek || `Proyek #${id}`} ({p.Jenis})
                </option>
              );
            })}
          </select>
        </div>
      </section>

      {error && (
        <div className="p-4 rounded-xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800 flex items-center gap-3 text-amber-800 dark:text-amber-300 text-xs">
          <AlertCircle size={18} className="shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* KPI Summary Cards */}
      <section className="space-y-3">
        <h3 className="text-sm font-bold text-[#18334F]">Ringkasan Kinerja</h3>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          <SummaryCard
            title="Total Proyek"
            value={projects.length}
            subtitle={`${suttCount} SUTT, ${giCount} GI, ${pembangkitCount} Pembangkit`}
            badgeType="info"
            colorVariant="cyan"
            icon={<UtilityPole size={24} />}
            onClick={() => navigate("/proyek")}
            delay={0.05}
          />

          <SummaryCard
            title="Pagu Rencana Anggaran"
            value={currencyFormatter.format(totalRencana)}
            subtitle={
              selectedProjectId === "ALL"
                ? "Akumulasi seluruh proyek"
                : "Pagu proyek terpilih"
            }
            badgeType="neutral"
            colorVariant="blue"
            icon={<Wallet size={24} />}
            onClick={() => navigate("/anggaran")}
            delay={0.1}
          />

          <SummaryCard
            title="Total Realisasi Serapan"
            value={currencyFormatter.format(totalRealisasi)}
            subtitle={`Terserap ${serapanPercentage.toFixed(1)}% dari pagu`}
            progress={serapanPercentage}
            badgeType={serapanPercentage >= 80 ? "success" : "warning"}
            colorVariant="green"
            icon={<TrendingUp size={24} />}
            onClick={() => navigate("/anggaran")}
            delay={0.15}
          />

          <SummaryCard
            title="Sisa Anggaran Tersedia"
            value={currencyFormatter.format(sisaAnggaran)}
            subtitle="Cadangan alokasi belanja"
            badgeType="neutral"
            colorVariant="amber"
            icon={<CheckCircle2 size={24} />}
            onClick={() => navigate("/anggaran")}
            delay={0.2}
          />
        </div>
      </section>
      {/* Visual Analytics Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7">
          <BudgetBreakdown
            bidangStats={bidangStatsArray}
            totalRencana={totalRencana}
            totalRealisasi={totalRealisasi}
          />
        </div>

        <div className="lg:col-span-5">
          <ProjectDistribution
            totalProjects={projects.length}
            suttCount={suttCount}
            giCount={giCount}
            pembangkitCount={pembangkitCount}
            perizinanStats={perizinanStats}
          />
        </div>
      </div>

      {/* 4 Core Pillars of Work */}
      <WorkPillars bidangStatsMap={bidangStatsMap} />

      {/* Interactive Tables: Projects & Budget */}
      <DashboardTable
        projects={projects}
        anggaran={filteredAnggaran}
        loading={loading}
      />
    </div>
  );
}
