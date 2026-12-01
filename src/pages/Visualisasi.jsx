
import { useMemo, useRef, useState, useEffect } from "react";
import {
  MapContainer,
  TileLayer,
  CircleMarker,
  Polyline,
  Popup,
  useMap
} from "react-leaflet";

import * as XLSX from "xlsx";

import {
  Upload, Map as MapIcon, Network, TowerControl,
  FileSpreadsheet, Search, RotateCcw, Download,
  CheckCircle2, AlertCircle, Layers, Cable,
  Activity, X, ChevronRight, Database, Eye,
  MapPin, FileUp, Trash2
} from "lucide-react";

import "leaflet/dist/leaflet.css";

// ==========================================
// 1. DUMMY DATA
// ==========================================

const dummyTowers = [
  { tower_id: "TWR001", tower_name: "Tower 001", latitude: -6.9147, longitude: 107.6098, height: 45 },
  { tower_id: "TWR002", tower_name: "Tower 002", latitude: -6.9155, longitude: 107.6110, height: 42 },
  { tower_id: "TWR003", tower_name: "Tower 003", latitude: -6.9162, longitude: 107.6125, height: 45 },
  { tower_id: "TWR004", tower_name: "Tower 004", latitude: -6.9170, longitude: 107.6140, height: 48 },
  { tower_id: "TWR005", tower_name: "Tower 005", latitude: -6.9180, longitude: 107.6155, height: 45 },
  { tower_id: "TWR006", tower_name: "Tower 006", latitude: -6.9190, longitude: 107.6170, height: 40 },
  { tower_id: "TWR007", tower_name: "Tower 007", latitude: -6.9200, longitude: 107.6185, height: 45 },
  { tower_id: "TWR008", tower_name: "Tower 008", latitude: -6.9210, longitude: 107.6200, height: 42 },
  { tower_id: "TWR009", tower_name: "Tower 009", latitude: -6.9220, longitude: 107.6215, height: 45 },
  { tower_id: "TWR010", tower_name: "Tower 010", latitude: -6.9230, longitude: 107.6230, height: 48 }
];

const dummyConnections = [
  { cable_id: "CBL001", start_tower: "TWR001", end_tower: "TWR002", status: "Active" },
  { cable_id: "CBL002", start_tower: "TWR002", end_tower: "TWR003", status: "Active" },
  { cable_id: "CBL003", start_tower: "TWR003", end_tower: "TWR004", status: "Active" },
  { cable_id: "CBL004", start_tower: "TWR004", end_tower: "TWR005", status: "Active" },
  { cable_id: "CBL005", start_tower: "TWR005", end_tower: "TWR006", status: "Active" },
  { cable_id: "CBL006", start_tower: "TWR006", end_tower: "TWR007", status: "Maintenance" },
  { cable_id: "CBL007", start_tower: "TWR007", end_tower: "TWR008", status: "Active" },
  { cable_id: "CBL008", start_tower: "TWR008", end_tower: "TWR009", status: "Active" },
  { cable_id: "CBL009", start_tower: "TWR009", end_tower: "TWR010", status: "Active" }
];

// ==========================================
// 2. MAP AUTO ZOOM
// ==========================================

function MapBounds({ towers }) {
  const map = useMap();

  useEffect(() => {
    if (!towers.length) return;

    const bounds = towers.map(t => [
      Number(t.latitude),
      Number(t.longitude)
    ]);

    map.fitBounds(bounds, { padding: [55, 55], maxZoom: 17 });
  }, [towers, map]);

  return null;
}

// ==========================================
// 3. EXCEL TEMPLATE
// ==========================================

function downloadTemplate() {
  const wb = XLSX.utils.book_new();

  const towerSheet = XLSX.utils.json_to_sheet([
    {
      tower_id: "TWR001",
      tower_name: "Tower 001",
      latitude: -6.9147,
      longitude: 107.6098,
      height: 45
    },
    {
      tower_id: "TWR002",
      tower_name: "Tower 002",
      latitude: -6.9155,
      longitude: 107.6110,
      height: 42
    }
  ]);

  const connectionSheet = XLSX.utils.json_to_sheet([
    {
      cable_id: "CBL001",
      start_tower: "TWR001",
      end_tower: "TWR002",
      status: "Active"
    }
  ]);

  XLSX.utils.book_append_sheet(wb, towerSheet, "Tower");
  XLSX.utils.book_append_sheet(wb, connectionSheet, "Connections");

  XLSX.writeFile(wb, "TowerVision_Template.xlsx");
}

// ==========================================
// 4. EXCEL PARSER + VALIDATION
// ==========================================

function normalizeRow(row) {
  const normalized = {};

  Object.entries(row).forEach(([key, value]) => {
    normalized[String(key).trim().toLowerCase()] = value;
  });

  return normalized;
}

function parseExcel(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();

    reader.onload = (event) => {
      try {
        const workbook = XLSX.read(event.target.result, {
          type: "array"
        });

        if (!workbook.Sheets.Tower || !workbook.Sheets.Connections) {
          throw new Error(
            "Excel harus memiliki sheet Tower dan Connections."
          );
        }

        const towers = XLSX.utils.sheet_to_json(
          workbook.Sheets.Tower
        ).map(normalizeRow);

        const connections = XLSX.utils.sheet_to_json(
          workbook.Sheets.Connections
        ).map(normalizeRow);

        const errors = [];

        const normalizedTowers = towers.map((t, index) => {
          const lat = Number(t.latitude);
          const lng = Number(t.longitude);

          if (!t.tower_id || !t.tower_name) {
            errors.push(`Tower baris ${index + 2}: ID/nama kosong`);
          }

          if (
            !Number.isFinite(lat) ||
            !Number.isFinite(lng) ||
            lat < -90 || lat > 90 ||
            lng < -180 || lng > 180
          ) {
            errors.push(`Tower baris ${index + 2}: koordinat tidak valid`);
          }

          return {
            tower_id: String(t.tower_id ?? "").trim(),
            tower_name: String(t.tower_name ?? "").trim(),
            latitude: lat,
            longitude: lng,
            height: Number(t.height) || 0
          };
        });

        const ids = normalizedTowers.map(t => t.tower_id);
        const uniqueIds = new Set(ids);

        if (uniqueIds.size !== ids.length) {
          errors.push("Terdapat Tower ID yang duplikat.");
        }

        const normalizedConnections = connections.map((c, index) => ({
          cable_id: String(c.cable_id ?? "").trim(),
          start_tower: String(c.start_tower ?? "").trim(),
          end_tower: String(c.end_tower ?? "").trim(),
          status: String(c.status ?? "Active").trim()
        }));

        normalizedConnections.forEach((c, index) => {
          if (
            !uniqueIds.has(c.start_tower) ||
            !uniqueIds.has(c.end_tower)
          ) {
            errors.push(
              `Connections baris ${index + 2}: tower asal/tujuan tidak ditemukan.`
            );
          }

          if (c.start_tower === c.end_tower) {
            errors.push(
              `Connections baris ${index + 2}: tower asal dan tujuan sama.`
            );
          }
        });

        if (!normalizedTowers.length) {
          errors.push("Tidak ada data tower di dalam file.");
        }

        resolve({
          towers: normalizedTowers,
          connections: normalizedConnections,
          errors
        });
      } catch (error) {
        reject(error);
      }
    };

    reader.onerror = () => reject(new Error("File gagal dibaca."));
    reader.readAsArrayBuffer(file);
  });
}

// ==========================================
// 5. MAIN PAGE
// ==========================================

export default function Visualisasi() {
  const [activeTab, setActiveTab] = useState("map");
  const [towers, setTowers] = useState(dummyTowers);
  const [connections, setConnections] = useState(dummyConnections);
  const [selectedTower, setSelectedTower] = useState(null);
  const [selectedCable, setSelectedCable] = useState(null);
  const [search, setSearch] = useState("");
  const [fileName, setFileName] = useState("Dummy Simulation Data");
  const [uploadErrors, setUploadErrors] = useState([]);
  const [uploadMessage, setUploadMessage] = useState("");
  const [filter, setFilter] = useState("All");
  const [isProcessing, setIsProcessing] = useState(false);
  const [showLines, setShowLines] = useState(true);
  const [showPoints, setShowPoints] = useState(true);
  const inputRef = useRef(null);

  const towerMap = useMemo(
    () => new Map(towers.map(t => [t.tower_id, t])),
    [towers]
  );

  const activeConnections = useMemo(
    () => connections.filter(c => c.status.toLowerCase() === "active"),
    [connections]
  );

  const visibleConnections = useMemo(
    () => connections.filter(c =>
      filter === "All" || c.status.toLowerCase() === filter.toLowerCase()
    ),
    [connections, filter]
  );

  const filteredTowers = useMemo(
    () => towers.filter(t =>
      `${t.tower_id} ${t.tower_name}`
        .toLowerCase()
        .includes(search.toLowerCase())
    ),
    [towers, search]
  );

  const handleUpload = async (file) => {
    if (!file) return;

    setIsProcessing(true);
    setUploadErrors([]);
    setUploadMessage("");

    try {
      const result = await parseExcel(file);

      if (result.errors.length) {
        setUploadErrors(result.errors);
        setUploadMessage("Data belum dapat diproses. Periksa kesalahan berikut.");
        return;
      }

      setTowers(result.towers);
      setConnections(result.connections);
      setFileName(file.name);
      setSelectedTower(null);
      setSelectedCable(null);
      setSearch("");
      setUploadMessage("Data berhasil dimuat ke simulator.");
      setActiveTab("map");
    } catch (error) {
      setUploadErrors([error.message]);
      setUploadMessage("Gagal membaca file.");
    } finally {
      setIsProcessing(false);
    }
  };

  const resetSimulation = () => {
    setTowers(dummyTowers);
    setConnections(dummyConnections);
    setFileName("Dummy Simulation Data");
    setSelectedTower(null);
    setSelectedCable(null);
    setUploadErrors([]);
    setUploadMessage("Simulator dikembalikan ke data dummy.");
    setFilter("All");
  };

  const handleSelectTower = (tower) => {
    setSelectedTower(tower);
    setSelectedCable(null);
    setActiveTab("map");
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800">

      {/* HEADER */}
      <header className="h-16 bg-white border-b border-slate-200 px-6 flex items-center justify-between sticky top-0 z-[1000]">
        <div className="flex items-center gap-3">
          <div className="bg-blue-600 text-white p-2 rounded-lg">
            <Network size={22} />
          </div>
          <div>
            <h1 className="font-bold text-lg tracking-tight">
              TowerVision
            </h1>
            <p className="text-[10px] text-slate-400 uppercase tracking-widest">
              Infrastructure Mapping System
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <span className="hidden sm:flex items-center gap-2 text-xs font-semibold text-emerald-600 bg-emerald-50 px-3 py-2 rounded-full">
            <span className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse" />
            SIMULATION MODE
          </span>

          <button
            onClick={resetSimulation}
            className="flex items-center gap-2 text-sm border border-slate-200 px-3 py-2 rounded-lg hover:bg-slate-50"
          >
            <RotateCcw size={15} />
            Reset
          </button>
        </div>
      </header>

      <main className="max-w-[1600px] mx-auto p-5 md:p-6">

        {/* PAGE TITLE */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
          <div>
            <div className="flex items-center gap-2 text-xs text-slate-400 mb-2">
              Dashboard <ChevronRight size={13} /> Tower Visualization
            </div>
            <h2 className="text-2xl font-bold text-slate-900">
              Tower & Cable Visualization
            </h2>
            <p className="text-sm text-slate-500 mt-1">
              Visualisasi jaringan tower berbasis koordinat geografis.
            </p>
          </div>

          <button
            onClick={() => setActiveTab("upload")}
            className="flex items-center justify-center gap-2 bg-blue-600 text-white px-5 py-3 rounded-xl text-sm font-semibold hover:bg-blue-700 shadow-sm"
          >
            <Upload size={17} />
            Upload Excel
          </button>
        </div>

        {/* STATISTICS */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
          <StatCard
            title="Total Towers"
            value={towers.length}
            icon={<TowerControl size={20} />}
            color="blue"
          />
          <StatCard
            title="Cable Connections"
            value={connections.length}
            icon={<Cable size={20} />}
            color="violet"
          />
          <StatCard
            title="Active Cables"
            value={activeConnections.length}
            icon={<Activity size={20} />}
            color="emerald"
          />
          <StatCard
            title="Data Source"
            value={fileName === "Dummy Simulation Data" ? "Dummy" : "Excel"}
            icon={<Database size={20} />}
            color="amber"
            small
          />
        </div>

        {/* TABS */}
        <div className="flex gap-1 border-b border-slate-200 mb-5 overflow-x-auto">
          <TabButton
            active={activeTab === "map"}
            onClick={() => setActiveTab("map")}
            icon={<MapIcon size={17} />}
          >
            Map Visualization
          </TabButton>

          <TabButton
            active={activeTab === "upload"}
            onClick={() => setActiveTab("upload")}
            icon={<FileSpreadsheet size={17} />}
          >
            Upload Data
          </TabButton>

          <TabButton
            active={activeTab === "towers"}
            onClick={() => setActiveTab("towers")}
            icon={<TowerControl size={17} />}
          >
            Tower Management
          </TabButton>
        </div>

        {/* ================================= */}
        {/* TAB 1: MAP */}
        {/* ================================= */}

        {activeTab === "map" && (
          <div className="grid grid-cols-1 xl:grid-cols-4 gap-5">

            {/* MAP AREA */}
            <div className="xl:col-span-3 bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-sm">

              <div className="p-4 border-b border-slate-100 flex flex-wrap justify-between items-center gap-3">
                <div>
                  <h3 className="font-bold text-slate-800">
                    Geographic Network Map
                  </h3>
                  <p className="text-xs text-slate-400 mt-1">
                    Satellite imagery · {towers.length} towers loaded
                  </p>
                </div>

                <div className="flex items-center gap-2 text-xs">
                  <span className="flex items-center gap-1.5">
                    <span className="w-2.5 h-2.5 bg-blue-500 rounded-full" />
                    Tower
                  </span>
                  <span className="flex items-center gap-1.5">
                    <span className="w-5 h-1 bg-orange-500 rounded" />
                    Cable
                  </span>
                </div>
              </div>

              <div className="relative h-[520px] md:h-[650px]">

                <MapContainer
                  center={[-6.9147, 107.6098]}
                  zoom={15}
                  scrollWheelZoom
                  className="h-full w-full"
                >
                  <TileLayer
                    attribution='Tiles &copy; <a href="https://www.esri.com/">Esri</a>'
                    url="https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}"
                  />

                  <MapBounds towers={towers} />

                  {/* CABLE LINES */}
                  {showLines && visibleConnections.map(cable => {
                    const start = towerMap.get(cable.start_tower);
                    const end = towerMap.get(cable.end_tower);

                    if (!start || !end) return null;

                    const positions = [
                      [Number(start.latitude), Number(start.longitude)],
                      [Number(end.latitude), Number(end.longitude)]
                    ];

                    const isSelected =
                      selectedCable?.cable_id === cable.cable_id;

                    return (
                      <Polyline
                        key={cable.cable_id}
                        positions={positions}
                        pathOptions={{
                          color: cable.status.toLowerCase() === "active"
                            ? "#F97316" : "#EAB308",
                          weight: isSelected ? 7 : 4,
                          opacity: isSelected ? 1 : 0.85
                        }}
                        eventHandlers={{
                          click: () => {
                            setSelectedCable(cable);
                            setSelectedTower(null);
                          }
                        }}
                      >
                        <Popup>
                          <strong>{cable.cable_id}</strong>
                          <br />
                          {cable.start_tower} → {cable.end_tower}
                          <br />
                          Status: {cable.status}
                        </Popup>
                      </Polyline>
                    );
                  })}

                  {/* TOWER POINTS */}
                  {showPoints && towers.map(tower => {
                    const isSelected =
                      selectedTower?.tower_id === tower.tower_id;

                    return (
                      <CircleMarker
                        key={tower.tower_id}
                        center={[
                          Number(tower.latitude),
                          Number(tower.longitude)
                        ]}
                        radius={isSelected ? 10 : 7}
                        pathOptions={{
                          color: "#FFFFFF",
                          weight: 2,
                          fillColor: isSelected ? "#F97316" : "#2563EB",
                          fillOpacity: 1
                        }}
                        eventHandlers={{
                          click: () => {
                            setSelectedTower(tower);
                            setSelectedCable(null);
                          }
                        }}
                      >
                        <Popup>
                          <strong>{tower.tower_name}</strong>
                          <br />
                          ID: {tower.tower_id}
                          <br />
                          Height: {tower.height} m
                        </Popup>
                      </CircleMarker>
                    );
                  })}
                </MapContainer>

                {/* MAP LEGEND / LAYER CONTROL */}
                <div className="absolute top-4 right-4 z-[500] bg-white/95 backdrop-blur rounded-xl shadow-lg p-3 space-y-3 text-xs">
                  <p className="font-bold flex items-center gap-2">
                    <Layers size={14} /> Map Layers
                  </p>

                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={showPoints}
                      onChange={e => setShowPoints(e.target.checked)}
                    />
                    Tower Points
                  </label>

                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={showLines}
                      onChange={e => setShowLines(e.target.checked)}
                    />
                    Cable Lines
                  </label>

                  <div className="border-t pt-2">
                    <select
                      value={filter}
                      onChange={e => setFilter(e.target.value)}
                      className="w-full border rounded-md p-2 bg-white"
                    >
                      <option value="All">All Cables</option>
                      <option value="Active">Active</option>
                      <option value="Maintenance">Maintenance</option>
                    </select>
                  </div>
                </div>

                {/* SIMULATION LABEL */}
                <div className="absolute bottom-4 left-4 z-[500] bg-white/95 px-3 py-2 rounded-lg shadow text-[10px] font-bold text-amber-700">
                  DEMO DATA · NOT REAL INFRASTRUCTURE
                </div>
              </div>
            </div>

            {/* RIGHT SIDEBAR */}
            <div className="space-y-5">

              {/* SEARCH */}
              <div className="bg-white border border-slate-200 rounded-2xl p-4">
                <h3 className="font-bold text-sm mb-3">
                  Tower Explorer
                </h3>

                <div className="relative mb-3">
                  <Search
                    size={15}
                    className="absolute left-3 top-3 text-slate-400"
                  />
                  <input
                    value={search}
                    onChange={e => setSearch(e.target.value)}
                    placeholder="Search tower..."
                    className="w-full bg-slate-50 border rounded-lg py-2.5 pl-9 pr-3 text-sm outline-none focus:ring-2 focus:ring-blue-100"
                  />
                </div>

                <div className="space-y-1 max-h-[270px] overflow-y-auto">
                  {filteredTowers.map(tower => (
                    <button
                      key={tower.tower_id}
                      onClick={() => handleSelectTower(tower)}
                      className={`w-full flex items-center justify-between p-3 rounded-lg text-left text-sm ${
                        selectedTower?.tower_id === tower.tower_id
                          ? "bg-blue-50 border border-blue-200"
                          : "hover:bg-slate-50"
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <MapPin size={17} className="text-blue-600" />
                        <div>
                          <p className="font-semibold">
                            {tower.tower_name}
                          </p>
                          <p className="text-[10px] text-slate-400">
                            {tower.tower_id}
                          </p>
                        </div>
                      </div>
                      <ChevronRight size={15} className="text-slate-400" />
                    </button>
                  ))}
                </div>
              </div>

              {/* DETAIL PANEL */}
              <div className="bg-white border border-slate-200 rounded-2xl p-4">
                <h3 className="font-bold text-sm mb-4">
                  Selected Information
                </h3>

                {selectedTower ? (
                  <div className="space-y-3">
                    <div className="bg-blue-50 p-3 rounded-xl">
                      <p className="text-xs text-blue-500">Tower Identity</p>
                      <p className="font-bold text-lg text-blue-900">
                        {selectedTower.tower_name}
                      </p>
                      <p className="text-xs text-blue-700">
                        {selectedTower.tower_id}
                      </p>
                    </div>

                    <DetailRow label="Latitude" value={selectedTower.latitude} />
                    <DetailRow label="Longitude" value={selectedTower.longitude} />
                    <DetailRow label="Tower Height" value={`${selectedTower.height} m`} />

                    <DetailRow
                      label="Connected Cables"
                      value={connections.filter(c =>
                        c.start_tower === selectedTower.tower_id ||
                        c.end_tower === selectedTower.tower_id
                      ).length}
                    />

                    <button
                      onClick={() => setSelectedTower(null)}
                      className="w-full text-xs text-slate-500 py-2 hover:bg-slate-50 rounded-lg"
                    >
                      Clear selection
                    </button>
                  </div>
                ) : selectedCable ? (
                  <div className="space-y-3">
                    <div className="bg-orange-50 p-3 rounded-xl">
                      <p className="text-xs text-orange-600">Cable Identity</p>
                      <p className="font-bold text-lg text-orange-900">
                        {selectedCable.cable_id}
                      </p>
                    </div>
                    <DetailRow label="Start Tower" value={selectedCable.start_tower} />
                    <DetailRow label="End Tower" value={selectedCable.end_tower} />
                    <DetailRow label="Status" value={selectedCable.status} />
                    <button
                      onClick={() => setSelectedCable(null)}
                      className="w-full text-xs text-slate-500 py-2 hover:bg-slate-50 rounded-lg"
                    >
                      Clear selection
                    </button>
                  </div>
                ) : (
                  <div className="text-center py-8 text-slate-400">
                    <Eye size={28} className="mx-auto mb-2 opacity-50" />
                    <p className="text-xs">
                      Select a tower or cable on the map to see details.
                    </p>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* ================================= */}
        {/* TAB 2: UPLOAD */}
        {/* ================================= */}

        {activeTab === "upload" && (
          <div className="max-w-4xl mx-auto space-y-5">

            <div className="bg-white border border-slate-200 rounded-2xl p-6">
              <div className="flex items-center gap-3 mb-5">
                <div className="p-3 bg-blue-50 text-blue-600 rounded-xl">
                  <FileSpreadsheet size={23} />
                </div>
                <div>
                  <h3 className="font-bold text-lg">Import Tower Data</h3>
                  <p className="text-xs text-slate-400">
                    Upload Excel workbook untuk membuat simulasi jaringan.
                  </p>
                </div>
              </div>

              <div
                onDragOver={e => e.preventDefault()}
                onDrop={e => {
                  e.preventDefault();
                  handleUpload(e.dataTransfer.files[0]);
                }}
                onClick={() => inputRef.current?.click()}
                className="border-2 border-dashed border-blue-200 bg-blue-50/40 rounded-2xl p-10 text-center cursor-pointer hover:border-blue-500 hover:bg-blue-50 transition"
              >
                <div className="w-16 h-16 bg-white shadow-sm rounded-2xl flex items-center justify-center mx-auto mb-4 text-blue-600">
                  <FileUp size={30} />
                </div>

                <h4 className="font-bold text-slate-800">
                  Drag & Drop Excel File
                </h4>

                <p className="text-sm text-slate-500 mt-2">
                  or click to browse your files
                </p>

                <p className="text-xs text-slate-400 mt-4">
                  Supported format: .xlsx, .xls
                </p>

                <input
                  ref={inputRef}
                  type="file"
                  accept=".xlsx,.xls"
                  className="hidden"
                  onChange={e => handleUpload(e.target.files[0])}
                />
              </div>

              {isProcessing && (
                <div className="mt-4 text-sm text-blue-600 flex items-center gap-2">
                  <Activity size={16} className="animate-spin" />
                  Processing Excel data...
                </div>
              )}

              {uploadMessage && (
                <div className="mt-4 p-3 rounded-lg bg-slate-50 text-sm">
                  {uploadMessage}
                </div>
              )}

              {uploadErrors.length > 0 && (
                <div className="mt-4 bg-red-50 border border-red-100 rounded-xl p-4">
                  <div className="flex gap-2 items-center text-red-700 font-bold text-sm mb-2">
                    <AlertCircle size={17} />
                    Validation Errors
                  </div>
                  {uploadErrors.map((error, i) => (
                    <p key={i} className="text-xs text-red-600 py-1">
                      • {error}
                    </p>
                  ))}
                </div>
              )}
            </div>

            {/* TEMPLATE */}
            <div className="bg-white border border-slate-200 rounded-2xl p-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <h3 className="font-bold">Excel Template</h3>
                  <p className="text-xs text-slate-400 mt-1">
                    Download template untuk memastikan struktur data sesuai.
                  </p>
                </div>

                <button
                  onClick={downloadTemplate}
                  className="flex items-center justify-center gap-2 bg-slate-900 text-white px-4 py-2.5 rounded-lg text-sm hover:bg-slate-700"
                >
                  <Download size={16} />
                  Download Template
                </button>
              </div>

              <div className="grid md:grid-cols-2 gap-4 mt-5">
                <div className="border rounded-xl p-4">
                  <p className="font-bold text-sm mb-2 flex items-center gap-2">
                    <Database size={16} className="text-blue-600" />
                    Sheet: Tower
                  </p>
                  <div className="flex flex-wrap gap-1">
                    {["tower_id", "tower_name", "latitude", "longitude", "height"].map(x => (
                      <span key={x} className="bg-slate-100 rounded px-2 py-1 text-[10px]">
                        {x}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="border rounded-xl p-4">
                  <p className="font-bold text-sm mb-2 flex items-center gap-2">
                    <Network size={16} className="text-orange-600" />
                    Sheet: Connections
                  </p>
                  <div className="flex flex-wrap gap-1">
                    {["cable_id", "start_tower", "end_tower", "status"].map(x => (
                      <span key={x} className="bg-slate-100 rounded px-2 py-1 text-[10px]">
                        {x}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            <div className="flex justify-between items-center bg-amber-50 border border-amber-100 p-4 rounded-xl">
              <p className="text-xs text-amber-800">
                <strong>Simulator only:</strong> Data upload hanya disimpan di
                state browser dan tidak dikirim ke server.
              </p>
              <button
                onClick={resetSimulation}
                className="text-xs font-semibold text-amber-800 underline whitespace-nowrap ml-3"
              >
                Reset data
              </button>
            </div>
          </div>
        )}

        {/* ================================= */}
        {/* TAB 3: TOWER MANAGEMENT */}
        {/* ================================= */}

        {activeTab === "towers" && (
          <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden">
            <div className="p-5 flex flex-col sm:flex-row justify-between gap-3">
              <div>
                <h3 className="font-bold">Tower Management</h3>
                <p className="text-xs text-slate-400 mt-1">
                  Daftar tower yang digunakan dalam simulasi.
                </p>
              </div>

              <div className="relative">
                <Search size={15} className="absolute left-3 top-3 text-slate-400" />
                <input
                  value={search}
                  onChange={e => setSearch(e.target.value)}
                  placeholder="Search tower..."
                  className="border rounded-lg py-2 pl-9 pr-3 text-sm"
                />
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left">
                <thead className="bg-slate-50 text-slate-500 text-xs">
                  <tr>
                    <th className="p-4">Tower ID</th>
                    <th className="p-4">Tower Name</th>
                    <th className="p-4">Latitude</th>
                    <th className="p-4">Longitude</th>
                    <th className="p-4">Height</th>
                    <th className="p-4">Connections</th>
                    <th className="p-4">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y">
                  {filteredTowers.map(t => (
                    <tr key={t.tower_id} className="hover:bg-slate-50">
                      <td className="p-4 font-semibold">{t.tower_id}</td>
                      <td className="p-4">{t.tower_name}</td>
                      <td className="p-4">{t.latitude}</td>
                      <td className="p-4">{t.longitude}</td>
                      <td className="p-4">{t.height} m</td>
                      <td className="p-4">
                        {connections.filter(c =>
                          c.start_tower === t.tower_id ||
                          c.end_tower === t.tower_id
                        ).length}
                      </td>
                      <td className="p-4">
                        <button
                          onClick={() => handleSelectTower(t)}
                          className="text-blue-600 hover:underline text-xs font-semibold"
                        >
                          View on map
                        </button>
                      </td>
                    </tr>
                  ))}
                  {!filteredTowers.length && (
                    <tr>
                      <td colSpan="7" className="p-8 text-center text-slate-400">
                        No tower data found.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>

            <div className="p-4 border-t text-xs text-slate-400">
              Showing {filteredTowers.length} of {towers.length} towers
            </div>
          </div>
        )}

        {/* FOOTER */}
        <footer className="mt-8 flex flex-col sm:flex-row justify-between gap-2 text-xs text-slate-400">
          <p>© 2026 TowerVision · Infrastructure Mapping Simulator</p>
          <p>Frontend Prototype · No Backend Connection</p>
        </footer>

      </main>
    </div>
  );
}

// ==========================================
// REUSABLE COMPONENTS
// ==========================================

function StatCard({ title, value, icon, color, small }) {
  const styles = {
    blue: "bg-blue-50 text-blue-600",
    violet: "bg-violet-50 text-violet-600",
    emerald: "bg-emerald-50 text-emerald-600",
    amber: "bg-amber-50 text-amber-600"
  };

  return (
    <div className="bg-white border border-slate-200 p-4 rounded-xl shadow-sm">
      <div className="flex items-center justify-between">
        <p className="text-xs text-slate-500">{title}</p>
        <div className={`p-2 rounded-lg ${styles[color]}`}>
          {icon}
        </div>
      </div>
      <p className={`font-bold mt-3 text-slate-900 ${
        small ? "text-xl" : "text-2xl"
      }`}>
        {value}
      </p>
    </div>
  );
}

function TabButton({ active, onClick, icon, children }) {
  return (
    <button
      onClick={onClick}
      className={`flex items-center gap-2 px-4 py-3 text-sm font-semibold whitespace-nowrap border-b-2 transition ${
        active
          ? "border-blue-600 text-blue-600"
          : "border-transparent text-slate-500 hover:text-slate-800"
      }`}
    >
      {icon}
      {children}
    </button>
  );
}

function DetailRow({ label, value }) {
  return (
    <div className="flex justify-between gap-3 text-xs border-b border-slate-100 pb-2">
      <span className="text-slate-400">{label}</span>
      <span className="font-semibold text-slate-700 text-right">
        {value}
      </span>
    </div>
  );
}
