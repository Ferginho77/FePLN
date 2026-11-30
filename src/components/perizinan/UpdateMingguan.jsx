
import { useEffect, useMemo, useState } from "react";
import {
  CalendarDays,
  ClipboardList,
  TrendingUp,
  History,
  PlusCircle,
  FileCheck2,
  User,
  AlertCircle,
  CheckCircle2,
} from "lucide-react";

import { useNotifikasi } from "../notifikasi/NotifikasiProvider";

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

const formatAngka = (value) =>
  new Intl.NumberFormat("id-ID").format(Number(value) || 0);

const tanggalHariIni = () =>
  new Date().toISOString().slice(0, 10);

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
      pesan: "Tahapan tidak dapat dimundurkan melalui Update Mingguan.",
    };
  }

  if (targetIndex === tahapSekarang) {
    return { valid: true, pesan: "" };
  }

  for (
    let index = tahapSekarang;
    index < targetIndex;
    index += 1
  ) {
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
  daftarIzin = [],
  riwayat = [],
  onChangeRiwayat,
  onChangeIzin,
}) {
  const { tampilkanNotifikasi } = useNotifikasi();

  const daftarIzinAktif = useMemo(
    () =>
      daftarIzin.filter(
        (izin) => izin.status === "Aktif"
      ),
    [daftarIzin]
  );

  const [selectedIzinId, setSelectedIzinId] = useState(
    daftarIzinAktif[0]?.id || ""
  );

  const [form, setForm] = useState({
    tanggal: tanggalHariIni(),
    tahapIndex: "",
    catatan: "",
    author: "",
  });

  const [error, setError] = useState("");

  const selectedIzin = daftarIzinAktif.find(
    (izin) => izin.id === selectedIzinId
  );

  useEffect(() => {
    if (!daftarIzinAktif.length) {
      setSelectedIzinId("");
      return;
    }

    const masihAda = daftarIzinAktif.some(
      (izin) => izin.id === selectedIzinId
    );

    if (!masihAda) {
      setSelectedIzinId(daftarIzinAktif[0].id);
    }
  }, [daftarIzinAktif, selectedIzinId]);

  useEffect(() => {
    if (!selectedIzin) {
      setForm({
        tanggal: tanggalHariIni(),
        tahapIndex: "",
        catatan: "",
        author: "",
      });
      return;
    }

    setForm({
      tanggal: tanggalHariIni(),
      tahapIndex: String(
        Number(selectedIzin.tahapAktif) || 0
      ),
      catatan: "",
      author: selectedIzin.pic || "",
    });

    setError("");
  }, [selectedIzin?.id]);

  const riwayatIzin = useMemo(() => {
    if (!selectedIzin) return [];

    return riwayat
      .filter((item) => {
        if (item.izinItemId) {
          return item.izinItemId === selectedIzin.id;
        }

        return item.jenisIzin === selectedIzin.jenisIzin;
      })
      .sort(
        (a, b) =>
          new Date(`${b.tanggal || ""}T00:00:00`) -
          new Date(`${a.tanggal || ""}T00:00:00`)
      );
  }, [riwayat, selectedIzin]);

  const totalIzinSelesai = daftarIzinAktif.filter(
    (izin) =>
      Number(izin.tahapAktif || 0) >=
      (izin.tahapan?.length || 1) - 1
  ).length;

  const tahapDipilih =
    selectedIzin?.tahapan?.[Number(form.tahapIndex)];

  const handlePilihIzin = (id) => {
    setSelectedIzinId(id);
    setError("");
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    setError("");

    if (!selectedIzin) {
      setError("Pilih jenis izin terlebih dahulu.");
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

    const validasi = validasiTahapan(
      selectedIzin,
      targetIndex
    );

    if (!validasi.valid) {
      setError(validasi.pesan);
      return;
    }

    const tahapTujuan =
      selectedIzin.tahapan[targetIndex];

    const payload = {
      id: `UPDATE-IZIN-${Date.now()}`,
      izinItemId: selectedIzin.id,
      jenisIzin: selectedIzin.jenisIzin,
      tanggal: form.tanggal,
      tahapId: tahapTujuan.id,
      tahap: tahapTujuan.nama,
      catatan: form.catatan.trim(),
      author: form.author.trim(),
    };

    const nextIzin = {
      ...selectedIzin,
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

  if (!daftarIzinAktif.length) {
    return (
      <div className="rounded-xl border border-slate-200 bg-white p-8 text-center">
        <FileCheck2 className="mx-auto mb-3 h-9 w-9 text-slate-300" />

        <p className="font-semibold text-slate-700">
          Belum ada jenis izin aktif
        </p>

        <p className="mt-1 text-sm text-slate-500">
          Aktifkan jenis izin melalui menu Edit untuk mulai
          melakukan update mingguan.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* RINGKASAN */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <SummaryCard
          icon={<FileCheck2 size={18} />}
          label="Jenis Izin Aktif"
          value={daftarIzinAktif.length}
        />

        <SummaryCard
          icon={<CheckCircle2 size={18} />}
          label="Izin Selesai"
          value={totalIzinSelesai}
        />

        <SummaryCard
          icon={<History size={18} />}
          label="Total Update"
          value={riwayat.length}
        />
      </div>

      {/* PILIH IZIN */}
      <section className="rounded-xl border border-slate-200 bg-white p-4">
        <label
          htmlFor="pilih-izin-update"
          className="mb-1.5 block text-xs font-semibold text-slate-700"
        >
          Jenis Izin
        </label>

        <select
          id="pilih-izin-update"
          value={selectedIzinId}
          onChange={(event) =>
            handlePilihIzin(event.target.value)
          }
          className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-700 outline-none transition focus:border-sky-400 focus:ring-2 focus:ring-sky-100 sm:max-w-md"
        >
          {daftarIzinAktif.map((izin) => (
            <option key={izin.id} value={izin.id}>
              {izin.jenisIzin}
            </option>
          ))}
        </select>

        {selectedIzin && (
          <div className="mt-3 flex flex-wrap items-center gap-2 text-xs text-slate-500">
            <span className="rounded-md bg-sky-50 px-2.5 py-1 font-semibold text-sky-700">
              {selectedIzin.jenisIzin}
            </span>

            <span>
              {selectedIzin.tahapan?.length || 0} tahapan
            </span>

            <span>•</span>

            <span>
              PIC: {selectedIzin.pic || "Belum ditentukan"}
            </span>
          </div>
        )}
      </section>

      {/* FORM DAN RIWAYAT */}
      {selectedIzin && (
        <div className="grid grid-cols-1 items-start gap-4 xl:grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)]">
          {/* FORM */}
          <section className="overflow-hidden rounded-xl border border-slate-200 bg-white">
            <div className="border-b border-slate-100 p-4">
              <div className="flex items-center gap-2">
                <PlusCircle
                  size={17}
                  className="text-[#0875D1]"
                />

                <h3 className="text-sm font-semibold text-slate-800">
                  Update Mingguan
                </h3>
              </div>

              <p className="mt-1 text-xs text-slate-500">
                Catat perkembangan {selectedIzin.jenisIzin}.
              </p>
            </div>

            <form
              onSubmit={handleSubmit}
              className="space-y-4 p-4"
            >
              <Field label="Tanggal Update *">
                <input
                  type="date"
                  required
                  value={form.tanggal}
                  onChange={(event) =>
                    setForm({
                      ...form,
                      tanggal: event.target.value,
                    })
                  }
                  className="form-input"
                />
              </Field>

              <Field label="Tahapan Pekerjaan *">
                <select
                  required
                  value={form.tahapIndex}
                  onChange={(event) =>
                    setForm({
                      ...form,
                      tahapIndex: event.target.value,
                    })
                  }
                  className="form-input"
                >
                  {selectedIzin.tahapan.map((tahap, index) => (
                    <option key={tahap.id} value={index}>
                      {index + 1}. {tahap.nama}
                    </option>
                  ))}
                </select>
              </Field>

              <div className="rounded-lg border border-sky-100 bg-sky-50 p-3">
                <p className="text-[10px] font-medium uppercase tracking-wide text-sky-600">
                  Posisi tahapan saat ini
                </p>

                <p className="mt-1 text-sm font-bold text-sky-800">
                  {selectedIzin.tahapan?.[
                    Number(selectedIzin.tahapAktif) || 0
                  ]?.nama || "-"}
                </p>

                <p className="mt-1 text-[10px] text-sky-600">
                  Tahapan dipilih: {tahapDipilih?.nama || "-"}
                </p>
              </div>

              <Field label="Catatan Perkembangan *">
                <textarea
                  required
                  rows={5}
                  value={form.catatan}
                  onChange={(event) =>
                    setForm({
                      ...form,
                      catatan: event.target.value,
                    })
                  }
                  className="form-input"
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
                      setForm({
                        ...form,
                        author: event.target.value,
                      })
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
                  Simpan Update Mingguan
                </button>
              </div>
            </form>
          </section>

          {/* RIWAYAT */}
          <section className="overflow-hidden rounded-xl border border-slate-200 bg-white">
            <div className="flex items-center justify-between gap-2 border-b border-slate-100 p-4">
              <div>
                <div className="flex items-center gap-2">
                  <History
                    size={17}
                    className="text-[#0875D1]"
                  />

                  <h3 className="text-sm font-semibold text-slate-800">
                    Riwayat Update
                  </h3>
                </div>

                <p className="mt-1 text-xs text-slate-500">
                  Catatan perkembangan {selectedIzin.jenisIzin}.
                </p>
              </div>

              <span className="rounded-md bg-slate-100 px-2.5 py-1 text-[10px] font-semibold text-slate-600">
                {riwayatIzin.length} Update
              </span>
            </div>

            <div className="p-4">
              {riwayatIzin.length ? (
                <div className="space-y-3">
                  {riwayatIzin.map((item, index) => (
                    <article
                      key={item.id || index}
                      className="relative rounded-lg border border-slate-200 bg-white p-4 transition hover:border-sky-200"
                    >
                      <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
                        <div className="flex min-w-0 items-start gap-2.5">
                          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-sky-50 text-sky-700">
                            <ClipboardList size={16} />
                          </div>

                          <div className="min-w-0">
                            <p className="text-xs font-semibold text-slate-800">
                              {item.tahap || "Update Perizinan"}
                            </p>

                            <p className="mt-1 text-[10px] text-slate-400">
                              {formatTanggal(item.tanggal)}
                            </p>
                          </div>
                        </div>

                        <span className="w-fit shrink-0 rounded-full bg-sky-50 px-2.5 py-1 text-[10px] font-medium text-sky-700">
                          {selectedIzin.jenisIzin}
                        </span>
                      </div>

                      <div className="mt-3 rounded-md bg-slate-50 px-3 py-2.5">
                        <p className="whitespace-pre-wrap break-words text-xs leading-relaxed text-slate-600">
                          {item.catatan || "-"}
                        </p>
                      </div>

                      <div className="mt-3 flex items-center gap-2 border-t border-slate-100 pt-2.5">
                        <User
                          size={13}
                          className="text-slate-400"
                        />
                        <span className="text-[10px] text-slate-500">
                          Diisi oleh:
                        </span>
                        <span className="text-[10px] font-semibold text-slate-700">
                          {item.author || "-"}
                        </span>
                      </div>
                    </article>
                  ))}
                </div>
              ) : (
                <div className="rounded-lg border border-dashed border-slate-200 bg-slate-50 px-5 py-10 text-center">
                  <History className="mx-auto mb-3 h-8 w-8 text-slate-300" />

                  <p className="text-sm font-semibold text-slate-700">
                    Belum ada riwayat update
                  </p>

                  <p className="mt-1 text-xs text-slate-500">
                    Riwayat untuk {selectedIzin.jenisIzin} akan
                    muncul setelah update pertama disimpan.
                  </p>
                </div>
              )}
            </div>
          </section>
        </div>
      )}
    </div>
  );
}

function SummaryCard({ icon, label, value }) {
  return (
    <div className="flex items-center gap-3 rounded-xl border border-slate-200 bg-white px-4 py-3">
      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-sky-50 text-sky-700">
        {icon}
      </div>

      <div>
        <p className="text-[10px] text-slate-400">
          {label}
        </p>
        <p className="mt-0.5 text-lg font-bold text-slate-800">
          {formatAngka(value)}
        </p>
      </div>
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
