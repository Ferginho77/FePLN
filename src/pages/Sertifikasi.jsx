import { useEffect, useMemo, useState } from "react";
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
import { useProjectData } from "../context/ProjectDataContext";

// Adapter Anggaran Operasional
import {
  angkaAman,
  buatKeyTimeline,
  ambilBaselineTimeline,
  ambilPersekotTahapan,
  inisialisasiBaselineTimeline,
  hitungAnggaranTahapan,
} from "../utils/timelinePersekotAdapter";

const readSessionValue = (key, fallback, allowedValues = null) => {
  try {
    if (typeof window === "undefined") return fallback;
    const storedValue = window.sessionStorage.getItem(key);
    if (storedValue === null) return fallback;
    const value = JSON.parse(storedValue);
    if (allowedValues && !allowedValues.includes(value)) return fallback;
    return value;
  } catch {
    return fallback;
  }
};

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


  const [timelineDirty, setTimelineDirty] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [pendingNavigation, setPendingNavigation] = useState(null);

  const {
    projects,
    sertifikasiByProject,
    getPersilProject,
    updateStatusPersil,
    updateSertifikasiProject,
    anggaranOperasional,
    updateAnggaranOperasional,
    getStatusArsipProject,
    getStatusArsipBidang,
  } = useProjectData();

  const incomingNavigation = location.state;
  const incomingProjectId =
    (incomingNavigation?.fromArchive || incomingNavigation?.fromProject) &&
    incomingNavigation.fieldKey === "sertifikasi"
      ? incomingNavigation.projectId
      : null;

  // Navigasi baru dari Arsip/Daftar Proyek mengalahkan pilihan sesi sebelumnya.
  const [selectedProject, setSelectedProject] = useState(() => {
    const savedProjectId = readSessionValue(
      "garis:sertifikasi:selectedProjectId",
      null,
    );
    const targetProjectId = incomingProjectId ?? savedProjectId;
    if (!targetProjectId) return null;

    const project = projects.find(
      (item) => String(item.ProyekId) === String(targetProjectId),
    );
    return project && sertifikasiByProject[project.ProyekId] ? project : null;
  });

  const [activeTab, setActiveTab] = useState(() =>
    incomingProjectId
      ? "persil"
      : readSessionValue(
          "garis:sertifikasi:activeTab",
          "persil",
          ["persil", "eviden", "timeline", "update", "edit"],
        ),
  );

  useEffect(() => {
    try {
      if (selectedProject?.ProyekId != null) {
        window.sessionStorage.setItem(
          "garis:sertifikasi:selectedProjectId",
          JSON.stringify(String(selectedProject.ProyekId)),
        );
      } else {
        window.sessionStorage.removeItem(
          "garis:sertifikasi:selectedProjectId",
        );
      }

      window.sessionStorage.setItem(
        "garis:sertifikasi:activeTab",
        JSON.stringify(activeTab),
      );
    } catch {
      // Abaikan jika sessionStorage tidak tersedia.
    }
  }, [selectedProject, activeTab]);

  // FILTER PROYEK AKTIF SERTIFIKASI
  const activeProjects = projects.filter((project) => {
    const projectId = project.ProyekId;

    return (
      getStatusArsipProject(projectId) !== "arsip" &&
      getStatusArsipBidang(projectId, "sertifikasi") !== "arsip"
    );
  });

  // DATA PROYEK SERTIFIKASI YANG DIPILIH
  const projectId = selectedProject?.ProyekId
    ? String(selectedProject.ProyekId)
    : "";

  const sertifikasiData = selectedProject
    ? sertifikasiByProject[selectedProject.ProyekId]
    : null;

  const persil = selectedProject
    ? getPersilProject(selectedProject.ProyekId)
    : [];

  // DATA ANGGARAN OPERASIONAL
  const baselineTimeline = anggaranOperasional?.timelineBudgetBase || [];

  const persekotEntries = anggaranOperasional?.persekotEntries || [];

  // INISIALISASI BASELINE ANGGARAN MANUAL SERTIFIKASI
  // Setiap tahapan memiliki baseline tersendiri.
  // Identitas tahapan menggunakan projectId + sertifikasi + stageId.
  useEffect(() => {
    if (!projectId || !sertifikasiData?.tahapan?.length) return;

    updateAnggaranOperasional((prev) => {
      const baselineLama = prev.timelineBudgetBase || [];

      const baselineBaru = inisialisasiBaselineTimeline({
        projectId,
        bidangKey: "sertifikasi",
        tahapan: sertifikasiData.tahapan,
        baselineByKey: baselineLama,
      });

      if (baselineBaru === baselineLama) {
        return prev;
      }

      return {
        ...prev,
        timelineBudgetBase: baselineBaru,
      };
    });
  }, [projectId, sertifikasiData?.tahapan, updateAnggaranOperasional]);

  // MENGGABUNGKAN ANGGARAN MANUAL DENGAN KONTRIBUSI PERSEKOT DINAS
  const timelineTahapan = useMemo(() => {
    if (!projectId || !sertifikasiData?.tahapan) return [];

    return hitungAnggaranTahapan({
      projectId,
      bidangKey: "sertifikasi",
      tahapan: sertifikasiData.tahapan,
      baselineByKey: baselineTimeline,
      persekotEntries,
    });
  }, [projectId, sertifikasiData?.tahapan, baselineTimeline, persekotEntries]);

  // UPDATE DATA PROYEK SERTIFIKASI
  const updateSelectedProject = (updater) => {
    if (!projectId) return;

    updateSertifikasiProject(projectId, updater);
  };

  // MEMILIH PROYEK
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
      (!navigation?.fromArchive && !navigation?.fromProject) ||
      navigation.fieldKey !== "sertifikasi" ||
      !navigation.projectId
    ) {
      return;
    }

    const project = projects.find(
      (item) => String(item.ProyekId) === String(navigation.projectId),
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
    projects,
    sertifikasiByProject,
  ]);

  // KEMBALI KE DAFTAR PROYEK
  const handleChangeProject = () => {
    if (timelineDirty) {
      setPendingNavigation({ type: "project" });
      setShowConfirm(true);
      return;
    }

    setSelectedProject(null);
    setActiveTab("persil");
  };

  // PERPINDAHAN TAB
  const handleChangeTab = (nextTab) => {
    if (activeTab === "timeline" && timelineDirty) {
      setPendingNavigation({ type: "tab", tab: nextTab });
      setShowConfirm(true);
      return;
    }

    setActiveTab(nextTab);
  };

  // AKSI MODAL KONFIRMASI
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

  // PERUBAHAN STATUS PERSIL
  const handleChangeStatusPersil = (bidangId, nextStatus) => {
    if (!selectedProject) return;

    updateStatusPersil(selectedProject.ProyekId, bidangId, nextStatus);
  };

  // PERUBAHAN EVIDEN
  const handleChangeEviden = (tahapanId, nextEviden) => {
    updateSelectedProject((prev) => ({
      ...prev,
      tahapan: prev.tahapan.map((item) =>
        item.id === tahapanId ? { ...item, eviden: nextEviden } : item,
      ),
    }));
  };

  // PERUBAHAN TANGGAL MULAI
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
    if (!projectId) return;

    const perubahanAnggaran =
      Object.prototype.hasOwnProperty.call(perubahan, "anggaranRencana") ||
      Object.prototype.hasOwnProperty.call(perubahan, "anggaranRealisasi");

    let nilaiManual = {};

    if (perubahanAnggaran) {
      const tahapSaatIni = sertifikasiData?.tahapan?.find(
        (item) => String(item.id) === String(tahapanId),
      );

      const transaksiPD = ambilPersekotTahapan({
        persekotEntries,
        projectId,
        bidangKey: "sertifikasi",
        stageId: tahapanId,
      });

      const totalPD = transaksiPD.reduce(
        (total, entry) => ({
          budget: total.budget + angkaAman(entry.budgetAmount),
          realization: total.realization + angkaAman(entry.realizationAmount),
        }),
        {
          budget: 0,
          realization: 0,
        },
      );

      // Ambil baseline manual yang tersimpan.
      const baselineSaatIni = ambilBaselineTimeline({
        projectId,
        bidangKey: "sertifikasi",
        stageId: tahapanId,
        baselineByKey: baselineTimeline,
        tahap: tahapSaatIni,
      });

      // Pisahkan nilai manual dari kontribusi Persekot Dinas.
      nilaiManual = {
        manualBudget: Object.prototype.hasOwnProperty.call(
          perubahan,
          "anggaranRencana",
        )
          ? Math.max(0, angkaAman(perubahan.anggaranRencana) - totalPD.budget)
          : baselineSaatIni.manualBudget,

        manualRealization: Object.prototype.hasOwnProperty.call(
          perubahan,
          "anggaranRealisasi",
        )
          ? Math.max(
              0,
              angkaAman(perubahan.anggaranRealisasi) - totalPD.realization,
            )
          : baselineSaatIni.manualRealization,
      };
    }

    updateSelectedProject((prev) => ({
      ...prev,
      tahapan: prev.tahapan.map((item) => {
        if (String(item.id) !== String(tahapanId)) {
          return item;
        }

        const nextItem = { ...item };

        if (Object.prototype.hasOwnProperty.call(perubahan, "durasiHari")) {
          nextItem.durasiHari = perubahan.durasiHari;
        }

        if (
          Object.prototype.hasOwnProperty.call(perubahan, "anggaranRencana")
        ) {
          nextItem.anggaranRencana = nilaiManual.manualBudget;
        }

        if (
          Object.prototype.hasOwnProperty.call(perubahan, "anggaranRealisasi")
        ) {
          nextItem.anggaranRealisasi = nilaiManual.manualRealization;
        }

        return nextItem;
      }),
    }));

    // SIMPAN BASELINE MANUAL SECARA TERPISAH
    if (perubahanAnggaran) {
      updateAnggaranOperasional((prev) => {
        const key = buatKeyTimeline({
          projectId,
          bidangKey: "sertifikasi",
          stageId: tahapanId,
        });

        const baselineLama = prev.timelineBudgetBase || [];

        const index = baselineLama.findIndex((item) => item?.key === key);

        const dataBaseline = {
          key,
          projectId: String(projectId),
          bidangKey: "sertifikasi",
          permitId: null,
          stageId: tahapanId,
          manualBudget: nilaiManual.manualBudget,
          manualRealization: nilaiManual.manualRealization,
          createdAt:
            index >= 0
              ? baselineLama[index].createdAt
              : new Date().toISOString(),
        };

        const baselineBaru =
          index >= 0
            ? baselineLama.map((item, i) => (i === index ? dataBaseline : item))
            : [...baselineLama, dataBaseline];

        return {
          ...prev,
          timelineBudgetBase: baselineBaru,
        };
      });
    }
  };

  // PERUBAHAN RIWAYAT DAN STATUS TAHAPAN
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

  // PERUBAHAN PENGATURAN SERTIFIKASI
  const handleChangePengaturan = (nextPengaturan) => {
    updateSelectedProject((prev) => ({
      ...prev,
      pengaturan: nextPengaturan,
    }));
  };

  // TAMPILAN PEMILIHAN PROYEK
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
          data={persil}
          onChangeProject={handleChangeProject}
        />

        <ProgressOverview persil={persil} tahapan={sertifikasiData.tahapan} />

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
              <Persil data={persil} onChangeStatus={handleChangeStatusPersil} />
            )}

            {activeTab === "eviden" && (
              <Eviden
                tahapan={sertifikasiData.tahapan}
                onChange={handleChangeEviden}
              />
            )}

            {activeTab === "timeline" && (
              <Timeline
                tahapan={timelineTahapan}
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
