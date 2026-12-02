
import { Filter, FolderKanban } from "lucide-react";

export function normalizeCategory(jenis = "") {
  const value = jenis.toLowerCase();

  if (value.includes("sutt") || value.includes("saluran udara")) {
    return "SUTT";
  }

  if (value.includes("gardu") || value === "gi") {
    return "GI";
  }

  if (value.includes("pembangkit")) {
    return "Pembangkit";
  }

  return "Lainnya";
}

export default function FilterProyek({
  projects = [],
  category,
  setCategory,
  projectId,
  setProjectId,
}) {
  const categories = ["SUTT", "GI", "Pembangkit"];

  const filteredProjects = projects.filter(
    (project) => project.category === category
  );

  const handleCategoryChange = (value) => {
    setCategory(value);
    setProjectId("");
  };

  return (
    <section className="grid grid-cols-1 gap-3 rounded-xl border border-slate-200 bg-white p-4 md:grid-cols-2">
      <div>
        <label className="mb-2 flex items-center gap-2 text-xs font-semibold text-slate-600">
          <Filter size={15} className="text-blue-600" />
          Kategori Proyek
        </label>

        <select
          value={category}
          onChange={(event) =>
            handleCategoryChange(event.target.value)
          }
          className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-700 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
        >
          {categories.map((item) => (
            <option key={item} value={item}>
              {item}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label className="mb-2 flex items-center gap-2 text-xs font-semibold text-slate-600">
          <FolderKanban size={15} className="text-blue-600" />
          Nama Proyek
        </label>

        <select
          value={projectId}
          onChange={(event) => setProjectId(event.target.value)}
          className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-700 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
        >
          <option value="">Semua proyek kategori {category}</option>

          {filteredProjects.map((project) => (
            <option
              key={project.ProyekId}
              value={project.ProyekId}
            >
              {project.NamaProyek}
            </option>
          ))}
        </select>
      </div>
    </section>
  );
}
