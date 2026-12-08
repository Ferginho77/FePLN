
import { Wallet, CalendarRange } from "lucide-react";
import { motion } from "framer-motion";

const TABS = [
  {
    id: "pd",
    label: "Persekot Dinas",
    description: "Pengajuan dan realisasi",
    icon: Wallet,
  },
  {
    id: "ra",
    label: "Rencana Anggaran",
    description: "Perencanaan anggaran bulanan",
    icon: CalendarRange,
  },
];

export default function AnggaranOperasionalTabs({
  activeTab = "pd",
  onChange,
}) {
  return (
    <div
      className="flex flex-col gap-2 rounded-xl border border-slate-200 bg-white p-2 shadow-sm dark:border-slate-800 dark:bg-slate-900 sm:flex-row"
      role="tablist"
      aria-label="Jenis anggaran operasional"
    >
      {TABS.map((tab) => {
        const Icon = tab.icon;
        const isActive = activeTab === tab.id;

        return (
          <motion.button
            key={tab.id}
            type="button"
            role="tab"
            aria-selected={isActive}
            onClick={() => onChange?.(tab.id)}
            whileHover={{ y: -1 }}
            whileTap={{ scale: 0.985 }}
            transition={{ duration: 0.18 }}
            className={`
              relative flex flex-1 items-center gap-3 overflow-hidden
              rounded-lg px-4 py-3 text-left
              focus:outline-none focus:ring-2 focus:ring-blue-500
              ${
                isActive
                  ? "bg-blue-600 text-white shadow-sm"
                  : "text-slate-600 hover:bg-slate-50 dark:text-slate-300 dark:hover:bg-slate-800"
              }
            `}
          >
            {isActive && (
              <motion.span
                layoutId="anggaran-active-tab"
                className="absolute inset-0 rounded-lg bg-blue-600"
                transition={{
                  type: "spring",
                  stiffness: 380,
                  damping: 32,
                }}
              />
            )}

            <span
              className={`
                relative z-10 flex h-10 w-10 shrink-0 items-center
                justify-center rounded-lg
                ${
                  isActive
                    ? "bg-white/15 text-white"
                    : "bg-blue-50 text-blue-600 dark:bg-slate-800 dark:text-blue-400"
                }
              `}
            >
              <Icon size={20} />
            </span>

            <span className="relative z-10 min-w-0">
              <span className="block text-sm font-bold">
                {tab.label}
              </span>

              <span
                className={`mt-0.5 block text-xs ${
                  isActive
                    ? "text-blue-100"
                    : "text-slate-400 dark:text-slate-500"
                }`}
              >
                {tab.description}
              </span>
            </span>
          </motion.button>
        );
      })}
    </div>
  );
}
