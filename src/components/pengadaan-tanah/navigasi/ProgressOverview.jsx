
import { useEffect } from "react";
import {
  animate,
  motion,
  useMotionValue,
  useTransform,
} from "framer-motion";

const formatHa = (value) =>
  value.toLocaleString("id-ID", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 4,
  });

const formatPersen = (value) =>
  value.toLocaleString("id-ID", {
    maximumFractionDigits: 1,
  });

const formatJumlah = (value) =>
  Math.round(value).toLocaleString("id-ID");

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

  const targetHa = Number(pengaturan.targetHa) || 0;

  const totalBidang = bidang.length;

  const bidangBebas = bidang.filter(
    (item) => item.Status === "Bebas",
  );

  const bidangSepakat = bidang.filter(
    (item) => item.Status === "Sepakat",
  );

  const bidangBelumSepakat = bidang.filter(
    (item) => item.Status === "Belum Sepakat",
  );

  const totalLuasBebas = bidangBebas.reduce(
    (total, item) => total + (Number(item.Luas) || 0),
    0,
  );

  const capaianHa = totalLuasBebas / 10000;

  const persentaseCapaian =
    targetHa > 0 ? Math.min((capaianHa / targetHa) * 100, 100) : 0;

  const cards = [
    {
      label: "Target Pengadaan",
      numericValue: targetHa,
      formatter: formatHa,
      suffix: " Ha",
      description: "Target luas tanah",
      accent: "bg-blue-500",
    },
    {
      label: "Tanah Sudah Bebas",
      numericValue: capaianHa,
      formatter: formatHa,
      suffix: " Ha",
      description: `${bidangBebas.length} bidang berstatus Bebas`,
      accent: "bg-emerald-500",
    },
    {
      label: "Capaian Pengadaan",
      numericValue: persentaseCapaian,
      formatter: formatPersen,
      suffix: "%",
      description: "Realisasi terhadap target luas",
      accent: "bg-cyan-500",
    },
    {
      label: "Total Bidang",
      numericValue: totalBidang,
      formatter: formatJumlah,
      suffix: "",
      description: "Seluruh bidang terdata",
      accent: "bg-violet-500",
    },
  ];

  const persentaseBebas =
    totalBidang > 0 ? (bidangBebas.length / totalBidang) * 100 : 0;

  const persentaseSepakat =
    totalBidang > 0 ? (bidangSepakat.length / totalBidang) * 100 : 0;

  const persentaseBelumSepakat =
    totalBidang > 0
      ? (bidangBelumSepakat.length / totalBidang) * 100
      : 0;

  return (
    <section>
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {cards.map((card, index) => (
          <motion.article
            key={card.label}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{
              duration: 0.35,
              delay: index * 0.07,
              ease: "easeOut",
            }}
            className="relative min-w-0 overflow-hidden rounded-xl border border-slate-200 bg-white p-4"
          >
            {/* Accent */}
            <div
              className={`absolute left-0 top-0 h-full w-1 ${card.accent}`}
            />

            {/* Label */}
            <p className="text-xs font-medium text-slate-500">
              {card.label}
            </p>

            {/* Animated Value */}
            <p className="mt-2 text-2xl font-bold tracking-tight text-slate-800">
              <AnimatedNumber
                value={card.numericValue}
                formatter={card.formatter}
                delay={index * 0.07}
              />
              {card.suffix}
            </p>

            {/* Informasi Card */}
            {card.label === "Total Bidang" ? (
              <div className="mt-2 space-y-2">
                {/* Progress Status */}
                <div className="flex h-1.5 w-full overflow-hidden rounded-full bg-slate-100">
                  {totalBidang > 0 && (
                    <>
                      <motion.div
                        className="h-full bg-emerald-500"
                        initial={{ width: 0 }}
                        animate={{ width: `${persentaseBebas}%` }}
                        transition={{
                          duration: 0.75,
                          delay: 0.2,
                          ease: "easeOut",
                        }}
                      />

                      <motion.div
                        className="h-full bg-amber-400"
                        initial={{ width: 0 }}
                        animate={{ width: `${persentaseSepakat}%` }}
                        transition={{
                          duration: 0.75,
                          delay: 0.3,
                          ease: "easeOut",
                        }}
                      />

                      <motion.div
                        className="h-full bg-rose-400"
                        initial={{ width: 0 }}
                        animate={{ width: `${persentaseBelumSepakat}%` }}
                        transition={{
                          duration: 0.75,
                          delay: 0.4,
                          ease: "easeOut",
                        }}
                      />
                    </>
                  )}
                </div>

                {/* Ringkasan Status */}
                <div className="flex flex-wrap gap-x-2 gap-y-1 text-[10px] text-slate-600">
                  <span className="flex items-center gap-1">
                    <span className="h-2 w-2 rounded-full bg-emerald-500" />
                    Bebas {bidangBebas.length}
                  </span>

                  <span className="flex items-center gap-1">
                    <span className="h-2 w-2 rounded-full bg-amber-400" />
                    Sepakat {bidangSepakat.length}
                  </span>

                  <span className="flex items-center gap-1">
                    <span className="h-2 w-2 rounded-full bg-rose-400" />
                    Belum Sepakat {bidangBelumSepakat.length}
                  </span>
                </div>
              </div>
            ) : (
              <p className="mt-1 text-[11px] text-slate-500">
                {card.description}
              </p>
            )}
          </motion.article>
        ))}
      </div>
    </section>
  );
}
