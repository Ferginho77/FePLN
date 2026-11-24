
const daftarTahapanROW = [
  "Penunjukan BU (Internal PLN)",
  "Penunjukan KJPP (Internal PLN)",
  "Pendaftaran TDS",
  "Pendaftaran BU ke Trabas DJK",
  "Identifikasi",
  "Sosialisasi",
  "Pemberkasan",
  "Inventarisasi",
  "Survey Pemetaan",
  "Generate Daftar Inventarisasi",
  "Pengumuman",
  "Permohonan BAPT",
  "BAPT Terbit",
  "Pendaftaran KJPP ke Trabas DJK",
  "Penilaian KJPP",
  "Permohonan LHPBK",
  "LHPBK Terbit",
  "Penyampaian Nilai (Musyawarah)",
  "Nominatif",
  "Verifikasi Pembayaran",
  "Serah Terima Butab",
];

// Pembagian fase mengikuti mockup client.
export const faseKompensasiROW = [
  {
    id: 1,
    label: "Fase 1 — Pemeriksaan Rencana Jalur Transmisi (BU)",
    jumlahTahapan: 13,
  },
  {
    id: 2,
    label: "Fase 2 — Penghitungan Besaran Kompensasi (KJPP)",
    jumlahTahapan: 4,
  },
  {
    id: 3,
    label: "Fase 3 — Penetapan Besaran Kompensasi",
    jumlahTahapan: 2,
  },
  {
    id: 4,
    label: "Fase 4 — Pembayaran Besaran Kompensasi",
    jumlahTahapan: 2,
  },
];

// Durasi, anggaran rencana, dan realisasi berdasarkan
// contoh timeline ROW dalam mockup client.
const durasiTahapanROW = [
  7, 7, 14, 14, 21, 21, 30,
  21, 14, 14, 21, 14, 14, 14,
  30, 14, 14, 21, 14, 14, 7,
];

const anggaranRencanaROW = [
  3000000, 3000000, 0, 0, 10000000,
  15000000, 20000000, 12000000, 0,
  0, 8000000, 0, 0, 0, 50000000,
  0, 0, 18000000, 0, 0, 0,
];

const anggaranRealisasiROW = [
  3000000, 2800000, 0, 0, 9500000,
  16000000, 0, 0, 0, 0, 0, 0,
  0, 0, 0, 0, 0, 0, 0, 0, 0,
];

const buatTahapanROW = () =>
  daftarTahapanROW.map((nama, index) => ({
    id: index + 1,
    nama,
    status: "pending",
    tanggalMulai: null,
    tanggalSelesai: null,
    durasiHari: durasiTahapanROW[index],
    anggaranRencana: anggaranRencanaROW[index],
    anggaranRealisasi: anggaranRealisasiROW[index],
    eviden: [],
  }));

// Data bidang menggunakan konsep span, bukan tapak tower.
const buatBidangROW = (data = []) =>
  data.map((bidang, index) => ({
    id: `ROW-${String(index + 1).padStart(3, "0")}`,
    NamaGrup: bidang.grup,
    NoBidang: bidang.nomor,
    Luas: bidang.luas,
    Status: bidang.status,
    Desa: bidang.desa,
    Kecamatan: bidang.kecamatan,
    Kabupaten: bidang.kabupaten || "",
    NominalKompensasi: bidang.nominalKompensasi || 0,
    SertiStatus: bidang.sertiStatus || "Belum Sertifikasi",
  }));

const buatDataProyekROW = () => ({
  pengaturan: {
    targetBidang: 0,
    pic: "",
    tanggalMulai: null,
    targetSelesai: null,
  },

  activeStage: 1,

  tahapan: buatTahapanROW(),

  bidang: buatBidangROW([]),

  riwayat: [],
});

// Data dipisahkan berdasarkan ProyekId yang sama
// dengan dataDumyProyek.
export const dataDumyKompensasiROW = {
  "DUMMY-001": buatDataProyekROW(),

  "DUMMY-002": buatDataProyekROW(),

  "DUMMY-003": buatDataProyekROW(),
};
