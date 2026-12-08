
import { useEffect, useMemo, useState } from "react";
import {
  CalendarDays,
  Clock3,
  CalendarCheck,
  AlertCircle,
  Save,
} from "lucide-react";

import { faseKompensasiROW } from "../../data-dumy/datadumykompensasirow";
import { useNotifikasi } from "../notifikasi/NotifikasiProvider";

// =====================================
// HELPER TANGGAL
// =====================================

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

const formatTanggal = (date) => {
  if (!date) return "-";

  return new Intl.DateTimeFormat("id-ID", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(date);
};

// =====================================
// HELPER ANGKA
// =====================================

const formatAngka = (value) =>
  new Intl.NumberFormat("id-ID").format(Number(value) || 0);

const formatRupiah = (value) =>
  new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(Number(value) || 0);

const formatInputAngka = (value) => {
  if (value === null || value === undefined || value === "") {
    return "";
  }

  return String(value).replace(/\D/g, "");
};

const formatInputRupiah = (value) => {
  const angka = formatInputAngka(value);

  if (!angka) return "";

  return new Intl.NumberFormat("id-ID").format(Number(angka));
};

// =====================================
// HELPER STATUS
// =====================================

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

export default function Timeline({
  tahapan = [],
  tanggalMulai,
  onChange,
  onChangeTanggalMulai,
  onDirtyChange,
}) {
  const { tampilkanNotifikasi } = useNotifikasi();

  // Draft perubahan Timeline sebelum disimpan.
  const [draftTahapan, setDraftTahapan] = useState(() =>
    JSON.parse(JSON.stringify(tahapan))
  );

  const [draftTanggalMulai, setDraftTanggalMulai] = useState(
    tanggalMulai || ""
  );

  // Sinkronisasi draft jika data utama berubah dari luar Timeline.
  useEffect(() => {
    setDraftTahapan(JSON.parse(JSON.stringify(tahapan)));
    setDraftTanggalMulai(tanggalMulai || "");
  }, [tahapan, tanggalMulai]);

  // Memeriksa perubahan yang belum disimpan.
  const adaPerubahan =
    JSON.stringify(draftTahapan) !== JSON.stringify(tahapan) ||
    draftTanggalMulai !== (tanggalMulai || "");

  useEffect(() => {
    onDirtyChange?.(adaPerubahan);
  }, [adaPerubahan, onDirtyChange]);

  // Menghitung tanggal setiap tahapan.
  // Durasi nol tidak memutus rangkaian tanggal tahapan berikutnya.
  const timelineData = useMemo(() => {
    const tanggalDasar = parseTanggal(draftTanggalMulai);
    let akumulasiDurasi = 0;

    return draftTahapan.map((item) => {
      const durasi = Math.max(0, Number(item.durasiHari) || 0);

      const tanggalAwal = tanggalDasar
        ? tambahHari(tanggalDasar, akumulasiDurasi)
        : null;

      const tanggalAkhir =
        tanggalAwal && durasi > 0
          ? tambahHari(tanggalAwal, durasi - 1)
          : null;

      // Durasi nol tidak menambah akumulasi,
      // sehingga tahapan berikutnya tetap memiliki tanggal.
      akumulasiDurasi += durasi;

      const rencana = Number(item.anggaranRencana) || 0;
      const realisasi = Number(item.anggaranRealisasi) || 0;

      return {
        ...item,
        durasi,
        tanggalAwal,
        tanggalAkhir,
        rencana,
        realisasi,
        selisih: rencana - realisasi,
      };
    });
  }, [draftTahapan, draftTanggalMulai]);

  // Ringkasan seluruh tahapan.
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

    const tanggalDasar = parseTanggal(draftTanggalMulai);

    // Estimasi selesai mengikuti tanggal mulai + total durasi.
    // Bukan tanggal akhir tahapan terakhir.
    const estimasiSelesai = tanggalDasar
      ? tambahHari(tanggalDasar, totalDurasi)
      : null;

    return {
      totalDurasi,
      totalRencana,
      totalRealisasi,
      selisih: totalRencana - totalRealisasi,
      estimasiSelesai,
    };
  }, [timelineData, draftTanggalMulai]);

  // Pembagian 21 tahapan berdasarkan 4 fase ROW.
  const groupedStages = useMemo(() => {
    let cursor = 0;

    return faseKompensasiROW.map((fase) => {
      const stages = timelineData.slice(
        cursor,
        cursor + fase.jumlahTahapan
      );

      cursor += fase.jumlahTahapan;

      return {
        ...fase,
        tahapan: stages,
      };
    });
  }, [timelineData]);

  // Nilai kosong dikirim sebagai null dan disimpan di draft.
  const handleChange = (tahapanId, field, value) => {
    const numericValue =
      value === "" || value === null
        ? null
        : Math.max(0, Number(value) || 0);

    setDraftTahapan((prev) =>
      prev.map((item) =>
        item.id === tahapanId
          ? { ...item, [field]: numericValue }
          : item
      )
    );
  };

  // Menerapkan seluruh perubahan draft ke data utama.
  const handleSimpan = () => {
    if (!adaPerubahan) return;

    // Tanggal mulai wajib diisi.
    if (!parseTanggal(draftTanggalMulai)) return;

    const fieldTimeline = [
      "durasiHari",
      "anggaranRencana",
      "anggaranRealisasi",
    ];

    draftTahapan.forEach((draft) => {
      const dataAwal = tahapan.find(
        (item) => item.id === draft.id
      );

      if (!dataAwal) return;

      const perubahan = {};

      fieldTimeline.forEach((field) => {
        if (draft[field] !== dataAwal[field]) {
          perubahan[field] = draft[field];
        }
      });

      if (Object.keys(perubahan).length > 0) {
        onChange?.(draft.id, perubahan);
      }
    });

    if (draftTanggalMulai !== (tanggalMulai || "")) {
      onChangeTanggalMulai?.(draftTanggalMulai);
    }

    tampilkanNotifikasi("simpan");
  };

  if (!tahapan.length) {
    return (
      <div className="rounded-lg border border-slate-200 bg-white p-6 text-center">
        <CalendarDays className="mx-auto mb-2 h-8 w-8 text-slate-300" />

        <p className="text-sm font-medium text-slate-700">
          Data tahapan belum tersedia
        </p>

        <p className="mt-1 text-xs text-slate-500">
          Silakan pilih proyek terlebih dahulu.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {/* RINGKASAN SINGKAT */}
      <section className="grid grid-cols-1 gap-2 sm:grid-cols-3">
        <div className="min-w-0 rounded-lg border border-slate-200 bg-white px-3 py-2">
          <div className="mb-1.5 flex items-center gap-2">
            <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md bg-sky-50 text-sky-700">
              <CalendarDays size={15} />
            </div>

            <label
              htmlFor="timeline-row-tanggal-mulai"
              className="text-[9px] text-slate-400"
            >
              Tanggal Mulai
            </label>
          </div>

          <input
            id="timeline-row-tanggal-mulai"
            type="date"
            value={draftTanggalMulai}
            onChange={(event) =>
              setDraftTanggalMulai(event.target.value)
            }
            required
            className="w-full min-w-0 rounded-md border border-slate-200 bg-white px-2 py-1.5 text-[11px] font-semibold text-slate-700 outline-none transition focus:border-sky-500 focus:ring-2 focus:ring-sky-100"
          />

          <p className="mt-1 text-[10px] font-medium text-slate-500">
            {draftTanggalMulai
              ? formatTanggal(parseTanggal(draftTanggalMulai))
              : "Wajib ditentukan PIC"}
          </p>
        </div>

        <SummaryItem
          icon={<Clock3 size={15} />}
          label="Total Durasi"
          value={`${formatAngka(ringkasan.totalDurasi)} Hari`}
        />

        <SummaryItem
          icon={<CalendarCheck size={15} />}
          label="Estimasi Selesai"
          value={
            ringkasan.estimasiSelesai
              ? formatTanggal(ringkasan.estimasiSelesai)
              : "-"
          }
        />
      </section>

      {/* RINGKASAN ANGGARAN */}
      <section className="grid grid-cols-3 gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2.5">
        <BudgetItem
          label="Anggaran Rencana"
          value={ringkasan.totalRencana}
          color="text-slate-800"
        />

        <BudgetItem
          label="Anggaran Realisasi"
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
      </section>

      {/* PANEL TIMELINE */}
      <section className="overflow-hidden rounded-lg border border-slate-200 bg-white">
        {/* Header */}
        <div className="flex items-center justify-between gap-2 border-b border-slate-100 px-3 py-2.5">
          <div className="flex min-w-0 items-center gap-2">
            <CalendarDays size={16} className="shrink-0 text-sky-700" />

            <h3 className="truncate text-xs font-semibold text-slate-800">
              Timeline Tahapan Kompensasi ROW
            </h3>
          </div>

          <span className="shrink-0 rounded-md bg-slate-100 px-2 py-1 text-[10px] font-medium text-slate-500">
            {tahapan.length} Tahapan
          </span>
        </div>

        {/* Peringatan tanggal mulai */}
        {!parseTanggal(draftTanggalMulai) && (
          <div className="mx-3 mt-2 flex items-start gap-2 rounded-md border border-amber-200 bg-amber-50 px-2.5 py-2">
            <AlertCircle
              size={14}
              className="mt-0.5 shrink-0 text-amber-600"
            />

            <p className="text-[11px] leading-relaxed text-amber-800">
              Tanggal mulai wajib diisi. PIC perlu menentukan
              tanggal mulai agar tanggal setiap tahapan dan
              estimasi selesai dapat dihitung.
            </p>
          </div>
        )}

        {/* TABEL DESKTOP */}
        <div className="hidden xl:block">
          <table className="w-full border-collapse text-left">
            <thead>
              <tr className="border-b border-slate-100 bg-slate-50">
                <TableHead className="w-10 text-center">
                  No
                </TableHead>
                <TableHead>Tahapan</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Tanggal Mulai</TableHead>
                <TableHead>Tanggal Selesai</TableHead>
                <TableHead>Durasi</TableHead>
                <TableHead>Anggaran Rencana</TableHead>
                <TableHead>Anggaran Realisasi</TableHead>
                <TableHead className="text-right">
                  Selisih
                </TableHead>
              </tr>
            </thead>

            {groupedStages.map((fase) => (
              <tbody key={fase.id}>
                <tr className="border-b border-slate-100 bg-slate-50/80">
                  <td colSpan={9} className="px-3 py-2">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[10px] font-bold uppercase tracking-wide text-slate-600">
                        {fase.label}
                      </span>

                      <span className="text-[10px] font-medium text-slate-400">
                        {
                          fase.tahapan.filter(
                            (item) =>
                              item.status === "completed"
                          ).length
                        }
                        /{fase.jumlahTahapan} selesai
                      </span>
                    </div>
                  </td>
                </tr>

                {fase.tahapan.map((item) => {
                  const index = timelineData.findIndex(
                    (data) => data.id === item.id
                  );

                  const status = getStatusTahapan(item.status);

                  return (
                    <tr
                      key={item.id ?? index}
                      className="border-b border-slate-100 last:border-0 hover:bg-slate-50/60"
                    >
                      <td className="px-3 py-2.5 text-center text-[11px] font-semibold text-slate-400">
                        {String(index + 1).padStart(2, "0")}
                      </td>

                      <td className="px-2 py-2.5">
                        <span className="text-[11px] font-semibold text-slate-700">
                          {item.nama}
                        </span>
                      </td>

                      <td className="px-2 py-2.5">
                        <StatusBadge status={status} />
                      </td>

                      <td className="whitespace-nowrap px-2 py-2.5 text-[11px] text-slate-600">
                        {formatTanggal(item.tanggalAwal)}
                      </td>

                      <td className="whitespace-nowrap px-2 py-2.5 text-[11px] text-slate-600">
                        {formatTanggal(item.tanggalAkhir)}
                      </td>

                      <td className="w-28 px-2 py-2">
                        <CompactInput
                          value={item.durasiHari}
                          suffix="Hari"
                          onChange={(value) =>
                            handleChange(
                              item.id,
                              "durasiHari",
                              value
                            )
                          }
                        />
                      </td>

                      <td className="w-36 px-2 py-2">
                        <CompactInput
                          value={item.anggaranRencana}
                          prefix="Rp"
                          currency
                          onChange={(value) =>
                            handleChange(
                              item.id,
                              "anggaranRencana",
                              value
                            )
                          }
                        />
                      </td>

                      <td className="w-36 px-2 py-2">
                        <CompactInput
                          value={item.anggaranRealisasi}
                          prefix="Rp"
                          currency
                          onChange={(value) =>
                            handleChange(
                              item.id,
                              "anggaranRealisasi",
                              value
                            )
                          }
                        />
                      </td>

                      <td className="whitespace-nowrap px-3 py-2.5 text-right">
                        <span
                          className={`text-[11px] font-semibold ${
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
            ))}
          </table>
        </div>

        {/* TAMPILAN TABLET DAN MOBILE */}
        <div className="divide-y divide-slate-100 xl:hidden">
          {groupedStages.map((fase) => (
            <div key={fase.id}>
              <div className="flex items-center justify-between gap-2 bg-slate-50 px-3 py-2">
                <span className="text-[10px] font-bold uppercase tracking-wide text-slate-600">
                  {fase.label}
                </span>

                <span className="text-[10px] font-medium text-slate-400">
                  {
                    fase.tahapan.filter(
                      (item) => item.status === "completed"
                    ).length
                  }
                  /{fase.jumlahTahapan} selesai
                </span>
              </div>

              {fase.tahapan.map((item) => {
                const index = timelineData.findIndex(
                  (data) => data.id === item.id
                );

                const status = getStatusTahapan(item.status);

                return (
                  <article
                    key={item.id ?? index}
                    className="space-y-2.5 px-3 py-3"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex min-w-0 items-start gap-2">
                        <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded bg-slate-100 text-[10px] font-semibold text-slate-500">
                          {index + 1}
                        </span>

                        <p className="pt-0.5 text-xs font-semibold text-slate-700">
                          {item.nama}
                        </p>
                      </div>

                      <StatusBadge status={status} />
                    </div>

                    <div className="grid grid-cols-3 gap-2">
                      <div className="min-w-0">
                        <InputLabel>Durasi</InputLabel>

                        <CompactInput
                          value={item.durasiHari}
                          suffix="Hari"
                          onChange={(value) =>
                            handleChange(
                              item.id,
                              "durasiHari",
                              value
                            )
                          }
                        />
                      </div>

                      <div className="min-w-0">
                        <InputLabel>Anggaran Rencana</InputLabel>

                        <CompactInput
                          value={item.anggaranRencana}
                          prefix="Rp"
                          currency
                          onChange={(value) =>
                            handleChange(
                              item.id,
                              "anggaranRencana",
                              value
                            )
                          }
                        />
                      </div>

                      <div className="min-w-0">
                        <InputLabel>Anggaran Realisasi</InputLabel>

                        <CompactInput
                          value={item.anggaranRealisasi}
                          prefix="Rp"
                          currency
                          onChange={(value) =>
                            handleChange(
                              item.id,
                              "anggaranRealisasi",
                              value
                            )
                          }
                        />
                      </div>
                    </div>

                    <div className="flex items-center justify-between border-t border-dashed border-slate-100 pt-2">
                      <span className="text-[10px] text-slate-400">
                        Selisih Anggaran
                      </span>

                      <span
                        className={`text-[11px] font-semibold ${
                          item.selisih > 0
                            ? "text-emerald-600"
                            : item.selisih < 0
                              ? "text-red-600"
                              : "text-slate-500"
                        }`}
                      >
                        {formatRupiah(item.selisih)}
                      </span>
                    </div>
                  </article>
                );
              })}
            </div>
          ))}
        </div>

        {/* FOOTER */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 bg-slate-50 px-3 py-2">
          <p className="text-[10px] text-slate-400">
            Tanggal dihitung otomatis berdasarkan durasi.
          </p>

          <p className="text-[10px] font-semibold text-slate-600">
            Total: {formatAngka(ringkasan.totalDurasi)} hari
          </p>
        </div>
      </section>

      {/* Tombol simpan perubahan Timeline */}
      <div className="flex justify-end">
        <button
          type="button"
          onClick={handleSimpan}
          disabled={!adaPerubahan || !parseTanggal(draftTanggalMulai)}
          className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#0875D1] px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:bg-slate-300"
        >
          <Save size={14} />
          Simpan Perubahan
        </button>
      </div>
    </div>
  );
}

// =====================================
// KOMPONEN RINGKASAN
// =====================================

function SummaryItem({ icon, label, value }) {
  return (
    <div className="flex min-w-0 items-center gap-2 rounded-lg border border-slate-200 bg-white px-2.5 py-2">
      <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md bg-sky-50 text-sky-700">
        {icon}
      </div>

      <div className="min-w-0">
        <p className="truncate text-[9px] text-slate-400">
          {label}
        </p>

        <p className="mt-0.5 truncate text-[11px] font-semibold text-slate-700">
          {value}
        </p>
      </div>
    </div>
  );
}

// =====================================
// KOMPONEN ANGGARAN
// =====================================

function BudgetItem({ label, value, color }) {
  return (
    <div className="min-w-0">
      <p className="truncate text-[10px] text-slate-400">
        {label}
      </p>

      <p className={`mt-1 truncate text-xs font-semibold ${color}`}>
        {formatRupiah(value)}
      </p>
    </div>
  );
}

// =====================================
// KOMPONEN HEADER TABEL
// =====================================

function TableHead({ children, className = "" }) {
  return (
    <th
      className={`whitespace-nowrap px-2 py-2.5 text-[9px] font-semibold uppercase tracking-wide text-slate-500 ${className}`}
    >
      {children}
    </th>
  );
}

// =====================================
// KOMPONEN STATUS
// =====================================

function StatusBadge({ status }) {
  return (
    <span
      className={`inline-flex shrink-0 items-center gap-1 rounded-full px-2 py-1 text-[9px] font-medium ${status.className}`}
    >
      <span
        className={`h-1.5 w-1.5 rounded-full ${status.dotClass}`}
      />
      {status.label}
    </span>
  );
}

// =====================================
// LABEL INPUT
// =====================================

function InputLabel({ children }) {
  return (
    <p className="mb-1 truncate text-[9px] font-medium text-slate-400">
      {children}
    </p>
  );
}

// =====================================
// KOMPONEN INPUT ANGKA
// =====================================

function CompactInput({
  value,
  prefix,
  suffix,
  currency = false,
  onChange,
}) {
  const [displayValue, setDisplayValue] = useState(() =>
    currency
      ? formatInputRupiah(value)
      : formatInputAngka(value)
  );

  // Sinkronisasi jika nilai berubah dari luar komponen.
  useEffect(() => {
    setDisplayValue(
      currency
        ? formatInputRupiah(value)
        : formatInputAngka(value)
    );
  }, [value, currency]);

  const handleInputChange = (event) => {
    const rawValue = event.target.value.replace(/\D/g, "");

    const formattedValue = currency
      ? formatInputRupiah(rawValue)
      : rawValue;

    setDisplayValue(formattedValue);

    onChange?.(
      rawValue === "" ? "" : Number(rawValue)
    );
  };

  return (
    <div className="flex h-8 min-w-0 items-center rounded-md border border-slate-200 bg-white px-2 transition focus-within:border-sky-400 focus-within:ring-2 focus-within:ring-sky-100">
      {prefix && (
        <span className="mr-1 shrink-0 text-[10px] text-slate-400">
          {prefix}
        </span>
      )}

      <input
        type="text"
        inputMode="numeric"
        autoComplete="off"
        value={displayValue}
        onChange={handleInputChange}
        className="w-full min-w-0 bg-transparent text-[11px] font-medium text-slate-700 outline-none"
      />

      {suffix && (
        <span className="ml-1 shrink-0 whitespace-nowrap text-[9px] text-slate-400">
          {suffix}
        </span>
      )}
    </div>
  );
}
