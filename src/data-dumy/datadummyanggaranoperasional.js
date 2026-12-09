
/* =========================================================
   1. KONSTANTA STATUS
========================================================= */

export const STATUS_RENCANA = {
  DRAFT: "DRAFT",
  READY: "READY",
  REVISION_DRAFT: "REVISION_DRAFT",
  REVISION_WAITING: "REVISION_WAITING",
  REVISION_CONFIRMED: "REVISION_CONFIRMED",
};

export const STATUS_DEADLINE = {
  ON_TIME: "ON_TIME",
  OVERDUE: "OVERDUE",
};

export const STATUS_TINDAK_LANJUT = {
  PENDING: "PENDING",
  IN_PERSEKOT: "IN_PERSEKOT",
  COMPLETED: "COMPLETED",
};

export const STATUS_REALISASI = {
  NONE: "NONE",
  PARTIAL: "PARTIAL",
  FULL: "FULL",
};

export const STATUS_APPROVAL = {
  NOT_SUBMITTED: "NOT_SUBMITTED",
  WAITING_APPROVAL: "WAITING_APPROVAL",
  APPROVED: "APPROVED",
  REJECTED: "REJECTED",
};

export const STATUS_PERSEKOT = {
  NOT_REALIZED: "NOT_REALIZED",
  PARTIAL: "PARTIAL",
  READY_TO_SUBMIT: "READY_TO_SUBMIT",
  WAITING_APPROVAL: "WAITING_APPROVAL",
  REJECTED: "REJECTED",
  COMPLETED: "COMPLETED",
};

export const APPROVAL_ROLE = {
  ADMIN: "ADMIN",
};

export const BUDGET_LEAD_DAYS = 21;


/* =========================================================
   2. HELPER TANGGAL DAN PERHITUNGAN
========================================================= */

// Menghindari pergeseran tanggal akibat timezone.
export const parseTanggalLokal = (tanggal) => {
  if (!tanggal) return null;

  const [tahun, bulan, hari] = String(tanggal)
    .slice(0, 10)
    .split("-")
    .map(Number);

  if (!tahun || !bulan || !hari) return null;

  return new Date(tahun, bulan - 1, hari);
};

// Mengubah Date menjadi format YYYY-MM-DD.
export const formatTanggalLokal = (tanggal) => {
  if (
    !(tanggal instanceof Date) ||
    Number.isNaN(tanggal.getTime())
  ) {
    return null;
  }

  const tahun = tanggal.getFullYear();
  const bulan = String(tanggal.getMonth() + 1).padStart(2, "0");
  const hari = String(tanggal.getDate()).padStart(2, "0");

  return `${tahun}-${bulan}-${hari}`;
};

// Batas konfirmasi adalah H-21 dari tanggal kegiatan.
export const hitungDeadlineKonfirmasi = (activityDate) => {
  const tanggal = parseTanggalLokal(activityDate);

  if (!tanggal) return null;

  tanggal.setDate(tanggal.getDate() - BUDGET_LEAD_DAYS);

  return formatTanggalLokal(tanggal);
};

// Menentukan status deadline berdasarkan tanggal pemeriksaan.
export const hitungStatusDeadline = (
  activityDate,
  referenceDate = new Date()
) => {
  const deadline = parseTanggalLokal(
    hitungDeadlineKonfirmasi(activityDate)
  );

  const pembanding = parseTanggalLokal(
    formatTanggalLokal(referenceDate)
  );

  if (!deadline || !pembanding) return null;

  return pembanding.getTime() > deadline.getTime()
    ? STATUS_DEADLINE.OVERDUE
    : STATUS_DEADLINE.ON_TIME;
};

// Menghitung total estimasi seluruh aktivitas dalam satu rencana.
export const hitungTotalEstimasi = (items = []) =>
  items.reduce(
    (total, item) =>
      total + Math.max(0, Number(item.estimatedBudget) || 0),
    0
  );

// Menentukan status realisasi transaksi.
export const hitungStatusRealisasi = (
  budgetAmount,
  realizationAmount
) => {
  const anggaran = Math.max(0, Number(budgetAmount) || 0);
  const realisasi = Math.max(0, Number(realizationAmount) || 0);

  if (realisasi === 0) return STATUS_REALISASI.NONE;
  if (realisasi < anggaran) return STATUS_REALISASI.PARTIAL;

  return STATUS_REALISASI.FULL;
};

// Status transaksi mempertimbangkan realisasi dan approval.
export const hitungStatusPersekot = (entry) => {
  if (!entry || entry.deletedAt) return null;

  if (entry.approvalStatus === STATUS_APPROVAL.APPROVED) {
    return STATUS_PERSEKOT.COMPLETED;
  }

  if (entry.approvalStatus === STATUS_APPROVAL.REJECTED) {
    return STATUS_PERSEKOT.REJECTED;
  }

  if (
    entry.approvalStatus === STATUS_APPROVAL.WAITING_APPROVAL
  ) {
    return STATUS_PERSEKOT.WAITING_APPROVAL;
  }

  if (entry.realizationStatus === STATUS_REALISASI.FULL) {
    return STATUS_PERSEKOT.READY_TO_SUBMIT;
  }

  if (entry.realizationStatus === STATUS_REALISASI.PARTIAL) {
    return STATUS_PERSEKOT.PARTIAL;
  }

  return STATUS_PERSEKOT.NOT_REALIZED;
};


/* =========================================================
   3. DATA RENCANA ANGGARAN BULANAN
========================================================= */

export const MONTHLY_BUDGET_PLANS = [
  {
    id: "RA-2026-12",

    month: 12,
    year: 2026,

    // DRAFT karena dua aktivitas dummy belum memiliki
    // referensi proyek, bidang, dan tahapan yang lengkap.
    status: STATUS_RENCANA.DRAFT,

    version: 1,

    totalEstimatedBudget: 35000000,
    totalActivities: 3,

    createdAt: "2026-11-20T09:00:00.000+07:00",
    updatedAt: "2026-12-09T13:00:00.000+07:00",

    confirmedAt: null,
    confirmedBy: null,

    revisionHistory: [],
  },
];


/* =========================================================
   4. DATA AKTIVITAS RENCANA ANGGARAN
========================================================= */

export const MONTHLY_BUDGET_ITEMS = [
  {
    id: "RAI-2026-001",
    planId: "RA-2026-12",

    activityName: "Pengukuran dan Pematokan Lokasi",
    description:
      "Kegiatan pengukuran dan pematokan lokasi pekerjaan proyek.",

    // Referensi proyek.
    projectId: "DUMMY-001",
    projectName: "GI 150 kV Bandung Selatan",
    projectType: "GI",

    // Referensi bidang.
    bidangKey: "pengadaan",
    bidangName: "Pengadaan Tanah",

    // Referensi izin hanya digunakan untuk Perizinan.
    permitId: null,
    permitName: null,

    // ID tahapan sesuai Timeline Pengadaan Tanah.
    stageId: 4,
    stageName: "Pengukuran",

    activityDate: "2026-12-28",
    confirmationDeadline: "2026-12-07",

    estimatedBudget: 15000000,

    deadlineStatus: STATUS_DEADLINE.ON_TIME,
    followUpStatus: STATUS_TINDAK_LANJUT.IN_PERSEKOT,

    persekotId: "PD-2026-001",

    createdAt: "2026-11-20T09:10:00.000+07:00",
    updatedAt: "2026-12-01T10:00:00.000+07:00",
  },

  {
    id: "RAI-2026-002",
    planId: "RA-2026-12",

    activityName: "Sosialisasi kepada Masyarakat",
    description:
      "Koordinasi dan sosialisasi rencana kegiatan kepada masyarakat setempat.",

    // Belum dipetakan. Harus dipilih melalui form aplikasi.
    projectId: null,
    projectName: "",
    projectType: "",

    bidangKey: null,
    bidangName: "",

    permitId: null,
    permitName: null,

    stageId: null,
    stageName: "",

    activityDate: "2026-12-18",
    confirmationDeadline: "2026-11-27",

    estimatedBudget: 12000000,

    deadlineStatus: STATUS_DEADLINE.OVERDUE,
    followUpStatus: STATUS_TINDAK_LANJUT.PENDING,

    persekotId: null,

    createdAt: "2026-11-20T09:15:00.000+07:00",
    updatedAt: "2026-12-09T13:00:00.000+07:00",
  },

  {
    id: "RAI-2026-003",
    planId: "RA-2026-12",

    activityName: "Survey Lapangan",
    description:
      "Pelaksanaan survey lapangan untuk kebutuhan persiapan pekerjaan.",

    // Belum dipetakan. Harus dipilih melalui form aplikasi.
    projectId: null,
    projectName: "",
    projectType: "",

    bidangKey: null,
    bidangName: "",

    permitId: null,
    permitName: null,

    stageId: null,
    stageName: "",

    activityDate: "2026-12-30",
    confirmationDeadline: "2026-12-09",

    estimatedBudget: 8000000,

    deadlineStatus: STATUS_DEADLINE.ON_TIME,
    followUpStatus: STATUS_TINDAK_LANJUT.PENDING,

    persekotId: null,

    createdAt: "2026-11-20T09:20:00.000+07:00",
    updatedAt: "2026-12-09T13:00:00.000+07:00",
  },
];


/* =========================================================
   5. DATA TRANSAKSI PERSEKOT DINAS
========================================================= */

export const PERSEKOT_ENTRIES = [
  {
    id: "PD-2026-001",

    monthlyPlanId: "RA-2026-12",
    monthlyItemId: "RAI-2026-001",

    // Mengunci versi RA yang menjadi referensi transaksi.
    planVersion: 1,

    // Referensi proyek.
    projectId: "DUMMY-001",
    projectName: "GI 150 kV Bandung Selatan",
    projectType: "GI",

    // Referensi bidang.
    bidangKey: "pengadaan",
    bidangName: "Pengadaan Tanah",

    // Referensi izin.
    permitId: null,
    permitName: null,

    // Referensi tahapan Timeline.
    stageId: 4,
    stageName: "Pengukuran",

    durationDays: 7,

    // Nilai rencana berasal dari aktivitas RA.
    budgetAmount: 15000000,

    // Nilai realisasi Persekot.
    realizationAmount: 15000000,

    realizationStatus: STATUS_REALISASI.FULL,
    approvalStatus: STATUS_APPROVAL.WAITING_APPROVAL,

    submittedAt: "2026-12-05T09:00:00.000+07:00",

    approvedAt: null,
    approvedBy: null,
    approvalNote: "",

    createdAt: "2026-12-03T09:00:00.000+07:00",
    updatedAt: "2026-12-05T09:00:00.000+07:00",

    deletedAt: null,
    deletedBy: null,
    deletionReason: "",
  },
];


/* =========================================================
   6. DATA DASAR FINANSIAL TIMELINE
========================================================= */

export const TIMELINE_BUDGET_BASE = [];


/* =========================================================
   7. RIWAYAT APPROVAL
========================================================= */

export const PERSEKOT_APPROVAL_HISTORY = [];


/* =========================================================
   8. AUDIT PENGHAPUSAN PERSEKOT
========================================================= */

export const PERSEKOT_AUDIT_LOGS = [];


/* =========================================================
   9. DATA UTAMA ANGGARAN OPERASIONAL
========================================================= */

export const DATA_DUMMY_ANGGARAN_OPERASIONAL = {
  version: 2,

  budgetLeadDays: BUDGET_LEAD_DAYS,

  monthlyBudgetPlans: MONTHLY_BUDGET_PLANS,
  monthlyBudgetItems: MONTHLY_BUDGET_ITEMS,

  persekotEntries: PERSEKOT_ENTRIES,

  timelineBudgetBase: TIMELINE_BUDGET_BASE,

  approvalHistory: PERSEKOT_APPROVAL_HISTORY,
  auditLogs: PERSEKOT_AUDIT_LOGS,
};


/* =========================================================
   10. HELPER PENCARIAN DATA
========================================================= */

// Mengambil rencana bulanan berdasarkan bulan dan tahun.
export const getMonthlyBudgetPlan = (
  month,
  year,
  plans = MONTHLY_BUDGET_PLANS
) =>
  plans.find(
    (plan) =>
      Number(plan.month) === Number(month) &&
      Number(plan.year) === Number(year)
  ) || null;


// Mengambil aktivitas berdasarkan ID rencana.
export const getMonthlyBudgetItems = (
  planId,
  items = MONTHLY_BUDGET_ITEMS
) =>
  items.filter((item) => item.planId === planId);


// Mengambil transaksi aktif berdasarkan ID aktivitas RA.
export const getPersekotByMonthlyItem = (
  monthlyItemId,
  entries = PERSEKOT_ENTRIES
) =>
  entries.find(
    (entry) =>
      entry.monthlyItemId === monthlyItemId &&
      !entry.deletedAt &&
      entry.approvalStatus !== STATUS_APPROVAL.REJECTED
  ) || null;


// Mengambil transaksi berdasarkan proyek.
export const getPersekotByProject = (
  projectId,
  entries = PERSEKOT_ENTRIES
) =>
  entries.filter(
    (entry) =>
      String(entry.projectId) === String(projectId) &&
      !entry.deletedAt &&
      entry.approvalStatus !== STATUS_APPROVAL.REJECTED
  );


/* =========================================================
   11. HELPER VALIDASI ATURAN BISNIS
========================================================= */

// Memastikan satu aktivitas RA tidak memiliki lebih dari
// satu transaksi PD aktif.
export const validasiSatuPersekotPerAktivitas = (
  monthlyItemId,
  entries = PERSEKOT_ENTRIES
) => {
  const transaksiAktif = entries.filter(
    (entry) =>
      entry.monthlyItemId === monthlyItemId &&
      !entry.deletedAt &&
      entry.approvalStatus !== STATUS_APPROVAL.REJECTED
  );

  return transaksiAktif.length === 0;
};


// Memastikan aktivitas berasal dari rencana yang sudah dikonfirmasi
export const validasiRencanaSiapPersekot = (
  planId,
  plans = MONTHLY_BUDGET_PLANS,
  items = MONTHLY_BUDGET_ITEMS
) => {
  const plan = plans.find((item) => item.id === planId);

  if (!plan) return false;

  const statusSiap = [
    STATUS_RENCANA.READY,
    STATUS_RENCANA.REVISION_CONFIRMED,
  ].includes(plan.status);

  if (!statusSiap) return false;

  const aktivitas = items.filter(
    (item) => item.planId === planId
  );

  if (aktivitas.length === 0) return false;

  return aktivitas.every((item) =>
    validasiReferensiTimeline(item)
  );
};



// Memastikan identitas aktivitas memiliki referensi Timeline valid.
export const validasiReferensiTimeline = (entry) => {
  if (!entry) return false;

  const projectId = String(entry.projectId || "").trim();
  const bidangKey = String(entry.bidangKey || "").trim();
  const stageId = entry.stageId;

  if (!projectId || !bidangKey) return false;

  if (
    stageId === null ||
    stageId === undefined ||
    String(stageId).trim() === ""
  ) {
    return false;
  }

  const bidangValid = [
    "pengadaan",
    "row",
    "sertifikasi",
    "perizinan",
  ].includes(bidangKey);

  if (!bidangValid) return false;

  // Perizinan wajib memiliki identitas izin.
  if (
    bidangKey === "perizinan" &&
    !String(entry.permitId || "").trim()
  ) {
    return false;
  }

  // Bidang lain tidak menggunakan identitas izin.
  if (
    bidangKey !== "perizinan" &&
    entry.permitId
  ) {
    return false;
  }

  return true;
};


// Memastikan seluruh aktivitas dalam rencana
// memiliki referensi Timeline yang lengkap.
export const validasiSeluruhReferensiAktivitas = (
  planId,
  items = MONTHLY_BUDGET_ITEMS
) => {
  const aktivitas = items.filter(
    (item) => item.planId === planId
  );

  if (aktivitas.length === 0) return false;

  return aktivitas.every((item) =>
    validasiReferensiTimeline(item)
  );
};


// Memastikan realisasi tidak melebihi anggaran.
export const validasiNilaiPersekot = (
  budgetAmount,
  realizationAmount
) => {
  const anggaran = Number(budgetAmount);
  const realisasi = Number(realizationAmount);

  if (
    !Number.isFinite(anggaran) ||
    !Number.isFinite(realisasi)
  ) {
    return false;
  }

  if (anggaran < 0 || realisasi < 0) return false;

  return realisasi <= anggaran;
};


// Memastikan satu bulan hanya mempunyai satu rencana.
export const validasiSatuRencanaPerBulan = (
  month,
  year,
  plans = MONTHLY_BUDGET_PLANS
) => {
  const jumlah = plans.filter(
    (plan) =>
      Number(plan.month) === Number(month) &&
      Number(plan.year) === Number(year)
  ).length;

  return jumlah === 0;
};
