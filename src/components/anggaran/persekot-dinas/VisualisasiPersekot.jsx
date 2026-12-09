import { useMemo } from "react";
import {
  Wallet,
  Banknote,
  Scale,
  Percent,
} from "lucide-react";

import { isPersekotAktif, angkaAman } from "../../../utils/timelinePersekotAdapter";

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

function KartuRingkasan({ judul, nilai, keterangan, icon: Icon, warna }) {
  return (
    <div className="min-w-0 rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
            {judul}
          </p>
          <p className="mt-2 break-words text-lg font-bold tracking-tight text-slate-900 dark:text-slate-100 sm:text-xl">
            {nilai}
          </p>
          <p className="mt-1 text-[11px] text-slate-400">{keterangan}</p>
        </div>

        <span className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ${warna}`}>
          <Icon size={18} />
        </span>
      </div>
    </div>
  );
}

export default function VisualisasiPersekot({
  entries = [],
  monthlyPlans = [],
  selectedYear = "semua",
  selectedMonth = "semua",
  selectedProject = "semua",
  selectedProjectType = "semua",
}) {
  const data = useMemo(() => {
    const planMap = new Map(
      monthlyPlans.map((plan) => [String(plan.id), plan])
    );

    const aktif = entries.filter(isPersekotAktif);

    const cocokFilter = (entry) => {
      const plan = planMap.get(String(entry.monthlyPlanId || entry.planId || ""));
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

      return cocokTahun && cocokBulan && cocokProyek && cocokJenis;
    };

    const transaksiTersaring = aktif.filter(cocokFilter);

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
      (total, plan) => total + angkaAman(plan.totalEstimatedBudget),
      0
    );

    const totalRealisasi = transaksiTersaring.reduce(
      (total, entry) => total + angkaAman(entry.realizationAmount),
      0
    );

    const selisih = totalRencana - totalRealisasi;
    const serapan =
      totalRencana > 0 ? (totalRealisasi / totalRencana) * 100 : 0;

    const grafik = rencanaTersaring
      .map((plan) => {
        const transaksiBulan = transaksiTersaring.filter(
          (entry) =>
            String(entry.monthlyPlanId || entry.planId) ===
            String(plan.id)
        );

        const realisasi = transaksiBulan.reduce(
          (total, entry) => total + angkaAman(entry.realizationAmount),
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
      .sort((a, b) => a.year * 100 + a.month - (b.year * 100 + b.month));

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
          nilai={RUPIAH(data.totalRencana)}
          keterangan="Dari rencana bulanan terkonfirmasi"
          icon={Wallet}
          warna="bg-blue-50 text-[#216A9A] dark:bg-blue-500/10 dark:text-blue-300"
        />

        <KartuRingkasan
          judul="Total Realisasi"
          nilai={RUPIAH(data.totalRealisasi)}
          keterangan={`${data.jumlahAktivitas} aktivitas Persekot`}
          icon={Banknote}
          warna="bg-sky-50 text-sky-700 dark:bg-sky-500/10 dark:text-sky-300"
        />

        <KartuRingkasan
          judul="Penghematan"
          nilai={RUPIAH(data.selisih)}
          keterangan="Rencana dikurangi realisasi"
          icon={Scale}
          warna="bg-emerald-50 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-300"
        />

        <KartuRingkasan
          judul="Serapan Anggaran"
          nilai={`${data.serapan.toFixed(0)}%`}
          keterangan="Realisasi dibanding rencana"
          icon={Percent}
          warna="bg-violet-50 text-violet-700 dark:bg-violet-500/10 dark:text-violet-300"
        />
      </div>

      <section className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900 sm:p-5">
        <div className="flex flex-wrap items-start justify-between gap-2">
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
              {data.grafik.map((item) => {
                const tinggiRencana = Math.max(
                  item.rencana > 0 ? 3 : 0,
                  (item.rencana / nilaiMaksimum) * 150
                );
                const tinggiRealisasi = Math.max(
                  item.realisasi > 0 ? 3 : 0,
                  (item.realisasi / nilaiMaksimum) * 150
                );

                return (
                  <div
                    key={item.id}
                    className="flex min-w-0 flex-1 flex-col items-center justify-end"
                  >
                    <div className="flex h-[160px] w-full items-end justify-center gap-1">
                      <div
                        title={`Rencana ${RUPIAH(item.rencana)}`}
                        className="w-3.5 max-w-[35%] rounded-t-[5px] bg-[#4D8E50] transition-all"
                        style={{ height: `${tinggiRencana}px` }}
                      />
                      <div
                        title={`Realisasi ${RUPIAH(item.realisasi)}`}
                        className="w-3.5 max-w-[35%] rounded-t-[5px] bg-[#24668E] transition-all"
                        style={{ height: `${tinggiRealisasi}px` }}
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