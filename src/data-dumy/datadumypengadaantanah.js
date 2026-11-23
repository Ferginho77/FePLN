
const daftarTahapanPengadaanTanah = [
  "Identifikasi Awal",
  "Sosialisasi",
  "Inventarisasi",
  "Pengukuran",
  "Pengumuman",
  "Penilaian KJPP",
  "Musyawarah Harga",
  "Nominatif",
  "Verifikasi UIP",
  "Serah Terima Butab",
];

const buatTahapan = (activeStage, completedCount) =>
  daftarTahapanPengadaanTanah.map((nama, index) => {
    const nomor = index + 1;

    let status = "pending";

    if (nomor <= completedCount) {
      status = "completed";
    } else if (nomor === activeStage) {
      status = "in-progress";
    }

    return {
      id: nomor,
      nama,
      status,
      tanggalMulai: null,
      tanggalSelesai: null,
      durasiHari: 0,
      anggaranRencana: 0,
      anggaranRealisasi: 0,
      eviden: [],
    };
  });

const buatDataBidang = (data) =>
  data.map((bidang, index) => ({
    id: `BID-${String(index + 1).padStart(3, "0")}`,
    NamaGrup: bidang.grup,
    NoBidang: bidang.nomor,
    Luas: bidang.luas,
    Status: bidang.status,
    Desa: bidang.desa,
    Kecamatan: bidang.kecamatan,
    Kabupaten: bidang.kabupaten,
    Pemilik: bidang.pemilik,
    AlasHak: bidang.alasHak,
    NominalGanti: bidang.nominalGanti,
    SertiStatus: bidang.sertiStatus || "Belum diproses",
  }));

export const dataDumyPengadaanTanah = {
  "DUMMY-001": {
    pengaturan: {
      targetHa: 12,
      pic: "Tim Pengadaan Tanah Bandung Selatan",
      tanggalMulai: "2026-01-05",
      targetSelesai: "2026-12-20",
    },

    activeStage: 4,

    tahapan: buatTahapan(4, 3),

    bidang: buatDataBidang([
      {
        grup: "Tapak Tower T.01",
        nomor: "001",
        luas: 2500,
        status: "Bebas",
        desa: "Ciparay",
        kecamatan: "Ciparay",
        kabupaten: "Bandung",
        pemilik: "Budi Santoso",
        alasHak: "Sertifikat Hak Milik",
        nominalGanti: 175000000,
        sertiStatus: "Belum diproses",
      },
      {
        grup: "Tapak Tower T.02",
        nomor: "002",
        luas: 1800,
        status: "Sepakat",
        desa: "Sumbersari",
        kecamatan: "Ciparay",
        kabupaten: "Bandung",
        pemilik: "Ahmad Hidayat",
        alasHak: "Girik",
        nominalGanti: 125000000,
      },
      {
        grup: "Tapak Tower T.03",
        nomor: "003",
        luas: 2200,
        status: "Belum Sepakat",
        desa: "Mangunharja",
        kecamatan: "Ciparay",
        kabupaten: "Bandung",
        pemilik: "Dedi Supriadi",
        alasHak: "Letter C",
        nominalGanti: 0,
      },
      {
        grup: "Tapak Tower T.04",
        nomor: "004",
        luas: 1600,
        status: "Bebas",
        desa: "Ciparay",
        kecamatan: "Ciparay",
        kabupaten: "Bandung",
        pemilik: "Siti Aminah",
        alasHak: "Sertifikat Hak Milik",
        nominalGanti: 110000000,
      },
    ]),

    riwayat: [
      {
        id: "LOG-001",
        tanggal: "2026-02-02",
        tahapId: 1,
        tahap: "Identifikasi Awal",
        capaianHa: 0,
        perubahanHa: 0,
        catatan: "Identifikasi awal lokasi dan kebutuhan bidang tanah.",
        author: "Tim Pengadaan Tanah",
      },
      {
        id: "LOG-002",
        tanggal: "2026-03-10",
        tahapId: 2,
        tahap: "Sosialisasi",
        capaianHa: 0,
        perubahanHa: 0,
        catatan: "Sosialisasi awal kepada masyarakat terdampak.",
        author: "Tim Pengadaan Tanah",
      },
      {
        id: "LOG-003",
        tanggal: "2026-04-15",
        tahapId: 3,
        tahap: "Inventarisasi",
        capaianHa: 0.25,
        perubahanHa: 0.25,
        catatan: "Pendataan awal bidang dan pemilik lahan.",
        author: "Tim Pengadaan Tanah",
      },
    ],
  },

  "DUMMY-002": {
    pengaturan: {
      targetHa: 8.5,
      pic: "Tim Pengadaan Tanah SUTT Bandung - Cianjur",
      tanggalMulai: "2026-02-01",
      targetSelesai: "2027-01-30",
    },

    activeStage: 3,

    tahapan: buatTahapan(3, 2),

    bidang: buatDataBidang([
      {
        grup: "Tapak Tower T.01",
        nomor: "001",
        luas: 3000,
        status: "Bebas",
        desa: "Cipeuyeum",
        kecamatan: "Haurwangi",
        kabupaten: "Cianjur",
        pemilik: "Asep Saepudin",
        alasHak: "Sertifikat Hak Milik",
        nominalGanti: 200000000,
      },
      {
        grup: "Tapak Tower T.02",
        nomor: "002",
        luas: 2400,
        status: "Sepakat",
        desa: "Cipeuyeum",
        kecamatan: "Haurwangi",
        kabupaten: "Cianjur",
        pemilik: "Dadan Ramdan",
        alasHak: "Girik",
        nominalGanti: 150000000,
      },
      {
        grup: "Tapak Tower T.03",
        nomor: "003",
        luas: 1900,
        status: "Belum Sepakat",
        desa: "Mekarwangi",
        kecamatan: "Ciranjang",
        kabupaten: "Cianjur",
        pemilik: "Ujang Suhendar",
        alasHak: "Letter C",
        nominalGanti: 0,
      },
    ]),

    riwayat: [
      {
        id: "LOG-001",
        tanggal: "2026-03-01",
        tahapId: 1,
        tahap: "Identifikasi Awal",
        capaianHa: 0,
        perubahanHa: 0,
        catatan: "Identifikasi kebutuhan bidang tanah.",
        author: "Tim Pengadaan Tanah",
      },
      {
        id: "LOG-002",
        tanggal: "2026-04-12",
        tahapId: 2,
        tahap: "Sosialisasi",
        capaianHa: 0.3,
        perubahanHa: 0.3,
        catatan: "Sosialisasi kepada pemilik lahan.",
        author: "Tim Pengadaan Tanah",
      },
    ],
  },

  "DUMMY-003": {
    pengaturan: {
      targetHa: 5,
      pic: "Tim Pengadaan Tanah GI Cimahi",
      tanggalMulai: "2026-06-01",
      targetSelesai: "2027-03-30",
    },

    activeStage: 1,

    tahapan: buatTahapan(1, 0),

    bidang: buatDataBidang([
      {
        grup: "Area GI Cimahi",
        nomor: "001",
        luas: 3500,
        status: "Belum Sepakat",
        desa: "Cibeureum",
        kecamatan: "Cimahi Selatan",
        kabupaten: "Cimahi",
        pemilik: "Rudi Hermawan",
        alasHak: "Sertifikat Hak Milik",
        nominalGanti: 0,
      },
      {
        grup: "Area GI Cimahi",
        nomor: "002",
        luas: 1200,
        status: "Belum Sepakat",
        desa: "Cibeureum",
        kecamatan: "Cimahi Selatan",
        kabupaten: "Cimahi",
        pemilik: "Nina Marlina",
        alasHak: "Girik",
        nominalGanti: 0,
      },
    ]),

    riwayat: [],
  },
};
