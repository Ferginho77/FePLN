
import { motion } from "framer-motion";
import {
  CalendarDays,
  CircleCheck,
  ClipboardList,
  Banknote,
} from "lucide-react";

const RUPIAH = (value) =>
  new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(Number(value) || 0);

function KartuRingkasan({
  judul,
  nilai,
  keterangan,
  icon: Icon,
  warna,
  delay,
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, delay }}
      className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900"
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
            {judul}
          </p>
          <p className="mt-2 break-words text-xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
            {nilai}
          </p>
          <p className="mt-1 text-[11px] text-slate-400">
            {keterangan}
          </p>
        </div>

        <span className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ${warna}`}>
          <Icon size={18} />
        </span>
      </div>
    </motion.div>
  );
}

export default function OverviewAnggaran({
  totalRencana = 0,
  anggaranSiap = 0,
  menungguPersiapan = 0,
  totalKebutuhan = 0,
}) {
  return (
    <section className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
      <KartuRingkasan
        judul="Total Rencana Bulanan"
        nilai={totalRencana}
        keterangan="Periode anggaran tercatat"
        icon={CalendarDays}
        warna="bg-blue-50 text-[#216A9A] dark:bg-blue-500/10 dark:text-blue-300"
        delay={0}
      />

      <KartuRingkasan
        judul="Anggaran Siap"
        nilai={anggaranSiap}
        keterangan="Sudah dapat diteruskan"
        icon={CircleCheck}
        warna="bg-emerald-50 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-300"
        delay={0.05}
      />

      <KartuRingkasan
        judul="Menunggu Persiapan"
        nilai={menungguPersiapan}
        keterangan="Masih dapat dikelola"
        icon={ClipboardList}
        warna="bg-amber-50 text-amber-700 dark:bg-amber-500/10 dark:text-amber-300"
        delay={0.1}
      />

      <KartuRingkasan
        judul="Total Kebutuhan"
        nilai={RUPIAH(totalKebutuhan)}
        keterangan="Akumulasi seluruh aktivitas"
        icon={Banknote}
        warna="bg-violet-50 text-violet-700 dark:bg-violet-500/10 dark:text-violet-300"
        delay={0.15}
      />
    </section>
  );
}
