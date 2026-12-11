const BIDANG_VALID = ["perizinan", "pengadaan", "row", "sertifikasi"];

const PERIODE_VALID = ["semester-1", "semester-2", "tahunan"];

const toNumber = (value) => {
  const number = Number(value);
  return Number.isFinite(number) ? number : 0;
};

const round = (value, digits = 2) => {
  const factor = 10 ** digits;
  return Math.round((value + Number.EPSILON) * factor) / factor;
};

const normalisasiId = (value) => String(value ?? "").trim();

const normalisasiDaftarId = (projectIds = []) =>
  Array.from(
    new Set(
      (Array.isArray(projectIds) ? projectIds : [])
        .map(normalisasiId)
        .filter(Boolean),
    ),
  );

const parseTanggalLokal = (value) => {
  if (!value) return null;

  if (value instanceof Date && !Number.isNaN(value.getTime())) {
    return new Date(value.getFullYear(), value.getMonth(), value.getDate());
  }

  const text = String(value).trim();
  const match = text.match(/^(\d{4})-(\d{2})-(\d{2})/);

  if (match) {
    const [, year, month, day] = match;
    const date = new Date(Number(year), Number(month) - 1, Number(day));

    if (
      date.getFullYear() !== Number(year) ||
      date.getMonth() !== Number(month) - 1 ||
      date.getDate() !== Number(day)
    ) {
      return null;
    }

    return date;
  }

  const parsed = new Date(text);
  if (Number.isNaN(parsed.getTime())) return null;

  return new Date(
    parsed.getFullYear(),
    parsed.getMonth(),
    parsed.getDate(),
  );
};

const formatTanggalISO = (date) => {
  if (!date) return null;

  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
};

const akhirHari = (date) =>
  new Date(
    date.getFullYear(),
    date.getMonth(),
    date.getDate(),
    23,
    59,
    59,
    999,
  );

/**
 * Menghasilkan batas periode KPI.
 * Periode:
 * - semester-1: 1 Januari s.d. 30 Juni
 * - semester-2: 1 Juli s.d. 31 Desember
 * - tahunan: 1 Januari s.d. 31 Desember
 */
export const getPeriodeKPI = (periode, tahun) => {
  const year = Number(tahun);

  if (!Number.isInteger(year) || year < 2000 || year > 9999) {
    return {
      valid: false,
      mulai: null,
      selesai: null,
      mulaiISO: null,
      selesaiISO: null,
      label: "Periode tidak valid",
    };
  }

  let monthStart;
  let dayEnd;
  let monthEnd;
  let label;

  switch (periode) {
    case "semester-1":
      monthStart = 0;
      monthEnd = 5;
      dayEnd = 30;
      label = `Semester 1 ${year}`;
      break;

    case "semester-2":
      monthStart = 6;
      monthEnd = 11;
      dayEnd = 31;
      label = `Semester 2 ${year}`;
      break;

    case "tahunan":
      monthStart = 0;
      monthEnd = 11;
      dayEnd = 31;
      label = `Tahunan ${year}`;
      break;

    default:
      return {
        valid: false,
        mulai: null,
        selesai: null,
        mulaiISO: null,
        selesaiISO: null,
        label: "Periode tidak valid",
      };
  }

  const mulai = new Date(year, monthStart, 1);
  const selesai = new Date(year, monthEnd, dayEnd);

  return {
    valid: true,
    mulai,
    selesai,
    mulaiISO: formatTanggalISO(mulai),
    selesaiISO: formatTanggalISO(selesai),
    label,
  };
};

/**
 * Izin masuk perhitungan jika statusnya aktif dan tidak dinonaktifkan
 * melalui properti digunakan:false.
 *
 * Properti digunakan yang belum tersedia dianggap true agar data lama
 * tetap kompatibel dengan kesepakatan GARIS.
 */
export const izinMasukPerhitunganKPI = (izin) => {
  if (!izin || izin.digunakan === false) return false;

  const status = String(izin.status ?? "Aktif")
    .trim()
    .toLowerCase();

  return ![
    "nonaktif",
    "tidak aktif",
    "inactive",
    "arsip",
    "dibatalkan",
  ].includes(status);
};

/**
 * Timeline Perizinan menggunakan tahapAktif sebagai indeks 0-based.
 * Tahap sebelum tahapAktif dianggap selesai.
 * TahapAktif dianggap selesai hanya jika berada pada indeks terakhir.
 *
 * Izin baru selesai ketika tahap terakhir dipilih,
 * bukan ketika dokumen izin terbit pada tahapan yang lebih awal.
 */
export const izinSudahSelesaiUntukKPI = (izin) => {
  if (!izin || !Array.isArray(izin.tahapan) || izin.tahapan.length === 0) {
    return false;
  }

  const tahapAktif = Number(izin.tahapAktif);

  if (!Number.isInteger(tahapAktif)) return false;

  const indexTerakhir = izin.tahapan.length - 1;

  return tahapAktif >= indexTerakhir;
};

const hitungKPIPerizinan = (projectIds, context) => {
  let target = 0;
  let realisasi = 0;
  const rincian = [];

  projectIds.forEach((projectId) => {
    const projectData = context?.perizinanByProject?.[projectId];
    const daftarIzin = Array.isArray(projectData?.daftarIzin)
      ? projectData.daftarIzin
      : [];

    const izinTerpakai = daftarIzin.filter(izinMasukPerhitunganKPI);
    const izinSelesai = izinTerpakai.filter(izinSudahSelesaiUntukKPI);

    target += izinTerpakai.length;
    realisasi += izinSelesai.length;

    rincian.push({
      projectId,
      target: izinTerpakai.length,
      realisasi: izinSelesai.length,
      jumlahIzinTersedia: daftarIzin.length,
      jumlahIzinDigunakan: izinTerpakai.length,
      jumlahIzinSelesai: izinSelesai.length,
      izin: izinTerpakai.map((izin) => ({
        id: izin.id ?? null,
        jenisIzin: izin.jenisIzin ?? "",
        tahapAktif: Number.isFinite(Number(izin.tahapAktif))
          ? Number(izin.tahapAktif)
          : null,
        jumlahTahapan: Array.isArray(izin.tahapan)
          ? izin.tahapan.length
          : 0,
        selesai: izinSudahSelesaiUntukKPI(izin),
      })),
    });
  });

  return {
    target,
    realisasi,
    satuan: "izin",
    rincian,
  };
};

const hitungKPIPengadaan = (projectIds, context) => {
  let target = 0;
  let luasBebasMeterPersegi = 0;
  const rincian = [];

  projectIds.forEach((projectId) => {
    const projectData = context?.pengadaanByProject?.[projectId];
    const bidang = Array.isArray(projectData?.bidang)
      ? projectData.bidang
      : [];

    const targetProject = Math.max(
      0,
      toNumber(projectData?.pengaturan?.targetHa),
    );

    const bidangBebas = bidang.filter(
      (item) => String(item?.Status ?? "").trim() === "Bebas",
    );

    const luasProject = bidangBebas.reduce(
      (total, item) => total + Math.max(0, toNumber(item?.Luas)),
      0,
    );

    target += targetProject;
    luasBebasMeterPersegi += luasProject;

    rincian.push({
      projectId,
      target: targetProject,
      jumlahBidang: bidang.length,
      jumlahBidangBebas: bidangBebas.length,
      luasBebasMeterPersegi: luasProject,
      realisasiHa: luasProject / 10000,
    });
  });

  return {
    target: round(target, 4),
    realisasi: round(luasBebasMeterPersegi / 10000, 4),
    satuan: "ha",
    rincian,
  };
};

const hitungKPIRow = (projectIds, context) => {
  let target = 0;
  let realisasi = 0;
  const rincian = [];

  projectIds.forEach((projectId) => {
    const projectData = context?.rowByProject?.[projectId];
    const bidang = Array.isArray(projectData?.bidang)
      ? projectData.bidang
      : [];

    const targetProject = Math.max(
      0,
      toNumber(projectData?.pengaturan?.targetBidang),
    );

    const bidangBebas = bidang.filter(
      (item) => String(item?.Status ?? "").trim() === "Bebas",
    );

    target += targetProject;
    realisasi += bidangBebas.length;

    rincian.push({
      projectId,
      target: targetProject,
      jumlahBidang: bidang.length,
      realisasi: bidangBebas.length,
    });
  });

  return {
    target,
    realisasi,
    satuan: "bidang",
    rincian,
  };
};

const ambilPersilProject = (projectId, context) => {
  if (typeof context?.getPersilProject === "function") {
    const hasil = context.getPersilProject(projectId);
    return Array.isArray(hasil) ? hasil : [];
  }

  // Fallback mengikuti aturan sumber getPersilProject():
  // hanya bidang Pengadaan Tanah berstatus Bebas.
  const bidang = context?.pengadaanByProject?.[projectId]?.bidang;

  if (!Array.isArray(bidang)) return [];

  return bidang
    .filter((item) => item?.Status === "Bebas")
    .map((item) => ({
      ...item,
      SertiStatus:
        item?.SertiStatus === "Selesai" || item?.SertiStatus === "selesai"
          ? "Selesai"
          : item?.SertiStatus === "Proses" || item?.SertiStatus === "proses"
            ? "Proses"
            : "Belum tersertifikasi",
    }));
};

const hitungKPISertifikasi = (projectIds, context) => {
  let target = 0;
  let realisasi = 0;
  const rincian = [];

  projectIds.forEach((projectId) => {
    const persil = ambilPersilProject(projectId, context);
    const persilSelesai = persil.filter(
      (item) => item?.SertiStatus === "Selesai",
    );

    target += persil.length;
    realisasi += persilSelesai.length;

    rincian.push({
      projectId,
      target: persil.length,
      realisasi: persilSelesai.length,
      persil: persil.map((item) => ({
        id: item.id ?? null,
        NoBidang: item.NoBidang ?? "",
        Pemilik: item.Pemilik ?? "",
        SertiStatus: item.SertiStatus ?? "Belum tersertifikasi",
      })),
    });
  });

  return {
    target,
    realisasi,
    satuan: "persil",
    rincian,
  };
};

const hitungSumberKPI = (kpi, context) => {
  const projectIds = normalisasiDaftarId(kpi?.projectIds);

  switch (kpi?.bidang) {
    case "perizinan":
      return hitungKPIPerizinan(projectIds, context);

    case "pengadaan":
      return hitungKPIPengadaan(projectIds, context);

    case "row":
      return hitungKPIRow(projectIds, context);

    case "sertifikasi":
      return hitungKPISertifikasi(projectIds, context);

    default:
      return {
        target: 0,
        realisasi: 0,
        satuan: "",
        rincian: [],
      };
  }
};

const buatEventKeyPencapaian = (kpi, target) => {
  const projectIds = normalisasiDaftarId(kpi?.projectIds).sort();

  return [
    "achievement",
    kpi?.bidang ?? "",
    kpi?.periode ?? "",
    Number(kpi?.tahun) || "",
    round(target, 4),
    projectIds.join(","),
  ].join(":");
};

const cariHistoryPencapaian = (kpiHistory, kpiId, eventKey) => {
  if (!Array.isArray(kpiHistory)) return null;

  return (
    kpiHistory.find(
      (item) =>
        String(item?.kpiId ?? "") === String(kpiId ?? "") &&
        item?.eventKey === eventKey &&
        ["on-target", "achieve-terlambat"].includes(item?.event),
    ) || null
  );
};

/**
 * Menghitung status berdasarkan realisasi terbaru.
 *
 * Prioritas:
 * 1. manualAchieve=true -> Achieve.
 * 2. Target tercapai -> On Target / Achieve – Terlambat.
 * 3. Target belum tercapai -> Monitoring.
 *
 * Jika history pencapaian sudah tersedia, tanggal dan status pencapaian
 * pertama dipertahankan agar tidak berubah hanya karena halaman dibuka lagi.
 */
export const getStatusKPI = ({
  kpi,
  target,
  realisasi,
  periode,
  tanggalEvaluasi = new Date(),
  kpiHistory = [],
}) => {
  if (kpi?.manualAchieve === true) {
    return {
      status: "Achieve",
      kodeStatus: "achieve",
      tercapai: true,
      terlambat: false,
      tanggalPencapaian: kpi.manualAchieveAt || null,
      eventKey: null,
    };
  }

  if (!(target > 0) || realisasi < target) {
    return {
      status: "Monitoring",
      kodeStatus: "monitoring",
      tercapai: false,
      terlambat: false,
      tanggalPencapaian: null,
      eventKey: null,
    };
  }

  const eventKey = buatEventKeyPencapaian(kpi, target);
  const historyPencapaian = cariHistoryPencapaian(
    kpiHistory,
    kpi?.id,
    eventKey,
  );

  if (historyPencapaian) {
    const statusTersimpan =
      historyPencapaian.event === "on-target"
        ? "On Target"
        : "Achieve – Terlambat";

    return {
      status: statusTersimpan,
      kodeStatus: historyPencapaian.event,
      tercapai: true,
      terlambat: historyPencapaian.event === "achieve-terlambat",
      tanggalPencapaian:
        historyPencapaian.tanggalPencapaian ||
        historyPencapaian.tanggal ||
        null,
      eventKey,
      history: historyPencapaian,
    };
  }

  const tanggal = parseTanggalLokal(tanggalEvaluasi) || new Date();
  const batasAkhir = periode?.selesai
    ? akhirHari(periode.selesai)
    : null;

  const terlambat = batasAkhir
    ? tanggal.getTime() > batasAkhir.getTime()
    : false;

  return {
    status: terlambat ? "Achieve – Terlambat" : "On Target",
    kodeStatus: terlambat ? "achieve-terlambat" : "on-target",
    tercapai: true,
    terlambat,
    tanggalPencapaian: formatTanggalISO(tanggal),
    eventKey,
    history: null,
  };
};

/**
 * Fungsi utama calculator.
 *
 * Pemakaian:
 * const hasil = hitungKPI(kpi, {
 *   projects,
 *   pengadaanByProject,
 *   rowByProject,
 *   perizinanByProject,
 *   getPersilProject,
 *   kpiHistory
 * });
 */
export const hitungKPI = (
  kpi,
  context = {},
  options = {},
) => {
  const bidangValid = BIDANG_VALID.includes(kpi?.bidang);
  const periodeValid = PERIODE_VALID.includes(kpi?.periode);
  const projectIds = normalisasiDaftarId(kpi?.projectIds);

  const periode = getPeriodeKPI(kpi?.periode, kpi?.tahun);
  const sumber = bidangValid
    ? hitungSumberKPI(kpi, context)
    : {
        target: 0,
        realisasi: 0,
        satuan: "",
        rincian: [],
      };

  const target = Math.max(0, toNumber(sumber.target));
  const realisasi = Math.max(0, toNumber(sumber.realisasi));
  const persentase =
    target > 0 ? round((realisasi / target) * 100, 2) : 0;

  const tanggalEvaluasi =
    options.tanggalEvaluasi || options.now || new Date();

  const status = getStatusKPI({
    kpi,
    target,
    realisasi,
    periode,
    tanggalEvaluasi,
    kpiHistory: context.kpiHistory || options.kpiHistory || [],
  });

  const konfigurasiValid =
    Boolean(kpi?.nama?.trim?.()) &&
    bidangValid &&
    periodeValid &&
    periode.valid &&
    projectIds.length > 0;

  return {
    kpiId: kpi?.id ?? null,
    nama: kpi?.nama || kpi?.namaKPI || "",
    bidang: kpi?.bidang || "",
    periode: kpi?.periode || "",
    tahun: Number(kpi?.tahun) || null,
    projectIds,
    periodeTanggal: {
      mulai: periode.mulaiISO,
      selesai: periode.selesaiISO,
      label: periode.label,
    },
    target,
    realisasi,
    persentase,
    satuan: sumber.satuan,
    status: status.status,
    kodeStatus: status.kodeStatus,
    tercapai: status.tercapai,
    terlambat: status.terlambat,
    tanggalPencapaian: status.tanggalPencapaian,
    eventKey: status.eventKey,
    konfigurasiValid,
    pesanValidasi: konfigurasiValid
      ? null
      : "Periksa nama, bidang, periode, tahun, dan proyek KPI.",
    rincian: sumber.rincian,
  };
};

/**
 * Membuat payload history pencapaian otomatis satu kali per eventKey.
 * Panggil hasil fungsi ini melalui addKPIHistory(kpi.id, event).
 *
 * History yang sudah ada dipertahankan dan tidak dibuat ulang.
 */
export const buatEventHistoryKPI = (kpi, hasilKPI, options = {}) => {
  if (!kpi?.id || !hasilKPI?.tercapai || !hasilKPI?.eventKey) {
    return null;
  }

  if (!["on-target", "achieve-terlambat"].includes(hasilKPI.kodeStatus)) {
    return null;
  }

  const kpiHistory = Array.isArray(options.kpiHistory)
    ? options.kpiHistory
    : [];

  const sudahAda = kpiHistory.some(
    (item) =>
      String(item?.kpiId ?? "") === String(kpi.id) &&
      item?.eventKey === hasilKPI.eventKey,
  );

  if (sudahAda) return null;

  const sekarang = new Date().toISOString();
  const tanggalPencapaian =
    hasilKPI.tanggalPencapaian || sekarang.slice(0, 10);

  return {
    eventKey: hasilKPI.eventKey,
    event: hasilKPI.kodeStatus,
    status: hasilKPI.status,
    namaKPI: hasilKPI.nama,
    bidang: hasilKPI.bidang,
    periode: hasilKPI.periode,
    tahun: hasilKPI.tahun,
    target: hasilKPI.target,
    realisasi: hasilKPI.realisasi,
    persentase: hasilKPI.persentase,
    satuan: hasilKPI.satuan,
    tanggalPencapaian,
    tanggal: sekarang,
    createdAt: sekarang,
  };
};

/**
 * Menghitung satu atau beberapa KPI sekaligus.
 */
export const hitungDaftarKPI = (
  daftarKPI = [],
  context = {},
  options = {},
) =>
  (Array.isArray(daftarKPI) ? daftarKPI : []).map((kpi) =>
    hitungKPI(kpi, context, options),
  );

/**
 * Alias eksplisit agar pemanggil dapat menggunakan nama yang deskriptif.
 */
export const hitungTargetDanRealisasiKPI = hitungKPI;

export default hitungKPI;
