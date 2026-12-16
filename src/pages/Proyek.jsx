import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import {
  Plus,
  AlertCircle,
  X,
  Trash2,
  Loader2,
} from "lucide-react";

import { useProjectData } from "../context/ProjectDataContext";
import { useNotifikasi } from "../components/notifikasi/NotifikasiProvider";

import ProyekProgressOverview from "../components/proyek/navigasi/ProyekProgressOverview";
import ProyekProjectSelector from "../components/proyek/ProyekProjectSelector";
import ProyekProjectDetail from "../components/proyek/navigasi/ProyekDetail";
import ProyekTambahModal from "../components/proyek/FormTambahProyek";

import { izinSudahSelesai } from "../data-dumy/datadumyperizinan";

// ======================================================
// KLASIFIKASI JENIS PROYEK BERDASARKAN NAMA
// ======================================================

const klasifikasiJenisProyek = (namaProyek = "") => {
  const nama = String(namaProyek).trim().toLowerCase();

  if (/\bsutt\b/.test(nama)) {
    return { key: "sutt", label: "SUTT" };
  }

  if (/\bgi\b/.test(nama) || nama.includes("gardu induk")) {
    return { key: "gi", label: "GI" };
  }

  if (
    /\bpltu\b/.test(nama) ||
    /\bplta\b/.test(nama) ||
    /\bpltp\b/.test(nama) ||
    /\bpltg\b/.test(nama) ||
    /\bpltm\b/.test(nama) ||
    /\bpltb\b/.test(nama) ||
    nama.includes("pembangkit")
  ) {
    return { key: "pembangkit", label: "Pembangkit" };
  }

  return { key: "lainnya", label: "Proyek" };
};

// ======================================================
// HELPER PROGRES BIDANG
// ======================================================

const hitungProgresBidang = ({
  projectId,
  pengadaanByProject,
  rowByProject,
  perizinanByProject,
}) => {
  const pengadaan = pengadaanByProject?.[projectId];
  const row = rowByProject?.[projectId];
  const perizinan = perizinanByProject?.[projectId];

  const seluruhIzin = Array.isArray(perizinan?.daftarIzin)
    ? perizinan.daftarIzin
    : [];

  const izinDigunakan = seluruhIzin.filter(
    (izin) => izin?.digunakan !== false,
  );

  const izinSelesai = izinDigunakan.filter(
    (izin) => izinSudahSelesai(izin),
  ).length;

  const bidangPengadaan = Array.isArray(pengadaan?.bidang)
    ? pengadaan.bidang
    : [];

  const pengadaanSelesai = bidangPengadaan.filter(
    (item) => item?.Status === "Bebas",
  ).length;

  const bidangROW = Array.isArray(row?.bidang)
    ? row.bidang
    : [];

  const rowSelesai = bidangROW.filter(
    (item) => item?.Status === "Bebas",
  ).length;

  const persilEligible = bidangPengadaan.filter(
    (item) => item?.Status === "Bebas",
  );

  const sertifikasiSelesai = persilEligible.filter(
    (item) =>
      item?.SertiStatus === "Selesai" ||
      item?.SertiStatus === "selesai",
  ).length;

  const hitungPersentase = (selesai, total) => {
    if (!total) return 0;
    return Math.round((selesai / total) * 100);
  };

  const bidang = [
    {
      id: "perizinan",
      label: "Perizinan",
      noun: "izin",
      selesai: izinSelesai,
      total: izinDigunakan.length,
    },
    {
      id: "pengadaan",
      label: "Pengadaan Tanah",
      noun: "bidang",
      selesai: pengadaanSelesai,
      total: bidangPengadaan.length,
    },
    {
      id: "row",
      label: "Kompensasi ROW",
      noun: "bidang",
      selesai: rowSelesai,
      total: bidangROW.length,
    },
    {
      id: "sertifikasi",
      label: "Sertifikasi",
      noun: "persil",
      selesai: sertifikasiSelesai,
      total: persilEligible.length,
    },
  ].map((item) => {
    const percent = hitungPersentase(item.selesai, item.total);
    const selesaiPenuh =
      item.total > 0 && item.selesai === item.total;

    return {
      ...item,
      percent,
      status: selesaiPenuh
        ? "selesai"
        : item.selesai > 0
          ? "berjalan"
          : "belum",
    };
  });

  const totalSelesai = bidang.filter(
    (item) => item.status === "selesai",
  ).length;

  const totalProgress = bidang.reduce(
    (total, item) => total + item.percent,
    0,
  );

  return {
    bidang,
    totalSelesai,
    progress: Math.round(totalProgress / 4),
  };
};

// ======================================================
// HALAMAN SEMUA PROYEK
// ======================================================

export default function Proyek() {
  const navigate = useNavigate();

  const {
    projects = [],
    registerProject,
    updateProjectMetadata,
    deleteProject,
    pengadaanByProject,
    rowByProject,
    perizinanByProject,
    getStatusArsipProject,
  } = useProjectData();

  const { tampilkanNotifikasi } = useNotifikasi();

  const [search, setSearch] = useState("");
  const [jenisFilter, setJenisFilter] = useState("semua");
  const [statusFilter, setStatusFilter] = useState("semua");

  const [selectedProjectId, setSelectedProjectId] = useState(null);
  const [isTambahModalOpen, setIsTambahModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [projectForEdit, setProjectForEdit] = useState(null);
  const [projectForDelete, setProjectForDelete] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  // ----------------------------------------------------
  // DATA PROYEK + KLASIFIKASI + PROGRES + STATUS ARSIP
  // ----------------------------------------------------

  const daftarProyek = useMemo(() => {
    return projects.map((project) => {
      const projectId = String(
        project.ProyekId || project.id || "",
      );

      const jenis = klasifikasiJenisProyek(project.NamaProyek);

      const ringkasan = hitungProgresBidang({
        projectId,
        pengadaanByProject,
        rowByProject,
        perizinanByProject,
      });

      const statusArsip = getStatusArsipProject(projectId);
      const isArchived = statusArsip === "arsip";

      return {
        ...project,
        ProyekId: projectId,
        jenisKey: jenis.key,
        jenisLabel: jenis.label,
        ...ringkasan,
        statusArsip,
        isArchived,
        isTuntas: isArchived || ringkasan.totalSelesai === 4,
      };
    });
  }, [
    projects,
    pengadaanByProject,
    rowByProject,
    perizinanByProject,
    getStatusArsipProject,
  ]);

  // ----------------------------------------------------
  // FILTER PROYEK
  // ----------------------------------------------------

  const filteredProjects = useMemo(() => {
    const keyword = search.trim().toLowerCase();

    return daftarProyek.filter((project) => {
      const cocokJenis =
        jenisFilter === "semua" ||
        project.jenisKey === jenisFilter;

      const cocokStatus =
        statusFilter === "semua" ||
        (statusFilter === "aktif" && !project.isTuntas) ||
        (statusFilter === "tuntas" && project.isTuntas);

      const cocokSearch =
        !keyword ||
        String(project.NamaProyek || "")
          .toLowerCase()
          .includes(keyword) ||
        String(project.ProyekId || "")
          .toLowerCase()
          .includes(keyword);

      return cocokJenis && cocokStatus && cocokSearch;
    });
  }, [daftarProyek, search, jenisFilter, statusFilter]);

  // ----------------------------------------------------
  // STATISTIK PROYEK
  // ----------------------------------------------------

  const statistik = useMemo(() => {
    const total = daftarProyek.length;

    const bidangSelesai = daftarProyek.reduce(
      (jumlah, project) => jumlah + project.totalSelesai,
      0,
    );

    const tuntas = daftarProyek.filter(
      (project) => project.isTuntas,
    ).length;

    return {
      total,
      berjalan: total - tuntas,
      tuntas,
      bidangSelesai,
      totalBidang: total * 4,
    };
  }, [daftarProyek]);

  // ----------------------------------------------------
  // PROYEK TERPILIH
  // ----------------------------------------------------

  const selectedProject = useMemo(
    () =>
      daftarProyek.find(
        (project) =>
          String(project.ProyekId) === String(selectedProjectId),
      ) || null,
    [daftarProyek, selectedProjectId],
  );

  // ----------------------------------------------------
  // NAVIGASI KE MENU ARSIP
  // ----------------------------------------------------

  const handleOpenArchive = (project) => {
    if (!project?.ProyekId) return;

    setSelectedProjectId(null);

    navigate("/arsip", {
      state: {
        selectedProjectId: String(project.ProyekId),
      },
    });
  };

  // ----------------------------------------------------
  // TAMBAH PROYEK
  // ----------------------------------------------------

  const handleTambahProyek = (formData) => {
    setSubmitting(true);
    setError("");

    try {
      const namaProyek = String(
        formData.NamaProyek || "",
      ).trim();

      if (!namaProyek) {
        throw new Error("Nama proyek wajib diisi.");
      }

      const projectId = `GARIS-${Date.now()}`;

      const konsultan = {
        perizinan: String(
          formData.konsultanPerizinan || "",
        ).trim(),
        pengadaan: String(
          formData.konsultanPengadaan || "",
        ).trim(),
        row: String(
          formData.konsultanROW || "",
        ).trim(),
        sertifikasi: String(
          formData.konsultanSertifikasi || "",
        ).trim(),
      };

      registerProject({
        ProyekId: projectId,
        NamaProyek: namaProyek,
        konsultan,
      });

      setSelectedProjectId(projectId);
      setIsTambahModalOpen(false);

      tampilkanNotifikasi(
        "tambah",
        `Proyek ${namaProyek} berhasil ditambahkan beserta empat bidang pekerjaannya.`,
      );
    } catch (err) {
      console.error("Gagal menambahkan proyek:", err);
      setError(
        err.message ||
          "Gagal menambahkan proyek. Silakan coba kembali.",
      );
    } finally {
      setSubmitting(false);
    }
  };

  // ----------------------------------------------------
  // EDIT PROYEK
  // ----------------------------------------------------

  const handleBukaEditProyek = (project) => {
    if (!project || project.isArchived || project.isTuntas) return;

    setError("");
    setProjectForEdit(project);
    setIsEditModalOpen(true);
  };

  const handleEditProyek = async (formData) => {
    if (!projectForEdit?.ProyekId) {
      throw new Error("Proyek yang akan diedit tidak ditemukan.");
    }

    if (projectForEdit.isArchived || projectForEdit.isTuntas) {
      throw new Error("Proyek tuntas tidak dapat diubah.");
    }

    setSubmitting(true);
    setError("");

    try {
      const namaProyek = String(formData.NamaProyek || "").trim();

      if (!namaProyek) {
        throw new Error("Nama proyek wajib diisi.");
      }

      const konsultan = {
        perizinan: String(formData.konsultanPerizinan || "").trim(),
        pengadaan: String(formData.konsultanPengadaan || "").trim(),
        row: String(formData.konsultanROW || "").trim(),
        sertifikasi: String(formData.konsultanSertifikasi || "").trim(),
      };

      updateProjectMetadata(projectForEdit.ProyekId, {
        NamaProyek: namaProyek,
        konsultan,
      });

      tampilkanNotifikasi(
        "simpan",
        `Data proyek ${namaProyek} berhasil diperbarui.`,
      );

      setIsEditModalOpen(false);
      setProjectForEdit(null);
    } catch (err) {
      setError(
        err.message || "Gagal memperbarui proyek. Silakan coba kembali.",
      );
      throw err;
    } finally {
      setSubmitting(false);
    }
  };

  // ----------------------------------------------------
  // HAPUS PROYEK
  // ----------------------------------------------------

  const handleBukaHapusProyek = (project) => {
    if (!project || project.isArchived || project.isTuntas) return;

    setError("");
    setProjectForDelete(project);
  };

  const handleHapusProyek = () => {
    if (!projectForDelete?.ProyekId) {
      setError("Proyek yang akan dihapus tidak ditemukan.");
      return;
    }

    if (projectForDelete.isArchived || projectForDelete.isTuntas) {
      setError("Proyek tuntas tidak dapat dihapus dari menu Semua Proyek.");
      setProjectForDelete(null);
      return;
    }

    setIsDeleting(true);
    setError("");

    try {
      const namaProyek = projectForDelete.NamaProyek || "Proyek";
      const berhasil = deleteProject(projectForDelete.ProyekId);

      if (!berhasil) {
        throw new Error("Proyek tidak ditemukan atau sudah dihapus.");
      }

      setProjectForDelete(null);
      setSelectedProjectId(null);

      tampilkanNotifikasi(
        "hapus",
        `${namaProyek} beserta seluruh data terkait berhasil dihapus.`,
      );
    } catch (err) {
      setError(
        err.message || "Gagal menghapus proyek. Silakan coba kembali.",
      );
    } finally {
      setIsDeleting(false);
    }
  };

  // ----------------------------------------------------
  // NAVIGASI KE BIDANG
  // ----------------------------------------------------

  const handleOpenField = (project, fieldKey) => {
    if (project?.isArchived || project?.isTuntas) {
      handleOpenArchive(project);
      return;
    }

    const routes = {
      perizinan: "/perizinan",
      pengadaan: "/pengadaan",
      row: "/row",
      sertifikasi: "/sertifikasi",
    };

    const destination = routes[fieldKey];

    if (!destination || !project?.ProyekId) {
      tampilkanNotifikasi(
        "error",
        "Halaman bidang atau data proyek tidak ditemukan.",
      );
      return;
    }

    navigate(destination, {
      state: {
        fromProject: true,
        projectId: String(project.ProyekId),
        fieldKey,
      },
    });
  };

  // ----------------------------------------------------
  // RESET FILTER
  // ----------------------------------------------------

  const handleResetFilter = () => {
    setSearch("");
    setJenisFilter("semua");
    setStatusFilter("semua");
    setSelectedProjectId(null);
  };

  // ----------------------------------------------------
  // TAMPILAN
  // ----------------------------------------------------

  return (
    <main className="mx-auto flex w-full max-w-[1440px] flex-col gap-4 pb-8">
      <section className="overflow-hidden rounded-xl border border-blue-100 bg-white shadow-sm">
        <div className="h-1 bg-gradient-to-r from-[#005A9C] via-[#0875D1] to-[#39B8EA]" />

        <div className="flex flex-col gap-4 p-4 sm:flex-row sm:items-center sm:justify-between sm:px-5">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-[0.15em] text-[#0875D1]">
              GARIS · Monitoring Infrastruktur
            </p>

            <h1 className="mt-1 text-xl font-bold tracking-tight text-slate-800 sm:text-2xl">
              Semua Proyek
            </h1>

            <p className="mt-1 text-xs leading-relaxed text-slate-500">
              Pusat daftar proyek dan pemantauan empat bidang pekerjaan.
            </p>
          </div>

          <button
            type="button"
            onClick={() => {
              setError("");
              setIsTambahModalOpen(true);
            }}
            className="inline-flex shrink-0 items-center justify-center gap-2 rounded-lg bg-[#0875D1] px-4 py-2.5 text-xs font-semibold text-white shadow-sm transition hover:bg-[#0666b8] active:bg-[#05599f]"
          >
            <Plus size={15} />
            Tambah Proyek
          </button>
        </div>
      </section>

      {error && (
        <motion.div
          initial={{ opacity: 0, y: -5 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 px-3 py-2.5 text-xs text-red-700"
          role="alert"
        >
          <AlertCircle size={15} className="mt-0.5 shrink-0" />
          <span className="flex-1">{error}</span>
          <button
            type="button"
            onClick={() => setError("")}
            className="font-semibold text-red-700 hover:text-red-900"
          >
            Tutup
          </button>
        </motion.div>
      )}

      <ProyekProgressOverview
        total={statistik.total}
        berjalan={statistik.berjalan}
        tuntas={statistik.tuntas}
        bidangSelesai={statistik.bidangSelesai}
        totalBidang={statistik.totalBidang}
      />

      <motion.section
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.2 }}
      >
        <ProyekProjectSelector
          projects={filteredProjects}
          selectedProjectId={selectedProjectId}
          onSelect={setSelectedProjectId}
          onEdit={handleBukaEditProyek}
          onDelete={handleBukaHapusProyek}
          onOpenArchive={handleOpenArchive}
          search={search}
          onSearch={setSearch}
          jenisFilter={jenisFilter}
          onJenisFilter={setJenisFilter}
          statusFilter={statusFilter}
          onStatusFilter={setStatusFilter}
          onResetFilter={handleResetFilter}
        />
      </motion.section>

      {/* POPUP DETAIL PROYEK */}
      <AnimatePresence>
        {selectedProject && (
          <motion.div
            className="fixed inset-0 z-[100] flex items-center justify-center overflow-y-auto bg-slate-950/40 p-3 backdrop-blur-sm sm:p-6"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onMouseDown={(event) => {
              if (event.target === event.currentTarget) {
                setSelectedProjectId(null);
              }
            }}
          >
            <motion.div
              role="dialog"
              aria-modal="true"
              aria-label={`Detail ${selectedProject.NamaProyek}`}
              className="relative my-auto w-full max-w-3xl overflow-hidden rounded-xl bg-white shadow-2xl"
              initial={{ opacity: 0, y: 18, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 12, scale: 0.98 }}
              transition={{ duration: 0.2 }}
            >
              <button
                type="button"
                onClick={() => setSelectedProjectId(null)}
                aria-label="Tutup detail proyek"
                className="absolute right-3 top-3 z-10 grid h-8 w-8 place-items-center rounded-lg border border-slate-200 bg-white text-slate-500 transition hover:bg-slate-100 hover:text-slate-800"
              >
                <X size={16} />
              </button>

              <ProyekProjectDetail
                project={selectedProject}
                onClose={() => setSelectedProjectId(null)}
                onOpenField={handleOpenField}
                onOpenArchive={handleOpenArchive}
              />
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <ProyekTambahModal
        open={isTambahModalOpen || isEditModalOpen}
        mode={isEditModalOpen ? "edit" : "tambah"}
        initialData={isEditModalOpen ? projectForEdit : null}
        onClose={() => {
          if (!submitting) {
            setIsTambahModalOpen(false);
            setIsEditModalOpen(false);
            setProjectForEdit(null);
          }
        }}
        onSubmit={
          isEditModalOpen ? handleEditProyek : handleTambahProyek
        }
        submitting={submitting}
      />

      {/* KONFIRMASI HAPUS PROYEK */}
      <AnimatePresence>
        {projectForDelete && (
          <motion.div
            className="fixed inset-0 z-[120] flex items-center justify-center bg-slate-950/50 p-4 backdrop-blur-sm"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onMouseDown={(event) => {
              if (
                event.target === event.currentTarget &&
                !isDeleting
              ) {
                setProjectForDelete(null);
              }
            }}
          >
            <motion.section
              role="alertdialog"
              aria-modal="true"
              aria-labelledby="hapus-proyek-title"
              aria-describedby="hapus-proyek-description"
              className="w-full max-w-md overflow-hidden rounded-xl border border-slate-200 bg-white shadow-2xl"
              initial={{ opacity: 0, y: 14, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 10, scale: 0.98 }}
              transition={{ duration: 0.18 }}
            >
              <div className="flex items-start gap-3 border-b border-slate-100 p-5">
                <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-red-50 text-red-600">
                  <Trash2 size={18} />
                </span>

                <div>
                  <h2
                    id="hapus-proyek-title"
                    className="text-sm font-bold text-slate-800"
                  >
                    Hapus Proyek?
                  </h2>
                  <p className="mt-1 text-xs leading-relaxed text-slate-500">
                    Anda akan menghapus{" "}
                    <span className="font-semibold text-slate-700">
                      {projectForDelete.NamaProyek}
                    </span>
                    .
                  </p>
                </div>
              </div>

              <div className="space-y-2 p-5">
                <p
                  id="hapus-proyek-description"
                  className="text-xs leading-relaxed text-slate-600"
                >
                  Seluruh data empat bidang, arsip, aktivitas Rencana Anggaran,
                  transaksi Persekot Dinas, riwayat terkait, serta relasi KPI
                  proyek ini akan dihapus. Rencana anggaran bulanan yang masih
                  digunakan bersama proyek lain tidak ikut dihapus.
                </p>
                <p className="text-[11px] font-semibold text-red-600">
                  Tindakan ini tidak dapat dibatalkan.
                </p>
              </div>

              <div className="flex justify-end gap-2 border-t border-slate-100 bg-slate-50/70 px-5 py-4">
                <button
                  type="button"
                  disabled={isDeleting}
                  onClick={() => setProjectForDelete(null)}
                  className="rounded-lg px-4 py-2 text-xs font-semibold text-slate-600 transition hover:bg-slate-200 disabled:opacity-50"
                >
                  Batal
                </button>

                <button
                  type="button"
                  disabled={isDeleting}
                  onClick={handleHapusProyek}
                  className="inline-flex items-center gap-2 rounded-lg bg-red-600 px-4 py-2 text-xs font-semibold text-white transition hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {isDeleting ? (
                    <Loader2 size={14} className="animate-spin" />
                  ) : (
                    <Trash2 size={14} />
                  )}
                  {isDeleting ? "Menghapus..." : "Ya, Hapus Proyek"}
                </button>
              </div>
            </motion.section>
          </motion.div>
        )}
      </AnimatePresence>
    </main>
  );
}
