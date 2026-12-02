
import { Search, FolderKanban, ChevronDown } from "lucide-react";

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
  search,
  setSearch,
}) {
  const categories = [
    "Semua Proyek",
    "SUTT",
    "GI",
    "Pembangkit",
  ];

  const filteredProjects = projects.filter((project) => {
    const categoryMatch =
      category === "Semua Proyek" ||
      project.category === category;

    const searchMatch = project.NamaProyek
      ?.toLowerCase()
      .includes((search || "").toLowerCase());

    return categoryMatch && searchMatch;
  });

  return (
    <section className="visual-filter">
      <div className="visual-filter-categories">
        {categories.map((item) => (
          <button
            type="button"
            key={item}
            onClick={() => setCategory(item)}
            className={`visual-category-button ${
              category === item ? "active" : ""
            }`}
          >
            {item}
          </button>
        ))}
      </div>

      <span className="visual-filter-divider" />

      <label className="visual-project-search">
        <Search size={14} />

        <input
          type="search"
          value={search || ""}
          onChange={(event) => setSearch(event.target.value)}
          placeholder="Cari nama proyek..."
          aria-label="Cari nama proyek"
        />
      </label>

      <label className="visual-project-select">
        <FolderKanban size={14} />

        <select
          value={projectId}
          onChange={(event) => setProjectId(event.target.value)}
          aria-label="Pilih proyek"
        >
          <option value="">
            {category === "Semua Proyek"
              ? "Semua proyek"
              : `Pilih proyek ${category}`}
          </option>

          {filteredProjects.map((project) => (
            <option
              key={project.ProyekId}
              value={project.ProyekId}
            >
              {project.NamaProyek}
            </option>
          ))}
        </select>

        <ChevronDown className="visual-select-chevron" size={13} />
      </label>
    </section>
  );
}
