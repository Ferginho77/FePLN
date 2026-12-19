import { useEffect, useState } from "react";
import { Wallet } from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";

import AnggaranOperasionalTabs from "../components/anggaran/persekot-dinas/navigasi/AnggaranOperasionalTabs";
import PersekotDinas from "../components/anggaran/persekot-dinas/PersekotDinas";
import MonitoringAnggaran from "../components/anggaran/rencana-anggaran/MonitoringAnggaran";

const readSessionValue = (key, fallback, allowedValues = null) => {
  try {
    if (typeof window === "undefined") return fallback;
    const storedValue = window.sessionStorage.getItem(key);
    if (storedValue === null) return fallback;
    const value = JSON.parse(storedValue);
    if (allowedValues && !allowedValues.includes(value)) return fallback;
    return value;
  } catch {
    return fallback;
  }
};

export default function Anggaran() {
  // Tab aktif dipulihkan dari sessionStorage saat halaman dimuat ulang.
  const [activeTab, setActiveTab] = useState(() =>
    readSessionValue("garis:anggaran:activeTab", "pd", ["pd", "ra"]),
  );

  useEffect(() => {
    try {
      window.sessionStorage.setItem(
        "garis:anggaran:activeTab",
        JSON.stringify(activeTab),
      );
    } catch {
      // Abaikan jika sessionStorage tidak tersedia.
    }
  }, [activeTab]);

  return (
    <motion.main
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, ease: "easeOut" }}
      className="mx-auto flex w-full max-w-[1440px] flex-col gap-4 text-slate-800 dark:text-slate-200"
    >
      <header className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex min-w-0 items-center gap-3">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#216A9A] text-white shadow-sm">
            <Wallet size={20} />
          </span>

          <div className="min-w-0">
            <h1 className="text-xl font-bold tracking-tight text-slate-900 dark:text-slate-100 sm:text-2xl">
              Anggaran Operasional
            </h1>
            <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
              Monitoring kebutuhan, perencanaan, dan realisasi anggaran proyek.
            </p>
          </div>
        </div>

        <span className="inline-flex items-center gap-2 rounded-full border border-emerald-100 bg-emerald-50 px-3 py-1.5 text-[10px] font-semibold text-emerald-700 dark:border-emerald-900/40 dark:bg-emerald-500/10 dark:text-emerald-300">
          <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
          Data tersimpan terpusat
        </span>
      </header>

      <AnggaranOperasionalTabs
        activeTab={activeTab}
        onChange={setActiveTab}
      />

      <AnimatePresence mode="wait">
        <motion.section
          key={activeTab}
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -6 }}
          transition={{ duration: 0.2 }}
          className="min-w-0"
        >
          {activeTab === "pd" ? (
            <PersekotDinas />
          ) : (
            <MonitoringAnggaran />
          )}
        </motion.section>
      </AnimatePresence>
    </motion.main>
  );
}