
import { useEffect, useMemo, useState } from "react";
import {
  CalendarDays,
  ClipboardList,
  History,
  PlusCircle,
  User,
  AlertCircle,
  CheckCircle2,
  Clock3,
} from "lucide-react";

import { useNotifikasi } from "../notifikasi/NotifikasiProvider";

const tanggalHariIni = () => {
  const sekarang = new Date();
  const tahun = sekarang.getFullYear();
  const bulan = String(sekarang.getMonth() + 1).padStart(2, "0");
  const hari = String(sekarang.getDate()).padStart(2, "0");

  return `${tahun}-${bulan}-${hari}`;
};

const formatTanggal = (value) => {
  if (!value) return "-";

  const date = new Date(`${value}T00:00:00`);
  if (Number.isNaN(date.getTime())) return "-";

  return new Intl.DateTimeFormat("id-ID", {
    day: "2-digit",
    month: "long",
    year: "numeric",
  }).format(date);
};

const butuhEviden = (namaTahapan = "") => {
  const nama = namaTahapan.toLowerCase();

  return !(
    nama.includes("verifikasi") ||
    nama.includes("penyampaian")
  );
};

const validasiTahapan = (izin, targetIndex) => {
  const tahapSekarang = Number(izin.tahapAktif) || 0;

  if (targetIndex < tahapSekarang) {
    return {
      valid: false,
      pesan:
        "Tahapan tidak dapat dimundurkan melalui Update Mingguan.",
    };
  }

  if (targetIndex === tahapSekarang) {
    return { valid: true, pesan: "" };
  }

  for (let index = tahapSekarang; index < targetIndex; index += 1) {
    const tahap = izin.tahapan?.[index];

    if (
      tahap &&
      butuhEviden(tahap.nama) &&
      !(tahap.eviden || []).length
    ) {
      return {
        valid: false,
        pesan: `Eviden pada tahapan "${tahap.nama}" harus dilengkapi sebelum melanjutkan.`,
      };
    }
  }

  return { valid: true, pesan: "" };
};

export default function UpdateMingguan({
  izin,
  riwayat = [],
  onChangeRiwayat,
  onChangeIzin,
}) {
  const { tampilkanNotifikasi } = useNotifikasi();

  const [form, setForm] = useState({
    tanggal: tanggalHariIni(),
    tahapIndex: "0",
    catatan: "",
    author: "",
  });

  const [error, setError] = useState("");

  useEffect(() => {
    if (!izin) return;

    setForm({
      tanggal: tanggalHariIni(),
      tahapIndex: String(Number(izin.tahapAktif) || 0),
      catatan: "",
      author: izin.pic || "",
    });

    setError("");
  }, [izin?.id]);

  const riwayatIzin = useMemo(() => {
    if (!izin) return [];

    return riwayat
      .filter((item) => {
        if (item.izinItemId) {
          return item.izinItemId === izin.id;
        }

        return item.jenisIzin === izin.jenisIzin;
      })
      .sort((a, b) => {
        return (
          new Date(`${b.tanggal || ""}T00:00:00`) -
          new Date(`${a.tanggal || ""}T00:00:00`)
        );
      });
  }, [riwayat, izin]);

  const tahapDipilih = izin?.tahapan?.[Number(form.tahapIndex)];

  const tahapAktif = izin?.tahapan?.[
    Number(izin?.tahapAktif) || 0
  ];

  const handleSubmit = (event) => {
    event.preventDefault();
    setError("");

    if (!izin) {
      setError("Jenis izin tidak ditemukan.");
      return;
    }

    if (!form.tanggal) {
      setError("Tanggal update wajib diisi.");
      return;
    }

    if (form.tahapIndex === "") {
      setError("Tahapan pekerjaan wajib dipilih.");
      return;
    }

    if (!form.catatan.trim()) {
      setError("Catatan perkembangan wajib diisi.");
      return;
    }

    if (!form.author.trim()) {
      setError("Nama penanggung jawab wajib diisi.");
      return;
    }

    const targetIndex = Number(form.tahapIndex);

    const validasi = validasiTahapan(izin, targetIndex);

    if (!validasi.valid) {
      setError(validasi.pesan);
      return;
    }

    const tahapTujuan = izin.tahapan[targetIndex];

    const payload = {
      id: `UPDATE-IZIN-${Date.now()}`,
      izinItemId: izin.id,
      jenisIzin: izin.jenisIzin,
      tanggal: form.tanggal,
      tahapId: tahapTujuan.id,
      tahap: tahapTujuan.nama,
      catatan: form.catatan.trim(),
      author: form.author.trim(),
    };

    const nextIzin = {
      ...izin,
      tahapAktif: targetIndex,
      pic: form.author.trim(),
      updatedAt: tanggalHariIni(),
    };

    onChangeIzin?.(nextIzin);
    onChangeRiwayat?.([...riwayat, payload]);

    tampilkanNotifikasi("simpan");

    setForm({
      tanggal: tanggalHariIni(),
      tahapIndex: String(targetIndex),
      catatan: "",
      author: form.author.trim(),
    });
  };

  if (!izin) {
    return (
      <div className="rounded-xl border border-slate-200 bg-white p-8 text-center">
        <ClipboardList className="mx-auto mb-3 h-9 w-9 text-slate-300" />
        <p className="font-semibold text-slate-700">
          Pilih jenis izin terlebih dahulu
        </p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 items-start gap-4 xl:grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)]">
      {/* FORM UPDATE */}
      <section className="overflow-hidden rounded-xl border border-slate-200 bg-white">
        <div className="border-b border-slate-100 px-4 py-3.5">
          <div className="flex items-center gap-2">
            <PlusCircle size={17} className="text-[#0875D1]" />
            <h3 className="text-sm font-semibold text-slate-800">
              Update Mingguan
            </h3>
          </div>
          <p className="mt-1 text-xs text-slate-500">
            Catat perkembangan {izin.jenisIzin}.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 p-4">
          <Field label="Tanggal Update *">
            <input
              type="date"
              required
              value={form.tanggal}
              onChange={(event) =>
                setForm((prev) => ({
                  ...prev,
                  tanggal: event.target.value,
                }))
              }
              className="form-input"
            />
          </Field>

          <Field label="Tahapan Pekerjaan *">
            <select
              required
              value={form.tahapIndex}
              onChange={(event) =>
                setForm((prev) => ({
                  ...prev,
                  tahapIndex: event.target.value,
                }))
              }
              className="form-input"
            >
              {(izin.tahapan || []).map((tahap, index) => (
                <option key={tahap.id} value={index}>
                  {index + 1}. {tahap.nama}
                </option>
              ))}
            </select>
          </Field>

          <div className="rounded-lg border border-blue-100 bg-blue-50/70 p-3">
            <div className="flex items-center gap-2">
              <Clock3 size={14} className="text-[#0875D1]" />
              <p className="text-[10px] font-semibold uppercase tracking-wide text-[#0875D1]">
                Posisi Tahapan Saat Ini
              </p>
            </div>

            <p className="mt-1.5 text-xs font-semibold text-slate-800">
              {tahapAktif?.nama || "-"}
            </p>

            <p className="mt-1 text-[10px] text-slate-500">
              Tahapan tujuan: {tahapDipilih?.nama || "-"}
            </p>
          </div>

          <Field label="Catatan Perkembangan *">
            <textarea
              required
              rows={5}
              value={form.catatan}
              onChange={(event) =>
                setForm((prev) => ({
                  ...prev,
                  catatan: event.target.value,
                }))
              }
              className="form-input min-h-[120px] resize-y"
              placeholder="Tuliskan perkembangan, kendala, dan tindak lanjut proses perizinan..."
            />
          </Field>

          <Field label="PIC / Penanggung Jawab *">
            <div className="relative">
              <User
                size={15}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
              />
              <input
                required
                value={form.author}
                onChange={(event) =>
                  setForm((prev) => ({
                    ...prev,
                    author: event.target.value,
                  }))
                }
                className="form-input pl-9"
                placeholder="Nama PIC / Tim Legal"
              />
            </div>
          </Field>

          {error && (
            <div className="flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 px-3 py-2.5">
              <AlertCircle
                size={15}
                className="mt-0.5 shrink-0 text-red-600"
              />
              <p className="text-xs leading-relaxed text-red-700">
                {error}
              </p>
            </div>
          )}

          <div className="flex justify-end border-t border-slate-100 pt-4">
            <button
              type="submit"
              className="inline-flex items-center gap-2 rounded-lg bg-[#0875D1] px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-blue-700"
            >
              <CalendarDays size={15} />
              Simpan Update
            </button>
          </div>
        </form>
      </section>

      {/* RIWAYAT UPDATE */}
      <section className="overflow-hidden rounded-xl border border-slate-200 bg-white">
        <div className="flex items-center justify-between gap-3 border-b border-slate-100 px-4 py-3.5">
          <div>
            <div className="flex items-center gap-2">
              <History size={17} className="text-[#0875D1]" />
              <h3 className="text-sm font-semibold text-slate-800">
                Riwayat Update
              </h3>
            </div>
            <p className="mt-1 text-xs text-slate-500">
              Riwayat perkembangan {izin.jenisIzin}.
            </p>
          </div>

          <span className="shrink-0 rounded-md bg-slate-100 px-2.5 py-1 text-[10px] font-semibold text-slate-600">
            {riwayatIzin.length} Update
          </span>
        </div>

        {riwayatIzin.length ? (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[560px] border-collapse text-left">
              <thead>
                <tr className="border-b border-slate-100 bg-slate-50">
                  <th className="px-4 py-3 text-[10px] font-semibold uppercase tracking-wide text-slate-500">
                    Tanggal
                  </th>
                  <th className="px-4 py-3 text-[10px] font-semibold uppercase tracking-wide text-slate-500">
                    Tahapan
                  </th>
                  <th className="px-4 py-3 text-[10px] font-semibold uppercase tracking-wide text-slate-500">
                    Catatan
                  </th>
                  <th className="px-4 py-3 text-[10px] font-semibold uppercase tracking-wide text-slate-500">
                    PIC
                  </th>
                </tr>
              </thead>

              <tbody>
                {riwayatIzin.map((item) => (
                  <tr
                    key={item.id}
                    className="border-b border-slate-100 last:border-0 transition hover:bg-slate-50/70"
                  >
                    <td className="whitespace-nowrap px-4 py-3 align-top text-xs text-slate-500">
                      {formatTanggal(item.tanggal)}
                    </td>

                    <td className="min-w-[150px] px-4 py-3 align-top">
                      <span className="text-xs font-semibold text-slate-700">
                        {item.tahap || "-"}
                      </span>
                    </td>

                    <td className="min-w-[220px] px-4 py-3 align-top">
                      <p className="whitespace-pre-wrap text-xs leading-relaxed text-slate-600">
                        {item.catatan || "-"}
                      </p>
                    </td>

                    <td className="whitespace-nowrap px-4 py-3 align-top text-xs text-slate-500">
                      {item.author || "-"}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="px-5 py-12 text-center">
            <History className="mx-auto mb-3 h-8 w-8 text-slate-300" />
            <p className="text-sm font-semibold text-slate-700">
              Belum ada riwayat update
            </p>
            <p className="mt-1 text-xs text-slate-500">
              Riwayat {izin.jenisIzin} akan muncul setelah update pertama disimpan.
            </p>
          </div>
        )}
      </section>
    </div>
  );
}

function Field({ label, children }) {
  return (
    <div>
      <label className="mb-1.5 block text-xs font-semibold text-slate-600">
        {label}
      </label>
      {children}
    </div>
  );
}
