
import { useMemo } from "react";
import { motion } from "framer-motion";
import {
  FolderKanban,
  Activity,
  AlertTriangle,
  CheckCircle2,
  CalendarDays,
  ArrowUpRight,
  Target,
  TrendingUp,
} from "lucide-react";
import { Link } from "react-router-dom";

import { useProjectData } from "../context/ProjectDataContext";
import { hitungProgresIzin } from "../data-dumy/datadumyperizinan";
import { hitungKPI } from "../utils/kpiCalculator";
import electricalHero from "../assets/Electrical.jpg";

import SummaryCard from "../components/dashboard/SummaryCard";
import DashboardTable from "../components/dashboard/DashboardTable";
import BudgetBreakdown from "../components/dashboard/BudgetBreakdown";
import DashboardAttention from "../components/dashboard/DashboardAttention";
import DashboardActivity from "../components/dashboard/DashboardActivity";

const getProjectId = (project) =>
  String(project?.ProyekId ?? project?.proyekId ?? project?.id ?? "");

const getProjectType = (type = "") => {
  const value = String(type).toLowerCase();

  if (value.includes("sutt") || value.includes("saluran udara")) {
    return "SUTT";
  }

  if (value === "gi" || value.includes("gardu induk")) {
    return "GI";
  }

  if (value.includes("pembangkit")) {
    return "Pembangkit";
  }

  return type || "Lainnya";
};

const getStageProgress = (stages = []) => {
  if (!Array.isArray(stages) || stages.length === 0) return 0;

  const completed = stages.filter((stage) => {
    const status = String(stage?.status || "").toLowerCase();

    return (
      status === "completed" ||
      status === "selesai" ||
      status === "complete"
    );
  }).length;

  return Math.round((completed / stages.length) * 100);
};

// Perizinan menggunakan fungsi progres resmi dari data dummy.
// Fungsi ini membaca tahapAktif berdasarkan jenis izin masing-masing.
const getPermitProgress = (permit) => {
  if (!permit || permit.digunakan === false) return 0;

  if (String(permit.status || "").toLowerCase() === "nonaktif") {
    return 0;
  }

  return hitungProgresIzin(permit);
};

const getFieldProgress = (projectId, context) => {
  const {
    pengadaanByProject,
    rowByProject,
    sertifikasiByProject,
    perizinanByProject,
  } = context;

  const pengadaan = pengadaanByProject?.[projectId];
  const row = rowByProject?.[projectId];
  const sertifikasi = sertifikasiByProject?.[projectId];
  const perizinan = perizinanByProject?.[projectId];

  const permitList = Array.isArray(perizinan?.daftarIzin)
    ? perizinan.daftarIzin.filter(
        (permit) =>
          permit?.digunakan !== false &&
          String(permit?.status || "").toLowerCase() !== "nonaktif",
      )
    : [];

  const permitProgress =
    permitList.length > 0
      ? Math.round(
          permitList.reduce(
            (total, permit) => total + getPermitProgress(permit),
            0,
          ) / permitList.length,
        )
      : 0;

  return {
    perizinan: permitProgress,
    pengadaan: getStageProgress(pengadaan?.tahapan),
    row: getStageProgress(row?.tahapan),
    sertifikasi: getStageProgress(sertifikasi?.tahapan),
  };
};

const getAmount = (...values) => {
  for (const value of values) {
    if (value === null || value === undefined || value === "") continue;

    const amount = Number(value);
    if (Number.isFinite(amount)) return amount;
  }

  return 0;
};

const formatNumber = (value) =>
  new Intl.NumberFormat("id-ID", {
    maximumFractionDigits: 0,
  }).format(value || 0);

const MONTH_LABELS = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "Mei",
  "Jun",
  "Jul",
  "Agu",
  "Sep",
  "Okt",
  "Nov",
  "Des",
];

const getHistoryDate = (entry) => {
  const value =
    entry?.tanggalPencapaian ||
    entry?.tanggal ||
    entry?.createdAt ||
    entry?.updatedAt;

  if (!value) return null;

  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? null : date;
};

function DashboardKPI({ ringkasan }) {
  const cards = [
    {
      label: "Total KPI",
      value: ringkasan.total,
      description: "Seluruh KPI terdaftar",
      icon: Target,
      iconClass: "bg-blue-50 text-[#0875D1]",
    },
    {
      label: "Target Tercapai",
      value: ringkasan.tercapai,
      description: "KPI telah mencapai target",
      icon: CheckCircle2,
      iconClass: "bg-emerald-50 text-emerald-600",
    },
    {
      label: "Dalam Monitoring",
      value: ringkasan.monitoring,
      description: "Realisasi belum mencapai target",
      icon: Activity,
      iconClass: "bg-amber-50 text-amber-600",
    },
    {
      label: "Rata-rata Pencapaian",
      value: `${ringkasan.persentase.toFixed(1)}%`,
      description: "Persentase KPI yang tercapai",
      icon: TrendingUp,
      iconClass: "bg-cyan-50 text-cyan-700",
    },
  ];

  return (
    <section className="space-y-3">
      <div className="flex items-center justify-between gap-3">
        <div>
          <h2 className="text-sm font-bold text-[#18334F]">
            Key Performance Indicator
          </h2>
          <p className="mt-0.5 text-[11px] text-slate-500">
            Ringkasan pencapaian target kinerja proyek.
          </p>
        </div>

        <Link
          to="/kpi"
          className="inline-flex shrink-0 items-center gap-1.5 rounded-lg border border-blue-100 bg-blue-50 px-3 py-2 text-[10px] font-semibold text-[#0875D1] transition hover:bg-blue-100"
        >
          Lihat KPI
          <ArrowUpRight size={13} />
        </Link>
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {cards.map((item, index) => {
          const Icon = item.icon;

          return (
            <motion.div
              key={item.label}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.25, delay: index * 0.04 }}
              className="rounded-xl border border-slate-200 bg-white p-3.5 shadow-sm"
            >
              <div className="flex items-center justify-between gap-2">
                <p className="text-[11px] font-medium text-slate-500">
                  {item.label}
                </p>
                <span
                  className={`flex h-8 w-8 items-center justify-center rounded-lg ${item.iconClass}`}
                >
                  <Icon size={16} />
                </span>
              </div>

              <p className="mt-2 text-2xl font-bold tabular-nums text-[#18334F]">
                {item.value}
              </p>

              <p className="mt-1 text-[10px] text-slate-400">
                {item.description}
              </p>
            </motion.div>
          );
        })}
      </div>
    </section>
  );
}

function KPITrendChart({ history }) {
  const monthlyData = useMemo(() => {
    const currentYear = new Date().getFullYear();

    const data = MONTH_LABELS.map((label, index) => ({
      month: label,
      monthIndex: index,
      total: 0,
    }));

    if (!Array.isArray(history)) return data;

    history.forEach((entry) => {
      if (
        !["on-target", "achieve-terlambat", "manual-achieve"].includes(
          entry?.event,
        )
      ) {
        return;
      }

      const date = getHistoryDate(entry);
      if (!date || date.getFullYear() !== currentYear) return;

      data[date.getMonth()].total += 1;
    });

    return data;
  }, [history]);

  const maxValue = Math.max(
    1,
    ...monthlyData.map((item) => item.total),
  );

  const totalPencapaian = monthlyData.reduce(
    (total, item) => total + item.total,
    0,
  );

  return (
    <section className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h3 className="text-sm font-bold text-[#18334F]">
            Tren Pencapaian KPI
          </h3>
          <p className="mt-0.5 text-[11px] text-slate-500">
            Jumlah peristiwa pencapaian KPI sepanjang tahun{" "}
            {new Date().getFullYear()}.
          </p>
        </div>

        <div className="rounded-lg bg-blue-50 px-3 py-2">
          <p className="text-[9px] font-medium text-slate-500">
            Total pencapaian
          </p>
          <p className="text-lg font-bold tabular-nums text-[#0875D1]">
            {totalPencapaian}
          </p>
        </div>
      </div>

      <div className="mt-5 flex h-44 items-end gap-1.5 sm:gap-3">
        {monthlyData.map((item) => {
          const height =
            item.total > 0
              ? Math.max((item.total / maxValue) * 100, 5)
              : 0;

          return (
            <div
              key={item.month}
              className="flex h-full min-w-0 flex-1 flex-col items-center justify-end gap-2"
            >
              <div className="flex h-full w-full items-end justify-center">
                <div className="flex h-full w-full max-w-9 flex-col justify-end">
                  {item.total > 0 && (
                    <span className="mb-1 text-center text-[9px] font-semibold tabular-nums text-slate-500">
                      {item.total}
                    </span>
                  )}

                  <motion.div
                    initial={{ height: 0 }}
                    animate={{ height: `${height}%` }}
                    transition={{ duration: 0.45, ease: "easeOut" }}
                    className="w-full rounded-t-md bg-gradient-to-t from-[#0875D1] to-cyan-400"
                    title={`${item.month}: ${item.total} pencapaian`}
                  />
                </div>
              </div>

              <span className="text-[9px] font-medium text-slate-400">
                {item.month}
              </span>
            </div>
          );
        })}
      </div>

      {totalPencapaian === 0 && (
        <p className="mt-2 text-center text-[10px] text-slate-400">
          Belum ada riwayat pencapaian KPI pada tahun ini.
        </p>
      )}

      <div className="mt-3 flex items-center gap-2 border-t border-slate-100 pt-3">
        <span className="h-2 w-2 rounded-sm bg-[#0875D1]" />
        <span className="text-[10px] text-slate-500">
          Jumlah pencapaian KPI per bulan
        </span>
      </div>
    </section>
  );
}

export default function Dashboard() {
  const {
    projects = [],
    pengadaanByProject = {},
    rowByProject = {},
    sertifikasiByProject = {},
    perizinanByProject = {},
    anggaranOperasional = {},
    getStatusArsipProject,
    kpis = [],
    kpiHistory = [],
    getPersilProject,
  } = useProjectData();

  const currentDate = new Intl.DateTimeFormat("id-ID", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(new Date());

  const dashboardProjects = useMemo(() => {
    return projects.map((project) => {
      const id = getProjectId(project);

      const bidang = getFieldProgress(id, {
        pengadaanByProject,
        rowByProject,
        sertifikasiByProject,
        perizinanByProject,
      });

      const progressTotal = Math.round(
        (
          bidang.perizinan +
          bidang.pengadaan +
          bidang.row +
          bidang.sertifikasi
        ) / 4,
      );

      const statusArsip = getStatusArsipProject?.(id) || "aktif";

      return {
        ...project,
        dashboardId: id,
        dashboardType: getProjectType(project.Jenis || project.jenis),
        bidangProgress: bidang,
        progressTotal,
        statusArsip,
        dashboardStatus: statusArsip === "arsip" ? "Selesai" : "Aktif",
      };
    });
  }, [
    projects,
    pengadaanByProject,
    rowByProject,
    sertifikasiByProject,
    perizinanByProject,
    getStatusArsipProject,
  ]);

  const activeProjects = useMemo(
    () =>
      dashboardProjects.filter(
        (project) => project.statusArsip !== "arsip",
      ),
    [dashboardProjects],
  );

  const completedProjects = useMemo(
    () =>
      dashboardProjects.filter(
        (project) => project.statusArsip === "arsip",
      ),
    [dashboardProjects],
  );

  // Perhitungan KPI mengikuti calculator resmi yang digunakan halaman KPI.
  const contextKPI = useMemo(
    () => ({
      projects,
      pengadaanByProject,
      rowByProject,
      sertifikasiByProject,
      perizinanByProject,
      getPersilProject,
      kpiHistory,
    }),
    [
      projects,
      pengadaanByProject,
      rowByProject,
      sertifikasiByProject,
      perizinanByProject,
      getPersilProject,
      kpiHistory,
    ],
  );

  const hasilKPI = useMemo(
    () =>
      kpis.map((item) => hitungKPI(item, contextKPI)),
    [kpis, contextKPI],
  );

  const ringkasanKPI = useMemo(() => {
    const total = hasilKPI.length;
    const tercapai = hasilKPI.filter(
      (item) => item.tercapai,
    ).length;

    const monitoring = hasilKPI.filter(
      (item) => item.status === "Monitoring",
    ).length;

    return {
      total,
      tercapai,
      monitoring,
      persentase:
        total > 0
          ? (tercapai / total) * 100
          : 0,
    };
  }, [hasilKPI]);

  const budgetItems = Array.isArray(anggaranOperasional?.monthlyItems)
    ? anggaranOperasional.monthlyItems
    : [];

  const persekotEntries = (
    Array.isArray(anggaranOperasional?.persekotEntries)
      ? anggaranOperasional.persekotEntries
      : []
  ).filter(
    (entry) => !entry?.deletedAt && entry?.isDeleted !== true,
  );

  const budgetSummary = useMemo(() => {
    const totalRencana = budgetItems.reduce(
      (total, item) =>
        total + Math.max(0, getAmount(item?.estimatedBudget)),
      0,
    );

    const totalRealisasi = persekotEntries.reduce(
      (total, entry) =>
        total +
        Math.max(
          0,
          getAmount(
            entry?.realizationAmount,
            entry?.realisasi,
            entry?.Realisasi,
          ),
        ),
      0,
    );

    return {
      totalRencana,
      totalRealisasi,
      selisih: totalRencana - totalRealisasi,
      persentase:
        totalRencana > 0
          ? (totalRealisasi / totalRencana) * 100
          : 0,
    };
  }, [budgetItems, persekotEntries]);

  const bidangBudgetStats = useMemo(() => {
    const bidang = {
      perizinan: {
        bidang: "Perizinan",
        rencana: 0,
        realisasi: 0,
      },
      pengadaan: {
        bidang: "Pengadaan Tanah",
        rencana: 0,
        realisasi: 0,
      },
      row: {
        bidang: "Kompensasi ROW",
        rencana: 0,
        realisasi: 0,
      },
      sertifikasi: {
        bidang: "Sertifikasi",
        rencana: 0,
        realisasi: 0,
      },
    };

    budgetItems.forEach((item) => {
      const key = String(item?.bidangKey || "").toLowerCase();

      if (!bidang[key]) return;

      bidang[key].rencana += Math.max(
        0,
        getAmount(item?.estimatedBudget),
      );
    });

    persekotEntries.forEach((entry) => {
      const key = String(entry?.bidangKey || "").toLowerCase();

      if (!bidang[key]) return;

      bidang[key].realisasi += Math.max(
        0,
        getAmount(
          entry?.realizationAmount,
          entry?.realisasi,
          entry?.Realisasi,
        ),
      );
    });

    return Object.values(bidang);
  }, [budgetItems, persekotEntries]);

  const attentionItems = useMemo(() => {
    const items = [];

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    budgetItems.forEach((item) => {
      if (!item) return;

      const deadline = item.confirmationDeadline || "";
      const deadlineDate = deadline
        ? new Date(`${deadline}T00:00:00`)
        : null;

      const isOverdue =
        item.deadlineStatus === "OVERDUE" ||
        (
          deadlineDate &&
          !Number.isNaN(deadlineDate.getTime()) &&
          deadlineDate < today
        );

      if (
        isOverdue &&
        String(item.followUpStatus || "").toUpperCase() !== "COMPLETED"
      ) {
        items.push({
          id: `budget-${item.id}`,
          title: item.activityName || "Aktivitas anggaran",
          project: item.projectName || "Proyek belum dipetakan",
          detail: "Batas konfirmasi rencana anggaran telah terlewati.",
          category: "Anggaran",
          date: deadline,
          severity: "warning",
          link: "/anggaran",
        });
      }
    });

    persekotEntries.forEach((entry) => {
      const approvalStatus = String(
        entry?.approvalStatus || entry?.status || "",
      ).toUpperCase();

      if (approvalStatus === "WAITING_APPROVAL") {
        items.push({
          id: `approval-${entry.id}`,
          title:
            entry.activityName ||
            entry.stageName ||
            "Persekot Dinas",
          project: entry.projectName || "Proyek",
          detail: "Transaksi menunggu persetujuan Admin.",
          category: "Persetujuan",
          date: entry.updatedAt || entry.createdAt || "",
          severity: "info",
          link: "/anggaran",
        });
      }
    });

    return items.sort((a, b) => {
      const dateA = a.date ? new Date(a.date).getTime() : 0;
      const dateB = b.date ? new Date(b.date).getTime() : 0;

      return dateA - dateB;
    });
  }, [budgetItems, persekotEntries]);

  const activityItems = useMemo(() => {
    const items = [];

    const addHistory = (history = [], projectName, category) => {
      if (!Array.isArray(history)) return;

      history.forEach((entry, index) => {
        items.push({
          id: `${category}-${entry?.id || index}`,
          title:
            entry?.tahap ||
            entry?.tahapNama ||
            entry?.jenisIzin ||
            entry?.catatan ||
            "Pembaruan pekerjaan",
          project: projectName || "Proyek",
          detail:
            entry?.catatan ||
            entry?.author ||
            "Pembaruan data bidang.",
          category,
          date:
            entry?.tanggal ||
            entry?.updatedAt ||
            entry?.createdAt ||
            "",
        });
      });
    };

    dashboardProjects.forEach((project) => {
      const id = project.dashboardId;
      const namaProyek = project.NamaProyek;

      addHistory(
        pengadaanByProject?.[id]?.riwayat,
        namaProyek,
        "Pengadaan Tanah",
      );

      addHistory(
        rowByProject?.[id]?.riwayat,
        namaProyek,
        "Kompensasi ROW",
      );

      addHistory(
        sertifikasiByProject?.[id]?.riwayat,
        namaProyek,
        "Sertifikasi",
      );

      addHistory(
        perizinanByProject?.[id]?.riwayatUpdate,
        namaProyek,
        "Perizinan",
      );
    });

    (anggaranOperasional?.auditLogs || []).forEach(
      (entry, index) => {
        items.push({
          id: `budget-log-${entry?.id || index}`,
          title:
            entry?.action ||
            entry?.title ||
            "Aktivitas anggaran",
          project:
            entry?.projectName ||
            "Anggaran Operasional",
          detail:
            entry?.description ||
            entry?.note ||
            entry?.action ||
            "",
          category: "Anggaran",
          date:
            entry?.createdAt ||
            entry?.tanggal ||
            "",
        });
      },
    );

    budgetItems.forEach((entry) => {
      if (!entry?.updatedAt) return;

      items.push({
        id: `budget-item-${entry.id}`,
        title:
          entry.activityName ||
          "Pembaruan rencana anggaran",
        project:
          entry.projectName ||
          "Proyek belum dipetakan",
        detail: "Aktivitas rencana anggaran diperbarui.",
        category: "Anggaran",
        date: entry.updatedAt,
      });
    });

    return items
      .filter(
        (item) =>
          item.date &&
          !Number.isNaN(new Date(item.date).getTime()),
      )
      .sort(
        (a, b) =>
          new Date(b.date).getTime() -
          new Date(a.date).getTime(),
      )
      .slice(0, 8);
  }, [
    dashboardProjects,
    pengadaanByProject,
    rowByProject,
    sertifikasiByProject,
    perizinanByProject,
    anggaranOperasional,
    budgetItems,
  ]);

  const stats = [
    {
      title: "Total Proyek",
      value: dashboardProjects.length,
      subtitle: "Seluruh proyek terdaftar",
      icon: <FolderKanban size={21} />,
      colorVariant: "blue",
      badge: "Semua proyek",
      badgeType: "info",
      delay: 0.05,
      onClick: () => {
        window.location.href = "/proyek";
      },
    },
    {
      title: "Proyek Aktif",
      value: activeProjects.length,
      subtitle: "Masih dalam pelaksanaan",
      icon: <Activity size={21} />,
      colorVariant: "cyan",
      badge: "Berjalan",
      badgeType: "info",
      delay: 0.1,
      onClick: () => {
        document
          .getElementById("monitoring-proyek")
          ?.scrollIntoView({ behavior: "smooth" });
      },
    },
    {
      title: "Perlu Perhatian",
      value: attentionItems.length,
      subtitle: "Tindak lanjut operasional",
      icon: <AlertTriangle size={21} />,
      colorVariant: "amber",
      badge: attentionItems.length > 0 ? "Perlu tinjauan" : "Terkendali",
      badgeType: attentionItems.length > 0 ? "warning" : "success",
      delay: 0.15,
      onClick: () => {
        document
          .getElementById("pekerjaan-perhatian")
          ?.scrollIntoView({ behavior: "smooth" });
      },
    },
    {
      title: "Proyek Selesai",
      value: completedProjects.length,
      subtitle: "Selesai atau diarsipkan",
      icon: <CheckCircle2 size={21} />,
      colorVariant: "green",
      badge: "Arsip",
      badgeType: "success",
      delay: 0.2,
      onClick: () => {
        document
          .getElementById("monitoring-proyek")
          ?.scrollIntoView({ behavior: "smooth" });
      },
    },
  ];

  return (
    <div className="space-y-5 pb-8">
      <motion.section
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45, ease: "easeOut" }}
        className="relative isolate min-h-[220px] overflow-hidden rounded-2xl bg-[#075B91] shadow-lg shadow-blue-950/10"
        style={{
          backgroundImage: `linear-gradient(90deg, rgba(3,48,78,.92) 0%, rgba(3,69,105,.78) 48%, rgba(3,69,105,.18) 100%), url(${electricalHero})`,
          backgroundSize: "cover",
          backgroundPosition: "center",
        }}
      >
        <div className="absolute inset-0 -z-10 bg-gradient-to-r from-[#063A60]/30 to-transparent" />

        <div className="relative flex min-h-[220px] flex-col justify-between gap-6 p-5 sm:p-7 lg:flex-row lg:items-end">
          <div className="max-w-2xl">
            <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3 py-1.5 text-[11px] font-medium text-blue-50 backdrop-blur-sm">
              <CalendarDays size={13} />
              {currentDate}
            </div>

            <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-cyan-200">
              GARIS · Monitoring Proyek
            </p>

            <h1 className="mt-2 text-2xl font-bold tracking-tight text-white sm:text-3xl">
              Dashboard Utama
            </h1>

            <p className="mt-2 max-w-xl text-xs leading-relaxed text-blue-50/90 sm:text-sm">
              Pusat monitoring operasional proyek SUTT, Gardu Induk,
              dan Pembangkit. Pantau progres bidang, pekerjaan, dan
              anggaran dalam satu tampilan.
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            <Link
              to="/proyek"
              className="inline-flex items-center gap-2 rounded-lg bg-white px-3.5 py-2.5 text-xs font-bold text-[#0875D1] shadow-sm transition hover:-translate-y-0.5 hover:bg-blue-50"
            >
              <FolderKanban size={15} />
              Semua Proyek
              <ArrowUpRight size={13} />
            </Link>

            <Link
              to="/anggaran"
              className="inline-flex items-center gap-2 rounded-lg border border-white/30 bg-white/10 px-3.5 py-2.5 text-xs font-semibold text-white backdrop-blur-sm transition hover:bg-white/20"
            >
              Anggaran
              <ArrowUpRight size={13} />
            </Link>
          </div>
        </div>
      </motion.section>

      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-sm font-bold text-[#18334F]">
              Ringkasan Operasional
            </h2>
            <p className="mt-0.5 text-[11px] text-slate-500">
              Kondisi terkini seluruh proyek GARIS
            </p>
          </div>

          <span className="rounded-full bg-blue-50 px-2.5 py-1 text-[10px] font-semibold text-[#0875D1]">
            Data terintegrasi
          </span>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
          {stats.map((item) => (
            <SummaryCard key={item.title} {...item} />
          ))}
        </div>
      </section>

      {/* Ringkasan KPI dan tren pencapaian */}
      <DashboardKPI ringkasan={ringkasanKPI} />

      <KPITrendChart history={kpiHistory} />

      <section
        id="monitoring-proyek"
        className="scroll-mt-5"
      >
        <DashboardTable
          projects={dashboardProjects}
          loading={false}
        />
      </section>

      <section className="grid grid-cols-1 gap-4 xl:grid-cols-2">
        <div
          id="pekerjaan-perhatian"
          className="scroll-mt-5"
        >
          <DashboardAttention items={attentionItems} />
        </div>

        <BudgetBreakdown
          bidangStats={bidangBudgetStats}
          totalRencana={budgetSummary.totalRencana}
          totalRealisasi={budgetSummary.totalRealisasi}
        />
      </section>

      <DashboardActivity items={activityItems} />
    </div>
  );
}
