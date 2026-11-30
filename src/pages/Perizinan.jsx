import { useState } from "react";
import { FileCheck2, CheckCircle2, FolderOpen } from "lucide-react";

import ProjectSelector from "../components/perizinan/navigasi/ProjectSelector";
import PerizinanTabs from "../components/perizinan/navigasi/PerizinanTabs";

// ProjectOverview menggunakan komponen yang sama dengan Pengadaan Tanah.
import ProjectOverview from "../components/pengadaan-tanah/navigasi/ProjectOverview";

import EvidenPerizinan from "../components/perizinan/EvidenPerizinan";
import UpdateMingguan from "../components/perizinan/UpdateMingguan";
import Timeline from "../components/perizinan/Timeline";
import EditPerizinan from "../components/perizinan/EditPerizinan";

import { dataDumyProyek } from "../data-dumy/datadumyproyek";
import { DATA_DUMMY_PERIZINAN } from "../data-dumy/datadumyperizinan";
import { useProjectData } from "../context/ProjectDataContext";

import {
  hitungProgresKeseluruhan,
  hitungIzinSelesai,
} from "../components/perizinan/PerizinanUtils";

const TAB_INFORMATION = {
  eviden: {
    title: "Dokumen dan Eviden Perizinan",
    description:
      "Kelola dokumen pendukung berdasarkan tahapan dari setiap jenis izin yang aktif pada proyek.",
  },
  update: {
    title: "Update Mingguan Perizinan",
    description:
      "Catat perkembangan setiap jenis izin dan lihat riwayat pembaruan pekerjaan.",
  },
  timeline: {
    title: "Timeline Perizinan",
    description:
      "Pantau jadwal, durasi, anggaran rencana, dan realisasi setiap jenis izin.",
  },
  edit: {
    title: "Pengaturan Perizinan",
    description:
      "Atur jenis izin yang diperlukan, penanggung jawab, dan jadwal setiap jenis izin.",
  },
};

const DATA_PERIZINAN_KOSONG = {
  daftarIzin: [],
  riwayatUpdate: [],
};

export default function Perizinan() {
  const [selectedProject, setSelectedProject] = useState(null);
  const [activeTab, setActiveTab] = useState("eviden");
  const [selectedTimelineIzinId, setSelectedTimelineIzinId] = useState("");

  // Data Perizinan disimpan berdasarkan ID proyek.
  const [perizinanByProject, setPerizinanByProject] = useState(() => {
    return Object.fromEntries(
      DATA_DUMMY_PERIZINAN.map((item) => [
        item.projectId,
        {
          daftarIzin: item.daftarIzin,
          riwayatUpdate: item.riwayatUpdate,
        },
      ]),
    );
  });

  const { getStatusArsipProject } = useProjectData();

  // Proyek yang sudah masuk arsip tidak ditampilkan.
  const activeProjects = dataDumyProyek.filter(
    (project) => getStatusArsipProject(project.ProyekId) !== "arsip",
  );

  const projectId = selectedProject?.ProyekId;

  const projectData = projectId
    ? perizinanByProject[projectId] || DATA_PERIZINAN_KOSONG
    : DATA_PERIZINAN_KOSONG;

  const daftarIzin = projectData.daftarIzin || [];
  const riwayatUpdate = projectData.riwayatUpdate || [];

  const izinAktif = daftarIzin.filter(
    (izin) => izin.status === "Aktif",
  );

  const progresPerizinan = hitungProgresKeseluruhan(izinAktif);
  const jumlahIzinSelesai = hitungIzinSelesai(izinAktif);

  const selectedTimelineIzin =
    izinAktif.find((izin) => izin.id === selectedTimelineIzinId) ||
    izinAktif[0] ||
    null;

  const currentTab = TAB_INFORMATION[activeTab];

  // Memperbarui data proyek yang sedang dibuka.
  const updateSelectedProjectData = (updater) => {
    if (!projectId) return;

    setPerizinanByProject((prev) => {
      const currentData =
        prev[projectId] || DATA_PERIZINAN_KOSONG;

      return {
        ...prev,
        [projectId]: updater(currentData),
      };
    });
  };

  // Memilih proyek dan masuk ke halaman detail.
  const handleSelectProject = (project) => {
    setSelectedProject(project);
    setActiveTab("eviden");
    setSelectedTimelineIzinId("");
  };

  // Kembali ke daftar proyek.
  const handleChangeProject = () => {
    setSelectedProject(null);
    setActiveTab("eviden");
    setSelectedTimelineIzinId("");
  };

  // Perubahan satu jenis izin.
  const handleChangeIzin = (nextIzin) => {
    updateSelectedProjectData((prev) => ({
      ...prev,
      daftarIzin: prev.daftarIzin.map((izin) =>
        izin.id === nextIzin.id ? nextIzin : izin,
      ),
    }));
  };

  // Perubahan seluruh daftar izin dari menu Edit.
  const handleChangeDaftarIzin = (nextDaftarIzin) => {
    updateSelectedProjectData((prev) => ({
      ...prev,
      daftarIzin: nextDaftarIzin,
    }));

    setSelectedTimelineIzinId((currentId) => {
      const masihAda = nextDaftarIzin.some(
        (izin) =>
          izin.id === currentId && izin.status === "Aktif",
      );

      if (masihAda) return currentId;

      return (
        nextDaftarIzin.find((izin) => izin.status === "Aktif")?.id ||
        ""
      );
    });
  };

  // Perubahan riwayat Update Mingguan.
  const handleChangeRiwayat = (nextRiwayat) => {
    updateSelectedProjectData((prev) => ({
      ...prev,
      riwayatUpdate: nextRiwayat,
    }));
  };

  return (
    <main className="mx-auto w-full max-w-[1440px] space-y-5 pb-8">
      {/* HALAMAN DAFTAR PROYEK */}
      {!selectedProject && (
        <ProjectSelector
          projects={activeProjects}
          loading={false}
          error=""
          onSelect={handleSelectProject}
        />
      )}

      {/* HALAMAN DETAIL PROYEK */}
      {selectedProject && (
        <section className="space-y-5">
          {/* Identitas proyek dan tombol kembali */}
          <ProjectOverview
            project={selectedProject}
            onChangeProject={handleChangeProject}
          />

          {/* Ringkasan progres Perizinan */}
          <section className="rounded-xl border border-slate-200 bg-white p-4 sm:p-5">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-start gap-3">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-blue-50 text-[#0875D1]">
                  <FileCheck2 size={20} />
                </div>

                <div>
                  <p className="text-[10px] font-bold uppercase tracking-[0.12em] text-[#0875D1]">
                    Monitoring Perizinan
                  </p>

                  <h2 className="mt-1 text-sm font-bold text-slate-800 sm:text-base">
                    Progres Keseluruhan
                  </h2>

                  <p className="mt-1 text-xs text-slate-500">
                    Berdasarkan seluruh jenis izin yang berstatus aktif.
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap gap-5 sm:gap-7">
                <div>
                  <p className="text-[10px] text-slate-400">
                    Izin Aktif
                  </p>
                  <p className="mt-1 text-lg font-bold tabular-nums text-slate-800">
                    {izinAktif.length}
                  </p>
                </div>

                <div>
                  <p className="text-[10px] text-slate-400">
                    Izin Selesai
                  </p>
                  <p className="mt-1 flex items-center gap-1.5 text-lg font-bold tabular-nums text-emerald-600">
                    <CheckCircle2 size={16} />
                    {jumlahIzinSelesai}
                  </p>
                </div>

                <div>
                  <p className="text-[10px] text-slate-400">
                    Progres
                  </p>
                  <p className="mt-1 text-lg font-bold tabular-nums text-[#0875D1]">
                    {progresPerizinan}%
                  </p>
                </div>
              </div>
            </div>

            <div className="mt-4 h-2 overflow-hidden rounded-full bg-slate-100">
              <div
                className="h-full rounded-full bg-[#0875D1] transition-all duration-300"
                style={{ width: `${progresPerizinan}%` }}
              />
            </div>
          </section>

          {/* Workspace dan navigasi */}
          <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
            <PerizinanTabs
              activeTab={activeTab}
              onChangeTab={setActiveTab}
              counts={{
                eviden: izinAktif.reduce(
                  (total, izin) =>
                    total +
                    (izin.tahapan || []).reduce(
                      (jumlah, tahap) =>
                        jumlah + (tahap.eviden?.length || 0),
                      0,
                    ),
                  0,
                ),
                update: riwayatUpdate.length,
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

              {/* TAB EVIDEN */}
              {activeTab === "eviden" && (
                <EvidenPerizinan
                  daftarIzin={daftarIzin}
                  onChangeIzin={handleChangeIzin}
                />
              )}

              {/* TAB UPDATE MINGGUAN */}
              {activeTab === "update" && (
                <UpdateMingguan
                  daftarIzin={daftarIzin}
                  riwayat={riwayatUpdate}
                  onChangeRiwayat={handleChangeRiwayat}
                  onChangeIzin={handleChangeIzin}
                />
              )}

              {/* TAB TIMELINE */}
              {activeTab === "timeline" && (
                <div className="space-y-4">
                  {izinAktif.length > 0 ? (
                    <>
                      <div className="max-w-md">
                        <label
                          htmlFor="pilih-izin-timeline"
                          className="mb-1.5 block text-xs font-semibold text-slate-600"
                        >
                          Pilih Jenis Izin
                        </label>

                        <select
                          id="pilih-izin-timeline"
                          value={selectedTimelineIzin?.id || ""}
                          onChange={(event) =>
                            setSelectedTimelineIzinId(event.target.value)
                          }
                          className="h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-700 outline-none transition focus:border-[#0875D1] focus:ring-2 focus:ring-[#0875D1]/10"
                        >
                          {izinAktif.map((izin) => (
                            <option key={izin.id} value={izin.id}>
                              {izin.jenisIzin}
                            </option>
                          ))}
                        </select>
                      </div>

                      {selectedTimelineIzin && (
                        <Timeline
                          izin={selectedTimelineIzin}
                          onChangeIzin={handleChangeIzin}
                        />
                      )}
                    </>
                  ) : (
                    <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-slate-300 px-4 py-12 text-center">
                      <FolderOpen
                        size={28}
                        className="mb-2 text-slate-400"
                      />

                      <p className="text-sm font-semibold text-slate-700">
                        Belum ada jenis izin aktif
                      </p>

                      <p className="mt-1 max-w-sm text-xs text-slate-500">
                        Aktifkan jenis izin terlebih dahulu melalui menu Edit
                        untuk mengelola timeline.
                      </p>
                    </div>
                  )}
                </div>
              )}

              {/* TAB EDIT */}
              {activeTab === "edit" && (
                <EditPerizinan
                  daftarIzin={daftarIzin}
                  onChange={handleChangeDaftarIzin}
                />
              )}
            </div>
          </div>
        </section>
      )}
    </main>
  );
}