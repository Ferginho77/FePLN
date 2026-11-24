import { useState } from "react";

import ProjectSelector from "../components/pengadaan-tanah/navigasi/ProjectSelector";
import ProjectOverview from "../components/pengadaan-tanah/navigasi/ProjectOverview";
import PengadaanTabs from "../components/pengadaan-tanah/navigasi/PengadaanTabs";
import ProgressOverview from "../components/pengadaan-tanah/navigasi/ProgressOverview";
import StageProgress from "../components/pengadaan-tanah/navigasi/StageProgress";
import DataBidang from "../components/pengadaan-tanah/DataBidang";
import Eviden from "../components/pengadaan-tanah/Eviden";
import Timeline from "../components/pengadaan-tanah/Timeline";
import UpdateMingguan from "../components/pengadaan-tanah/UpdateMingguan";
import EditPengadaanTanah from "../components/pengadaan-tanah/EditPengadaanTanah";

import { dataDumyProyek } from "../data-dumy/datadumyproyek";
import { dataDumyPengadaanTanah } from "../data-dumy/datadumypengadaantanah";

// Menyalin data agar perubahan pada halaman tidak mengubah data awal.
const cloneData = (data) => JSON.parse(JSON.stringify(data));

const TAB_INFORMATION = {
  bidang: {
    title: "Data Bidang Tanah",
    description:
      "Kelola data bidang tanah, pemilik lahan, luas, status pembebasan, dan informasi alas hak.",
  },
  eviden: {
    title: "Dokumen dan Eviden",
    description:
      "Kelola dokumen pendukung berdasarkan tahapan proses Pengadaan Tanah.",
  },
  timeline: {
    title: "Timeline Pengadaan Tanah",
    description:
      "Pantau jadwal, durasi, anggaran, realisasi, dan eviden setiap tahapan.",
  },
  update: {
    title: "Update Mingguan",
    description:
      "Catat perkembangan pekerjaan dan lihat riwayat update mingguan proyek.",
  },
  edit: {
    title: "Pengaturan Pengadaan Tanah",
    description:
      "Kelola target luas pengadaan tanah dan penanggung jawab pekerjaan.",
  },
};

export default function PengadaanTanah() {
  const [projects] = useState(dataDumyProyek);

  const [selectedProject, setSelectedProject] = useState(null);
  const [pengadaanData, setPengadaanData] = useState(null);
  const [activeTab, setActiveTab] = useState("bidang");

  const handleSelectProject = (project) => {
    const projectData = dataDumyPengadaanTanah[project.ProyekId];

    if (!projectData) {
      console.error(
        `Data Pengadaan Tanah untuk proyek ${project.ProyekId} belum tersedia.`,
      );
      return;
    }

    setSelectedProject(project);
    setPengadaanData(cloneData(projectData));
    setActiveTab("bidang");
  };

  const handleChangeProject = () => {
    setSelectedProject(null);
    setPengadaanData(null);
    setActiveTab("bidang");
  };

  const handleChangeBidang = (nextBidang) => {
    setPengadaanData((prev) => ({
      ...prev,
      bidang: nextBidang,
    }));
  };

  const handleChangeEviden = (tahapanId, nextEviden) => {
    setPengadaanData((prev) => ({
      ...prev,
      tahapan: prev.tahapan.map((item) =>
        item.id === tahapanId ? { ...item, eviden: nextEviden } : item,
      ),
    }));
  };

  const handleChangeTimeline = (tahapanId, perubahan) => {
    setPengadaanData((prev) => ({
      ...prev,
      tahapan: prev.tahapan.map((item) =>
        item.id === tahapanId ? { ...item, ...perubahan } : item,
      ),
    }));
  };

  const handleChangeRiwayat = (nextRiwayat) => {
    setPengadaanData((prev) => ({
      ...prev,
      riwayat: nextRiwayat,
    }));
  };

  const handleChangePengaturan = (nextPengaturan) => {
    setPengadaanData((prev) => ({
      ...prev,
      pengaturan: nextPengaturan,
    }));
  };
  const currentTab = TAB_INFORMATION[activeTab];

  return (
    <main className="mx-auto w-full max-w-[1440px] space-y-5 pb-8">
      {/* Page Heading */}
      <header className="space-y-1">
        <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-[#0875D1]">
          BIDANG PEKERJAAN
        </p>

        <h1 className="text-xl font-bold tracking-tight text-slate-800">
          Pengadaan Tanah
        </h1>

        <p className="max-w-2xl text-xs leading-relaxed text-slate-500">
          Kelola proses Pengadaan Tanah, data bidang, dokumen eviden,
          timeline, dan perkembangan pekerjaan berdasarkan proyek
          yang dipilih.
        </p>
      </header>

      {/* Project Selection */}
      {!selectedProject && (
        <ProjectSelector
          projects={projects}
          loading={false}
          error=""
          onSelect={handleSelectProject}
        />
      )}

      {/* Project Workspace */}
      {selectedProject && pengadaanData && (
        <section className="space-y-5">
          <ProjectOverview
            project={selectedProject}
            onChangeProject={handleChangeProject}
          />

          {/* Ringkasan Progres */}
          <ProgressOverview data={pengadaanData} />

          {/* Progres Tahapan */}
          <StageProgress tahapan={pengadaanData.tahapan} />

          {/* Navigation */}
          <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
            <PengadaanTabs
              activeTab={activeTab}
              onChangeTab={setActiveTab}
              counts={{
                bidang: pengadaanData.bidang.length,
                eviden: pengadaanData.tahapan.reduce(
                  (total, tahap) => total + tahap.eviden.length,
                  0,
                ),
              }}
            />

            {/* Tab Content */}
            <div className="min-h-[280px] p-5">
              <div className="mb-5">
                <h2 className="text-base font-semibold text-slate-800">
                  {currentTab.title}
                </h2>

                <p className="mt-1 text-xs leading-relaxed text-slate-500">
                  {currentTab.description}
                </p>
              </div>

              {activeTab === "bidang" && (
                <DataBidang
                  data={pengadaanData.bidang}
                  onChange={handleChangeBidang}
                />
              )}

              {activeTab === "eviden" && (
                <Eviden
                  tahapan={pengadaanData.tahapan}
                  onChange={handleChangeEviden}
                />
              )}

              {activeTab === "timeline" && (
                <Timeline
                  tahapan={pengadaanData.tahapan}
                  tanggalMulai={pengadaanData.pengaturan.tanggalMulai}
                  onChange={handleChangeTimeline}
                />
              )}

              {activeTab === "update" && (
                <UpdateMingguan
                  bidang={pengadaanData.bidang}
                  tahapan={pengadaanData.tahapan}
                  riwayat={pengadaanData.riwayat}
                  onChange={handleChangeRiwayat}
                />
              )}

              {activeTab === "edit" && (
                <EditPengadaanTanah
                  pengaturan={pengadaanData.pengaturan}
                  onChange={handleChangePengaturan}
                />
              )}
            </div>
          </div>
        </section>
      )}
    </main>
  );
}
