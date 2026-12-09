
import { createPortal } from "react-dom";
import { X, CalendarDays, FolderKanban, FileText, Wallet, Banknote } from "lucide-react";

const rupiah = (value) =>
  new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(Number(value) || 0);

const tanggal = (value) => {
  if (!value) return "—";
  const date = new Date(`${String(value).slice(0, 10)}T00:00:00`);
  return Number.isNaN(date.getTime())
    ? "—"
    : date.toLocaleDateString("id-ID", {
        day: "2-digit",
        month: "long",
        year: "numeric",
      });
};

const bidangLabel = {
  pengadaan: "Pengadaan Tanah",
  row: "Kompensasi ROW",
  sertifikasi: "Sertifikasi",
  perizinan: "Perizinan",
};

const statusLabel = (entry) => {
  const status = String(entry.approvalStatus || "").toUpperCase();
  if (entry.deletedAt || entry.isDeleted) return "Dihapus";
  if (status === "APPROVED") return "Disetujui";
  if (status === "WAITING_APPROVAL") return "Menunggu Persetujuan";
  if (status === "REJECTED") return "Ditolak";
  return "Belum Diajukan";
};

const statusClass = (entry) => {
  const status = String(entry.approvalStatus || "").toUpperCase();
  if (entry.deletedAt || entry.isDeleted || status === "REJECTED") {
    return "bg-red-50 text-red-700 dark:bg-red-500/10 dark:text-red-300";
  }
  if (status === "APPROVED") {
    return "bg-emerald-50 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-300";
  }
  return "bg-amber-50 text-amber-700 dark:bg-amber-500/10 dark:text-amber-300";
};

function Baris({ icon: Icon, label, value }) {
  return (
    <div className="flex items-start gap-3 py-2.5">
      <span className="mt-0.5 text-slate-400"><Icon size={16} /></span>
      <div className="min-w-0 flex-1">
        <p className="text-[11px] text-slate-400">{label}</p>
        <p className="mt-0.5 break-words text-xs font-semibold text-slate-700 dark:text-slate-200">{value || "—"}</p>
      </div>
    </div>
  );
}

export default function DetailPersekot({
  entry,
  project,
  onClose,
  onEdit,
  onDelete,
}) {
  if (!entry) return null;

  return createPortal(
    <div className="fixed inset-0 z-[10000] flex items-center justify-center overflow-y-auto bg-slate-950/50 p-3 backdrop-blur-sm">
      <div className="my-auto w-full max-w-xl overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl animate-in fade-in zoom-in-95 duration-200 dark:border-slate-700 dark:bg-slate-900">
        <div className="flex items-start justify-between border-b border-slate-100 px-5 py-4 dark:border-slate-800">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-base font-bold text-slate-800 dark:text-slate-100">Detail Persekot Dinas</h2>
              <span className={`rounded-full px-2.5 py-1 text-[10px] font-semibold ${statusClass(entry)}`}>
                {statusLabel(entry)}
              </span>
            </div>
            <p className="mt-1 text-xs text-slate-500">{entry.id}</p>
          </div>
          <button type="button" onClick={onClose} aria-label="Tutup" className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800">
            <X size={18} />
          </button>
        </div>

        <div className="space-y-1 px-5 py-3">
          <Baris icon={FileText} label="Aktivitas Rencana Anggaran" value={entry.activityName || entry.monthlyItemId} />
          <Baris icon={FolderKanban} label="Proyek" value={project?.NamaProyek || entry.projectId} />
          <Baris icon={FolderKanban} label="Bidang" value={bidangLabel[entry.bidangKey]} />
          {entry.bidangKey === "perizinan" && (
            <Baris icon={FileText} label="Jenis Izin" value={entry.permitName || entry.permitId} />
          )}
          <Baris icon={FileText} label="Tahapan" value={entry.stageName || entry.stageId} />
          <Baris icon={CalendarDays} label="Durasi" value={`${entry.durationDays || 0} hari`} />
          <Baris icon={CalendarDays} label="Tanggal Pencatatan" value={tanggal(entry.createdAt || entry.submittedAt)} />
          <div className="my-2 grid grid-cols-1 gap-3 rounded-xl bg-slate-50 p-3 dark:bg-slate-800/70 sm:grid-cols-2">
            <div>
              <p className="text-[11px] text-slate-500">Anggaran Persekot</p>
              <p className="mt-1 text-sm font-bold text-slate-800 dark:text-slate-100">{rupiah(entry.budgetAmount)}</p>
            </div>
            <div>
              <p className="text-[11px] text-slate-500">Realisasi</p>
              <p className="mt-1 text-sm font-bold text-emerald-700 dark:text-emerald-300">{rupiah(entry.realizationAmount)}</p>
            </div>
            <div className="sm:col-span-2">
              <p className="text-[11px] text-slate-500">Sisa Anggaran</p>
              <p className="mt-1 text-sm font-bold text-blue-700 dark:text-blue-300">{rupiah((Number(entry.budgetAmount) || 0) - (Number(entry.realizationAmount) || 0))}</p>
            </div>
          </div>
          {entry.approvalNote && (
            <div className="rounded-lg border border-slate-200 p-3 dark:border-slate-700">
              <p className="text-[11px] text-slate-400">Catatan Persetujuan</p>
              <p className="mt-1 text-xs text-slate-600 dark:text-slate-300">{entry.approvalNote}</p>
            </div>
          )}
        </div>

        <div className="flex flex-col-reverse gap-2 border-t border-slate-100 px-5 py-4 dark:border-slate-800 sm:flex-row sm:justify-between">
          <button type="button" onClick={onDelete} className="rounded-lg border border-red-200 px-4 py-2.5 text-xs font-semibold text-red-600 hover:bg-red-50 dark:border-red-900/50 dark:hover:bg-red-500/10">
            Hapus Persekot
          </button>
          <div className="flex flex-col-reverse gap-2 sm:flex-row">
            <button type="button" onClick={onClose} className="rounded-lg border border-slate-200 px-4 py-2.5 text-xs font-semibold text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800">Tutup</button>
            <button type="button" onClick={onEdit} disabled={Boolean(entry.deletedAt || entry.isDeleted)} className="rounded-lg bg-[#0875D1] px-4 py-2.5 text-xs font-semibold text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50">Ubah Anggaran / Realisasi</button>
          </div>
        </div>
      </div>
    </div>,
    document.body
  );
}
