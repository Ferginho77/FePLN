import { useState } from "react";
import { Wallet } from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";

import AnggaranOperasionalTabs from "../components/anggaran/persekot-dinas/AnggaranOperasionalTabs";
import PersekotDinas from "../components/anggaran/persekot-dinas/PersekotDinas";
import MonitoringAnggaran from "../components/anggaran/rencana-anggaran/MonitoringAnggaran";

export default function Anggaran() {
  // Rencana Anggaran menjadi halaman awal.
  const [activeTab, setActiveTab] = useState("ra");

  return (
    <motion.main
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, ease: "easeOut" }}
      className="mx-auto flex w-full max-w-[1440px] flex-col gap-5 text-slate-800 dark:text-slate-200"
    >
      <header className="flex items-center gap-3">
        <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-600 text-white shadow-sm">
          <Wallet size={20} />
        </span>

        <div>
          <h1 className="text-xl font-bold tracking-tight text-slate-800 dark:text-slate-100 sm:text-2xl">
            Anggaran Operasional
          </h1>

          <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
            Pengelolaan rencana kebutuhan dan realisasi anggaran operasional.
          </p>
        </div>
      </header>

      <AnggaranOperasionalTabs
        activeTab={activeTab}
        onChange={setActiveTab}
      />

      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="text-base font-bold text-slate-800 dark:text-slate-100">
            {activeTab === "pd"
              ? "Persekot Dinas"
              : "Rencana Anggaran"}
          </h2>

          <p className="mt-1 text-xs text-slate-400 dark:text-slate-500">
            {activeTab === "pd"
              ? "Pengelolaan aktivitas dan realisasi Persekot Dinas."
              : "Perencanaan kebutuhan anggaran operasional setiap bulan."}
          </p>
        </div>

        <span className="inline-flex items-center gap-1.5 rounded-full bg-blue-50 px-2.5 py-1 text-[10px] font-semibold text-blue-700 dark:bg-blue-500/10 dark:text-blue-400">
          <span className="h-1.5 w-1.5 rounded-full bg-blue-500" />
          Data tersimpan terpusat
        </span>
      </div>

      <AnimatePresence mode="wait">
        <motion.div
          key={activeTab}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -8 }}
          transition={{ duration: 0.22 }}
          className="flex flex-col gap-5"
        >
          {activeTab === "ra" ? (
            <MonitoringAnggaran />
          ) : (
            <PersekotDinas />
          )}
        </motion.div>
      </AnimatePresence>
    </motion.main>
  );
}