
import {
  getTahapanIzin,
  butuhEvidenTahapan,
  hitungProgresIzin,
} from "../../data-dumy/datadumyperizinan";

/**
 * Mengambil informasi tahapan yang sedang berjalan.
 * tahapAktif menggunakan index mulai dari 0.
 */
export const getTahapAktif = (izin) => {
  if (!izin) return null;

  const daftarTahapan = getTahapanIzin(izin.jenisIzin);

  if (!daftarTahapan.length) return null;

  const index = Math.max(
    0,
    Math.min(
      Number(izin.tahapAktif ?? 0),
      daftarTahapan.length - 1
    )
  );

  return {
    index,
    nomor: index + 1,
    nama: daftarTahapan[index],
    total: daftarTahapan.length,
  };
};

/**
 * Mengambil status setiap tahapan.
 */
export const getStatusTahapan = (izin, index) => {
  if (!izin) return "belum";

  const tahapAktif = Number(izin.tahapAktif ?? 0);

  if (index < tahapAktif) return "selesai";
  if (index === tahapAktif) return "berjalan";

  return "belum";
};

/**
 * Menghitung progres rata-rata seluruh izin aktif.
 * Mengikuti rumus progres dari data dummy.
 */
export const hitungProgresKeseluruhan = (daftarIzin = []) => {
  const izinAktif = daftarIzin.filter(
    (izin) => izin.status === "Aktif"
  );

  if (!izinAktif.length) return 0;

  const total = izinAktif.reduce(
    (hasil, izin) => hasil + hitungProgresIzin(izin),
    0
  );

  return Math.round(total / izinAktif.length);
};

/**
 * Menghitung jumlah izin yang telah mencapai tahap terakhir.
 */
export const hitungIzinSelesai = (daftarIzin = []) => {
  return daftarIzin.filter((izin) => {
    if (izin.status !== "Aktif") return false;

    const tahapan = getTahapanIzin(izin.jenisIzin);

    return (
      tahapan.length > 0 &&
      Number(izin.tahapAktif) === tahapan.length - 1
    );
  }).length;
};

/**
 * Validasi eviden sebelum izin dipindahkan ke tahapan berikutnya.
 *
 * Semua tahapan yang dilewati harus memenuhi eviden wajib.
 * Tahapan Verifikasi dan Penyampaian mengikuti pengecualian mockup.
 */
export const validasiPerpindahanTahap = (izin, targetIndex) => {
  if (!izin) {
    return {
      valid: false,
      tahapanBelumLengkap: [],
      pesan: "Data izin tidak ditemukan.",
    };
  }

  const daftarTahapan = getTahapanIzin(izin.jenisIzin);
  const tahapSekarang = Number(izin.tahapAktif ?? 0);

  if (
    !Number.isInteger(targetIndex) ||
    targetIndex < 0 ||
    targetIndex >= daftarTahapan.length
  ) {
    return {
      valid: false,
      tahapanBelumLengkap: [],
      pesan: "Tahapan tujuan tidak valid.",
    };
  }

  if (targetIndex <= tahapSekarang) {
    return {
      valid: true,
      tahapanBelumLengkap: [],
      pesan: "",
    };
  }

  const tahapanBelumLengkap = [];

  for (
    let index = tahapSekarang;
    index < targetIndex;
    index += 1
  ) {
    const namaTahapan = daftarTahapan[index];

    if (!butuhEvidenTahapan(namaTahapan)) continue;

    const dataTahapan = izin.tahapan?.find(
      (item) => item.urutan === index + 1
    );

    const daftarEviden = dataTahapan?.eviden || [];

    if (daftarEviden.length === 0) {
      tahapanBelumLengkap.push(namaTahapan);
    }
  }

  return {
    valid: tahapanBelumLengkap.length === 0,
    tahapanBelumLengkap,
    pesan:
      tahapanBelumLengkap.length > 0
        ? "Lengkapi eviden pada tahapan sebelumnya sebelum melanjutkan."
        : "",
  };
};

/**
 * Menghitung jumlah eviden pada satu izin.
 */
export const hitungJumlahEviden = (izin) => {
  if (!izin?.tahapan) return 0;

  return izin.tahapan.reduce(
    (total, tahap) => total + (tahap.eviden?.length || 0),
    0
  );
};

/**
 * Menghitung selisih anggaran.
 * Rumus: Anggaran Rencana - Anggaran Realisasi.
 */
export const hitungSelisihAnggaran = (izin) => {
  const rencana = Number(izin?.anggaranRencana || 0);
  const realisasi = Number(izin?.anggaranRealisasi || 0);

  return rencana - realisasi;
};

/**
 * Format angka menjadi Rupiah.
 */
export const formatRupiah = (angka = 0) => {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(Number(angka) || 0);
};

/**
 * Format tanggal Indonesia.
 */
export const formatTanggal = (tanggal) => {
  if (!tanggal) return "-";

  const date = new Date(`${tanggal}T00:00:00`);

  if (Number.isNaN(date.getTime())) return "-";

  return new Intl.DateTimeFormat("id-ID", {
    day: "2-digit",
    month: "long",
    year: "numeric",
  }).format(date);
};

/**
 * Menghitung selisih hari antara dua tanggal.
 */
export const hitungDurasiHari = (tanggalMulai, tanggalSelesai) => {
  if (!tanggalMulai || !tanggalSelesai) return 0;

  const mulai = new Date(`${tanggalMulai}T00:00:00`);
  const selesai = new Date(`${tanggalSelesai}T00:00:00`);

  if (
    Number.isNaN(mulai.getTime()) ||
    Number.isNaN(selesai.getTime())
  ) {
    return 0;
  }

  const selisih = selesai.getTime() - mulai.getTime();

  return Math.max(
    0,
    Math.ceil(selisih / (1000 * 60 * 60 * 24))
  );
};

/**
 * Membuat ID sederhana untuk data baru.
 */
export const buatIdPerizinan = (prefix = "izin") => {
  return `${prefix}-${Date.now()}-${Math.random()
    .toString(36)
    .slice(2, 7)}`;
};
