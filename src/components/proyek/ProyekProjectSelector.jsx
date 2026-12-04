import { AnimatePresence, motion } from "framer-motion";
import { Search, Folder, ChevronRight } from "lucide-react";

const FILTERS = [
  { value: "semua", label: "Semua Proyek" },
  { value: "sutt", label: "SUTT" },
  { value: "gi", label: "GI" },
  { value: "pembangkit", label: "Pembangkit" },
];

export default function ProyekProjectSelector({
  projects = [],
  selectedProjectId,
  onSelect,
  search,
  onSearch,
  jenisFilter,
  onJenisFilter,
}) {
  return (
    <section className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
      <div className="border-b border-slate-100 px-4 py-3">
        <div className="flex items-center justify-between gap-2">
          <div>
            <h2 className="text-xs font-bold text-slate-800">
              Daftar Proyek
            </h2>
            <p className="mt-0.5 text-[10px] text-slate-400">
              Pilih proyek untuk melihat detail
            </p>
          </div>

          <span className="rounded-full bg-blue-50 px-2.5 py-1 text-[10px] font-bold text-[#0875D1]">
            {projects.length} proyek
          </span>
        </div>

        <label className="relative mt-3 block">
          <Search
            size={15}
            className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
          />

          <input
            value={search}
            onChange={(event) => onSearch(event.target.value)}
            placeholder="Cari nama atau ID proyek..."
            className="h-9 w-full rounded-lg border border-slate-200 bg-slate-50 pl-9 pr-3 text-xs text-slate-700 outline-none transition placeholder:text-slate-400 focus:border-[#0875D1] focus:bg-white focus:ring-2 focus:ring-blue-100"
          />
        </label>

        <div className="mt-3 flex flex-wrap gap-1.5">
          {FILTERS.map((filter) => {
            const active = jenisFilter === filter.value;

            return (
              <button
                key={filter.value}
                type="button"
                onClick={() => onJenisFilter(filter.value)}
                aria-pressed={active}
                className={`rounded-full px-3 py-1.5 text-[10px] font-semibold transition ${
                  active
                    ? "bg-[#0875D1] text-white"
                    : "bg-slate-100 text-slate-500 hover:bg-blue-50 hover:text-[#0875D1]"
                }`}
              >
                {filter.label}
              </button>
            );
          })}
        </div>
      </div>

      {projects.length === 0 ? (
        <div className="px-4 py-12 text-center">
          <Folder size={28} className="mx-auto text-slate-300" />

          <p className="mt-2 text-xs font-semibold text-slate-600">
            Proyek tidak ditemukan
          </p>

          <p className="mt-1 text-[10px] text-slate-400">
            Coba ubah kata kunci atau kategori proyek.
          </p>
        </div>
      ) : (
        <motion.div layout className="divide-y divide-slate-100">
          <AnimatePresence mode="popLayout">
            {projects.map((project, index) => {
              const selected =
                String(selectedProjectId) === String(project.ProyekId);

              return (
                <motion.button
                  layout
                  key={project.ProyekId}
                  type="button"
                  onClick={() => onSelect(project.ProyekId)}
                  aria-pressed={selected}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 10 }}
                  transition={{
                    duration: 0.18,
                    delay: index * 0.02,
                  }}
                  className={`flex w-full items-center gap-3 border-l-[3px] px-4 py-3 text-left transition-colors ${
                    selected
                      ? "border-l-[#0875D1] bg-blue-50/80"
                      : "border-l-transparent bg-white hover:bg-slate-50"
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
                      {project.ProyekId} · {project.jenisLabel}
                    </span>

                    <span className="mt-0.5 block text-xs font-semibold leading-snug text-slate-800">
                      {project.NamaProyek}
                    </span>

                    <span className="mt-1 flex items-center gap-2 text-[10px] text-slate-500">
                      <span>
                        {project.totalSelesai}/4 bidang selesai
                      </span>

                      {project.isNew && (
                        <span className="rounded bg-amber-50 px-1.5 py-0.5 font-semibold text-amber-700">
                          Baru
                        </span>
                      )}
                    </span>
                  </span>

                  <ChevronRight
                    size={16}
                    className={`shrink-0 ${
                      selected
                        ? "text-[#0875D1]"
                        : "text-slate-300"
                    }`}
                  />
                </motion.button>
              );
            })}
          </AnimatePresence>
        </motion.div>
      )}
    </section>
  );
}