import { useMemo, useState } from "react";
import {
  Search,
  Eye,
  Target,
  TrendingUp,
  CalendarDays,
  FolderKanban,
  SlidersHorizontal,
} from "lucide-react";

const BIDANG = [
  { value: "semua", label: "Semua Bidang" },
  { value: "perizinan", label: "Perizinan" },
  { value: "pengadaan", label: "Pengadaan Tanah" },
  { value: "row", label: "Kompensasi ROW" },
  { value: "sertifikasi", label: "Sertifikasi" },
];

const PERIODE = [
  { value: "semua", label: "Semua Periode" },
  { value: "semester-1", label: "Semester 1" },
  { value: "semester-2", label: "Semester 2" },
  { value: "tahunan", label: "Tahunan" },
];

const STATUS = [
  { value: "semua", label: "Semua Status" },
  { value: "Monitoring", label: "Monitoring" },
  { value: "On Target", label: "On Target" },
  { value: "Achieve – Terlambat", label: "Achieve – Terlambat" },
  { value: "Achieve", label: "Achieve" },
];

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

function StatusBadge({ status }) {
  const style = {
    Monitoring:
      "bg-blue-50 text-blue-700 border-blue-100 dark:bg-blue-500/10 dark:text-blue-300 dark:border-blue-500/20",
    "On Target":
      "bg-emerald-50 text-emerald-700 border-emerald-100 dark:bg-emerald-500/10 dark:text-emerald-300 dark:border-emerald-500/20",
    "Achieve – Terlambat":
      "bg-amber-50 text-amber-700 border-amber-100 dark:bg-amber-500/10 dark:text-amber-300 dark:border-amber-500/20",
    Achieve:
      "bg-violet-50 text-violet-700 border-violet-100 dark:bg-violet-500/10 dark:text-violet-300 dark:border-violet-500/20",
  };

  return (
    <span
      className={`inline-flex whitespace-nowrap rounded-full border px-2.5 py-1 text-[10px] font-semibold ${
        style[status] || style.Monitoring
      }`}
    >
      {status || "Monitoring"}
    </span>
  );
}

function KartuKPI({ item, hasil, onDetail }) {
  const target = Number(hasil?.target) || 0;
  const realisasi = Number(hasil?.realisasi) || 0;
  const persentase = Math.max(0, Number(hasil?.persentase) || 0);
  const progress = Math.min(persentase, 100);

  return (
    <article className="overflow-hidden rounded-xl border border-slate-200 bg-white transition hover:border-blue-200 hover:shadow-sm dark:border-slate-800 dark:bg-slate-900 dark:hover:border-blue-900">
      <div className="flex flex-wrap items-start justify-between gap-3 px-4 py-4">
        <div className="flex min-w-0 items-start gap-3">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-blue-50 text-[#216A9A] dark:bg-blue-500/10 dark:text-blue-300">
            <Target size={17} />
          </span>

          <div className="min-w-0">
            <h3 className="truncate text-sm font-bold text-slate-800 dark:text-slate-100">
              {item.nama || item.namaKPI || "KPI tanpa nama"}
            </h3>

            <div className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-[10px] text-slate-500 dark:text-slate-400">
              <span className="inline-flex items-center gap-1">
                <FolderKanban size={11} />
                {NAMA_BIDANG[item.bidang] || item.bidang}
              </span>

              <span className="inline-flex items-center gap-1">
                <CalendarDays size={11} />
                {NAMA_PERIODE[item.periode] || item.periode} {item.tahun}
              </span>

              <span>{(item.projectIds || []).length} proyek</span>
            </div>
          </div>
        </div>

        <StatusBadge status={hasil?.status} />
      </div>

      <div className="grid grid-cols-3 gap-2 border-t border-slate-100 px-4 py-3 dark:border-slate-800">
        <div>
          <p className="text-[10px] text-slate-400">Target</p>
          <p className="mt-1 text-sm font-bold tabular-nums text-slate-800 dark:text-slate-100">
            {formatAngka(target)}
            <span className="ml-1 text-[10px] font-medium text-slate-400">
              {hasil?.satuan}
            </span>
          </p>
        </div>

        <div>
          <p className="text-[10px] text-slate-400">Realisasi</p>
          <p className="mt-1 text-sm font-bold tabular-nums text-slate-800 dark:text-slate-100">
            {formatAngka(realisasi)}
            <span className="ml-1 text-[10px] font-medium text-slate-400">
              {hasil?.satuan}
            </span>
          </p>
        </div>

        <div>
          <p className="text-[10px] text-slate-400">Pencapaian</p>
          <p className="mt-1 text-sm font-bold tabular-nums text-[#216A9A] dark:text-blue-300">
            {formatAngka(persentase)}%
          </p>
        </div>
      </div>

      <div className="px-4 pb-3">
        <div className="h-1.5 overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
          <div
            className="h-full rounded-full bg-[#216A9A] transition-all duration-500"
            style={{ width: `${progress}%` }}
          />
        </div>
      </div>

      <div className="flex items-center justify-between gap-2 border-t border-slate-100 bg-slate-50/70 px-4 py-2.5 dark:border-slate-800 dark:bg-slate-800/30">
        <span className="text-[10px] text-slate-400">
          Batas: {hasil?.periodeTanggal?.selesai || "—"}
        </span>

        <button
          type="button"
          onClick={() => onDetail?.(item)}
          className="inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-[11px] font-semibold text-[#216A9A] transition hover:bg-blue-50 dark:text-blue-300 dark:hover:bg-blue-500/10"
        >
          <Eye size={13} />
          Detail KPI
        </button>
      </div>
    </article>
  );
}

export default function KPIList({
  kpis = [],
  hasilKPI = [],
  onDetail,
}) {
  const [search, setSearch] = useState("");
  const [filterBidang, setFilterBidang] = useState("semua");
  const [filterPeriode, setFilterPeriode] = useState("semua");
  const [filterStatus, setFilterStatus] = useState("semua");

  const hasilMap = useMemo(() => {
    const map = new Map();

    hasilKPI.forEach((hasil) => {
      map.set(String(hasil.kpiId), hasil);
    });

    return map;
  }, [hasilKPI]);

  const daftar = useMemo(() => {
    const query = search.trim().toLowerCase();

    return [...kpis]
      .filter((item) => {
        if (
          filterBidang !== "semua" &&
          item.bidang !== filterBidang
        ) {
          return false;
        }

        if (
          filterPeriode !== "semua" &&
          item.periode !== filterPeriode
        ) {
          return false;
        }

        const hasil = hasilMap.get(String(item.id));
        if (
          filterStatus !== "semua" &&
          hasil?.status !== filterStatus
        ) {
          return false;
        }

        if (!query) return true;

        return [
          item.nama,
          item.namaKPI,
          NAMA_BIDANG[item.bidang],
          item.tahun,
          ...(item.projectIds || []),
        ]
          .join(" ")
          .toLowerCase()
          .includes(query);
      })
      .sort((a, b) => {
        const tanggalA = new Date(a.createdAt || 0).getTime();
        const tanggalB = new Date(b.createdAt || 0).getTime();
        return tanggalB - tanggalA;
      });
  }, [
    kpis,
    hasilMap,
    search,
    filterBidang,
    filterPeriode,
    filterStatus,
  ]);

  const jumlahTercapai = hasilKPI.filter(
    (item) => item.tercapai,
  ).length;

  return (
    <section className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="text-sm font-bold text-slate-800 dark:text-slate-100">
            Daftar KPI
          </h2>
          <p className="mt-0.5 text-[11px] text-slate-500 dark:text-slate-400">
            {daftar.length} KPI ditampilkan dari {kpis.length} KPI
          </p>
        </div>

        <div className="flex items-center gap-2 text-[10px] text-slate-500">
          <TrendingUp size={13} className="text-emerald-600" />
          {jumlahTercapai} KPI telah mencapai target
        </div>
      </div>

      <div className="rounded-xl border border-slate-200 bg-white p-3 dark:border-slate-800 dark:bg-slate-900">
        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 xl:grid-cols-[minmax(200px,1fr)_repeat(3,minmax(145px,180px))]">
          <div className="relative">
            <Search
              size={14}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
            />
            <input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Cari nama KPI..."
              className="w-full rounded-lg border border-slate-200 bg-white py-2.5 pl-9 pr-3 text-xs outline-none transition focus:border-[#216A9A] dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
            />
          </div>

          <select
            value={filterBidang}
            onChange={(event) => setFilterBidang(event.target.value)}
            className="rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-xs text-slate-700 outline-none focus:border-[#216A9A] dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
          >
            {BIDANG.map((item) => (
              <option key={item.value} value={item.value}>
                {item.label}
              </option>
            ))}
          </select>

          <select
            value={filterPeriode}
            onChange={(event) => setFilterPeriode(event.target.value)}
            className="rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-xs text-slate-700 outline-none focus:border-[#216A9A] dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
          >
            {PERIODE.map((item) => (
              <option key={item.value} value={item.value}>
                {item.label}
              </option>
            ))}
          </select>

          <select
            value={filterStatus}
            onChange={(event) => setFilterStatus(event.target.value)}
            className="rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-xs text-slate-700 outline-none focus:border-[#216A9A] dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
          >
            {STATUS.map((item) => (
              <option key={item.value} value={item.value}>
                {item.label}
              </option>
            ))}
          </select>
        </div>

        <div className="mt-2 flex items-center gap-1.5 text-[10px] text-slate-400">
          <SlidersHorizontal size={11} />
          Filter tidak mengubah data KPI yang tersimpan.
        </div>
      </div>

      {daftar.length > 0 ? (
        <div className="grid grid-cols-1 gap-3 xl:grid-cols-2">
          {daftar.map((item) => (
            <KartuKPI
              key={item.id}
              item={item}
              hasil={hasilMap.get(String(item.id))}
              onDetail={onDetail}
            />
          ))}
        </div>
      ) : (
        <div className="rounded-xl border border-dashed border-slate-300 bg-white px-4 py-12 text-center dark:border-slate-700 dark:bg-slate-900">
          <Target size={28} className="mx-auto text-slate-300" />
          <p className="mt-3 text-xs font-semibold text-slate-600 dark:text-slate-300">
            Tidak ada KPI yang ditemukan
          </p>
          <p className="mt-1 text-[10px] text-slate-400">
            Sesuaikan pencarian atau filter yang digunakan.
          </p>
          <button
            type="button"
            onClick={() => {
              setSearch("");
              setFilterBidang("semua");
              setFilterPeriode("semua");
              setFilterStatus("semua");
            }}
            className="mt-3 text-[11px] font-semibold text-[#216A9A] hover:underline"
          >
            Reset filter
          </button>
        </div>
      )}
    </section>
  );
}
