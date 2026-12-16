import { AnimatePresence, motion } from "framer-motion";

import {
  FileText,
  MapPinned,
  Route,
  Award,
  ArrowUpRight,
  CircleDashed,
  CheckCircle2,
  Clock3,
  FolderKanban,
  Archive,
  LockKeyhole,
} from "lucide-react";

import ProjectLogo from "../../../assets/logo/ProjectLogo";

const ICONS = {
  perizinan: FileText,
  pengadaan: MapPinned,
  row: Route,
  sertifikasi: Award,
};

const STATUS = {
  selesai: {
    label: "Selesai",
    icon: CheckCircle2,
    text: "text-green-700",
    pill: "bg-green-50 text-green-700",
    bar: "bg-green-500",
  },
  berjalan: {
    label: "Berjalan",
    icon: Clock3,
    text: "text-[#0875D1]",
    pill: "bg-blue-50 text-blue-700",
    bar: "bg-[#0875D1]",
  },
  belum: {
    label: "Belum dimulai",
    icon: CircleDashed,
    text: "text-slate-500",
    pill: "bg-slate-100 text-slate-500",
    bar: "bg-slate-300",
  },
};

const KONSULTAN_BIDANG = {
  perizinan: "Perizinan",
  pengadaan: "Pengadaan Tanah",
  row: "Kompensasi ROW",
  sertifikasi: "Sertifikasi",
};

export default function ProyekProjectDetail({
  project,
  onOpenField,
  onOpenArchive,
}) {
  if (!project) return null;

  const konsultan = project.konsultan || {};

  const archived =
    project.isArchived ||
    project.statusArsip === "arsip" ||
    project.isTuntas;

  return (
    <AnimatePresence mode="wait">
      <motion.section
        key={project.ProyekId}
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -8 }}
        transition={{ duration: 0.2 }}
        className="max-h-[90vh] overflow-y-auto rounded-xl bg-white"
      >
        <div className="h-1 bg-gradient-to-r from-[#0875D1] via-[#1595E8] to-cyan-300" />

        {/* HEADER PROYEK */}
        <div className="border-b border-slate-100 p-4 pr-14 sm:p-5 sm:pr-16">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
            <div className="flex min-w-0 items-start gap-3">
              <span className="grid h-10 w-10 shrink-0 place-items-center overflow-hidden rounded-xl border border-blue-100 bg-white">
                <ProjectLogo
                  jenis={project.jenisKey}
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

                <p className="mt-1 text-[11px] text-slate-500">
                  Ringkasan progres dan penanggung jawab empat bidang proyek.
                </p>

                {archived && (
                  <span className="mt-2 inline-flex items-center gap-1.5 rounded-full bg-green-50 px-2.5 py-1 text-[10px] font-bold text-green-700">
                    <Archive size={12} />
                    Terarsipkan
                  </span>
                )}
              </div>
            </div>

            {archived && (
              <button
                type="button"
                onClick={() => onOpenArchive?.(project)}
                className="inline-flex shrink-0 items-center justify-center gap-2 rounded-lg border border-green-200 bg-green-50 px-3 py-2 text-xs font-semibold text-green-700 transition hover:bg-green-100"
              >
                <Archive size={14} />
                Lihat di Menu Arsip
                <ArrowUpRight size={13} />
              </button>
            )}
          </div>
        </div>

        {/* RINGKASAN */}
        <div className="grid grid-cols-2 gap-3 border-b border-slate-100 bg-slate-50/70 p-4 sm:grid-cols-3">
          <div>
            <p className="text-[10px] text-slate-500">
              Rata-rata progres
            </p>

            <p className="mt-1 text-xl font-bold tabular-nums text-[#0875D1]">
              {project.progress}%
            </p>
          </div>

          <div>
            <p className="text-[10px] text-slate-500">
              Bidang selesai
            </p>

            <p className="mt-1 text-xl font-bold tabular-nums text-green-700">
              {project.totalSelesai}
              <span className="text-xs font-medium text-slate-400">
                {" "}/ 4
              </span>
            </p>
          </div>

          <div className="col-span-2 sm:col-span-1">
            <p className="text-[10px] text-slate-500">
              Jenis proyek
            </p>

            <p className="mt-1 text-sm font-bold text-slate-800">
              {project.jenisLabel}
            </p>
          </div>
        </div>

        {/* BIDANG PEKERJAAN */}
        <div className="p-4 sm:p-5">
          <div className="mb-3">
            <h3 className="text-xs font-bold text-slate-800">
              Bidang Pekerjaan
            </h3>

            <p className="mt-1 text-[10px] text-slate-500">
              {archived
                ? "Proyek ini sudah terarsip. Data bidang hanya dapat dilihat."
                : "Pilih bidang untuk membuka halaman pengelolaan pekerjaan."}
            </p>
          </div>

          <div className="divide-y divide-slate-100 rounded-lg border border-slate-200">
            {project.bidang.map((item) => {
              const Icon = ICONS[item.id] || FolderKanban;
              const style = STATUS[item.status] || STATUS.belum;
              const StatusIcon = style.icon;

              const namaKonsultan =
                konsultan[item.id] ||
                project[KONSULTAN_BIDANG[item.id]] ||
                "";

              return (
                <div
                  key={item.id}
                  className="flex flex-col gap-3 px-3 py-3 sm:flex-row sm:items-center sm:px-4"
                >
                  <span className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-slate-100 text-slate-600">
                    <Icon size={16} />
                  </span>

                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="text-xs font-semibold text-slate-800">
                        {item.label}
                      </p>

                      <span
                        className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[9px] font-semibold ${style.pill}`}
                      >
                        <StatusIcon size={10} />
                        {style.label}
                      </span>
                    </div>

                    <p className="mt-1 text-[10px] text-slate-500">
                      {item.selesai} dari {item.total}{" "}
                      {item.noun || "data"} selesai
                    </p>

                    <p className="mt-1 text-[10px] text-slate-500">
                      Konsultan:{" "}
                      <span className="font-medium text-slate-700">
                        {namaKonsultan || "Belum ditentukan"}
                      </span>
                    </p>

                    <div className="mt-2 h-1 w-full max-w-xs overflow-hidden rounded-full bg-slate-100">
                      <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: `${item.percent}%` }}
                        transition={{ duration: 0.4 }}
                        className={`h-full rounded-full ${style.bar}`}
                      />
                    </div>
                  </div>

                  <span
                    className={`text-[10px] font-bold tabular-nums ${style.text}`}
                  >
                    {item.percent}%
                  </span>

                  {archived ? (
                    <span className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-lg bg-slate-100 px-3 py-2 text-[10px] font-semibold text-slate-500">
                      <LockKeyhole size={12} />
                      Terkunci
                    </span>
                  ) : (
                    <button
                      type="button"
                      onClick={() => onOpenField(project, item.id)}
                      className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-lg border border-blue-200 bg-blue-50 px-3 py-2 text-[10px] font-semibold text-[#0875D1] transition hover:border-[#0875D1] hover:bg-blue-100"
                    >
                      Buka Bidang
                      <ArrowUpRight size={13} />
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </motion.section>
    </AnimatePresence>
  );
}
