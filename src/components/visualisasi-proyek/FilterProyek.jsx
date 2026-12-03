
import { useEffect, useRef } from "react";
import {
  Search,
  FolderKanban,
  ChevronDown,
  Check,
  X,
} from "lucide-react";

export function normalizeCategory(jenis = "") {
  const value = jenis.toLowerCase();

  if (
    value.includes("sutt") ||
    value.includes("saluran udara")
  ) {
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
  const dropdownRef = useRef(null);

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

    const searchMatch = (project.NamaProyek || "")
      .toLowerCase()
      .includes((search || "").toLowerCase());

    return categoryMatch && searchMatch;
  });

  const selectedProject = projects.find(
    (project) => project.ProyekId === projectId
  );

  useEffect(() => {
    const handleOutsideClick = (event) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target)
      ) {
        // Search tetap dipertahankan ketika dropdown ditutup.
        // Dropdown akan dikelola oleh CSS/HTML di bawah.
        dropdownRef.current.classList.remove("is-open");
      }
    };

    const handleEscape = (event) => {
      if (event.key === "Escape") {
        dropdownRef.current?.classList.remove("is-open");
      }
    };

    document.addEventListener("mousedown", handleOutsideClick);
    document.addEventListener("keydown", handleEscape);

    return () => {
      document.removeEventListener("mousedown", handleOutsideClick);
      document.removeEventListener("keydown", handleEscape);
    };
  }, []);

  const toggleDropdown = () => {
    dropdownRef.current?.classList.toggle("is-open");
  };

  const closeDropdown = () => {
    dropdownRef.current?.classList.remove("is-open");
  };

  const handleSelectProject = (id) => {
    setProjectId(id);
    setSearch("");
    closeDropdown();
  };

  return (
    <div className="visual-filter">

      {/* OPSI KATEGORI */}
      <div className="visual-filter-categories">
        {categories.map((item, index) => (
          <button
            key={item}
            type="button"
            className={`visual-category-button ${
              category === item ? "active" : ""
            }`}
            onClick={() => {
              setCategory(item);
              setProjectId("");
              setSearch("");
            }}
            aria-pressed={category === item}
            style={{ "--item-index": index }}
          >
            {item === "Semua Proyek" ? "Semua" : item}
          </button>
        ))}
      </div>

      {/* DROPDOWN + SEARCH TERPADU */}
      <div className="visual-project-dropdown" ref={dropdownRef}>

        <button
          type="button"
          className="visual-project-select"
          onClick={toggleDropdown}
          aria-label="Cari dan pilih proyek"
        >
          <FolderKanban size={14} />

          <span className="visual-project-select-text">
            {selectedProject?.NamaProyek || "Pilih Proyek"}
          </span>

          <ChevronDown
            size={14}
            className="visual-select-chevron"
          />
        </button>

        <div className="visual-project-dropdown-menu">

          {/* SEARCH DI DALAM DROPDOWN */}
          <div className="visual-dropdown-search">
            <Search size={14} />

            <input
              type="search"
              value={search || ""}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Cari nama proyek..."
              aria-label="Cari nama proyek"
            />

            {search && (
              <button
                type="button"
                onClick={() => setSearch("")}
                aria-label="Hapus pencarian"
              >
                <X size={13} />
              </button>
            )}
          </div>

          {/* JUDUL DAFTAR */}
          <div className="visual-dropdown-heading">
            <div>
              <strong>Daftar Proyek</strong>
              <span>
                {filteredProjects.length} proyek ditemukan
              </span>
            </div>

            {selectedProject && (
              <button
                type="button"
                className="visual-dropdown-reset"
                onClick={() => handleSelectProject("")}
                title="Hapus pilihan proyek"
              >
                <X size={14} />
              </button>
            )}
          </div>

          {/* DAFTAR PROYEK */}
          <div className="visual-dropdown-options">
            {filteredProjects.length > 0 ? (
              filteredProjects.map((project, index) => {
                const isSelected =
                  project.ProyekId === projectId;

                return (
                  <button
                    type="button"
                    key={project.ProyekId}
                    className={`visual-dropdown-option ${
                      isSelected ? "selected" : ""
                    }`}
                    onClick={() =>
                      handleSelectProject(project.ProyekId)
                    }
                    style={{ "--item-index": index }}
                  >
                    <div className="visual-dropdown-option-icon">
                      <FolderKanban size={15} />
                    </div>

                    <div className="visual-dropdown-option-info">
                      <strong>{project.NamaProyek}</strong>
                      <span>{project.category}</span>
                    </div>

                    {isSelected && (
                      <Check
                        size={15}
                        className="visual-dropdown-check"
                      />
                    )}
                  </button>
                );
              })
            ) : (
              <div className="visual-dropdown-empty">
                <Search size={20} />
                <strong>Proyek tidak ditemukan</strong>
                <span>
                  Coba gunakan kata pencarian lainnya.
                </span>
              </div>
            )}
          </div>

        </div>
      </div>
    </div>
  );
}
