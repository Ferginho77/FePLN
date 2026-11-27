
import { useState } from "react";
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

// Data
import { dataDumyProyek } from "../data-dumy/datadumyproyek";
import { dataDumyKompensasiROW } from "../data-dumy/datadumykompensasirow";

const cloneData = (data) => JSON.parse(JSON.stringify(data));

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
  const [selectedProject, setSelectedProject] = useState(null);
  const [activeTab, setActiveTab] = useState("bidang");
  const [timelineDirty, setTimelineDirty] = useState(false);
  const [showKonfirmasi, setShowKonfirmasi] = useState(false);
  const [pendingNavigation, setPendingNavigation] = useState(null);

  // Setiap proyek memiliki penyimpanan data masing-masing.
  const [rowByProject, setRowByProject] = useState(() =>
    cloneData(dataDumyKompensasiROW),
  );

  // Data proyek ROW yang sedang aktif.
  const rowData = selectedProject
    ? rowByProject[selectedProject.ProyekId]
    : null;

  // Memperbarui data hanya pada proyek yang sedang dipilih.
  const updateSelectedProjectData = (updater) => {
    const projectId = selectedProject?.ProyekId;

    if (!projectId) return;

    setRowByProject((prev) => {
      const currentData = prev[projectId];

      if (!currentData) return prev;

      return {
        ...prev,
        [projectId]: updater(currentData),
      };
    });
  };

  // Memilih proyek.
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

  // Menangani perpindahan tab ketika Timeline memiliki perubahan draft.
  const handleTabChange = (nextTab) => {
    if (
      activeTab === "timeline" &&
      timelineDirty &&
      nextTab !== "timeline"
    ) {
      setPendingNavigation(() => () => {
        setActiveTab(nextTab);
      });

      setShowKonfirmasi(true);
      return;
    }

    setActiveTab(nextTab);
  };

  // Aksi pada modal konfirmasi.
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

  // Perubahan bidang.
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
          projects={dataDumyProyek}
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
          {/* Header workspace */}
          <header className="space-y-1">
            <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-[#0875D1]">
              BIDANG PEKERJAAN
            </p>

            <h1 className="text-xl font-bold tracking-tight text-white">
              Kompensasi ROW
            </h1>

            <p className="max-w-2xl text-xs leading-relaxed text-slate-500">
              Kelola proses kompensasi ROW, data bidang, dokumen eviden,
              timeline, dan perkembangan pekerjaan berdasarkan proyek yang
              dipilih.
            </p>
          </header>

          <ProjectOverview
            project={selectedProject}
            onChangeProject={handleChangeProject}
          />

          <ProgressOverview data={rowData} />

          <StageProgress tahapan={rowData.tahapan || []} />

          {/* Tab navigasi */}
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
                  tahapan={rowData.tahapan || []}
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
