
import { useEffect, useState } from "react";
import {
  FileCheck2,
  CheckCircle2,
  Users,
  Save,
  Info,
  ShieldCheck,
} from "lucide-react";

import {
  JENIS_IZIN,
  buatTahapanIzin,
} from "../../data-dumy/datadumyperizinan";

import { useNotifikasi } from "../notifikasi/NotifikasiProvider";

const buatIdIzin = (jenisIzin) => {
  const slug = jenisIzin
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

  return `izin-${slug}-${Date.now()}-${Math.random()
    .toString(36)
    .slice(2, 7)}`;
};

const buatIzinBaru = (jenisIzin, pic) => ({
  id: buatIdIzin(jenisIzin),
  jenisIzin,
  status: "Aktif",
  tahapAktif: 0,
  tanggalMulai: "",
  targetTanggalSelesai: "",
  pic,
  anggaranRencana: 0,
  anggaranRealisasi: 0,
  tahapan: buatTahapanIzin(jenisIzin),
  riwayatUpdate: [],
  createdAt: "",
  updatedAt: "",
});

export default function EditPerizinan({
  daftarIzin = [],
  onChange,
}) {
  const { tampilkanNotifikasi } = useNotifikasi();

  const [jenisTerpilih, setJenisTerpilih] = useState([]);
  const [pic, setPic] = useState("");

  useEffect(() => {
    const aktif = daftarIzin.filter(
      (izin) => izin.status === "Aktif"
    );

    setJenisTerpilih(
      aktif.map((izin) => izin.jenisIzin)
    );

    // Ambil PIC yang sudah tersimpan sebagai nilai awal bersama.
    const picTersimpan =
      aktif.find((izin) => izin.pic?.trim())?.pic ||
      daftarIzin.find((izin) => izin.pic?.trim())?.pic ||
      "";

    setPic(picTersimpan);
  }, [daftarIzin]);

  const handleToggleJenis = (jenisIzin) => {
    setJenisTerpilih((prev) =>
      prev.includes(jenisIzin)
        ? prev.filter((item) => item !== jenisIzin)
        : [...prev, jenisIzin]
    );
  };

  const handleSimpan = () => {
    const tanggalUpdate = new Date()
      .toISOString()
      .slice(0, 10);

    const daftarBerikutnya = [...daftarIzin];

    JENIS_IZIN.forEach((jenis) => {
      const namaIzin = jenis.nama;
      const dipilih = jenisTerpilih.includes(namaIzin);

      const indexLama = daftarBerikutnya.findIndex(
        (izin) => izin.jenisIzin === namaIzin
      );

      if (indexLama !== -1) {
        const izinLama = daftarBerikutnya[indexLama];

        daftarBerikutnya[indexLama] = {
          ...izinLama,
          status: dipilih
            ? "Aktif"
            : "Tidak Diperlukan",

          // Semua izin aktif memakai satu PIC bersama.
          // Izin yang dinonaktifkan tetap menyimpan PIC lamanya.
          pic: dipilih ? pic.trim() : izinLama.pic || "",
          updatedAt: tanggalUpdate,
        };

        return;
      }

      if (dipilih) {
        daftarBerikutnya.push(
          buatIzinBaru(namaIzin, pic.trim())
        );
      }
    });

    onChange?.(daftarBerikutnya);
    tampilkanNotifikasi("simpan");
  };

  const jumlahAktif = jenisTerpilih.length;

  const jumlahSelesai = daftarIzin.filter((izin) => {
    if (
      izin.status !== "Aktif" ||
      !jenisTerpilih.includes(izin.jenisIzin)
    ) {
      return false;
    }

    const totalTahapan = izin.tahapan?.length || 0;

    return (
      totalTahapan > 0 &&
      Number(izin.tahapAktif || 0) >= totalTahapan - 1
    );
  }).length;

  return (
    <div className="space-y-5">
      {/* RINGKASAN */}
      <section className="overflow-hidden rounded-xl border border-slate-200 bg-white">
        <div className="flex flex-col gap-4 border-b border-slate-100 p-5 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-sky-50 text-[#0088B8]">
              <FileCheck2 size={21} />
            </div>

            <div>
              <h3 className="font-semibold text-slate-800">
                Pengaturan Jenis Izin
              </h3>
              <p className="mt-1 text-xs text-slate-500">
                Tentukan izin yang diperlukan dalam proyek.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3 sm:min-w-[230px]">
            <div className="rounded-lg bg-sky-50 px-4 py-3">
              <p className="text-xs text-sky-700">
                Jenis Izin Aktif
              </p>
              <p className="mt-1 text-2xl font-bold text-sky-800">
                {jumlahAktif}
              </p>
            </div>

            <div className="rounded-lg bg-emerald-50 px-4 py-3">
              <p className="text-xs text-emerald-700">
                Izin Selesai
              </p>
              <p className="mt-1 text-2xl font-bold text-emerald-800">
                {jumlahSelesai}
              </p>
            </div>
          </div>
        </div>

        <div className="flex items-start gap-3 bg-sky-50/70 px-5 py-3.5">
          <Info size={17} className="mt-0.5 shrink-0 text-sky-600" />
          <p className="text-xs leading-relaxed text-sky-800">
            Pilih jenis izin yang diperlukan. Target dokumen
            mengikuti jumlah izin aktif. Tanggal dan durasi
            pekerjaan diatur melalui menu Timeline.
          </p>
        </div>
      </section>

      {/* CHECKLIST */}
      <section className="overflow-hidden rounded-xl border border-slate-200 bg-white">
        <div className="border-b border-slate-100 px-5 py-4">
          <h3 className="font-semibold text-slate-800">
            Daftar Jenis Izin
          </h3>
          <p className="mt-1 text-xs text-slate-500">
            Centang jenis izin yang dibutuhkan oleh proyek.
          </p>
        </div>

        <div className="divide-y divide-slate-100">
          {JENIS_IZIN.map((jenis) => {
            const aktif = jenisTerpilih.includes(jenis.nama);

            const izinLama = daftarIzin.find(
              (izin) => izin.jenisIzin === jenis.nama
            );

            const punyaData =
              izinLama &&
              (
                Number(izinLama.tahapAktif || 0) > 0 ||
                (izinLama.tahapan || []).some(
                  (tahap) => (tahap.eviden || []).length > 0
                ) ||
                (izinLama.riwayatUpdate || []).length > 0
              );

            return (
              <label
                key={jenis.id}
                className={`flex cursor-pointer items-start gap-3 px-5 py-4 transition ${
                  aktif ? "bg-sky-50/40" : "bg-white"
                }`}
              >
                <input
                  type="checkbox"
                  checked={aktif}
                  onChange={() => handleToggleJenis(jenis.nama)}
                  className="mt-1 h-4 w-4 shrink-0 cursor-pointer rounded border-slate-300 accent-[#0088B8]"
                />

                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-sm font-semibold text-slate-800">
                      {jenis.nama}
                    </span>

                    {aktif && (
                      <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-[10px] font-semibold text-emerald-700">
                        Aktif
                      </span>
                    )}

                    {!aktif && punyaData && (
                      <span className="rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-semibold text-amber-700">
                        Data tersimpan
                      </span>
                    )}
                  </div>

                  <p className="mt-1 text-xs text-slate-500">
                    {jenis.deskripsi}
                  </p>

                  <p className="mt-1.5 text-[11px] text-slate-400">
                    {jenis.jumlahTahapan} tahapan proses
                  </p>
                </div>

                {aktif && (
                  <CheckCircle2
                    size={19}
                    className="shrink-0 text-emerald-600"
                  />
                )}
              </label>
            );
          })}
        </div>
      </section>

      {/* SATU FORM PIC UNTUK SEMUA IZIN */}
      <section className="rounded-xl border border-slate-200 bg-white p-5">
        <div className="flex items-center gap-2">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-sky-50 text-sky-700">
            <Users size={18} />
          </div>

          <div>
            <h3 className="text-sm font-semibold text-slate-800">
              PIC / Tim Legal
            </h3>
            <p className="mt-0.5 text-xs text-slate-500">
              Satu penanggung jawab untuk seluruh jenis izin aktif.
            </p>
          </div>
        </div>

        <div className="mt-4">
          <label
            htmlFor="pic-perizinan"
            className="mb-1.5 block text-xs font-semibold text-slate-600"
          >
            Nama PIC / Tim Legal
          </label>

          <input
            id="pic-perizinan"
            type="text"
            value={pic}
            onChange={(event) => setPic(event.target.value)}
            placeholder="Contoh: Tim Legal 1"
            className="w-full max-w-xl rounded-lg border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-700 outline-none transition placeholder:text-slate-400 focus:border-sky-400 focus:ring-2 focus:ring-sky-100"
          />

          <p className="mt-2 text-[11px] text-slate-400">
            PIC ini akan diterapkan ke {jumlahAktif} jenis izin aktif
            setelah perubahan disimpan.
          </p>
        </div>
      </section>

      {/* INFORMASI TIMELINE */}
      <section className="flex items-start gap-3 rounded-xl border border-slate-200 bg-slate-50 px-4 py-4">
        <ShieldCheck
          size={19}
          className="mt-0.5 shrink-0 text-slate-500"
        />

        <div>
          <p className="text-sm font-semibold text-slate-700">
            Pengaturan Timeline
          </p>
          <p className="mt-1 text-xs leading-relaxed text-slate-500">
            Tanggal mulai, durasi tahapan, anggaran rencana,
            dan realisasi dikelola pada menu Timeline.
          </p>
        </div>
      </section>

      {/* SIMPAN */}
      <div className="flex flex-col-reverse gap-3 border-t border-slate-200 pt-4 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-xs text-slate-500">
          {jumlahAktif} dari {JENIS_IZIN.length} jenis izin dipilih.
        </p>

        <button
          type="button"
          onClick={handleSimpan}
          className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#0088B8] px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-[#006F98]"
        >
          <Save size={16} />
          Simpan Perubahan
        </button>
      </div>
    </div>
  );
}
