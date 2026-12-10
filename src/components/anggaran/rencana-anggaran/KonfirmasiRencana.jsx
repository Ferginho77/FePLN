import { createPortal } from "react-dom";
import { motion } from "framer-motion";
import {
  X, FileCheck2, CalendarDays, ClipboardList,
  Banknote, AlertCircle,
} from "lucide-react";

const rupiah = (value) =>
  new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(Number(value) || 0);

const tanggal = (value) => {
  if (!value) return "Belum ditentukan";
  const [year, month, day] = String(value).slice(0, 10).split("-");
  if (!year || !month || !day) return "Belum ditentukan";
  return new Date(
    Number(year),
    Number(month) - 1,
    Number(day),
  ).toLocaleDateString("id-ID", {
    day: "2-digit",
    month: "long",
    year: "numeric",
  });
};

export default function KonfirmasiRencana({
  plan,
  activities = [],
  onClose,
  onConfirm,
}) {
  const isRevision = String(plan?.status || "").includes("REVISION");
  const total = activities.reduce(
    (sum, item) => sum + (Number(item.estimatedBudget) || 0),
    0,
  );

  if (!plan) return null;

  return createPortal(
    <motion.div
      className="fixed inset-0 z-[2147483002] flex items-center justify-center bg-slate-950/65 p-3 backdrop-blur-sm"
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
        className="w-full max-w-md overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl dark:border-slate-700 dark:bg-slate-900"
      >
        <header className="flex items-center justify-between border-b border-slate-100 px-5 py-4 dark:border-slate-800">
          <div className="flex items-center gap-2">
            <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-blue-50 text-blue-600 dark:bg-blue-500/10 dark:text-blue-300">
              <FileCheck2 size={19} />
            </span>
            <div>
              <h2 className="text-sm font-bold text-slate-800 dark:text-slate-100">
                {isRevision ? "Konfirmasi Revisi" : "Tandai Anggaran Siap"}
              </h2>
              <p className="text-[10px] text-slate-400">
                Periksa ringkasan sebelum melanjutkan.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-2 text-slate-400 transition hover:bg-slate-100 dark:hover:bg-slate-800"
            aria-label="Tutup konfirmasi"
          >
            <X size={17} />
          </button>
        </header>

        <div className="space-y-4 p-5">
          <div className="rounded-xl border border-slate-200 p-3 dark:border-slate-700">
            <div className="flex items-center gap-2">
              <CalendarDays size={15} className="text-blue-600" />
              <span className="text-xs text-slate-500">Periode Rencana</span>
            </div>
            <p className="mt-2 text-sm font-bold text-slate-800 dark:text-slate-100">
              {new Date(
                Number(plan.year),
                Number(plan.month) - 1,
                1,
              ).toLocaleDateString("id-ID", {
                month: "long",
                year: "numeric",
              })}
            </p>
            <p className="mt-1 text-[10px] text-slate-400">{plan.id}</p>
          </div>

          <div className="rounded-xl border border-blue-100 bg-blue-50/70 p-3 dark:border-blue-900/40 dark:bg-blue-500/10">
            <div className="flex items-center gap-2 text-blue-700 dark:text-blue-300">
              <CalendarDays size={14} />
              <span className="text-[10px] font-semibold">Batas Persiapan</span>
            </div>
            <p className="mt-1 text-sm font-bold text-blue-800 dark:text-blue-200">
              {tanggal(plan.preparationDate)}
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
                {rupiah(total)}
              </p>
            </div>
          </div>

          <div className="flex items-start gap-2 rounded-lg bg-amber-50 px-3 py-3 text-amber-700 dark:bg-amber-500/10 dark:text-amber-300">
            <AlertCircle size={16} className="mt-0.5 shrink-0" />
            <p className="text-[11px] leading-relaxed">
              Setelah dikonfirmasi, rencana tidak dapat diedit secara langsung.
              Perubahan selanjutnya harus melalui proses revisi. Seluruh aktivitas
              pada rencana ini akan tersedia di Persekot Dinas.
            </p>
          </div>
        </div>

        <footer className="flex justify-end gap-2 border-t border-slate-100 px-5 py-4 dark:border-slate-800">
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg border border-slate-200 px-4 py-2.5 text-xs font-semibold text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
          >
            Periksa Kembali
          </button>
          <button
            type="button"
            onClick={onConfirm}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#216A9A] px-4 py-2.5 text-xs font-semibold text-white hover:bg-[#18577F]"
          >
            <FileCheck2 size={14} />
            Ya, Konfirmasi
          </button>
        </footer>
      </motion.div>
    </motion.div>,
    document.body,
  );
}