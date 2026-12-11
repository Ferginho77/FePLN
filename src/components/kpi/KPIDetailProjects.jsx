
import { useMemo } from "react";
import { Building2, CheckCircle2, CircleDashed } from "lucide-react";

const NAMA_BIDANG = {
  perizinan: "Perizinan",
  pengadaan: "Pengadaan Tanah",
  row: "Kompensasi ROW",
  sertifikasi: "Sertifikasi",
};

const getProjectId = (project) =>
  String(project?.ProyekId ?? project?.projectId ?? project?.id ?? "");

const getProjectName = (project) =>
  String(project?.NamaProyek ?? project?.name ?? project?.nama ?? "Proyek tanpa nama");

const formatAngka = (value, digits = 2) =>
  new Intl.NumberFormat("id-ID", { maximumFractionDigits: digits }).format(Number(value) || 0);

export default function KPIDetailProjects({
  rincian = [],
  projects = [],
  bidang = "",
  satuan = "",
}) {
  const projectMap = useMemo(() => {
    const map = new Map();
    (Array.isArray(projects) ? projects : []).forEach((project) => {
      map.set(getProjectId(project), project);
    });
    return map;
  }, [projects]);

  const daftar = Array.isArray(rincian) ? rincian : [];

  if (!daftar.length) {
    return <div className="rounded-xl border border-dashed border-slate-200 px-4 py-8 text-center text-xs text-slate-400 dark:border-slate-700">Belum ada rincian proyek untuk KPI ini.</div>;
  }

  return (
    <div className="overflow-hidden rounded-xl border border-slate-200 dark:border-slate-700">
      <div className="flex items-center justify-between gap-2 border-b border-slate-100 bg-slate-50 px-4 py-3 dark:border-slate-800 dark:bg-slate-800/50">
        <div className="flex items-center gap-2 text-xs font-bold text-slate-700 dark:text-slate-200">
          <Building2 size={14} className="text-[#216A9A]" />
          Rincian Proyek
        </div>
        <span className="text-[10px] text-slate-500">{daftar.length} proyek · {NAMA_BIDANG[bidang] || bidang}</span>
      </div>

      <div className="divide-y divide-slate-100 dark:divide-slate-800">
        {daftar.map((item) => {
          const project = projectMap.get(String(item.projectId));
          const nama = project ? getProjectName(project) : `Proyek ${item.projectId || "tidak ditemukan"}`;
          let target = item.target ?? 0;
          let realisasi = item.realisasi ?? item.realisasiHa ?? 0;
          let keterangan = "";

          if (bidang === "perizinan") {
            target = item.jumlahIzinDigunakan ?? item.target ?? 0;
            realisasi = item.jumlahIzinSelesai ?? item.realisasi ?? 0;
            keterangan = `${item.jumlahIzinSelesai ?? realisasi} dari ${item.jumlahIzinDigunakan ?? target} izin selesai`;
          } else if (bidang === "pengadaan") {
            realisasi = item.realisasiHa ?? item.realisasi ?? 0;
            keterangan = `${item.jumlahBidangBebas ?? 0} bidang bebas dari ${item.jumlahBidang ?? 0} bidang`;
          } else if (bidang === "row") {
            keterangan = `${item.realisasi ?? 0} bidang bebas`;
          } else if (bidang === "sertifikasi") {
            keterangan = `${item.realisasi ?? 0} persil selesai dari ${item.target ?? 0} persil`;
          }

          const selesai = Number(target) > 0 && Number(realisasi) >= Number(target);

          return (
            <div key={String(item.projectId)} className="px-4 py-3">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div className="min-w-0">
                  <p className="truncate text-xs font-semibold text-slate-800 dark:text-slate-100">{nama}</p>
                  <p className="mt-1 text-[10px] text-slate-500">{keterangan || "Rincian capaian proyek"}</p>
                </div>
                <span className={`inline-flex items-center gap-1 rounded-full px-2 py-1 text-[10px] font-semibold ${selesai ? "bg-emerald-50 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-300" : "bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300"}`}>
                  {selesai ? <CheckCircle2 size={11} /> : <CircleDashed size={11} />}
                  {selesai ? "Target tercapai" : "Berjalan"}
                </span>
              </div>

              <div className="mt-3 grid grid-cols-2 gap-2 sm:max-w-sm">
                <div className="rounded-lg bg-slate-50 px-3 py-2 dark:bg-slate-800/70">
                  <p className="text-[10px] text-slate-400">Target</p>
                  <p className="mt-0.5 text-xs font-bold tabular-nums text-slate-700 dark:text-slate-200">{formatAngka(target)} {satuan}</p>
                </div>
                <div className="rounded-lg bg-slate-50 px-3 py-2 dark:bg-slate-800/70">
                  <p className="text-[10px] text-slate-400">Realisasi</p>
                  <p className="mt-0.5 text-xs font-bold tabular-nums text-slate-700 dark:text-slate-200">{formatAngka(realisasi)} {satuan}</p>
                </div>
              </div>

              {Array.isArray(item.izin) && item.izin.length > 0 && (
                <div className="mt-3 flex flex-wrap gap-1.5">
                  {item.izin.map((izin) => (
                    <span key={String(izin.id ?? izin.jenisIzin)} className={`rounded-md px-2 py-1 text-[10px] ${izin.selesai ? "bg-emerald-50 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-300" : "bg-amber-50 text-amber-700 dark:bg-amber-500/10 dark:text-amber-300"}`}>
                      {izin.jenisIzin || "Izin"} · {izin.selesai ? "Selesai" : "Proses"}
                    </span>
                  ))}
                </div>
              )}

              {Array.isArray(item.persil) && item.persil.length > 0 && (
                <div className="mt-3 flex flex-wrap gap-1.5">
                  {item.persil.map((persil) => (
                    <span key={String(persil.id ?? persil.NoBidang)} className={`rounded-md px-2 py-1 text-[10px] ${persil.SertiStatus === "Selesai" ? "bg-emerald-50 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-300" : "bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300"}`}>
                      {persil.NoBidang || persil.Pemilik || "Persil"} · {persil.SertiStatus}
                    </span>
                  ))}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}