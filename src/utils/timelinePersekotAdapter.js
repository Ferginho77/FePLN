
export const TIMELINE_BIDANG_KEY = {
  PENGADAAN: "pengadaanByProject",
  ROW: "rowByProject",
  SERTIFIKASI: "sertifikasiByProject",
  PERIZINAN: "perizinanByProject",
};

export const angkaAman = (value) => {
  const angka = Number(value);
  return Number.isFinite(angka) ? angka : 0;
};

const normalisasiId = (value) => {
  if (value === null || value === undefined || value === "") {
    return "";
  }

  return String(value);
};

const normalisasiBidangKey = (bidangKey) => {
  const key = normalisasiId(bidangKey).trim().toLowerCase();

  const alias = {
    pengadaan: "pengadaan",
    pengadaanbyproject: "pengadaan",
    row: "row",
    kompensasi: "row",
    "kompensasi-row": "row",
    rowbyproject: "row",
    sertifikasi: "sertifikasi",
    sertifikasibyproject: "sertifikasi",
    perizinan: "perizinan",
    perizinanbyproject: "perizinan",
  };

  return alias[key] || key;
};

const normalisasiStatus = (value) =>
  normalisasiId(value).trim().toUpperCase();

export const buatKeyTimeline = ({
  projectId,
  bidangKey,
  permitId = null,
  stageId,
}) =>
  JSON.stringify([
    normalisasiId(projectId),
    normalisasiBidangKey(bidangKey),
    normalisasiId(permitId),
    normalisasiId(stageId),
  ]);

export const inisialisasiBaselineTimeline = ({
  projectId,
  bidangKey,
  permitId = null,
  tahapan = [],
  baselineByKey = [],
}) => {
  const baseline = Array.isArray(baselineByKey)
    ? [...baselineByKey]
    : [];

  const keyTersedia = new Set(
    baseline.filter(Boolean).map((item) => item.key)
  );

  let berubah = false;

  (Array.isArray(tahapan) ? tahapan : []).forEach((tahap) => {
    if (
      tahap?.id === null ||
      tahap?.id === undefined ||
      tahap?.id === ""
    ) {
      return;
    }

    const key = buatKeyTimeline({
      projectId,
      bidangKey,
      permitId,
      stageId: tahap.id,
    });

    if (keyTersedia.has(key)) return;

    baseline.push({
      key,
      projectId: normalisasiId(projectId),
      bidangKey: normalisasiBidangKey(bidangKey),
      permitId: normalisasiId(permitId) || null,
      stageId: tahap.id,
      manualBudget: angkaAman(tahap.anggaranRencana),
      manualRealization: angkaAman(tahap.anggaranRealisasi),
      createdAt: new Date().toISOString(),
    });

    keyTersedia.add(key);
    berubah = true;
  });

  return berubah ? baseline : baselineByKey;
};

export const ambilBaselineTimeline = ({
  projectId,
  bidangKey,
  permitId = null,
  stageId,
  baselineByKey = [],
  tahap = null,
}) => {
  const key = buatKeyTimeline({
    projectId,
    bidangKey,
    permitId,
    stageId,
  });

  const baseline = (
    Array.isArray(baselineByKey) ? baselineByKey : []
  ).find((item) => item?.key === key);

  if (baseline) {
    return {
      manualBudget: angkaAman(baseline.manualBudget),
      manualRealization: angkaAman(
        baseline.manualRealization
      ),
    };
  }

  return {
    manualBudget: angkaAman(tahap?.anggaranRencana),
    manualRealization: angkaAman(
      tahap?.anggaranRealisasi
    ),
  };
};

// Transaksi yang dihapus, dibatalkan, atau ditolak
// tidak boleh memberikan kontribusi pada Timeline.
export const isPersekotAktif = (entry) => {
  if (!entry) return false;

  if (entry.isDeleted === true || entry.deletedAt) {
    return false;
  }

  // approvalStatus merupakan sumber status persetujuan
  // pada struktur transaksi Persekot Dinas saat ini.
  //
  // statusPersekot dan status tetap dibaca untuk
  // menjaga kompatibilitas dengan data sebelumnya.
  const daftarStatus = [
    entry.approvalStatus,
    entry.statusPersekot,
    entry.status,
  ]
    .map(normalisasiStatus)
    .filter(Boolean);

  const statusTidakAktif = [
    "DELETED",
    "DIBATALKAN",
    "DIBATALKAN_ADMIN",
    "REJECTED",
  ];

  return !daftarStatus.some((status) =>
    statusTidakAktif.includes(status)
  );
};

// Data lama tanpa properti digunakan tetap dianggap digunakan.
export const isIzinDigunakan = (izin) =>
  izin?.digunakan !== false;

export const ambilPersekotTahapan = ({
  persekotEntries = [],
  projectId,
  bidangKey,
  permitId = null,
  stageId,
  izinDigunakan = true,
}) => {
  const bidangCanonical = normalisasiBidangKey(bidangKey);

  if (
    bidangCanonical === "perizinan" &&
    izinDigunakan === false
  ) {
    return [];
  }

  return (
    Array.isArray(persekotEntries) ? persekotEntries : []
  ).filter((entry) => {
    if (!isPersekotAktif(entry)) return false;

    return (
      normalisasiId(entry.projectId) ===
        normalisasiId(projectId) &&
      normalisasiBidangKey(entry.bidangKey) ===
        bidangCanonical &&
      normalisasiId(entry.stageId) ===
        normalisasiId(stageId) &&
      normalisasiId(entry.permitId) ===
        normalisasiId(permitId)
    );
  });
};

export const hitungAnggaranTahapan = ({
  projectId,
  bidangKey,
  permitId = null,
  tahapan = [],
  baselineByKey = [],
  persekotEntries = [],
  izinDigunakan = true,
}) => {
  const bidangCanonical = normalisasiBidangKey(bidangKey);

  const bolehHitungPersekot =
    bidangCanonical !== "perizinan" ||
    izinDigunakan !== false;

  return (Array.isArray(tahapan) ? tahapan : []).map(
    (tahap) => {
      const baseline = ambilBaselineTimeline({
        projectId,
        bidangKey,
        permitId,
        stageId: tahap.id,
        baselineByKey,
        tahap,
      });

      const transaksi = bolehHitungPersekot
        ? ambilPersekotTahapan({
            persekotEntries,
            projectId,
            bidangKey,
            permitId,
            stageId: tahap.id,
            izinDigunakan,
          })
        : [];

      const totalBudgetPersekot = transaksi.reduce(
        (total, entry) =>
          total + angkaAman(entry.budgetAmount),
        0
      );

      const totalRealisasiPersekot = transaksi.reduce(
        (total, entry) =>
          total + angkaAman(entry.realizationAmount),
        0
      );

      const anggaranRencana =
        baseline.manualBudget + totalBudgetPersekot;

      const anggaranRealisasi =
        baseline.manualRealization +
        totalRealisasiPersekot;

      return {
        ...tahap,
        anggaranRencana,
        anggaranRealisasi,
        kontribusiPersekot: {
          budgetAmount: totalBudgetPersekot,
          realizationAmount: totalRealisasiPersekot,
          jumlahTransaksi: transaksi.length,
        },
        selisih: anggaranRencana - anggaranRealisasi,
      };
    }
  );
};

export const hitungAnggaranSeluruhTahapan = (args) =>
  hitungAnggaranTahapan(args);

export const hitungRingkasanAnggaranTimeline = ({
  tahapan = [],
  izinDigunakan = true,
}) => {
  if (izinDigunakan === false) {
    return {
      totalRencana: 0,
      totalRealisasi: 0,
      totalSelisih: 0,
      totalKontribusiPersekot: 0,
      totalRealisasiPersekot: 0,
      jumlahTransaksiPersekot: 0,
    };
  }

  const daftarTahapan = Array.isArray(tahapan)
    ? tahapan
    : [];

  const totalRencana = daftarTahapan.reduce(
    (total, item) =>
      total + angkaAman(item.anggaranRencana),
    0
  );

  const totalRealisasi = daftarTahapan.reduce(
    (total, item) =>
      total + angkaAman(item.anggaranRealisasi),
    0
  );

  const totalKontribusiPersekot = daftarTahapan.reduce(
    (total, item) =>
      total +
      angkaAman(item.kontribusiPersekot?.budgetAmount),
    0
  );

  const totalRealisasiPersekot = daftarTahapan.reduce(
    (total, item) =>
      total +
      angkaAman(
        item.kontribusiPersekot?.realizationAmount
      ),
    0
  );

  const jumlahTransaksiPersekot = daftarTahapan.reduce(
    (total, item) =>
      total +
      angkaAman(
        item.kontribusiPersekot?.jumlahTransaksi
      ),
    0
  );

  return {
    totalRencana,
    totalRealisasi,
    totalSelisih: totalRencana - totalRealisasi,
    totalKontribusiPersekot,
    totalRealisasiPersekot,
    jumlahTransaksiPersekot,
  };
};
