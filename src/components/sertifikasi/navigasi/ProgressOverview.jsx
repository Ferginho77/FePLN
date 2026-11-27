
import { useEffect } from "react";
import { animate, motion, useMotionValue, useTransform } from "framer-motion";

function AnimatedNumber({ value }) {
  const count = useMotionValue(0);
  const display = useTransform(count, (latest) =>
    Math.round(latest).toLocaleString("id-ID"),
  );

  useEffect(() => {
    const controls = animate(count, value, {
      duration: 0.75,
      ease: "easeOut",
    });

    return () => controls.stop();
  }, [count, value]);

  return <motion.span>{display}</motion.span>;
}

export default function ProgressOverview({ persil = [], tahapan = [] }) {
  const total = persil.length;
  const selesai = persil.filter((item) => item.SertiStatus === "Selesai").length;
  const proses = persil.filter((item) => item.SertiStatus === "Proses").length;
  const belum = total - selesai - proses;

  const persentase = total > 0 ? (selesai / total) * 100 : 0;
  const tahapSelesai = tahapan.filter((item) => item.status === "completed").length;
  const tahapBerjalan = tahapan.find((item) => item.status === "in-progress");

  const cards = [
    {
      label: "Total Persil",
      value: total,
      note: "Bidang berstatus Bebas",
      accent: "bg-blue-500",
    },
    {
      label: "Belum Tersertifikasi",
      value: belum,
      note: "Persil menunggu proses",
      accent: "bg-amber-500",
    },
    {
      label: "Dalam Proses",
      value: proses,
      note: "Persil sedang disertifikasi",
      accent: "bg-cyan-500",
    },
    {
      label: "Sertifikat Selesai",
      value: selesai,
      note: `${persentase.toLocaleString("id-ID", { maximumFractionDigits: 1 })}% dari total persil`,
      accent: "bg-emerald-500",
    },
  ];

  return (
    <section className="space-y-3">
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {cards.map((card, index) => (
          <motion.article
            key={card.label}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35, delay: index * 0.07 }}
            className="relative overflow-hidden rounded-xl border border-slate-200 bg-white p-4"
          >
            <div className={`absolute left-0 top-0 h-full w-1 ${card.accent}`} />
            <p className="text-xs font-medium text-slate-500">{card.label}</p>
            <p className="mt-2 text-2xl font-bold tracking-tight text-slate-800">
              <AnimatedNumber value={card.value} />
            </p>
            <p className="mt-1 text-[11px] text-slate-500">{card.note}</p>
          </motion.article>
        ))}
      </div>

      <div className="rounded-xl border border-slate-200 bg-white p-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="text-sm font-semibold text-slate-800">Progres Sertifikasi</h3>
            <p className="mt-1 text-xs text-slate-500">
              Penyelesaian sertifikasi berdasarkan status persil.
            </p>
          </div>
          <p className="text-lg font-bold tabular-nums text-slate-800">
            {persentase.toLocaleString("id-ID", { maximumFractionDigits: 1 })}%
          </p>
        </div>

        <div className="mt-3 h-2 overflow-hidden rounded-full bg-slate-100">
          <motion.div
            className="h-full rounded-full bg-emerald-500"
            initial={{ width: 0 }}
            animate={{ width: `${persentase}%` }}
            transition={{ duration: 0.8, ease: "easeOut" }}
          />
        </div>

        <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-[10px] text-slate-500">
          <span className="text-emerald-700">● Selesai {selesai}</span>
          <span className="text-cyan-700">● Proses {proses}</span>
          <span className="text-amber-700">● Belum tersertifikasi {belum}</span>
        </div>

        <div className="mt-3 border-t border-slate-100 pt-3 text-[11px] text-slate-500">
          Tahapan berjalan:{" "}
          <span className="font-semibold text-[#0875D1]">
            {tahapBerjalan?.nama || (tahapSelesai === tahapan.length ? "Seluruh tahapan selesai" : "Belum dimulai")}
          </span>
          <span className="float-right font-semibold text-slate-700">
            {tahapSelesai}/{tahapan.length} tahapan
          </span>
        </div>
      </div>
    </section>
  );
}
