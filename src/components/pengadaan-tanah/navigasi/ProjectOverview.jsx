
import { Building2, MapPin, FolderKanban } from 'lucide-react';

export default function ProjectOverview({ project, onChangeProject }) {
  if (!project) return null;

  return (
    <section className="rounded-xl border border-slate-200 bg-white p-4">
      {/* Header */}
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex min-w-0 items-start gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[#E8F3FF] text-[#0875D1]">
            <Building2 size={20} />
          </div>

          <div className="min-w-0">
            <p className="text-[10px] font-bold uppercase tracking-wide text-[#0875D1]">
              Proyek Terpilih
            </p>

            <h2 className="mt-1 text-sm font-bold text-slate-800">
              {project.NamaProyek || 'Nama proyek tidak tersedia'}
            </h2>

            <p className="mt-1 text-xs text-slate-500">
              Informasi proyek yang sedang dikelola.
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={onChangeProject}
          className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-600 transition-colors hover:border-[#0875D1] hover:text-[#0875D1]"
        >
          Ganti Proyek
        </button>
      </div>

      {/* Project Information */}
      <div className="mt-4 grid grid-cols-1 gap-3 border-t border-slate-100 pt-4 sm:grid-cols-2">
        <div className="flex items-start gap-2">
          <FolderKanban
            size={15}
            className="mt-0.5 shrink-0 text-slate-400"
          />

          <div>
            <p className="text-[10px] font-medium text-slate-400">
              Jenis Proyek
            </p>
            <p className="mt-1 text-xs font-semibold text-slate-700">
              {project.Jenis || 'Belum tersedia'}
            </p>
          </div>
        </div>

        <div className="flex items-start gap-2">
          <MapPin
            size={15}
            className="mt-0.5 shrink-0 text-slate-400"
          />

          <div>
            <p className="text-[10px] font-medium text-slate-400">
              Informasi Lokasi / Perizinan
            </p>
            <p className="mt-1 text-xs font-semibold text-slate-700">
              {project.Perizinan || 'Belum tersedia'}
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
