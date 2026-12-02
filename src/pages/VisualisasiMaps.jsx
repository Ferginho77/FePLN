
import { useMemo, useState } from "react";
import {
  Map as MapIcon,
  Layers3,
  MapPin,
  Route,
  Pentagon,
  ChevronLeft,
  ChevronRight,
  Copy,
  Check,
} from "lucide-react";

import { dataDumyProyek } from "../data-dumy/datadumyproyek.js";

import FilterProyek, {
  normalizeCategory,
} from "../components/visualisasi-proyek/FilterProyek.jsx";

import UploaderKMZ from "../components/visualisasi-proyek/UploaderKMZ.jsx";
import PetaLeaflet from "../components/visualisasi-proyek/PetaLeaflet.jsx";
import LegendaPeta from "../components/visualisasi-proyek/LegendaPeta.jsx";

export default function VisualisasiMaps() {
  const [category, setCategory] = useState("Semua Proyek");
  const [projectId, setProjectId] = useState("");
  const [search, setSearch] = useState("");
  const [projectFiles, setProjectFiles] = useState({});
  const [selectedCoordinate, setSelectedCoordinate] = useState(null);
  const [panelCollapsed, setPanelCollapsed] = useState(false);
  const [copied, setCopied] = useState(false);

  const projects = useMemo(
    () =>
      dataDumyProyek.map((project) => ({
        ...project,
        category: normalizeCategory(project.Jenis),
      })),
    []
  );

  const categoryProjects = useMemo(() => {
    return projects.filter((project) => {
      const categoryMatch =
        category === "Semua Proyek" ||
        project.category === category;

      const searchMatch = project.NamaProyek
        ?.toLowerCase()
        .includes(search.toLowerCase());

      return categoryMatch && searchMatch;
    });
  }, [projects, category, search]);

  const selectedProject = projects.find(
    (project) => project.ProyekId === projectId
  );

  const visibleFeatures = useMemo(() => {
    return Object.values(projectFiles)
      .filter((file) => {
        const categoryMatch =
          category === "Semua Proyek" ||
          file.category === category;

        const projectMatch =
          !projectId || file.projectId === projectId;

        return categoryMatch && projectMatch;
      })
      .flatMap((file) =>
        file.features.map((feature) => ({
          ...feature,
          projectId: file.projectId,
          projectName: file.projectName,
          category: file.category,
        }))
      );
  }, [projectFiles, category, projectId]);

  const pointCount = visibleFeatures.filter(
    (feature) => feature.type === "Point"
  ).length;

  const lineCount = visibleFeatures.filter(
    (feature) => feature.type === "LineString"
  ).length;

  const polygonCount = visibleFeatures.filter(
    (feature) => feature.type === "Polygon"
  ).length;

  const handleUpload = (result) => {
    setProjectFiles((previous) => ({
      ...previous,
      [result.projectId]: result,
    }));

    setSelectedCoordinate(null);
  };

  const handleCategoryChange = (value) => {
    setCategory(value);
    setProjectId("");
    setSearch("");
    setSelectedCoordinate(null);
  };

  const handleProjectChange = (value) => {
    setProjectId(value);
    setSelectedCoordinate(null);
  };

  const handleCopyCoordinate = async () => {
    if (!selectedCoordinate) return;

    const coordinate =
      `${selectedCoordinate.latitude.toFixed(6)}, ` +
      `${selectedCoordinate.longitude.toFixed(6)}`;

    try {
      await navigator.clipboard.writeText(coordinate);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1600);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div className="visual-map-page">
      {/* HEADER FLOATING */}
      <div className="visual-map-topbar">
        <div className="visual-map-brand">
          <div className="visual-map-brand-icon">
            <MapIcon size={17} />
          </div>

          <div className="visual-map-brand-text">
            <h1>Visualisasi Proyek</h1>
            <p>Monitoring jalur dan lokasi infrastruktur</p>
          </div>
        </div>

        <div className="visual-map-object-count">
          <span className="visual-count-dot" />
          <span>{visibleFeatures.length} Objek Peta</span>
        </div>
      </div>

      {/* FILTER KATEGORI DAN PROYEK */}
      <div className="visual-map-filter-panel">
        <FilterProyek
          projects={projects}
          category={category}
          setCategory={handleCategoryChange}
          projectId={projectId}
          setProjectId={handleProjectChange}
          search={search}
          setSearch={setSearch}
        />
      </div>

      {/* PETA */}
      <div className="visual-leaflet-map">
        <PetaLeaflet
          features={visibleFeatures}
          onCoordinateSelect={setSelectedCoordinate}
        />
      </div>

      {/* LEGENDA */}
      <div className="visual-map-legend">
        <LegendaPeta />
      </div>

      {/* KOORDINAT TERPILIH */}
      {selectedCoordinate && (
        <div className="visual-map-coordinate">
          <div className="visual-map-coordinate-icon">
            <MapPin size={15} />
          </div>

          <div className="visual-map-coordinate-content">
            <span>KOORDINAT TERPILIH</span>
            <strong>
              {selectedCoordinate.latitude.toFixed(6)},{" "}
              {selectedCoordinate.longitude.toFixed(6)}
            </strong>
          </div>

          <button
            type="button"
            onClick={handleCopyCoordinate}
            title="Salin koordinat"
          >
            {copied ? <Check size={15} /> : <Copy size={15} />}
          </button>
        </div>
      )}

      {/* PANEL PROYEK KANAN */}
      <aside
        className={`visual-map-right-panel ${
          panelCollapsed ? "is-collapsed" : ""
        }`}
      >
        <div className="visual-map-panel-heading">
          <div className="visual-map-panel-heading-icon">
            <Layers3 size={16} />
          </div>

          {!panelCollapsed && (
            <div className="visual-map-panel-title">
              <h2>Panel Proyek</h2>
              <p>Pengelolaan data peta</p>
            </div>
          )}

          <button
            type="button"
            className="visual-panel-toggle"
            onClick={() => setPanelCollapsed((value) => !value)}
            title={panelCollapsed ? "Buka panel" : "Ciutkan panel"}
            aria-label={panelCollapsed ? "Buka panel" : "Ciutkan panel"}
          >
            {panelCollapsed ? (
              <ChevronLeft size={16} />
            ) : (
              <ChevronRight size={16} />
            )}
          </button>
        </div>

        {!panelCollapsed && (
          <div className="visual-map-panel-body">
            <div className="visual-map-selected-project">
              <span className="visual-map-overline">
                PROYEK TERPILIH
              </span>

              <strong>
                {selectedProject?.NamaProyek ||
                  "Belum ada proyek dipilih"}
              </strong>

              <span className="visual-map-project-category">
                {selectedProject?.category ||
                  "Pilih proyek untuk melanjutkan"}
              </span>
            </div>

            <UploaderKMZ
              project={selectedProject}
              onUpload={handleUpload}
            />

            <div className="visual-map-statistics">
              <div className="visual-map-stat-heading">
                <Layers3 size={15} />
                <span>Objek pada peta</span>
              </div>

              <div className="visual-map-stat-row">
                <span>
                  <MapPin size={14} />
                  Titik koordinat
                </span>
                <strong>{pointCount}</strong>
              </div>

              <div className="visual-map-stat-row">
                <span>
                  <Route size={14} />
                  Jalur / garis
                </span>
                <strong>{lineCount}</strong>
              </div>

              <div className="visual-map-stat-row">
                <span>
                  <Pentagon size={14} />
                  Area / tapak
                </span>
                <strong>{polygonCount}</strong>
              </div>
            </div>
          </div>
        )}
      </aside>
    </div>
  );
}
