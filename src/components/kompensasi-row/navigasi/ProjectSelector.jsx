
import { useMemo, useState } from "react";

const FILTER_OPTIONS = ["Semua Proyek", "SUTT", "GI", "Pembangkit"];

const getKategoriProyek = (jenis = "") => {
  const value = jenis.toLowerCase();

  if (value.includes("saluran udara") || value.includes("sutt")) {
    return "SUTT";
  }

  if (value.includes("gardu induk") || value === "gi") {
    return "GI";
  }

  if (value.includes("pembangkit")) {
    return "Pembangkit";
  }

  return "Lainnya";
};

export default function ProjectSelector({
  projects = [],
  loading = false,
  error = "",
  onSelect,
}) {
  const [search, setSearch] = useState("");
  const [activeFilter, setActiveFilter] = useState("Semua Proyek");

  const filteredProjects = useMemo(() => {
    return projects.filter((project) => {
      const kategori = getKategoriProyek(project.Jenis);

      const cocokFilter =
        activeFilter === "Semua Proyek" || kategori === activeFilter;

      const keyword = search.toLowerCase().trim();

      const cocokSearch = [
        project.NamaProyek,
        project.ProyekId,
        project.Jenis,
        project.Perizinan,
      ]
        .filter(Boolean)
        .some((value) => value.toLowerCase().includes(keyword));

      return cocokFilter && cocokSearch;
    });
  }, [projects, search, activeFilter]);

  return (
    <section className="overflow-hidden rounded-xl border border-slate-200 bg-white">
      <div className="border-b border-slate-100 p-4 sm:p-5">
        <div className="mb-4">
          <h2 className="text-base font-semibold text-slate-800">
            Pilih Proyek
          </h2>
          <p className="mt-1 text-xs leading-relaxed text-slate-500">
            Pilih proyek untuk mengelola data dan perkembangan Kompensasi ROW.
          </p>
        </div>

        <div className="relative">
          <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400">
            ⌕
          </span>

          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Cari nama atau ID proyek..."
            className="w-full rounded-lg border border-slate-200 bg-slate-50 py-2.5 pl-9 pr-10 text-sm text-slate-700 outline-none transition focus:border-blue-400 focus:bg-white focus:ring-2 focus:ring-blue-100"
          />

          {search && (
            <button
              type="button"
              onClick={() => setSearch("")}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-slate-400 hover:text-slate-700"
              aria-label="Hapus pencarian"
            >
              ✕
            </button>
          )}
        </div>

        <div className="-mx-1 mt-4 flex gap-2 overflow-x-auto px-1 pb-1">
          {FILTER_OPTIONS.map((filter) => {
            const active = activeFilter === filter;

            return (
              <button
                key={filter}
                type="button"
                onClick={() => setActiveFilter(filter)}
                className={`shrink-0 rounded-lg px-3 py-2 text-xs font-medium transition ${
                  active
                    ? "bg-[#0875D1] text-white shadow-sm"
                    : "border border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
                }`}
              >
                {filter}
              </button>
            );
          })}
        </div>
      </div>

      <div className="p-3 sm:p-4">
        {loading ? (
          <div className="py-10 text-center text-sm text-slate-500">
            Memuat daftar proyek...
          </div>
        ) : error ? (
          <div className="rounded-lg bg-red-50 p-4 text-sm text-red-600">
            {error}
          </div>
        ) : filteredProjects.length === 0 ? (
          <div className="py-10 text-center">
            <div className="mb-2 text-2xl text-slate-300">⌕</div>
            <p className="text-sm font-medium text-slate-700">
              Proyek tidak ditemukan
            </p>
            <p className="mt-1 text-xs text-slate-500">
              Coba gunakan kata kunci atau kategori lain.
            </p>
          </div>
        ) : (
          <div className="divide-y divide-slate-100">
            {filteredProjects.map((project) => {
              const kategori = getKategoriProyek(project.Jenis);

              return (
                <button
                  key={project.ProyekId}
                  type="button"
                  onClick={() => onSelect?.(project)}
                  className="group flex w-full min-w-0 items-center gap-3 rounded-lg p-3 text-left transition hover:bg-slate-50 sm:gap-4 sm:px-4"
                >
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-blue-50 text-xs font-bold text-[#0875D1]">
                    {kategori === "SUTT"
                      ? "ST"
                      : kategori === "GI"
                        ? "GI"
                        : "PG"}
                  </div>

                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="break-words text-sm font-semibold text-slate-800 group-hover:text-[#0875D1]">
                        {project.NamaProyek}
                      </h3>

                      <span className="rounded-md bg-slate-100 px-2 py-0.5 text-[10px] font-medium text-slate-500">
                        {kategori}
                      </span>
                    </div>

                    <div className="mt-1 flex flex-wrap gap-x-3 gap-y-1 text-[11px] text-slate-500">
                      <span>{project.ProyekId}</span>
                      {project.Perizinan && (
                        <span>{project.Perizinan}</span>
                      )}
                    </div>
                  </div>

                  <span className="shrink-0 text-lg text-slate-300 transition group-hover:translate-x-1 group-hover:text-[#0875D1]">
                    →
                  </span>
                </button>
              );
            })}
          </div>
        )}
      </div>

      <div className="border-t border-slate-100 bg-slate-50 px-4 py-3">
        <p className="text-[11px] text-slate-500">
          Menampilkan{" "}
          <span className="font-semibold text-slate-700">
            {filteredProjects.length}
          </span>{" "}
          dari {projects.length} proyek
        </p>
      </div>
    </section>
  );
}
