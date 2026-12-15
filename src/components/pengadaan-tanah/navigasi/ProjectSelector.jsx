
import { useMemo, useState } from "react";
import {
  Search,
  ArrowRight,
  LoaderCircle,
  FolderOpen,
  AlertCircle,
  RefreshCw,
  X,
  Map,
  UserRound,
} from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";
import ProjectLogo from "../../../assets/logo/ProjectLogo";

const FILTER_OPTIONS = [
  { label: "Semua Proyek", value: "semua" },
  { label: "SUTT", value: "SUTT" },
  { label: "GI", value: "GI" },
  { label: "Pembangkit", value: "Pembangkit" },
];

const getKategoriProyek = (jenis = "") => {
  const value = String(jenis).toLowerCase().trim();

  if (value === "sutt" || value.includes("saluran udara")) return "SUTT";
  if (value === "gi" || value.includes("gardu induk")) return "GI";
  if (value.includes("pembangkit")) return "Pembangkit";

  return "Lainnya";
};

const getIconStyle = (kategori) => {
  switch (kategori) {
    case "SUTT":
      return "bg-blue-50 text-[#0875D1]";
    case "GI":
      return "bg-indigo-50 text-indigo-600";
    case "Pembangkit":
      return "bg-amber-50 text-amber-600";
    default:
      return "bg-slate-100 text-slate-500";
  }
};

const headerVariants = {
  hidden: { opacity: 0, y: -10 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.4, ease: "easeOut" },
  },
};

const listVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.05 },
  },
};

const rowVariants = {
  hidden: { opacity: 0, y: 8 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.25, ease: "easeOut" },
  },
  exit: { opacity: 0, y: -5, transition: { duration: 0.15 } },
};

export default function ProjectSelector({
  projects = [],
  loading = false,
  error = "",
  onSelect,
  onRetry,
}) {
  const [search, setSearch] = useState("");
  const [activeFilter, setActiveFilter] = useState("semua");

  const filteredProjects = useMemo(() => {
    const keyword = search.toLowerCase().trim();

    return projects.filter((project) => {
      const kategori = getKategoriProyek(project.Jenis);

      const sesuaiKategori =
        activeFilter === "semua" || kategori === activeFilter;

      const sesuaiPencarian = [
        project.NamaProyek,
        project.ProyekId,
        project.Jenis,
        project.Perizinan,
      ]
        .filter(Boolean)
        .some((item) => String(item).toLowerCase().includes(keyword));

      return sesuaiKategori && sesuaiPencarian;
    });
  }, [projects, search, activeFilter]);

  const handleReset = () => {
    setSearch("");
    setActiveFilter("semua");
  };

  return (
    <section className="w-full space-y-5">
      {/* Header */}
      <motion.div
        variants={headerVariants}
        initial="hidden"
        animate="visible"
        className="relative isolate overflow-hidden rounded-2xl bg-gradient-to-br from-[#0875D1] via-[#0868BC] to-[#064F91] px-5 py-5 text-white shadow-sm sm:px-7 sm:py-6"
      >
        {/* Watermark sesuai ikon sidebar Pengadaan Tanah */}
        <Map
          className="pointer-events-none absolute -right-5 -top-8 -z-10 h-52 w-52 rotate-[-12deg] text-white opacity-[0.10] sm:-right-2 sm:h-60 sm:w-60"
          strokeWidth={1}
        />

        <div className="relative z-10">
          <h2 className="text-xl font-bold tracking-tight text-white sm:text-2xl">
            Pengadaan Tanah
          </h2>

          <p className="mt-1.5 text-sm text-blue-100">
            Pilih proyek untuk melihat monitoring pengadaan tanah.
          </p>

          {/* Search */}
          <div className="relative mt-5 max-w-2xl">
            <Search
              size={18}
              className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
            />

            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Cari nama, kode, atau jenis proyek..."
              className="h-11 w-full rounded-lg border border-white/40 bg-white pl-10 pr-10 text-sm text-slate-700 outline-none transition placeholder:text-slate-400 focus:border-white focus:ring-2 focus:ring-white/30"
            />

            {search && (
              <button
                type="button"
                onClick={() => setSearch("")}
                aria-label="Hapus pencarian"
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700"
              >
                <X size={16} />
              </button>
            )}
          </div>

          {/* Filter */}
          <div className="mt-3.5 flex gap-2 overflow-x-auto pb-1">
            {FILTER_OPTIONS.map((option) => {
              const isActive = activeFilter === option.value;

              return (
                <button
                  key={option.value}
                  type="button"
                  onClick={() => setActiveFilter(option.value)}
                  className={`shrink-0 rounded-full px-4 py-2 text-xs font-semibold transition ${
                    isActive
                      ? "bg-white text-[#0875D1] shadow-sm"
                      : "border border-white/30 bg-white/10 text-white hover:bg-white/20"
                  }`}
                >
                  {option.label}
                </button>
              );
            })}
          </div>
        </div>
      </motion.div>

      {/* Error */}
      {error && (
        <div className="flex items-center justify-between gap-3 rounded-lg border border-red-200 bg-red-50 p-3">
          <div className="flex items-center gap-2 text-sm text-red-700">
            <AlertCircle size={16} />
            <span>{error}</span>
          </div>

          {onRetry && (
            <button
              type="button"
              onClick={onRetry}
              className="inline-flex shrink-0 items-center gap-1.5 text-xs font-semibold text-red-700 hover:text-red-900"
            >
              <RefreshCw size={13} />
              Coba lagi
            </button>
          )}
        </div>
      )}

      {/* Loading */}
      {loading && projects.length === 0 && (
        <div className="flex min-h-40 flex-col items-center justify-center gap-3 rounded-xl border border-slate-200 bg-white">
          <LoaderCircle
            size={25}
            className="animate-spin text-[#0875D1]"
          />
          <p className="text-xs text-slate-500">
            Memuat daftar proyek...
          </p>
        </div>
      )}

      {/* Empty */}
      {!loading && !error && projects.length === 0 && (
        <div className="flex min-h-40 flex-col items-center justify-center rounded-xl border border-dashed border-slate-300 bg-white px-4 text-center">
          <FolderOpen
            size={30}
            className="mb-2 text-slate-400"
            strokeWidth={1.5}
          />
          <p className="text-sm font-semibold text-slate-700">
            Belum ada proyek
          </p>
          <p className="mt-1 max-w-sm text-xs text-slate-500">
            Belum terdapat proyek yang dapat dikelola pada halaman ini.
          </p>
        </div>
      )}

      {/* Daftar Proyek */}
      {!loading && projects.length > 0 && (
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-semibold text-slate-800 sm:text-base">
              Daftar Proyek
            </h3>
            <span className="text-xs text-slate-500">
              {filteredProjects.length} proyek
            </span>
          </div>

          {filteredProjects.length > 0 ? (
            <motion.div
              variants={listVariants}
              initial="hidden"
              animate="visible"
              className="divide-y divide-slate-100 overflow-hidden rounded-xl border border-slate-200 bg-white"
            >
              <AnimatePresence mode="popLayout">
                {filteredProjects.map((project) => {
                  const kategori = getKategoriProyek(project.Jenis);
                  const konsultan = String(
                    project.konsultan?.pengadaan || ""
                  ).trim();

                  return (
                    <motion.button
                      key={project.ProyekId}
                      layout
                      variants={rowVariants}
                      initial="hidden"
                      animate="visible"
                      exit="exit"
                      type="button"
                      onClick={() => onSelect?.(project)}
                      className="group flex w-full items-center gap-3 px-4 py-3.5 text-left transition-colors hover:bg-blue-50/70 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#0875D1] sm:px-5"
                    >
                      <div
                        className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-lg ${getIconStyle(kategori)}`}
                      >
                        <ProjectLogo
                          jenis={project.Jenis}
                          className="h-8 w-8"
                          fallbackClassName="text-slate-400"
                        />
                      </div>

                      <div className="min-w-0 flex-1">
                        <div className="flex min-w-0 flex-wrap items-center gap-2">
                          <h4 className="text-sm font-semibold leading-snug text-slate-800 transition-colors group-hover:text-[#0875D1]">
                            {project.NamaProyek || "Nama proyek tidak tersedia"}
                          </h4>

                          <span className="shrink-0 rounded-md bg-blue-50 px-2 py-0.5 text-[10px] font-semibold text-[#0875D1]">
                            {kategori}
                          </span>
                        </div>

                        {/* Detail jenis proyek dan konsultan */}
                        <div className="mt-2 flex min-w-0 flex-wrap items-center gap-x-5 gap-y-2">
                          <div className="inline-flex min-w-0 items-center gap-1.5">
                            <ProjectLogo
                              jenis={project.Jenis}
                              className="h-4 w-4 shrink-0"
                              fallbackClassName="text-slate-400"
                            />
                            <span className="truncate text-xs font-medium text-slate-600">
                              {project.Jenis || "Jenis proyek belum tersedia"}
                            </span>
                          </div>

                          <div className="inline-flex min-w-0 items-center gap-1.5">
                            <UserRound
                              size={14}
                              strokeWidth={1.8}
                              className="shrink-0 text-slate-400"
                            />
                            <span className="truncate text-xs font-medium text-slate-600">
                              {konsultan || "Belum ditentukan"}
                            </span>
                          </div>
                        </div>
                      </div>

                      <ArrowRight
                        size={17}
                        className="shrink-0 text-slate-400 transition-all group-hover:translate-x-1 group-hover:text-[#0875D1]"
                      />
                    </motion.button>
                  );
                })}
              </AnimatePresence>
            </motion.div>
          ) : (
            <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-slate-300 bg-white px-4 py-8 text-center">
              <Search size={26} className="mb-2 text-slate-400" />
              <p className="text-sm font-semibold text-slate-700">
                Proyek tidak ditemukan
              </p>
              <p className="mt-1 text-xs text-slate-500">
                Coba gunakan kata kunci atau kategori lain.
              </p>
              <button
                type="button"
                onClick={handleReset}
                className="mt-3 text-xs font-semibold text-[#0875D1] hover:underline"
              >
                Reset pencarian dan filter
              </button>
            </div>
          )}
        </div>
      )}
    </section>
  );
}
