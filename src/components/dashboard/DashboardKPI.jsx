
import { useMemo } from "react";
import { motion } from "framer-motion";
import {
  Target,
  CheckCircle2,
  Clock3,
  TrendingUp,
  Layers3,
} from "lucide-react";

import { hitungKPI } from "../../utils/kpiCalculator";
import KPITrendChart from "./KPITrendChart";

const BIDANG = [
  { value: "semua", label: "Semua Bidang" },
  { value: "perizinan", label: "Perizinan" },
  { value: "pengadaan", label: "Pengadaan Tanah" },
  { value: "row", label: "Kompensasi ROW" },
  { value: "sertifikasi", label: "Sertifikasi" },
];

const formatAngka = (value) =>
  new Intl.NumberFormat("id-ID", {
    maximumFractionDigits: 1,
  }).format(Number(value) || 0);

function KPICard({
  title,
  value,
  description,
  icon: Icon,
  color,
  delay,
}) {
  return (
    <motion.article
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, delay }}
      whileHover={{ y: -3 }}
      className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm transition-shadow hover:shadow-md"
    >
      <div className="flex items-start justify-between gap-2">
        <div>
          <p className="text-[11px] font-medium text-slate-500">
            {title}
          </p>
          <p className={`mt-2 text-2xl font-bold tabular-nums ${color}`}>
            {value}
          </p>
        </div>

        <div className={`flex h-10 w-10 items-center justify-center rounded-xl ${color} bg-opacity-10`}>
          <Icon size={19} />
        </div>
      </div>

      <p className="mt-2 text-[10px] text-slate-400">
        {description}
      </p>
    </motion.article>
  );
}

export default function DashboardKPI({
  kpis = [],
  kpiHistory = [],
  projects = [],
  pengadaanByProject = {},
  rowByProject = {},
  sertifikasiByProject = {},
  perizinanByProject = {},
  getPersilProject,
}) {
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

  const ringkasan = useMemo(() => {
    const valid = hasilKPI.filter(
      (item) => item.konfigurasiValid,
    );

    const tercapai = valid.filter(
      (item) => item.tercapai,
    ).length;

    const monitoring = valid.filter(
      (item) => item.status === "Monitoring",
    ).length;

    const rataRata =
      valid.length > 0
        ? valid.reduce(
            (total, item) =>
              total + Math.max(0, item.persentase || 0),
            0,
          ) / valid.length
        : 0;

    return {
      total: valid.length,
      tercapai,
      monitoring,
      rataRata,
    };
  }, [hasilKPI]);

  const [unused] = [null];

  return (
    <section className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <div className="flex items-center gap-2">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-50 text-[#0875D1]">
              <Target size={17} />
            </span>

            <h2 className="text-sm font-bold text-[#18334F]">
              Key Performance Indicator
            </h2>
          </div>

          <p className="mt-1 text-[11px] text-slate-500">
            Ringkasan pencapaian target kinerja seluruh bidang GARIS.
          </p>
        </div>

        <span className="rounded-full bg-blue-50 px-3 py-1.5 text-[10px] font-semibold text-[#0875D1]">
          Data KPI terintegrasi
        </span>
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <KPICard
          title="Total KPI"
          value={ringkasan.total}
          description="KPI dengan konfigurasi valid"
          icon={Layers3}
          color="text-[#0875D1]"
          delay={0.05}
        />

        <KPICard
          title="Target Tercapai"
          value={ringkasan.tercapai}
          description="Termasuk On Target dan Achieve"
          icon={CheckCircle2}
          color="text-emerald-600"
          delay={0.1}
        />

        <KPICard
          title="Dalam Monitoring"
          value={ringkasan.monitoring}
          description="Realisasi belum mencapai target"
          icon={Clock3}
          color="text-amber-600"
          delay={0.15}
        />

        <KPICard
          title="Rata-rata Pencapaian"
          value={`${formatAngka(ringkasan.rataRata)}%`}
          description="Rata-rata persentase realisasi KPI"
          icon={TrendingUp}
          color="text-cyan-600"
          delay={0.2}
        />
      </div>

      <KPITrendChart history={kpiHistory} />
    </section>
  );
}
