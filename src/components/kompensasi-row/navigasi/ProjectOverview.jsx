
import {
  ArrowLeftRight,
  FolderKanban,
  Users,
} from "lucide-react";

import ProjectLogo from "../../../assets/logo/ProjectLogo";

export default function ProjectOverview({
  project,
  onChangeProject,
}) {
  if (!project) return null;

  const konsultan = String(
    project.konsultan?.row || ""
  ).trim();

  return (
    <section className="rounded-xl border border-slate-200 bg-white p-4 sm:p-5">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex min-w-0 items-start gap-3">
          {/* LOGO PROYEK */}
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#E8F3FF]">
            <ProjectLogo
              jenis={project.Jenis || project.jenisKey}
              className="h-8 w-8"
              fallbackClassName="text-slate-400"
            />
          </div>

          {/* INFORMASI PROYEK */}
          <div className="min-w-0 flex-1">
            <p className="text-[10px] font-bold uppercase tracking-[0.12em] text-[#0875D1]">
              Proyek Terpilih
            </p>

            <h2 className="mt-1 break-words text-sm font-bold leading-snug text-slate-800 sm:text-base">
              {project.NamaProyek || "Nama proyek tidak tersedia"}
            </h2>

            <p className="mt-1 text-xs text-slate-500">
              Monitoring pekerjaan Kompensasi ROW
            </p>

            {/* INFORMASI PENDUKUNG */}
            <div className="mt-3 flex flex-wrap gap-x-6 gap-y-3 border-t border-slate-100 pt-3">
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

              {/* KONSULTAN KOMPENSASI ROW */}
              <div className="flex min-w-0 items-start gap-2">
                <Users
                  size={14}
                  className="mt-0.5 shrink-0 text-slate-400"
                />

                <div className="min-w-0">
                  <p className="text-[10px] font-medium text-slate-400">
                    Konsultan Kompensasi ROW
                  </p>

                  <p className="mt-0.5 break-words text-xs font-semibold text-slate-700">
                    {konsultan || "Belum ditentukan"}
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
    </section>
  );
}
