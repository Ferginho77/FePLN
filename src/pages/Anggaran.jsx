
import { useEffect, useMemo, useState } from "react";
import {
  Wallet,
  CalendarRange,
  ClipboardList,
  CircleCheck,
  Clock3,
  Banknote,
} from "lucide-react";
import {
  AnimatePresence,
  animate,
  motion,
  useMotionValue,
  useTransform,
} from "framer-motion";

import { useProjectData } from "../context/ProjectDataContext";
import AnggaranOperasionalTabs from "../components/anggaran/persekot-dinas/AnggaranOperasionalTabs";

const currencyFormatter = new Intl.NumberFormat("id-ID", {
  style: "currency",
  currency: "IDR",
  maximumFractionDigits: 0,
});

const numberFormatter = new Intl.NumberFormat("id-ID");

const formatRupiah = (value) =>
  currencyFormatter.format(Number(value) || 0);

const formatJumlah = (value) =>
  Math.round(value).toLocaleString("id-ID");

const formatBulan = (month, year) => {
  if (!month || !year) return "—";

  return new Date(Number(year), Number(month) - 1, 1)
    .toLocaleDateString("id-ID", {
      month: "long",
      year: "numeric",
    });
};

const formatTanggal = (value) => {
  if (!value) return "—";

  const date = new Date(
    `${String(value).slice(0, 10)}T00:00:00`
  );

  if (Number.isNaN(date.getTime())) return "—";

  return date.toLocaleDateString("id-ID", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

const pageTransition = {
  duration: 0.4,
  ease: "easeOut",
};

const contentTransition = {
  duration: 0.25,
  ease: "easeInOut",
};

// Animasi angka mengikuti ProgressOverview Pengadaan Tanah.
function AnimatedNumber({ value, formatter, delay = 0 }) {
  const count = useMotionValue(0);

  const displayedValue = useTransform(count, (latest) =>
    formatter(latest)
  );

  useEffect(() => {
    const controls = animate(count, Number(value) || 0, {
      duration: 0.75,
      delay,
      ease: "easeOut",
    });

    return () => controls.stop();
  }, [count, value, delay]);

  return <motion.span>{displayedValue}</motion.span>;
}

function SummaryCard({
  title,
  numericValue,
  formatter = formatJumlah,
  description,
  icon: Icon,
  color = "blue",
  index = 0,
}) {
  const colorClasses = {
    blue: "bg-blue-50 text-blue-600 dark:bg-blue-500/10 dark:text-blue-400",
    green:
      "bg-emerald-50 text-emerald-600 dark:bg-emerald-500/10 dark:text-emerald-400",
    orange:
      "bg-orange-50 text-orange-600 dark:bg-orange-500/10 dark:text-orange-400",
    violet:
      "bg-violet-50 text-violet-600 dark:bg-violet-500/10 dark:text-violet-400",
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{
        duration: 0.35,
        delay: index * 0.07,
        ease: "easeOut",
      }}
      whileHover={{ y: -3 }}
      className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900"
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
            {title}
          </p>

          <p className="mt-2 truncate text-xl font-bold tracking-tight text-slate-800 dark:text-slate-100">
            <AnimatedNumber
              value={numericValue}
              formatter={formatter}
              delay={index * 0.07}
            />
          </p>

          <p className="mt-1 text-xs text-slate-400 dark:text-slate-500">
            {description}
          </p>
        </div>

        <span
          className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-lg ${
            colorClasses[color] || colorClasses.blue
          }`}
        >
          <Icon size={20} />
        </span>
      </div>
    </motion.div>
  );
}

function SummaryGrid({ children }) {
  return (
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
      {children}
    </div>
  );
}

function StatusLabel({ status }) {
  const normalized = String(status || "").toUpperCase();

  const styles = {
    APPROVED:
      "bg-emerald-50 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-400",
    WAITING_APPROVAL:
      "bg-amber-50 text-amber-700 dark:bg-amber-500/10 dark:text-amber-400",
    REJECTED:
      "bg-red-50 text-red-700 dark:bg-red-500/10 dark:text-red-400",
    READY:
      "bg-emerald-50 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-400",
    DRAFT:
      "bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300",
    REVISION_DRAFT:
      "bg-orange-50 text-orange-700 dark:bg-orange-500/10 dark:text-orange-400",
    REVISION_WAITING:
      "bg-amber-50 text-amber-700 dark:bg-amber-500/10 dark:text-amber-400",
    REVISION_CONFIRMED:
      "bg-emerald-50 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-400",
  };

  const labels = {
    APPROVED: "Disetujui",
    WAITING_APPROVAL: "Menunggu Persetujuan",
    REJECTED: "Ditolak",
    READY: "Dikonfirmasi",
    DRAFT: "Draft",
    REVISION_DRAFT: "Draft Revisi",
    REVISION_WAITING: "Menunggu Konfirmasi",
    REVISION_CONFIRMED: "Revisi Dikonfirmasi",
  };

  return (
    <span
      className={`inline-flex whitespace-nowrap rounded-full px-2.5 py-1 text-[10px] font-semibold ${
        styles[normalized] ||
        "bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300"
      }`}
    >
      {labels[normalized] || status || "Belum Ada Status"}
    </span>
  );
}

function EmptyState({ title, description }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className="flex min-h-52 flex-col items-center justify-center px-5 py-10 text-center"
    >
      <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-slate-100 text-slate-400 dark:bg-slate-800 dark:text-slate-500">
        <ClipboardList size={24} />
      </span>

      <h3 className="mt-4 text-sm font-semibold text-slate-700 dark:text-slate-200">
        {title}
      </h3>

      <p className="mt-1 max-w-sm text-xs leading-relaxed text-slate-400 dark:text-slate-500">
        {description}
      </p>
    </motion.div>
  );
}

function PersekotOverview({ entries }) {
  const activeEntries = entries.filter((entry) => {
    const status = String(
      entry.approvalStatus ||
        entry.statusPersekot ||
        entry.status ||
        ""
    ).toUpperCase();

    return (
      !entry.deletedAt &&
      ![
        "DELETED",
        "DIBATALKAN",
        "DIBATALKAN_ADMIN",
        "REJECTED",
      ].includes(status)
    );
  });

  const waitingEntries = activeEntries.filter(
    (entry) =>
      String(
        entry.approvalStatus ||
          entry.statusPersekot ||
          entry.status ||
          ""
      ).toUpperCase() === "WAITING_APPROVAL"
  );

  const approvedEntries = activeEntries.filter(
    (entry) =>
      String(
        entry.approvalStatus ||
          entry.statusPersekot ||
          entry.status ||
          ""
      ).toUpperCase() === "APPROVED"
  );

  const totalBudget = activeEntries.reduce(
    (total, entry) =>
      total + (Number(entry.budgetAmount) || 0),
    0
  );

  const totalRealization = activeEntries.reduce(
    (total, entry) =>
      total + (Number(entry.realizationAmount) || 0),
    0
  );

  return (
    <>
      <SummaryGrid>
        <SummaryCard
          title="Total Persekot Aktif"
          numericValue={activeEntries.length}
          description="Transaksi PD aktif"
          icon={Wallet}
          color="blue"
          index={0}
        />

        <SummaryCard
          title="Menunggu Persetujuan"
          numericValue={waitingEntries.length}
          description="Menunggu pemeriksaan Admin"
          icon={Clock3}
          color="orange"
          index={1}
        />

        <SummaryCard
          title="Telah Disetujui"
          numericValue={approvedEntries.length}
          description="Transaksi disetujui Admin"
          icon={CircleCheck}
          color="green"
          index={2}
        />

        <SummaryCard
          title="Total Anggaran PD"
          numericValue={totalBudget}
          formatter={formatRupiah}
          description={`Realisasi ${formatRupiah(totalRealization)}`}
          icon={Banknote}
          color="violet"
          index={3}
        />
      </SummaryGrid>

      <motion.section
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35, delay: 0.2 }}
        className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900"
      >
        <div className="border-b border-slate-100 px-4 py-4 dark:border-slate-800 sm:px-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-sm font-bold text-slate-800 dark:text-slate-100">
                Transaksi Persekot Dinas
              </h2>

              <p className="mt-1 text-xs text-slate-400">
                Daftar transaksi Persekot Dinas yang tercatat.
              </p>
            </div>

            <span className="text-xs font-medium text-slate-400">
              {numberFormatter.format(activeEntries.length)} transaksi
            </span>
          </div>
        </div>

        {activeEntries.length === 0 ? (
          <EmptyState
            title="Belum ada transaksi Persekot Dinas"
            description="Transaksi Persekot Dinas akan ditampilkan di bagian ini setelah data tersedia."
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-[760px] w-full text-left">
              <thead className="bg-slate-50 dark:bg-slate-800/60">
                <tr>
                  {[
                    "ID Persekot",
                    "Proyek",
                    "Bidang",
                    "Anggaran",
                    "Realisasi",
                    "Status",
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
                {activeEntries.map((entry, index) => (
                  <motion.tr
                    key={entry.id || index}
                    initial={{ opacity: 0, x: -8 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{
                      duration: 0.25,
                      delay: Math.min(index * 0.04, 0.3),
                    }}
                    className="transition-colors hover:bg-slate-50/70 dark:hover:bg-slate-800/40"
                  >
                    <td className="px-4 py-3 text-xs font-semibold text-blue-600 dark:text-blue-400">
                      {entry.id || "—"}
                    </td>

                    <td className="px-4 py-3 text-xs text-slate-600 dark:text-slate-300">
                      {entry.projectId || "—"}
                    </td>

                    <td className="px-4 py-3 text-xs capitalize text-slate-600 dark:text-slate-300">
                      {entry.bidangKey || "—"}
                    </td>

                    <td className="whitespace-nowrap px-4 py-3 text-xs text-slate-600 dark:text-slate-300">
                      {formatRupiah(entry.budgetAmount)}
                    </td>

                    <td className="whitespace-nowrap px-4 py-3 text-xs text-slate-600 dark:text-slate-300">
                      {formatRupiah(entry.realizationAmount)}
                    </td>

                    <td className="px-4 py-3">
                      <StatusLabel
                        status={
                          entry.approvalStatus ||
                          entry.statusPersekot ||
                          entry.status
                        }
                      />
                    </td>
                  </motion.tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </motion.section>
    </>
  );
}

function RencanaAnggaranOverview({ plans, items }) {
  const sortedPlans = [...plans].sort((a, b) => {
    const dateA = Number(a.year) * 100 + Number(a.month);
    const dateB = Number(b.year) * 100 + Number(b.month);

    return dateB - dateA;
  });

  const latestPlan = sortedPlans[0] || null;

  const latestItems = latestPlan
    ? items.filter((item) => item.planId === latestPlan.id)
    : [];

  const totalEstimasi = latestItems.reduce(
    (total, item) =>
      total + (Number(item.estimatedBudget) || 0),
    0
  );

  const confirmedPlans = plans.filter((plan) =>
    ["READY", "REVISION_CONFIRMED"].includes(
      String(plan.status || "").toUpperCase()
    )
  );

  return (
    <>
      <SummaryGrid>
        <SummaryCard
          title="Total Rencana Anggaran"
          numericValue={plans.length}
          description="Rencana bulanan tercatat"
          icon={CalendarRange}
          color="blue"
          index={0}
        />

        <SummaryCard
          title="Rencana Dikonfirmasi"
          numericValue={confirmedPlans.length}
          description="Telah dikonfirmasi"
          icon={CircleCheck}
          color="green"
          index={1}
        />

        <SummaryCard
          title="Total Aktivitas"
          numericValue={items.length}
          description="Aktivitas dari seluruh rencana"
          icon={ClipboardList}
          color="orange"
          index={2}
        />

        <SummaryCard
          title="Estimasi Rencana Terbaru"
          numericValue={
            latestPlan?.totalEstimatedBudget ?? totalEstimasi
          }
          formatter={formatRupiah}
          description={
            latestPlan
              ? formatBulan(latestPlan.month, latestPlan.year)
              : "Belum ada rencana"
          }
          icon={Banknote}
          color="violet"
          index={3}
        />
      </SummaryGrid>

      <motion.section
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35, delay: 0.2 }}
        className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900"
      >
        <div className="border-b border-slate-100 px-4 py-4 dark:border-slate-800 sm:px-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-sm font-bold text-slate-800 dark:text-slate-100">
                Aktivitas Rencana Anggaran
              </h2>

              <p className="mt-1 text-xs text-slate-400">
                Aktivitas dalam rencana anggaran bulanan terbaru.
              </p>
            </div>

            {latestPlan && (
              <div className="text-right">
                <p className="text-xs font-semibold text-slate-700 dark:text-slate-200">
                  {formatBulan(latestPlan.month, latestPlan.year)}
                </p>

                <StatusLabel status={latestPlan.status} />
              </div>
            )}
          </div>
        </div>

        {!latestPlan || latestItems.length === 0 ? (
          <EmptyState
            title="Belum ada rencana anggaran"
            description="Rencana anggaran bulanan dan aktivitasnya akan ditampilkan di bagian ini."
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-[700px] w-full text-left">
              <thead className="bg-slate-50 dark:bg-slate-800/60">
                <tr>
                  {[
                    "Nama Aktivitas",
                    "Tanggal Kegiatan",
                    "Batas Konfirmasi",
                    "Estimasi Anggaran",
                    "Tindak Lanjut",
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
                {latestItems.map((item, index) => (
                  <motion.tr
                    key={item.id || index}
                    initial={{ opacity: 0, x: -8 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{
                      duration: 0.25,
                      delay: Math.min(index * 0.04, 0.3),
                    }}
                    className="transition-colors hover:bg-slate-50/70 dark:hover:bg-slate-800/40"
                  >
                    <td className="px-4 py-3">
                      <p className="text-xs font-semibold text-slate-700 dark:text-slate-200">
                        {item.activityName || "—"}
                      </p>

                      <p className="mt-1 text-[10px] text-slate-400">
                        {item.id || "—"}
                      </p>
                    </td>

                    <td className="whitespace-nowrap px-4 py-3 text-xs text-slate-600 dark:text-slate-300">
                      {formatTanggal(item.activityDate)}
                    </td>

                    <td className="whitespace-nowrap px-4 py-3 text-xs text-slate-600 dark:text-slate-300">
                      {formatTanggal(item.confirmationDeadline)}
                    </td>

                    <td className="whitespace-nowrap px-4 py-3 text-xs font-semibold text-slate-700 dark:text-slate-200">
                      {formatRupiah(item.estimatedBudget)}
                    </td>

                    <td className="px-4 py-3">
                      <StatusLabel status={item.followUpStatus} />
                    </td>
                  </motion.tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </motion.section>
    </>
  );
}

export default function Anggaran() {
  const [activeTab, setActiveTab] = useState("pd");

  const { anggaranOperasional } = useProjectData();

  const data = anggaranOperasional || {};

  const plans = useMemo(
    () =>
      Array.isArray(data.monthlyPlans)
        ? data.monthlyPlans
        : [],
    [data.monthlyPlans]
  );

  const items = useMemo(
    () =>
      Array.isArray(data.monthlyItems)
        ? data.monthlyItems
        : [],
    [data.monthlyItems]
  );

  const entries = useMemo(
    () =>
      Array.isArray(data.persekotEntries)
        ? data.persekotEntries
        : [],
    [data.persekotEntries]
  );

  return (
    <motion.main
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={pageTransition}
      className="mx-auto flex w-full max-w-[1440px] flex-col gap-5 text-slate-800 dark:text-slate-200"
    >
      <motion.header
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35 }}
        className="flex flex-col gap-2 pb-1"
      >
        <div className="flex items-center gap-2">
          <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-blue-600 text-white shadow-sm">
            <Wallet size={19} />
          </span>

          <div>
            <h1 className="text-xl font-bold tracking-tight text-slate-800 dark:text-slate-100 sm:text-2xl">
              Anggaran Operasional
            </h1>

            <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
              Pengelolaan Persekot Dinas dan Rencana Anggaran Proyek
            </p>
          </div>
        </div>
      </motion.header>

      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35, delay: 0.08 }}
      >
        <AnggaranOperasionalTabs
          activeTab={activeTab}
          onChange={setActiveTab}
        />
      </motion.div>

      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.3, delay: 0.12 }}
        className="flex flex-wrap items-center justify-between gap-2"
      >
        <div>
          <h2 className="text-base font-bold text-slate-800 dark:text-slate-100">
            {activeTab === "pd"
              ? "Persekot Dinas"
              : "Rencana Anggaran"}
          </h2>

          <p className="mt-1 text-xs text-slate-400 dark:text-slate-500">
            {activeTab === "pd"
              ? "Pemantauan pengajuan dan realisasi Persekot Dinas."
              : "Pemantauan rencana kebutuhan anggaran operasional bulanan."}
          </p>
        </div>

        <span className="inline-flex items-center gap-1.5 rounded-full bg-blue-50 px-2.5 py-1 text-[10px] font-semibold text-blue-700 dark:bg-blue-500/10 dark:text-blue-400">
          <span className="h-1.5 w-1.5 rounded-full bg-blue-500" />
          Data tersimpan terpusat
        </span>
      </motion.div>

      <AnimatePresence mode="wait">
        <motion.div
          key={activeTab}
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -8 }}
          transition={contentTransition}
          className="flex flex-col gap-5"
        >
          {activeTab === "pd" ? (
            <PersekotOverview entries={entries} />
          ) : (
            <RencanaAnggaranOverview
              plans={plans}
              items={items}
            />
          )}
        </motion.div>
      </AnimatePresence>
    </motion.main>
  );
}
