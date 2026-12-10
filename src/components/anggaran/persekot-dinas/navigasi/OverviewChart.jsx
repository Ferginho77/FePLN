
import { useEffect, useMemo, useState } from "react";
import { motion } from "framer-motion";
import {
  Wallet,
  Banknote,
  Scale,
  Percent,
} from "lucide-react";

import {
  isPersekotAktif,
  angkaAman,
} from "../../../../utils/timelinePersekotAdapter";

const RUPIAH = (value) =>
  new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(angkaAman(value));

const NAMA_BULAN = [
  "Jan", "Feb", "Mar", "Apr", "Mei", "Jun",
  "Jul", "Agu", "Sep", "Okt", "Nov", "Des",
];

function useCountUp(target, duration = 1000) {
  const [value, setValue] = useState(0);

  useEffect(() => {
    let frame;
    const mulai = performance.now();
    const awal = 0;
    const akhir = Number(target) || 0;

    const update = (waktu) => {
      const progress = Math.min(
        (waktu - mulai) / duration,
        1
      );

      const eased = 1 - Math.pow(1 - progress, 3);
      setValue(awal + (akhir - awal) * eased);

      if (progress < 1) {
        frame = requestAnimationFrame(update);
      }
    };

    frame = requestAnimationFrame(update);

    return () => cancelAnimationFrame(frame);
  }, [target, duration]);

  return value;
}

function AngkaAnimasi({ value, format = "currency" }) {
  const animatedValue = useCountUp(value);

  const formatted =
    format === "percent"
      ? `${animatedValue.toFixed(0)}%`
      : format === "number"
        ? Math.round(animatedValue).toLocaleString("id-ID")
        : RUPIAH(animatedValue);

  return (
    <span className="tabular-nums">
      {formatted}
    </span>
  );
}

function KartuRingkasan({
  judul,
  nilai,
  keterangan,
  icon: Icon,
  warna,
  format,
  delay,
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, delay }}
      className="min-w-0 rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900"
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
            {judul}
          </p>
          <p className="mt-2 break-words text-lg font-bold tracking-tight text-slate-900 dark:text-slate-100 sm:text-xl">
            <AngkaAnimasi value={nilai} format={format} />
          </p>
          <p className="mt-1 text-[11px] text-slate-400">
            {keterangan}
          </p>
        </div>

        <span className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ${warna}`}>
          <Icon size={18} />
        </span>
      </div>
    </motion.div>
  );
}

export default function OverviewChart({
  entries = [],
  monthlyPlans = [],
  selectedYear = "semua",
  selectedMonth = "semua",
  selectedProject = "semua",
  selectedProjectType = "semua",
}) {
  const data = useMemo(() => {
    const planMap = new Map(
      monthlyPlans.map((plan) => [
        String(plan.id),
        plan,
      ])
    );

    const aktif = entries.filter(isPersekotAktif);

    const transaksiTersaring = aktif.filter((entry) => {
      const plan = planMap.get(
        String(entry.monthlyPlanId || entry.planId || "")
      );

      if (!plan) return false;

      const cocokTahun =
        selectedYear === "semua" ||
        Number(plan.year) === Number(selectedYear);

      const cocokBulan =
        selectedMonth === "semua" ||
        Number(plan.month) === Number(selectedMonth);

      const cocokProyek =
        selectedProject === "semua" ||
        String(entry.projectId) === String(selectedProject);

      const cocokJenis =
        selectedProjectType === "semua" ||
        String(entry.projectType || "").toLowerCase() ===
          String(selectedProjectType).toLowerCase();

      return (
        cocokTahun &&
        cocokBulan &&
        cocokProyek &&
        cocokJenis
      );
    });

    const rencanaTersaring = monthlyPlans.filter((plan) => {
      const cocokTahun =
        selectedYear === "semua" ||
        Number(plan.year) === Number(selectedYear);

      const cocokBulan =
        selectedMonth === "semua" ||
        Number(plan.month) === Number(selectedMonth);

      return cocokTahun && cocokBulan;
    });

    const totalRencana = rencanaTersaring.reduce(
      (total, plan) =>
        total + angkaAman(plan.totalEstimatedBudget),
      0
    );

    const totalRealisasi = transaksiTersaring.reduce(
      (total, entry) =>
        total + angkaAman(entry.realizationAmount),
      0
    );

    const selisih = totalRencana - totalRealisasi;

    const serapan =
      totalRencana > 0
        ? (totalRealisasi / totalRencana) * 100
        : 0;

    const grafik = rencanaTersaring
      .map((plan) => {
        const transaksiBulan = transaksiTersaring.filter(
          (entry) =>
            String(
              entry.monthlyPlanId || entry.planId
            ) === String(plan.id)
        );

        const realisasi = transaksiBulan.reduce(
          (total, entry) =>
            total + angkaAman(entry.realizationAmount),
          0
        );

        return {
          id: plan.id,
          month: Number(plan.month),
          year: Number(plan.year),
          label: `${NAMA_BULAN[Number(plan.month) - 1] || "—"} ${plan.year}`,
          rencana: angkaAman(plan.totalEstimatedBudget),
          realisasi,
        };
      })
      .sort(
        (a, b) =>
          a.year * 100 + a.month -
          (b.year * 100 + b.month)
      );

    return {
      totalRencana,
      totalRealisasi,
      selisih,
      serapan,
      jumlahAktivitas: transaksiTersaring.length,
      grafik,
    };
  }, [
    entries,
    monthlyPlans,
    selectedYear,
    selectedMonth,
    selectedProject,
    selectedProjectType,
  ]);

  const nilaiMaksimum = Math.max(
    1,
    ...data.grafik.map((item) =>
      Math.max(item.rencana, item.realisasi)
    )
  );

  return (
    <section className="space-y-4">
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <KartuRingkasan
          judul="Total Anggaran Rencana"
          nilai={data.totalRencana}
          keterangan="Dari rencana bulanan terkonfirmasi"
          icon={Wallet}
          format="currency"
          warna="bg-blue-50 text-[#216A9A] dark:bg-blue-500/10 dark:text-blue-300"
          delay={0}
        />

        <KartuRingkasan
          judul="Total Realisasi"
          nilai={data.totalRealisasi}
          keterangan={`${data.jumlahAktivitas} aktivitas Persekot`}
          icon={Banknote}
          format="currency"
          warna="bg-sky-50 text-sky-700 dark:bg-sky-500/10 dark:text-sky-300"
          delay={0.05}
        />

        <KartuRingkasan
          judul="Penghematan"
          nilai={data.selisih}
          keterangan="Rencana dikurangi realisasi"
          icon={Scale}
          format="currency"
          warna="bg-emerald-50 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-300"
          delay={0.1}
        />

        <KartuRingkasan
          judul="Serapan Anggaran"
          nilai={data.serapan}
          keterangan="Realisasi dibanding rencana"
          icon={Percent}
          format="percent"
          warna="bg-violet-50 text-violet-700 dark:bg-violet-500/10 dark:text-violet-300"
          delay={0.15}
        />
      </div>

      <section className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900 sm:p-5">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">
              Perbandingan Rencana vs Realisasi per Bulan
            </h3>
            <p className="mt-1 text-xs text-slate-500">
              Perbandingan anggaran berdasarkan periode rencana bulanan.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <span className="inline-flex items-center gap-1.5 text-[10px] text-slate-500">
              <span className="h-2 w-2 rounded-full bg-[#4D8E50]" />
              Rencana
            </span>
            <span className="inline-flex items-center gap-1.5 text-[10px] text-slate-500">
              <span className="h-2 w-2 rounded-full bg-[#24668E]" />
              Realisasi
            </span>
          </div>
        </div>

        {data.grafik.length === 0 ? (
          <div className="flex min-h-44 items-center justify-center text-center">
            <p className="text-xs text-slate-400">
              Belum ada rencana anggaran pada periode yang dipilih.
            </p>
          </div>
        ) : (
          <div className="mt-5 overflow-x-auto">
            <div className="flex min-w-[540px] items-end gap-3 border-b border-slate-100 px-1 pb-2 dark:border-slate-800 sm:gap-5">
              {data.grafik.map((item, index) => {
                const tinggiRencana =
                  (item.rencana / nilaiMaksimum) * 150;

                const tinggiRealisasi =
                  (item.realisasi / nilaiMaksimum) * 150;

                return (
                  <div
                    key={item.id}
                    className="flex min-w-0 flex-1 flex-col items-center justify-end"
                  >
                    <div className="flex h-[160px] w-full items-end justify-center gap-1">
                      <motion.div
                        title={`Rencana ${RUPIAH(item.rencana)}`}
                        initial={{ scaleY: 0 }}
                        animate={{ scaleY: 1 }}
                        transition={{
                          duration: 0.65,
                          delay: index * 0.07,
                          ease: [0.22, 1, 0.36, 1],
                        }}
                        style={{
                          height: `${Math.max(item.rencana > 0 ? 3 : 0, tinggiRencana)}px`,
                          transformOrigin: "bottom",
                        }}
                        className="w-3.5 max-w-[35%] rounded-t-[5px] bg-[#4D8E50]"
                      />

                      <motion.div
                        title={`Realisasi ${RUPIAH(item.realisasi)}`}
                        initial={{ scaleY: 0 }}
                        animate={{ scaleY: 1 }}
                        transition={{
                          duration: 0.65,
                          delay: index * 0.07 + 0.08,
                          ease: [0.22, 1, 0.36, 1],
                        }}
                        style={{
                          height: `${Math.max(item.realisasi > 0 ? 3 : 0, tinggiRealisasi)}px`,
                          transformOrigin: "bottom",
                        }}
                        className="w-3.5 max-w-[35%] rounded-t-[5px] bg-[#24668E]"
                      />
                    </div>

                    <span className="mt-2 whitespace-nowrap text-[10px] text-slate-500">
                      {item.label}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </section>
    </section>
  );
}
