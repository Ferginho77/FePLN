import { AnimatePresence, motion } from "framer-motion";

import {
  Search,
  Folder,
  ChevronRight,
  X,
  Pencil,
  Trash2,
  Archive,
  LockKeyhole,
} from "lucide-react";

import ProjectLogo from "../../assets/logo/ProjectLogo";

// ======================================================
// FILTER JENIS PROYEK
// ======================================================

const FILTERS = [
  { value: "semua", label: "Semua" },
  { value: "sutt", label: "SUTT" },
  { value: "gi", label: "GI" },
  { value: "pembangkit", label: "Pembangkit" },
];

// ======================================================
// FILTER STATUS PROYEK
// ======================================================

const STATUS_FILTERS = [
  { value: "semua", label: "Semua Status" },
  { value: "aktif", label: "Aktif" },
  { value: "tuntas", label: "Tuntas" },
];

// ======================================================
// KOMPONEN DAFTAR PROYEK
// ======================================================

export default function ProyekProjectSelector({
  projects = [],
  selectedProjectId,
  onSelect,
  onEdit,
  onDelete,
  onOpenArchive,

  search = "",
  onSearch,

  jenisFilter = "semua",
  onJenisFilter,

  statusFilter = "semua",
  onStatusFilter,

  onResetFilter,
}) {
  // ----------------------------------------------------
  // RESET FILTER
  // ----------------------------------------------------

  const handleReset = () => {
    if (typeof onResetFilter === "function") {
      onResetFilter();
      return;
    }

    onSearch?.("");
    onJenisFilter?.("semua");
    onStatusFilter?.("semua");
  };

  const hasFilter =
    Boolean(search.trim()) ||
    jenisFilter !== "semua" ||
    statusFilter !== "semua";

  return (
    <section className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
      {/* =================================================
          HEADER DAFTAR PROYEK
      ================================================= */}

      <div className="border-b border-slate-100 px-4 py-3.5 sm:px-5">
        <div className="flex flex-col gap-3 xl:flex-row xl:items-center xl:justify-between">

          {/* JUDUL */}
          <div className="shrink-0">
            <div className="flex items-center gap-2">
              <h2 className="text-xs font-bold text-slate-800">
                Daftar Proyek
              </h2>

              <span className="rounded-full bg-blue-50 px-2 py-0.5 text-[9px] font-bold text-[#0875D1]">
                {projects.length} proyek
              </span>
            </div>

            <p className="mt-1 text-[10px] text-slate-400">
              Pilih proyek untuk melihat informasi lebih lanjut.
            </p>
          </div>

          {/* =================================================
              SEARCH + FILTER KATEGORI + FILTER STATUS
          ================================================= */}

          <div className="flex min-w-0 w-full flex-col gap-2 sm:flex-row sm:flex-wrap sm:items-center xl:w-auto xl:flex-nowrap">

            {/* SEARCH */}
            <label className="relative block min-w-0 flex-1 xl:w-[230px] xl:flex-none">
              <Search
                size={14}
                className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
              />

              <input
                type="search"
                value={search}
                onChange={(event) =>
                  onSearch?.(event.target.value)
                }
                placeholder="Cari nama atau ID proyek..."
                aria-label="Cari proyek"
                className="h-9 w-full rounded-lg border border-slate-200 bg-slate-50 pl-9 pr-3 text-[11px] text-slate-700 outline-none transition placeholder:text-slate-400 focus:border-[#0875D1] focus:bg-white focus:ring-2 focus:ring-blue-100"
              />
            </label>

            {/* FILTER KATEGORI */}
            <div className="flex shrink-0 items-center gap-1 rounded-lg border border-slate-200 bg-slate-50 p-1">
              {FILTERS.map((filter) => {
                const active = jenisFilter === filter.value;

                return (
                  <button
                    key={filter.value}
                    type="button"
                    onClick={() =>
                      onJenisFilter?.(filter.value)
                    }
                    aria-pressed={active}
                    className={`whitespace-nowrap rounded-md px-2.5 py-1.5 text-[10px] font-semibold transition ${
                      active
                        ? "bg-[#0875D1] text-white shadow-sm"
                        : "text-slate-500 hover:bg-blue-50 hover:text-[#0875D1]"
                    }`}
                  >
                    {filter.label}
                  </button>
                );
              })}
            </div>

            {/* FILTER STATUS */}
            <select
              value={statusFilter}
              onChange={(event) =>
                onStatusFilter?.(event.target.value)
              }
              aria-label="Filter status proyek"
              className="h-9 min-w-[125px] rounded-lg border border-slate-200 bg-slate-50 px-3 text-[10px] font-semibold text-slate-600 outline-none transition focus:border-[#0875D1] focus:bg-white focus:ring-2 focus:ring-blue-100"
            >
              {STATUS_FILTERS.map((filter) => (
                <option
                  key={filter.value}
                  value={filter.value}
                >
                  {filter.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* RESET FILTER */}
        {hasFilter && (
          <div className="mt-2 flex justify-end">
            <button
              type="button"
              onClick={handleReset}
              className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-[10px] font-medium text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
            >
              <X size={11} />
              Reset filter
            </button>
          </div>
        )}
      </div>

      {/* =================================================
          LIST PROYEK
      ================================================= */}

      {projects.length === 0 ? (
        <div className="flex flex-col items-center justify-center px-4 py-14 text-center">
          <span className="grid h-12 w-12 place-items-center rounded-xl bg-slate-100 text-slate-400">
            <Folder size={22} />
          </span>

          <p className="mt-3 text-xs font-semibold text-slate-600">
            Proyek tidak ditemukan
          </p>

          <p className="mt-1 max-w-xs text-[10px] leading-relaxed text-slate-400">
            {hasFilter
              ? "Tidak ada proyek yang sesuai dengan pencarian atau filter."
              : "Belum ada proyek yang terdaftar."}
          </p>

          {hasFilter && (
            <button
              type="button"
              onClick={handleReset}
              className="mt-3 rounded-lg border border-blue-200 px-3 py-1.5 text-[10px] font-semibold text-[#0875D1] transition hover:bg-blue-50"
            >
              Tampilkan Semua Proyek
            </button>
          )}
        </div>
      ) : (
        <motion.div
          layout
          className="divide-y divide-slate-100"
        >
          <AnimatePresence mode="popLayout">
            {projects.map((project, index) => {
              const selected =
                String(selectedProjectId || "") ===
                String(project.ProyekId || "");

              // ------------------------------------------
              // STATUS ARSIP PROYEK
              // ------------------------------------------

              const archived =
                project.isArchived ||
                project.statusArsip === "arsip" ||
                project.isTuntas;

              return (
                <motion.div
                  layout
                  key={project.ProyekId}
                  initial={{
                    opacity: 0,
                    x: -8,
                  }}
                  animate={{
                    opacity: 1,
                    x: 0,
                  }}
                  exit={{
                    opacity: 0,
                    x: 8,
                  }}
                  transition={{
                    duration: 0.18,
                    delay: Math.min(index * 0.015, 0.12),
                  }}
                  className={`group flex w-full items-center gap-2 border-l-[3px] px-3 py-3 transition-colors sm:gap-3 sm:px-5 ${
                    selected
                      ? "border-l-[#0875D1] bg-blue-50/70"
                      : "border-l-transparent bg-white hover:bg-slate-50"
                  }`}
                >
                  {/* TOMBOL PILIH PROYEK */}
                  <button
                    type="button"
                    onClick={() =>
                      onSelect?.(project.ProyekId)
                    }
                    aria-pressed={selected}
                    aria-label={`Pilih proyek ${project.NamaProyek}`}
                    className="flex min-w-0 flex-1 items-center gap-3 text-left outline-none"
                  >
                    {/* LOGO */}
                    <span
                      className={`flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-lg border ${
                        selected
                          ? "border-blue-100 bg-white"
                          : "border-slate-100 bg-slate-50"
                      }`}
                    >
                      <ProjectLogo
                        jenis={project.jenisKey}
                        className="h-8 w-8"
                        fallbackClassName="text-slate-400"
                      />
                    </span>

                    {/* INFORMASI PROYEK */}
                    <span className="min-w-0 flex-1">
                      <span className="flex flex-wrap items-center gap-1.5">
                        <span className="text-[9px] font-bold uppercase tracking-wide text-slate-400">
                          {project.ProyekId}
                        </span>

                        <span className="rounded bg-slate-100 px-1.5 py-0.5 text-[9px] font-semibold text-slate-500">
                          {project.jenisLabel}
                        </span>
                      </span>

                      <span className="mt-1 block truncate text-xs font-semibold leading-snug text-slate-800">
                        {project.NamaProyek}
                      </span>

                      <span className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-[10px] text-slate-500">
                        <span>
                          {project.totalSelesai || 0}/4 bidang selesai
                        </span>

                        <span className="inline-flex items-center gap-1">
                          <span className="h-1.5 w-1.5 rounded-full bg-[#0875D1]" />
                          Progres {project.progress || 0}%
                        </span>
                      </span>
                    </span>

                    {/* INDIKATOR */}
                    <ChevronRight
                      size={17}
                      className={`shrink-0 transition-transform ${
                        selected
                          ? "translate-x-0.5 text-[#0875D1]"
                          : "text-slate-300 group-hover:translate-x-0.5 group-hover:text-[#0875D1]"
                      }`}
                    />
                  </button>

                  {/* =================================================
                      STATUS DAN AKSI PROYEK
                  ================================================= */}

                  <div className="flex shrink-0 items-center gap-1.5 border-l border-slate-200 pl-2 sm:pl-3">

                    {archived ? (
                      /* PROYEK TERARSIPKAN */
                      <button
                        type="button"
                        onClick={() =>
                          onOpenArchive?.(project)
                        }
                        title="Lihat proyek di Menu Arsip"
                        aria-label={`Lihat ${project.NamaProyek} di Menu Arsip`}
                        className="inline-flex h-8 items-center justify-center gap-1.5 rounded-lg border border-amber-200 bg-amber-50 px-2.5 text-[10px] font-semibold text-amber-700 transition hover:border-amber-300 hover:bg-amber-100"
                      >
                        <Archive size={13} />
                        Terarsipkan
                      </button>
                    ) : (
                      <>
                        {/* STATUS AKTIF */}
                        <span className="inline-flex h-8 items-center gap-1 rounded-lg bg-green-50 px-2.5 text-[10px] font-semibold text-green-700">
                          <span className="h-1.5 w-1.5 rounded-full bg-green-500" />
                          Aktif
                        </span>

                        {/* EDIT */}
                        {typeof onEdit === "function" && (
                          <button
                            type="button"
                            onClick={() => onEdit(project)}
                            title="Edit proyek"
                            aria-label={`Edit proyek ${project.NamaProyek}`}
                            className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-500 transition hover:border-blue-200 hover:bg-blue-50 hover:text-[#0875D1] focus:outline-none focus:ring-2 focus:ring-blue-100"
                          >
                            <Pencil size={14} />
                          </button>
                        )}

                        {/* HAPUS */}
                        {typeof onDelete === "function" && (
                          <button
                            type="button"
                            onClick={() => onDelete(project)}
                            title="Hapus proyek"
                            aria-label={`Hapus proyek ${project.NamaProyek}`}
                            className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-500 transition hover:border-red-200 hover:bg-red-50 hover:text-red-600 focus:outline-none focus:ring-2 focus:ring-red-100"
                          >
                            <Trash2 size={14} />
                          </button>
                        )}
                      </>
                    )}
                  </div>
                </motion.div>
              );
            })}
          </AnimatePresence>
        </motion.div>
      )}

      {/* FOOTER */}
      {projects.length > 0 && (
        <div className="border-t border-slate-100 bg-slate-50/70 px-4 py-2.5 sm:px-5">
          <p className="text-[9px] text-slate-400">
            Menampilkan {projects.length} proyek sesuai pencarian dan filter.
          </p>
        </div>
      )}
    </section>
  );
}
