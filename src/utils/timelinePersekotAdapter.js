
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
}) => {
  return JSON.stringify([
    normalisasiId(projectId),
    normalisasiBidangKey(bidangKey),
    normalisasiId(permitId),
    normalisasiId(stageId),
  ]);
};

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

export const isPersekotAktif = (entry) => {
  if (!entry) return false;
  if (entry.isDeleted === true || entry.deletedAt) return false;

  const status = normalisasiStatus(
    entry.statusPersekot || entry.status
  );

  return ![
    "DELETED",
    "DIBATALKAN",
    "DIBATALKAN_ADMIN",
  ].includes(status);
};

export const isIzinDigunakan = (izin) =>
  izin?.digunakan === true;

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
    izinDigunakan !== true
  ) {
    return [];
  }

  return (
    Array.isArray(persekotEntries) ? persekotEntries : []
  ).filter((entry) => {
    if (!isPersekotAktif(entry)) return false;

    const projectSama =
      normalisasiId(entry.projectId) ===
      normalisasiId(projectId);

    const bidangSama =
      normalisasiBidangKey(entry.bidangKey) ===
      bidangCanonical;

    const tahapanSama =
      normalisasiId(entry.stageId) ===
      normalisasiId(stageId);

    const izinSama =
      normalisasiId(entry.permitId) ===
      normalisasiId(permitId);

    return (
      projectSama &&
      bidangSama &&
      tahapanSama &&
      izinSama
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
    izinDigunakan === true;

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

      const persekotTahapan = bolehHitungPersekot
        ? ambilPersekotTahapan({
            persekotEntries,
            projectId,
            bidangKey,
            permitId,
            stageId: tahap.id,
            izinDigunakan,
          })
        : [];

      const totalBudgetPersekot = persekotTahapan.reduce(
        (total, entry) =>
          total + angkaAman(entry.budgetAmount),
        0
      );

      const totalRealisasiPersekot =
        persekotTahapan.reduce(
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
          jumlahTransaksi: persekotTahapan.length,
        },
        selisih: anggaranRencana - anggaranRealisasi,
      };
    }
  );
};

export const hitungAnggaranSeluruhTahapan = ({
  projectId,
  bidangKey,
  permitId = null,
  tahapan = [],
  baselineByKey = [],
  persekotEntries = [],
  izinDigunakan = true,
}) => {
  return hitungAnggaranTahapan({
    projectId,
    bidangKey,
    permitId,
    tahapan,
    baselineByKey,
    persekotEntries,
    izinDigunakan,
  });
};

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
