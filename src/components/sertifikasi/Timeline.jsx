
import { useEffect, useMemo, useState } from "react";
import { CalendarDays, Save } from "lucide-react";
import { useNotifikasi } from "../notifikasi/NotifikasiProvider";

const formatAngka = (value) =>
  Number(value || 0).toLocaleString("id-ID");

const formatRupiah = (value) =>
  `Rp ${Number(value || 0).toLocaleString("id-ID")}`;

const tambahHari = (tanggal, jumlah) => {
  if (!tanggal) return null;

  const date = new Date(`${tanggal}T00:00:00`);
  date.setDate(date.getDate() + Number(jumlah || 0));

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
}) {
  const { tampilkanNotifikasi } = useNotifikasi();

  const [draftTahapan, setDraftTahapan] = useState(tahapan);
  const [draftTanggalMulai, setDraftTanggalMulai] = useState(tanggalMulai || "");

  useEffect(() => {
    setDraftTahapan(tahapan);
    setDraftTanggalMulai(tanggalMulai || "");
  }, [tahapan, tanggalMulai]);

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
          Number(item.anggaranRencana || 0) -
          Number(item.anggaranRealisasi || 0),
      };

      tanggalBerikutnya = tanggalAkhir;
      return hasil;
    });
  }, [draftTahapan, draftTanggalMulai]);

  const totalDurasi = draftTahapan.reduce(
    (total, item) => total + (Number(item.durasiHari) || 0),
    0,
  );

  const totalRencana = draftTahapan.reduce(
    (total, item) => total + (Number(item.anggaranRencana) || 0),
    0,
  );

  const totalRealisasi = draftTahapan.reduce(
    (total, item) => total + (Number(item.anggaranRealisasi) || 0),
    0,
  );

  const adaPerubahan =
    JSON.stringify(draftTahapan) !== JSON.stringify(tahapan) ||
    (draftTanggalMulai || "") !== (tanggalMulai || "");

  const handleChange = (id, field, value) => {
    setDraftTahapan((prev) =>
      prev.map((item) =>
        item.id === id ? { ...item, [field]: value } : item,
      ),
    );
  };

  const handleSimpan = () => {
    if (!adaPerubahan) return;

    draftTahapan.forEach((item) => {
      const lama = tahapan.find((data) => data.id === item.id);
      if (!lama) return;

      const perubahan = {};

      ["durasiHari", "anggaranRencana", "anggaranRealisasi"].forEach((field) => {
        if (Number(item[field] || 0) !== Number(lama[field] || 0)) {
          perubahan[field] = Number(item[field]) || 0;
        }
      });

      if (Object.keys(perubahan).length > 0) {
        onChange?.(item.id, perubahan);
      }
    });

    if ((draftTanggalMulai || null) !== (tanggalMulai || null)) {
      onChangeTanggalMulai?.(draftTanggalMulai || null);
    }

    tampilkanNotifikasi("simpan");
  };

  return (
    <div className="space-y-4">
      <section className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <div className="rounded-lg border border-slate-200 bg-white p-3">
          <div className="mb-2 flex items-center gap-2 text-slate-500">
            <CalendarDays size={15} />
            <span className="text-[10px]">Tanggal Mulai</span>
          </div>
          <input
            type="date"
            value={draftTanggalMulai}
            onChange={(event) => setDraftTanggalMulai(event.target.value)}
            className="w-full rounded-md border border-slate-200 px-2 py-2 text-xs outline-none focus:border-blue-400"
          />
        </div>

        <Summary label="Total Durasi" value={`${formatAngka(totalDurasi)} Hari`} />
        <Summary
          label="Estimasi Selesai"
          value={formatTanggal(dataTimeline[dataTimeline.length - 1]?.tanggalSelesai)}
        />
      </section>

      <section className="overflow-hidden rounded-xl border border-slate-200 bg-white">
        <div className="border-b border-slate-100 px-4 py-3">
          <h3 className="text-xs font-semibold text-slate-800">
            Timeline Tahapan Sertifikasi
          </h3>
          <p className="mt-1 text-[10px] text-slate-500">
            Tanggal akhir dihitung otomatis berdasarkan durasi tahapan.
          </p>
        </div>

        <div className="hidden overflow-x-auto lg:block">
          <table className="w-full min-w-[900px] text-left">
            <thead className="bg-slate-50 text-[9px] font-semibold uppercase text-slate-500">
              <tr>
                <th className="px-3 py-3">Tahapan</th>
                <th className="px-3 py-3">Mulai</th>
                <th className="px-3 py-3">Selesai</th>
                <th className="px-3 py-3">Durasi (Hari)</th>
                <th className="px-3 py-3">Anggaran Rencana</th>
                <th className="px-3 py-3">Realisasi</th>
                <th className="px-3 py-3">Selisih</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {dataTimeline.map((item, index) => (
                <tr key={item.id}>
                  <td className="px-3 py-3">
                    <p className="text-[10px] text-slate-400">
                      TAHAP {String(index + 1).padStart(2, "0")}
                    </p>
                    <p className="mt-1 max-w-[220px] text-[11px] font-semibold text-slate-700">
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
                      onChange={(value) => handleChange(item.id, "durasiHari", value)}
                    />
                  </td>
                  <td className="w-36 px-3 py-3">
                    <NumberInput
                      value={item.anggaranRencana}
                      onChange={(value) => handleChange(item.id, "anggaranRencana", value)}
                    />
                  </td>
                  <td className="w-36 px-3 py-3">
                    <NumberInput
                      value={item.anggaranRealisasi}
                      onChange={(value) => handleChange(item.id, "anggaranRealisasi", value)}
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
            <article key={item.id} className="space-y-3 p-3">
              <div>
                <p className="text-[9px] font-semibold text-slate-400">
                  TAHAP {String(index + 1).padStart(2, "0")}
                </p>
                <p className="mt-1 text-xs font-semibold text-slate-700">{item.nama}</p>
              </div>

              <div className="grid grid-cols-2 gap-2 text-[10px]">
                <p>Mulai: <strong>{formatTanggal(item.tanggalMulai)}</strong></p>
                <p>Selesai: <strong>{formatTanggal(item.tanggalSelesai)}</strong></p>
              </div>

              <div className="grid grid-cols-3 gap-2">
                <label className="text-[9px] text-slate-500">
                  Durasi
                  <NumberInput
                    value={item.durasiHari}
                    onChange={(value) => handleChange(item.id, "durasiHari", value)}
                  />
                </label>
                <label className="text-[9px] text-slate-500">
                  Rencana
                  <NumberInput
                    value={item.anggaranRencana}
                    onChange={(value) => handleChange(item.id, "anggaranRencana", value)}
                  />
                </label>
                <label className="text-[9px] text-slate-500">
                  Realisasi
                  <NumberInput
                    value={item.anggaranRealisasi}
                    onChange={(value) => handleChange(item.id, "anggaranRealisasi", value)}
                  />
                </label>
              </div>
              <p className="text-right text-[10px] font-semibold text-slate-600">
                Selisih: {formatRupiah(item.selisih)}
              </p>
            </article>
          ))}
        </div>

        <div className="border-t border-slate-100 bg-slate-50 px-4 py-2 text-right text-[10px] font-semibold text-slate-600">
          Total durasi: {formatAngka(totalDurasi)} hari
        </div>
      </section>

      <div className="flex justify-end">
        <button
          type="button"
          onClick={handleSimpan}
          disabled={!adaPerubahan}
          className="inline-flex items-center gap-2 rounded-lg bg-[#0875D1] px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-[#0665B8] disabled:cursor-not-allowed disabled:bg-slate-300"
        >
          <Save size={14} />
          Simpan Perubahan
        </button>
      </div>
    </div>
  );
}

function Summary({ label, value }) {
  return (
    <div className="rounded-lg border border-slate-200 bg-white p-3">
      <p className="text-[10px] text-slate-400">{label}</p>
      <p className="mt-2 text-sm font-semibold text-slate-800">{value}</p>
    </div>
  );
}

function NumberInput({ value, onChange }) {
  return (
    <input
      type="text"
      inputMode="numeric"
      value={Number(value || 0).toLocaleString("id-ID")}
      onChange={(event) => {
        const raw = event.target.value.replace(/\D/g, "");
        onChange(raw === "" ? 0 : Number(raw));
      }}
      className="mt-1 w-full min-w-0 rounded-md border border-slate-200 px-2 py-2 text-[10px] text-slate-700 outline-none focus:border-blue-400"
    />
  );
}
