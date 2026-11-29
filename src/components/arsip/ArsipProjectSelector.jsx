
import { Folder, ChevronRight, CheckCircle2, Clock3 } from "lucide-react";

export default function ArsipProjectSelector({
  projects = [],
  selectedProjectId,
  onSelect,
}) {
  if (projects.length === 0) {
    return (
      <div className="rounded-xl border border-dashed border-slate-300 bg-white px-4 py-10 text-center">
        <Folder size={26} className="mx-auto mb-2 text-slate-300" />
        <p className="text-sm font-semibold text-slate-700">
          Proyek tidak ditemukan
        </p>
        <p className="mt-1 text-xs text-slate-500">
          Coba ubah kata kunci atau filter proyek.
        </p>
      </div>
    );
  }

  return (
    <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
      <div className="flex items-center justify-between border-b border-slate-100 px-4 py-3">
        <p className="text-xs font-semibold text-slate-700">
          Daftar Proyek
        </p>
        <span className="text-[11px] text-slate-400">
          {projects.length} proyek
        </span>
      </div>

      <div className="divide-y divide-slate-100">
        {projects.map((project) => {
          const selected =
            String(selectedProjectId) === String(project.ProyekId);

          const archived = project.statusArsip === "arsip";

          return (
            <button
              key={project.ProyekId}
              type="button"
              onClick={() => onSelect(project.ProyekId)}
              aria-pressed={selected}
              className={`flex w-full items-center gap-3 px-4 py-3 text-left transition ${
                selected
                  ? "bg-blue-50/80"
                  : "bg-white hover:bg-slate-50"
              }`}
            >
              <span
                className={`grid h-9 w-9 shrink-0 place-items-center rounded-lg ${
                  selected
                    ? "bg-blue-100 text-[#0875D1]"
                    : "bg-slate-100 text-slate-500"
                }`}
              >
                <Folder size={17} />
              </span>

              <span className="min-w-0 flex-1">
                <span className="block truncate text-[10px] font-semibold uppercase tracking-wide text-slate-400">
                  {project.ProyekId} · {project.Jenis || "Proyek"}
                </span>

                <span className="mt-0.5 block text-xs font-semibold leading-snug text-slate-800">
                  {project.NamaProyek || "Nama proyek belum tersedia"}
                </span>

                <span className="mt-1 flex flex-wrap items-center gap-2 text-[10px] text-slate-500">
                  <span>
                    {project.jumlahKategoriSelesai}/4 bidang pekerjaan selesai
                  </span>

                  {archived ? (
                    <span className="inline-flex items-center gap-1 font-semibold text-green-700">
                      <CheckCircle2 size={11} />
                      Diarsipkan
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 text-blue-700">
                      <Clock3 size={11} />
                      Aktif
                    </span>
                  )}
                </span>
              </span>

              <ChevronRight
                size={17}
                className={`shrink-0 ${
                  selected ? "text-[#0875D1]" : "text-slate-300"
                }`}
              />
            </button>
          );
        })}
      </div>
    </div>
  );
}
