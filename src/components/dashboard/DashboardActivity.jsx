
import { motion } from "framer-motion";
import {
  Activity,
  ArrowUpRight,
  CalendarDays,
  Clock3,
  History,
} from "lucide-react";
import { Link } from "react-router-dom";

const formatDateTime = (value) => {
  if (!value) return "Tanggal tidak tersedia";

  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "Tanggal tidak tersedia";

  return new Intl.DateTimeFormat("id-ID", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(date);
};

const getCategoryColor = (category = "") => {
  const value = category.toLowerCase();

  if (value.includes("perizinan")) {
    return "bg-violet-50 text-violet-700";
  }

  if (value.includes("pengadaan")) {
    return "bg-blue-50 text-[#0875D1]";
  }

  if (value.includes("row")) {
    return "bg-cyan-50 text-cyan-700";
  }

  if (value.includes("sertifikasi")) {
    return "bg-emerald-50 text-emerald-700";
  }

  return "bg-amber-50 text-amber-700";
};

export default function DashboardActivity({ items = [] }) {
  return (
    <motion.section
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm"
    >
      <div className="flex items-center justify-between border-b border-slate-100 p-4 sm:p-5">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-[#0875D1]">
            <History size={19} />
          </div>
          <div>
            <h2 className="text-sm font-bold text-[#18334F]">
              Aktivitas Terbaru
            </h2>
            <p className="mt-0.5 text-[11px] text-slate-500">
              Riwayat pembaruan dari modul GARIS
            </p>
          </div>
        </div>

        <span className="inline-flex items-center gap-1.5 rounded-full bg-blue-50 px-2.5 py-1 text-[10px] font-semibold text-[#0875D1]">
          <Activity size={11} />
          {items.length} aktivitas
        </span>
      </div>

      {items.length > 0 ? (
        <div className="relative p-4 sm:p-5">
          <div className="absolute bottom-7 left-[31px] top-7 w-px bg-blue-100 sm:left-[36px]" />

          <div className="space-y-4">
            {items.slice(0, 8).map((item, index) => (
              <motion.article
                key={item.id || index}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.25, delay: index * 0.045 }}
                className="relative flex gap-3 sm:gap-4"
              >
                <div className="relative z-10 flex h-8 w-8 shrink-0 items-center justify-center rounded-full border-4 border-white bg-[#0875D1] text-white shadow-sm">
                  <span className="h-1.5 w-1.5 rounded-full bg-white" />
                </div>

                <div className="min-w-0 flex-1 rounded-xl border border-slate-100 bg-slate-50/60 p-3 transition hover:border-blue-100 hover:bg-blue-50/30">
                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      className={`rounded-full px-2 py-0.5 text-[9px] font-semibold ${getCategoryColor(item.category)}`}
                    >
                      {item.category || "Aktivitas"}
                    </span>
                    <span className="inline-flex items-center gap-1 text-[9px] text-slate-400">
                      <CalendarDays size={10} />
                      {formatDateTime(item.date)}
                    </span>
                  </div>

                  <h3 className="mt-2 text-xs font-bold text-[#18334F]">
                    {item.title || "Pembaruan pekerjaan"}
                  </h3>

                  <p className="mt-1 text-[10px] font-medium text-slate-500">
                    {item.project || "GARIS"}
                  </p>

                  {item.detail && (
                    <p className="mt-1 text-[11px] leading-relaxed text-slate-600">
                      {item.detail}
                    </p>
                  )}
                </div>
              </motion.article>
            ))}
          </div>
        </div>
      ) : (
        <div className="flex flex-col items-center px-5 py-12 text-center">
          <div className="flex h-11 w-11 items-center justify-center rounded-full bg-slate-100 text-slate-400">
            <Clock3 size={20} />
          </div>
          <p className="mt-3 text-xs font-bold text-[#18334F]">
            Belum ada aktivitas terbaru
          </p>
          <p className="mt-1 max-w-sm text-[10px] leading-relaxed text-slate-400">
            Riwayat pembaruan dari bidang pekerjaan dan Anggaran Operasional
            akan ditampilkan setelah aktivitas tercatat.
          </p>
        </div>
      )}

      <div className="flex items-center justify-between border-t border-slate-100 bg-slate-50/70 px-4 py-3 sm:px-5">
        <span className="text-[10px] text-slate-500">
          Riwayat aktivitas yang tersedia di context GARIS
        </span>
        <Link
          to="/proyek"
          className="inline-flex items-center gap-1 text-[10px] font-bold text-[#0875D1] hover:text-blue-800"
        >
          Buka Proyek
          <ArrowUpRight size={12} />
        </Link>
      </div>
    </motion.section>
  );
}
