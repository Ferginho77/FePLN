
import { motion } from "framer-motion";
import {
  X,
  FileCheck2,
  CalendarDays,
  ClipboardList,
  Banknote,
  AlertCircle,
} from "lucide-react";

const rupiah = (value) =>
  new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(Number(value) || 0);

export default function KonfirmasiRencana({
  plan,
  activities = [],
  onClose,
  onConfirm,
}) {
  const isRevision = String(plan.status).includes("REVISION");

  return (
    <motion.div
      className="fixed inset-0 z-[1100] flex items-center justify-center bg-slate-950/50 p-3 backdrop-blur-[2px]"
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
        exit={{ opacity: 0, y: 12, scale: 0.98 }}
        className="w-full max-w-md overflow-hidden rounded-2xl bg-white shadow-2xl dark:bg-slate-900"
      >
        <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4 dark:border-slate-800">
          <div className="flex items-center gap-2">
            <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-blue-50 text-blue-600">
              <FileCheck2 size={19} />
            </span>
            <div>
              <h2 className="text-sm font-bold text-slate-800 dark:text-slate-100">
                {isRevision
                  ? "Konfirmasi Revisi"
                  : "Konfirmasi Rencana"}
              </h2>
              <p className="text-[10px] text-slate-400">
                Periksa ringkasan sebelum melanjutkan.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-2 text-slate-400 hover:bg-slate-100"
          >
            <X size={17} />
          </button>
        </div>

        <div className="space-y-4 p-5">
          <div className="rounded-xl border border-slate-200 p-3 dark:border-slate-700">
            <div className="flex items-center gap-2">
              <CalendarDays size={15} className="text-blue-600" />
              <span className="text-xs text-slate-500">
                Periode Rencana
              </span>
            </div>
            <p className="mt-2 text-sm font-bold text-slate-800 dark:text-slate-100">
              {new Date(
                Number(plan.year),
                Number(plan.month) - 1,
                1
              ).toLocaleDateString("id-ID", {
                month: "long",
                year: "numeric",
              })}
            </p>
            <p className="mt-1 text-[10px] text-slate-400">
              {plan.id}
            </p>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="rounded-xl bg-slate-50 p-3 dark:bg-slate-800">
              <div className="flex items-center gap-2 text-slate-400">
                <ClipboardList size={14} />
                <span className="text-[10px]">Jumlah Aktivitas</span>
              </div>
              <p className="mt-2 text-base font-bold text-slate-700 dark:text-slate-200">
                {activities.length}
              </p>
            </div>

            <div className="rounded-xl bg-blue-50 p-3 dark:bg-blue-500/10">
              <div className="flex items-center gap-2 text-blue-500">
                <Banknote size={14} />
                <span className="text-[10px]">Total Estimasi</span>
              </div>
              <p className="mt-2 text-sm font-bold text-blue-700 dark:text-blue-300">
                {rupiah(
                  activities.reduce(
                    (total, item) =>
                      total + (Number(item.estimatedBudget) || 0),
                    0
                  )
                )}
              </p>
            </div>
          </div>

          <div className="flex items-start gap-2 rounded-lg bg-amber-50 px-3 py-3 text-amber-700">
            <AlertCircle size={16} className="mt-0.5 shrink-0" />
            <p className="text-[11px] leading-relaxed">
              Setelah dikonfirmasi, rencana tidak dapat diedit secara langsung. Perubahan selanjutnya harus melalui proses revisi.
            </p>
          </div>
        </div>

        <div className="flex justify-end gap-2 border-t border-slate-100 px-5 py-4 dark:border-slate-800">
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg border border-slate-200 px-4 py-2.5 text-xs font-semibold text-slate-600 hover:bg-slate-50"
          >
            Periksa Kembali
          </button>

          <button
            type="button"
            onClick={onConfirm}
            className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-4 py-2.5 text-xs font-semibold text-white hover:bg-blue-700"
          >
            <FileCheck2 size={14} />
            Ya, Konfirmasi
          </button>
        </div>
      </motion.div>
    </motion.div>
  );
}
