
import { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";

import ProjectSelector from "../components/sertifikasi/navigasi/ProjectSelector";
import ProjectOverview from "../components/sertifikasi/navigasi/ProjectOverview";
import ProgressOverview from "../components/sertifikasi/navigasi/ProgressOverview";
import StageProgress from "../components/sertifikasi/navigasi/StageProgress";
import SertifikasiTabs from "../components/sertifikasi/navigasi/SertifikasiTabs";

import Persil from "../components/sertifikasi/Persil";
import Eviden from "../components/sertifikasi/Eviden";
import Timeline from "../components/sertifikasi/Timeline";
import UpdateMingguan from "../components/sertifikasi/UpdateMingguan";
import EditSertifikasi from "../components/sertifikasi/EditSertifikasi";

import KonfirmasiPerubahan from "../components/notifikasi/KonfirmasiPerubahan";
import { dataDumyProyek } from "../data-dumy/datadumyproyek";
import { useProjectData } from "../context/ProjectDataContext";

const TAB_INFORMATION = {
  persil: {
    title: "Data Persil",
    description:
      "Daftar persil yang berasal dari bidang Pengadaan Tanah berstatus Bebas. Perbarui status sertifikasi setiap persil.",
  },
  eviden: {
    title: "Dokumen dan Eviden",
    description:
      "Kelola dokumen pendukung berdasarkan lima belas tahapan proses Sertifikasi.",
  },
  timeline: {
    title: "Timeline Sertifikasi",
    description:
      "Pantau jadwal, durasi, anggaran rencana, dan realisasi setiap tahapan.",
  },
  update: {
    title: "Update Mingguan",
    description:
      "Catat perkembangan pekerjaan dan lihat riwayat update mingguan Sertifikasi.",
  },
  edit: {
    title: "Pengaturan Sertifikasi",
    description:
      "Kelola informasi penanggung jawab, tanggal mulai, dan jumlah persil Sertifikasi.",
  },
};

export default function Sertifikasi() {
  const location = useLocation();
  const navigate = useNavigate();

  const [selectedProject, setSelectedProject] = useState(null);
  const [activeTab, setActiveTab] = useState("persil");

  const [timelineDirty, setTimelineDirty] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [pendingNavigation, setPendingNavigation] = useState(null);

  const {
    sertifikasiByProject,
    getPersilProject,
    updateStatusPersil,
    updateSertifikasiProject,
    getStatusArsipProject,
    getStatusArsipBidang,
  } = useProjectData();

  // FILTER PROYEK AKTIF SERTIFIKASI
  const activeProjects = dataDumyProyek.filter((project) => {
    const projectId = project.ProyekId;

    return (
      getStatusArsipProject(projectId) !== "arsip" &&
      getStatusArsipBidang(projectId, "sertifikasi") !== "arsip"
    );
  });

  const projectId = selectedProject?.ProyekId;

  const sertifikasiData = projectId
    ? sertifikasiByProject[projectId]
    : null;

  const persil = projectId ? getPersilProject(projectId) : [];

  const updateSelectedProject = (updater) => {
    if (!projectId) return;

    updateSertifikasiProject(projectId, updater);
  };

  const handleSelectProject = (project) => {
    if (!sertifikasiByProject[project.ProyekId]) {
      console.error(
        `Data Sertifikasi untuk proyek ${project.ProyekId} belum tersedia.`,
      );
      return;
    }

    setSelectedProject(project);
    setActiveTab("persil");
    setTimelineDirty(false);
  };

  // ====================================================
  // NAVIGASI DARI HALAMAN ARSIP
  // ====================================================

  useEffect(() => {
    const navigation = location.state;

    if (
      !navigation?.fromArchive ||
      navigation.fieldKey !== "sertifikasi" ||
      !navigation.projectId
    ) {
      return;
    }

    const project = dataDumyProyek.find(
      (item) =>
        String(item.ProyekId) === String(navigation.projectId),
    );

    if (!project) {
      console.error(
        `Proyek Sertifikasi dengan ID ${navigation.projectId} tidak ditemukan.`,
      );
      return;
    }

    const projectData = sertifikasiByProject[project.ProyekId];

    if (!projectData) {
      console.error(
        `Data Sertifikasi untuk proyek ${project.ProyekId} belum tersedia.`,
      );
      return;
    }

    // Proyek dari Arsip tetap dapat dibuka meskipun sudah diarsipkan.
    setSelectedProject(project);
    setActiveTab("persil");
    setTimelineDirty(false);
    setPendingNavigation(null);
    setShowConfirm(false);

    // Hapus state navigasi agar tidak diproses ulang.
    navigate(location.pathname, {
      replace: true,
      state: null,
    });
  }, [
    location.key,
    location.pathname,
    location.state,
    navigate,
    sertifikasiByProject,
  ]);

  const handleChangeProject = () => {
    if (timelineDirty) {
      setPendingNavigation({ type: "project" });
      setShowConfirm(true);
      return;
    }

    setSelectedProject(null);
    setActiveTab("persil");
  };

  const handleChangeTab = (nextTab) => {
    if (activeTab === "timeline" && timelineDirty) {
      setPendingNavigation({ type: "tab", tab: nextTab });
      setShowConfirm(true);
      return;
    }

    setActiveTab(nextTab);
  };

  const handleCancelNavigation = () => {
    setShowConfirm(false);
    setPendingNavigation(null);
  };

  const handleConfirmNavigation = () => {
    if (!pendingNavigation) return;

    setShowConfirm(false);
    setTimelineDirty(false);

    if (pendingNavigation.type === "tab") {
      setActiveTab(pendingNavigation.tab);
    }

    if (pendingNavigation.type === "project") {
      setSelectedProject(null);
      setActiveTab("persil");
    }

    setPendingNavigation(null);
  };

  const handleChangeStatusPersil = (bidangId, nextStatus) => {
    updateStatusPersil(projectId, bidangId, nextStatus);
  };

  const handleChangeEviden = (tahapanId, nextEviden) => {
    updateSelectedProject((prev) => ({
      ...prev,
      tahapan: prev.tahapan.map((item) =>
        item.id === tahapanId ? { ...item, eviden: nextEviden } : item,
      ),
    }));
  };

  const handleChangeTanggalMulai = (tanggalMulai) => {
    updateSelectedProject((prev) => ({
      ...prev,
      pengaturan: {
        ...prev.pengaturan,
        tanggalMulai,
      },
    }));
  };

  const handleChangeTimeline = (tahapanId, perubahan) => {
    updateSelectedProject((prev) => ({
      ...prev,
      tahapan: prev.tahapan.map((item) =>
        item.id === tahapanId ? { ...item, ...perubahan } : item,
      ),
    }));
  };

  const handleChangeRiwayat = (nextRiwayat, tahapId) => {
    updateSelectedProject((prev) => ({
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
    updateSelectedProject((prev) => ({
      ...prev,
      pengaturan: nextPengaturan,
    }));
  };

  if (!selectedProject) {
    return (
      <main className="mx-auto w-full max-w-[1440px] space-y-5 pb-8">
        <ProjectSelector
          projects={activeProjects}
          onSelect={handleSelectProject}
        />
      </main>
    );
  }

  if (!sertifikasiData) return null;

  const currentTab = TAB_INFORMATION[activeTab];

  const jumlahEviden = sertifikasiData.tahapan.reduce(
    (total, tahap) => total + (tahap.eviden?.length || 0),
    0,
  );

  return (
    <main className="mx-auto w-full max-w-[1440px] space-y-5 pb-8">
      <section className="space-y-5">
        <ProjectOverview
          project={selectedProject}
          onChangeProject={handleChangeProject}
        />

        <ProgressOverview
          persil={persil}
          tahapan={sertifikasiData.tahapan}
        />

        <StageProgress tahapan={sertifikasiData.tahapan} />

        <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
          <SertifikasiTabs
            activeTab={activeTab}
            onChangeTab={handleChangeTab}
            counts={{
              persil: persil.length,
              eviden: jumlahEviden,
            }}
          />

          <div className="min-h-[280px] p-4 sm:p-5">
            <div className="mb-5">
              <h2 className="text-base font-semibold text-slate-800">
                {currentTab.title}
              </h2>

              <p className="mt-1 text-xs leading-relaxed text-slate-500">
                {currentTab.description}
              </p>
            </div>

            {activeTab === "persil" && (
              <Persil
                data={persil}
                onChangeStatus={handleChangeStatusPersil}
              />
            )}

            {activeTab === "eviden" && (
              <Eviden
                tahapan={sertifikasiData.tahapan}
                onChange={handleChangeEviden}
              />
            )}

            {activeTab === "timeline" && (
              <Timeline
                tahapan={sertifikasiData.tahapan}
                tanggalMulai={sertifikasiData.pengaturan.tanggalMulai}
                onChange={handleChangeTimeline}
                onChangeTanggalMulai={handleChangeTanggalMulai}
                onDirtyChange={setTimelineDirty}
              />
            )}

            {activeTab === "update" && (
              <UpdateMingguan
                persil={persil}
                tahapan={sertifikasiData.tahapan}
                riwayat={sertifikasiData.riwayat}
                onChangeRiwayat={handleChangeRiwayat}
              />
            )}

            {activeTab === "edit" && (
              <EditSertifikasi
                pengaturan={sertifikasiData.pengaturan}
                persil={persil}
                onChange={handleChangePengaturan}
              />
            )}
          </div>
        </div>
      </section>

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
