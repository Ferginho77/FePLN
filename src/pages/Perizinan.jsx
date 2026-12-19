import { useEffect, useMemo, useState } from "react";
import { createPortal } from "react-dom";
import { useLocation, useNavigate } from "react-router-dom";
import {
  FileCheck2,
  CheckCircle2,
  FolderOpen,
  CircleDot,
} from "lucide-react";

import ProjectSelector from "../components/perizinan/navigasi/ProjectSelector";
import PerizinanTabs from "../components/perizinan/navigasi/PerizinanTabs";
import ProjectOverview from "../components/perizinan/navigasi/ProjectOverview";

import EvidenPerizinan from "../components/perizinan/EvidenPerizinan";
import UpdateMingguan from "../components/perizinan/UpdateMingguan";
import Timeline from "../components/perizinan/Timeline";
import EditPerizinan from "../components/perizinan/EditPerizinan";

import { useProjectData } from "../context/ProjectDataContext";

import {
  hitungProgresKeseluruhan,
  hitungIzinSelesai,
} from "../components/perizinan/PerizinanUtils";

import { hitungProgresIzin } from "../data-dumy/datadumyperizinan";

import {
  TIMELINE_BIDANG_KEY,
  buatKeyTimeline,
  inisialisasiBaselineTimeline,
  ambilPersekotTahapan,
  hitungAnggaranTahapan,
  angkaAman,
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
  eviden: {
    title: "Dokumen dan Eviden Perizinan",
    description:
      "Kelola dokumen pendukung berdasarkan tahapan jenis izin yang dipilih.",
  },
  update: {
    title: "Update Mingguan Perizinan",
    description:
      "Catat perkembangan pekerjaan dan pantau riwayat pembaruan perizinan.",
  },
  timeline: {
    title: "Timeline Perizinan",
    description:
      "Pantau jadwal, durasi, anggaran rencana, dan realisasi setiap tahapan.",
  },
  edit: {
    title: "Pengaturan Perizinan",
    description:
      "Atur jenis izin yang diperlukan dan penanggung jawab pekerjaan.",
  },
};

const DATA_PERIZINAN_KOSONG = {
  daftarIzin: [],
  riwayatUpdate: [],
};

const PILIHAN_SEMUA = "semua";

export default function Perizinan() {
  const location = useLocation();
  const navigate = useNavigate();

  // Penanda perubahan Timeline yang belum disimpan.
  const [timelineDirty, setTimelineDirty] = useState(false);
  const [showLeaveConfirm, setShowLeaveConfirm] = useState(false);
  const [pendingNavigation, setPendingNavigation] = useState(null);

  const {
    projects,
    perizinanByProject,
    updatePerizinanProject,
    anggaranOperasional,
    updateAnggaranOperasional,
    getStatusArsipProject,
    getStatusArsipBidang,
  } = useProjectData();

  const incomingNavigation = location.state;
  const incomingProjectId =
    (incomingNavigation?.fromArchive || incomingNavigation?.fromProject) &&
    incomingNavigation.fieldKey === "perizinan"
      ? incomingNavigation.projectId
      : null;

  const [selectedIzinId, setSelectedIzinId] = useState(() =>
    incomingProjectId
      ? PILIHAN_SEMUA
      : readSessionValue("garis:perizinan:selectedIzinId", PILIHAN_SEMUA),
  );

  // Navigasi baru dari Arsip/Daftar Proyek mengalahkan pilihan sesi sebelumnya.
  const [selectedProject, setSelectedProject] = useState(() => {
    const savedProjectId = readSessionValue(
      "garis:perizinan:selectedProjectId",
      null,
    );
    const targetProjectId = incomingProjectId ?? savedProjectId;
    if (!targetProjectId) return null;

    const project = projects.find(
      (item) => String(item.ProyekId) === String(targetProjectId),
    );
    return project && perizinanByProject[project.ProyekId] ? project : null;
  });

  const [activeTab, setActiveTab] = useState(() =>
    incomingProjectId
      ? "eviden"
      : readSessionValue(
          "garis:perizinan:activeTab",
          "eviden",
          ["eviden", "update", "timeline", "edit"],
        ),
  );

  useEffect(() => {
    try {
      if (selectedProject?.ProyekId != null) {
        window.sessionStorage.setItem(
          "garis:perizinan:selectedProjectId",
          JSON.stringify(String(selectedProject.ProyekId)),
        );
      } else {
        window.sessionStorage.removeItem(
          "garis:perizinan:selectedProjectId",
        );
      }

      window.sessionStorage.setItem(
        "garis:perizinan:activeTab",
        JSON.stringify(activeTab),
      );
    } catch {
      // Abaikan jika sessionStorage tidak tersedia.
    }
  }, [selectedProject, activeTab]);

  // Hanya menampilkan proyek yang belum diarsipkan
  // dan bidang Perizinannya masih aktif.
  const activeProjects = projects.filter((project) => {
    const projectId = project.ProyekId;

    return (
      getStatusArsipProject(projectId) !== "arsip" &&
      getStatusArsipBidang(projectId, "perizinan") !== "arsip"
    );
  });

  const projectId = selectedProject?.ProyekId;

  const projectData = projectId
    ? perizinanByProject[projectId] || DATA_PERIZINAN_KOSONG
    : DATA_PERIZINAN_KOSONG;

  const daftarIzin = projectData.daftarIzin || [];
  const riwayatUpdate = projectData.riwayatUpdate || [];

  const izinAktif = useMemo(
    () => daftarIzin.filter((izin) => izin.status === "Aktif"),
    [daftarIzin],
  );

  // Pulihkan izin yang terakhir dipilih, tetapi gunakan Semua Izin
  // jika izin tersebut sudah tidak aktif atau tidak lagi tersedia.
  useEffect(() => {
    if (selectedIzinId === PILIHAN_SEMUA) return;

    const izinMasihAktif = izinAktif.some(
      (izin) => String(izin.id) === String(selectedIzinId),
    );

    if (!izinMasihAktif) {
      setSelectedIzinId(PILIHAN_SEMUA);
    }
  }, [izinAktif, selectedIzinId]);

  useEffect(() => {
    try {
      window.sessionStorage.setItem(
        "garis:perizinan:selectedIzinId",
        JSON.stringify(selectedIzinId),
      );
    } catch {
      // Abaikan jika sessionStorage tidak tersedia.
    }
  }, [selectedIzinId]);

  const izinTerpilih =
    izinAktif.find((izin) => izin.id === selectedIzinId) || null;

  const modeSemuaIzin = selectedIzinId === PILIHAN_SEMUA || !izinTerpilih;

  const progresKeseluruhan = hitungProgresKeseluruhan(izinAktif);
  const jumlahIzinSelesai = hitungIzinSelesai(izinAktif);

  const progresDitampilkan = modeSemuaIzin
    ? progresKeseluruhan
    : hitungProgresIzin(izinTerpilih);

  const currentTab = TAB_INFORMATION[activeTab];

  const totalEviden = izinAktif.reduce(
    (total, izin) =>
      total +
      (izin.tahapan || []).reduce(
        (jumlah, tahap) => jumlah + (tahap.eviden?.length || 0),
        0,
      ),
    0,
  );

  // ====================================================
  // DATA ANGGARAN OPERASIONAL
  // ====================================================

  const timelineBudgetBase = anggaranOperasional?.timelineBudgetBase || [];

  const persekotEntries = anggaranOperasional?.persekotEntries || [];

  // ====================================================
  // INISIALISASI BASELINE TIMELINE PERIZINAN
  // ====================================================

  useEffect(() => {
    if (!projectId || !daftarIzin.length) return;

    updateAnggaranOperasional((current) => {
      let baselineBerikutnya = current.timelineBudgetBase || [];

      let adaPerubahan = false;

      daftarIzin.forEach((izin) => {
        const baselineSebelum = baselineBerikutnya;

        const baselineSesudah = inisialisasiBaselineTimeline({
          projectId,
          bidangKey: TIMELINE_BIDANG_KEY.PERIZINAN,
          permitId: izin.id,
          tahapan: izin.tahapan || [],
          baselineByKey: baselineBerikutnya,
        });

        if (baselineSesudah !== baselineSebelum) {
          baselineBerikutnya = baselineSesudah;
          adaPerubahan = true;
        }
      });

      if (!adaPerubahan) return current;

      return {
        ...current,
        timelineBudgetBase: baselineBerikutnya,
      };
    });
  }, [projectId, daftarIzin, updateAnggaranOperasional]);

  // ====================================================
  // DATA TIMELINE YANG SUDAH DIGABUNG DENGAN PERSEKOT
  // ====================================================

  const izinTerpilihTimeline = useMemo(() => {
    if (!izinTerpilih || !projectId) return null;

    // Data lama yang belum mempunyai properti digunakan
    // tetap dianggap digunakan secara default.
    const izinDigunakan = izinTerpilih.digunakan !== false;

    const tahapanDenganAnggaran = hitungAnggaranTahapan({
      projectId,
      bidangKey: TIMELINE_BIDANG_KEY.PERIZINAN,
      permitId: izinTerpilih.id,
      tahapan: izinTerpilih.tahapan || [],
      baselineByKey: timelineBudgetBase,
      persekotEntries,
      izinDigunakan,
    });

    return {
      ...izinTerpilih,
      digunakan: izinDigunakan,
      tahapan: tahapanDenganAnggaran,
    };
  }, [izinTerpilih, projectId, timelineBudgetBase, persekotEntries]);

  // ====================================================
  // HELPER UPDATE DATA PROYEK
  // ====================================================

  const updateSelectedProjectData = (updater) => {
    if (!projectId) return;

    updatePerizinanProject(projectId, (currentData) => {
      return updater(currentData);
    });
  };

  // ====================================================
  // NAVIGASI
  // ====================================================

  const jalankanNavigasi = (navigation) => {
    if (!navigation) return;

    if (navigation.type === "tab") {
      setActiveTab(navigation.value);
    }

    if (navigation.type === "izin") {
      setSelectedIzinId(navigation.value);
    }

    if (navigation.type === "project") {
      setSelectedProject(null);
      setActiveTab("eviden");
      setSelectedIzinId(PILIHAN_SEMUA);
    }

    setTimelineDirty(false);
    setPendingNavigation(null);
    setShowLeaveConfirm(false);
  };

  const mintaNavigasi = (navigation) => {
    if (!timelineDirty) {
      jalankanNavigasi(navigation);
      return;
    }

    setPendingNavigation(navigation);
    setShowLeaveConfirm(true);
  };

  const handleChangeTab = (nextTab) => {
    if (nextTab === activeTab) return;

    mintaNavigasi({
      type: "tab",
      value: nextTab,
    });
  };

  const handleSelectProject = (project) => {
    setSelectedProject(project);
    setActiveTab("eviden");
    setSelectedIzinId(PILIHAN_SEMUA);
    setTimelineDirty(false);
  };

  const handleChangeProject = () => {
    mintaNavigasi({ type: "project" });
  };

  // ====================================================
  // NAVIGASI DARI HALAMAN ARSIP
  // ====================================================

  useEffect(() => {
    const navigation = location.state;

    if (
      (!navigation?.fromArchive && !navigation?.fromProject) ||
      navigation.fieldKey !== "perizinan" ||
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

    setSelectedProject(project);
    setActiveTab("eviden");
    setSelectedIzinId(PILIHAN_SEMUA);
    setTimelineDirty(false);
    setPendingNavigation(null);
    setShowLeaveConfirm(false);

    // Hapus state agar navigasi tidak diproses berulang.
    navigate(location.pathname, {
      replace: true,
      state: null,
    });
  }, [location.state, location.pathname, navigate, projects]);

  // ====================================================
  // UPDATE IZIN UMUM
  // ====================================================

  const handleChangeIzin = (nextIzin) => {
    updateSelectedProjectData((prev) => ({
      ...prev,
      daftarIzin: prev.daftarIzin.map((izin) =>
        izin.id === nextIzin.id ? nextIzin : izin,
      ),
    }));
  };

  // ====================================================
  // UPDATE TIMELINE DAN BASELINE ANGGARAN
  // ====================================================

  const handleChangeTimelineIzin = (nextIzin) => {
    if (!projectId || !nextIzin) return;

    const izinDigunakan = nextIzin.digunakan !== false;

    const tahapanTanpaMetadata = (nextIzin.tahapan || []).map((tahap) => {
      const { kontribusiPersekot, ...tahapBersih } = tahap;

      return tahapBersih;
    });

    // Perbarui baseline manual untuk setiap tahapan.
    updateAnggaranOperasional((current) => {
      let baselineBerikutnya = [...(current.timelineBudgetBase || [])];

      tahapanTanpaMetadata.forEach((tahap) => {
        const key = buatKeyTimeline({
          projectId,
          bidangKey: TIMELINE_BIDANG_KEY.PERIZINAN,
          permitId: nextIzin.id,
          stageId: tahap.id,
        });

        const kontribusi = izinDigunakan
          ? ambilPersekotTahapan({
              persekotEntries: current.persekotEntries || [],
              projectId,
              bidangKey: TIMELINE_BIDANG_KEY.PERIZINAN,
              permitId: nextIzin.id,
              stageId: tahap.id,
              izinDigunakan,
            })
          : [];

        const totalKontribusiRencana = kontribusi.reduce(
          (total, entry) => total + angkaAman(entry.budgetAmount),
          0,
        );

        const totalKontribusiRealisasi = kontribusi.reduce(
          (total, entry) => total + angkaAman(entry.realizationAmount),
          0,
        );

        const manualBudget = Math.max(
          0,
          angkaAman(tahap.anggaranRencana) - totalKontribusiRencana,
        );

        const manualRealization = Math.max(
          0,
          angkaAman(tahap.anggaranRealisasi) - totalKontribusiRealisasi,
        );

        const indexBaseline = baselineBerikutnya.findIndex(
          (item) => item?.key === key,
        );

        const baselineBaru = {
          key,
          projectId: String(projectId),
          bidangKey: "perizinan",
          permitId: String(nextIzin.id),
          stageId: tahap.id,
          manualBudget,
          manualRealization,
          createdAt:
            indexBaseline >= 0
              ? baselineBerikutnya[indexBaseline].createdAt
              : new Date().toISOString(),
        };

        if (indexBaseline >= 0) {
          baselineBerikutnya[indexBaseline] = baselineBaru;
        } else {
          baselineBerikutnya.push(baselineBaru);
        }
      });

      return {
        ...current,
        timelineBudgetBase: baselineBerikutnya,
      };
    });

    // Simpan perubahan Timeline ke data izin.
    // Metadata kontribusi Persekot tidak disimpan sebagai
    // data mentah karena dihitung kembali oleh adapter.
    updateSelectedProjectData((prev) => ({
      ...prev,
      daftarIzin: prev.daftarIzin.map((izin) =>
        izin.id === nextIzin.id
          ? {
              ...nextIzin,
              tahapan: tahapanTanpaMetadata,
            }
          : izin,
      ),
    }));
  };

  const handleChangeDaftarIzin = (nextDaftarIzin) => {
    updateSelectedProjectData((prev) => ({
      ...prev,
      daftarIzin: nextDaftarIzin,
    }));

    setSelectedIzinId((currentId) => {
      if (currentId === PILIHAN_SEMUA) return currentId;

      const masihAktif = nextDaftarIzin.some(
        (izin) => izin.id === currentId && izin.status === "Aktif",
      );

      if (masihAktif) return currentId;

      return PILIHAN_SEMUA;
    });
  };

  const handleChangeRiwayat = (nextRiwayat) => {
    updateSelectedProjectData((prev) => ({
      ...prev,
      riwayatUpdate: nextRiwayat,
    }));
  };

  const pilihIzin = (id) => {
    if (id === selectedIzinId) return;

    mintaNavigasi({
      type: "izin",
      value: id,
    });
  };

  const handleCancelLeave = () => {
    setShowLeaveConfirm(false);
    setPendingNavigation(null);
  };

  const handleConfirmLeave = () => {
    jalankanNavigasi(pendingNavigation);
  };

  return (
    <main className="mx-auto w-full max-w-[1440px] space-y-5 pb-8">
      <style>{`
        @keyframes perizinanTabEnter {
          from {
            opacity: 0;
            transform: translateY(6px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        @keyframes perizinanDialogIn {
          from {
            opacity: 0;
            transform: translateY(8px) scale(0.985);
          }
          to {
            opacity: 1;
            transform: translateY(0) scale(1);
          }
        }

        @media (prefers-reduced-motion: reduce) {
          .perizinan-tab-enter,
          .perizinan-dialog-panel {
            animation: none !important;
          }
        }
      `}</style>

      {!selectedProject && (
        <ProjectSelector
          projects={activeProjects}
          loading={false}
          error=""
          onSelect={handleSelectProject}
        />
      )}

      {selectedProject && (
        <section className="space-y-5">
          <ProjectOverview
            project={selectedProject}
            onChangeProject={handleChangeProject}
          />

          {/* CARD PROGRES DAN PILIHAN IZIN GLOBAL */}
          <section className="overflow-hidden rounded-xl border border-slate-200 bg-white">
            <div className="p-4 sm:p-5">
              <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
                <div className="flex items-start gap-3">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-[#0875D1]">
                    <FileCheck2 size={20} />
                  </div>

                  <div>
                    <p className="text-[10px] font-bold uppercase tracking-[0.12em] text-[#0875D1]">
                      Monitoring Perizinan
                    </p>

                    <h2 className="mt-1 text-sm font-bold text-slate-800 sm:text-base">
                      {modeSemuaIzin
                        ? "Progres Keseluruhan"
                        : `Progres ${izinTerpilih.jenisIzin}`}
                    </h2>

                    <p className="mt-1 text-xs text-slate-500">
                      {modeSemuaIzin
                        ? "Rata-rata progres dari seluruh jenis izin aktif."
                        : "Progres berdasarkan tahapan izin yang dipilih."}
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-4 sm:gap-7">
                  <div>
                    <p className="text-[10px] text-slate-400">Izin Aktif</p>
                    <p className="mt-1 text-lg font-bold tabular-nums text-slate-800">
                      {modeSemuaIzin ? izinAktif.length : 1}
                    </p>
                  </div>

                  <div>
                    <p className="text-[10px] text-slate-400">Izin Selesai</p>
                    <p className="mt-1 flex items-center gap-1.5 text-lg font-bold tabular-nums text-emerald-600">
                      <CheckCircle2 size={15} />
                      {modeSemuaIzin
                        ? jumlahIzinSelesai
                        : progresDitampilkan === 100
                          ? 1
                          : 0}
                    </p>
                  </div>

                  <div>
                    <p className="text-[10px] text-slate-400">Progres</p>
                    <p className="mt-1 text-lg font-bold tabular-nums text-[#0875D1]">
                      {progresDitampilkan}%
                    </p>
                  </div>
                </div>
              </div>

              {/* PROGRESS BAR */}
              <div className="mt-4 h-2 overflow-hidden rounded-full bg-slate-100">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-[#0875D1] to-[#20A4E8] transition-[width] duration-700 ease-out"
                  style={{ width: `${progresDitampilkan}%` }}
                />
              </div>

              {/* PILIHAN IZIN GLOBAL */}
              <div className="mt-5 border-t border-slate-100 pt-4">
                <div className="mb-2 flex items-center justify-between gap-2">
                  <p className="text-xs font-semibold text-slate-700">
                    Pilih Jenis Izin
                  </p>

                  <span className="text-[10px] text-slate-400">
                    Pilihan berlaku untuk seluruh menu
                  </span>
                </div>

                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => pilihIzin(PILIHAN_SEMUA)}
                    className={`rounded-lg border px-3 py-2 text-xs font-semibold transition-all duration-200 ${
                      modeSemuaIzin
                        ? "border-[#0875D1] bg-[#0875D1] text-white shadow-sm"
                        : "border-slate-200 bg-white text-slate-600 hover:border-blue-300 hover:bg-blue-50"
                    }`}
                  >
                    Semua Izin
                  </button>

                  {izinAktif.map((izin) => {
                    const aktif = selectedIzinId === izin.id;
                    const progres = hitungProgresIzin(izin);

                    return (
                      <button
                        key={izin.id}
                        type="button"
                        onClick={() => pilihIzin(izin.id)}
                        className={`inline-flex items-center gap-2 rounded-lg border px-3 py-2 text-xs font-semibold transition-all duration-200 ${
                          aktif
                            ? "border-[#0875D1] bg-[#0875D1] text-white shadow-sm"
                            : "border-slate-200 bg-white text-slate-600 hover:border-blue-300 hover:bg-blue-50"
                        }`}
                      >
                        {progres === 100 ? (
                          <CheckCircle2 size={13} />
                        ) : (
                          <CircleDot size={13} />
                        )}

                        {izin.jenisIzin}

                        <span
                          className={`text-[10px] ${
                            aktif ? "text-blue-100" : "text-slate-400"
                          }`}
                        >
                          {progres}%
                        </span>
                      </button>
                    );
                  })}
                </div>

                {!izinAktif.length && (
                  <p className="mt-2 text-xs text-slate-400">
                    Belum ada izin aktif. Tambahkan jenis izin melalui menu
                    Edit.
                  </p>
                )}
              </div>
            </div>
          </section>

          {/* NAVIGASI */}
          <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
            <PerizinanTabs
              activeTab={activeTab}
              onChangeTab={handleChangeTab}
              counts={{
                eviden: totalEviden,
                update: riwayatUpdate.length,
              }}
            />

            <div className="min-h-[280px] p-4 sm:p-5">
              <div
                key={activeTab}
                className="perizinan-tab-enter"
                style={{
                  animation:
                    "perizinanTabEnter 280ms cubic-bezier(0.16, 1, 0.3, 1) both",
                }}
              >
                <div className="mb-5">
                  <h2 className="text-base font-semibold text-slate-800">
                    {currentTab.title}
                  </h2>

                  <p className="mt-1 text-xs leading-relaxed text-slate-500">
                    {currentTab.description}
                  </p>
                </div>

                {activeTab === "eviden" &&
                  (izinTerpilih ? (
                    <EvidenPerizinan
                      izin={izinTerpilih}
                      onChangeIzin={handleChangeIzin}
                    />
                  ) : (
                    <PilihSatuIzin />
                  ))}

                {activeTab === "update" &&
                  (izinTerpilih ? (
                    <UpdateMingguan
                      izin={izinTerpilih}
                      riwayat={riwayatUpdate}
                      onChangeRiwayat={handleChangeRiwayat}
                      onChangeIzin={handleChangeIzin}
                    />
                  ) : (
                    <PilihSatuIzin />
                  ))}

                {activeTab === "timeline" &&
                  (izinTerpilihTimeline ? (
                    <Timeline
                      key={izinTerpilihTimeline.id}
                      izin={izinTerpilihTimeline}
                      onChangeIzin={handleChangeTimelineIzin}
                      onDirtyChange={setTimelineDirty}
                    />
                  ) : (
                    <PilihSatuIzin />
                  ))}

                {activeTab === "edit" && (
                  <EditPerizinan
                    daftarIzin={daftarIzin}
                    onChange={handleChangeDaftarIzin}
                  />
                )}
              </div>
            </div>
          </div>
        </section>
      )}

      {/* KONFIRMASI KELUAR DARI TIMELINE YANG BELUM DISIMPAN */}
      {showLeaveConfirm &&
        createPortal(
          <div
            className="fixed inset-0 z-[11000] flex items-center justify-center bg-slate-950/35 p-4 backdrop-blur-[8px]"
            style={{
              position: "fixed",
              inset: 0,
              width: "100vw",
              height: "100dvh",
              backdropFilter: "blur(8px)",
              WebkitBackdropFilter: "blur(8px)",
            }}
            onMouseDown={(event) => {
              if (event.target === event.currentTarget) {
                handleCancelLeave();
              }
            }}
          >
            <div
              role="alertdialog"
              aria-modal="true"
              aria-labelledby="konfirmasi-keluar-timeline-title"
              aria-describedby="konfirmasi-keluar-timeline-description"
              className="perizinan-dialog-panel w-full max-w-md rounded-2xl bg-white p-5 shadow-xl"
              style={{
                animation:
                  "perizinanDialogIn 180ms cubic-bezier(0.22, 1, 0.36, 1) both",
              }}
            >
              <div className="flex items-start gap-3">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-amber-50 text-amber-600">
                  <FolderOpen size={20} />
                </div>

                <div className="min-w-0 flex-1">
                  <h3
                    id="konfirmasi-keluar-timeline-title"
                    className="text-sm font-semibold text-slate-800"
                  >
                    Perubahan Timeline belum disimpan
                  </h3>

                  <p
                    id="konfirmasi-keluar-timeline-description"
                    className="mt-1 text-xs leading-relaxed text-slate-500"
                  >
                    Anda memiliki perubahan Timeline yang belum disimpan. Jika
                    meninggalkan halaman ini, seluruh perubahan tersebut akan
                    dibatalkan.
                  </p>
                </div>
              </div>

              <div className="mt-5 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
                <button
                  type="button"
                  onClick={handleCancelLeave}
                  className="rounded-lg border border-slate-200 px-4 py-2.5 text-xs font-semibold text-slate-600 transition hover:bg-slate-50"
                >
                  Kembali ke Timeline
                </button>

                <button
                  type="button"
                  onClick={handleConfirmLeave}
                  className="rounded-lg bg-[#0875D1] px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-blue-700"
                >
                  Tetap keluar
                </button>
              </div>
            </div>
          </div>,
          document.body,
        )}
    </main>
  );
}

function PilihSatuIzin() {
  return (
    <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-slate-300 bg-slate-50/70 px-5 py-12 text-center">
      <FolderOpen size={30} className="mb-3 text-slate-300" />

      <p className="text-sm font-semibold text-slate-700">
        Pilih satu jenis izin
      </p>

      <p className="mt-1 max-w-sm text-xs leading-relaxed text-slate-500">
        Pilih jenis izin pada card Monitoring Perizinan di atas untuk mengelola
        eviden, update mingguan, dan timeline.
      </p>
    </div>
  );
}
