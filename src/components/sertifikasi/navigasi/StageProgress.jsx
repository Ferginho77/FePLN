
import { motion } from "framer-motion";

export default function StageProgress({ tahapan = [] }) {
  const total = tahapan.length;
  const selesai = tahapan.filter((item) => item.status === "completed").length;
  const berjalan = tahapan.find((item) => item.status === "in-progress");
  const persentase = total > 0 ? (selesai / total) * 100 : 0;

  return (
    <section className="rounded-xl border border-slate-200 bg-white p-4 sm:p-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h3 className="text-sm font-semibold text-slate-800">
            Progres Tahapan Sertifikasi
          </h3>
          <p className="mt-1 text-xs text-slate-500">
            Urutan penyelesaian lima belas tahapan sertifikasi.
          </p>
        </div>

        <div className="text-right">
          <p className="text-lg font-bold tabular-nums text-slate-800">
            {selesai}/{total}
          </p>
          <p className="text-[11px] text-slate-500">Tahapan selesai</p>
        </div>
      </div>

      <div className="mt-4">
        <div className="mb-2 flex justify-between text-xs">
          <span className="font-medium text-slate-600">Penyelesaian tahapan</span>
          <span className="font-semibold text-slate-700">
            {persentase.toLocaleString("id-ID", { maximumFractionDigits: 1 })}%
          </span>
        </div>

        <div className="flex h-1.5 gap-1 overflow-hidden">
          {tahapan.map((item) => (
            <motion.div
              key={item.id}
              initial={{ scaleX: 0 }}
              animate={{ scaleX: 1 }}
              transition={{ duration: 0.35, delay: item.id * 0.025 }}
              className={`min-w-0 flex-1 origin-left rounded-full ${
                item.status === "completed"
                  ? "bg-emerald-500"
                  : item.status === "in-progress"
                    ? "bg-[#0875D1]"
                    : "bg-slate-200"
              }`}
            />
          ))}
        </div>
      </div>

      {berjalan && (
        <p className="mt-4 text-xs text-slate-500">
          Tahapan sedang berjalan:{" "}
          <span className="font-semibold text-[#0875D1]">{berjalan.nama}</span>
        </p>
      )}

      <div className="mt-5 overflow-x-auto pb-2">
        <div className="flex min-w-[1200px]">
          {tahapan.map((item, index) => (
            <div key={item.id} className="min-w-0 flex-1">
              <div className="relative flex h-3 items-center">
                <div
                  className={`h-[3px] w-full ${
                    item.status === "completed"
                      ? "bg-emerald-500"
                      : item.status === "in-progress"
                        ? "bg-[#0875D1]"
                        : "bg-slate-200"
                  }`}
                />
                <span
                  className={`absolute left-1/2 top-1/2 z-10 h-2.5 w-2.5 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-white ${
                    item.status === "completed"
                      ? "bg-emerald-500"
                      : item.status === "in-progress"
                        ? "bg-[#0875D1] ring-2 ring-blue-100"
                        : "bg-slate-300"
                  }`}
                />
              </div>

              <div className="px-1 pt-3 text-center">
                <p className="text-[9px] font-semibold tracking-wide text-slate-400">
                  TAHAP {String(index + 1).padStart(2, "0")}
                </p>
                <p className="mt-1 min-h-10 text-[10px] leading-relaxed text-slate-700">
                  {item.nama}
                </p>
                <p className={`mt-1 text-[9px] ${
                  item.status === "completed"
                    ? "text-emerald-600"
                    : item.status === "in-progress"
                      ? "text-[#0875D1]"
                      : "text-slate-400"
                }`}>
                  {item.status === "completed" ? "Selesai" : item.status === "in-progress" ? "Berjalan" : "Menunggu"}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
