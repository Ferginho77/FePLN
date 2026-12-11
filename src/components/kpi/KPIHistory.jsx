
import { useMemo, useState } from "react";
import { History, Search, CalendarClock, CheckCircle2, RotateCcw, Trophy } from "lucide-react";

const LABEL_EVENT = {
  "on-target": "Target tercapai tepat waktu",
  "achieve-terlambat": "Target tercapai terlambat",
  "manual-achieve": "Dikonfirmasi Achieve",
  "manual-reopen": "KPI dibuka kembali",
};

const NAMA_BIDANG = {
  perizinan: "Perizinan",
  pengadaan: "Pengadaan Tanah",
  row: "Kompensasi ROW",
  sertifikasi: "Sertifikasi",
};

const formatTanggal = (value) => {
  if (!value) return "Tanggal tidak tersedia";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "Tanggal tidak tersedia";
  return date.toLocaleString("id-ID", {
    day: "2-digit", month: "long", year: "numeric",
    hour: "2-digit", minute: "2-digit",
  });
};

const formatAngka = (value) =>
  new Intl.NumberFormat("id-ID", { maximumFractionDigits: 2 }).format(Number(value) || 0);

export default function KPIHistory({ history = [], kpis = [] }) {
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("semua");

  const daftar = useMemo(() => {
    const q = search.trim().toLowerCase();
    return (Array.isArray(history) ? history : [])
      .filter((item) => filter === "semua" || item.event === filter)
      .filter((item) => {
        if (!q) return true;
        return `${item.namaKPI || ""} ${NAMA_BIDANG[item.bidang] || item.bidang || ""} ${LABEL_EVENT[item.event] || item.event || ""}`
          .toLowerCase()
          .includes(q);
      })
      .sort((a, b) => new Date(b.tanggal || b.createdAt || 0) - new Date(a.tanggal || a.createdAt || 0));
  }, [history, search, filter]);

  const namaKPIById = useMemo(() => {
    const map = new Map();
    (Array.isArray(kpis) ? kpis : []).forEach((item) => map.set(String(item.id), item.nama || item.namaKPI));
    return map;
  }, [kpis]);

  const iconEvent = (event) => {
    if (event === "manual-reopen") return <RotateCcw size={15} />;
    if (event === "manual-achieve") return <Trophy size={15} />;
    if (event === "achieve-terlambat") return <CalendarClock size={15} />;
    return <CheckCircle2 size={15} />;
  };

  return (
    <section className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-50 text-[#216A9A] dark:bg-blue-500/10 dark:text-blue-300"><History size={16} /></span>
          <div>
            <h2 className="text-sm font-bold text-slate-900 dark:text-slate-100">Riwayat KPI</h2>
            <p className="text-[10px] text-slate-500">{daftar.length} catatan aktivitas</p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-2 sm:grid-cols-[minmax(0,1fr)_220px]">
        <div className="relative">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Cari nama KPI atau bidang..." className="w-full rounded-lg border border-slate-200 bg-white py-2.5 pl-9 pr-3 text-xs outline-none focus:border-[#216A9A] dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200" />
        </div>
        <select value={filter} onChange={(e) => setFilter(e.target.value)} className="rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-xs text-slate-700 outline-none focus:border-[#216A9A] dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200">
          <option value="semua">Semua riwayat</option>
          <option value="on-target">Target tepat waktu</option>
          <option value="achieve-terlambat">Achieve – Terlambat</option>
          <option value="manual-achieve">Konfirmasi Achieve</option>
          <option value="manual-reopen">Buka Kembali</option>
        </select>
      </div>

      <div className="overflow-hidden rounded-xl border border-slate-200 dark:border-slate-700">
        {daftar.length ? (
          <div className="divide-y divide-slate-100 dark:divide-slate-800">
            {daftar.map((item) => {
              const title = item.namaKPI || namaKPIById.get(String(item.kpiId)) || "KPI telah dihapus";
              const label = LABEL_EVENT[item.event] || item.status || "Perubahan KPI";
              const tanggal = item.tanggalPencapaian || item.tanggal || item.createdAt;
              return (
                <article key={item.id || `${item.kpiId}-${item.event}-${tanggal}`} className="flex gap-3 px-4 py-3">
                  <span className={`mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${item.event === "manual-reopen" ? "bg-amber-50 text-amber-600 dark:bg-amber-500/10 dark:text-amber-300" : "bg-emerald-50 text-emerald-600 dark:bg-emerald-500/10 dark:text-emerald-300"}`}>
                    {iconEvent(item.event)}
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <p className="truncate text-xs font-bold text-slate-800 dark:text-slate-100">{title}</p>
                      <span className="text-[10px] text-slate-400">{formatTanggal(tanggal)}</span>
                    </div>
                    <p className="mt-1 text-[11px] font-semibold text-slate-600 dark:text-slate-300">{label}</p>
                    <p className="mt-1 text-[10px] text-slate-500">
                      {NAMA_BIDANG[item.bidang] || item.bidang || "Bidang tidak tersedia"} · Target {formatAngka(item.target)} · Realisasi {formatAngka(item.realisasi)} · {formatAngka(item.persentase)}%
                    </p>
                  </div>
                </article>
              );
            })}
          </div>
        ) : (
          <div className="px-4 py-10 text-center">
            <History size={24} className="mx-auto text-slate-300" />
            <p className="mt-2 text-xs font-semibold text-slate-500">Belum ada riwayat KPI.</p>
            <p className="mt-1 text-[10px] text-slate-400">Riwayat akan muncul saat target tercapai, KPI dikonfirmasi, atau KPI dibuka kembali.</p>
          </div>
        )}
      </div>
    </section>
  );
}