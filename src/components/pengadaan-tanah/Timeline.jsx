
import { useMemo } from "react";
import {
  CalendarDays,
  Clock3,
  Wallet,
  CalendarCheck,
  AlertCircle,
} from "lucide-react";

// =====================================
// HELPER
// =====================================

const formatTanggal = (date) => {
  if (!date) return "-";

  return new Intl.DateTimeFormat("id-ID", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(date);
};

const parseTanggal = (value) => {
  if (!value) return null;

  const [year, month, day] = value.split("-").map(Number);

  if (!year || !month || !day) return null;

  return new Date(year, month - 1, day);
};

const tambahHari = (date, jumlahHari) => {
  if (!date) return null;

  const result = new Date(date);
  result.setDate(result.getDate() + jumlahHari);

  return result;
};

const formatRupiah = (value) =>
  new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(Number(value) || 0);

const formatAngka = (value) =>
  new Intl.NumberFormat("id-ID").format(Number(value) || 0);

const getStatusTahapan = (status) => {
  if (status === "completed") {
    return {
      label: "Selesai",
      className: "bg-emerald-50 text-emerald-700",
      dotClass: "bg-emerald-500",
    };
  }

  if (status === "in-progress") {
    return {
      label: "Berjalan",
      className: "bg-sky-50 text-sky-700",
      dotClass: "bg-sky-500",
    };
  }

  return {
    label: "Belum mulai",
    className: "bg-slate-100 text-slate-500",
    dotClass: "bg-slate-300",
  };
};

// =====================================
// KOMPONEN UTAMA
// =====================================

const Timeline = ({
  tahapan = [],
  tanggalMulai,
  onChange,
}) => {
  // Menghitung tanggal setiap tahapan secara berurutan
  const timelineData = useMemo(() => {
    let tanggalBerikutnya = parseTanggal(tanggalMulai);

    return tahapan.map((item) => {
      const durasi = Math.max(0, Number(item.durasiHari) || 0);

      const tanggalAwal = tanggalBerikutnya
        ? new Date(tanggalBerikutnya)
        : null;

      const tanggalAkhir =
        tanggalAwal && durasi > 0
          ? tambahHari(tanggalAwal, durasi - 1)
          : null;

      // Tahapan selanjutnya dimulai sehari setelah tahapan sebelumnya selesai
      tanggalBerikutnya =
        tanggalAkhir && durasi > 0
          ? tambahHari(tanggalAkhir, 1)
          : null;

      const rencana = Number(item.anggaranRencana) || 0;
      const realisasi = Number(item.anggaranRealisasi) || 0;

      return {
        ...item,
        durasi,
        tanggalAwal,
        tanggalAkhir,
        rencana,
        realisasi,

        // Selisih = Anggaran Rencana - Anggaran Realisasi
        selisih: rencana - realisasi,
      };
    });
  }, [tahapan, tanggalMulai]);

  // Ringkasan seluruh tahapan
  const ringkasan = useMemo(() => {
    const totalDurasi = timelineData.reduce(
      (total, item) => total + item.durasi,
      0
    );

    const totalRencana = timelineData.reduce(
      (total, item) => total + item.rencana,
      0
    );

    const totalRealisasi = timelineData.reduce(
      (total, item) => total + item.realisasi,
      0
    );

    const tahapanTerakhir = timelineData[timelineData.length - 1];

    return {
      totalDurasi,
      totalRencana,
      totalRealisasi,

      // Perhitungan selisih total anggaran
      selisih: totalRencana - totalRealisasi,

      estimasiSelesai: tahapanTerakhir?.tanggalAkhir ?? null,
    };
  }, [timelineData]);

  // Menyimpan perubahan input
  const handleChange = (tahapanId, field, value) => {
    const numericValue = Math.max(0, Number(value) || 0);

    onChange?.(tahapanId, {
      [field]: numericValue,
    });
  };

  if (!tahapan.length) {
    return (
      <div className="rounded-xl border border-slate-200 bg-white p-8 text-center">
        <CalendarDays className="mx-auto mb-3 h-9 w-9 text-slate-300" />

        <p className="font-medium text-slate-700">
          Data tahapan belum tersedia
        </p>

        <p className="mt-1 text-sm text-slate-500">
          Silakan pilih proyek terlebih dahulu.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-4">

      {/* =====================================
          RINGKASAN PROYEK
      ====================================== */}
      <section className="grid grid-cols-2 gap-3 xl:grid-cols-4">

        <SummaryItem
          icon={<CalendarDays size={17} />}
          label="Tanggal Mulai"
          value={formatTanggal(parseTanggal(tanggalMulai))}
        />

        <SummaryItem
          icon={<Clock3 size={17} />}
          label="Total Durasi"
          value={`${formatAngka(ringkasan.totalDurasi)} Hari`}
        />

        <SummaryItem
          icon={<Wallet size={17} />}
          label="Anggaran Rencana"
          value={formatRupiah(ringkasan.totalRencana)}
        />

        <SummaryItem
          icon={<CalendarCheck size={17} />}
          label="Estimasi Selesai"
          value={
            ringkasan.estimasiSelesai
              ? formatTanggal(ringkasan.estimasiSelesai)
              : "Belum tersedia"
          }
        />

      </section>

      {/* =====================================
          RINGKASAN ANGGARAN
      ====================================== */}
      <section className="rounded-xl border border-slate-200 bg-white px-4 py-3">

        <div className="mb-3 flex items-center justify-between">
          <h3 className="text-sm font-semibold text-slate-800">
            Ringkasan Anggaran
          </h3>

          <Wallet size={16} className="text-slate-400" />
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">

          <BudgetItem
            label="Rencana"
            value={ringkasan.totalRencana}
            color="text-slate-800"
          />

          <BudgetItem
            label="Realisasi"
            value={ringkasan.totalRealisasi}
            color="text-sky-700"
          />

          <BudgetItem
            label="Selisih"
            value={ringkasan.selisih}
            color={
              ringkasan.selisih > 0
                ? "text-emerald-600"
                : ringkasan.selisih < 0
                  ? "text-red-600"
                  : "text-slate-800"
            }
          />

        </div>
      </section>

      {/* =====================================
          TIMELINE TAHAPAN
      ====================================== */}
      <section className="overflow-hidden rounded-xl border border-slate-200 bg-white">

        {/* Header */}
        <div className="flex flex-col gap-1 border-b border-slate-100 px-4 py-3 sm:flex-row sm:items-center sm:justify-between">

          <div>
            <h3 className="text-sm font-semibold text-slate-800">
              Timeline Tahapan Pengadaan Tanah
            </h3>

            <p className="mt-0.5 text-xs text-slate-500">
              Atur durasi dan anggaran setiap tahapan pekerjaan.
            </p>
          </div>

          <span className="text-xs font-medium text-slate-400">
            {tahapan.length} Tahapan
          </span>

        </div>

        {/* Peringatan tanggal mulai */}
        {!parseTanggal(tanggalMulai) && (
          <div className="mx-4 mt-3 flex items-start gap-2 rounded-lg border border-amber-200 bg-amber-50 px-3 py-2">
            <AlertCircle
              size={16}
              className="mt-0.5 shrink-0 text-amber-600"
            />

            <p className="text-xs leading-relaxed text-amber-800">
              Tanggal mulai proyek belum diatur. Silakan isi melalui menu Edit
              agar tanggal setiap tahapan dapat dihitung.
            </p>
          </div>
        )}

        {/* Tabel */}
        <div className="overflow-x-auto">

          <table className="w-full min-w-[1100px] border-collapse text-left">

            <thead>
              <tr className="border-b border-slate-100 bg-slate-50">

                <th className="w-12 px-4 py-3 text-center text-[11px] font-semibold uppercase tracking-wide text-slate-500">
                  No
                </th>

                <th className="min-w-[190px] px-3 py-3 text-[11px] font-semibold uppercase tracking-wide text-slate-500">
                  Tahapan
                </th>

                <th className="min-w-[115px] px-3 py-3 text-[11px] font-semibold uppercase tracking-wide text-slate-500">
                  Status
                </th>

                <th className="min-w-[115px] px-3 py-3 text-[11px] font-semibold uppercase tracking-wide text-slate-500">
                  Tanggal Mulai
                </th>

                <th className="min-w-[115px] px-3 py-3 text-[11px] font-semibold uppercase tracking-wide text-slate-500">
                  Tanggal Selesai
                </th>

                <th className="min-w-[155px] px-3 py-3 text-[11px] font-semibold uppercase tracking-wide text-slate-500">
                  Durasi Pekerjaan
                </th>

                <th className="min-w-[155px] px-3 py-3 text-[11px] font-semibold uppercase tracking-wide text-slate-500">
                  Anggaran Rencana
                </th>

                <th className="min-w-[155px] px-3 py-3 text-[11px] font-semibold uppercase tracking-wide text-slate-500">
                  Anggaran Realisasi
                </th>

                <th className="min-w-[145px] px-3 py-3 text-right text-[11px] font-semibold uppercase tracking-wide text-slate-500">
                  Selisih
                </th>

              </tr>
            </thead>

            <tbody>
              {timelineData.map((item, index) => {
                const status = getStatusTahapan(item.status);

                return (
                  <tr
                    key={item.id}
                    className="border-b border-slate-100 transition hover:bg-slate-50/70 last:border-b-0"
                  >

                    {/* Nomor */}
                    <td className="px-4 py-3 text-center">
                      <span className="text-xs font-semibold text-slate-400">
                        {String(index + 1).padStart(2, "0")}
                      </span>
                    </td>

                    {/* Nama tahapan */}
                    <td className="px-3 py-3">
                      <p className="text-xs font-semibold text-slate-700">
                        {item.nama}
                      </p>
                    </td>

                    {/* Status */}
                    <td className="px-3 py-3">
                      <span
                        className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-2 py-1 text-[10px] font-medium ${status.className}`}
                      >
                        <span
                          className={`h-1.5 w-1.5 rounded-full ${status.dotClass}`}
                        />
                        {status.label}
                      </span>
                    </td>

                    {/* Tanggal mulai */}
                    <td className="px-3 py-3">
                      <span className="whitespace-nowrap text-xs text-slate-600">
                        {formatTanggal(item.tanggalAwal)}
                      </span>
                    </td>

                    {/* Tanggal selesai */}
                    <td className="px-3 py-3">
                      <span className="whitespace-nowrap text-xs text-slate-600">
                        {formatTanggal(item.tanggalAkhir)}
                      </span>
                    </td>

                    {/* Durasi */}
                    <td className="px-3 py-3">
                      <CompactInput
                        value={item.durasiHari}
                        suffix="Hari"
                        onChange={(value) =>
                          handleChange(item.id, "durasiHari", value)
                        }
                      />
                    </td>

                    {/* Anggaran rencana */}
                    <td className="px-3 py-3">
                      <CompactInput
                        value={item.anggaranRencana}
                        prefix="Rp"
                        onChange={(value) =>
                          handleChange(item.id, "anggaranRencana", value)
                        }
                      />
                    </td>

                    {/* Anggaran realisasi */}
                    <td className="px-3 py-3">
                      <CompactInput
                        value={item.anggaranRealisasi}
                        prefix="Rp"
                        onChange={(value) =>
                          handleChange(item.id, "anggaranRealisasi", value)
                        }
                      />
                    </td>

                    {/* Selisih otomatis */}
                    <td className="px-3 py-3 text-right">
                      <span
                        className={`whitespace-nowrap text-xs font-semibold ${
                          item.selisih > 0
                            ? "text-emerald-600"
                            : item.selisih < 0
                              ? "text-red-600"
                              : "text-slate-500"
                        }`}
                      >
                        {formatRupiah(item.selisih)}
                      </span>
                    </td>

                  </tr>
                );
              })}
            </tbody>

          </table>
        </div>

        {/* Footer tabel */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 bg-slate-50/70 px-4 py-2.5">

          <p className="text-[11px] text-slate-400">
            Tanggal dihitung otomatis berdasarkan durasi setiap tahapan.
          </p>

          <p className="text-[11px] font-medium text-slate-500">
            Total durasi: {formatAngka(ringkasan.totalDurasi)} hari
          </p>

        </div>

      </section>
    </div>
  );
};

// =====================================
// KOMPONEN RINGKASAN
// =====================================

const SummaryItem = ({ icon, label, value }) => (
  <div className="flex min-w-0 items-center gap-3 rounded-xl border border-slate-200 bg-white px-3 py-3">

    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-sky-50 text-sky-700">
      {icon}
    </div>

    <div className="min-w-0">
      <p className="text-[11px] text-slate-400">
        {label}
      </p>

      <p className="mt-0.5 truncate text-sm font-semibold text-slate-800">
        {value}
      </p>
    </div>

  </div>
);

// =====================================
// KOMPONEN RINGKASAN ANGGARAN
// =====================================

const BudgetItem = ({ label, value, color }) => (
  <div className="min-w-0">
    <p className="text-[11px] text-slate-400">
      {label}
    </p>

    <p className={`mt-1 break-words text-sm font-semibold ${color}`}>
      {formatRupiah(value)}
    </p>
  </div>
);

// =====================================
// KOMPONEN INPUT TABEL
// =====================================

const CompactInput = ({
  value,
  prefix,
  suffix,
  onChange,
}) => (
  <div
    className={`flex h-9 w-full min-w-[125px] items-center rounded-md border border-slate-200 bg-white transition focus-within:border-sky-400 focus-within:ring-2 focus-within:ring-sky-100 ${
      suffix ? "min-w-[135px]" : ""
    }`}
  >

    {prefix && (
      <span className="shrink-0 pl-3 text-xs text-slate-400">
        {prefix}
      </span>
    )}

    <input
      type="number"
      min="0"
      step="1"
      value={value ?? 0}
      onChange={(event) => onChange(event.target.value)}
      className="w-full min-w-[55px] bg-transparent px-2 text-sm text-slate-700 outline-none"
    />

    {suffix && (
      <span className="shrink-0 whitespace-nowrap pr-3 text-xs font-medium text-slate-500">
        {suffix}
      </span>
    )}

  </div>
);

export default Timeline;
