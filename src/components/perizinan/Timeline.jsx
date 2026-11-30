
import { useEffect, useMemo, useState } from "react";
import {
  CalendarDays,
  Clock3,
  CalendarCheck,
  Wallet,
  Save,
  AlertCircle,
} from "lucide-react";

import { useNotifikasi } from "../notifikasi/NotifikasiProvider";

const parseTanggal = (value) => {
  if (!value) return null;

  const [year, month, day] = value.split("-").map(Number);

  if (!year || !month || !day) return null;

  return new Date(year, month - 1, day);
};

const tambahHari = (date, jumlah) => {
  if (!date) return null;

  const hasil = new Date(date);
  hasil.setDate(hasil.getDate() + jumlah);

  return hasil;
};

const formatTanggal = (date) => {
  if (!date) return "-";

  return new Intl.DateTimeFormat("id-ID", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(date);
};

const formatAngka = (value) =>
  new Intl.NumberFormat("id-ID").format(Number(value) || 0);

const formatRupiah = (value) =>
  new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(Number(value) || 0);

const formatInputAngka = (value) => {
  const angka = String(value ?? "").replace(/\D/g, "");

  if (!angka) return "";

  return new Intl.NumberFormat("id-ID").format(Number(angka));
};

const getStatusTahapan = (index, tahapAktif, totalTahapan) => {
  if (index < tahapAktif) {
    return {
      label: "Selesai",
      className: "bg-emerald-50 text-emerald-700",
      dotClass: "bg-emerald-500",
    };
  }

  if (index === tahapAktif) {
    if (tahapAktif >= totalTahapan - 1) {
      return {
        label: "Selesai",
        className: "bg-emerald-50 text-emerald-700",
        dotClass: "bg-emerald-500",
      };
    }

    return {
      label: "Sedang berjalan",
      className: "bg-sky-50 text-sky-700",
      dotClass: "bg-sky-500",
    };
  }

  return {
    label: "Belum dimulai",
    className: "bg-slate-100 text-slate-500",
    dotClass: "bg-slate-300",
  };
};

export default function Timeline({
  izin,
  onChangeIzin,
}) {
  const { tampilkanNotifikasi } = useNotifikasi();

  const [draftTanggalMulai, setDraftTanggalMulai] = useState("");
  const [draftTahapan, setDraftTahapan] = useState([]);

  useEffect(() => {
    setDraftTanggalMulai(izin?.tanggalMulai || "");

    setDraftTahapan(
      (izin?.tahapan || []).map((item) => ({
        ...item,
        durasiHari: item.durasiHari ?? 0,
        anggaranRencana: item.anggaranRencana ?? 0,
        anggaranRealisasi: item.anggaranRealisasi ?? 0,
      }))
    );
  }, [izin?.id]);

  useEffect(() => {
    if (!izin) return;

    setDraftTanggalMulai(izin.tanggalMulai || "");

    setDraftTahapan(
      (izin.tahapan || []).map((item) => ({
        ...item,
        durasiHari: item.durasiHari ?? 0,
        anggaranRencana: item.anggaranRencana ?? 0,
        anggaranRealisasi: item.anggaranRealisasi ?? 0,
      }))
    );
  }, [izin?.updatedAt]);

  const timelineData = useMemo(() => {
    let tanggalBerikutnya = parseTanggal(draftTanggalMulai);

    return draftTahapan.map((item) => {
      const durasi = Math.max(
        0,
        Number(item.durasiHari) || 0
      );

      const tanggalAwal = tanggalBerikutnya
        ? new Date(tanggalBerikutnya)
        : null;

      const tanggalAkhir =
        tanggalAwal && durasi > 0
          ? tambahHari(tanggalAwal, durasi - 1)
          : null;

      if (tanggalAkhir && durasi > 0) {
        tanggalBerikutnya = tambahHari(tanggalAkhir, 1);
      }

      const rencana =
        Number(item.anggaranRencana) || 0;

      const realisasi =
        Number(item.anggaranRealisasi) || 0;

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

    const tahapanTerakhir =
      [...timelineData]
        .reverse()
        .find((item) => item.tanggalAkhir);

    return {
      totalDurasi,
      totalRencana,
      totalRealisasi,
      selisih: totalRencana - totalRealisasi,
      estimasiSelesai: tahapanTerakhir?.tanggalAkhir || null,
    };
  }, [timelineData]);

  const adaPerubahan =
    draftTanggalMulai !== (izin?.tanggalMulai || "") ||
    JSON.stringify(draftTahapan) !==
      JSON.stringify(
        (izin?.tahapan || []).map((item) => ({
          ...item,
          durasiHari: item.durasiHari ?? 0,
          anggaranRencana: item.anggaranRencana ?? 0,
          anggaranRealisasi: item.anggaranRealisasi ?? 0,
        }))
      );

  const handleChangeTahapan = (id, field, value) => {
    const angka =
      value === "" ? "" : Math.max(0, Number(value) || 0);

    setDraftTahapan((prev) =>
      prev.map((item) =>
        item.id === id
          ? { ...item, [field]: angka }
          : item
      )
    );
  };

  const handleSimpan = () => {
    if (!izin || !adaPerubahan) return;

    const tahapanTersimpan = timelineData.map((item) => ({
      ...item,
      durasiHari: Number(item.durasiHari) || 0,
      anggaranRencana: Number(item.anggaranRencana) || 0,
      anggaranRealisasi: Number(item.anggaranRealisasi) || 0,
      tanggalMulai: item.tanggalAwal
        ? [
            item.tanggalAwal.getFullYear(),
            String(item.tanggalAwal.getMonth() + 1).padStart(2, "0"),
            String(item.tanggalAwal.getDate()).padStart(2, "0"),
          ].join("-")
        : "",
      tanggalSelesai: item.tanggalAkhir
        ? [
            item.tanggalAkhir.getFullYear(),
            String(item.tanggalAkhir.getMonth() + 1).padStart(2, "0"),
            String(item.tanggalAkhir.getDate()).padStart(2, "0"),
          ].join("-")
        : "",
    }));

    const totalRencana = tahapanTersimpan.reduce(
      (total, item) => total + item.anggaranRencana,
      0
    );

    const totalRealisasi = tahapanTersimpan.reduce(
      (total, item) => total + item.anggaranRealisasi,
      0
    );

    onChangeIzin?.({
      ...izin,
      tanggalMulai: draftTanggalMulai,
      targetTanggalSelesai: ringkasan.estimasiSelesai
        ? [
            ringkasan.estimasiSelesai.getFullYear(),
            String(ringkasan.estimasiSelesai.getMonth() + 1).padStart(2, "0"),
            String(ringkasan.estimasiSelesai.getDate()).padStart(2, "0"),
          ].join("-")
        : "",
      tahapan: tahapanTersimpan,
      anggaranRencana: totalRencana,
      anggaranRealisasi: totalRealisasi,
      updatedAt: new Date().toISOString().slice(0, 10),
    });

    tampilkanNotifikasi("simpan");
  };

  if (!izin) {
    return (
      <div className="rounded-xl border border-slate-200 bg-white p-8 text-center">
        <CalendarDays className="mx-auto mb-3 h-9 w-9 text-slate-300" />
        <p className="font-semibold text-slate-700">
          Pilih jenis izin terlebih dahulu
        </p>
        <p className="mt-1 text-sm text-slate-500">
          Timeline akan ditampilkan berdasarkan jenis izin yang dipilih.
        </p>
      </div>
    );
  }

  if (!draftTahapan.length) {
    return (
      <div className="rounded-xl border border-slate-200 bg-white p-8 text-center">
        <CalendarDays className="mx-auto mb-3 h-9 w-9 text-slate-300" />
        <p className="font-semibold text-slate-700">
          Tahapan belum tersedia
        </p>
      </div>
    );
  }

  const tahapAktif = Math.max(
    0,
    Math.min(
      Number(izin.tahapAktif) || 0,
      draftTahapan.length - 1
    )
  );

  return (
    <div className="space-y-3">
      {/* RINGKASAN */}
      <section className="grid grid-cols-1 gap-2 sm:grid-cols-3">
        <SummaryItem
          icon={<CalendarDays size={15} />}
          label="Tanggal Mulai"
          value={
            formatTanggal(parseTanggal(draftTanggalMulai))
          }
        />

        <SummaryItem
          icon={<Clock3 size={15} />}
          label="Total Durasi"
          value={`${formatAngka(ringkasan.totalDurasi)} Hari`}
        />

        <SummaryItem
          icon={<CalendarCheck size={15} />}
          label="Estimasi Selesai"
          value={formatTanggal(ringkasan.estimasiSelesai)}
        />
      </section>

      {/* TANGGAL MULAI */}
      <section className="flex flex-col gap-3 rounded-lg border border-slate-200 bg-white px-3 py-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-start gap-2">
          <CalendarDays
            size={16}
            className="mt-0.5 shrink-0 text-sky-700"
          />

          <div>
            <label
              htmlFor="tanggal-mulai-perizinan"
              className="block text-xs font-semibold text-slate-800"
            >
              Tanggal Mulai Pekerjaan
            </label>
            <p className="mt-0.5 text-[10px] leading-relaxed text-slate-500">
              Tanggal mulai ditentukan oleh PIC. Jadwal setiap
              tahapan dihitung berdasarkan durasi.
            </p>
          </div>
        </div>

        <input
          id="tanggal-mulai-perizinan"
          type="date"
          value={draftTanggalMulai}
          onChange={(event) =>
            setDraftTanggalMulai(event.target.value)
          }
          className="w-full rounded-md border border-slate-200 bg-white px-3 py-2 text-xs text-slate-700 outline-none transition focus:border-sky-500 focus:ring-2 focus:ring-sky-100 sm:w-auto"
        />
      </section>

      {!draftTanggalMulai && (
        <div className="flex items-start gap-2 rounded-md border border-amber-200 bg-amber-50 px-3 py-2.5">
          <AlertCircle
            size={15}
            className="mt-0.5 shrink-0 text-amber-600"
          />
          <p className="text-[11px] leading-relaxed text-amber-800">
            Tanggal mulai belum ditentukan. Isi tanggal mulai
            agar jadwal tahapan dapat dihitung.
          </p>
        </div>
      )}

      {/* RINGKASAN ANGGARAN */}
      <section className="grid grid-cols-3 gap-2 rounded-lg border border-slate-200 bg-white px-3 py-3">
        <BudgetItem
          label="Anggaran Rencana"
          value={ringkasan.totalRencana}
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
                : "text-slate-700"
          }
        />
      </section>

      {/* TIMELINE TABLE */}
      <section className="overflow-hidden rounded-lg border border-slate-200 bg-white">
        <div className="flex items-center justify-between gap-2 border-b border-slate-100 px-3 py-2.5">
          <div className="flex min-w-0 items-center gap-2">
            <CalendarDays size={16} className="shrink-0 text-sky-700" />
            <div className="min-w-0">
              <h3 className="truncate text-xs font-semibold text-slate-800">
                Timeline {izin.jenisIzin}
              </h3>
              <p className="text-[10px] text-slate-400">
                Jadwal dan anggaran per tahapan
              </p>
            </div>
          </div>

          <span className="shrink-0 rounded-md bg-slate-100 px-2 py-1 text-[10px] font-medium text-slate-500">
            {draftTahapan.length} Tahapan
          </span>
        </div>

        {/* DESKTOP */}
        <div className="hidden xl:block overflow-x-auto">
          <table className="w-full border-collapse text-left">
            <thead>
              <tr className="border-b border-slate-100 bg-slate-50">
                <TableHead className="w-10 text-center">No</TableHead>
                <TableHead>Tahapan</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Tanggal Mulai</TableHead>
                <TableHead>Tanggal Selesai</TableHead>
                <TableHead>Durasi</TableHead>
                <TableHead>Anggaran Rencana</TableHead>
                <TableHead>Anggaran Realisasi</TableHead>
                <TableHead className="text-right">Selisih</TableHead>
              </tr>
            </thead>

            <tbody>
              {timelineData.map((item, index) => {
                const status = getStatusTahapan(
                  index,
                  tahapAktif,
                  timelineData.length
                );

                return (
                  <tr
                    key={item.id}
                    className="border-b border-slate-100 last:border-0 hover:bg-slate-50/60"
                  >
                    <td className="px-3 py-2.5 text-center text-[11px] font-semibold text-slate-400">
                      {String(index + 1).padStart(2, "0")}
                    </td>

                    <td className="min-w-[220px] px-2 py-2.5">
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

                    <td className="w-24 px-2 py-2">
                      <CompactInput
                        value={item.durasiHari}
                        suffix="Hari"
                        onChange={(value) =>
                          handleChangeTahapan(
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
                        currency
                        onChange={(value) =>
                          handleChangeTahapan(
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
                        currency
                        onChange={(value) =>
                          handleChangeTahapan(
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
          </table>
        </div>

        {/* TABLET DAN MOBILE */}
        <div className="divide-y divide-slate-100 xl:hidden">
          {timelineData.map((item, index) => {
            const status = getStatusTahapan(
              index,
              tahapAktif,
              timelineData.length
            );

            return (
              <article
                key={item.id}
                className="space-y-3 px-3 py-3"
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

                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <InputLabel>Tanggal Mulai</InputLabel>
                    <p className="text-[11px] font-medium text-slate-600">
                      {formatTanggal(item.tanggalAwal)}
                    </p>
                  </div>

                  <div>
                    <InputLabel>Tanggal Selesai</InputLabel>
                    <p className="text-[11px] font-medium text-slate-600">
                      {formatTanggal(item.tanggalAkhir)}
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-2">
                  <div className="min-w-0">
                    <InputLabel>Durasi</InputLabel>
                    <CompactInput
                      value={item.durasiHari}
                      suffix="Hari"
                      onChange={(value) =>
                        handleChangeTahapan(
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
                      currency
                      onChange={(value) =>
                        handleChangeTahapan(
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
                      currency
                      onChange={(value) =>
                        handleChangeTahapan(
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

                  <span className="text-[11px] font-semibold text-slate-700">
                    {formatRupiah(item.selisih)}
                  </span>
                </div>
              </article>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 bg-slate-50 px-3 py-2">
          <p className="text-[10px] text-slate-400">
            Tanggal tahapan dihitung berdasarkan durasi.
          </p>
          <p className="text-[10px] font-semibold text-slate-600">
            Total {formatAngka(ringkasan.totalDurasi)} hari
          </p>
        </div>
      </section>

      {/* SIMPAN */}
      <div className="flex justify-end">
        <button
          type="button"
          onClick={handleSimpan}
          disabled={!adaPerubahan}
          className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#0875D1] px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:bg-slate-300"
        >
          <Save size={14} />
          Simpan Perubahan Timeline
        </button>
      </div>
    </div>
  );
}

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

function BudgetItem({ label, value, color = "text-slate-800" }) {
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

function TableHead({ children, className = "" }) {
  return (
    <th
      className={`whitespace-nowrap px-2 py-2.5 text-[9px] font-semibold uppercase tracking-wide text-slate-500 ${className}`}
    >
      {children}
    </th>
  );
}

function StatusBadge({ status }) {
  return (
    <span
      className={`inline-flex shrink-0 items-center gap-1 rounded-full px-2 py-1 text-[9px] font-medium ${status.className}`}
    >
      <span className={`h-1.5 w-1.5 rounded-full ${status.dotClass}`} />
      {status.label}
    </span>
  );
}

function InputLabel({ children }) {
  return (
    <p className="mb-1 truncate text-[9px] font-medium text-slate-400">
      {children}
    </p>
  );
}

function CompactInput({
  value,
  suffix,
  currency = false,
  onChange,
}) {
  const [displayValue, setDisplayValue] = useState(
    () => formatInputAngka(value)
  );

  useEffect(() => {
    setDisplayValue(formatInputAngka(value));
  }, [value]);

  const handleChange = (event) => {
    const raw = event.target.value.replace(/\D/g, "");
    setDisplayValue(formatInputAngka(raw));
    onChange?.(raw === "" ? "" : Number(raw));
  };

  return (
    <div className="flex h-8 min-w-0 items-center rounded-md border border-slate-200 bg-white px-2 transition focus-within:border-sky-400 focus-within:ring-2 focus-within:ring-sky-100">
      {currency && (
        <span className="mr-1 shrink-0 text-[10px] text-slate-400">
          Rp
        </span>
      )}

      <input
        type="text"
        inputMode="numeric"
        autoComplete="off"
        value={displayValue}
        onChange={handleChange}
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
