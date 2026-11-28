
import { useEffect, useMemo, useState } from "react";
import {
  CalendarDays,
  Save,
  Wallet,
  TrendingUp,
  Calculator,
  Clock3,
} from "lucide-react";
import { useNotifikasi } from "../notifikasi/NotifikasiProvider";

const angka = (value) => Number(value || 0);

const formatAngka = (value) =>
  angka(value).toLocaleString("id-ID");

const formatRupiah = (value) =>
  `Rp ${formatAngka(value)}`;

const tambahHari = (tanggal, jumlah) => {
  if (!tanggal) return null;

  const date = new Date(`${tanggal}T00:00:00`);
  date.setDate(date.getDate() + angka(jumlah));

  return [
    date.getFullYear(),
    String(date.getMonth() + 1).padStart(2, "0"),
    String(date.getDate()).padStart(2, "0"),
  ].join("-");
};

const formatTanggal = (value) => {
  if (!value) return "-";

  return new Date(`${value}T00:00:00`).toLocaleDateString("id-ID", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

export default function Timeline({
  tahapan = [],
  tanggalMulai = null,
  onChange,
  onChangeTanggalMulai,
  onDirtyChange,
}) {
  const { tampilkanNotifikasi } = useNotifikasi();

  const [draftTahapan, setDraftTahapan] = useState(tahapan);
  const [draftTanggalMulai, setDraftTanggalMulai] = useState(
    tanggalMulai || "",
  );

  useEffect(() => {
    setDraftTahapan(tahapan);
    setDraftTanggalMulai(tanggalMulai || "");
  }, [tahapan, tanggalMulai]);

  const adaPerubahan =
    JSON.stringify(draftTahapan) !== JSON.stringify(tahapan) ||
    (draftTanggalMulai || "") !== (tanggalMulai || "");

  useEffect(() => {
    onDirtyChange?.(adaPerubahan);
  }, [adaPerubahan, onDirtyChange]);

  const dataTimeline = useMemo(() => {
    let tanggalBerikutnya = draftTanggalMulai || null;

    return draftTahapan.map((item) => {
      const tanggalAkhir = tanggalBerikutnya
        ? tambahHari(tanggalBerikutnya, item.durasiHari)
        : null;

      const hasil = {
        ...item,
        tanggalMulai: tanggalBerikutnya,
        tanggalSelesai: tanggalAkhir,
        selisih:
          angka(item.anggaranRencana) -
          angka(item.anggaranRealisasi),
      };

      tanggalBerikutnya = tanggalAkhir;
      return hasil;
    });
  }, [draftTahapan, draftTanggalMulai]);

  const totalDurasi = draftTahapan.reduce(
    (total, item) => total + angka(item.durasiHari),
    0,
  );

  const totalRencana = draftTahapan.reduce(
    (total, item) => total + angka(item.anggaranRencana),
    0,
  );

  const totalRealisasi = draftTahapan.reduce(
    (total, item) => total + angka(item.anggaranRealisasi),
    0,
  );

  const totalSelisih = totalRencana - totalRealisasi;

  const estimasiSelesai =
    dataTimeline[dataTimeline.length - 1]?.tanggalSelesai;

  const handleChange = (id, field, value) => {
    setDraftTahapan((prev) =>
      prev.map((item) =>
        String(item.id) === String(id)
          ? { ...item, [field]: value }
          : item,
      ),
    );
  };

  const handleSimpan = () => {
    if (!adaPerubahan) return;

    draftTahapan.forEach((item) => {
      const lama = tahapan.find(
        (data) => String(data.id) === String(item.id),
      );

      if (!lama) return;

      const perubahan = {};

      ["durasiHari", "anggaranRencana", "anggaranRealisasi"].forEach(
        (field) => {
          if (angka(item[field]) !== angka(lama[field])) {
            perubahan[field] = angka(item[field]);
          }
        },
      );

      if (Object.keys(perubahan).length > 0) {
        onChange?.(item.id, perubahan);
      }
    });

    if ((draftTanggalMulai || null) !== (tanggalMulai || null)) {
      onChangeTanggalMulai?.(draftTanggalMulai || null);
    }

    onDirtyChange?.(false);
    tampilkanNotifikasi("simpan");
  };

  return (
    <div className="space-y-5">
      <section className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <div className="flex items-center gap-2 text-slate-400">
            <CalendarDays size={16} />
            <span className="text-[10px] font-medium">Tanggal Mulai</span>
          </div>
          <input
            type="date"
            value={draftTanggalMulai}
            onChange={(event) =>
              setDraftTanggalMulai(event.target.value)
            }
            className="mt-3 w-full rounded-lg border border-slate-200 px-3 py-2.5 text-xs text-slate-700 outline-none focus:border-blue-400 focus:ring-2 focus:ring-blue-50"
          />
        </div>

        <Summary
          icon={Clock3}
          label="Total Durasi"
          value={`${formatAngka(totalDurasi)} Hari`}
          note="Akumulasi durasi seluruh tahapan"
        />

        <Summary
          icon={CalendarDays}
          label="Estimasi Selesai"
          value={formatTanggal(estimasiSelesai)}
          note="Dihitung otomatis dari durasi"
        />

        <Summary
          icon={Calculator}
          label="Total Tahapan"
          value={`${draftTahapan.length} Tahapan`}
          note="Tahapan proses Sertifikasi"
        />
      </section>

      <section className="grid grid-cols-1 gap-3 md:grid-cols-3">
        <SummaryAnggaran
          icon={Wallet}
          label="Total Anggaran Rencana"
          value={formatRupiah(totalRencana)}
        />
        <SummaryAnggaran
          icon={TrendingUp}
          label="Total Realisasi"
          value={formatRupiah(totalRealisasi)}
        />
        <SummaryAnggaran
          icon={Calculator}
          label="Total Selisih"
          value={formatRupiah(totalSelisih)}
          negative={totalSelisih < 0}
        />
      </section>

      <section className="overflow-hidden rounded-xl border border-slate-200 bg-white">
        <div className="border-b border-slate-100 px-4 py-4 sm:px-5">
          <h3 className="text-sm font-semibold text-slate-800">
            Timeline Tahapan Sertifikasi
          </h3>
          <p className="mt-1 text-xs text-slate-500">
            Atur durasi dan anggaran setiap tahapan. Tanggal selesai dihitung otomatis.
          </p>
        </div>

        <div className="hidden overflow-x-auto lg:block">
          <table className="w-full min-w-[1000px] text-left">
            <thead className="bg-slate-50 text-[10px] font-semibold uppercase tracking-wide text-slate-500">
              <tr>
                <th className="px-4 py-3">Tahapan</th>
                <th className="px-3 py-3">Mulai</th>
                <th className="px-3 py-3">Selesai</th>
                <th className="px-3 py-3">Durasi</th>
                <th className="px-3 py-3">Anggaran Rencana</th>
                <th className="px-3 py-3">Realisasi</th>
                <th className="px-3 py-3">Selisih</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-slate-100">
              {dataTimeline.map((item, index) => (
                <tr key={item.id} className="hover:bg-slate-50/60">
                  <td className="px-4 py-3">
                    <p className="text-[9px] font-semibold tracking-wide text-slate-400">
                      TAHAP {String(index + 1).padStart(2, "0")}
                    </p>
                    <p className="mt-1 max-w-[220px] text-xs font-semibold text-slate-700">
                      {item.nama}
                    </p>
                  </td>

                  <td className="whitespace-nowrap px-3 py-3 text-[10px] text-slate-600">
                    {formatTanggal(item.tanggalMulai)}
                  </td>

                  <td className="whitespace-nowrap px-3 py-3 text-[10px] text-slate-600">
                    {formatTanggal(item.tanggalSelesai)}
                  </td>

                  <td className="w-24 px-3 py-3">
                    <NumberInput
                      value={item.durasiHari}
                      suffix="Hari"
                      onChange={(value) =>
                        handleChange(item.id, "durasiHari", value)
                      }
                    />
                  </td>

                  <td className="w-40 px-3 py-3">
                    <NumberInput
                      value={item.anggaranRencana}
                      prefix="Rp"
                      onChange={(value) =>
                        handleChange(item.id, "anggaranRencana", value)
                      }
                    />
                  </td>

                  <td className="w-40 px-3 py-3">
                    <NumberInput
                      value={item.anggaranRealisasi}
                      prefix="Rp"
                      onChange={(value) =>
                        handleChange(item.id, "anggaranRealisasi", value)
                      }
                    />
                  </td>

                  <td className="whitespace-nowrap px-3 py-3 text-[10px] font-semibold text-slate-700">
                    {formatRupiah(item.selisih)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="divide-y divide-slate-100 lg:hidden">
          {dataTimeline.map((item, index) => (
            <article key={item.id} className="space-y-3 p-4">
              <div>
                <p className="text-[9px] font-semibold text-slate-400">
                  TAHAP {String(index + 1).padStart(2, "0")}
                </p>
                <p className="mt-1 text-xs font-semibold text-slate-800">
                  {item.nama}
                </p>
              </div>

              <div className="grid grid-cols-2 gap-2 rounded-lg bg-slate-50 p-3 text-[10px] text-slate-500">
                <p>
                  Mulai
                  <strong className="mt-1 block text-slate-700">
                    {formatTanggal(item.tanggalMulai)}
                  </strong>
                </p>
                <p>
                  Selesai
                  <strong className="mt-1 block text-slate-700">
                    {formatTanggal(item.tanggalSelesai)}
                  </strong>
                </p>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                <label className="text-[10px] font-medium text-slate-500">
                  Durasi
                  <NumberInput
                    value={item.durasiHari}
                    suffix="Hari"
                    onChange={(value) =>
                      handleChange(item.id, "durasiHari", value)
                    }
                  />
                </label>

                <label className="text-[10px] font-medium text-slate-500">
                  Anggaran Rencana
                  <NumberInput
                    value={item.anggaranRencana}
                    prefix="Rp"
                    onChange={(value) =>
                      handleChange(item.id, "anggaranRencana", value)
                    }
                  />
                </label>

                <label className="text-[10px] font-medium text-slate-500">
                  Realisasi
                  <NumberInput
                    value={item.anggaranRealisasi}
                    prefix="Rp"
                    onChange={(value) =>
                      handleChange(item.id, "anggaranRealisasi", value)
                    }
                  />
                </label>
              </div>

              <div className="flex items-center justify-between border-t border-slate-100 pt-3 text-[10px]">
                <span className="text-slate-500">Selisih anggaran</span>
                <strong className="text-slate-700">
                  {formatRupiah(item.selisih)}
                </strong>
              </div>
            </article>
          ))}
        </div>

        <div className="flex flex-wrap justify-between gap-2 border-t border-slate-100 bg-slate-50 px-4 py-3 text-[10px] font-semibold text-slate-600">
          <span>Total durasi: {formatAngka(totalDurasi)} hari</span>
          <span>{draftTahapan.length} tahapan Sertifikasi</span>
        </div>
      </section>

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-[11px] text-slate-400">
          {adaPerubahan
            ? "Ada perubahan yang belum disimpan."
            : "Seluruh perubahan telah tersimpan."}
        </p>

        <button
          type="button"
          onClick={handleSimpan}
          disabled={!adaPerubahan}
          className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#0875D1] px-5 py-2.5 text-xs font-semibold text-white transition hover:bg-[#0665B8] disabled:cursor-not-allowed disabled:bg-slate-300"
        >
          <Save size={14} />
          Simpan Perubahan
        </button>
      </div>
    </div>
  );
}

function Summary({ icon: Icon, label, value, note }) {
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-4">
      <div className="flex items-center gap-2 text-slate-400">
        <Icon size={15} />
        <span className="text-[10px] font-medium">{label}</span>
      </div>
      <p className="mt-3 text-sm font-bold text-slate-800">{value}</p>
      <p className="mt-1 text-[10px] text-slate-400">{note}</p>
    </div>
  );
}

function SummaryAnggaran({ icon: Icon, label, value, negative = false }) {
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-4">
      <div className="flex items-center gap-2 text-slate-400">
        <Icon size={15} />
        <span className="text-[10px] font-medium">{label}</span>
      </div>
      <p
        className={`mt-3 break-words text-sm font-bold ${
          negative ? "text-red-600" : "text-slate-800"
        }`}
      >
        {value}
      </p>
    </div>
  );
}

function NumberInput({ value, onChange, prefix, suffix }) {
  const [display, setDisplay] = useState(
    angka(value) ? formatAngka(value) : "",
  );

  useEffect(() => {
    setDisplay(angka(value) ? formatAngka(value) : "");
  }, [value]);

  const handleChange = (event) => {
    const raw = event.target.value.replace(/\D/g, "");
    setDisplay(raw ? Number(raw).toLocaleString("id-ID") : "");
    onChange?.(raw === "" ? 0 : Number(raw));
  };

  const handleBlur = () => {
    setDisplay(angka(value) ? formatAngka(value) : "");
  };

  return (
    <div className="mt-1 flex h-9 min-w-0 items-center rounded-md border border-slate-200 bg-white px-2 transition focus-within:border-blue-400 focus-within:ring-2 focus-within:ring-blue-50">
      {prefix && (
        <span className="mr-1 shrink-0 text-[9px] text-slate-400">
          {prefix}
        </span>
      )}

      <input
        type="text"
        inputMode="numeric"
        autoComplete="off"
        value={display}
        onChange={handleChange}
        onBlur={handleBlur}
        className="w-full min-w-0 bg-transparent text-[10px] font-medium text-slate-700 outline-none"
      />

      {suffix && (
        <span className="ml-1 shrink-0 text-[9px] text-slate-400">
          {suffix}
        </span>
      )}
    </div>
  );
}
