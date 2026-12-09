
import { useMemo } from "react";
import { Wallet, Banknote, Scale, ReceiptText } from "lucide-react";

const rupiah = (value) =>
  new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(Number(value) || 0);

const bulanTahun = (tanggal) => {
  if (!tanggal) return "Tanpa tanggal";
  const date = new Date(`${String(tanggal).slice(0, 10)}T00:00:00`);
  if (Number.isNaN(date.getTime())) return "Tanpa tanggal";
  return date.toLocaleDateString("id-ID", {
    month: "long",
    year: "numeric",
  });
};

function Ringkasan({ judul, nilai, icon: Icon, warna }) {
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-xs text-slate-500 dark:text-slate-400">{judul}</p>
          <p className="mt-2 break-words text-lg font-bold text-slate-800 dark:text-slate-100">
            {rupiah(nilai)}
          </p>
        </div>
        <span className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-lg ${warna}`}>
          <Icon size={19} />
        </span>
      </div>
    </div>
  );
}

export default function VisualisasiPersekot({ entries = [] }) {
  const ringkasan = useMemo(() => {
    const aktif = entries.filter(
      (item) =>
        !item.deletedAt &&
        item.isDeleted !== true &&
        !["REJECTED", "DIBATALKAN", "DIBATALKAN_ADMIN", "DELETED"].includes(
          String(item.approvalStatus || item.statusPersekot || item.status || "").toUpperCase()
        )
    );

    return {
      aktif,
      anggaran: aktif.reduce((sum, item) => sum + (Number(item.budgetAmount) || 0), 0),
      realisasi: aktif.reduce((sum, item) => sum + (Number(item.realizationAmount) || 0), 0),
    };
  }, [entries]);

  const perBulan = useMemo(() => {
    const kelompok = new Map();

    ringkasan.aktif.forEach((item) => {
      const key = bulanTahun(item.createdAt || item.submittedAt);
      const current = kelompok.get(key) || { nama: key, anggaran: 0, realisasi: 0, jumlah: 0 };

      current.anggaran += Number(item.budgetAmount) || 0;
      current.realisasi += Number(item.realizationAmount) || 0;
      current.jumlah += 1;
      kelompok.set(key, current);
    });

    return Array.from(kelompok.values()).sort((a, b) =>
      a.nama.localeCompare(b.nama, "id")
    );
  }, [ringkasan.aktif]);

  return (
    <section className="space-y-4">
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <Ringkasan judul="Total Persekot Aktif" nilai={ringkasan.anggaran} icon={Wallet} warna="bg-blue-50 text-blue-600 dark:bg-blue-500/10 dark:text-blue-400" />
        <Ringkasan judul="Total Realisasi" nilai={ringkasan.realisasi} icon={Banknote} warna="bg-emerald-50 text-emerald-600 dark:bg-emerald-500/10 dark:text-emerald-400" />
        <Ringkasan judul="Sisa Anggaran" nilai={ringkasan.anggaran - ringkasan.realisasi} icon={Scale} warna="bg-violet-50 text-violet-600 dark:bg-violet-500/10 dark:text-violet-400" />
        <Ringkasan judul="Jumlah Transaksi Aktif" nilai={ringkasan.aktif.length} icon={ReceiptText} warna="bg-orange-50 text-orange-600 dark:bg-orange-500/10 dark:text-orange-400" />
      </div>

      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">
        <div className="border-b border-slate-100 px-4 py-3 dark:border-slate-800">
          <h3 className="text-sm font-bold text-slate-800 dark:text-slate-100">
            Rekap Persekot Bulanan
          </h3>
          <p className="mt-1 text-xs text-slate-500">
            Rekap berdasarkan tanggal pencatatan transaksi.
          </p>
        </div>

        {perBulan.length === 0 ? (
          <p className="px-4 py-8 text-center text-xs text-slate-400">
            Belum ada transaksi Persekot Dinas.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[580px] text-left">
              <thead className="bg-slate-50 text-[10px] uppercase tracking-wide text-slate-400 dark:bg-slate-800/60">
                <tr>
                  <th className="px-4 py-3">Periode</th>
                  <th className="px-4 py-3">Transaksi</th>
                  <th className="px-4 py-3">Anggaran</th>
                  <th className="px-4 py-3">Realisasi</th>
                  <th className="px-4 py-3">Sisa</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {perBulan.map((item) => (
                  <tr key={item.nama}>
                    <td className="px-4 py-3 text-xs font-semibold text-slate-700 dark:text-slate-200">{item.nama}</td>
                    <td className="px-4 py-3 text-xs text-slate-500">{item.jumlah}</td>
                    <td className="px-4 py-3 text-xs text-slate-600 dark:text-slate-300">{rupiah(item.anggaran)}</td>
                    <td className="px-4 py-3 text-xs text-slate-600 dark:text-slate-300">{rupiah(item.realisasi)}</td>
                    <td className="px-4 py-3 text-xs font-semibold text-slate-700 dark:text-slate-200">{rupiah(item.anggaran - item.realisasi)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </section>
  );
}
