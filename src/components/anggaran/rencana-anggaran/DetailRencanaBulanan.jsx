
import { motion } from "framer-motion";
import {
  X,
  CalendarDays,
  ClipboardList,
  Banknote,
  Pencil,
  RotateCcw,
  FileCheck2,
  Clock3,
} from "lucide-react";

const rupiah = (value) =>
  new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(Number(value) || 0);

const tanggal = (value) => {
  if (!value) return "—";

  const [year, month, day] = String(value).slice(0, 10).split("-");
  return new Date(Number(year), Number(month) - 1, Number(day))
    .toLocaleDateString("id-ID", {
      day: "2-digit",
      month: "long",
      year: "numeric",
    });
};

const statusLabel = {
  DRAFT: "Draft",
  READY: "Dikonfirmasi",
  REVISION_DRAFT: "Draft Revisi",
  REVISION_WAITING: "Menunggu Konfirmasi",
  REVISION_CONFIRMED: "Revisi Dikonfirmasi",
};

export default function DetailRencanaBulanan({
  plan,
  activities = [],
  onClose,
  onEdit,
  onRevise,
  onConfirm,
}) {
  const isDraft = ["DRAFT", "REVISION_DRAFT"].includes(
    String(plan.status).toUpperCase()
  );

  const isConfirmed = [
    "READY",
    "REVISION_CONFIRMED",
  ].includes(String(plan.status).toUpperCase());

  return (
    <motion.div
      className="fixed inset-0 z-[1000] flex items-center justify-center bg-slate-950/50 p-3 backdrop-blur-[2px]"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <motion.div
        initial={{ opacity: 0, y: 20, scale: 0.98 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: 16, scale: 0.98 }}
        className="flex max-h-[90vh] w-full max-w-4xl flex-col overflow-hidden rounded-2xl bg-white shadow-2xl dark:bg-slate-900"
      >
        <div className="flex items-start justify-between border-b border-slate-100 px-5 py-4 dark:border-slate-800">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-base font-bold text-slate-800 dark:text-slate-100">
                Detail Rencana Anggaran
              </h2>
              <span className="rounded-full bg-blue-50 px-2 py-1 text-[10px] font-semibold text-blue-600">
                v{plan.version || 1}
              </span>
            </div>
            <p className="mt-1 text-xs text-slate-400">
              {plan.id} ·{" "}
              {new Date(
                Number(plan.year),
                Number(plan.month) - 1,
                1
              ).toLocaleDateString("id-ID", {
                month: "long",
                year: "numeric",
              })}
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-2 text-slate-400 hover:bg-slate-100"
          >
            <X size={18} />
          </button>
        </div>

        <div className="flex-1 space-y-5 overflow-y-auto p-5">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <div className="rounded-xl border border-slate-200 p-3 dark:border-slate-700">
              <p className="text-[10px] text-slate-400">Status Rencana</p>
              <p className="mt-2 text-sm font-bold text-slate-700 dark:text-slate-200">
                {statusLabel[plan.status] || plan.status}
              </p>
            </div>

            <div className="rounded-xl border border-slate-200 p-3 dark:border-slate-700">
              <p className="text-[10px] text-slate-400">Jumlah Aktivitas</p>
              <p className="mt-2 text-sm font-bold text-slate-700 dark:text-slate-200">
                {activities.length} aktivitas
              </p>
            </div>

            <div className="rounded-xl border border-slate-200 p-3 dark:border-slate-700">
              <p className="text-[10px] text-slate-400">Total Estimasi</p>
              <p className="mt-2 text-sm font-bold text-blue-600">
                {rupiah(plan.totalEstimatedBudget)}
              </p>
            </div>
          </div>

          <section>
            <div className="mb-3 flex items-center gap-2">
              <ClipboardList size={16} className="text-blue-600" />
              <h3 className="text-xs font-bold text-slate-700 dark:text-slate-200">
                Rincian Aktivitas
              </h3>
            </div>

            <div className="overflow-x-auto rounded-xl border border-slate-200 dark:border-slate-700">
              <table className="w-full min-w-[700px] text-left">
                <thead className="bg-slate-50 dark:bg-slate-800">
                  <tr>
                    {[
                      "Aktivitas",
                      "Tanggal Kegiatan",
                      "Batas H-21",
                      "Estimasi",
                      "Tindak Lanjut",
                    ].map((heading) => (
                      <th
                        key={heading}
                        className="px-3 py-3 text-[10px] font-bold uppercase tracking-wide text-slate-400"
                      >
                        {heading}
                      </th>
                    ))}
                  </tr>
                </thead>

                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {activities.map((item) => (
                    <tr key={item.id}>
                      <td className="px-3 py-3">
                        <p className="text-xs font-semibold text-slate-700 dark:text-slate-200">
                          {item.activityName}
                        </p>
                        <p className="mt-1 text-[10px] text-slate-400">
                          {item.id}
                        </p>
                        {item.description && (
                          <p className="mt-1 max-w-xs text-[10px] text-slate-400">
                            {item.description}
                          </p>
                        )}
                      </td>

                      <td className="whitespace-nowrap px-3 py-3 text-xs text-slate-600 dark:text-slate-300">
                        {tanggal(item.activityDate)}
                      </td>

                      <td className="whitespace-nowrap px-3 py-3">
                        <p className="text-xs text-slate-600 dark:text-slate-300">
                          {tanggal(item.confirmationDeadline)}
                        </p>
                        <span
                          className={`mt-1 inline-flex rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                            item.deadlineStatus === "OVERDUE"
                              ? "bg-red-50 text-red-600"
                              : "bg-emerald-50 text-emerald-600"
                          }`}
                        >
                          {item.deadlineStatus === "OVERDUE"
                            ? "Terlambat"
                            : "Tepat waktu"}
                        </span>
                      </td>

                      <td className="whitespace-nowrap px-3 py-3 text-xs font-semibold text-slate-700 dark:text-slate-200">
                        {rupiah(item.estimatedBudget)}
                      </td>

                      <td className="px-3 py-3 text-xs text-slate-500">
                        {item.followUpStatus === "IN_PERSEKOT"
                          ? "Dalam Persekot"
                          : item.followUpStatus === "COMPLETED"
                            ? "Selesai"
                            : "Belum ditindaklanjuti"}
                      </td>
                    </tr>
                  ))}

                  {activities.length === 0 && (
                    <tr>
                      <td
                        colSpan={5}
                        className="px-3 py-10 text-center text-xs text-slate-400"
                      >
                        Belum ada aktivitas pada rencana ini.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </section>

          {Array.isArray(plan.revisionHistory) &&
            plan.revisionHistory.length > 0 && (
              <section>
                <div className="mb-3 flex items-center gap-2">
                  <Clock3 size={16} className="text-blue-600" />
                  <h3 className="text-xs font-bold text-slate-700 dark:text-slate-200">
                    Riwayat Versi dan Revisi
                  </h3>
                </div>

                <div className="space-y-2">
                  {plan.revisionHistory.map((revision, index) => (
                    <div
                      key={`${revision.version}-${index}`}
                      className="rounded-lg border border-slate-200 px-3 py-3 dark:border-slate-700"
                    >
                      <p className="text-xs font-semibold text-slate-700 dark:text-slate-200">
                        Versi {revision.version || index + 1}
                      </p>
                      <p className="mt-1 text-[10px] text-slate-400">
                        {revision.savedAt
                          ? new Date(revision.savedAt).toLocaleString("id-ID")
                          : "Riwayat revisi"}
                      </p>
                      <p className="mt-1 text-xs text-slate-500">
                        {rupiah(revision.totalEstimatedBudget)}
                      </p>
                    </div>
                  ))}
                </div>
              </section>
            )}

          {isConfirmed && (
            <div className="flex items-start gap-2 rounded-lg bg-blue-50 px-3 py-3 text-blue-700 dark:bg-blue-500/10 dark:text-blue-300">
              <FileCheck2 size={16} className="mt-0.5 shrink-0" />
              <p className="text-[11px] leading-relaxed">
                Rencana ini telah dikonfirmasi. Perubahan berikutnya harus melalui proses revisi dan konfirmasi ulang.
              </p>
            </div>
          )}
        </div>

        <div className="flex flex-wrap justify-end gap-2 border-t border-slate-100 px-5 py-4 dark:border-slate-800">
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg border border-slate-200 px-4 py-2.5 text-xs font-semibold text-slate-600 hover:bg-slate-50"
          >
            Tutup
          </button>

          {isDraft && (
            <>
              <button
                type="button"
                onClick={onEdit}
                className="inline-flex items-center gap-1.5 rounded-lg border border-blue-200 px-4 py-2.5 text-xs font-semibold text-blue-600 hover:bg-blue-50"
              >
                <Pencil size={14} />
                Edit Draft
              </button>

              <button
                type="button"
                onClick={onConfirm}
                className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-4 py-2.5 text-xs font-semibold text-white hover:bg-blue-700"
              >
                <FileCheck2 size={14} />
                Konfirmasi Rencana
              </button>
            </>
          )}

          {isConfirmed && (
            <button
              type="button"
              onClick={onRevise}
              className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-4 py-2.5 text-xs font-semibold text-white hover:bg-blue-700"
            >
              <RotateCcw size={14} />
              Buat Revisi
            </button>
          )}
        </div>
      </motion.div>
    </motion.div>
  );
}
