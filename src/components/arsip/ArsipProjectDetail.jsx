import { AnimatePresence, motion } from "framer-motion";
import {
  Archive,
  RotateCcw,
  MapPinned,
  Route,
  Award,
  FileText,
  CalendarDays,
  CheckCircle2,
  Clock3,
  ArrowUpRight,
} from "lucide-react";

import ProjectLogo from "../../assets/logo/ProjectLogo";
import ArsipEmptyState from "./ArsipEmptyState";

const ICONS = {
  pengadaan: MapPinned,
  row: Route,
  sertifikasi: Award,
  perizinan: FileText,
};

const formatTanggal = (tanggal) => {
  if (!tanggal) return "-";

  const date = new Date(tanggal);

  if (Number.isNaN(date.getTime())) return "-";

  return new Intl.DateTimeFormat("id-ID", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(date);
};

export default function ArsipProjectDetail({
  project,
  onArchive,
  onRestore,
  onOpenField,
}) {
  if (!project) {
    return <ArsipEmptyState type="detail" />;
  }

  const archived = project.statusArsip === "arsip";
  const metadata = project.metadataArsip;

  const sourceLabel =
    metadata?.sumber === "manual"
      ? "Diarsipkan admin"
      : "Selesai otomatis";

  return (
    <AnimatePresence mode="wait">
      <motion.section
        key={project.ProyekId}
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -8 }}
        transition={{ duration: 0.22 }}
        className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm"
      >
        <div className="h-1 bg-gradient-to-r from-[#0875D1] via-[#1595E8] to-cyan-300" />

        {/* HEADER DETAIL */}
        <div className="border-b border-slate-100 p-4 sm:p-5">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
            <div className="flex min-w-0 items-start gap-3">
              <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-blue-50">
                <ProjectLogo
                  jenis={project.jenisLabel}
                  className="h-8 w-8"
                  fallbackClassName="text-slate-400"
                />
              </span>

              <div className="min-w-0">
                <p className="text-[10px] font-semibold uppercase tracking-wide text-slate-400">
                  {project.ProyekId} · {project.jenisLabel}
                </p>

                <h2 className="mt-1 text-base font-bold leading-snug text-slate-800">
                  {project.NamaProyek}
                </h2>

                <div className="mt-2 flex flex-wrap items-center gap-2">
                  <span
                    className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[10px] font-semibold ${
                      archived
                        ? "bg-green-50 text-green-700"
                        : "bg-blue-50 text-blue-700"
                    }`}
                  >
                    {archived ? (
                      <CheckCircle2 size={12} />
                    ) : (
                      <Clock3 size={12} />
                    )}

                    {archived
                      ? "Proyek Diarsipkan"
                      : "Proyek Aktif"}
                  </span>

                  {archived && (
                    <span className="text-[10px] text-slate-500">
                      {sourceLabel}
                    </span>
                  )}
                </div>
              </div>
            </div>

            {archived ? (
              <button
                type="button"
                onClick={() => onRestore(project)}
                className="inline-flex shrink-0 items-center justify-center gap-2 rounded-lg border border-[#0875D1] bg-white px-3 py-2 text-xs font-semibold text-[#0875D1] transition hover:bg-blue-50"
              >
                <RotateCcw size={14} />
                Buka Kembali
              </button>
            ) : (
              <button
                type="button"
                onClick={() => onArchive(project)}
                className="inline-flex shrink-0 items-center justify-center gap-2 rounded-lg bg-[#0875D1] px-3 py-2 text-xs font-semibold text-white shadow-sm transition hover:bg-[#0666b8]"
              >
                <Archive size={14} />
                Arsipkan Proyek
              </button>
            )}
          </div>
        </div>

        {/* RINGKASAN PROYEK */}
        <div className="grid grid-cols-2 gap-3 border-b border-slate-100 bg-slate-50/70 p-4 sm:grid-cols-4">
          <div>
            <p className="text-[10px] text-slate-500">
              Bidang selesai
            </p>

            <p className="mt-1 text-lg font-bold tabular-nums text-slate-800">
              {project.jumlahKategoriSelesai}
              <span className="text-xs font-medium text-slate-400">
                {" "} / 4
              </span>
            </p>
          </div>

          <div>
            <p className="text-[10px] text-slate-500">
              Bidang aktif
            </p>

            <p className="mt-1 text-lg font-bold tabular-nums text-blue-700">
              {project.jumlahKategoriAktif}
            </p>
          </div>

          <div>
            <p className="text-[10px] text-slate-500">
              Sumber arsip
            </p>

            <p className="mt-1 text-xs font-semibold text-slate-800">
              {archived ? sourceLabel : "Belum diarsipkan"}
            </p>
          </div>

          <div>
            <p className="text-[10px] text-slate-500">
              Tanggal arsip
            </p>

            <p className="mt-1 inline-flex items-center gap-1 text-xs font-semibold text-slate-800">
              <CalendarDays
                size={12}
                className="text-slate-400"
              />
              {formatTanggal(metadata?.tanggalArsip)}
            </p>
          </div>
        </div>

        {/* RINGKASAN BIDANG */}
        <div className="p-4 sm:p-5">
          <div className="mb-3 flex items-center justify-between">
            <div>
              <h3 className="text-xs font-bold text-slate-800">
                Ringkasan Bidang Pekerjaan
              </h3>

              <p className="mt-1 text-[10px] text-slate-500">
                Pilih bidang untuk membuka data pekerjaan dan riwayatnya.
              </p>
            </div>

            <span className="text-[10px] font-semibold text-slate-500">
              4 bidang
            </span>
          </div>

          <div className="divide-y divide-slate-100 rounded-lg border border-slate-200">
            {project.kategori.map((item) => {
              const Icon = ICONS[item.id] || FileText;
              const complete = item.status === "selesai";

              const percent =
                item.total > 0
                  ? Math.round(
                      (item.selesai / item.total) * 100
                    )
                  : 0;

              return (
                <div
                  key={item.id}
                  className="flex flex-col gap-3 px-3 py-3 sm:flex-row sm:items-center sm:gap-3 sm:px-4"
                >
                  <span
                    className={`grid h-8 w-8 shrink-0 place-items-center rounded-lg ${
                      complete
                        ? "bg-green-50 text-green-700"
                        : "bg-slate-100 text-slate-500"
                    }`}
                  >
                    <Icon size={15} />
                  </span>

                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="text-xs font-semibold text-slate-800">
                        {item.label}
                      </p>

                      <span
                        className={`rounded-full px-2 py-0.5 text-[9px] font-semibold ${
                          complete
                            ? "bg-green-50 text-green-700"
                            : "bg-blue-50 text-blue-700"
                        }`}
                      >
                        {complete ? "Selesai" : "Aktif"}
                      </span>
                    </div>

                    <p className="mt-1 text-[10px] text-slate-500">
                      {item.selesai} dari {item.total}{" "}
                      {item.id === "sertifikasi"
                        ? "persil"
                        : item.id === "perizinan"
                          ? "izin"
                          : "bidang"}{" "}
                      memenuhi kriteria selesai
                    </p>

                    <div className="mt-2 h-1 w-full max-w-xs overflow-hidden rounded-full bg-slate-100">
                      <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: `${percent}%` }}
                        transition={{ duration: 0.45 }}
                        className={`h-full rounded-full ${
                          complete
                            ? "bg-green-500"
                            : "bg-[#0875D1]"
                        }`}
                      />
                    </div>
                  </div>

                  <span className="shrink-0 text-[10px] font-semibold tabular-nums text-slate-500 sm:text-right">
                    {item.selesai}/{item.total}
                  </span>

                  <button
                    type="button"
                    onClick={() => onOpenField?.(project, item.id)}
                    className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-lg border border-blue-200 bg-blue-50 px-3 py-2 text-[10px] font-semibold text-[#0875D1] transition hover:border-[#0875D1] hover:bg-blue-100"
                  >
                    Buka Bidang
                    <ArrowUpRight size={13} />
                  </button>
                </div>
              );
            })}
          </div>

          {/* RIWAYAT ARSIP */}
          {archived && metadata?.riwayat?.length > 0 && (
            <div className="mt-4 rounded-lg bg-slate-50 px-3 py-2.5">
              <p className="text-[10px] font-semibold text-slate-600">
                Riwayat arsip
              </p>

              {metadata.riwayat
                .slice(-3)
                .reverse()
                .map((item, index) => (
                  <p
                    key={`${item.aksi}-${item.tanggal}-${index}`}
                    className="mt-1 text-[10px] text-slate-500"
                  >
                    {item.aksi === "arsipkan"
                      ? "Proyek diarsipkan"
                      : "Proyek dibuka kembali"}
                    {" · "}
                    {formatTanggal(item.tanggal)}
                  </p>
                ))}
            </div>
          )}
        </div>
      </motion.section>
    </AnimatePresence>
  );
}