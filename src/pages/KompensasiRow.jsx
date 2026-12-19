import { useEffect, useMemo, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import KonfirmasiPerubahan from "../components/notifikasi/KonfirmasiPerubahan";

// Navigasi Kompensasi ROW
import ProjectSelector from "../components/kompensasi-row/navigasi/ProjectSelector";
import ProjectOverview from "../components/kompensasi-row/navigasi/ProjectOverview";
import ProgressOverview from "../components/kompensasi-row/navigasi/ProgressOverview";
import StageProgress from "../components/kompensasi-row/navigasi/StageProgress";
import KompensasiRowTabs from "../components/kompensasi-row/navigasi/KompensasiRowTabs";

// Komponen Pekerjaan
import DataBidang from "../components/kompensasi-row/DataBidang";
import Eviden from "../components/kompensasi-row/Eviden";
import Timeline from "../components/kompensasi-row/Timeline";
import UpdateMingguan from "../components/kompensasi-row/UpdateMingguan";
import EditKompensasiROW from "../components/kompensasi-row/EditKompensasiROW";

// Context data proyek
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
  bidang: {
    title: "Data Bidang ROW",
    description:
      "Kelola data bidang kompensasi ROW berdasarkan span, nomor bidang, nama pemilik, luas, lokasi, dan status kompensasi.",
  },
  eviden: {
    title: "Dokumen dan Eviden",
    description:
      "Kelola dokumen pendukung berdasarkan 21 tahapan proses Kompensasi ROW.",
  },
  timeline: {
    title: "Timeline Kompensasi ROW",
    description:
      "Pantau jadwal, durasi, anggaran rencana, dan realisasi setiap tahapan pekerjaan.",
  },
  update: {
    title: "Update Mingguan",
    description:
      "Catat perkembangan pekerjaan dan lihat riwayat update mingguan proyek.",
  },
  edit: {
    title: "Pengaturan Kompensasi ROW",
    description: "Pengaturan target dan informasi penanggung jawab proyek.",
  },
};

export default function KompensasiRow() {
  const location = useLocation();
  const navigate = useNavigate();

  const [timelineDirty, setTimelineDirty] = useState(false);
  const [showKonfirmasi, setShowKonfirmasi] = useState(false);
  const [pendingNavigation, setPendingNavigation] = useState(null);

  const {
    projects,
    rowByProject,
    updateRowProject,
    anggaranOperasional,
    updateAnggaranOperasional,
    getStatusArsipProject,
    getStatusArsipBidang,
  } = useProjectData();

  const incomingNavigation = location.state;
  const incomingProjectId =
    (incomingNavigation?.fromArchive || incomingNavigation?.fromProject) &&
    incomingNavigation.fieldKey === "row"
      ? incomingNavigation.projectId
      : null;

  // Navigasi baru dari Arsip/Daftar Proyek mengalahkan pilihan sesi sebelumnya.
  const [selectedProject, setSelectedProject] = useState(() => {
    const savedProjectId = readSessionValue(
      "garis:kompensasirow:selectedProjectId",
      null,
    );
    const targetProjectId = incomingProjectId ?? savedProjectId;
    if (!targetProjectId) return null;

    const project = projects.find(
      (item) => String(item.ProyekId) === String(targetProjectId),
    );
    return project && rowByProject[project.ProyekId] ? project : null;
  });

  const [activeTab, setActiveTab] = useState(() =>
    incomingProjectId
      ? "bidang"
      : readSessionValue(
          "garis:kompensasirow:activeTab",
          "bidang",
          ["bidang", "eviden", "timeline", "update", "edit"],
        ),
  );

  useEffect(() => {
    try {
      if (selectedProject?.ProyekId != null) {
        window.sessionStorage.setItem(
          "garis:kompensasirow:selectedProjectId",
          JSON.stringify(String(selectedProject.ProyekId)),
        );
      } else {
        window.sessionStorage.removeItem(
          "garis:kompensasirow:selectedProjectId",
        );
      }

      window.sessionStorage.setItem(
        "garis:kompensasirow:activeTab",
        JSON.stringify(activeTab),
      );
    } catch {
      // Abaikan jika sessionStorage tidak tersedia.
    }
  }, [selectedProject, activeTab]);

  // Filter proyek aktif Kompensasi ROW.
  const activeProjects = projects.filter((project) => {
    const projectId = project.ProyekId;

    return (
      getStatusArsipProject(projectId) !== "arsip" &&
      getStatusArsipBidang(projectId, "row") !== "arsip"
    );
  });

  // Data proyek ROW yang sedang aktif.
  const rowData = selectedProject
    ? rowByProject[selectedProject.ProyekId]
    : null;

  const projectId = selectedProject?.ProyekId
    ? String(selectedProject.ProyekId)
    : "";

  const baselineTimeline = anggaranOperasional?.timelineBudgetBase || [];

  const persekotEntries = anggaranOperasional?.persekotEntries || [];

  // Inisialisasi baseline anggaran manual ROW satu kali per tahapan.
  // Nilai awal diambil dari anggaran tahapan sebelum kontribusi PD ditambahkan.
  useEffect(() => {
    if (!projectId || !rowData?.tahapan?.length) return;

    updateAnggaranOperasional((prev) => {
      const baselineBaru = inisialisasiBaselineTimeline({
        projectId,
        bidangKey: "row",
        tahapan: rowData.tahapan,
        baselineByKey: prev.timelineBudgetBase || [],
      });

      if (baselineBaru === prev.timelineBudgetBase) {
        return prev;
      }

      return {
        ...prev,
        timelineBudgetBase: baselineBaru,
      };
    });
  }, [projectId, rowData?.tahapan, updateAnggaranOperasional]);

  // Menggabungkan anggaran manual dengan kontribusi PD.
  const timelineTahapan = useMemo(() => {
    if (!projectId || !rowData?.tahapan) return [];

    return hitungAnggaranTahapan({
      projectId,
      bidangKey: "row",
      tahapan: rowData.tahapan,
      baselineByKey: baselineTimeline,
      persekotEntries,
    });
  }, [projectId, rowData?.tahapan, baselineTimeline, persekotEntries]);

  // Memperbarui data hanya pada proyek yang sedang dipilih.
  const updateSelectedProjectData = (updater) => {
    if (!projectId) return;

    updateRowProject(projectId, updater);
  };

  // Memilih proyek dari daftar proyek aktif.
  const handleSelectProject = (project) => {
    const projectData = rowByProject[project.ProyekId];

    if (!projectData) {
      console.error(
        `Data Kompensasi ROW untuk proyek ${project.ProyekId} belum tersedia.`,
      );
      return;
    }

    setSelectedProject(project);
    setActiveTab("bidang");
    setTimelineDirty(false);
  };

  // Navigasi dari halaman Arsip.
  useEffect(() => {
    const navigation = location.state;

    if (
      (!navigation?.fromArchive && !navigation?.fromProject) ||
      navigation.fieldKey !== "row" ||
      !navigation.projectId
    ) {
      return;
    }

    const project = projects.find(
      (item) => String(item.ProyekId) === String(navigation.projectId),
    );

    if (!project) {
      console.error(
        `Proyek ROW dengan ID ${navigation.projectId} tidak ditemukan.`,
      );
      return;
    }

    const projectData = rowByProject[project.ProyekId];

    if (!projectData) {
      console.error(
        `Data Kompensasi ROW untuk proyek ${project.ProyekId} belum tersedia.`,
      );
      return;
    }

    // Proyek dari Arsip tetap dapat dibuka meskipun sudah diarsipkan.
    setSelectedProject(project);
    setActiveTab("bidang");
    setTimelineDirty(false);
    setPendingNavigation(null);
    setShowKonfirmasi(false);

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
    rowByProject,
  ]);

  // Kembali ke daftar proyek.
  const handleChangeProject = () => {
    if (activeTab === "timeline" && timelineDirty) {
      setPendingNavigation(() => () => {
        setSelectedProject(null);
        setActiveTab("bidang");
      });

      setShowKonfirmasi(true);
      return;
    }

    setSelectedProject(null);
    setActiveTab("bidang");
  };

  // Menangani perpindahan tab ketika Timeline memiliki draft.
  const handleTabChange = (nextTab) => {
    if (activeTab === "timeline" && timelineDirty && nextTab !== "timeline") {
      setPendingNavigation(() => () => {
        setActiveTab(nextTab);
      });

      setShowKonfirmasi(true);
      return;
    }

    setActiveTab(nextTab);
  };

  // Aksi modal konfirmasi.
  const handleCancelNavigation = () => {
    setShowKonfirmasi(false);
    setPendingNavigation(null);
  };

  const handleConfirmNavigation = () => {
    pendingNavigation?.();

    setShowKonfirmasi(false);
    setPendingNavigation(null);
    setTimelineDirty(false);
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

  const handleChangeTimeline = (tahapanId, perubahan) => {
    if (!projectId) return;

    const perubahanAnggaran =
      Object.prototype.hasOwnProperty.call(perubahan, "anggaranRencana") ||
      Object.prototype.hasOwnProperty.call(perubahan, "anggaranRealisasi");

    let nilaiManual = {};

    if (perubahanAnggaran) {
      const tahapSaatIni = rowData?.tahapan?.find(
        (item) => String(item.id) === String(tahapanId),
      );

      const transaksiPD = ambilPersekotTahapan({
        persekotEntries,
        projectId,
        bidangKey: "row",
        stageId: tahapanId,
      });

      const totalPD = transaksiPD.reduce(
        (total, entry) => ({
          budget: total.budget + angkaAman(entry.budgetAmount),
          realization: total.realization + angkaAman(entry.realizationAmount),
        }),
        { budget: 0, realization: 0 },
      );

      const baselineSaatIni = ambilBaselineTimeline({
        projectId,
        bidangKey: "row",
        stageId: tahapanId,
        baselineByKey: baselineTimeline,
        tahap: tahapSaatIni,
      });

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

    updateSelectedProjectData((prev) => ({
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

    // Baseline manual disimpan terpisah dari data ROW.
    if (perubahanAnggaran) {
      updateAnggaranOperasional((prev) => {
        const key = buatKeyTimeline({
          projectId,
          bidangKey: "row",
          stageId: tahapanId,
        });

        const baselineLama = prev.timelineBudgetBase || [];
        const index = baselineLama.findIndex((item) => item?.key === key);

        const dataBaseline = {
          key,
          projectId: String(projectId),
          bidangKey: "row",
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

  // Perubahan riwayat sekaligus status tahapan.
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

  // Perubahan pengaturan proyek.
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
          projects={activeProjects}
          loading={false}
          error=""
          onSelect={handleSelectProject}
          title="Kompensasi ROW"
          description="Kelola proses kompensasi ROW, data bidang, dokumen eviden, timeline, dan perkembangan pekerjaan berdasarkan proyek yang dipilih."
        />
      )}

      {/* Workspace */}
      {selectedProject && rowData && (
        <section className="space-y-5">
          <ProjectOverview
            project={selectedProject}
            data={rowData.bidang || []}
            onChangeProject={handleChangeProject}
          />

          <ProgressOverview data={rowData} />

          <StageProgress tahapan={rowData.tahapan || []} />

          <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
            <KompensasiRowTabs
              activeTab={activeTab}
              onChangeTab={handleTabChange}
              counts={{
                bidang: rowData.bidang?.length || 0,
                eviden: (rowData.tahapan || []).reduce(
                  (total, tahap) => total + (tahap.eviden?.length || 0),
                  0,
                ),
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

              {/* Bidang */}
              {activeTab === "bidang" && (
                <DataBidang
                  data={rowData.bidang || []}
                  onChange={handleChangeBidang}
                />
              )}

              {/* Eviden */}
              {activeTab === "eviden" && (
                <Eviden
                  tahapan={rowData.tahapan || []}
                  onChange={handleChangeEviden}
                />
              )}

              {/* Timeline */}
              {activeTab === "timeline" && (
                <Timeline
                  tahapan={timelineTahapan}
                  tanggalMulai={rowData.pengaturan?.tanggalMulai || null}
                  onChange={handleChangeTimeline}
                  onChangeTanggalMulai={handleChangeTanggalMulai}
                  onDirtyChange={setTimelineDirty}
                />
              )}

              {/* Update Mingguan */}
              {activeTab === "update" && (
                <UpdateMingguan
                  bidang={rowData.bidang || []}
                  tahapan={rowData.tahapan || []}
                  riwayat={rowData.riwayat || []}
                  onChangeRiwayat={handleChangeRiwayat}
                />
              )}

              {/* Edit */}
              {activeTab === "edit" && (
                <EditKompensasiROW
                  pengaturan={rowData.pengaturan || {}}
                  onChange={handleChangePengaturan}
                />
              )}
            </div>
          </div>
        </section>
      )}

      <KonfirmasiPerubahan
        isOpen={showKonfirmasi}
        title="Perubahan belum disimpan"
        description="Anda memiliki perubahan Timeline yang belum disimpan. Jika tetap keluar, seluruh perubahan tersebut akan hilang."
        cancelLabel="Kembali"
        confirmLabel="Tetap keluar"
        onCancel={handleCancelNavigation}
        onConfirm={handleConfirmNavigation}
      />
    </main>
  );
}
