
import { useMemo } from "react";
import {
  BarChart3,
  CheckCircle2,
  Clock3,
  Target,
  TrendingUp,
} from "lucide-react";

const formatAngka = (value) =>
  new Intl.NumberFormat("id-ID", {
    maximumFractionDigits: 2,
  }).format(Number(value) || 0);

const WARNA_STATUS = {
  Monitoring: {
    bar: "#216A9A",
    bg: "bg-blue-50 text-blue-700 dark:bg-blue-500/10 dark:text-blue-300",
  },
  "On Target": {
    bar: "#16A34A",
    bg: "bg-emerald-50 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-300",
  },
  "Achieve – Terlambat": {
    bar: "#D97706",
    bg: "bg-amber-50 text-amber-700 dark:bg-amber-500/10 dark:text-amber-300",
  },
  Achieve: {
    bar: "#7C3AED",
    bg: "bg-violet-50 text-violet-700 dark:bg-violet-500/10 dark:text-violet-300",
  },
};

const DAFTAR_STATUS = [
  "Monitoring",
  "On Target",
  "Achieve – Terlambat",
  "Achieve",
];

function RingkasanStatus({ status, jumlah, total }) {
  const config = WARNA_STATUS[status];
  const persen = total > 0 ? (jumlah / total) * 100 : 0;

  return (
    <div className="rounded-lg border border-slate-100 bg-white p-3 dark:border-slate-800 dark:bg-slate-900">
      <div className="flex items-center justify-between gap-2">
        <span
          className={`rounded-full px-2 py-1 text-[10px] font-semibold ${config.bg}`}
        >
          {status}
        </span>
        <span className="text-lg font-bold tabular-nums text-slate-800 dark:text-slate-100">
          {jumlah}
        </span>
      </div>

      <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
        <div
          className="h-full rounded-full transition-all duration-500"
          style={{
            width: `${persen}%`,
            backgroundColor: config.bar,
          }}
        />
      </div>

      <p className="mt-1.5 text-[10px] text-slate-400">
        {formatAngka(persen)}% dari seluruh KPI
      </p>
    </div>
  );
}

function GrafikPencapaian({ data }) {
  const lebar = 640;
  const tinggi = 220;
  const kiri = 42;
  const kanan = 14;
  const atas = 16;
  const bawah = 38;
  const areaLebar = lebar - kiri - kanan;
  const areaTinggi = tinggi - atas - bawah;

  const jumlah = Math.max(data.length, 1);
  const jarak = areaLebar / jumlah;
  const barLebar = Math.min(38, jarak * 0.48);

  const ticks = [0, 25, 50, 75, 100];

  return (
    <div className="w-full overflow-x-auto">
      <svg
        viewBox={`0 0 ${lebar} ${tinggi}`}
        role="img"
        aria-label="Grafik persentase pencapaian setiap KPI"
        className="h-auto min-w-[520px] w-full"
      >
        {ticks.map((tick) => {
          const y = atas + areaTinggi - (tick / 100) * areaTinggi;

          return (
            <g key={tick}>
              <line
                x1={kiri}
                x2={lebar - kanan}
                y1={y}
                y2={y}
                stroke="currentColor"
                opacity="0.12"
                strokeDasharray={tick === 0 ? "0" : "3 4"}
              />
              <text
                x={kiri - 9}
                y={y + 3}
                textAnchor="end"
                fontSize="10"
                fill="currentColor"
                opacity="0.55"
              >
                {tick}%
              </text>
            </g>
          );
        })}

        {data.map((item, index) => {
          const x = kiri + index * jarak + (jarak - barLebar) / 2;
          const persen = Math.max(
            0,
            Math.min(100, Number(item.persentase) || 0),
          );
          const tinggiBar = (persen / 100) * areaTinggi;
          const y = atas + areaTinggi - tinggiBar;
          const warna =
            WARNA_STATUS[item.status]?.bar || WARNA_STATUS.Monitoring.bar;

          return (
            <g key={item.kpiId || index}>
              <rect
                x={x}
                y={atas}
                width={barLebar}
                height={areaTinggi}
                rx="5"
                fill="currentColor"
                opacity="0.045"
              />

              <rect
                x={x}
                y={y}
                width={barLebar}
                height={tinggiBar}
                rx="5"
                fill={warna}
              />

              <text
                x={x + barLebar / 2}
                y={Math.max(11, y - 6)}
                textAnchor="middle"
                fontSize="9"
                fontWeight="600"
                fill="currentColor"
              >
                {formatAngka(persen)}%
              </text>

              <text
                x={x + barLebar / 2}
                y={tinggi - 14}
                textAnchor="middle"
                fontSize="9"
                fill="currentColor"
                opacity="0.65"
              >
                {String(index + 1).padStart(2, "0")}
              </text>
            </g>
          );
        })}
      </svg>

      <div className="mt-1 flex flex-wrap gap-x-4 gap-y-1 border-t border-slate-100 pt-2 dark:border-slate-800">
        {DAFTAR_STATUS.map((status) => (
          <span
            key={status}
            className="inline-flex items-center gap-1.5 text-[10px] text-slate-500"
          >
            <span
              className="h-2 w-2 rounded-sm"
              style={{ backgroundColor: WARNA_STATUS[status].bar }}
            />
            {status}
          </span>
        ))}
      </div>
    </div>
  );
}

export default function KPIChart({ hasilKPI = [] }) {
  const statistik = useMemo(() => {
    const hasil = Array.isArray(hasilKPI) ? hasilKPI : [];

    const jumlahStatus = Object.fromEntries(
      DAFTAR_STATUS.map((status) => [status, 0]),
    );

    hasil.forEach((item) => {
      if (jumlahStatus[item.status] !== undefined) {
        jumlahStatus[item.status] += 1;
      }
    });

    const total = hasil.length;
    const jumlahTercapai = hasil.filter((item) => item.tercapai).length;
    const rataRata =
      total > 0
        ? hasil.reduce(
            (sum, item) => sum + Math.max(0, Number(item.persentase) || 0),
            0,
          ) / total
        : 0;

    return {
      total,
      jumlahStatus,
      jumlahTercapai,
      rataRata,
    };
  }, [hasilKPI]);

  const dataGrafik = useMemo(
    () =>
      [...hasilKPI].sort((a, b) =>
        String(a.nama || "").localeCompare(String(b.nama || ""), "id"),
      ),
    [hasilKPI],
  );

  return (
    <section className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-50 text-[#216A9A] dark:bg-blue-500/10 dark:text-blue-300">
            <BarChart3 size={16} />
          </span>
          <div>
            <h2 className="text-sm font-bold text-slate-800 dark:text-slate-100">
              Visualisasi KPI
            </h2>
            <p className="text-[10px] text-slate-500 dark:text-slate-400">
              Ringkasan status dan persentase pencapaian KPI.
            </p>
          </div>
        </div>

        <span className="text-[10px] text-slate-400">
          {statistik.total} KPI terdaftar
        </span>
      </div>

      <div className="grid grid-cols-2 gap-2 xl:grid-cols-4">
        <div className="rounded-xl border border-slate-200 bg-white p-3 dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center gap-2 text-[10px] font-medium text-slate-500">
            <Target size={13} />
            Total KPI
          </div>
          <p className="mt-2 text-xl font-bold tabular-nums text-slate-800 dark:text-slate-100">
            {statistik.total}
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-3 dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center gap-2 text-[10px] font-medium text-slate-500">
            <CheckCircle2 size={13} />
            Target Tercapai
          </div>
          <p className="mt-2 text-xl font-bold tabular-nums text-emerald-600 dark:text-emerald-400">
            {statistik.jumlahTercapai}
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-3 dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center gap-2 text-[10px] font-medium text-slate-500">
            <Clock3 size={13} />
            Monitoring
          </div>
          <p className="mt-2 text-xl font-bold tabular-nums text-[#216A9A] dark:text-blue-300">
            {statistik.jumlahStatus.Monitoring}
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-3 dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center gap-2 text-[10px] font-medium text-slate-500">
            <TrendingUp size={13} />
            Rata-rata Capaian
          </div>
          <p className="mt-2 text-xl font-bold tabular-nums text-slate-800 dark:text-slate-100">
            {formatAngka(statistik.rataRata)}%
          </p>
        </div>
      </div>

      <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
        <h3 className="text-xs font-bold text-slate-800 dark:text-slate-100">
          Distribusi Status KPI
        </h3>
        <p className="mt-1 text-[10px] text-slate-500">
          Jumlah KPI pada setiap status penilaian.
        </p>

        <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2 xl:grid-cols-4">
          {DAFTAR_STATUS.map((status) => (
            <RingkasanStatus
              key={status}
              status={status}
              jumlah={statistik.jumlahStatus[status]}
              total={statistik.total}
            />
          ))}
        </div>
      </div>

      <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
        <h3 className="text-xs font-bold text-slate-800 dark:text-slate-100">
          Persentase Pencapaian per KPI
        </h3>
        <p className="mt-1 text-[10px] text-slate-500">
          Grafik membandingkan realisasi dengan target setiap KPI. Angka di
          bawah grafik menunjukkan urutan KPI pada daftar.
        </p>

        {dataGrafik.length > 0 ? (
          <div className="mt-3">
            <GrafikPencapaian data={dataGrafik} />
          </div>
        ) : (
          <div className="py-10 text-center text-xs text-slate-400">
            Belum ada data untuk divisualisasikan.
          </div>
        )}
      </div>
    </section>
  );
}
