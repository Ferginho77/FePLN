
import { createPortal } from "react-dom";
import { AlertTriangle, X } from "lucide-react";

export default function KonfirmasiPerubahan({
  isOpen = false,
  title = "Perubahan belum disimpan",
  description = "Anda memiliki perubahan yang belum disimpan. Jika meninggalkan halaman ini, perubahan tersebut akan hilang.",
  cancelLabel = "Kembali",
  confirmLabel = "Tetap keluar",
  onCancel,
  onConfirm,
}) {
  if (!isOpen) return null;

  return createPortal(
    <div
      className="fixed inset-0 z-[9999] flex items-center justify-center bg-slate-950/45 p-4 backdrop-blur-sm"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) {
          onCancel?.();
        }
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="konfirmasi-perubahan-title"
        aria-describedby="konfirmasi-perubahan-description"
        className="w-full max-w-md animate-in fade-in zoom-in-95 rounded-2xl border border-slate-200 bg-white p-5 shadow-2xl duration-200"
      >
        {/* Header Modal */}
        <div className="mb-4 flex items-start justify-between">
          <div className="flex h-11 w-11 items-center justify-center rounded-full bg-amber-100">
            <AlertTriangle className="h-5 w-5 text-amber-600" />
          </div>

          <button
            type="button"
            onClick={onCancel}
            aria-label="Tutup konfirmasi"
            className="rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
          >
            <X size={18} />
          </button>
        </div>

        {/* Isi Modal */}
        <div className="space-y-2">
          <h2
            id="konfirmasi-perubahan-title"
            className="text-base font-bold text-slate-800"
          >
            {title}
          </h2>

          <p
            id="konfirmasi-perubahan-description"
            className="text-sm leading-relaxed text-slate-500"
          >
            {description}
          </p>
        </div>

        {/* Tombol Aksi */}
        <div className="mt-6 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
          <button
            type="button"
            onClick={onCancel}
            className="rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-xs font-semibold text-slate-600 transition hover:bg-slate-50"
          >
            {cancelLabel}
          </button>

          <button
            type="button"
            onClick={onConfirm}
            className="rounded-lg bg-[#0875D1] px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-blue-700"
          >
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>,
    document.body,
  );
}
