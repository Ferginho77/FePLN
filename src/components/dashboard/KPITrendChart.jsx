
import { useMemo, useState } from "react";
import { motion } from "framer-motion";
import { TrendingUp, CalendarDays } from "lucide-react";

const BIDANG = [
  { value: "semua", label: "Semua Bidang" },
  { value: "perizinan", label: "Perizinan" },
  { value: "pengadaan", label: "Pengadaan Tanah" },
  { value: "row", label: "Kompensasi ROW" },
  { value: "sertifikasi", label: "Sertifikasi" },
];

const BULAN = [
  "Jan", "Feb", "Mar", "Apr", "Mei", "Jun",
  "Jul", "Agu", "Sep", "Okt", "Nov", "Des",
];

const getTanggal = (item) => {
  const value =
    item?.tanggalPencapaian ||
    item?.tanggal ||
    item?.createdAt;

  if (!value) return null;

  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? null : date;
};

export default function KPITrendChart({ history = [] }) {
  const currentYear = new Date().getFullYear();

  const [bidang, setBidang] = useState("semua");
  const [tahun, setTahun] = useState(String(currentYear));

  const years = useMemo(() => {
    const values = new Set([currentYear]);

    history.forEach((item) => {
      const date = getTanggal(item);
      if (date) values.add(date.getFullYear());
    });

    return [...values].sort((a, b) => b - a);
  }, [history, currentYear]);

  const monthlyData = useMemo(() => {
    const filtered = history.filter((item) => {
      const date = getTanggal(item);

      if (!date || date.getFullYear() !== Number(tahun)) {
        return false;
      }

      if (bidang !== "semua" && item.bidang !== bidang) {
        return false;
      }

      return [
        "on-target",
        "achieve-terlambat",
        "manual-achieve",
      ].includes(item.event);
    });

    return BULAN.map((label, index) => {
      const entries = filtered.filter(
        (item) => getTanggal(item)?.getMonth() === index,
      );

      return {
        label,
        jumlah: entries.length,
      };
    });
  }, [history, bidang, tahun]);

  const total = monthlyData.reduce(
    (sum, item) => sum + item.jumlah,
    0,
  );

  const maxValue = Math.max(
    1,
    ...monthlyData.map((item) => item.jumlah),
  );

  const maxHeight = 150;

  return (
    <motion.section
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35 }}
      className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5"
    >
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-[#0875D1]">
            <TrendingUp size={19} />
          </div>

          <div>
            <h3 className="text-sm font-bold text-[#18334F]">
              Tren Pencapaian KPI
            </h3>
            <p className="mt-0.5 text-[10px] text-slate-500">
              Jumlah event pencapaian KPI setiap bulan
            </p>
          </div>
        </div>

        <div className="flex flex-wrap gap-2">
          <select
            value={bidang}
            onChange={(event) => setBidang(event.target.value)}
            className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs text-slate-600 outline-none focus:border-[#0875D1]"
          >
            {BIDANG.map((item) => (
              <option key={item.value} value={item.value}>
                {item.label}
              </option>
            ))}
          </select>

          <select
            value={tahun}
            onChange={(event) => setTahun(event.target.value)}
            className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs text-slate-600 outline-none focus:border-[#0875D1]"
          >
            {years.map((year) => (
              <option key={year} value={year}>
                {year}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="mt-5 flex flex-wrap items-end justify-between gap-2">
        <div>
          <p className="text-[10px] text-slate-500">
            Total pencapaian pada periode terpilih
          </p>
          <p className="mt-1 text-2xl font-bold tabular-nums text-[#0875D1]">
            {total}
            <span className="ml-2 text-xs font-medium text-slate-400">
              pencapaian
            </span>
          </p>
        </div>

        <span className="inline-flex items-center gap-1.5 text-[10px] text-slate-400">
          <CalendarDays size={12} />
          Januari – Desember {tahun}
        </span>
      </div>

      <div className="mt-5 overflow-x-auto">
        <div className="flex min-w-[560px] items-end gap-2 border-b border-slate-100 pb-3">
          {monthlyData.map((item, index) => {
            const height =
              item.jumlah > 0
                ? Math.max(
                    5,
                    (item.jumlah / maxValue) * maxHeight,
                  )
                : 0;

            return (
              <div
                key={item.label}
                className="flex min-w-0 flex-1 flex-col items-center gap-2"
              >
                <span className="h-4 text-[10px] font-semibold tabular-nums text-slate-500">
                  {item.jumlah > 0 ? item.jumlah : ""}
                </span>

                <div className="flex h-[150px] w-full items-end justify-center">
                  <motion.div
                    initial={{ height: 0 }}
                    animate={{ height }}
                    transition={{
                      duration: 0.55,
                      delay: index * 0.035,
                      ease: "easeOut",
                    }}
                    title={`${item.label}: ${item.jumlah} pencapaian`}
                    className="w-full max-w-[30px] rounded-t-md bg-[#0875D1] transition-colors hover:bg-[#29B9C8]"
                  />
                </div>

                <span className="text-[10px] text-slate-400">
                  {item.label}
                </span>
              </div>
            );
          })}
        </div>
      </div>

      {total === 0 && (
        <p className="mt-3 rounded-lg bg-slate-50 px-3 py-2 text-center text-[10px] text-slate-500">
          Belum ada riwayat pencapaian KPI pada filter yang dipilih.
        </p>
      )}

      <p className="mt-3 text-[10px] leading-relaxed text-slate-400">
        Grafik dihitung dari riwayat event pencapaian yang tersimpan.
        Satu KPI dapat memiliki lebih dari satu event apabila dibuka
        kembali dan mencapai target lagi.
      </p>
    </motion.section>
  );
}
