
import { useMemo, useState } from "react";
import {
  X,
  Pencil,
  Trash2,
  Trophy,
  RotateCcw,
  CalendarDays,
  Target,
  TrendingUp,
  AlertTriangle,
} from "lucide-react";
import KPIDetailProjects from "./KPIDetailProjects";

const NAMA_BIDANG = {
  perizinan: "Perizinan",
  pengadaan: "Pengadaan Tanah",
  row: "Kompensasi ROW",
  sertifikasi: "Sertifikasi",
};

const NAMA_PERIODE = {
  "semester-1": "Semester 1",
  "semester-2": "Semester 2",
  tahunan: "Tahunan",
};

const formatAngka = (value) =>
  new Intl.NumberFormat("id-ID", {
    maximumFractionDigits: 2,
  }).format(Number(value) || 0);

export default function DetailKPI({
  kpi,
  hasil,
  projects = [],
  onClose,
  onEdit,
  onDelete,
  onMarkAchieve,
  onReopen,
}) {
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const projectNames = useMemo(() => {
    const map = new Map();

    projects.forEach((project) => {
      map.set(
        String(project?.ProyekId ?? project?.projectId ?? project?.id ?? ""),
        project?.NamaProyek ?? project?.name ?? project?.nama ?? "Proyek",
      );
    });

    return (kpi?.projectIds || []).map(
      (id) => map.get(String(id)) || `Proyek ${id}`,
    );
  }, [projects, kpi]);

  if (!kpi || !hasil) return null;

  const persen = Math.max(0, Number(hasil.persentase) || 0);
  const status = hasil.status || "Monitoring";
  const achieveManual = Boolean(kpi.manualAchieve);
  const dapatTandaiAchieve = hasil.tercapai && !achieveManual;

  const konfirmasiHapus = async () => {
    try {
      setDeleting(true);

      const berhasil = await onDelete?.(kpi.id);

      if (berhasil === false) {
        setDeleting(false);
        return;
      }

      setShowDeleteConfirm(false);
      onClose?.();
    } finally {
      setDeleting(false);
    }
  };

  return (
    <>
      <div className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-950/50 p-3 backdrop-blur-[2px]">
        <div className="flex max-h-[92vh] w-full max-w-4xl flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl dark:border-slate-700 dark:bg-slate-900">
          <div className="flex items-start justify-between border-b border-slate-100 px-5 py-4 dark:border-slate-800">
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="truncate text-base font-bold text-slate-900 dark:text-slate-100">
                  {kpi.nama || kpi.namaKPI}
                </h2>

                <span
                  className={`rounded-full px-2.5 py-1 text-[10px] font-bold ${
                    status === "On Target" || status === "Achieve"
                      ? "bg-emerald-50 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-300"
                      : status === "Achieve – Terlambat"
                        ? "bg-amber-50 text-amber-700 dark:bg-amber-500/10 dark:text-amber-300"
                        : "bg-blue-50 text-blue-700 dark:bg-blue-500/10 dark:text-blue-300"
                  }`}
                >
                  {status}
                </span>
              </div>

              <p className="mt-1 text-[11px] text-slate-500">
                {NAMA_BIDANG[kpi.bidang] || kpi.bidang} ·{" "}
                {NAMA_PERIODE[kpi.periode] || kpi.periode} {kpi.tahun}
              </p>
            </div>

            <button
              onClick={onClose}
              className="rounded-lg p-2 text-slate-400 hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800"
              aria-label="Tutup"
            >
              <X size={18} />
            </button>
          </div>

          <div className="space-y-4 overflow-y-auto px-5 py-4">
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              <div className="rounded-xl border border-slate-200 p-3 dark:border-slate-700">
                <div className="flex items-center gap-2 text-[10px] font-semibold text-slate-500">
                  <Target size={13} />
                  Target
                </div>

                <p className="mt-2 text-xl font-bold tabular-nums text-slate-900 dark:text-slate-100">
                  {formatAngka(hasil.target)}
                  <span className="text-xs font-semibold text-slate-400">
                    {" "}{hasil.satuan}
                  </span>
                </p>
              </div>

              <div className="rounded-xl border border-slate-200 p-3 dark:border-slate-700">
                <div className="flex items-center gap-2 text-[10px] font-semibold text-slate-500">
                  <TrendingUp size={13} />
                  Realisasi
                </div>

                <p className="mt-2 text-xl font-bold tabular-nums text-slate-900 dark:text-slate-100">
                  {formatAngka(hasil.realisasi)}
                  <span className="text-xs font-semibold text-slate-400">
                    {" "}{hasil.satuan}
                  </span>
                </p>
              </div>

              <div className="rounded-xl border border-slate-200 p-3 dark:border-slate-700">
                <div className="flex items-center gap-2 text-[10px] font-semibold text-slate-500">
                  <CalendarDays size={13} />
                  Capaian
                </div>

                <p className="mt-2 text-xl font-bold tabular-nums text-[#216A9A]">
                  {formatAngka(persen)}%
                </p>

                <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                  <div
                    className="h-full rounded-full bg-[#216A9A] transition-all"
                    style={{
                      width: `${Math.min(persen, 100)}%`,
                    }}
                  />
                </div>
              </div>
            </div>

            <div className="rounded-xl bg-slate-50 px-4 py-3 dark:bg-slate-800/60">
              <p className="text-[10px] font-semibold uppercase tracking-wide text-slate-400">
                Periode penilaian
              </p>

              <p className="mt-1 text-xs font-semibold text-slate-700 dark:text-slate-200">
                {hasil.periodeTanggal?.label ||
                  `${kpi.periode} ${kpi.tahun}`}
              </p>

              <p className="mt-1 text-[10px] text-slate-500">
                Batas akhir: {hasil.periodeTanggal?.selesai || "—"}
              </p>
            </div>

            <KPIDetailProjects
              rincian={hasil.rincian}
              projects={projects}
              bidang={kpi.bidang}
              satuan={hasil.satuan}
            />

            <div className="flex flex-wrap gap-2 border-t border-slate-100 pt-4 dark:border-slate-800">
              {achieveManual ? (
                <button
                  onClick={() => onReopen?.(kpi.id, hasil)}
                  className="inline-flex items-center gap-2 rounded-lg border border-amber-200 px-3 py-2 text-xs font-semibold text-amber-700 hover:bg-amber-50 dark:border-amber-900/50 dark:text-amber-300 dark:hover:bg-amber-500/10"
                >
                  <RotateCcw size={14} />
                  Buka Kembali
                </button>
              ) : (
                <button
                  onClick={() => onMarkAchieve?.(kpi.id, hasil)}
                  disabled={!dapatTandaiAchieve}
                  title={
                    !dapatTandaiAchieve
                      ? "Target harus tercapai sebelum KPI dapat ditandai Achieve."
                      : ""
                  }
                  className="inline-flex items-center gap-2 rounded-lg bg-emerald-600 px-3 py-2 text-xs font-semibold text-white hover:bg-emerald-700 disabled:cursor-not-allowed disabled:bg-slate-300 dark:disabled:bg-slate-700"
                >
                  <Trophy size={14} />
                  Tandai Achieve
                </button>
              )}

              <button
                onClick={() => onEdit?.(kpi)}
                className="inline-flex items-center gap-2 rounded-lg border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
              >
                <Pencil size={14} />
                Ubah KPI
              </button>

              <button
                onClick={() => setShowDeleteConfirm(true)}
                className="ml-auto inline-flex items-center gap-2 rounded-lg border border-red-200 px-3 py-2 text-xs font-semibold text-red-600 hover:bg-red-50 dark:border-red-900/50 dark:text-red-300 dark:hover:bg-red-500/10"
              >
                <Trash2 size={14} />
                Hapus KPI
              </button>
            </div>

            {!hasil.tercapai && !achieveManual && (
              <p className="text-[10px] text-slate-400">
                Tombol Tandai Achieve aktif setelah realisasi mencapai target.
                Status On Target dan Achieve – Terlambat tetap dihitung
                otomatis sesuai tanggal pencapaian.
              </p>
            )}
          </div>
        </div>
      </div>

      {showDeleteConfirm && (
        <div className="fixed inset-0 z-[110] flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-[2px]">
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="konfirmasi-hapus-kpi"
            className="w-full max-w-md overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl dark:border-slate-700 dark:bg-slate-900"
          >
            <div className="flex items-start gap-3 border-b border-slate-100 px-5 py-4 dark:border-slate-800">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-red-50 text-red-600 dark:bg-red-500/10 dark:text-red-400">
                <AlertTriangle size={19} />
              </span>

              <div className="min-w-0 flex-1">
                <h3
                  id="konfirmasi-hapus-kpi"
                  className="text-sm font-bold text-slate-900 dark:text-slate-100"
                >
                  Hapus Konfigurasi KPI?
                </h3>

                <p className="mt-1 text-xs leading-relaxed text-slate-500 dark:text-slate-400">
                  Anda akan menghapus konfigurasi KPI{" "}
                  <span className="font-semibold text-slate-700 dark:text-slate-200">
                    “{kpi.nama || kpi.namaKPI}”
                  </span>
                  . Riwayat pencatatan KPI akan tetap disimpan.
                </p>
              </div>

              <button
                type="button"
                onClick={() => setShowDeleteConfirm(false)}
                disabled={deleting}
                className="rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700 disabled:opacity-50 dark:hover:bg-slate-800"
                aria-label="Tutup konfirmasi"
              >
                <X size={17} />
              </button>
            </div>

            <div className="flex justify-end gap-2 px-5 py-4">
              <button
                type="button"
                onClick={() => setShowDeleteConfirm(false)}
                disabled={deleting}
                className="rounded-lg border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-600 transition hover:bg-slate-50 disabled:opacity-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
              >
                Batal
              </button>

              <button
                type="button"
                onClick={konfirmasiHapus}
                disabled={deleting}
                className="inline-flex items-center gap-2 rounded-lg bg-red-600 px-4 py-2 text-xs font-semibold text-white transition hover:bg-red-700 disabled:cursor-wait disabled:opacity-60"
              >
                <Trash2 size={13} />
                {deleting ? "Menghapus..." : "Ya, Hapus"}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
