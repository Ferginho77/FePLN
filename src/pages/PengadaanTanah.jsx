
import { useState } from "react";

// Navigasi Pengadaan Tanah
import ProjectSelector from "../components/pengadaan-tanah/navigasi/ProjectSelector";
import ProjectOverview from "../components/pengadaan-tanah/navigasi/ProjectOverview";
import PengadaanTabs from "../components/pengadaan-tanah/navigasi/PengadaanTabs";
import ProgressOverview from "../components/pengadaan-tanah/navigasi/ProgressOverview";
import StageProgress from "../components/pengadaan-tanah/navigasi/StageProgress";
import KonfirmasiPerubahan from "../components/notifikasi/KonfirmasiPerubahan";

// Komponen Pekerjaan
import DataBidang from "../components/pengadaan-tanah/DataBidang";
import Eviden from "../components/pengadaan-tanah/Eviden";
import Timeline from "../components/pengadaan-tanah/Timeline";
import UpdateMingguan from "../components/pengadaan-tanah/UpdateMingguan";
import EditPengadaanTanah from "../components/pengadaan-tanah/EditPengadaanTanah";

//Data
import { dataDumyProyek } from "../data-dumy/datadumyproyek";
import { dataDumyPengadaanTanah } from "../data-dumy/datadumypengadaantanah";

// Salin seluruh data awal agar perubahan tidak mengubah sumber dummy.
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
  const [activeTab, setActiveTab] = useState("bidang");

  // Mengetahui apakah Timeline memiliki perubahan yang belum disimpan.
  const [timelineDirty, setTimelineDirty] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [pendingNavigation, setPendingNavigation] = useState(null);

  // Setiap proyek memiliki penyimpanan data masing-masing.
  const [pengadaanByProject, setPengadaanByProject] = useState(() =>
    cloneData(dataDumyPengadaanTanah),
  );

  // Data proyek yang sedang aktif.
  const pengadaanData = selectedProject
    ? pengadaanByProject[selectedProject.ProyekId]
    : null;

  // Memperbarui data hanya pada proyek yang sedang dipilih.
  const updateSelectedProjectData = (updater) => {
    const projectId = selectedProject?.ProyekId;

    if (!projectId) return;

    setPengadaanByProject((prev) => {
      const currentData = prev[projectId];

      if (!currentData) return prev;

      return {
        ...prev,
        [projectId]: updater(currentData),
      };
    });
  };

  const handleSelectProject = (project) => {
    const projectData = pengadaanByProject[project.ProyekId];

    if (!projectData) {
      console.error(
        `Data Pengadaan Tanah untuk proyek ${project.ProyekId} belum tersedia.`,
      );
      return;
    }

    setSelectedProject(project);
    setActiveTab("bidang");
    setTimelineDirty(false);
  };

  // Perpindahan tab dengan pemeriksaan perubahan Timeline.
  const handleChangeTab = (nextTab) => {
    if (activeTab === "timeline" && timelineDirty) {
      setPendingNavigation({
        type: "tab",
        tab: nextTab,
      });

      setShowConfirm(true);
      return;
    }

    setActiveTab(nextTab);
  };

  const handleChangeProject = () => {
    if (timelineDirty) {
      setPendingNavigation({
        type: "project",
      });

      setShowConfirm(true);
      return;
    }

    setSelectedProject(null);
    setActiveTab("bidang");
  };

  // Membatalkan perpindahan dan mempertahankan draft Timeline.
  const handleCancelNavigation = () => {
    setShowConfirm(false);
    setPendingNavigation(null);
  };

  // Melanjutkan perpindahan dan membuang draft Timeline.
  const handleConfirmNavigation = () => {
    if (!pendingNavigation) return;

    setTimelineDirty(false);
    setShowConfirm(false);

    if (pendingNavigation.type === "tab") {
      setActiveTab(pendingNavigation.tab);
    }

    if (pendingNavigation.type === "project") {
      setSelectedProject(null);
      setActiveTab("bidang");
    }

    setPendingNavigation(null);
  };

  // Perubahan data bidang.
  const handleChangeBidang = (nextBidang) => {
    updateSelectedProjectData((prev) => ({
      ...prev,
      bidang: nextBidang,
    }));
  };

  // Perubahan eviden.
  const handleChangeEviden = (tahapanId, nextEviden) => {
    updateSelectedProjectData((prev) => ({
      ...prev,
      tahapan: prev.tahapan.map((item) =>
        item.id === tahapanId ? { ...item, eviden: nextEviden } : item,
      ),
    }));
  };

  // Perubahan tanggal mulai.
  const handleChangeTanggalMulai = (tanggalMulai) => {
    updateSelectedProjectData((prev) => ({
      ...prev,
      pengaturan: {
        ...prev.pengaturan,
        tanggalMulai,
      },
    }));
  };

  // Perubahan timeline.
  const handleChangeTimeline = (tahapanId, perubahan) => {
    updateSelectedProjectData((prev) => ({
      ...prev,
      tahapan: prev.tahapan.map((item) =>
        item.id === tahapanId ? { ...item, ...perubahan } : item,
      ),
    }));
  };

  /// Perubahan riwayat sekaligus status tahapan.
  const handleChangeRiwayat = (nextRiwayat, tahapId) => {
    updateSelectedProjectData((prev) => ({
      ...prev,
      riwayat: nextRiwayat,
      activeStage: Number(tahapId),
      tahapan: prev.tahapan.map((item) => {
        const nomorTahap = Number(item.id);
        const tahapAktif = Number(tahapId);

        if (nomorTahap < tahapAktif) {
          return { ...item, status: "completed" };
        }

        if (nomorTahap === tahapAktif) {
          return { ...item, status: "in-progress" };
        }

        return { ...item, status: "pending" };
      }),
    }));
  };

  // Perubahan pengaturan.
  const handleChangePengaturan = (nextPengaturan) => {
    updateSelectedProjectData((prev) => ({
      ...prev,
      pengaturan: nextPengaturan,
    }));
  };

  const currentTab = TAB_INFORMATION[activeTab];

  return (
    <main className="mx-auto w-full max-w-[1440px] space-y-5 pb-8">
      {/* Header daftar proyek */}
      {!selectedProject && (
        <ProjectSelector
          projects={projects}
          loading={false}
          error=""
          onSelect={handleSelectProject}
          title="Pengadaan Tanah"
          description="Kelola proses Pengadaan Tanah, data bidang, dokumen eviden, timeline, dan perkembangan pekerjaan berdasarkan proyek yang dipilih."
        />
      )}

      {/* Project Workspace */}
      {selectedProject && pengadaanData && (
        <section className="space-y-5">
          {/* Header workspace */}
          <header className="space-y-1">
            <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-[#0875D1]">
              BIDANG PEKERJAAN
            </p>

            <h1 className="text-xl font-bold tracking-tight text-slate-800">
              Pengadaan Tanah
            </h1>

            <p className="max-w-2xl text-xs leading-relaxed text-slate-500">
              Kelola proses Pengadaan Tanah, data bidang, dokumen eviden,
              timeline, dan perkembangan pekerjaan berdasarkan proyek yang
              dipilih.
            </p>
          </header>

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
              onChangeTab={handleChangeTab}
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
                  onChangeTanggalMulai={handleChangeTanggalMulai}
                  onDirtyChange={setTimelineDirty}
                />
              )}

              {activeTab === "update" && (
                <UpdateMingguan
                  bidang={pengadaanData.bidang}
                  tahapan={pengadaanData.tahapan}
                  riwayat={pengadaanData.riwayat}
                  onChangeRiwayat={handleChangeRiwayat}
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

      <KonfirmasiPerubahan
        isOpen={showConfirm}
        title="Perubahan Timeline belum disimpan"
        description="Anda memiliki perubahan Timeline yang belum disimpan. Jika meninggalkan halaman ini, seluruh perubahan tersebut akan dibatalkan."
        cancelLabel="Kembali ke Timeline"
        confirmLabel="Tetap keluar"
        onCancel={handleCancelNavigation}
        onConfirm={handleConfirmNavigation}
      />
    </main>
  );
}
