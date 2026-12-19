import { useEffect, useMemo, useState } from "react";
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

import { useProjectData } from "../context/ProjectDataContext";

import {
  angkaAman,
  buatKeyTimeline,
  ambilBaselineTimeline,
  ambilPersekotTahapan,
  hitungAnggaranTahapan,
  inisialisasiBaselineTimeline,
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


  const [timelineDirty, setTimelineDirty] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [pendingNavigation, setPendingNavigation] = useState(null);

  const {
    projects,
    pengadaanByProject,
    updatePengadaanProject,
    anggaranOperasional,
    updateAnggaranOperasional,
    getStatusArsipProject,
    getStatusArsipBidang,
  } = useProjectData();

  const incomingNavigation = location.state;
  const incomingProjectId =
    (incomingNavigation?.fromArchive || incomingNavigation?.fromProject) &&
    incomingNavigation.fieldKey === "pengadaan"
      ? incomingNavigation.projectId
      : null;

  // Navigasi baru dari Arsip/Daftar Proyek mengalahkan pilihan sesi sebelumnya.
  const [selectedProject, setSelectedProject] = useState(() => {
    const savedProjectId = readSessionValue(
      "garis:pengadaantanah:selectedProjectId",
      null,
    );
    const targetProjectId = incomingProjectId ?? savedProjectId;
    if (!targetProjectId) return null;

    const project = projects.find(
      (item) => String(item.ProyekId) === String(targetProjectId),
    );
    return project && pengadaanByProject[project.ProyekId] ? project : null;
  });

  const [activeTab, setActiveTab] = useState(() =>
    incomingProjectId
      ? "bidang"
      : readSessionValue(
          "garis:pengadaantanah:activeTab",
          "bidang",
          ["bidang", "eviden", "timeline", "update", "edit"],
        ),
  );

  useEffect(() => {
    try {
      if (selectedProject?.ProyekId != null) {
        window.sessionStorage.setItem(
          "garis:pengadaantanah:selectedProjectId",
          JSON.stringify(String(selectedProject.ProyekId)),
        );
      } else {
        window.sessionStorage.removeItem(
          "garis:pengadaantanah:selectedProjectId",
        );
      }

      window.sessionStorage.setItem(
        "garis:pengadaantanah:activeTab",
        JSON.stringify(activeTab),
      );
    } catch {
      // Abaikan jika sessionStorage tidak tersedia.
    }
  }, [selectedProject, activeTab]);

  const projectId = selectedProject?.ProyekId;

  const pengadaanData = projectId ? pengadaanByProject[projectId] : null;

  const baselineByKey = Array.isArray(anggaranOperasional?.timelineBudgetBase)
    ? anggaranOperasional.timelineBudgetBase
    : [];

  const persekotEntries = Array.isArray(anggaranOperasional?.persekotEntries)
    ? anggaranOperasional.persekotEntries
    : [];

  // ====================================================
  // FILTER PROYEK AKTIF PENGADAAN TANAH
  // ====================================================

  const activeProjects = projects.filter((project) => {
    const id = project.ProyekId;

    return (
      getStatusArsipProject(id) !== "arsip" &&
      getStatusArsipBidang(id, "pengadaan") !== "arsip"
    );
  });

  // ====================================================
  // INISIALISASI BASELINE TIMELINE
  // ====================================================

  useEffect(() => {
    if (!projectId || !pengadaanData?.tahapan?.length) {
      return;
    }

    const baselineSaatIni = Array.isArray(
      anggaranOperasional?.timelineBudgetBase,
    )
      ? anggaranOperasional.timelineBudgetBase
      : [];

    const baselineBaru = inisialisasiBaselineTimeline({
      projectId,
      bidangKey: "pengadaan",
      tahapan: pengadaanData.tahapan,
      baselineByKey: baselineSaatIni,
    });

    if (baselineBaru === baselineSaatIni) {
      return;
    }

    updateAnggaranOperasional((prev) => {
      const baselineTerbaru = Array.isArray(prev.timelineBudgetBase)
        ? prev.timelineBudgetBase
        : [];

      const hasil = inisialisasiBaselineTimeline({
        projectId,
        bidangKey: "pengadaan",
        tahapan: pengadaanData.tahapan,
        baselineByKey: baselineTerbaru,
      });

      if (hasil === baselineTerbaru) {
        return prev;
      }

      return {
        ...prev,
        timelineBudgetBase: hasil,
      };
    });
  }, [
    projectId,
    pengadaanData?.tahapan,
    anggaranOperasional?.timelineBudgetBase,
    updateAnggaranOperasional,
  ]);

  // ====================================================
  // DATA TIMELINE HASIL PENGGABUNGAN PERSEKOT
  // ====================================================

  const timelineTahapan = useMemo(() => {
    if (!projectId || !pengadaanData?.tahapan) {
      return [];
    }

    return hitungAnggaranTahapan({
      projectId,
      bidangKey: "pengadaan",
      tahapan: pengadaanData.tahapan,
      baselineByKey,
      persekotEntries,
    });
  }, [projectId, pengadaanData?.tahapan, baselineByKey, persekotEntries]);

  // ====================================================
  // HELPER UPDATE DATA PROYEK
  // ====================================================

  const updateSelectedProjectData = (updater) => {
    if (!projectId) return;

    updatePengadaanProject(projectId, updater);
  };

  // ====================================================
  // PILIH PROYEK
  // ====================================================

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
      (!navigation?.fromArchive && !navigation?.fromProject) ||
      navigation.fieldKey !== "pengadaan" ||
      !navigation.projectId
    ) {
      return;
    }

    const project = projects.find(
      (item) => String(item.ProyekId) === String(navigation.projectId),
    );

    if (!project) {
      navigate(location.pathname, {
        replace: true,
        state: null,
      });
      return;
    }

    const projectData = pengadaanByProject[project.ProyekId];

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

    setSelectedProject(project);
    setActiveTab("bidang");
    setTimelineDirty(false);
    setPendingNavigation(null);
    setShowConfirm(false);

    navigate(location.pathname, {
      replace: true,
      state: null,
    });
  }, [
    location.state,
    location.pathname,
    navigate,
    projects,
    pengadaanByProject,
  ]);

  // ====================================================
  // NAVIGASI TAB DAN PROYEK
  // ====================================================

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

  // ====================================================
  // DATA BIDANG
  // ====================================================

  const handleChangeBidang = (nextBidang) => {
    updateSelectedProjectData((prev) => ({
      ...prev,
      bidang: nextBidang,
    }));
  };

  // ====================================================
  // EVIDEN
  // ====================================================

  const handleChangeEviden = (tahapanId, nextEviden) => {
    updateSelectedProjectData((prev) => ({
      ...prev,
      tahapan: prev.tahapan.map((item) =>
        item.id === tahapanId ? { ...item, eviden: nextEviden } : item,
      ),
    }));
  };

  // ====================================================
  // TANGGAL MULAI TIMELINE
  // ====================================================

  const handleChangeTanggalMulai = (tanggalMulai) => {
    updateSelectedProjectData((prev) => ({
      ...prev,
      pengaturan: {
        ...prev.pengaturan,
        tanggalMulai,
      },
    }));
  };

  // ====================================================
  // PERUBAHAN TIMELINE DAN BASELINE PERSEKOT
  // ====================================================

  const handleChangeTimeline = (tahapanId, perubahan) => {
    if (!projectId || !pengadaanData) return;

    const tahapAsli = pengadaanData.tahapan.find(
      (item) => item.id === tahapanId,
    );

    if (!tahapAsli) return;

    const key = buatKeyTimeline({
      projectId,
      bidangKey: "pengadaan",
      stageId: tahapanId,
    });

    const baselineSaatIni = ambilBaselineTimeline({
      projectId,
      bidangKey: "pengadaan",
      stageId: tahapanId,
      baselineByKey,
      tahap: tahapAsli,
    });

    const transaksiTahapan = ambilPersekotTahapan({
      persekotEntries,
      projectId,
      bidangKey: "pengadaan",
      stageId: tahapanId,
    });

    const kontribusiRencana = transaksiTahapan.reduce(
      (total, entry) => total + angkaAman(entry.budgetAmount),
      0,
    );

    const kontribusiRealisasi = transaksiTahapan.reduce(
      (total, entry) => total + angkaAman(entry.realizationAmount),
      0,
    );

    const adaPerubahanRencana = Object.prototype.hasOwnProperty.call(
      perubahan,
      "anggaranRencana",
    );

    const adaPerubahanRealisasi = Object.prototype.hasOwnProperty.call(
      perubahan,
      "anggaranRealisasi",
    );

    // Nilai yang diedit pengguna merupakan nilai tampilan total.
    // Kontribusi Persekot dipisahkan agar baseline manual tetap independen.
    const manualBudget = adaPerubahanRencana
      ? Math.max(0, angkaAman(perubahan.anggaranRencana) - kontribusiRencana)
      : baselineSaatIni.manualBudget;

    const manualRealization = adaPerubahanRealisasi
      ? Math.max(
          0,
          angkaAman(perubahan.anggaranRealisasi) - kontribusiRealisasi,
        )
      : baselineSaatIni.manualRealization;

    // Durasi tetap disimpan pada data tahapan Pengadaan Tanah.
    // Nilai anggaran mentah menyimpan baseline manual, bukan total PD.
    updateSelectedProjectData((prev) => ({
      ...prev,
      tahapan: prev.tahapan.map((item) => {
        if (item.id !== tahapanId) return item;

        return {
          ...item,
          ...(Object.prototype.hasOwnProperty.call(perubahan, "durasiHari")
            ? { durasiHari: perubahan.durasiHari }
            : {}),
          ...(adaPerubahanRencana ? { anggaranRencana: manualBudget } : {}),
          ...(adaPerubahanRealisasi
            ? { anggaranRealisasi: manualRealization }
            : {}),
        };
      }),
    }));

    // Simpan baseline manual ke penyimpanan Anggaran Operasional.
    if (adaPerubahanRencana || adaPerubahanRealisasi) {
      updateAnggaranOperasional((prev) => {
        const daftarBaseline = Array.isArray(prev.timelineBudgetBase)
          ? [...prev.timelineBudgetBase]
          : [];

        const index = daftarBaseline.findIndex((item) => item?.key === key);

        const baselineLama = index >= 0 ? daftarBaseline[index] : null;

        const baselineBaru = {
          ...(baselineLama || {}),
          key,
          projectId: String(projectId),
          bidangKey: "pengadaan",
          permitId: null,
          stageId: tahapanId,
          manualBudget,
          manualRealization,
          createdAt: baselineLama?.createdAt || new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        };

        if (index >= 0) {
          daftarBaseline[index] = baselineBaru;
        } else {
          daftarBaseline.push(baselineBaru);
        }

        return {
          ...prev,
          timelineBudgetBase: daftarBaseline,
        };
      });
    }
  };

  // ====================================================
  // UPDATE MINGGUAN
  // ====================================================

  const handleChangeRiwayat = (nextRiwayat, tahapId) => {
    updateSelectedProjectData((prev) => ({
      ...prev,
      riwayat: nextRiwayat,
      activeStage: Number(tahapId),
      tahapan: prev.tahapan.map((item) => {
        const nomorTahap = Number(item.id);
        const tahapAktif = Number(tahapId);

        if (nomorTahap < tahapAktif) {
          return {
            ...item,
            status: "completed",
          };
        }

        if (nomorTahap === tahapAktif) {
          return {
            ...item,
            status: "in-progress",
          };
        }

        return {
          ...item,
          status: "pending",
        };
      }),
    }));
  };

  // ====================================================
  // PENGATURAN PENGADAAN TANAH
  // ====================================================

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
            data={pengadaanData.bidang || []}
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
                  tahapan={timelineTahapan}
                  tanggalMulai={pengadaanData.pengaturan?.tanggalMulai || null}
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
