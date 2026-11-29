
import { AnimatePresence, motion } from "framer-motion";
import { Archive, RotateCcw, X } from "lucide-react";

export default function ArsipConfirmModal({
  open,
  action,
  project,
  onClose,
  onConfirm,
}) {
  const isArchive = action === "arsip";

  return (
    <AnimatePresence>
      {open && project && (
        <motion.div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-950/45 p-4 backdrop-blur-[2px]"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) onClose();
          }}
        >
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-labelledby="arsip-confirm-title"
            initial={{ opacity: 0, y: 18, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.98 }}
            transition={{ duration: 0.2 }}
            className="w-full max-w-md overflow-hidden rounded-2xl bg-white shadow-2xl"
          >
            <div className="h-1 bg-gradient-to-r from-[#0875D1] to-cyan-300" />

            <div className="flex items-start justify-between border-b border-slate-100 px-5 py-4">
              <div className="flex items-center gap-3">
                <span
                  className={`grid h-10 w-10 place-items-center rounded-xl ${
                    isArchive
                      ? "bg-blue-50 text-[#0875D1]"
                      : "bg-amber-50 text-amber-700"
                  }`}
                >
                  {isArchive ? (
                    <Archive size={19} />
                  ) : (
                    <RotateCcw size={19} />
                  )}
                </span>

                <div>
                  <h2
                    id="arsip-confirm-title"
                    className="text-sm font-bold text-slate-800"
                  >
                    {isArchive
                      ? "Arsipkan Proyek?"
                      : "Buka Kembali Proyek?"}
                  </h2>

                  <p className="mt-0.5 text-[11px] text-slate-500">
                    Konfirmasi tindakan pengelolaan arsip
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={onClose}
                aria-label="Tutup"
                className="rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
              >
                <X size={17} />
              </button>
            </div>

            <div className="px-5 py-5">
              <p className="text-xs leading-relaxed text-slate-600">
                {isArchive
                  ? "Apakah Anda yakin ingin mengarsipkan seluruh proyek ini? Data bidang pekerjaan, eviden, dan riwayat tetap tersimpan."
                  : "Apakah Anda yakin ingin membuka kembali proyek ini? Proyek akan kembali ke daftar Aktif."}
              </p>

              <div className="mt-4 rounded-lg border border-slate-200 bg-slate-50 p-3">
                <p className="text-[10px] font-semibold uppercase tracking-wide text-slate-400">
                  Proyek
                </p>

                <p className="mt-1 text-xs font-semibold text-slate-800">
                  {project.NamaProyek}
                </p>

                <p className="mt-1 text-[10px] text-slate-500">
                  {project.ProyekId} · {project.jenisLabel}
                </p>
              </div>
            </div>

            <div className="flex justify-end gap-2 border-t border-slate-100 bg-slate-50/70 px-5 py-4">
              <button
                type="button"
                onClick={onClose}
                className="rounded-lg border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-600 transition hover:bg-slate-50"
              >
                Batal
              </button>

              <button
                type="button"
                onClick={onConfirm}
                className={`rounded-lg px-4 py-2 text-xs font-semibold text-white transition ${
                  isArchive
                    ? "bg-[#0875D1] hover:bg-[#0666b8]"
                    : "bg-amber-600 hover:bg-amber-700"
                }`}
              >
                {isArchive ? "Ya, Arsipkan" : "Ya, Buka Kembali"}
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
