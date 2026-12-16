
import { useMemo, useState } from "react";
import { createPortal } from "react-dom";
import {
  CalendarDays,
  Plus,
  Eye,
  Pencil,
  Lock,
  Clock3,
  AlertTriangle,
  Check,
  ChevronRight,
  Trash2,
  X,
} from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";

import { useProjectData } from "../../../context/ProjectDataContext";
import { useNotifikasi } from "../../notifikasi/NotifikasiProvider";

import FormRencanaBulanan from "./FormRencanaBulanan";
import DetailRencanaBulanan from "./DetailRencanaBulanan";
import KonfirmasiRencana from "./KonfirmasiRencana";
import OverviewAnggaran from "./navigasi/OverviewAnggaran";

import {
  validasiReferensiTimeline,
} from "../../../data-dumy/datadummyanggaranoperasional";

const RUPIAH = (value) =>
  new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(Number(value) || 0);

const BULAN = [
  "Januari",
  "Februari",
  "Maret",
  "April",
  "Mei",
  "Juni",
  "Juli",
  "Agustus",
  "September",
  "Oktober",
  "November",
  "Desember",
];

const NAMA_BULAN = (month, year) =>
  `${BULAN[Number(month) - 1] || "—"} ${year || ""}`;

const STATUS = {
  DRAFT: {
    label: "Belum Siap",
    className:
      "bg-amber-50 text-amber-700 dark:bg-amber-500/10 dark:text-amber-300",
  },
  READY: {
    label: "Anggaran Siap",
    className:
      "bg-emerald-50 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-300",
  },
  REVISION_DRAFT: {
    label: "Draft Revisi",
    className:
      "bg-orange-50 text-orange-700 dark:bg-orange-500/10 dark:text-orange-300",
  },
  REVISION_WAITING: {
    label: "Menunggu Konfirmasi",
    className:
      "bg-amber-50 text-amber-700 dark:bg-amber-500/10 dark:text-amber-300",
  },
  REVISION_CONFIRMED: {
    label: "Revisi Siap",
    className:
      "bg-blue-50 text-blue-700 dark:bg-blue-500/10 dark:text-blue-300",
  },
};

const dapatDiedit = (plan) =>
  ["DRAFT", "REVISION_DRAFT"].includes(
    String(plan?.status || "").toUpperCase(),
  );

const sudahDikonfirmasi = (plan) =>
  ["READY", "REVISION_CONFIRMED"].includes(
    String(plan?.status || "").toUpperCase(),
  );

const hitungTotal = (items = []) =>
  items.reduce(
    (total, item) =>
      total + Math.max(0, Number(item.estimatedBudget) || 0),
    0,
  );

const tanggalLokal = (value) => {
  if (!value) return null;

  const [year, month, day] = String(value)
    .slice(0, 10)
    .split("-")
    .map(Number);

  if (!year || !month || !day) return null;

  return new Date(year, month - 1, day);
};

const formatTanggal = (value) => {
  const date = tanggalLokal(value);

  if (!date) return "Belum ditentukan";

  return date.toLocaleDateString("id-ID", {
    day: "2-digit",
    month: "long",
    year: "numeric",
  });
};

const batasPersiapanLewat = (value) => {
  const deadline = tanggalLokal(value);

  if (!deadline) return false;

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  return today > deadline;
};

function StatusBadge({ status }) {
  const config =
    STATUS[String(status || "").toUpperCase()] || STATUS.DRAFT;

  return (
    <span
      className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-1 text-[10px] font-semibold ${config.className}`}
    >
      {sudahDikonfirmasi({ status }) ? (
        <Check size={11} />
      ) : (
        <Clock3 size={11} />
      )}
      {config.label}
    </span>
  );
}

function buatIdRencana(month, year, existingPlans) {
  const dasar = `RA-${year}-${String(month).padStart(2, "0")}`;

  if (!existingPlans.some((item) => item.id === dasar)) {
    return dasar;
  }

  let nomor = 2;

  while (
    existingPlans.some(
      (item) => item.id === `${dasar}-${nomor}`,
    )
  ) {
    nomor += 1;
  }

  return `${dasar}-${nomor}`;
}

function buatIdAktivitas(year, existingItems, reservedIds = []) {
  const prefix = `RAI-${year}-`;

  const nomorTerbesar = [
    ...existingItems.map((item) => item.id),
    ...reservedIds,
  ].reduce((max, id) => {
    if (!String(id || "").startsWith(prefix)) return max;

    const nomor = Number(String(id).slice(prefix.length));

    return Number.isFinite(nomor)
      ? Math.max(max, nomor)
      : max;
  }, 0);

  return `${prefix}${String(nomorTerbesar + 1).padStart(3, "0")}`;
}

// ============================================================
// KARTU RENCANA
// ============================================================

function KartuRencana({
  plan,
  activities,
  onDetail,
  onEdit,
  onDelete,
  onConfirm,
}) {
  const locked = sudahDikonfirmasi(plan);
  const total = hitungTotal(activities);
  const terlambat = batasPersiapanLewat(plan.preparationDate);

  return (
    <article className="overflow-hidden rounded-xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
      <div className="flex flex-wrap items-start justify-between gap-3 px-4 py-4 sm:px-5">
        <div className="flex min-w-0 items-start gap-3">
          <span
            className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ${
              locked
                ? "bg-emerald-50 text-emerald-600 dark:bg-emerald-500/10 dark:text-emerald-300"
                : "bg-blue-50 text-[#216A9A] dark:bg-blue-500/10 dark:text-blue-300"
            }`}
          >
            {locked ? (
              <Check size={18} />
            ) : (
              <CalendarDays size={18} />
            )}
          </span>

          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">
                Anggaran Operasional{" "}
                {NAMA_BULAN(plan.month, plan.year)}
              </h3>

              <StatusBadge status={plan.status} />
            </div>

            <p className="mt-1 text-xs text-slate-500">
              {activities.length} aktivitas · Total kebutuhan{" "}
              <strong className="font-bold text-slate-700 dark:text-slate-200">
                {RUPIAH(total)}
              </strong>
            </p>

            <div
              className={`mt-2 inline-flex flex-wrap items-center gap-1.5 text-[10px] font-medium ${
                terlambat && !locked
                  ? "text-red-600 dark:text-red-300"
                  : "text-slate-500 dark:text-slate-400"
              }`}
            >
              {terlambat && !locked ? (
                <AlertTriangle size={12} />
              ) : (
                <CalendarDays size={12} />
              )}

              Batas persiapan: {formatTanggal(plan.preparationDate)}

              {terlambat && !locked && " · Terlewati"}
            </div>

            {locked && (
              <p className="mt-1.5 inline-flex items-center gap-1 text-[10px] text-emerald-700 dark:text-emerald-300">
                <Lock size={11} />
                Rencana telah dikonfirmasi dan dikunci
              </p>
            )}
          </div>
        </div>

        <div className="flex w-full flex-wrap items-center gap-2 sm:w-auto sm:justify-end">
          <button
            type="button"
            onClick={onDetail}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-2 text-[11px] font-semibold text-slate-600 transition hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
          >
            <Eye size={13} />
            Detail
          </button>

          {dapatDiedit(plan) && (
            <>
              <button
                type="button"
                onClick={onEdit}
                className="inline-flex items-center gap-1.5 rounded-lg border border-blue-200 px-3 py-2 text-[11px] font-semibold text-[#216A9A] transition hover:bg-blue-50 dark:border-blue-900/50 dark:text-blue-300 dark:hover:bg-blue-500/10"
              >
                <Pencil size={13} />
                Edit
              </button>

              {/* AKSI HAPUS RENCANA */}
              <button
                type="button"
                onClick={onDelete}
                className="inline-flex items-center gap-1.5 rounded-lg border border-red-200 px-3 py-2 text-[11px] font-semibold text-red-600 transition hover:bg-red-50 dark:border-red-900/50 dark:text-red-300 dark:hover:bg-red-500/10"
              >
                <Trash2 size={13} />
                Hapus
              </button>

              <button
                type="button"
                onClick={onConfirm}
                disabled={activities.length === 0}
                className="inline-flex items-center gap-1.5 rounded-lg bg-[#216A9A] px-3 py-2 text-[11px] font-bold text-white transition hover:bg-[#18577F] disabled:cursor-not-allowed disabled:opacity-40"
              >
                <Check size={13} />
                Tandai Anggaran Siap
              </button>
            </>
          )}
        </div>
      </div>

      {activities.length > 0 && (
        <div className="border-t border-slate-100 bg-slate-50/70 px-4 py-3 dark:border-slate-800 dark:bg-slate-950/30 sm:px-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="text-[10px] font-bold uppercase tracking-wide text-slate-400">
              Ringkasan aktivitas
            </p>

            <button
              type="button"
              onClick={onDetail}
              className="inline-flex items-center gap-1 text-[10px] font-semibold text-[#216A9A] hover:underline"
            >
              Lihat seluruh aktivitas
              <ChevronRight size={12} />
            </button>
          </div>

          <div className="mt-2 grid gap-2 sm:grid-cols-2">
            {activities.slice(0, 4).map((activity) => (
              <div
                key={activity.id}
                className="flex min-w-0 items-start justify-between gap-3 rounded-lg border border-slate-100 bg-white px-3 py-2 dark:border-slate-800 dark:bg-slate-900"
              >
                <div className="min-w-0">
                  <p className="truncate text-[11px] font-semibold text-slate-700 dark:text-slate-200">
                    {activity.stageName ||
                      activity.activityName ||
                      "Aktivitas tanpa nama"}
                  </p>

                  <p className="mt-0.5 truncate text-[10px] text-slate-400">
                    {activity.bidangName ||
                      activity.bidangKey ||
                      "Bidang"}
                    {activity.permitName
                      ? ` · ${activity.permitName}`
                      : ""}
                  </p>
                </div>

                <span className="shrink-0 text-[10px] font-semibold text-slate-600 dark:text-slate-300">
                  {RUPIAH(activity.estimatedBudget)}
                </span>
              </div>
            ))}
          </div>

          {activities.length > 4 && (
            <p className="mt-2 text-[10px] text-slate-400">
              +{activities.length - 4} aktivitas lainnya.
            </p>
          )}
        </div>
      )}
    </article>
  );
}

// ============================================================
// POPUP KONFIRMASI HAPUS RENCANA
// ============================================================

function PopupHapusRencana({
  plan,
  onCancel,
  onConfirm,
}) {
  if (!plan) return null;

  return createPortal(
    <motion.div
      className="fixed inset-0 z-[2147483004] flex items-center justify-center bg-slate-950/65 p-4 backdrop-blur-sm"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) {
          onCancel();
        }
      }}
    >
      <motion.div
        initial={{ opacity: 0, y: 14, scale: 0.97 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: 10, scale: 0.98 }}
        className="w-full max-w-sm overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl dark:border-slate-700 dark:bg-slate-900"
      >
        <div className="flex items-start gap-3 p-5">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-red-50 text-red-600 dark:bg-red-500/10 dark:text-red-300">
            <Trash2 size={20} />
          </span>

          <div>
            <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">
              Hapus Rencana Anggaran?
            </h3>

            <p className="mt-1 text-xs leading-relaxed text-slate-500 dark:text-slate-400">
              Apakah Anda yakin ingin menghapus rencana anggaran{" "}
              <strong className="font-semibold text-slate-700 dark:text-slate-200">
                {NAMA_BULAN(plan.month, plan.year)}
              </strong>
              ?
            </p>

            <p className="mt-2 text-[11px] leading-relaxed text-red-600 dark:text-red-400">
              Seluruh aktivitas yang berada di dalam rencana ini
              juga akan dihapus. Tindakan ini tidak dapat dibatalkan.
            </p>
          </div>
        </div>

        <div className="flex justify-end gap-2 border-t border-slate-100 px-5 py-4 dark:border-slate-800">
          <button
            type="button"
            onClick={onCancel}
            className="rounded-lg border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-600 transition hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
          >
            Batal
          </button>

          <button
            type="button"
            onClick={onConfirm}
            className="inline-flex items-center gap-1.5 rounded-lg bg-red-600 px-4 py-2 text-xs font-semibold text-white transition hover:bg-red-700"
          >
            <Trash2 size={13} />
            Ya, Hapus Rencana
          </button>
        </div>
      </motion.div>
    </motion.div>,
    document.body,
  );
}

// ============================================================
// POPUP HAPUS AKTIVITAS
// ============================================================

function PopupHapusAktivitas({
  activity,
  onCancel,
  onConfirm,
}) {
  if (!activity) return null;

  const nama =
    activity.stageName ||
    activity.activityName ||
    "aktivitas ini";

  return createPortal(
    <motion.div
      className="fixed inset-0 z-[2147483003] flex items-center justify-center bg-slate-950/65 p-4 backdrop-blur-sm"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onCancel();
      }}
    >
      <motion.div
        initial={{ opacity: 0, y: 14, scale: 0.97 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: 10, scale: 0.98 }}
        className="w-full max-w-sm overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl dark:border-slate-700 dark:bg-slate-900"
      >
        <div className="flex items-start gap-3 p-5">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-red-50 text-red-600 dark:bg-red-500/10 dark:text-red-300">
            <AlertTriangle size={20} />
          </span>

          <div>
            <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">
              Hapus Aktivitas?
            </h3>

            <p className="mt-1 text-xs leading-relaxed text-slate-500 dark:text-slate-400">
              Aktivitas “{nama}” akan dihapus dari draft rencana
              anggaran. Tindakan ini tidak dapat dibatalkan.
            </p>
          </div>
        </div>

        <div className="flex justify-end gap-2 border-t border-slate-100 px-5 py-4 dark:border-slate-800">
          <button
            type="button"
            onClick={onCancel}
            className="rounded-lg border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
          >
            Batal
          </button>

          <button
            type="button"
            onClick={onConfirm}
            className="inline-flex items-center gap-1.5 rounded-lg bg-red-600 px-4 py-2 text-xs font-semibold text-white hover:bg-red-700"
          >
            <Trash2 size={13} />
            Ya, Hapus
          </button>
        </div>
      </motion.div>
    </motion.div>,
    document.body,
  );
}

// ============================================================
// MONITORING ANGGARAN
// ============================================================

export default function MonitoringAnggaran() {
  const {
    anggaranOperasional,
    updateAnggaranOperasional,
  } = useProjectData();

  const { tampilkanNotifikasi } = useNotifikasi();

  const plans = Array.isArray(
    anggaranOperasional?.monthlyPlans,
  )
    ? anggaranOperasional.monthlyPlans
    : [];

  const items = Array.isArray(
    anggaranOperasional?.monthlyItems,
  )
    ? anggaranOperasional.monthlyItems
    : [];

  const [formOpen, setFormOpen] = useState(false);
  const [detailOpen, setDetailOpen] = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);

  const [selectedPlanId, setSelectedPlanId] = useState(null);
  const [formMode, setFormMode] = useState("create");

  const [filterYear, setFilterYear] = useState("semua");
  const [filterStatus, setFilterStatus] = useState("semua");

  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deletePlanTarget, setDeletePlanTarget] = useState(null);

  const sortedPlans = useMemo(
    () =>
      [...plans].sort(
        (a, b) =>
          Number(b.year) * 100 +
          Number(b.month) -
          (Number(a.year) * 100 + Number(a.month)),
      ),
    [plans],
  );

  const selectedPlan = plans.find(
    (plan) =>
      String(plan.id) === String(selectedPlanId),
  );

  const selectedItems = items.filter(
    (item) =>
      String(item.planId) === String(selectedPlanId),
  );

  const confirmedCount = plans.filter(
    sudahDikonfirmasi,
  ).length;

  const draftCount = plans.filter(
    dapatDiedit,
  ).length;

  const totalEstimasi = items.reduce(
    (total, item) =>
      total + Math.max(0, Number(item.estimatedBudget) || 0),
    0,
  );

  const years = [
    ...new Set(
      plans.map((plan) => Number(plan.year)),
    ),
  ]
    .filter(Number.isFinite)
    .sort((a, b) => b - a);

  const filteredPlans = sortedPlans.filter((plan) => {
    const cocokTahun =
      filterYear === "semua" ||
      Number(plan.year) === Number(filterYear);

    const cocokStatus =
      filterStatus === "semua" ||
      (filterStatus === "siap" &&
        sudahDikonfirmasi(plan)) ||
      (filterStatus === "draft" &&
        dapatDiedit(plan));

    return cocokTahun && cocokStatus;
  });

  // ==========================================================
  // BUKA FORM / DETAIL
  // ==========================================================

  const bukaFormBaru = () => {
    setSelectedPlanId(null);
    setFormMode("create");
    setFormOpen(true);
  };

  const bukaDetail = (planId) => {
    setSelectedPlanId(planId);
    setDetailOpen(true);
  };

  const bukaEdit = (plan) => {
    if (!dapatDiedit(plan)) return;

    setSelectedPlanId(plan.id);
    setFormMode("edit");
    setDetailOpen(false);
    setFormOpen(true);
  };

  // ==========================================================
  // REVISI RENCANA
  // ==========================================================

  const mulaiRevisi = (plan) => {
    if (!sudahDikonfirmasi(plan)) return;

    const aktivitasLama = items.filter(
      (item) =>
        String(item.planId) === String(plan.id),
    );

    const snapshot = {
      version: Number(plan.version) || 1,
      savedAt: new Date().toISOString(),
      totalEstimatedBudget:
        plan.totalEstimatedBudget || 0,
      items: aktivitasLama.map((item) => ({
        ...item,
      })),
    };

    updateAnggaranOperasional((current) => ({
      ...current,

      monthlyPlans: (current.monthlyPlans || []).map(
        (item) =>
          String(item.id) === String(plan.id)
            ? {
                ...item,
                status: "REVISION_DRAFT",
                revisionHistory: [
                  ...(item.revisionHistory || []),
                  snapshot,
                ],
                updatedAt: new Date().toISOString(),
              }
            : item,
      ),
    }));

    setFormMode("revision");
    setDetailOpen(false);
    setFormOpen(true);
  };

  // ==========================================================
  // SIMPAN RENCANA
  // ==========================================================

  const simpanRencana = ({ plan, activities }) => {
    const currentPlans =
      anggaranOperasional?.monthlyPlans || [];

    const currentItems =
      anggaranOperasional?.monthlyItems || [];

    const planId =
      formMode === "create"
        ? buatIdRencana(
            plan.month,
            plan.year,
            currentPlans,
          )
        : plan.id;

    const planLama = currentPlans.find(
      (item) => String(item.id) === String(planId),
    );

    const duplikatPeriode = currentPlans.some(
      (item) =>
        String(item.id) !== String(planId) &&
        Number(item.month) === Number(plan.month) &&
        Number(item.year) === Number(plan.year),
    );

    if (duplikatPeriode) {
      tampilkanNotifikasi(
        "duplikat",
        "Rencana untuk bulan dan tahun tersebut sudah tersedia.",
      );
      return;
    }

    if (
      formMode !== "create" &&
      (!planLama || !dapatDiedit(planLama))
    ) {
      tampilkanNotifikasi(
        "duplikat",
        "Rencana ini tidak dapat diedit karena sudah dikonfirmasi.",
      );
      return;
    }

    const sekarang = new Date().toISOString();
    const reservedIds = [];

    const activitiesFinal = activities.map(
      (activity) => {
        const existing = currentItems.find(
          (item) =>
            String(item.id) === String(activity.id),
        );

        let activityId = activity.id;

        if (!activityId) {
          activityId = buatIdAktivitas(
            plan.year,
            currentItems,
            reservedIds,
          );

          reservedIds.push(activityId);
        }

        return {
          ...activity,
          id: activityId,
          planId,
          activityName:
            activity.stageName ||
            activity.activityName ||
            "",
          description: "",
          activityDate: "",
          confirmationDeadline: null,
          deadlineStatus: null,
          followUpStatus:
            existing?.followUpStatus || "PENDING",
          persekotId: existing?.persekotId || null,
          createdAt: existing?.createdAt || sekarang,
          updatedAt: sekarang,
        };
      },
    );

    const total = hitungTotal(activitiesFinal);

    const planFinal = {
      ...plan,
      id: planId,

      status:
        formMode === "create"
          ? "DRAFT"
          : planLama?.status || "DRAFT",

      version: Number(
        planLama?.version || plan.version || 1,
      ),

      totalEstimatedBudget: total,
      totalActivities: activitiesFinal.length,

      createdAt: planLama?.createdAt || sekarang,
      updatedAt: sekarang,

      confirmedAt: planLama?.confirmedAt || null,
      confirmedBy: planLama?.confirmedBy || null,

      revisionHistory:
        planLama?.revisionHistory || [],

      preparationDate: plan.preparationDate || "",
    };

    updateAnggaranOperasional((current) => ({
      ...current,

      monthlyPlans:
        formMode === "create"
          ? [
              ...(current.monthlyPlans || []),
              planFinal,
            ]
          : (current.monthlyPlans || []).map(
              (item) =>
                String(item.id) === String(planId)
                  ? planFinal
                  : item,
            ),

      monthlyItems: [
        ...(current.monthlyItems || []).filter(
          (item) =>
            String(item.planId) !== String(planId),
        ),
        ...activitiesFinal,
      ],
    }));

    setFormOpen(false);
    setSelectedPlanId(planId);

    tampilkanNotifikasi(
      "simpan",
      "Rencana anggaran dan daftar aktivitas berhasil disimpan.",
    );
  };

  // ==========================================================
  // KONFIRMASI RENCANA
  // ==========================================================

  const bukaKonfirmasi = (plan) => {
    setSelectedPlanId(plan.id);
    setDetailOpen(false);
    setConfirmOpen(true);
  };

  const konfirmasiRencana = () => {
    if (!selectedPlan) return;

    const aktivitas = items.filter(
      (item) =>
        String(item.planId) === String(selectedPlan.id),
    );

    if (aktivitas.length === 0) {
      tampilkanNotifikasi(
        "duplikat",
        "Rencana harus memiliki minimal satu aktivitas.",
      );
      return;
    }

    if (!selectedPlan.preparationDate) {
      tampilkanNotifikasi(
        "duplikat",
        "Batas persiapan rencana belum ditentukan.",
      );
      return;
    }

    const referensiTidakValid = aktivitas.find(
      (item) => !validasiReferensiTimeline(item),
    );

    if (referensiTidakValid) {
      tampilkanNotifikasi(
        "duplikat",
        `Referensi proyek, bidang, atau tahapan pada ${
          referensiTidakValid.stageName ||
          referensiTidakValid.activityName ||
          "salah satu aktivitas"
        } belum valid.`,
      );
      return;
    }

    const sekarang = new Date().toISOString();

    const isRevisi = [
      "REVISION_DRAFT",
      "REVISION_WAITING",
    ].includes(
      String(selectedPlan.status).toUpperCase(),
    );

    updateAnggaranOperasional((current) => ({
      ...current,

      monthlyPlans: (current.monthlyPlans || []).map(
        (plan) =>
          String(plan.id) === String(selectedPlan.id)
            ? {
                ...plan,

                status: isRevisi
                  ? "REVISION_CONFIRMED"
                  : "READY",

                version: isRevisi
                  ? (Number(plan.version) || 1) + 1
                  : Number(plan.version) || 1,

                confirmedAt: sekarang,
                confirmedBy: "USER",
                updatedAt: sekarang,
              }
            : plan,
      ),
    }));

    setConfirmOpen(false);

    tampilkanNotifikasi(
      "simpan",
      "Rencana anggaran dikonfirmasi. Seluruh aktivitasnya sekarang tersedia di Persekot Dinas.",
    );
  };

  // ==========================================================
  // HAPUS RENCANA ANGGARAN
  // ==========================================================

  const mintaHapusRencana = (plan) => {
    if (!dapatDiedit(plan)) {
      tampilkanNotifikasi(
        "duplikat",
        "Rencana yang sudah dikonfirmasi tidak dapat dihapus.",
      );
      return;
    }

    const aktivitasRencana = items.filter(
      (item) =>
        String(item.planId) === String(plan.id),
    );

    const adaPersekot = aktivitasRencana.some(
      (item) => Boolean(item.persekotId),
    );

    if (adaPersekot) {
      tampilkanNotifikasi(
        "duplikat",
        "Rencana tidak dapat dihapus karena terdapat aktivitas yang sudah terhubung ke Persekot Dinas.",
      );
      return;
    }

    setDeletePlanTarget(plan);
  };

  const hapusRencana = () => {
    if (!deletePlanTarget) return;

    const planId = deletePlanTarget.id;

    // Validasi ulang sebelum menghapus.
    const planTerbaru = plans.find(
      (item) => String(item.id) === String(planId),
    );

    if (!planTerbaru || !dapatDiedit(planTerbaru)) {
      setDeletePlanTarget(null);

      tampilkanNotifikasi(
        "duplikat",
        "Rencana tidak dapat dihapus karena statusnya sudah berubah.",
      );

      return;
    }

    const aktivitasRencana = items.filter(
      (item) =>
        String(item.planId) === String(planId),
    );

    if (
      aktivitasRencana.some(
        (item) => Boolean(item.persekotId),
      )
    ) {
      setDeletePlanTarget(null);

      tampilkanNotifikasi(
        "duplikat",
        "Rencana tidak dapat dihapus karena terdapat aktivitas yang sudah terhubung ke Persekot Dinas.",
      );

      return;
    }

    updateAnggaranOperasional((current) => ({
      ...current,

      // Hapus data rencana.
      monthlyPlans: (
        current.monthlyPlans || []
      ).filter(
        (item) => String(item.id) !== String(planId),
      ),

      // Hapus semua aktivitas milik rencana tersebut.
      monthlyItems: (
        current.monthlyItems || []
      ).filter(
        (item) => String(item.planId) !== String(planId),
      ),
    }));

    setDeletePlanTarget(null);

    if (String(selectedPlanId) === String(planId)) {
      setSelectedPlanId(null);
      setDetailOpen(false);
      setFormOpen(false);
      setConfirmOpen(false);
    }

    tampilkanNotifikasi(
      "hapus",
      `Rencana anggaran ${NAMA_BULAN(
        deletePlanTarget.month,
        deletePlanTarget.year,
      )} beserta seluruh aktivitasnya berhasil dihapus.`,
    );
  };

  // ==========================================================
  // HAPUS AKTIVITAS
  // ==========================================================

  const mintaHapusAktivitas = (activity) => {
    if (!selectedPlan || !dapatDiedit(selectedPlan)) {
      return;
    }

    if (activity.persekotId) {
      tampilkanNotifikasi(
        "duplikat",
        "Aktivitas yang sudah memiliki realisasi Persekot tidak dapat dihapus.",
      );
      return;
    }

    setDeleteTarget(activity);
  };

  const hapusAktivitas = () => {
    if (
      !deleteTarget ||
      !selectedPlan ||
      !dapatDiedit(selectedPlan)
    ) {
      return;
    }

    if (deleteTarget.persekotId) {
      setDeleteTarget(null);

      tampilkanNotifikasi(
        "duplikat",
        "Aktivitas yang sudah memiliki realisasi Persekot tidak dapat dihapus.",
      );

      return;
    }

    const sisaAktivitas = selectedItems.filter(
      (item) =>
        String(item.id) !== String(deleteTarget.id),
    );

    updateAnggaranOperasional((current) => ({
      ...current,

      monthlyItems: (
        current.monthlyItems || []
      ).filter(
        (item) =>
          String(item.id) !== String(deleteTarget.id),
      ),

      monthlyPlans: (
        current.monthlyPlans || []
      ).map((plan) =>
        String(plan.id) === String(selectedPlan.id)
          ? {
              ...plan,
              totalActivities: sisaAktivitas.length,
              totalEstimatedBudget:
                hitungTotal(sisaAktivitas),
              updatedAt: new Date().toISOString(),
            }
          : plan,
      ),
    }));

    setDeleteTarget(null);

    tampilkanNotifikasi(
      "hapus",
      "Aktivitas berhasil dihapus dari rencana anggaran.",
    );
  };

  // ==========================================================
  // TAMPILAN
  // ==========================================================

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <div className="text-[11px] text-slate-400">
            GARIS / Anggaran Operasional
          </div>

          <h2 className="mt-1 text-xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
            Monitoring Kebutuhan Anggaran Operasional
          </h2>

          <p className="mt-1 max-w-2xl text-xs leading-relaxed text-slate-500 dark:text-slate-400">
            Susun kebutuhan anggaran per bulan, masukkan aktivitas
            proyek, lalu konfirmasikan kesiapan anggaran sebelum
            diteruskan ke Persekot Dinas.
          </p>
        </div>

        <button
          type="button"
          onClick={bukaFormBaru}
          className="inline-flex shrink-0 items-center gap-2 rounded-lg bg-[#216A9A] px-4 py-2.5 text-xs font-bold text-white shadow-sm transition hover:bg-[#18577F]"
        >
          <Plus size={15} />
          Buat Rencana Anggaran
        </button>
      </div>

      <OverviewAnggaran
        totalRencana={plans.length}
        anggaranSiap={confirmedCount}
        menungguPersiapan={draftCount}
        totalKebutuhan={totalEstimasi}
      />

      <section className="overflow-hidden rounded-xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 px-4 py-4 dark:border-slate-800 sm:px-5">
          <div>
            <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">
              Daftar Rencana Anggaran Bulanan
            </h3>

            <p className="mt-1 text-xs text-slate-500">
              Setiap periode memiliki beberapa aktivitas proyek.
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            <select
              value={filterYear}
              onChange={(event) =>
                setFilterYear(event.target.value)
              }
              className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs outline-none focus:border-blue-500 dark:border-slate-700 dark:bg-slate-950"
            >
              <option value="semua">Semua Tahun</option>

              {years.map((year) => (
                <option key={year} value={year}>
                  {year}
                </option>
              ))}
            </select>

            <select
              value={filterStatus}
              onChange={(event) =>
                setFilterStatus(event.target.value)
              }
              className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs outline-none focus:border-blue-500 dark:border-slate-700 dark:bg-slate-950"
            >
              <option value="semua">Semua Status</option>
              <option value="draft">Belum Siap</option>
              <option value="siap">Anggaran Siap</option>
            </select>
          </div>
        </div>

        <div className="space-y-3 p-3 sm:p-4">
          {filteredPlans.length === 0 ? (
            <div className="flex min-h-64 flex-col items-center justify-center px-5 py-12 text-center">
              <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-blue-50 text-[#216A9A] dark:bg-blue-500/10 dark:text-blue-300">
                <CalendarDays size={23} />
              </span>

              <h3 className="mt-4 text-sm font-bold text-slate-700 dark:text-slate-200">
                Belum ada rencana anggaran
              </h3>

              <p className="mt-1 max-w-sm text-xs leading-relaxed text-slate-400">
                Buat rencana bulanan untuk mencatat kebutuhan dan
                aktivitas operasional proyek.
              </p>

              <button
                type="button"
                onClick={bukaFormBaru}
                className="mt-4 inline-flex items-center gap-2 rounded-lg bg-[#216A9A] px-4 py-2.5 text-xs font-semibold text-white hover:bg-[#18577F]"
              >
                <Plus size={14} />
                Buat Rencana Pertama
              </button>
            </div>
          ) : (
            filteredPlans.map((plan, index) => {
              const planItems = items.filter(
                (item) =>
                  String(item.planId) === String(plan.id),
              );

              return (
                <motion.div
                  key={plan.id}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{
                    duration: 0.2,
                    delay: Math.min(index * 0.035, 0.2),
                  }}
                >
                  <KartuRencana
                    plan={plan}
                    activities={planItems}
                    onDetail={() => bukaDetail(plan.id)}
                    onEdit={() => bukaEdit(plan)}
                    onDelete={() => mintaHapusRencana(plan)}
                    onConfirm={() => bukaKonfirmasi(plan)}
                  />
                </motion.div>
              );
            })
          )}
        </div>
      </section>

      {/* MODAL DAN POPUP */}
      <AnimatePresence>
        {formOpen && (
          <FormRencanaBulanan
            key={`${formMode}-${selectedPlanId || "baru"}`}
            mode={formMode}
            plan={
              plans.find(
                (item) =>
                  String(item.id) === String(selectedPlanId),
              ) || null
            }
            activities={items.filter(
              (item) =>
                String(item.planId) === String(selectedPlanId),
            )}
            allPlans={plans}
            allItems={items}
            onClose={() => setFormOpen(false)}
            onSave={simpanRencana}
          />
        )}

        {detailOpen && selectedPlan && (
          <DetailRencanaBulanan
            plan={selectedPlan}
            activities={selectedItems}
            onClose={() => setDetailOpen(false)}
            onEdit={() => bukaEdit(selectedPlan)}
            onRevise={() => mulaiRevisi(selectedPlan)}
            onConfirm={() => bukaKonfirmasi(selectedPlan)}
            onDeleteActivity={mintaHapusAktivitas}
          />
        )}

        {confirmOpen && selectedPlan && (
          <KonfirmasiRencana
            plan={selectedPlan}
            activities={selectedItems}
            onClose={() => setConfirmOpen(false)}
            onConfirm={konfirmasiRencana}
          />
        )}

        {deleteTarget && (
          <PopupHapusAktivitas
            activity={deleteTarget}
            onCancel={() => setDeleteTarget(null)}
            onConfirm={hapusAktivitas}
          />
        )}

        {deletePlanTarget && (
          <PopupHapusRencana
            plan={deletePlanTarget}
            onCancel={() => setDeletePlanTarget(null)}
            onConfirm={hapusRencana}
          />
        )}
      </AnimatePresence>
    </div>
  );
}
