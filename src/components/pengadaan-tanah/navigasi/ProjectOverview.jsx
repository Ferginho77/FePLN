
import { Building2, MapPin, FolderKanban, ArrowLeftRight } from "lucide-react";

export default function ProjectOverview({ project, onChangeProject }) {
  if (!project) return null;

  return (
    <section className="rounded-xl border border-slate-200 bg-white p-4 sm:p-5">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        {/* Informasi proyek */}
        <div className="flex min-w-0 items-start gap-3">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#E8F3FF] text-[#0875D1]">
            <Building2 size={21} strokeWidth={1.9} />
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

            {/* Informasi pendukung */}
            <div className="mt-3 flex flex-wrap gap-x-6 gap-y-2 border-t border-slate-100 pt-3">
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

              <div className="flex min-w-0 items-start gap-2">
                <MapPin
                  size={14}
                  className="mt-0.5 shrink-0 text-slate-400"
                />

                <div className="min-w-0">
                  <p className="text-[10px] font-medium text-slate-400">
                    Informasi Lokasi / Perizinan
                  </p>
                  <p className="mt-0.5 text-xs font-semibold text-slate-700">
                    {project.Perizinan || "Belum tersedia"}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Tombol ganti proyek */}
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
