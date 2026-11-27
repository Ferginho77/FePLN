
import { useState } from "react";
import { FileCheck2, Plus, Trash2 } from "lucide-react";
import { useNotifikasi } from "../notifikasi/NotifikasiProvider";

export default function Eviden({ tahapan = [], onChange }) {
  const { tampilkanNotifikasi } = useNotifikasi();
  const [tahapId, setTahapId] = useState(tahapan[0]?.id || "");
  const [nama, setNama] = useState("");
  const [nomor, setNomor] = useState("");
  const [tanggal, setTanggal] = useState("");

  const tahapAktif = tahapan.find(
    (item) => String(item.id) === String(tahapId),
  );

  const eviden = tahapAktif?.eviden || [];

  const handleTambah = (event) => {
    event.preventDefault();

    if (!tahapAktif || !nama.trim()) return;

    const baru = {
      id: `EVD-${Date.now()}`,
      nama: nama.trim(),
      nomor: nomor.trim(),
      tanggal: tanggal || null,
    };

    onChange?.(tahapAktif.id, [...eviden, baru]);
    tampilkanNotifikasi("tambah");

    setNama("");
    setNomor("");
    setTanggal("");
  };

  const handleHapus = (id) => {
    onChange?.(
      tahapAktif.id,
      eviden.filter((item) => item.id !== id),
    );
    tampilkanNotifikasi("hapus");
  };

  return (
    <div className="grid grid-cols-1 items-start gap-4 xl:grid-cols-[0.85fr_1.15fr]">
      <section className="rounded-xl border border-slate-200 bg-white p-4 sm:p-5">
        <h3 className="text-sm font-semibold text-slate-800">Tambah Eviden</h3>
        <p className="mt-1 text-xs text-slate-500">
          Catat dokumen pendukung untuk tahapan sertifikasi.
        </p>

        <form onSubmit={handleTambah} className="mt-4 space-y-3">
          <div>
            <label className="mb-1.5 block text-xs font-medium text-slate-700">
              Tahapan
            </label>
            <select
              value={tahapId}
              onChange={(event) => setTahapId(event.target.value)}
              className="w-full rounded-lg border border-slate-200 px-3 py-2.5 text-xs outline-none focus:border-blue-400"
            >
              {tahapan.map((item) => (
                <option key={item.id} value={item.id}>
                  {item.id}. {item.nama}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-medium text-slate-700">
              Nama Dokumen
            </label>
            <input
              value={nama}
              onChange={(event) => setNama(event.target.value)}
              required
              placeholder="Masukkan nama dokumen"
              className="w-full rounded-lg border border-slate-200 px-3 py-2.5 text-xs outline-none focus:border-blue-400"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-medium text-slate-700">
              Nomor Dokumen
            </label>
            <input
              value={nomor}
              onChange={(event) => setNomor(event.target.value)}
              placeholder="Nomor dokumen (opsional)"
              className="w-full rounded-lg border border-slate-200 px-3 py-2.5 text-xs outline-none focus:border-blue-400"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-medium text-slate-700">
              Tanggal Dokumen
            </label>
            <input
              type="date"
              value={tanggal}
              onChange={(event) => setTanggal(event.target.value)}
              className="w-full rounded-lg border border-slate-200 px-3 py-2.5 text-xs outline-none focus:border-blue-400"
            />
          </div>

          <button
            type="submit"
            className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-[#0875D1] px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-[#0665B8]"
          >
            <Plus size={15} />
            Tambah Eviden
          </button>
        </form>
      </section>

      <section className="overflow-hidden rounded-xl border border-slate-200 bg-white">
        <div className="border-b border-slate-100 px-4 py-4 sm:px-5">
          <h3 className="text-sm font-semibold text-slate-800">Daftar Eviden</h3>
          <p className="mt-1 text-xs text-slate-500">
            {tahapAktif?.nama || "Pilih tahapan"}
          </p>
        </div>

        {eviden.length === 0 ? (
          <div className="px-5 py-12 text-center">
            <FileCheck2 className="mx-auto mb-2 text-slate-300" size={28} />
            <p className="text-sm font-medium text-slate-700">Belum ada eviden</p>
            <p className="mt-1 text-xs text-slate-400">
              Eviden yang ditambahkan akan tampil di sini.
            </p>
          </div>
        ) : (
          <div className="divide-y divide-slate-100">
            {eviden.map((item) => (
              <div key={item.id} className="flex items-start gap-3 px-4 py-4 sm:px-5">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-blue-50 text-[#0875D1]">
                  <FileCheck2 size={17} />
                </span>

                <div className="min-w-0 flex-1">
                  <p className="text-xs font-semibold text-slate-800">{item.nama}</p>
                  <p className="mt-1 text-[10px] text-slate-500">
                    {item.nomor || "Nomor tidak dicantumkan"} · {item.tanggal || "Tanggal tidak dicantumkan"}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => handleHapus(item.id)}
                  aria-label="Hapus eviden"
                  className="rounded-md p-2 text-slate-400 transition hover:bg-red-50 hover:text-red-600"
                >
                  <Trash2 size={15} />
                </button>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
