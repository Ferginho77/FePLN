
import { Routes, Route, Navigate } from "react-router-dom";

import TataLetak from "./layouts/TataLetak";

import Dashboard from "./pages/Dashboard";
import Proyek from "./pages/Proyek";
import Anggaran from "./pages/Anggaran";
import Perizinan from "./pages/Perizinan";
import PengadaanTanah from "./pages/PengadaanTanah";
import KompensasiRow from "./pages/KompensasiRow";
import Sertifikasi from "./pages/Sertifikasi";
import Arsip from "./pages/Arsip";
import Visualisasi from "./pages/VisualisasiMaps";

import "./App.css";

function App() {
  return (
    <Routes>
      <Route path="/" element={<TataLetak />}>
        <Route index element={<Navigate to="/dashboard" replace />} />

        <Route path="dashboard" element={<Dashboard />} />
        <Route path="proyek" element={<Proyek />} />
        <Route path="anggaran" element={<Anggaran />} />
        <Route path="perizinan" element={<Perizinan />} />
        <Route path="pengadaan" element={<PengadaanTanah />} />
        <Route path="row" element={<KompensasiRow />} />
        <Route path="sertifikasi" element={<Sertifikasi />} />
        <Route path="arsip" element={<Arsip />} />
        <Route path="visual" element={<Visualisasi />} />
      </Route>
    </Routes>
  );
}

export default App;
