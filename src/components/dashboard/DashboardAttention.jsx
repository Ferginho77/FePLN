
import { motion } from "framer-motion";
import {
  AlertTriangle,
  ArrowUpRight,
  CalendarClock,
  CheckCircle2,
  ClipboardList,
  Info,
} from "lucide-react";
import { Link } from "react-router-dom";

const formatDate = (value) => {
  if (!value) return "Tanggal tidak tersedia";

  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "Tanggal tidak tersedia";

  return new Intl.DateTimeFormat("id-ID", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(date);
};

const severityConfig = {
  warning: {
    icon: AlertTriangle,
    iconClass: "bg-amber-50 text-amber-600",
    badgeClass: "bg-amber-50 text-amber-700",
    label: "Perlu tindak lanjut",
  },
  danger: {
    icon: AlertTriangle,
    iconClass: "bg-rose-50 text-rose-600",
    badgeClass: "bg-rose-50 text-rose-700",
    label: "Kendala",
  },
  info: {
    icon: Info,
    iconClass: "bg-blue-50 text-[#0875D1]",
    badgeClass: "bg-blue-50 text-[#0875D1]",
    label: "Menunggu proses",
  },
};

export default function DashboardAttention({ items = [] }) {
  return (
    <motion.section
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35 }}
      className="h-full overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm"
    >
      <div className="flex items-center justify-between border-b border-slate-100 p-4 sm:p-5">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-50 text-amber-600">
            <ClipboardList size={19} />
          </div>
          <div>
            <h2 className="text-sm font-bold text-[#18334F]">
              Pekerjaan Perlu Perhatian
            </h2>
            <p className="mt-0.5 text-[11px] text-slate-500">
              Daftar tindak lanjut operasional
            </p>
          </div>
        </div>

        <span className="rounded-full bg-amber-50 px-2.5 py-1 text-[10px] font-bold text-amber-700">
          {items.length} item
        </span>
      </div>

      <div className="divide-y divide-slate-100">
        {items.length > 0 ? (
          items.slice(0, 6).map((item, index) => {
            const config =
              severityConfig[item.severity] || severityConfig.info;
            const Icon = config.icon;

            return (
              <motion.div
                key={item.id || index}
                initial={{ opacity: 0, x: 8 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.25, delay: index * 0.05 }}
                className="flex items-start gap-3 px-4 py-3.5 sm:px-5"
              >
                <div
                  className={`mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${config.iconClass}`}
                >
                  <Icon size={16} />
                </div>

                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="text-xs font-bold text-[#18334F]">
                      {item.title}
                    </h3>
                    <span
                      className={`rounded-full px-2 py-0.5 text-[9px] font-semibold ${config.badgeClass}`}
                    >
                      {item.category || config.label}
                    </span>
                  </div>

                  <p className="mt-1 text-[10px] text-slate-500">
                    {item.project || "Proyek"}
                  </p>
                  <p className="mt-1 text-[11px] leading-relaxed text-slate-600">
                    {item.detail}
                  </p>

                  <div className="mt-2 flex flex-wrap items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1 text-[9px] text-slate-400">
                      <CalendarClock size={11} />
                      {formatDate(item.date)}
                    </span>

                    <Link
                      to={item.link || "/anggaran"}
                      className="inline-flex items-center gap-1 text-[10px] font-bold text-[#0875D1] hover:text-blue-800"
                    >
                      Tinjau
                      <ArrowUpRight size={12} />
                    </Link>
                  </div>
                </div>
              </motion.div>
            );
          })
        ) : (
          <div className="flex flex-col items-center px-5 py-10 text-center">
            <div className="flex h-11 w-11 items-center justify-center rounded-full bg-emerald-50 text-emerald-600">
              <CheckCircle2 size={21} />
            </div>
            <p className="mt-3 text-xs font-bold text-[#18334F]">
              Tidak ada tindak lanjut tercatat
            </p>
            <p className="mt-1 max-w-xs text-[10px] leading-relaxed text-slate-400">
              Saat ada aktivitas yang melewati batas konfirmasi atau transaksi
              yang menunggu persetujuan, informasinya akan tampil di sini.
            </p>
          </div>
        )}
      </div>

      {items.length > 6 && (
        <div className="border-t border-slate-100 bg-slate-50/70 px-5 py-3 text-center">
          <span className="text-[10px] font-medium text-slate-500">
            Menampilkan 6 dari {items.length} pekerjaan yang perlu perhatian.
          </span>
        </div>
      )}
    </motion.section>
  );
}
