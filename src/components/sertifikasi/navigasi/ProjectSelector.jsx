
import { useMemo, useState } from "react";
import {
  Search,
  ArrowRight,
  FolderOpen,
  Award,
  UserRound,
} from "lucide-react";
import { motion } from "framer-motion";
import ProjectLogo from "../../../assets/logo/ProjectLogo";

const kategori = (jenis = "") => {
  const value = String(jenis).toLowerCase();

  if (value.includes("sutt") || value.includes("saluran udara")) return "SUTT";
  if (value.includes("gardu induk") || value === "gi") return "GI";
  if (value.includes("pembangkit")) return "Pembangkit";

  return "Lainnya";
};

export default function ProjectSelector({ projects = [], onSelect }) {
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("Semua");

  const hasil = useMemo(() => {
    const keyword = search.toLowerCase().trim();

    return projects.filter((project) => {
      const cocokFilter =
        filter === "Semua" || kategori(project.Jenis) === filter;

      const cocokSearch = [
        project.NamaProyek,
        project.ProyekId,
        project.Jenis,
      ].some((value) =>
        String(value || "").toLowerCase().includes(keyword),
      );

      return cocokFilter && cocokSearch;
    });
  }, [projects, search, filter]);

  return (
    <section className="space-y-4">
      <motion.header
        initial={{ opacity: 0, y: -8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35 }}
        className="relative isolate overflow-hidden rounded-2xl bg-gradient-to-br from-[#0875D1] via-[#0868BC] to-[#064F91] px-5 py-6 text-white sm:px-7"
      >
        <Award className="pointer-events-none absolute -right-5 -top-8 -z-10 h-52 w-52 rotate-[-12deg] text-white opacity-[0.10]" />

        <p className="text-[10px] font-bold uppercase tracking-[0.15em] text-blue-100">
          Bidang Pekerjaan
        </p>

        <h1 className="mt-1 text-xl font-bold tracking-tight text-white sm:text-2xl">
          Sertifikasi
        </h1>

        <p className="mt-1.5 max-w-2xl text-xs leading-relaxed text-blue-100 sm:text-sm">
          Pilih proyek untuk memantau proses sertifikasi bidang tanah yang telah bebas.
        </p>

        <div className="relative mt-5 max-w-2xl">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Cari nama atau ID proyek..."
            className="w-full rounded-lg border border-white/20 bg-white px-10 py-3 text-sm text-slate-700 outline-none placeholder:text-slate-400 focus:ring-2 focus:ring-white/40"
          />
        </div>

        <div className="mt-3 flex gap-2 overflow-x-auto pb-1">
          {["Semua", "SUTT", "GI", "Pembangkit"].map((item) => (
            <button
              key={item}
              type="button"
              onClick={() => setFilter(item)}
              className={`shrink-0 rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                filter === item
                  ? "bg-white text-[#075DA8]"
                  : "border border-white/30 bg-white/10 text-white hover:bg-white/20"
              }`}
            >
              {item === "Semua" ? "Semua Proyek" : item}
            </button>
          ))}
        </div>
      </motion.header>

      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
        <div className="flex items-center justify-between border-b border-slate-100 px-4 py-3">
          <div>
            <h2 className="text-sm font-semibold text-slate-800">
              Daftar Proyek
            </h2>
            <p className="mt-0.5 text-[11px] text-slate-500">
              {hasil.length} proyek tersedia
            </p>
          </div>
        </div>

        {hasil.length === 0 ? (
          <div className="px-5 py-12 text-center">
            <FolderOpen className="mx-auto mb-2 text-slate-300" size={28} />
            <p className="text-sm font-medium text-slate-700">
              Proyek tidak ditemukan
            </p>
            <p className="mt-1 text-xs text-slate-400">
              Coba kata kunci atau filter lain.
            </p>
          </div>
        ) : (
          <div className="divide-y divide-slate-100">
            {hasil.map((project, index) => {
              const konsultan = String(
                project.konsultan?.sertifikasi || ""
              ).trim();

              return (
                <motion.button
                  key={project.ProyekId}
                  type="button"
                  initial={{ opacity: 0, y: 7 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.25, delay: index * 0.04 }}
                  onClick={() => onSelect(project)}
                  className="group flex w-full items-center gap-3 px-4 py-4 text-left transition hover:bg-blue-50/50 sm:px-5"
                >
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-blue-50 text-[#0875D1]">
                    <ProjectLogo
                      jenis={project.Jenis}
                      className="h-8 w-8"
                      fallbackClassName="text-slate-400"
                    />
                  </span>

                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-sm font-semibold text-slate-800">
                      {project.NamaProyek || "Nama proyek tidak tersedia"}
                    </span>

                    {/* Detail jenis proyek dan konsultan */}
                    <span className="mt-2 flex min-w-0 flex-wrap items-center gap-x-5 gap-y-2">
                      <span className="inline-flex min-w-0 items-center gap-1.5">
                        <ProjectLogo
                          jenis={project.Jenis}
                          className="h-4 w-4 shrink-0"
                          fallbackClassName="text-slate-400"
                        />
                        <span className="truncate text-xs font-medium text-slate-600">
                          {project.Jenis || "Jenis proyek belum tersedia"}
                        </span>
                      </span>

                      <span className="inline-flex min-w-0 items-center gap-1.5">
                        <UserRound
                          size={14}
                          strokeWidth={1.8}
                          className="shrink-0 text-slate-400"
                        />
                        <span className="truncate text-xs font-medium text-slate-600">
                          {konsultan || "Belum ditentukan"}
                        </span>
                      </span>
                    </span>
                  </span>

                  <ArrowRight
                    size={17}
                    className="shrink-0 text-slate-300 transition group-hover:translate-x-1 group-hover:text-[#0875D1]"
                  />
                </motion.button>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
