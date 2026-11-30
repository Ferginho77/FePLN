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
   Nama dan urutan mengikuti mockup client.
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

/**
 * Mengambil daftar tahapan berdasarkan jenis izin.
 */
export const getTahapanIzin = (jenisIzin) => {
  return TAHAPAN_PERIZINAN[jenisIzin] || [];
};


/**
 * Membuat struktur tahapan untuk satu izin.
 *
 * Setiap tahapan memiliki:
 * - id
 * - nama
 * - urutan
 * - durasi
 * - tanggal
 * - daftar eviden
 */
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


/**
 * Menentukan apakah sebuah tahapan wajib memiliki eviden.
 *
 * Mengikuti aturan mockup:
 * Tahapan dengan kata Verifikasi atau Penyampaian
 * tidak diwajibkan memiliki eviden.
 */
export const butuhEvidenTahapan = (namaTahapan) => {
  if (!namaTahapan) return true;

  const nama = namaTahapan.toLowerCase();

  return !(
    nama.includes("verifikasi") ||
    nama.includes("penyampaian")
  );
};


/**
 * Menghitung progres satu jenis izin.
 *
 * Rumus mengikuti mockup:
 * index tahapan aktif / (jumlah tahapan - 1) x 100.
 *
 * Tahapan pertama = 0%.
 * Tahapan terakhir = 100%.
 */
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


/**
 * Menentukan apakah izin sudah mencapai tahap terakhir.
 */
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

  // Index tahapan yang sedang berjalan, dimulai dari 0.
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
   5. DUMMY DATA PER PROYEK
========================================================= */

/*
 * Catatan:
 * projectId di bawah adalah ID dummy khusus data Perizinan.
 * Saat integrasi halaman, sesuaikan dengan ID proyek
 * yang digunakan oleh sumber data proyek aplikasi.
 */

export const DATA_DUMMY_PERIZINAN = [
  {
    projectId: "sutt-bandung-selatan-cibatu",
    projectName: "SUTT 150kV Bandung Selatan – Cibatu",

    daftarIzin: [
      buatItemIzin({
        id: "izin-cibatu-kkpr",
        jenisIzin: "KKPR",
        tahapAktif: 9,
        tanggalMulai: "2026-09-21",
        pic: "Tim Legal 1",
      }),

      buatItemIzin({
        id: "izin-cibatu-penlok",
        jenisIzin: "Izin Penetapan Lokasi",
        tahapAktif: 5,
        tanggalMulai: "2026-10-01",
        pic: "Tim Legal 1",
      }),

      buatItemIzin({
        id: "izin-cibatu-lingkungan",
        jenisIzin: "Izin Lingkungan",
        tahapAktif: 1,
        tanggalMulai: "2026-10-06",
        pic: "Tim Lingkungan",
      }),
    ],

    riwayatUpdate: [
      {
        id: "update-cibatu-001",
        izinItemId: "izin-cibatu-kkpr",
        jenisIzin: "KKPR",
        tahap: "Verifikasi ATR",
        catatan: "Dokumen sedang dalam proses verifikasi ATR.",
        author: "Tim Legal 1",
        tanggal: "2026-11-26",
      },
      {
        id: "update-cibatu-002",
        izinItemId: "izin-cibatu-penlok",
        jenisIzin: "Izin Penetapan Lokasi",
        tahap: "Konsultasi Publik",
        catatan: "Proses konsultasi publik sedang berjalan.",
        author: "Tim Legal 1",
        tanggal: "2026-11-25",
      },
      {
        id: "update-cibatu-003",
        izinItemId: "izin-cibatu-lingkungan",
        jenisIzin: "Izin Lingkungan",
        tahap: "Penyusunan KA-ANDAL",
        catatan: "Penyusunan dokumen KA-ANDAL sedang dilakukan.",
        author: "Tim Lingkungan",
        tanggal: "2026-11-24",
      },
    ],
  },

  {
    projectId: "gi-150kv-ciparay",
    projectName: "GI 150kV Ciparay",

    daftarIzin: [
      buatItemIzin({
        id: "izin-ciparay-kkpr",
        jenisIzin: "KKPR",
        tahapAktif: 10,
        tanggalMulai: "2026-07-13",
        pic: "Tim Legal 2",
      }),

      buatItemIzin({
        id: "izin-ciparay-pbg",
        jenisIzin: "Izin PBG",
        tahapAktif: 6,
        tanggalMulai: "2026-07-23",
        pic: "Tim Legal 2",
      }),
    ],

    riwayatUpdate: [
      {
        id: "update-ciparay-001",
        izinItemId: "izin-ciparay-kkpr",
        jenisIzin: "KKPR",
        tahap: "KKPR Terbit",
        catatan: "Dokumen KKPR telah terbit.",
        author: "Tim Legal 2",
        tanggal: "2026-11-20",
      },
      {
        id: "update-ciparay-002",
        izinItemId: "izin-ciparay-pbg",
        jenisIzin: "Izin PBG",
        tahap: "PBG Terbit",
        catatan: "Dokumen PBG telah terbit.",
        author: "Tim Legal 2",
        tanggal: "2026-11-18",
      },
    ],
  },

  {
    projectId: "sutt-tasikmalaya-garut",
    projectName: "SUTT 275kV Tasikmalaya – Garut",

    daftarIzin: [
      buatItemIzin({
        id: "izin-tasikmalaya-kkpr",
        jenisIzin: "KKPR",
        tahapAktif: 0,
        tanggalMulai: "2026-10-31",
        pic: "Tim Legal 1",
      }),
    ],

    riwayatUpdate: [],
  },
];


/* =========================================================
   6. FUNGSI PENCARIAN DATA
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
   7. DEFAULT EXPORT
========================================================= */

export default DATA_DUMMY_PERIZINAN;
