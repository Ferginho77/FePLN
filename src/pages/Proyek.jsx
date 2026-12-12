import { useMemo, useState } from "react";
import { motion } from "framer-motion";
import { Plus, AlertCircle } from "lucide-react";

import { useProjectData } from "../context/ProjectDataContext";
import { useNotifikasi } from "../components/notifikasi/NotifikasiProvider";

import ProyekProgressOverview from "../components/proyek/navigasi/ProyekProgressOverview";
import ProyekProjectSelector from "../components/proyek/ProyekProjectSelector";
import ProyekTambahModal from "../components/proyek/FormTambahProyek";

import { izinSudahSelesai } from "../data-dumy/datadumyperizinan";

// ======================================================
// KLASIFIKASI JENIS PROYEK BERDASARKAN NAMA
// ======================================================

const klasifikasiJenisProyek = (namaProyek = "") => {
  const nama = String(namaProyek).trim().toLowerCase();

  if (/\bsutt\b/.test(nama)) {
    return {
      key: "sutt",
      label: "SUTT",
    };
  }

  if (
    /\bgi\b/.test(nama) ||
    nama.includes("gardu induk")
  ) {
    return {
      key: "gi",
      label: "GI",
    };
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
    return {
      key: "pembangkit",
      label: "Pembangkit",
    };
  }

  return {
    key: "lainnya",
    label: "Proyek",
  };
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

  // ----------------------------------------------------
  // PERIZINAN
  // ----------------------------------------------------

  const seluruhIzin = Array.isArray(perizinan?.daftarIzin)
    ? perizinan.daftarIzin
    : [];

  // Izin dengan digunakan:false tidak masuk perhitungan.
  // Data lama tanpa properti digunakan tetap dihitung.
  const izinDigunakan = seluruhIzin.filter(
    (izin) => izin?.digunakan !== false,
  );

  const izinSelesai = izinDigunakan.filter(
    (izin) => izinSudahSelesai(izin),
  ).length;

  // ----------------------------------------------------
  // PENGADAAN TANAH
  // ----------------------------------------------------

  const bidangPengadaan = Array.isArray(pengadaan?.bidang)
    ? pengadaan.bidang
    : [];

  const pengadaanSelesai = bidangPengadaan.filter(
    (item) => item?.Status === "Bebas",
  ).length;

  // ----------------------------------------------------
  // KOMPENSASI ROW
  // ----------------------------------------------------

  const bidangROW = Array.isArray(row?.bidang)
    ? row.bidang
    : [];

  const rowSelesai = bidangROW.filter(
    (item) => item?.Status === "Bebas",
  ).length;

  // ----------------------------------------------------
  // SERTIFIKASI
  // Sumber persil berasal dari Pengadaan Tanah yang Bebas.
  // ----------------------------------------------------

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
      selesai: izinSelesai,
      total: izinDigunakan.length,
    },
    {
      id: "pengadaan",
      label: "Pengadaan Tanah",
      selesai: pengadaanSelesai,
      total: bidangPengadaan.length,
    },
    {
      id: "row",
      label: "Kompensasi ROW",
      selesai: rowSelesai,
      total: bidangROW.length,
    },
    {
      id: "sertifikasi",
      label: "Sertifikasi",
      selesai: sertifikasiSelesai,
      total: persilEligible.length,
    },
  ].map((item) => {
    const percent = hitungPersentase(
      item.selesai,
      item.total,
    );

    const selesaiPenuh =
      item.total > 0 &&
      item.selesai === item.total;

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
  const {
    projects = [],
    registerProject,
    pengadaanByProject,
    rowByProject,
    perizinanByProject,
  } = useProjectData();

  const { tampilkanNotifikasi } = useNotifikasi();

  // ----------------------------------------------------
  // STATE HALAMAN
  // ----------------------------------------------------

  const [search, setSearch] = useState("");
  const [jenisFilter, setJenisFilter] = useState("semua");

  const [selectedProjectId, setSelectedProjectId] =
    useState(null);

  const [isTambahModalOpen, setIsTambahModalOpen] =
    useState(false);

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  // ----------------------------------------------------
  // DATA PROYEK + KLASIFIKASI + PROGRES
  // ----------------------------------------------------

  const daftarProyek = useMemo(() => {
    return projects.map((project) => {
      const projectId = String(
        project.ProyekId || project.id || "",
      );

      const jenis = klasifikasiJenisProyek(
        project.NamaProyek,
      );

      const ringkasan = hitungProgresBidang({
        projectId,
        pengadaanByProject,
        rowByProject,
        perizinanByProject,
      });

      return {
        ...project,
        ProyekId: projectId,
        jenisKey: jenis.key,
        jenisLabel: jenis.label,
        ...ringkasan,
      };
    });
  }, [
    projects,
    pengadaanByProject,
    rowByProject,
    perizinanByProject,
  ]);

  // ----------------------------------------------------
  // PENCARIAN DAN FILTER
  // ----------------------------------------------------

  const filteredProjects = useMemo(() => {
    const keyword = search.trim().toLowerCase();

    return daftarProyek.filter((project) => {
      const cocokJenis =
        jenisFilter === "semua" ||
        project.jenisKey === jenisFilter;

      const cocokSearch =
        !keyword ||
        String(project.NamaProyek || "")
          .toLowerCase()
          .includes(keyword) ||
        String(project.ProyekId || "")
          .toLowerCase()
          .includes(keyword);

      return cocokJenis && cocokSearch;
    });
  }, [daftarProyek, search, jenisFilter]);

  // ----------------------------------------------------
  // STATISTIK PROYEK
  // ----------------------------------------------------

  const statistik = useMemo(() => {
    const total = daftarProyek.length;

    const bidangSelesai = daftarProyek.reduce(
      (jumlah, project) =>
        jumlah + project.totalSelesai,
      0,
    );

    const tuntas = daftarProyek.filter(
      (project) => project.totalSelesai === 4,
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

        // Metadata konsultan per bidang.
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
  // RESET FILTER
  // ----------------------------------------------------

  const handleResetFilter = () => {
    setSearch("");
    setJenisFilter("semua");
    setSelectedProjectId(null);
  };

  // ----------------------------------------------------
  // TAMPILAN
  // ----------------------------------------------------

  return (
    <main className="mx-auto flex w-full max-w-[1440px] flex-col gap-4 pb-8">
      {/* =================================================
          HEADER HALAMAN
      ================================================= */}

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

      {/* =================================================
          ERROR HALAMAN
      ================================================= */}

      {error && (
        <motion.div
          initial={{ opacity: 0, y: -5 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 px-3 py-2.5 text-xs text-red-700"
          role="alert"
        >
          <AlertCircle
            size={15}
            className="mt-0.5 shrink-0"
          />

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

      {/* =================================================
          RINGKASAN STATISTIK
      ================================================= */}

      <ProyekProgressOverview
        total={statistik.total}
        berjalan={statistik.berjalan}
        tuntas={statistik.tuntas}
        bidangSelesai={statistik.bidangSelesai}
        totalBidang={statistik.totalBidang}
      />

      {/* =================================================
          DAFTAR PROYEK
      ================================================= */}

      <motion.section
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.2 }}
      >
        <ProyekProjectSelector
          projects={filteredProjects}
          selectedProjectId={selectedProjectId}
          onSelect={setSelectedProjectId}
          search={search}
          onSearch={setSearch}
          jenisFilter={jenisFilter}
          onJenisFilter={setJenisFilter}
          onResetFilter={handleResetFilter}
        />
      </motion.section>

      {/* =================================================
          FORM TAMBAH PROYEK
      ================================================= */}

      <ProyekTambahModal
        open={isTambahModalOpen}
        onClose={() => {
          if (!submitting) {
            setIsTambahModalOpen(false);
          }
        }}
        onSubmit={handleTambahProyek}
        submitting={submitting}
      />
    </main>
  );
}