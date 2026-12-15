
import {
  FolderKanban,
  ArrowLeftRight,
  FileCheck2,
  CheckCircle2,
  UserRound,
} from "lucide-react";

import ProjectLogo from "../../../assets/logo/ProjectLogo";

export default function ProjectOverview({
  project,
  onChangeProject,
  progress = 0,
  izinSelesai = 0,
  totalIzin = 0,
}) {
  if (!project) return null;

  const progressValid = Math.max(
    0,
    Math.min(Number(progress) || 0, 100)
  );

  const konsultanPerizinan = String(
    project.konsultan?.perizinan || ""
  ).trim();

  return (
    <section className="rounded-xl border border-slate-200 bg-white p-4 sm:p-5">
      <div className="flex flex-col gap-4">
        {/* INFORMASI PROYEK */}
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div className="flex min-w-0 items-start gap-3">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#E8F3FF]">
              <ProjectLogo
                jenis={project.Jenis || project.jenisKey}
                className="h-8 w-8"
                fallbackClassName="text-slate-400"
              />
            </div>

            <div className="min-w-0 flex-1">
              <p className="text-[10px] font-bold uppercase tracking-[0.12em] text-[#0875D1]">
                Proyek Terpilih
              </p>

              <h2 className="mt-1 break-words text-sm font-bold leading-snug text-slate-800 sm:text-base">
                {project.NamaProyek || "Nama proyek tidak tersedia"}
              </h2>

              <p className="mt-1 text-xs text-slate-500">
                Informasi proyek yang sedang dikelola.
              </p>

              {/* INFORMASI PENDUKUNG */}
              <div className="mt-3 flex flex-wrap gap-x-6 gap-y-2 border-t border-slate-100 pt-3">
                {/* JENIS PROYEK */}
                <div className="flex min-w-0 items-start gap-2">
                  <FolderKanban
                    size={14}
                    className="mt-0.5 shrink-0 text-slate-400"
                  />

                  <div className="min-w-0">
                    <p className="text-[10px] font-medium text-slate-400">
                      Jenis Proyek
                    </p>

                    <p className="mt-0.5 text-xs font-semibold text-slate-700">
                      {project.Jenis || "Belum tersedia"}
                    </p>
                  </div>
                </div>

                {/* KONSULTAN PERIZINAN */}
                <div className="flex min-w-0 items-start gap-2">
                  <UserRound
                    size={14}
                    strokeWidth={1.8}
                    className="mt-0.5 shrink-0 text-slate-400"
                  />

                  <div className="min-w-0">
                    <p className="text-[10px] font-medium text-slate-400">
                      Konsultan Perizinan
                    </p>

                    <p className="mt-0.5 text-xs font-semibold text-slate-700">
                      {konsultanPerizinan || "Belum ditentukan"}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* TOMBOL GANTI PROYEK */}
          <button
            type="button"
            onClick={onChangeProject}
            className="inline-flex w-full shrink-0 items-center justify-center gap-2 rounded-lg bg-[#0875D1] px-4 py-2.5 text-xs font-semibold text-white shadow-sm transition-colors hover:bg-[#0665B8] focus:outline-none focus:ring-2 focus:ring-[#0875D1]/30 focus:ring-offset-2 sm:w-auto"
          >
            <ArrowLeftRight size={15} strokeWidth={2} />
            Ganti Proyek
          </button>
        </div>

        {/* RINGKASAN PERIZINAN */}
        <div className="grid grid-cols-1 gap-3 border-t border-slate-100 pt-4 sm:grid-cols-[1fr_auto] sm:items-center">
          <div>
            <div className="mb-2 flex items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <FileCheck2
                  size={15}
                  className="text-[#0875D1]"
                />

                <span className="text-xs font-semibold text-slate-700">
                  Progres Perizinan
                </span>
              </div>

              <span className="text-sm font-bold tabular-nums text-[#0875D1]">
                {progressValid}%
              </span>
            </div>

            <div className="h-2 overflow-hidden rounded-full bg-slate-100">
              <div
                className="h-full rounded-full bg-gradient-to-r from-[#0875D1] to-[#35A3ED] transition-all duration-500"
                style={{ width: `${progressValid}%` }}
              />
            </div>
          </div>

          {/* JUMLAH IZIN SELESAI */}
          <div className="flex items-center gap-2 rounded-lg bg-emerald-50 px-3 py-2 sm:min-w-[150px]">
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-emerald-100 text-emerald-600">
              <CheckCircle2 size={17} />
            </div>

            <div>
              <p className="text-[10px] font-medium text-emerald-700">
                Izin Selesai
              </p>

              <p className="text-sm font-bold tabular-nums text-emerald-800">
                {izinSelesai} / {totalIzin}
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
