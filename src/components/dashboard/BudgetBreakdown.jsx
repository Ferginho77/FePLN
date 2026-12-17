
import { motion } from "framer-motion";
import {
  Wallet,
  TrendingUp,
  ArrowUpRight,
  PieChart,
} from "lucide-react";
import { Link } from "react-router-dom";

const currencyFormatter = new Intl.NumberFormat("id-ID", {
  style: "currency",
  currency: "IDR",
  maximumFractionDigits: 0,
});

export default function BudgetBreakdown({
  bidangStats = [],
  totalRencana = 0,
  totalRealisasi = 0,
}) {
  const percentage =
    totalRencana > 0 ? (totalRealisasi / totalRencana) * 100 : 0;

  const sisa = totalRencana - totalRealisasi;

  return (
    <motion.section
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35 }}
      className="h-full rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5"
    >
      <div className="flex items-start justify-between gap-3 border-b border-slate-100 pb-4">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-[#0875D1]">
            <PieChart size={19} />
          </div>
          <div>
            <h2 className="text-sm font-bold text-[#18334F]">
              Monitoring Anggaran
            </h2>
            <p className="mt-0.5 text-[11px] text-slate-500">
              Rencana dan realisasi lintas bidang
            </p>
          </div>
        </div>

        <Link
          to="/anggaran"
          className="inline-flex shrink-0 items-center gap-1 rounded-lg px-2 py-1.5 text-[10px] font-bold text-[#0875D1] transition hover:bg-blue-50"
        >
          Detail
          <ArrowUpRight size={13} />
        </Link>
      </div>

      <div className="mt-4 grid grid-cols-2 gap-2">
        <div className="rounded-xl bg-blue-50/80 p-3">
          <div className="flex items-center gap-1.5 text-[10px] font-medium text-blue-700">
            <Wallet size={13} />
            Total Rencana
          </div>
          <p className="mt-1.5 break-words text-sm font-bold text-[#18334F] sm:text-base">
            {currencyFormatter.format(totalRencana)}
          </p>
        </div>

        <div className="rounded-xl bg-cyan-50/80 p-3">
          <div className="flex items-center gap-1.5 text-[10px] font-medium text-cyan-800">
            <TrendingUp size={13} />
            Total Realisasi
          </div>
          <p className="mt-1.5 break-words text-sm font-bold text-[#18334F] sm:text-base">
            {currencyFormatter.format(totalRealisasi)}
          </p>
        </div>
      </div>

      <div className="mt-4">
        <div className="mb-2 flex items-center justify-between text-[11px]">
          <span className="font-medium text-slate-500">
            Penyerapan anggaran
          </span>
          <span className="font-bold text-[#0875D1]">
            {percentage.toFixed(1)}%
          </span>
        </div>

        <div className="h-2 overflow-hidden rounded-full bg-slate-100">
          <motion.div
            initial={{ width: 0 }}
            animate={{ width: `${Math.max(0, Math.min(100, percentage))}%` }}
            transition={{ duration: 0.85, ease: "easeOut" }}
            className="h-full rounded-full bg-gradient-to-r from-[#0875D1] to-[#29B9C8]"
          />
        </div>

        <div className="mt-2 flex items-center justify-between gap-2 text-[10px] text-slate-500">
          <span>Sisa rencana</span>
          <span className="font-semibold text-[#18334F]">
            {currencyFormatter.format(sisa)}
          </span>
        </div>
      </div>

      <div className="mt-5 border-t border-slate-100 pt-4">
        <h3 className="mb-3 text-xs font-bold text-[#18334F]">
          Rincian per Bidang
        </h3>

        <div className="space-y-3.5">
          {bidangStats.map((item, index) => {
            const plan = Number(item.rencana) || 0;
            const realization = Number(item.realisasi) || 0;
            const ratio = plan > 0 ? (realization / plan) * 100 : 0;

            return (
              <div key={item.bidang || index}>
                <div className="mb-1.5 flex items-center justify-between gap-3">
                  <span className="text-[11px] font-semibold text-slate-700">
                    {item.bidang}
                  </span>
                  <span className="text-[10px] font-semibold tabular-nums text-slate-500">
                    {ratio.toFixed(0)}%
                  </span>
                </div>

                <div className="h-1.5 overflow-hidden rounded-full bg-slate-100">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{
                      width: `${Math.max(0, Math.min(100, ratio))}%`,
                    }}
                    transition={{
                      duration: 0.65,
                      delay: index * 0.08,
                      ease: "easeOut",
                    }}
                    className="h-full rounded-full bg-[#0875D1]"
                  />
                </div>

                <div className="mt-1 flex justify-between gap-2 text-[9px] text-slate-400">
                  <span>{currencyFormatter.format(realization)}</span>
                  <span>{currencyFormatter.format(plan)}</span>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <div className="mt-4 flex items-center gap-2 rounded-lg bg-slate-50 px-3 py-2 text-[10px] text-slate-500">
        <TrendingUp size={13} className="shrink-0 text-[#0875D1]" />
        <span>
          Ringkasan berdasarkan rencana aktivitas dan transaksi Persekot
          tersimpan.
        </span>
      </div>
    </motion.section>
  );
}
