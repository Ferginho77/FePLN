
import { useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  Search,
  Filter,
  ArrowUpRight,
  FolderKanban,
  CheckCircle2,
  Activity,
} from "lucide-react";
import { Link } from "react-router-dom";

const FIELD_COLUMNS = [
  { key: "perizinan", label: "Perizinan" },
  { key: "pengadaan", label: "Pengadaan Tanah" },
  { key: "row", label: "Kompensasi ROW" },
  { key: "sertifikasi", label: "Sertifikasi" },
];

const getProgressColor = (value) => {
  if (value >= 100) return "bg-emerald-500";
  if (value >= 50) return "bg-[#0875D1]";
  if (value > 0) return "bg-amber-500";
  return "bg-slate-300";
};

const getStatusStyle = (project) => {
  if (project.statusArsip === "arsip") {
    return "bg-emerald-50 text-emerald-700 ring-emerald-100";
  }

  return "bg-blue-50 text-[#0875D1] ring-blue-100";
};

function ProgressCell({ value = 0, label }) {
  const progress = Math.max(
    0,
    Math.min(100, Number(value) || 0),
  );

  return (
    <div className="min-w-[92px] space-y-1">
      <div className="flex items-center justify-between gap-2">
        <span className="text-[10px] font-semibold text-slate-600">
          {label}
        </span>

        <span className="text-[10px] font-bold tabular-nums text-[#18334F]">
          {progress}%
        </span>
      </div>

      <div className="h-1.5 overflow-hidden rounded-full bg-slate-100">
        <motion.div
          initial={{ width: 0 }}
          animate={{ width: `${progress}%` }}
          transition={{
            duration: 0.65,
            ease: "easeOut",
          }}
          className={`h-full rounded-full ${getProgressColor(progress)}`}
        />
      </div>
    </div>
  );
}

export default function DashboardTable({
  projects = [],
  loading = false,
}) {
  const [activeTab, setActiveTab] = useState("aktif");
  const [searchQuery, setSearchQuery] = useState("");
  const [filterType, setFilterType] = useState("ALL");
  const [sortBy, setSortBy] = useState("name");

  const activeCount = projects.filter(
    (project) => project.statusArsip !== "arsip",
  ).length;

  const completedCount = projects.filter(
    (project) => project.statusArsip === "arsip",
  ).length;

  const filteredProjects = useMemo(() => {
    return projects
      .filter((project) => {
        const isCompleted = project.statusArsip === "arsip";

        const matchTab =
          activeTab === "selesai"
            ? isCompleted
            : !isCompleted;

        const query = searchQuery.trim().toLowerCase();

        const matchSearch =
          !query ||
          String(project.NamaProyek || "")
            .toLowerCase()
            .includes(query) ||
          String(project.dashboardId || "")
            .toLowerCase()
            .includes(query);

        const matchType =
          filterType === "ALL" ||
          project.dashboardType === filterType;

        return matchTab && matchSearch && matchType;
      })
      .sort((a, b) => {
        if (sortBy === "progress-low") {
          return a.progressTotal - b.progressTotal;
        }

        if (sortBy === "progress-high") {
          return b.progressTotal - a.progressTotal;
        }

        return String(a.NamaProyek || "").localeCompare(
          String(b.NamaProyek || ""),
          "id",
        );
      });
  }, [
    projects,
    activeTab,
    searchQuery,
    filterType,
    sortBy,
  ]);

  return (
    <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
      <div className="flex flex-col gap-4 border-b border-slate-100 p-4 sm:p-5 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <div className="flex items-center gap-2">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-50 text-[#0875D1]">
              <FolderKanban size={18} />
            </div>

            <div>
              <h2 className="text-sm font-bold text-[#18334F]">
                Monitoring Proyek
              </h2>

              <p className="text-[11px] text-slate-500">
                Progres empat bidang setiap proyek
              </p>
            </div>
          </div>

          <div className="mt-4 inline-flex rounded-xl bg-slate-100 p-1">
            <button
              type="button"
              onClick={() => setActiveTab("aktif")}
              className={`inline-flex items-center gap-2 rounded-lg px-3 py-2 text-xs font-semibold transition ${
                activeTab === "aktif"
                  ? "bg-white text-[#0875D1] shadow-sm"
                  : "text-slate-500 hover:text-slate-700"
              }`}
            >
              <Activity size={14} />
              Aktif

              <span className="rounded-full bg-blue-50 px-1.5 py-0.5 text-[10px] text-[#0875D1]">
                {activeCount}
              </span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab("selesai")}
              className={`inline-flex items-center gap-2 rounded-lg px-3 py-2 text-xs font-semibold transition ${
                activeTab === "selesai"
                  ? "bg-white text-emerald-700 shadow-sm"
                  : "text-slate-500 hover:text-slate-700"
              }`}
            >
              <CheckCircle2 size={14} />
              Selesai

              <span className="rounded-full bg-emerald-50 px-1.5 py-0.5 text-[10px] text-emerald-700">
                {completedCount}
              </span>
            </button>
          </div>
        </div>

        <div className="flex flex-col gap-2 sm:flex-row">
          <div className="relative min-w-0 sm:min-w-[210px]">
            <Search
              size={15}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
            />

            <input
              type="search"
              value={searchQuery}
              onChange={(event) =>
                setSearchQuery(event.target.value)
              }
              placeholder="Cari nama proyek..."
              className="w-full rounded-lg border border-slate-200 bg-slate-50 py-2 pl-9 pr-3 text-xs text-slate-700 outline-none transition focus:border-[#0875D1] focus:ring-2 focus:ring-blue-100"
            />
          </div>

          <div className="flex gap-2">
            <label className="flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-2.5">
              <Filter
                size={13}
                className="text-slate-400"
              />

              <select
                value={filterType}
                onChange={(event) =>
                  setFilterType(event.target.value)
                }
                className="max-w-[135px] bg-transparent py-2 text-xs text-slate-600 outline-none"
              >
                <option value="ALL">Semua Jenis</option>
                <option value="SUTT">SUTT</option>
                <option value="GI">Gardu Induk (GI)</option>
                <option value="Pembangkit">Pembangkit</option>
              </select>
            </label>

            <select
              value={sortBy}
              onChange={(event) =>
                setSortBy(event.target.value)
              }
              className="rounded-lg border border-slate-200 bg-white px-2.5 py-2 text-xs text-slate-600 outline-none focus:border-[#0875D1]"
              aria-label="Urutkan proyek"
            >
              <option value="name">Nama proyek</option>
              <option value="progress-low">
                Progres terendah
              </option>
              <option value="progress-high">
                Progres tertinggi
              </option>
            </select>
          </div>
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full min-w-[1120px] border-collapse text-left">
          <thead>
            <tr className="border-b border-slate-100 bg-slate-50/80 text-[10px] font-bold uppercase tracking-wide text-slate-500">
              <th className="px-4 py-3">Proyek</th>
              <th className="px-3 py-3">Jenis</th>

              {FIELD_COLUMNS.map((field) => (
                <th
                  key={field.key}
                  className="min-w-[125px] px-3 py-3"
                >
                  {field.label}
                </th>
              ))}

              <th className="min-w-[125px] px-3 py-3">
                Progres Total
              </th>

              <th className="px-3 py-3">Status</th>
              <th className="px-4 py-3 text-right">Aksi</th>
            </tr>
          </thead>

          <tbody className="divide-y divide-slate-100">
            <AnimatePresence mode="wait">
              {filteredProjects.map((project, index) => (
                <motion.tr
                  key={project.dashboardId}
                  initial={{ opacity: 0, y: 7 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -5 }}
                  transition={{
                    duration: 0.2,
                    delay: index * 0.025,
                  }}
                  className="group hover:bg-blue-50/30"
                >
                  <td className="px-4 py-3.5">
                    <div className="text-xs font-semibold text-[#18334F]">
                      {project.NamaProyek || "Tanpa nama proyek"}
                    </div>

                    <div className="mt-1 text-[10px] text-slate-400">
                      {project.dashboardId}
                    </div>
                  </td>

                  <td className="px-3 py-3.5">
                    <span className="rounded-full bg-blue-50 px-2 py-1 text-[10px] font-semibold text-[#0875D1]">
                      {project.dashboardType}
                    </span>
                  </td>

                  {FIELD_COLUMNS.map((field) => (
                    <td
                      key={field.key}
                      className="px-3 py-3.5"
                    >
                      <ProgressCell
                        value={
                          project.bidangProgress?.[field.key] || 0
                        }
                        label={field.label}
                      />
                    </td>
                  ))}

                  <td className="px-3 py-3.5">
                    <div className="flex items-center gap-2">
                      <div className="h-1.5 w-16 overflow-hidden rounded-full bg-slate-100">
                        <motion.div
                          initial={{ width: 0 }}
                          animate={{
                            width: `${Math.max(
                              0,
                              Math.min(
                                100,
                                project.progressTotal || 0,
                              ),
                            )}%`,
                          }}
                          transition={{ duration: 0.7 }}
                          className="h-full rounded-full bg-[#0875D1]"
                        />
                      </div>

                      <span className="text-[11px] font-bold tabular-nums text-[#18334F]">
                        {project.progressTotal || 0}%
                      </span>
                    </div>
                  </td>

                  <td className="px-3 py-3.5">
                    <span
                      className={`inline-flex rounded-full px-2 py-1 text-[10px] font-semibold ring-1 ring-inset ${getStatusStyle(project)}`}
                    >
                      {project.statusArsip === "arsip"
                        ? "Selesai"
                        : "Berjalan"}
                    </span>
                  </td>

                  <td className="px-4 py-3.5 text-right">
                    <Link
                      to="/proyek"
                      title="Buka daftar proyek"
                      className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-[10px] font-bold text-[#0875D1] transition hover:bg-blue-50"
                    >
                      Detail
                      <ArrowUpRight size={13} />
                    </Link>
                  </td>
                </motion.tr>
              ))}
            </AnimatePresence>

            {filteredProjects.length === 0 && (
              <tr>
                <td
                  colSpan={9}
                  className="px-4 py-12 text-center"
                >
                  <div className="mx-auto flex h-10 w-10 items-center justify-center rounded-xl bg-slate-100 text-slate-400">
                    <FolderKanban size={19} />
                  </div>

                  <p className="mt-3 text-xs font-semibold text-slate-600">
                    {loading
                      ? "Memuat data proyek..."
                      : "Tidak ada proyek ditemukan"}
                  </p>

                  <p className="mt-1 text-[11px] text-slate-400">
                    Coba ubah kata kunci atau filter yang digunakan.
                  </p>
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      <div className="flex flex-col gap-2 border-t border-slate-100 bg-slate-50/70 px-4 py-3 text-[10px] text-slate-500 sm:flex-row sm:items-center sm:justify-between">
        <span>
          Menampilkan {filteredProjects.length} dari{" "}
          {projects.length} proyek
        </span>

        <Link
          to="/proyek"
          className="inline-flex items-center gap-1 font-bold text-[#0875D1] hover:text-blue-800"
        >
          Buka Semua Proyek
          <ArrowUpRight size={12} />
        </Link>
      </div>
    </div>
  );
}
