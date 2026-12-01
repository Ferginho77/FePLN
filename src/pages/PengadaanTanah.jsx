
import { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";

import ProjectSelector from "../components/pengadaan-tanah/navigasi/ProjectSelector";
import ProjectOverview from "../components/pengadaan-tanah/navigasi/ProjectOverview";
import PengadaanTabs from "../components/pengadaan-tanah/navigasi/PengadaanTabs";
import ProgressOverview from "../components/pengadaan-tanah/navigasi/ProgressOverview";
import StageProgress from "../components/pengadaan-tanah/navigasi/StageProgress";
import KonfirmasiPerubahan from "../components/notifikasi/KonfirmasiPerubahan";

import DataBidang from "../components/pengadaan-tanah/DataBidang";
import Eviden from "../components/pengadaan-tanah/Eviden";
import Timeline from "../components/pengadaan-tanah/Timeline";
import UpdateMingguan from "../components/pengadaan-tanah/UpdateMingguan";
import EditPengadaanTanah from "../components/pengadaan-tanah/EditPengadaanTanah";

import { dataDumyProyek } from "../data-dumy/datadumyproyek";
import { useProjectData } from "../context/ProjectDataContext";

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
  const location = useLocation();
  const navigate = useNavigate();

  const [selectedProject, setSelectedProject] = useState(null);
  const [activeTab, setActiveTab] = useState("bidang");

  const [timelineDirty, setTimelineDirty] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [pendingNavigation, setPendingNavigation] = useState(null);

  const {
    pengadaanByProject,
    updatePengadaanProject,
    getStatusArsipProject,
    getStatusArsipBidang,
  } = useProjectData();

  // FILTER PROYEK AKTIF PENGADAAN TANAH
  const activeProjects = dataDumyProyek.filter((project) => {
    const projectId = project.ProyekId;

    return (
      getStatusArsipProject(projectId) !== "arsip" &&
      getStatusArsipBidang(projectId, "pengadaan") !== "arsip"
    );
  });

  const pengadaanData = selectedProject
    ? pengadaanByProject[selectedProject.ProyekId]
    : null;

  const updateSelectedProjectData = (updater) => {
    const projectId = selectedProject?.ProyekId;
    if (!projectId) return;

    updatePengadaanProject(projectId, updater);
  };

  const handleSelectProject = (project) => {
    if (!pengadaanByProject[project.ProyekId]) {
      console.error(
        `Data Pengadaan Tanah untuk proyek ${project.ProyekId} belum tersedia.`,
      );
      return;
    }

    setSelectedProject(project);
    setActiveTab("bidang");
    setTimelineDirty(false);
  };

  // ====================================================
  // NAVIGASI DARI HALAMAN ARSIP
  // ====================================================
  useEffect(() => {
    const navigation = location.state;

    if (
      !navigation?.fromArchive ||
      navigation.fieldKey !== "pengadaan" ||
      !navigation.projectId
    ) {
      return;
    }

    const project = dataDumyProyek.find(
      (item) =>
        String(item.ProyekId) === String(navigation.projectId),
    );

    if (!project) {
      navigate(location.pathname, {
        replace: true,
        state: null,
      });
      return;
    }

    const projectData = pengadaanByProject[project.ProyekId];

    // Pastikan data proyek tersedia sebelum membuka workspace.
    if (!projectData) {
      console.error(
        `Data Pengadaan Tanah untuk proyek ${project.ProyekId} belum tersedia.`,
      );

      navigate(location.pathname, {
        replace: true,
        state: null,
      });
      return;
    }

    // Proyek dari Arsip tetap dapat dibuka walaupun
    // tidak masuk ke daftar proyek aktif.
    setSelectedProject(project);
    setActiveTab("bidang");
    setTimelineDirty(false);
    setPendingNavigation(null);
    setShowConfirm(false);

    // Hapus state navigasi agar tidak diproses berulang.
    navigate(location.pathname, {
      replace: true,
      state: null,
    });
  }, [
    location.state,
    location.pathname,
    navigate,
    pengadaanByProject,
  ]);

  const handleChangeTab = (nextTab) => {
    if (activeTab === "timeline" && timelineDirty) {
      setPendingNavigation({ type: "tab", tab: nextTab });
      setShowConfirm(true);
      return;
    }

    setActiveTab(nextTab);
  };

  const handleChangeProject = () => {
    if (timelineDirty) {
      setPendingNavigation({ type: "project" });
      setShowConfirm(true);
      return;
    }

    setSelectedProject(null);
    setActiveTab("bidang");
  };

  const handleCancelNavigation = () => {
    setShowConfirm(false);
    setPendingNavigation(null);
  };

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

  const handleChangeBidang = (nextBidang) => {
    updateSelectedProjectData((prev) => ({
      ...prev,
      bidang: nextBidang,
    }));
  };

  const handleChangeEviden = (tahapanId, nextEviden) => {
    updateSelectedProjectData((prev) => ({
      ...prev,
      tahapan: prev.tahapan.map((item) =>
        item.id === tahapanId ? { ...item, eviden: nextEviden } : item,
      ),
    }));
  };

  const handleChangeTanggalMulai = (tanggalMulai) => {
    updateSelectedProjectData((prev) => ({
      ...prev,
      pengaturan: {
        ...prev.pengaturan,
        tanggalMulai,
      },
    }));
  };

  const handleChangeTimeline = (tahapanId, perubahan) => {
    updateSelectedProjectData((prev) => ({
      ...prev,
      tahapan: prev.tahapan.map((item) =>
        item.id === tahapanId ? { ...item, ...perubahan } : item,
      ),
    }));
  };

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

  const handleChangePengaturan = (nextPengaturan) => {
    updateSelectedProjectData((prev) => ({
      ...prev,
      pengaturan: nextPengaturan,
    }));
  };

  const currentTab = TAB_INFORMATION[activeTab];

  return (
    <main className="mx-auto w-full max-w-[1440px] space-y-5 pb-8">
      {!selectedProject && (
        <ProjectSelector
          projects={activeProjects}
          loading={false}
          error=""
          onSelect={handleSelectProject}
          title="Pengadaan Tanah"
          description="Kelola proses Pengadaan Tanah, data bidang, dokumen eviden, timeline, dan perkembangan pekerjaan berdasarkan proyek yang dipilih."
        />
      )}

      {selectedProject && pengadaanData && (
        <section className="space-y-5">
          <ProjectOverview
            project={selectedProject}
            onChangeProject={handleChangeProject}
          />

          <ProgressOverview data={pengadaanData} />

          <StageProgress tahapan={pengadaanData.tahapan} />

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
