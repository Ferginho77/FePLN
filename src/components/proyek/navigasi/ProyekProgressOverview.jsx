import { motion } from "framer-motion";
import {
  FolderKanban,
  Activity,
  CheckCircle2,
  Layers3,
} from "lucide-react";

const CARDS = [
  {
    id: "total",
    label: "Total Proyek",
    icon: FolderKanban,
    color: "blue",
  },
  {
    id: "berjalan",
    label: "Proyek Berjalan",
    icon: Activity,
    color: "cyan",
  },
  {
    id: "tuntas",
    label: "Proyek Tuntas",
    icon: CheckCircle2,
    color: "green",
  },
  {
    id: "bidang",
    label: "Bidang Selesai",
    icon: Layers3,
    color: "slate",
  },
];

const STYLES = {
  blue: {
    icon: "bg-blue-50 text-[#0875D1]",
    value: "text-[#0875D1]",
  },
  cyan: {
    icon: "bg-cyan-50 text-cyan-700",
    value: "text-cyan-700",
  },
  green: {
    icon: "bg-green-50 text-green-700",
    value: "text-green-700",
  },
  slate: {
    icon: "bg-slate-100 text-slate-600",
    value: "text-slate-800",
  },
};

export default function ProyekProgressOverview({
  total = 0,
  berjalan = 0,
  tuntas = 0,
  bidangSelesai = 0,
  totalBidang = 0,
}) {
  const values = {
    total,
    berjalan,
    tuntas,
    bidang: `${bidangSelesai}/${totalBidang}`,
  };

  return (
    <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
      {CARDS.map((card, index) => {
        const Icon = card.icon;
        const style = STYLES[card.color];

        return (
          <motion.div
            key={card.id}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{
              duration: 0.22,
              delay: index * 0.04,
            }}
            className="flex items-center gap-3 rounded-xl border border-slate-200 bg-white p-3.5 shadow-sm sm:p-4"
          >
            <span
              className={`grid h-10 w-10 shrink-0 place-items-center rounded-xl ${style.icon}`}
            >
              <Icon size={19} />
            </span>

            <span className="min-w-0">
              <span className="block text-[10px] font-medium text-slate-500">
                {card.label}
              </span>

              <span
                className={`mt-1 block text-xl font-bold tabular-nums ${style.value}`}
              >
                {values[card.id]}
              </span>
            </span>
          </motion.div>
        );
      })}
    </div>
  );
}