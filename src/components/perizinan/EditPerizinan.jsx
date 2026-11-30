
import { useEffect, useState } from "react";
import {
  FileCheck2,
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

    setJenisTerpilih(aktif.map((izin) => izin.jenisIzin));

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
    const tanggalUpdate = new Date().toISOString().slice(0, 10);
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
          status: dipilih ? "Aktif" : "Tidak Diperlukan",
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

  return (
    <div className="space-y-4">
      {/* PILIHAN JENIS IZIN */}
      <section className="rounded-xl border border-slate-200 bg-white p-4 sm:p-5">
        <div className="flex items-start gap-3">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-blue-50 text-[#0875D1]">
            <FileCheck2 size={18} />
          </div>

          <div>
            <h3 className="text-sm font-semibold text-slate-800">
              Jenis Izin yang Diperlukan
            </h3>
            <p className="mt-1 text-xs leading-relaxed text-slate-500">
              Pilih satu atau beberapa jenis izin yang diperlukan dalam proyek.
            </p>
          </div>
        </div>

        <div className="mt-4 flex flex-wrap gap-2">
          {JENIS_IZIN.map((jenis) => {
            const aktif = jenisTerpilih.includes(jenis.nama);

            return (
              <label
                key={jenis.id}
                className={`inline-flex cursor-pointer items-center gap-2 rounded-lg border px-3 py-2.5 transition-all duration-200 ${
                  aktif
                    ? "border-[#0875D1] bg-blue-50 text-blue-800"
                    : "border-slate-200 bg-white text-slate-600 hover:border-blue-300 hover:bg-slate-50"
                }`}
              >
                <input
                  type="checkbox"
                  checked={aktif}
                  onChange={() => handleToggleJenis(jenis.nama)}
                  className="h-3.5 w-3.5 cursor-pointer rounded border-slate-300 accent-[#0875D1]"
                />

                <span className="text-xs font-semibold">
                  {jenis.nama}
                </span>
              </label>
            );
          })}
        </div>

        <div className="mt-4 flex items-start gap-2 rounded-lg bg-slate-50 px-3 py-2.5">
          <Info
            size={14}
            className="mt-0.5 shrink-0 text-slate-400"
          />
          <p className="text-[10px] leading-relaxed text-slate-500">
            Menonaktifkan jenis izin tidak menghapus eviden maupun riwayat
            yang sudah tersimpan. Jenis izin dapat diaktifkan kembali.
          </p>
        </div>
      </section>

      {/* SATU INPUT PIC */}
      <section className="rounded-xl border border-slate-200 bg-white p-4 sm:p-5">
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-blue-50 text-blue-700">
            <Users size={18} />
          </div>

          <div>
            <h3 className="text-sm font-semibold text-slate-800">
              PIC / Tim Legal
            </h3>
            <p className="mt-0.5 text-xs text-slate-500">
              Penanggung jawab untuk jenis izin yang dipilih.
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
            className="w-full rounded-lg border border-slate-200 bg-white px-3.5 py-2.5 text-xs text-slate-700 outline-none transition placeholder:text-slate-400 focus:border-blue-400 focus:ring-2 focus:ring-blue-100 sm:max-w-xl"
          />
        </div>
      </section>

      {/* INFORMASI TIMELINE */}
      <section className="flex items-start gap-3 rounded-xl border border-slate-200 bg-slate-50 px-4 py-3.5">
        <ShieldCheck
          size={17}
          className="mt-0.5 shrink-0 text-slate-500"
        />

        <div>
          <p className="text-xs font-semibold text-slate-700">
            Pengaturan Jadwal
          </p>
          <p className="mt-1 text-[11px] leading-relaxed text-slate-500">
            Tanggal mulai, durasi tahapan, anggaran rencana, dan realisasi
            diatur melalui menu Timeline.
          </p>
        </div>
      </section>

      {/* SIMPAN */}
      <div className="flex flex-col-reverse gap-3 border-t border-slate-200 pt-4 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-xs text-slate-500">
          {jenisTerpilih.length} dari {JENIS_IZIN.length} jenis izin dipilih.
        </p>

        <button
          type="button"
          onClick={handleSimpan}
          className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#0875D1] px-5 py-2.5 text-xs font-semibold text-white shadow-sm transition hover:bg-blue-700"
        >
          <Save size={15} />
          Simpan Perubahan
        </button>
      </div>
    </div>
  );
}
