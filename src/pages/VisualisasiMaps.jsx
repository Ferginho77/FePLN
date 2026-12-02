
import { useMemo, useState } from "react";
import {
  Map as MapIcon,
  Layers3,
  MapPin,
  Route,
  Pentagon,
  MousePointer2,
} from "lucide-react";

import { dataDumyProyek } from "../data-dumy/datadumyproyek.js";

import FilterProyek, {
  normalizeCategory,
} from "../components/visualisasi-proyek/FilterProyek.jsx";

import UploaderKMZ from "../components/visualisasi-proyek/UploaderKMZ.jsx";
import PetaLeaflet from "../components/visualisasi-proyek/PetaLeaflet.jsx";
import LegendaPeta from "../components/visualisasi-proyek/LegendaPeta.jsx";
import DetailObjekPeta from "../components/visualisasi-proyek/DetailObjekPeta.jsx";

export default function VisualisasiMaps() {
  const [category, setCategory] = useState("SUTT");
  const [projectId, setProjectId] = useState("");
  const [projectFiles, setProjectFiles] = useState({});
  const [selectedFeature, setSelectedFeature] = useState(null);
  const [selectedCoordinate, setSelectedCoordinate] = useState(null);

  const projects = useMemo(
    () =>
      dataDumyProyek.map((project) => ({
        ...project,
        category: normalizeCategory(project.Jenis),
      })),
    []
  );

  const selectedProject = projects.find(
    (project) => project.ProyekId === projectId
  );

  const visibleProjects = projects.filter(
    (project) => project.category === category
  );

  const visibleFeatures = useMemo(() => {
    return Object.values(projectFiles)
      .filter((file) => file.category === category)
      .filter(
        (file) => !projectId || file.projectId === projectId
      )
      .flatMap((file) =>
        file.features.map((feature) => ({
          ...feature,
          projectId: file.projectId,
          projectName: file.projectName,
          category: file.category,
        }))
      );
  }, [projectFiles, category, projectId]);

  const handleUpload = (result) => {
    setProjectFiles((previous) => ({
      ...previous,
      [result.projectId]: result,
    }));

    setSelectedFeature(null);
    setSelectedCoordinate(null);
  };

  const handleCategoryChange = (value) => {
    setCategory(value);
    setProjectId("");
    setSelectedFeature(null);
    setSelectedCoordinate(null);
  };

  const handleProjectChange = (value) => {
    setProjectId(value);
    setSelectedFeature(null);
    setSelectedCoordinate(null);
  };

  const pointCount = visibleFeatures.filter(
    (feature) => feature.type === "Point"
  ).length;

  const lineCount = visibleFeatures.filter(
    (feature) => feature.type === "LineString"
  ).length;

  const polygonCount = visibleFeatures.filter(
    (feature) => feature.type === "Polygon"
  ).length;

  return (
    <div className="app-page space-y-5">
      {/* Header halaman */}
      <section className="flex flex-col justify-between gap-3 md:flex-row md:items-center">
        <div>
          <div className="mb-2 flex items-center gap-2 text-xs text-slate-400">
            <span>Semua Proyek</span>
            <span>/</span>
            <span className="font-medium text-blue-600">
              Visualisasi Proyek
            </span>
          </div>

          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-blue-50 p-3 text-blue-700">
              <MapIcon size={23} />
            </div>

            <div>
              <h2 className="text-xl font-bold text-slate-800">
                Visualisasi Proyek
              </h2>

              <p className="mt-1 text-xs text-slate-500">
                Pemetaan lokasi dan jalur pembangunan infrastruktur
                ketenagalistrikan.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Filter kategori dan proyek */}
      <FilterProyek
        projects={projects}
        category={category}
        setCategory={handleCategoryChange}
        projectId={projectId}
        setProjectId={handleProjectChange}
      />

      {/* Ringkasan geometri */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <StatCard
          label="Titik Koordinat"
          value={pointCount}
          icon={<MapPin size={18} />}
          color="blue"
        />

        <StatCard
          label="Jalur / Garis"
          value={lineCount}
          icon={<Route size={18} />}
          color="orange"
        />

        <StatCard
          label="Area / Tapak"
          value={polygonCount}
          icon={<Pentagon size={18} />}
          color="purple"
        />
      </div>

      {/* Area peta dan panel */}
      <div className="grid grid-cols-1 items-start gap-5 xl:grid-cols-12">
        <div className="space-y-4 xl:col-span-9">
          <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 px-4 py-3">
              <div>
                <h3 className="text-sm font-bold text-slate-800">
                  Peta Lokasi Proyek
                </h3>

                <p className="mt-1 text-[11px] text-slate-500">
                  {selectedProject?.NamaProyek ||
                    `Seluruh proyek kategori ${category}`}
                </p>
              </div>

              <span className="rounded-full bg-blue-50 px-3 py-1.5 text-[10px] font-semibold text-blue-700">
                Citra Satelit
              </span>
            </div>

            <div className="relative p-2">
              <PetaLeaflet
                features={visibleFeatures}
                onSelectFeature={setSelectedFeature}
                onCoordinateSelect={setSelectedCoordinate}
              />

              <div className="pointer-events-none absolute bottom-5 left-5 z-[500]">
                <LegendaPeta />
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 px-4 py-3">
              <p className="text-[11px] text-slate-500">
                {visibleFeatures.length} objek ditampilkan pada peta
              </p>

              <p className="flex items-center gap-1.5 text-[11px] text-slate-400">
                <MousePointer2 size={13} />
                Klik peta untuk memilih koordinat
              </p>
            </div>
          </div>

          {selectedCoordinate && (
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-blue-100 bg-blue-50 p-3">
              <div>
                <p className="text-xs font-bold text-blue-800">
                  Koordinat Terpilih
                </p>

                <p className="mt-1 font-mono text-[11px] text-blue-700">
                  {selectedCoordinate.latitude.toFixed(6)},{" "}
                  {selectedCoordinate.longitude.toFixed(6)}
                </p>
              </div>

              <button
                type="button"
                onClick={() => {
                  const text =
                    `${selectedCoordinate.latitude}, ${selectedCoordinate.longitude}`;

                  navigator.clipboard?.writeText(text);
                }}
                className="rounded-lg border border-blue-200 bg-white px-3 py-2 text-xs font-semibold text-blue-700 hover:bg-blue-100"
              >
                Salin Koordinat
              </button>
            </div>
          )}
        </div>

        <aside className="space-y-4 xl:col-span-3">
          <UploaderKMZ
            project={selectedProject}
            onUpload={handleUpload}
          />

          <DetailObjekPeta
            feature={selectedFeature}
            onClose={() => setSelectedFeature(null)}
          />

          <div className="rounded-xl border border-slate-200 bg-white p-4">
            <div className="mb-3 flex items-center gap-2">
              <Layers3 size={17} className="text-blue-600" />

              <h3 className="text-sm font-bold text-slate-800">
                Data KMZ Proyek
              </h3>
            </div>

            {visibleProjects.map((project) => {
              const file = projectFiles[project.ProyekId];

              return (
                <div
                  key={project.ProyekId}
                  className="border-b border-slate-100 py-3 last:border-0 last:pb-0"
                >
                  <p className="text-xs font-semibold text-slate-700">
                    {project.NamaProyek}
                  </p>

                  {file ? (
                    <div className="mt-1">
                      <p className="break-all text-[10px] text-emerald-700">
                        {file.fileName}
                      </p>

                      <p className="mt-1 text-[10px] text-slate-400">
                        {file.summary.total} objek berhasil dibaca
                      </p>
                    </div>
                  ) : (
                    <p className="mt-1 text-[10px] text-slate-400">
                      Belum ada file KMZ
                    </p>
                  )}
                </div>
              );
            })}

            {visibleProjects.length === 0 && (
              <p className="text-xs text-slate-400">
                Belum ada proyek pada kategori ini.
              </p>
            )}
          </div>
        </aside>
      </div>
    </div>
  );
}

function StatCard({ label, value, icon, color }) {
  const colorStyles = {
    blue: "bg-blue-50 text-blue-700",
    orange: "bg-orange-50 text-orange-700",
    purple: "bg-purple-50 text-purple-700",
  };

  return (
    <div className="flex items-center justify-between rounded-xl border border-slate-200 bg-white p-4">
      <div>
        <p className="text-xs text-slate-500">{label}</p>
        <p className="mt-1 text-xl font-bold text-slate-800">
          {value}
        </p>
      </div>

      <div className={`rounded-lg p-2.5 ${colorStyles[color]}`}>
        {icon}
      </div>
    </div>
  );
}
