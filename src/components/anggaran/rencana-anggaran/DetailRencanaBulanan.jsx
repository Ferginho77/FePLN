import { motion } from "framer-motion";
import {
  X,
  ClipboardList,
  Pencil,
  RotateCcw,
  FileCheck2,
  Clock3,
  Lock,
  Trash2,
} from "lucide-react";

const RUPIAH = (value) =>
  new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(Number(value) || 0);

const TANGGAL = (value) => {
  if (!value) return "—";

  const [year, month, day] = String(value).slice(0, 10).split("-");

  return new Date(
    Number(year),
    Number(month) - 1,
    Number(day)
  ).toLocaleDateString("id-ID", {
    day: "2-digit",
    month: "long",
    year: "numeric",
  });
};

const STATUS = {
  DRAFT: "Draft",
  READY: "Dikonfirmasi",
  REVISION_DRAFT: "Draft Revisi",
  REVISION_WAITING: "Menunggu Konfirmasi",
  REVISION_CONFIRMED: "Revisi Dikonfirmasi",
};

const STATUS_FOLLOW_UP = {
  PENDING: "Belum ditindaklanjuti",
  IN_PERSEKOT: "Dalam Persekot Dinas",
  COMPLETED: "Selesai",
};

const BIDANG = {
  pengadaan: "Pengadaan Tanah",
  row: "Kompensasi ROW",
  sertifikasi: "Sertifikasi",
  perizinan: "Perizinan",
};

export default function DetailRencanaBulanan({
  plan,
  activities = [],
  onClose,
  onEdit,
  onRevise,
  onConfirm,
  onDeleteActivity,
}) {
  const status = String(plan?.status || "").toUpperCase();

  const isDraft = [
    "DRAFT",
    "REVISION_DRAFT",
  ].includes(status);

  const isConfirmed = [
    "READY",
    "REVISION_CONFIRMED",
  ].includes(status);

  const total = activities.reduce(
    (sum, item) =>
      sum + Math.max(0, Number(item.estimatedBudget) || 0),
    0
  );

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
        className="flex max-h-[90vh] w-full max-w-5xl flex-col overflow-hidden rounded-2xl bg-white shadow-2xl dark:bg-slate-900"
      >
        <div className="flex items-start justify-between border-b border-slate-100 px-5 py-4 dark:border-slate-800">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-base font-bold text-slate-800 dark:text-slate-100">
                Detail Rencana Anggaran
              </h2>

              <span className="rounded-full bg-blue-50 px-2 py-1 text-[10px] font-semibold text-blue-600 dark:bg-blue-500/10 dark:text-blue-400">
                Versi {plan.version || 1}
              </span>

              {isConfirmed && (
                <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-1 text-[10px] font-semibold text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-400">
                  <Lock size={10} />
                  Terkunci
                </span>
              )}
            </div>

            <p className="mt-1 text-xs text-slate-400">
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
            className="rounded-lg p-2 text-slate-400 transition hover:bg-slate-100 dark:hover:bg-slate-800"
          >
            <X size={18} />
          </button>
        </div>

        <div className="flex-1 space-y-5 overflow-y-auto p-5">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <div className="rounded-xl border border-slate-200 p-3 dark:border-slate-700">
              <p className="text-[10px] text-slate-400">
                Status Rencana
              </p>

              <p className="mt-2 text-sm font-bold text-slate-700 dark:text-slate-200">
                {STATUS[status] || plan.status}
              </p>
            </div>

            <div className="rounded-xl border border-slate-200 p-3 dark:border-slate-700">
              <p className="text-[10px] text-slate-400">
                Jumlah Aktivitas
              </p>

              <p className="mt-2 text-sm font-bold text-slate-700 dark:text-slate-200">
                {activities.length} aktivitas
              </p>
            </div>

            <div className="rounded-xl border border-slate-200 p-3 dark:border-slate-700">
              <p className="text-[10px] text-slate-400">
                Total Estimasi
              </p>

              <p className="mt-2 text-sm font-bold text-blue-600 dark:text-blue-400">
                {RUPIAH(total)}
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

            {activities.length === 0 ? (
              <div className="rounded-xl border border-dashed border-slate-300 px-4 py-10 text-center dark:border-slate-700">
                <p className="text-xs text-slate-400">
                  Belum ada aktivitas pada rencana ini.
                </p>
              </div>
            ) : (
              <div className="space-y-3">
                {activities.map((item, index) => {
                  const linked = Boolean(item.persekotId);

                  return (
                    <article
                      key={item.id}
                      className="rounded-xl border border-slate-200 p-4 dark:border-slate-700"
                    >
                      <div className="flex flex-wrap items-start justify-between gap-3">
                        <div className="flex min-w-0 items-start gap-3">
                          <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-blue-50 text-xs font-bold text-blue-600 dark:bg-blue-500/10 dark:text-blue-400">
                            {index + 1}
                          </span>

                          <div className="min-w-0">
                            <h4 className="text-xs font-bold text-slate-700 dark:text-slate-200">
                              {item.activityName || "Aktivitas tanpa nama"}
                            </h4>

                            {item.description && (
                              <p className="mt-1 text-[11px] leading-relaxed text-slate-400">
                                {item.description}
                              </p>
                            )}
                          </div>
                        </div>

                        {linked ? (
                          <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2 py-1 text-[10px] font-semibold text-slate-500 dark:bg-slate-800 dark:text-slate-400">
                            <Lock size={10} />
                            Terhubung ke Persekot
                          </span>
                        ) : (
                          isDraft &&
                          onDeleteActivity && (
                            <button
                              type="button"
                              onClick={() => onDeleteActivity(item)}
                              title="Hapus aktivitas"
                              className="rounded-lg p-2 text-slate-400 transition hover:bg-red-50 hover:text-red-600 dark:hover:bg-red-500/10"
                            >
                              <Trash2 size={14} />
                            </button>
                          )
                        )}
                      </div>

                      <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
                        <div>
                          <p className="text-[10px] text-slate-400">
                            Proyek
                          </p>

                          <p className="mt-1 text-xs font-semibold text-slate-700 dark:text-slate-200">
                            {item.projectName || "Belum dipilih"}
                          </p>
                        </div>

                        <div>
                          <p className="text-[10px] text-slate-400">
                            Bidang
                          </p>

                          <p className="mt-1 text-xs font-semibold text-slate-700 dark:text-slate-200">
                            {BIDANG[item.bidangKey] || item.bidangName || "Belum dipilih"}
                          </p>
                        </div>

                        {item.bidangKey === "perizinan" && (
                          <div>
                            <p className="text-[10px] text-slate-400">
                              Jenis Izin
                            </p>

                            <p className="mt-1 text-xs font-semibold text-slate-700 dark:text-slate-200">
                              {item.permitName || "Belum dipilih"}
                            </p>
                          </div>
                        )}

                        <div className="sm:col-span-2 lg:col-span-3">
                          <p className="text-[10px] text-slate-400">
                            Tahapan
                          </p>

                          <p className="mt-1 text-xs font-semibold text-slate-700 dark:text-slate-200">
                            {item.stageName || "Belum dipilih"}
                          </p>
                        </div>

                        <div>
                          <p className="text-[10px] text-slate-400">
                            Tanggal Kegiatan
                          </p>

                          <p className="mt-1 text-xs text-slate-600 dark:text-slate-300">
                            {TANGGAL(item.activityDate)}
                          </p>
                        </div>

                        <div>
                          <p className="text-[10px] text-slate-400">
                            Batas Konfirmasi H-21
                          </p>

                          <p className="mt-1 text-xs text-slate-600 dark:text-slate-300">
                            {TANGGAL(item.confirmationDeadline)}
                          </p>
                        </div>

                        <div>
                          <p className="text-[10px] text-slate-400">
                            Estimasi Anggaran
                          </p>

                          <p className="mt-1 text-xs font-bold text-blue-600 dark:text-blue-400">
                            {RUPIAH(item.estimatedBudget)}
                          </p>
                        </div>
                      </div>

                      <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-3 dark:border-slate-800">
                        <span
                          className={`rounded-full px-2 py-1 text-[10px] font-semibold ${
                            item.deadlineStatus === "OVERDUE"
                              ? "bg-red-50 text-red-600 dark:bg-red-500/10 dark:text-red-400"
                              : "bg-emerald-50 text-emerald-600 dark:bg-emerald-500/10 dark:text-emerald-400"
                          }`}
                        >
                          {item.deadlineStatus === "OVERDUE"
                            ? "Melewati batas konfirmasi"
                            : "Sesuai batas konfirmasi"}
                        </span>

                        <span className="text-[10px] text-slate-400">
                          {STATUS_FOLLOW_UP[item.followUpStatus] ||
                            "Belum ditindaklanjuti"}
                        </span>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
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
                        {RUPIAH(revision.totalEstimatedBudget)}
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
                Rencana ini telah dikonfirmasi dan dikunci. Perubahan berikutnya
                harus melalui proses revisi dan konfirmasi ulang.
              </p>
            </div>
          )}
        </div>

        <div className="flex flex-wrap justify-end gap-2 border-t border-slate-100 px-5 py-4 dark:border-slate-800">
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg border border-slate-200 px-4 py-2.5 text-xs font-semibold text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300"
          >
            Tutup
          </button>

          {isDraft && (
            <>
              <button
                type="button"
                onClick={onEdit}
                className="inline-flex items-center gap-1.5 rounded-lg border border-blue-200 px-4 py-2.5 text-xs font-semibold text-blue-600 hover:bg-blue-50 dark:border-blue-500/30 dark:hover:bg-blue-500/10"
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