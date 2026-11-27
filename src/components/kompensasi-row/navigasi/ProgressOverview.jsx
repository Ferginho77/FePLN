
import { useEffect } from "react";
import {
  animate,
  motion,
  useMotionValue,
  useTransform,
} from "framer-motion";

const formatAngka = (value) =>
  Number(value || 0).toLocaleString("id-ID", {
    maximumFractionDigits: 2,
  });

// Animasi angka dari nilai awal menuju nilai aktual.
function AnimatedNumber({ value, formatter, delay = 0 }) {
  const count = useMotionValue(0);

  const displayedValue = useTransform(count, (latest) =>
    formatter(latest),
  );

  useEffect(() => {
    const controls = animate(count, value, {
      duration: 0.75,
      delay,
      ease: "easeOut",
    });

    return () => controls.stop();
  }, [count, value, delay]);

  return <motion.span>{displayedValue}</motion.span>;
}

export default function ProgressOverview({ data }) {
  const bidang = data?.bidang || [];
  const pengaturan = data?.pengaturan || {};

  const totalBidang = bidang.length;

  const bidangBebas = bidang.filter(
    (item) => item.Status === "Bebas"
  ).length;

  const totalLuas = bidang.reduce(
    (total, item) => total + (Number(item.Luas) || 0),
    0
  );

  const luasBebas = bidang
    .filter((item) => item.Status === "Bebas")
    .reduce(
      (total, item) => total + (Number(item.Luas) || 0),
      0
    );

  const luasBebasHa = luasBebas / 10000;
  const totalLuasHa = totalLuas / 10000;

  // Target ROW menggunakan jumlah bidang, bukan hektare.
  const targetBidang = Number(pengaturan.targetBidang) || 0;

  // Capaian dihitung dari jumlah bidang berstatus Bebas.
  const persentase =
    targetBidang > 0
      ? Math.min((bidangBebas / targetBidang) * 100, 100)
      : 0;

  const persentaseTotalBidang =
    totalBidang > 0
      ? (bidangBebas / totalBidang) * 100
      : 0;

  const cards = [
    {
      label: "Total Bidang ROW",
      numericValue: totalBidang,
      unit: "Bidang",
      note: `${formatAngka(totalLuasHa)} Ha total luas`,
      color: "blue",
    },
    {
      label: "Bidang Bebas",
      numericValue: bidangBebas,
      unit: "Bidang",
      note: `${formatAngka(
        totalBidang > 0
          ? (bidangBebas / totalBidang) * 100
          : 0
      )}% dari total bidang`,
      color: "green",
    },
    {
      label: "Luas ROW Bebas",
      numericValue: luasBebasHa,
      unit: "Ha",
      note: "Berdasarkan status Bebas",
      color: "green",
    },
    {
      label: "Target Kompensasi ROW",
      numericValue: targetBidang,
      unit: "Bidang",
      note: `${formatAngka(persentase)}% tercapai`,
      color: "blue",
    },
  ];

  const colorClasses = {
    blue: "bg-blue-50 text-[#0875D1]",
    green: "bg-emerald-50 text-emerald-700",
  };

  return (
    <section className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
      {cards.map((card, index) => (
        <motion.div
          key={card.label}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{
            duration: 0.35,
            delay: index * 0.07,
            ease: "easeOut",
          }}
          className="min-w-0 rounded-xl border border-slate-200 bg-white p-4"
        >
          <p className="text-xs font-medium text-slate-500">
            {card.label}
          </p>

          <div className="mt-3 flex flex-wrap items-baseline gap-1.5">
            <span className="text-2xl font-bold tracking-tight text-slate-800">
              <AnimatedNumber
                value={card.numericValue}
                formatter={formatAngka}
                delay={index * 0.07}
              />
            </span>

            <span className="text-xs font-medium text-slate-500">
              {card.unit}
            </span>
          </div>

          <div className="mt-3 flex items-center justify-between gap-2">
            <p className="min-w-0 text-[11px] text-slate-500">
              {card.note}
            </p>

            <span
              className={`shrink-0 rounded-md px-2 py-1 text-[10px] font-semibold ${colorClasses[card.color]}`}
            >
              ROW
            </span>
          </div>

          {card.label === "Target Kompensasi ROW" && (
            <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-slate-100">
              <motion.div
                className="h-full rounded-full bg-[#0875D1]"
                initial={{ width: 0 }}
                animate={{ width: `${persentase}%` }}
                transition={{
                  duration: 0.8,
                  delay: 0.2,
                  ease: "easeOut",
                }}
              />
            </div>
          )}
        </motion.div>
      ))}
    </section>
  );
}
