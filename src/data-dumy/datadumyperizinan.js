
import { dataDumyProyek } from "./datadumyproyek";

/* =========================================================
   1. DAFTAR JENIS IZIN
========================================================= */

export const JENIS_IZIN = [
  {
    id: "kkpr",
    nama: "KKPR",
    deskripsi: "Kesesuaian Kegiatan Pemanfaatan Ruang",
    jumlahTahapan: 11,
  },
  {
    id: "penlok",
    nama: "Izin Penetapan Lokasi",
    deskripsi: "Proses penetapan lokasi pembangunan",
    jumlahTahapan: 11,
  },
  {
    id: "lingkungan",
    nama: "Izin Lingkungan",
    deskripsi: "Persetujuan dan kelayakan lingkungan",
    jumlahTahapan: 9,
  },
  {
    id: "ppkh",
    nama: "Izin PPKH",
    deskripsi: "Persetujuan Penggunaan Kawasan Hutan",
    jumlahTahapan: 8,
  },
  {
    id: "pbg",
    nama: "Izin PBG",
    deskripsi: "Persetujuan Bangunan Gedung",
    jumlahTahapan: 7,
  },
];


/* =========================================================
   2. DAFTAR TAHAPAN SETIAP JENIS IZIN
========================================================= */

export const TAHAPAN_PERIZINAN = {
  KKPR: [
    "Surat Permohonan Dir MPRO",
    "Surat Tanggapan ATR",
    "Surat Permohonan PTP",
    "Bayar SPS",
    "Verifikasi BPN",
    "Tinjauan Lapangan",
    "Pemetaan BPN",
    "PTP Terbit",
    "Penyampaian ATR",
    "Verifikasi ATR",
    "KKPR Terbit",
  ],

  "Izin Penetapan Lokasi": [
    "Penyusunan DPPT",
    "Penyampaian Permohonan ke Provinsi",
    "Ekspose Permohonan",
    "Verifikasi DPPT",
    "SK Tim Persiapan Terbit",
    "Konsultasi Publik",
    "Identifikasi & Inventarisasi Tim Persiapan",
    "Daftar Nominatif Sementara",
    "Verifikasi Penerbitan Penlok",
    "Penlok Terbit",
    "Pengumuman Penlok",
  ],

  "Izin Lingkungan": [
    "Penapisan (Screening) Dokumen Lingkungan",
    "Penyusunan KA-ANDAL",
    "Penilaian KA-ANDAL oleh Komisi Penilai Amdal",
    "Persetujuan KA-ANDAL Terbit",
    "Penyusunan Dokumen ANDAL, RKL-RPL",
    "Penilaian/Uji Kelayakan ANDAL, RKL-RPL",
    "Rapat Pembahasan Komisi Penilai Amdal",
    "SK Kelayakan Lingkungan (SKKL) Terbit",
    "Persetujuan Lingkungan Terbit",
  ],

  "Izin PPKH": [
    "Pendaftaran Akun & Permohonan",
    "Verifikasi Kelengkapan Berkas Administrasi & Teknis",
    "Rekomendasi Gubernur atas Pertimbangan Teknis Kehutanan",
    "Penelaahan Teknis oleh Direktorat Jenderal",
    "Penelaahan Hukum oleh Sekretariat Jenderal",
    "Konsep Keputusan PPKH ke Menteri",
    "SK PPKH Terbit",
    "Pemenuhan Komitmen (Tata Batas Areal & Pembayaran PNBP)",
  ],

  "Izin PBG": [
    "Pendaftaran Akun & Permohonan di SIMBG",
    "Verifikasi Kelengkapan Dokumen",
    "Konsultasi Perencanaan (Tim Profesi Ahli)",
    "Pernyataan Pemenuhan Standar Teknis",
    "Penetapan Retribusi (SKRD)",
    "Konfirmasi Pembayaran Retribusi",
    "PBG Terbit",
  ],
};


/* =========================================================
   3. FUNGSI PEMBANTU TAHAPAN
========================================================= */

export const getTahapanIzin = (jenisIzin) => {
  return TAHAPAN_PERIZINAN[jenisIzin] || [];
};


export const buatTahapanIzin = (jenisIzin) => {
  const daftarTahapan = getTahapanIzin(jenisIzin);

  return daftarTahapan.map((nama, index) => ({
    id: `${jenisIzin.toLowerCase().replace(/\s+/g, "-")}-${index + 1}`,
    nama,
    urutan: index + 1,
    durasiHari: 0,
    tanggalMulai: "",
    tanggalSelesai: "",
    eviden: [],
    selesai: false,
  }));
};


export const butuhEvidenTahapan = (namaTahapan) => {
  if (!namaTahapan) return true;

  const nama = namaTahapan.toLowerCase();

  return !(
    nama.includes("verifikasi") ||
    nama.includes("penyampaian")
  );
};


export const hitungProgresIzin = (izin) => {
  if (!izin) return 0;

  const daftarTahapan = getTahapanIzin(izin.jenisIzin);

  if (daftarTahapan.length <= 1) return 0;

  const index = Number(izin.tahapAktif ?? 0);

  const indexValid = Math.max(
    0,
    Math.min(index, daftarTahapan.length - 1)
  );

  return Math.round(
    (indexValid / (daftarTahapan.length - 1)) * 100
  );
};


export const izinSudahSelesai = (izin) => {
  if (!izin) return false;

  const daftarTahapan = getTahapanIzin(izin.jenisIzin);

  if (!daftarTahapan.length) return false;

  return izin.tahapAktif === daftarTahapan.length - 1;
};


/* =========================================================
   4. PEMBENTUK DATA SATU JENIS IZIN
========================================================= */

const buatItemIzin = ({
  id,
  jenisIzin,
  tahapAktif = 0,
  tanggalMulai = "",
  pic = "",
}) => ({
  id,
  jenisIzin,
  status: "Aktif",

  // Index tahapan aktif dimulai dari 0.
  tahapAktif,

  tanggalMulai,
  targetTanggalSelesai: "",

  pic,

  // Data anggaran dikelola melalui menu Timeline.
  anggaranRencana: 0,
  anggaranRealisasi: 0,

  tahapan: buatTahapanIzin(jenisIzin),

  // Riwayat update disimpan per jenis izin.
  riwayatUpdate: [],

  createdAt: tanggalMulai,
  updatedAt: tanggalMulai,
});


/* =========================================================
   5. KONFIGURASI DATA PERIZINAN
   =========================================================
   Data proyek tidak dibuat ulang di sini.

   Identitas proyek:
   - ProyekId
   - NamaProyek

   Seluruhnya mengambil dari datadumyproyek.js.

   Bagian ini hanya mengatur data khusus Perizinan
   untuk masing-masing ID proyek.
========================================================= */

const KONFIGURASI_PERIZINAN = {
  "DUMMY-001": {
    daftarIzin: [
      {
        id: "izin-001-kkpr",
        jenisIzin: "KKPR",
        tahapAktif: 9,
        tanggalMulai: "2026-09-21",
        pic: "Tim Legal 1",
      },
      {
        id: "izin-001-penlok",
        jenisIzin: "Izin Penetapan Lokasi",
        tahapAktif: 5,
        tanggalMulai: "2026-10-01",
        pic: "Tim Legal 1",
      },
      {
        id: "izin-001-lingkungan",
        jenisIzin: "Izin Lingkungan",
        tahapAktif: 3,
        tanggalMulai: "2026-10-06",
        pic: "Tim Lingkungan",
      },
      {
        id: "izin-001-pbg",
        jenisIzin: "Izin PBG",
        tahapAktif: 2,
        tanggalMulai: "2026-10-15",
        pic: "Tim Teknik",
      },
    ],

    riwayatUpdate: [
      {
        id: "update-001-001",
        izinItemId: "izin-001-kkpr",
        jenisIzin: "KKPR",
        tahap: "Verifikasi ATR",
        catatan: "Dokumen sedang dalam proses verifikasi ATR.",
        author: "Tim Legal 1",
        tanggal: "2026-11-26",
      },
      {
        id: "update-001-002",
        izinItemId: "izin-001-penlok",
        jenisIzin: "Izin Penetapan Lokasi",
        tahap: "Konsultasi Publik",
        catatan: "Persiapan dan pelaksanaan konsultasi publik sedang berjalan.",
        author: "Tim Legal 1",
        tanggal: "2026-11-25",
      },
      {
        id: "update-001-003",
        izinItemId: "izin-001-lingkungan",
        jenisIzin: "Izin Lingkungan",
        tahap: "Persetujuan KA-ANDAL Terbit",
        catatan: "Persetujuan KA-ANDAL telah diterbitkan.",
        author: "Tim Lingkungan",
        tanggal: "2026-11-24",
      },
    ],
  },

  "DUMMY-002": {
    daftarIzin: [
      {
        id: "izin-002-kkpr",
        jenisIzin: "KKPR",
        tahapAktif: 10,
        tanggalMulai: "2026-07-13",
        pic: "Tim Legal 2",
      },
      {
        id: "izin-002-penlok",
        jenisIzin: "Izin Penetapan Lokasi",
        tahapAktif: 7,
        tanggalMulai: "2026-08-05",
        pic: "Tim Legal 2",
      },
      {
        id: "izin-002-lingkungan",
        jenisIzin: "Izin Lingkungan",
        tahapAktif: 4,
        tanggalMulai: "2026-09-12",
        pic: "Tim Lingkungan",
      },
      {
        id: "izin-002-ppkh",
        jenisIzin: "Izin PPKH",
        tahapAktif: 2,
        tanggalMulai: "2026-10-03",
        pic: "Tim Kehutanan",
      },
    ],

    riwayatUpdate: [
      {
        id: "update-002-001",
        izinItemId: "izin-002-kkpr",
        jenisIzin: "KKPR",
        tahap: "KKPR Terbit",
        catatan: "Dokumen KKPR telah mencapai tahap penerbitan.",
        author: "Tim Legal 2",
        tanggal: "2026-11-20",
      },
      {
        id: "update-002-002",
        izinItemId: "izin-002-penlok",
        jenisIzin: "Izin Penetapan Lokasi",
        tahap: "Daftar Nominatif Sementara",
        catatan: "Penyusunan daftar nominatif sementara sedang berlangsung.",
        author: "Tim Legal 2",
        tanggal: "2026-11-22",
      },
      {
        id: "update-002-003",
        izinItemId: "izin-002-lingkungan",
        jenisIzin: "Izin Lingkungan",
        tahap: "Penyusunan Dokumen ANDAL, RKL-RPL",
        catatan: "Penyusunan dokumen lingkungan sedang berjalan.",
        author: "Tim Lingkungan",
        tanggal: "2026-11-25",
      },
      {
        id: "update-002-004",
        izinItemId: "izin-002-ppkh",
        jenisIzin: "Izin PPKH",
        tahap: "Rekomendasi Gubernur atas Pertimbangan Teknis Kehutanan",
        catatan: "Proses pengajuan rekomendasi sedang berjalan.",
        author: "Tim Kehutanan",
        tanggal: "2026-11-27",
      },
    ],
  },

  "DUMMY-003": {
    daftarIzin: [
      {
        id: "izin-003-kkpr",
        jenisIzin: "KKPR",
        tahapAktif: 3,
        tanggalMulai: "2026-10-20",
        pic: "Tim Legal 3",
      },
      {
        id: "izin-003-lingkungan",
        jenisIzin: "Izin Lingkungan",
        tahapAktif: 1,
        tanggalMulai: "2026-10-25",
        pic: "Tim Lingkungan",
      },
      {
        id: "izin-003-pbg",
        jenisIzin: "Izin PBG",
        tahapAktif: 0,
        tanggalMulai: "2026-11-01",
        pic: "Tim Teknik",
      },
    ],

    riwayatUpdate: [
      {
        id: "update-003-001",
        izinItemId: "izin-003-kkpr",
        jenisIzin: "KKPR",
        tahap: "Bayar SPS",
        catatan: "Pembayaran SPS sedang dipersiapkan.",
        author: "Tim Legal 3",
        tanggal: "2026-11-24",
      },
      {
        id: "update-003-002",
        izinItemId: "izin-003-lingkungan",
        jenisIzin: "Izin Lingkungan",
        tahap: "Penyusunan KA-ANDAL",
        catatan: "Penyusunan dokumen KA-ANDAL telah dimulai.",
        author: "Tim Lingkungan",
        tanggal: "2026-11-26",
      },
    ],
  },
};


/* =========================================================
   6. PEMBENTUK DATA BERDASARKAN SUMBER PROYEK UTAMA
========================================================= */

export const DATA_DUMMY_PERIZINAN = dataDumyProyek.map((proyek) => {
  const konfigurasi =
    KONFIGURASI_PERIZINAN[proyek.ProyekId] || {
      daftarIzin: [],
      riwayatUpdate: [],
    };

  return {
    // Identitas proyek selalu mengikuti sumber utama.
    projectId: proyek.ProyekId,
    projectName: proyek.NamaProyek,

    // Data khusus bidang Perizinan.
    daftarIzin: konfigurasi.daftarIzin.map((izin) =>
      buatItemIzin(izin)
    ),

    riwayatUpdate: konfigurasi.riwayatUpdate || [],
  };
});


/* =========================================================
   7. FUNGSI PENCARIAN DATA
========================================================= */

/**
 * Mengambil data Perizinan berdasarkan ID proyek.
 */
export const getDataPerizinanByProject = (projectId) => {
  return (
    DATA_DUMMY_PERIZINAN.find(
      (item) => item.projectId === projectId
    ) || null
  );
};


/**
 * Mengambil daftar izin aktif dari suatu proyek.
 */
export const getDaftarIzinAktif = (projectId) => {
  const data = getDataPerizinanByProject(projectId);

  if (!data) return [];

  return data.daftarIzin.filter(
    (izin) => izin.status === "Aktif"
  );
};


/**
 * Menghitung progres rata-rata seluruh izin aktif.
 */
export const hitungProgresPerizinan = (projectId) => {
  const daftarIzin = getDaftarIzinAktif(projectId);

  if (!daftarIzin.length) return 0;

  const totalProgres = daftarIzin.reduce(
    (total, izin) => total + hitungProgresIzin(izin),
    0
  );

  return Math.round(totalProgres / daftarIzin.length);
};


/**
 * Menghitung jumlah izin yang sudah mencapai tahap terakhir.
 */
export const hitungJumlahIzinSelesai = (projectId) => {
  const daftarIzin = getDaftarIzinAktif(projectId);

  return daftarIzin.filter(izinSudahSelesai).length;
};


/* =========================================================
   8. DEFAULT EXPORT
========================================================= */

export default DATA_DUMMY_PERIZINAN;
