
import { useEffect, useMemo, useState } from "react";
import {
  Map as MapIcon,
  MapPin,
  Route,
  Pentagon,
  Copy,
  Check,
  Database,
  Upload,
  FolderCog,
  AlertCircle,
  LoaderCircle,
  Archive,
  CheckCircle2,
} from "lucide-react";

import { useProjectData } from "../context/ProjectDataContext";

import FilterProyek, {
  normalizeCategory,
} from "../components/visualisasi-proyek/FilterProyek.jsx";

import PetaLeaflet from "../components/visualisasi-proyek/PetaLeaflet.jsx";
import LegendaPeta from "../components/visualisasi-proyek/LegendaPeta.jsx";
import FormInputKMZ from "../components/visualisasi-proyek/FormInputKMZ.jsx";
import ManajemenKMZ from "../components/visualisasi-proyek/ManajemenKMZ.jsx";

import {
  saveKmzProject,
  getAllKmzProjects,
} from "../utils/visualisasi-proyek/kmzStorage.js";

import "../components/visualisasi-proyek/VisualisasiMaps.css";

export default function VisualisasiMaps() {
  const {
    projects: projectData = [],
    getRingkasanArsipProject,
  } = useProjectData();

  const [category, setCategory] = useState("Semua Proyek");
  const [projectId, setProjectId] = useState("");
  const [search, setSearch] = useState("");

  const [projectFiles, setProjectFiles] = useState({});
  const [selectedCoordinate, setSelectedCoordinate] = useState(null);
  const [copied, setCopied] = useState(false);

  const [storageReady, setStorageReady] = useState(false);
  const [storageError, setStorageError] = useState("");

  const [showUpload, setShowUpload] = useState(false);
  const [showManagement, setShowManagement] = useState(false);

  // =====================================================
  // NORMALISASI DATA PROYEK
  // =====================================================

  const projects = useMemo(
    () =>
      projectData.map((project) => ({
        ...project,
        ProyekId: String(
          project.ProyekId || project.id || ""
        ).trim(),
        category: normalizeCategory(project.Jenis || ""),
      })),
    [projectData],
  );

  const selectedProject = projects.find(
    (project) => project.ProyekId === projectId,
  );

  // =====================================================
  // STATUS ARSIP PROYEK TERPILIH
  // =====================================================

  const selectedProjectArchive = selectedProject
    ? getRingkasanArsipProject(selectedProject.ProyekId)
    : null;

  const selectedProjectStatus =
    selectedProjectArchive?.proyekSelesai
      ? selectedProjectArchive.sumberPenyelesaian === "manual"
        ? {
            label: "Proyek Terarsip",
            type: "archived",
          }
        : {
            label: "Proyek Selesai",
            type: "completed",
          }
      : null;

  // =====================================================
  // PULIHKAN DATA DARI INDEXEDDB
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
  // DATA FITUR PETA
  // =====================================================

  const visibleFeatures = useMemo(() => {
    return Object.values(projectFiles).flatMap((project) => {
      if (!Array.isArray(project.features)) return [];

      if (
        category !== "Semua Proyek" &&
        normalizeCategory(project.category || "") !== category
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
  // FOKUS KAMERA PETA
  // =====================================================

  const focusFeatures = useMemo(() => {
    if (!projectId) return [];

    const selectedFile = projectFiles[projectId];

    if (!selectedFile || !Array.isArray(selectedFile.features)) {
      return [];
    }

    return selectedFile.features;
  }, [projectFiles, projectId]);

  // =====================================================
  // STATISTIK OBJEK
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

  const savedProjectCount = Object.keys(projectFiles).length;

  // =====================================================
  // SIMPAN HASIL UPLOAD KML / KMZ
  // =====================================================

  const handleUpload = async (result) => {
    if (!storageReady) {
      throw new Error(
        "Penyimpanan belum siap. Silakan tunggu sebentar.",
      );
    }

    await saveKmzProject(result);

    const { file, ...projectData } = result;

    setProjectFiles((previous) => ({
      ...previous,
      [String(result.projectId)]: projectData,
    }));

    setSelectedCoordinate(null);
    setCopied(false);
    setStorageError("");
  };

  // =====================================================
  // HAPUS DATA KML / KMZ DARI STATE
  // =====================================================

  const handleDeleteKmz = async (deletedProjectId) => {
    setProjectFiles((previous) => {
      const updated = { ...previous };

      delete updated[String(deletedProjectId)];

      return updated;
    });

    setSelectedCoordinate(null);
    setCopied(false);
  };

  // =====================================================
  // FILTER KATEGORI DAN PROYEK
  // =====================================================

  const handleCategoryChange = (value) => {
    setCategory(value);
    setProjectId("");
    setSearch("");
    setSelectedCoordinate(null);
    setCopied(false);
  };

  const handleProjectChange = (value) => {
    setProjectId(String(value || ""));
    setSelectedCoordinate(null);
    setCopied(false);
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
      window.setTimeout(() => setCopied(false), 1600);
    } catch {
      setCopied(false);
    }
  };

  // =====================================================
  // RENDER
  // =====================================================

  return (
    <main className="visual-map-page">

      {/* HEADER DAN FILTER UTAMA */}

      <section className="visual-map-toolbar-card">
        <div className="visual-map-toolbar-top">

          {/* JUDUL */}

          <div className="visual-map-brand">
            <div className="visual-map-brand-icon">
              <MapIcon size={19} />
            </div>

            <div className="visual-map-brand-text">
              <h1>Visualisasi Proyek</h1>
              <p>Monitoring jalur dan lokasi infrastruktur</p>
            </div>
          </div>

          {/* FILTER PROYEK */}

          <div className="visual-map-filter-area">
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

          {/* TOMBOL AKSI */}

          <div className="visual-map-toolbar-actions">
            <button
              type="button"
              className="visual-toolbar-button primary"
              onClick={() => setShowUpload(true)}
              disabled={!selectedProject || !storageReady}
              title={
                !selectedProject
                  ? "Pilih proyek terlebih dahulu"
                  : "Upload file KMZ"
              }
            >
              <Upload size={16} />
              <span>Upload KMZ</span>
            </button>

            <button
              type="button"
              className="visual-toolbar-button"
              onClick={() => setShowManagement(true)}
              disabled={!storageReady}
            >
              <FolderCog size={16} />
              <span>Manajemen KMZ</span>
            </button>
          </div>

          {/* INFORMASI OBJEK DAN PENYIMPANAN */}

          <div className="visual-map-toolbar-info">

            {/* STATUS PROYEK */}

            {selectedProjectStatus && (
              <div
                className={`visual-project-status ${selectedProjectStatus.type}`}
                role="status"
                title={
                  selectedProjectStatus.type === "archived"
                    ? "Proyek telah diarsipkan secara manual."
                    : "Seluruh bidang proyek telah selesai."
                }
              >
                {selectedProjectStatus.type === "archived" ? (
                  <Archive size={14} />
                ) : (
                  <CheckCircle2 size={14} />
                )}

                <strong>{selectedProjectStatus.label}</strong>
              </div>
            )}

            <div className="visual-toolbar-stat">
              <span className="visual-toolbar-stat-dot" />
              <strong>{visibleFeatures.length}</strong>
              <span>Objek</span>
            </div>

            <div className="visual-toolbar-stat">
              {storageReady ? (
                <Database size={14} />
              ) : (
                <LoaderCircle
                  size={14}
                  className="visual-spin"
                />
              )}

              <strong>{savedProjectCount}</strong>
              <span>File</span>
            </div>
          </div>
        </div>

        {storageError && (
          <div className="visual-toolbar-error">
            <AlertCircle size={14} />
            <span>{storageError}</span>
          </div>
        )}
      </section>

      {/* AREA PETA UTAMA */}

      <section className="visual-map-canvas">
        <PetaLeaflet
          features={visibleFeatures}
          focusFeatures={focusFeatures}
          focusKey={projectId}
          onCoordinateSelect={setSelectedCoordinate}
        />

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
              aria-label="Salin koordinat"
            >
              {copied ? (
                <Check size={15} />
              ) : (
                <Copy size={15} />
              )}
            </button>
          </div>
        )}

        {/* RINGKASAN OBJEK PETA */}

        <div className="visual-map-object-summary">
          <div>
            <MapPin size={14} />
            <span>Titik</span>
            <strong>{pointCount}</strong>
          </div>

          <div>
            <Route size={14} />
            <span>Garis</span>
            <strong>{lineCount}</strong>
          </div>

          <div>
            <Pentagon size={14} />
            <span>Area</span>
            <strong>{polygonCount}</strong>
          </div>
        </div>
      </section>

      {/* POPUP UPLOAD KMZ */}

      {showUpload && (
        <FormInputKMZ
          project={selectedProject}
          onUpload={handleUpload}
          onClose={() => setShowUpload(false)}
          storageReady={storageReady}
        />
      )}

      {/* POPUP MANAJEMEN KMZ */}

      {showManagement && (
        <ManajemenKMZ
          files={projectFiles}
          onDelete={handleDeleteKmz}
          onClose={() => setShowManagement(false)}
        />
      )}
    </main>
  );
}
