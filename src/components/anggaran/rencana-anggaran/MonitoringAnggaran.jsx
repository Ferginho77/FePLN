import { useMemo, useState } from "react";
import {
  CalendarDays,
  ClipboardList,
  Banknote,
  CircleCheck,
  Plus,
  Eye,
  Pencil,
  Lock,
  Trash2,
  AlertCircle,
} from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";

import { useProjectData } from "../../../context/ProjectDataContext";
import { useNotifikasi } from "../../notifikasi/NotifikasiProvider";

import FormRencanaBulanan from "./FormRencanaBulanan";
import DetailRencanaBulanan from "./DetailRencanaBulanan";
import KonfirmasiRencana from "./KonfirmasiRencana";

import {
  validasiReferensiTimeline,
} from "../../../data-dumy/datadummyanggaranoperasional";

const RUPIAH = (value) =>
  new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(Number(value) || 0);

const NAMA_BULAN = (month, year) => {
  if (!month || !year) return "—";

  return new Date(Number(year), Number(month) - 1, 1)
    .toLocaleDateString("id-ID", {
      month: "long",
      year: "numeric",
    });
};

const STATUS = {
  DRAFT: {
    label: "Draft",
    className: "bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300",
  },
  READY: {
    label: "Dikonfirmasi",
    className: "bg-emerald-50 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-400",
  },
  REVISION_DRAFT: {
    label: "Draft Revisi",
    className: "bg-orange-50 text-orange-700 dark:bg-orange-500/10 dark:text-orange-400",
  },
  REVISION_WAITING: {
    label: "Menunggu Konfirmasi",
    className: "bg-amber-50 text-amber-700 dark:bg-amber-500/10 dark:text-amber-400",
  },
  REVISION_CONFIRMED: {
    label: "Revisi Dikonfirmasi",
    className: "bg-blue-50 text-blue-700 dark:bg-blue-500/10 dark:text-blue-400",
  },
};

const BIDANG_LABEL = {
  pengadaan: "Pengadaan Tanah",
  row: "Kompensasi ROW",
  sertifikasi: "Sertifikasi",
  perizinan: "Perizinan",
};

function StatusBadge({ status }) {
  const item = STATUS[String(status || "").toUpperCase()] || {
    label: status || "Belum Ada Status",
    className: "bg-slate-100 text-slate-600",
  };

  return (
    <span
      className={`inline-flex whitespace-nowrap rounded-full px-2.5 py-1 text-[10px] font-semibold ${item.className}`}
    >
      {item.label}
    </span>
  );
}

function SummaryCard({
  title,
  value,
  description,
  icon: Icon,
  color,
}) {
  const colors = {
    blue: "bg-blue-50 text-blue-600 dark:bg-blue-500/10 dark:text-blue-400",
    green: "bg-emerald-50 text-emerald-600 dark:bg-emerald-500/10 dark:text-emerald-400",
    orange: "bg-orange-50 text-orange-600 dark:bg-orange-500/10 dark:text-orange-400",
    violet: "bg-violet-50 text-violet-600 dark:bg-violet-500/10 dark:text-violet-400",
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900"
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
            {title}
          </p>

          <p className="mt-2 truncate text-xl font-bold text-slate-800 dark:text-slate-100">
            {value}
          </p>

          <p className="mt-1 text-xs text-slate-400">
            {description}
          </p>
        </div>

        <span
          className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-lg ${colors[color] || colors.blue}`}
        >
          <Icon size={20} />
        </span>
      </div>
    </motion.div>
  );
}

function buatIdRencana(month, year, existingPlans) {
  const dasar = `RA-${year}-${String(month).padStart(2, "0")}`;

  if (!existingPlans.some((item) => item.id === dasar)) {
    return dasar;
  }

  let nomor = 2;
  while (
    existingPlans.some((item) => item.id === `${dasar}-${nomor}`)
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

function dapatDiedit(plan) {
  return ["DRAFT", "REVISION_DRAFT"].includes(
    String(plan?.status || "").toUpperCase()
  );
}

function sudahDikonfirmasi(plan) {
  return ["READY", "REVISION_CONFIRMED"].includes(
    String(plan?.status || "").toUpperCase()
  );
}

export default function MonitoringAnggaran() {
  const {
    anggaranOperasional,
    updateAnggaranOperasional,
  } = useProjectData();

  const { tampilkanNotifikasi } = useNotifikasi();

  const plans = Array.isArray(anggaranOperasional?.monthlyPlans)
    ? anggaranOperasional.monthlyPlans
    : [];

  const items = Array.isArray(anggaranOperasional?.monthlyItems)
    ? anggaranOperasional.monthlyItems
    : [];

  const [formOpen, setFormOpen] = useState(false);
  const [detailOpen, setDetailOpen] = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);

  const [selectedPlanId, setSelectedPlanId] = useState(null);
  const [formMode, setFormMode] = useState("create");

  const sortedPlans = useMemo(
    () =>
      [...plans].sort(
        (a, b) =>
          Number(b.year) * 100 +
          Number(b.month) -
          (Number(a.year) * 100 + Number(a.month))
      ),
    [plans]
  );

  const selectedPlan = plans.find(
    (plan) => plan.id === selectedPlanId
  );

  const selectedItems = items.filter(
    (item) => item.planId === selectedPlanId
  );

  const confirmedCount = plans.filter(sudahDikonfirmasi).length;

  const totalEstimasi = items.reduce(
    (total, item) =>
      total + Math.max(0, Number(item.estimatedBudget) || 0),
    0
  );

  const jumlahAktivitas = items.length;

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

  const mulaiRevisi = (plan) => {
    if (!sudahDikonfirmasi(plan)) return;

    const aktivitasLama = items.filter(
      (item) => item.planId === plan.id
    );

    const snapshot = {
      version: Number(plan.version) || 1,
      savedAt: new Date().toISOString(),
      totalEstimatedBudget: plan.totalEstimatedBudget || 0,
      items: aktivitasLama.map((item) => ({ ...item })),
    };

    updateAnggaranOperasional((current) => ({
      ...current,
      monthlyPlans: (current.monthlyPlans || []).map((item) =>
        item.id === plan.id
          ? {
              ...item,
              status: "REVISION_DRAFT",
              revisionHistory: [
                ...(item.revisionHistory || []),
                snapshot,
              ],
              updatedAt: new Date().toISOString(),
            }
          : item
      ),
    }));

    setFormMode("revision");
    setDetailOpen(false);
    setFormOpen(true);
  };

  const simpanRencana = ({ plan, activities }) => {
    const currentPlans = anggaranOperasional?.monthlyPlans || [];
    const currentItems = anggaranOperasional?.monthlyItems || [];

    const planId =
      formMode === "create"
        ? buatIdRencana(plan.month, plan.year, currentPlans)
        : plan.id;

    const planLama = currentPlans.find(
      (item) => item.id === planId
    );

    if (formMode === "create") {
      const duplikat = currentPlans.some(
        (item) =>
          Number(item.month) === Number(plan.month) &&
          Number(item.year) === Number(plan.year)
      );

      if (duplikat) {
        tampilkanNotifikasi(
          "duplikat",
          "Rencana untuk bulan dan tahun tersebut sudah tersedia."
        );
        return;
      }
    }

    if (
      formMode !== "create" &&
      (!planLama || !dapatDiedit(planLama))
    ) {
      tampilkanNotifikasi(
        "duplikat",
        "Rencana ini tidak dapat diedit karena sudah dikonfirmasi."
      );
      return;
    }

    const sekarang = new Date().toISOString();
    const reservedIds = [];

    const activitiesFinal = activities.map((activity) => {
      const existing = currentItems.find(
        (item) => item.id === activity.id
      );

      let activityId = activity.id;

      if (!activityId) {
        activityId = buatIdAktivitas(
          plan.year,
          currentItems,
          reservedIds
        );
        reservedIds.push(activityId);
      }

      return {
        ...activity,
        id: activityId,
        planId,
        confirmationDeadline: activity.activityDate
          ? (() => {
              const date = new Date(
                `${activity.activityDate}T00:00:00`
              );

              date.setDate(date.getDate() - 21);

              return [
                date.getFullYear(),
                String(date.getMonth() + 1).padStart(2, "0"),
                String(date.getDate()).padStart(2, "0"),
              ].join("-");
            })()
          : null,
        deadlineStatus: activity.activityDate
          ? (() => {
              const deadline = new Date(
                `${activity.activityDate}T00:00:00`
              );

              deadline.setDate(deadline.getDate() - 21);

              const today = new Date();
              today.setHours(0, 0, 0, 0);

              return today > deadline ? "OVERDUE" : "ON_TIME";
            })()
          : null,
        followUpStatus: existing?.followUpStatus || "PENDING",
        persekotId: existing?.persekotId || null,
        createdAt: existing?.createdAt || sekarang,
        updatedAt: sekarang,
      };
    });

    const total = activitiesFinal.reduce(
      (sum, activity) =>
        sum + Math.max(0, Number(activity.estimatedBudget) || 0),
      0
    );

    const planFinal = {
      ...plan,
      id: planId,
      status:
        formMode === "create"
          ? "DRAFT"
          : planLama?.status || "DRAFT",
      version: Number(planLama?.version || plan.version || 1),
      totalEstimatedBudget: total,
      totalActivities: activitiesFinal.length,
      createdAt: planLama?.createdAt || sekarang,
      updatedAt: sekarang,
      confirmedAt: planLama?.confirmedAt || null,
      confirmedBy: planLama?.confirmedBy || null,
      revisionHistory: planLama?.revisionHistory || [],
    };

    updateAnggaranOperasional((current) => ({
      ...current,

      monthlyPlans:
        formMode === "create"
          ? [...(current.monthlyPlans || []), planFinal]
          : (current.monthlyPlans || []).map((item) =>
              item.id === planId ? planFinal : item
            ),

      monthlyItems: [
        ...(current.monthlyItems || []).filter(
          (item) => item.planId !== planId
        ),
        ...activitiesFinal,
      ],
    }));

    setFormOpen(false);
    setSelectedPlanId(planId);

    tampilkanNotifikasi(
      "simpan",
      "Rencana anggaran dan daftar aktivitas berhasil disimpan."
    );
  };

  const bukaKonfirmasi = (plan) => {
    setSelectedPlanId(plan.id);
    setDetailOpen(false);
    setConfirmOpen(true);
  };

  const konfirmasiRencana = () => {
    if (!selectedPlan) return;

    const aktivitas = items.filter(
      (item) => item.planId === selectedPlan.id
    );

    if (aktivitas.length === 0) {
      tampilkanNotifikasi(
        "duplikat",
        "Rencana harus memiliki minimal satu aktivitas."
      );
      return;
    }

    const referensiTidakValid = aktivitas.find(
      (item) => !validasiReferensiTimeline(item)
    );

    if (referensiTidakValid) {
      tampilkanNotifikasi(
        "duplikat",
        `Referensi proyek, bidang, atau tahapan pada ${referensiTidakValid.activityName || "salah satu aktivitas"} belum valid.`
      );
      return;
    }

    const sekarang = new Date().toISOString();

    const isRevisi = [
      "REVISION_DRAFT",
      "REVISION_WAITING",
    ].includes(String(selectedPlan.status).toUpperCase());

    updateAnggaranOperasional((current) => ({
      ...current,

      monthlyPlans: (current.monthlyPlans || []).map((plan) =>
        plan.id === selectedPlan.id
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
          : plan
      ),
    }));

    setConfirmOpen(false);

    tampilkanNotifikasi(
      "simpan",
      "Rencana anggaran berhasil dikonfirmasi. Aktivitasnya siap diteruskan ke Persekot Dinas."
    );
  };

  const hapusAktivitas = (activity) => {
    if (!selectedPlan || !dapatDiedit(selectedPlan)) return;

    if (activity.persekotId) {
      tampilkanNotifikasi(
        "duplikat",
        "Aktivitas yang sudah terhubung ke Persekot tidak dapat dihapus."
      );
      return;
    }

    const setuju = window.confirm(
      `Hapus aktivitas "${activity.activityName}" dari rencana ini?`
    );

    if (!setuju) return;

    const sisaAktivitas = selectedItems.filter(
      (item) => item.id !== activity.id
    );

    const total = sisaAktivitas.reduce(
      (sum, item) =>
        sum + Math.max(0, Number(item.estimatedBudget) || 0),
      0
    );

    updateAnggaranOperasional((current) => ({
      ...current,
      monthlyItems: (current.monthlyItems || []).filter(
        (item) => item.id !== activity.id
      ),
      monthlyPlans: (current.monthlyPlans || []).map((plan) =>
        plan.id === selectedPlan.id
          ? {
              ...plan,
              totalActivities: sisaAktivitas.length,
              totalEstimatedBudget: total,
              updatedAt: new Date().toISOString(),
            }
          : plan
      ),
    }));

    tampilkanNotifikasi(
      "hapus",
      "Aktivitas berhasil dihapus dari rencana anggaran."
    );
  };

  return (
    <div className="flex flex-col gap-5">
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <SummaryCard
          title="Total Rencana Bulanan"
          value={plans.length}
          description="Rencana anggaran tercatat"
          icon={CalendarDays}
          color="blue"
        />

        <SummaryCard
          title="Rencana Dikonfirmasi"
          value={confirmedCount}
          description="Siap diteruskan ke Persekot"
          icon={CircleCheck}
          color="green"
        />

        <SummaryCard
          title="Total Aktivitas"
          value={jumlahAktivitas}
          description="Seluruh aktivitas rencana"
          icon={ClipboardList}
          color="orange"
        />

        <SummaryCard
          title="Total Estimasi"
          value={RUPIAH(totalEstimasi)}
          description="Akumulasi seluruh rencana"
          icon={Banknote}
          color="violet"
        />
      </div>

      <section className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 px-4 py-4 dark:border-slate-800 sm:px-5">
          <div>
            <h2 className="text-sm font-bold text-slate-800 dark:text-slate-100">
              Monitoring Kebutuhan Anggaran Operasional
            </h2>

            <p className="mt-1 text-xs text-slate-400">
              Rencana kebutuhan anggaran dan aktivitas operasional setiap bulan.
            </p>
          </div>

          <button
            type="button"
            onClick={bukaFormBaru}
            className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-3.5 py-2.5 text-xs font-semibold text-white shadow-sm transition hover:bg-blue-700"
          >
            <Plus size={15} />
            Buat Rencana
          </button>
        </div>

        {sortedPlans.length === 0 ? (
          <div className="flex min-h-64 flex-col items-center justify-center px-5 py-12 text-center">
            <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-blue-50 text-blue-500 dark:bg-blue-500/10 dark:text-blue-400">
              <CalendarDays size={24} />
            </span>

            <h3 className="mt-4 text-sm font-semibold text-slate-700 dark:text-slate-200">
              Belum ada rencana anggaran
            </h3>

            <p className="mt-1 max-w-sm text-xs text-slate-400">
              Buat rencana bulanan untuk mencatat kebutuhan dan aktivitas operasional.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[760px] text-left">
              <thead className="bg-slate-50 dark:bg-slate-800/60">
                <tr>
                  {[
                    "Periode",
                    "Jumlah Aktivitas",
                    "Total Estimasi",
                    "Versi",
                    "Status",
                    "Aksi",
                  ].map((heading) => (
                    <th
                      key={heading}
                      className="px-4 py-3 text-[10px] font-bold uppercase tracking-wider text-slate-400"
                    >
                      {heading}
                    </th>
                  ))}
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {sortedPlans.map((plan, index) => {
                  const planItems = items.filter(
                    (item) => item.planId === plan.id
                  );

                  const locked = sudahDikonfirmasi(plan);

                  return (
                    <motion.tr
                      key={plan.id}
                      initial={{ opacity: 0, x: -8 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{
                        duration: 0.25,
                        delay: Math.min(index * 0.04, 0.25),
                      }}
                      className="transition-colors hover:bg-slate-50/70 dark:hover:bg-slate-800/40"
                    >
                      <td className="px-4 py-3">
                        <p className="text-xs font-semibold text-slate-700 dark:text-slate-200">
                          {NAMA_BULAN(plan.month, plan.year)}
                        </p>

                        <p className="mt-1 text-[10px] text-slate-400">
                          {locked
                            ? "Rencana telah dikunci"
                            : "Rencana dapat dikelola"}
                        </p>
                      </td>

                      <td className="px-4 py-3 text-xs text-slate-600 dark:text-slate-300">
                        {planItems.length} aktivitas
                      </td>

                      <td className="whitespace-nowrap px-4 py-3 text-xs font-semibold text-slate-700 dark:text-slate-200">
                        {RUPIAH(plan.totalEstimatedBudget)}
                      </td>

                      <td className="px-4 py-3 text-xs text-slate-600 dark:text-slate-300">
                        v{plan.version || 1}
                      </td>

                      <td className="px-4 py-3">
                        <div className="flex flex-col items-start gap-1.5">
                          <StatusBadge status={plan.status} />

                          {locked && (
                            <span className="inline-flex items-center gap-1 text-[10px] text-slate-400">
                              <Lock size={10} />
                              Terkunci
                            </span>
                          )}
                        </div>
                      </td>

                      <td className="px-4 py-3">
                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            title="Lihat detail"
                            onClick={() => bukaDetail(plan.id)}
                            className="rounded-lg p-2 text-slate-500 transition hover:bg-blue-50 hover:text-blue-600 dark:hover:bg-blue-500/10"
                          >
                            <Eye size={15} />
                          </button>

                          {dapatDiedit(plan) && (
                            <button
                              type="button"
                              title="Edit rencana"
                              onClick={() => bukaEdit(plan)}
                              className="rounded-lg p-2 text-slate-500 transition hover:bg-blue-50 hover:text-blue-600 dark:hover:bg-blue-500/10"
                            >
                              <Pencil size={15} />
                            </button>
                          )}
                        </div>
                      </td>
                    </motion.tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <AnimatePresence>
        {formOpen && (
          <FormRencanaBulanan
            key={`${formMode}-${selectedPlanId || "baru"}`}
            mode={formMode}
            plan={
              plans.find((item) => item.id === selectedPlanId) || null
            }
            activities={items.filter(
              (item) => item.planId === selectedPlanId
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
            onDeleteActivity={hapusAktivitas}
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
      </AnimatePresence>
    </div>
  );
}