
import { motion } from "framer-motion";
import {
  FolderKanban,
  Clock3,
  CheckCircle2,
} from "lucide-react";

const cards = [
  {
    id: "semua",
    label: "Seluruh Proyek",
    icon: FolderKanban,
    color: "blue",
  },
  {
    id: "aktif",
    label: "Proyek Aktif",
    icon: Clock3,
    color: "cyan",
  },
  {
    id: "selesai",
    label: "Proyek Selesai",
    icon: CheckCircle2,
    color: "green",
  },
];

const styles = {
  blue: {
    icon: "bg-blue-100 text-[#0875D1]",
    active: "border-[#0875D1] bg-blue-50 ring-2 ring-blue-100",
    number: "text-[#0875D1]",
  },
  cyan: {
    icon: "bg-cyan-100 text-cyan-700",
    active: "border-cyan-600 bg-cyan-50 ring-2 ring-cyan-100",
    number: "text-cyan-700",
  },
  green: {
    icon: "bg-green-100 text-green-700",
    active: "border-green-600 bg-green-50 ring-2 ring-green-100",
    number: "text-green-700",
  },
};

export default function ArsipProgressOverview({
  total = 0,
  aktif = 0,
  selesai = 0,
  activeFilter = "aktif",
  onChange,
}) {
  const values = { semua: total, aktif, selesai };

  return (
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
      {cards.map((card, index) => {
        const Icon = card.icon;
        const style = styles[card.color];
        const selected = activeFilter === card.id;

        return (
          <motion.button
            key={card.id}
            type="button"
            onClick={() => onChange(card.id)}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{
              duration: 0.25,
              delay: index * 0.06,
            }}
            whileHover={{ y: -2 }}
            whileTap={{ scale: 0.985 }}
            aria-pressed={selected}
            className={`flex items-center gap-3 rounded-xl border p-4 text-left shadow-sm transition-colors ${
              selected
                ? style.active
                : "border-slate-200 bg-white hover:border-blue-200 hover:bg-blue-50/40"
            }`}
          >
            <span className={`grid h-11 w-11 shrink-0 place-items-center rounded-xl ${style.icon}`}>
              <Icon size={20} />
            </span>

            <span className="min-w-0 flex-1">
              <span className="block text-[11px] font-medium text-slate-500">
                {card.label}
              </span>

              <span className={`mt-1 block text-2xl font-bold tabular-nums ${style.number}`}>
                {values[card.id]}
              </span>
            </span>

            <span
              className={`h-2 w-2 shrink-0 rounded-full ${
                selected ? "bg-[#0875D1]" : "bg-slate-200"
              }`}
            />
          </motion.button>
        );
      })}
    </div>
  );
}
