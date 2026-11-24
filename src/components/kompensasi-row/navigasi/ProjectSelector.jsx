
import { useMemo, useState } from "react";
import {
  Search,
  UtilityPole,
  Building2,
  Factory,
  MapPin,
  ArrowRight,
  LoaderCircle,
  FolderOpen,
  AlertCircle,
  RefreshCw,
  X,
} from "lucide-react";

const FILTER_OPTIONS = [
  { label: "Semua Proyek", value: "semua" },
  { label: "SUTT", value: "SUTT" },
  { label: "GI", value: "GI" },
  { label: "Pembangkit", value: "Pembangkit" },
];

const getKategoriProyek = (jenis = "") => {
  const value = String(jenis).toLowerCase().trim();

  if (
    value === "sutt" ||
    value.includes("saluran udara")
  ) {
    return "SUTT";
  }

  if (
    value === "gi" ||
    value.includes("gardu induk")
  ) {
    return "GI";
  }

  if (value.includes("pembangkit")) {
    return "Pembangkit";
  }

  return "Lainnya";
};

const getProjectIcon = (kategori) => {
  switch (kategori) {
    case "SUTT":
      return UtilityPole;

    case "GI":
      return Building2;

    case "Pembangkit":
      return Factory;

    default:
      return FolderOpen;
  }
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
        activeFilter === "semua" ||
        kategori === activeFilter;

      const sesuaiPencarian = [
        project.NamaProyek,
        project.ProyekId,
        project.Jenis,
        project.Perizinan,
      ]
        .filter(Boolean)
        .some((item) =>
          String(item).toLowerCase().includes(keyword)
        );

      return sesuaiKategori && sesuaiPencarian;
    });
  }, [projects, search, activeFilter]);

  const handleReset = () => {
    setSearch("");
    setActiveFilter("semua");
  };

  return (
    <section className="w-full space-y-5">

      {/* Heading */}
      <div>
        <h2 className="text-base font-semibold text-slate-800">
          Pilih Proyek
        </h2>

      </div>

      {/* Search */}
      <div className="relative">
        <Search
          size={18}
          className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
        />

        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Cari nama, kode, atau jenis proyek..."
          className="h-11 w-full rounded-lg border border-slate-200 bg-white pl-10 pr-10 text-sm text-slate-700 outline-none transition placeholder:text-slate-400 focus:border-[#0875D1] focus:ring-2 focus:ring-blue-100"
        />

        {search && (
          <button
            type="button"
            onClick={() => setSearch("")}
            aria-label="Hapus pencarian"
            className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700"
          >
            <X size={17} />
          </button>
        )}
      </div>

      {/* Filter Kategori */}
      <div className="flex gap-2 overflow-x-auto border-b border-slate-200 pb-2">
        {FILTER_OPTIONS.map((option) => {
          const isActive = activeFilter === option.value;

          return (
            <button
              key={option.value}
              type="button"
              onClick={() => setActiveFilter(option.value)}
              className={`shrink-0 rounded-lg px-4 py-2 text-xs font-medium transition ${
                isActive
                  ? "bg-[#0875D1] text-white"
                  : "bg-slate-100 text-slate-600 hover:bg-slate-200"
              }`}
            >
              {option.label}
            </button>
          );
        })}
      </div>

      {/* Error State */}
      {error && (
        <div className="flex items-center justify-between gap-3 rounded-lg border border-red-200 bg-red-50 p-3">
          <div className="flex items-center gap-2 text-sm text-red-700">
            <AlertCircle size={17} />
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

      {/* Loading State */}
      {loading && projects.length === 0 && (
        <div className="flex min-h-48 flex-col items-center justify-center gap-3 rounded-xl border border-slate-200 bg-white">
          <LoaderCircle
            size={26}
            className="animate-spin text-[#0875D1]"
          />

          <p className="text-xs text-slate-500">
            Memuat daftar proyek...
          </p>
        </div>
      )}

      {/* Empty Project State */}
      {!loading && !error && projects.length === 0 && (
        <div className="flex min-h-48 flex-col items-center justify-center rounded-xl border border-dashed border-slate-300 bg-white px-4 text-center">
          <FolderOpen
            size={32}
            className="mb-2 text-slate-400"
            strokeWidth={1.5}
          />

          <p className="text-sm font-semibold text-slate-700">
            Belum ada proyek
          </p>

          <p className="mt-1 max-w-sm text-xs text-slate-500">
            Belum terdapat proyek yang dapat dikelola
            pada halaman ini.
          </p>
        </div>
      )}

      {/* Project List */}
      {!loading && projects.length > 0 && (
        <div className="space-y-3">

          <div className="flex items-center justify-between">
            <h3 className="text-sm font-semibold text-slate-800">
              Daftar Proyek
            </h3>

            <span className="text-xs text-slate-500">
              {filteredProjects.length} proyek
            </span>
          </div>

          {filteredProjects.length > 0 ? (
            <div className="divide-y divide-slate-100 overflow-hidden rounded-xl border border-slate-200 bg-white">

              {filteredProjects.map((project) => {
                const kategori = getKategoriProyek(project.Jenis);
                const ProjectIcon = getProjectIcon(kategori);

                return (
                  <button
                    key={project.ProyekId}
                    type="button"
                    onClick={() => onSelect?.(project)}
                    className="group flex w-full items-center gap-3 px-4 py-4 text-left transition hover:bg-blue-50/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#0875D1] sm:px-5"
                  >

                    {/* Icon Jenis Proyek */}
                    <div
                      className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-lg ${getIconStyle(kategori)}`}
                    >
                      <ProjectIcon
                        size={23}
                        strokeWidth={1.8}
                      />
                    </div>

                    {/* Project Information */}
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <h4 className="text-sm font-semibold leading-snug text-slate-800 group-hover:text-[#0875D1]">
                          {project.NamaProyek ||
                            "Nama proyek tidak tersedia"}
                        </h4>

                        <span className="rounded-md bg-blue-50 px-2 py-0.5 text-[10px] font-semibold text-[#0875D1]">
                          {kategori}
                        </span>
                      </div>

                      <div className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-500">
                        <span>
                          {project.ProyekId}
                        </span>

                        <span className="hidden text-slate-300 sm:inline">
                          |
                        </span>

                        <span className="inline-flex items-center gap-1">
                          <MapPin size={12} />
                          {project.Perizinan ||
                            "Informasi tambahan belum tersedia"}
                        </span>
                      </div>
                    </div>

                    {/* Action */}
                    <div className="flex shrink-0 items-center gap-2 text-xs font-medium text-[#0875D1]">
                      <span className="hidden sm:inline">
                        Pilih
                      </span>

                      <ArrowRight
                        size={17}
                        className="transition-transform group-hover:translate-x-1"
                      />
                    </div>

                  </button>
                );
              })}

            </div>
          ) : (
            <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-slate-300 bg-white px-4 py-10 text-center">
              <Search
                size={28}
                className="mb-2 text-slate-400"
              />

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
