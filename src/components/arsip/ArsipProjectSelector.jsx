import { AnimatePresence, motion } from "framer-motion";
import {
  ChevronRight,
  CheckCircle2,
  Clock3,
} from "lucide-react";

import ProjectLogo from "../../assets/logo/ProjectLogo";
import ArsipEmptyState from "./ArsipEmptyState";

export default function ArsipProjectSelector({
  projects = [],
  selectedProjectId,
  onSelect,
}) {
  return (
    <section className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
      <div className="flex items-center justify-between border-b border-slate-100 px-4 py-3">
        <div>
          <h3 className="text-xs font-bold text-slate-800">
            Daftar Proyek
          </h3>
          <p className="mt-0.5 text-[10px] text-slate-400">
            Pilih proyek untuk melihat detail
          </p>
        </div>

        <span className="rounded-full bg-blue-50 px-2.5 py-1 text-[10px] font-bold text-[#0875D1]">
          {projects.length} proyek
        </span>
      </div>

      {projects.length === 0 ? (
        <div className="p-3">
          <ArsipEmptyState />
        </div>
      ) : (
        <motion.div layout className="divide-y divide-slate-100">
          <AnimatePresence mode="popLayout">
            {projects.map((project, index) => {
              const selected =
                String(selectedProjectId) === String(project.ProyekId);

              const archived = project.statusArsip === "arsip";

              return (
                <motion.button
                  layout
                  key={project.ProyekId}
                  type="button"
                  onClick={() => onSelect(project.ProyekId)}
                  aria-pressed={selected}
                  initial={{ opacity: 0, x: -12 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 12 }}
                  transition={{
                    duration: 0.2,
                    delay: index * 0.025,
                  }}
                  whileTap={{ scale: 0.995 }}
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
                    <ProjectLogo
                      jenis={project.jenisLabel}
                      className="h-7 w-7"
                      fallbackClassName="text-slate-400"
                    />
                  </span>

                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-[10px] font-semibold uppercase tracking-wide text-slate-400">
                      {project.ProyekId} · {project.jenisLabel}
                    </span>

                    <span className="mt-0.5 block text-xs font-semibold leading-snug text-slate-800">
                      {project.NamaProyek}
                    </span>

                    <span className="mt-1 flex flex-wrap items-center gap-2 text-[10px] text-slate-500">
                      <span>
                        {project.jumlahKategoriSelesai}/4 bidang selesai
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
                    className={`shrink-0 transition-transform duration-200 ${
                      selected
                        ? "translate-x-0.5 text-[#0875D1]"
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