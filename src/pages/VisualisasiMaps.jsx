
import { useEffect, useMemo, useState } from "react";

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
  Database,
  AlertCircle,
} from "lucide-react";

import { useProjectData } from "../context/ProjectDataContext";

import FilterProyek, {
  normalizeCategory,
} from "../components/visualisasi-proyek/FilterProyek.jsx";

import UploaderKMZ from "../components/visualisasi-proyek/UploaderKMZ.jsx";
import PetaLeaflet from "../components/visualisasi-proyek/PetaLeaflet.jsx";
import LegendaPeta from "../components/visualisasi-proyek/LegendaPeta.jsx";

import {
  saveKmzProject,
  getAllKmzProjects,
} from "../utils/visualisasi-proyek/kmzStorage.js";

export default function VisualisasiMaps() {
  // =====================================================
  // DATA PROYEK DARI PROJECT DATA CONTEXT
  // =====================================================

  const { projects: projectData = [] } = useProjectData();

  const [category, setCategory] = useState("Semua Proyek");
  const [projectId, setProjectId] = useState("");
  const [search, setSearch] = useState("");

  const [projectFiles, setProjectFiles] = useState({});

  const [selectedCoordinate, setSelectedCoordinate] = useState(null);
  const [panelCollapsed, setPanelCollapsed] = useState(false);
  const [copied, setCopied] = useState(false);

  const [storageReady, setStorageReady] = useState(false);
  const [storageError, setStorageError] = useState("");

  // =====================================================
  // NORMALISASI DATA PROYEK
  // =====================================================

  const projects = useMemo(
    () =>
      projectData.map((project) => ({
        ...project,
        ProyekId: String(project.ProyekId || project.id || "").trim(),
        category: normalizeCategory(project.Jenis),
      })),
    [projectData],
  );

  const selectedProject = projects.find(
    (project) => project.ProyekId === projectId,
  );

  // =====================================================
  // RESTORE DATA DARI INDEXEDDB
  // =====================================================

  useEffect(() => {
    let cancelled = false;

    const restoreProjects = async () => {
      try {
        const savedProjects = await getAllKmzProjects();

        if (cancelled) return;

        const restoredData = {};

        savedProjects.forEach((record) => {
          const { fileBlob, ...projectData } = record;

          restoredData[String(record.projectId)] = projectData;
        });

        setProjectFiles(restoredData);
        setStorageError("");
      } catch (error) {
        console.error("Gagal memulihkan KMZ:", error);

        if (!cancelled) {
          setStorageError(
            "Penyimpanan lokal tidak dapat diakses. Data sebelumnya mungkin belum dapat dipulihkan.",
          );
        }
      } finally {
        if (!cancelled) {
          setStorageReady(true);
        }
      }
    };

    restoreProjects();

    return () => {
      cancelled = true;
    };
  }, []);

  // =====================================================
  // DATA FEATURE PETA
  // =====================================================

  const visibleFeatures = useMemo(() => {
    // Ambil seluruh fitur dari semua proyek yang tersimpan.
    return Object.values(projectFiles).flatMap((project) => {
      if (!Array.isArray(project.features)) return [];

      // Terapkan filter kategori jika kategori tertentu dipilih.
      if (
        category !== "Semua Proyek" &&
        normalizeCategory(project.category) !== category
      ) {
        return [];
      }

      return project.features.map((feature) => ({
        ...feature,
        projectId: project.projectId,
        projectName: project.projectName,
        category: project.category,
      }));
    });
  }, [projectFiles, category]);

  // =====================================================
  // DATA FOKUS KAMERA
  // =====================================================

  const focusFeatures = useMemo(() => {
    // Jika belum memilih proyek, jangan fokus ke proyek mana pun.
    if (!projectId) return [];

    const selectedFile = projectFiles[projectId];

    // Proyek belum memiliki file KMZ.
    if (!selectedFile || !Array.isArray(selectedFile.features)) {
      return [];
    }

    // Data ini hanya digunakan untuk mengatur posisi kamera.
    // Tidak menghilangkan visualisasi proyek lainnya.
    return selectedFile.features;
  }, [projectFiles, projectId]);

  // =====================================================
  // STATISTIK OBJEK PETA
  // =====================================================

  const pointCount = visibleFeatures.filter(
    (feature) => feature.type === "Point",
  ).length;

  const lineCount = visibleFeatures.filter(
    (feature) => feature.type === "LineString",
  ).length;

  const polygonCount = visibleFeatures.filter(
    (feature) => feature.type === "Polygon",
  ).length;

  // =====================================================
  // UPLOAD DAN SIMPAN DATA KMZ
  // =====================================================

  const handleUpload = async (result) => {
    if (!storageReady) {
      throw new Error("Penyimpanan belum siap. Silakan tunggu sebentar.");
    }

    // Simpan dahulu ke IndexedDB.
    // Jika gagal, jangan mengubah data pada peta.
    await saveKmzProject(result);

    const { file, ...projectData } = result;

    // Perbarui React State setelah penyimpanan berhasil.
    setProjectFiles((previous) => ({
      ...previous,
      [String(result.projectId)]: projectData,
    }));

    setSelectedCoordinate(null);
    setStorageError("");
  };

  // =====================================================
  // FILTER KATEGORI DAN PROYEK
  // =====================================================

  const handleCategoryChange = (value) => {
    setCategory(value);
    setProjectId("");
    setSearch("");
    setSelectedCoordinate(null);
  };

  const handleProjectChange = (value) => {
    setProjectId(String(value || ""));
    setSelectedCoordinate(null);
  };

  // =====================================================
  // SALIN KOORDINAT
  // =====================================================

  const handleCopyCoordinate = async () => {
    if (!selectedCoordinate) return;

    const coordinate =
      `${selectedCoordinate.latitude.toFixed(6)}, ` +
      `${selectedCoordinate.longitude.toFixed(6)}`;

    try {
      await navigator.clipboard.writeText(coordinate);

      setCopied(true);

      window.setTimeout(() => {
        setCopied(false);
      }, 1600);
    } catch {
      setCopied(false);
    }
  };

  // =====================================================
  // DATA PROYEK TERSIMPAN
  // =====================================================

  const savedProjectCount = Object.keys(projectFiles).length;

  const selectedProjectData = selectedProject
    ? projectFiles[selectedProject.ProyekId]
    : null;

  // =====================================================
  // RENDER
  // =====================================================

  return (
    <div className="visual-map-page">
      {/* COMPACT TOOLBAR */}

      <section className="visual-map-control-card">
        <div className="visual-map-toolbar">
          <div className="visual-map-brand">
            <div className="visual-map-brand-icon">
              <MapIcon size={16} />
            </div>

            <div className="visual-map-brand-text">
              <h1>Visualisasi Proyek</h1>
              <p>Monitoring jalur dan lokasi infrastruktur</p>
            </div>
          </div>

          <div className="visual-map-toolbar-filter">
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

          <div className="visual-map-object-count">
            <span className="visual-count-dot" />
            <span>{visibleFeatures.length} Objek</span>
          </div>
        </div>
      </section>

      {/* PETA */}

      <div className="visual-leaflet-map">
        <PetaLeaflet
          features={visibleFeatures}
          focusFeatures={focusFeatures}
          focusKey={projectId}
          onCoordinateSelect={setSelectedCoordinate}
        />
      </div>

      {/* LEGENDA */}

      <div className="visual-map-legend">
        <LegendaPeta />
      </div>

      {/* KOORDINAT */}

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

      {/* PANEL PROYEK */}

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
            {/* PROYEK TERPILIH */}

            <div className="visual-map-selected-project">
              <span className="visual-map-overline">PROYEK TERPILIH</span>

              <strong>
                {selectedProject?.NamaProyek || "Belum ada proyek dipilih"}
              </strong>

              <span className="visual-map-project-category">
                {selectedProject?.category || "Pilih proyek untuk melanjutkan"}
              </span>
            </div>

            {/* UPLOAD KMZ */}

            <UploaderKMZ
              project={selectedProject}
              onUpload={handleUpload}
            />

            {/* STATUS PENYIMPANAN */}

            <div className="visual-storage-status">
              <div className="visual-storage-heading">
                <Database size={14} />
                <span>Penyimpanan lokal</span>
              </div>

              {!storageReady ? (
                <span className="visual-storage-detail">
                  Memulihkan data proyek...
                </span>
              ) : storageError ? (
                <span className="visual-storage-error">
                  <AlertCircle size={12} />
                  {storageError}
                </span>
              ) : (
                <span className="visual-storage-detail">
                  {savedProjectCount} proyek tersimpan di perangkat
                </span>
              )}
            </div>

            {/* INFORMASI FILE TERSIMPAN */}

            {selectedProjectData && (
              <div className="visual-saved-file">
                <span>FILE KMZ TERSIMPAN</span>

                <strong title={selectedProjectData.fileName}>
                  {selectedProjectData.fileName}
                </strong>

                <small>
                  {new Date(selectedProjectData.savedAt).toLocaleString(
                    "id-ID",
                  )}
                </small>
              </div>
            )}

            {/* STATISTIK */}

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
