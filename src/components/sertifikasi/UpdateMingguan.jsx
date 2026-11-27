
import { useMemo, useState } from "react";
import { ClipboardList, Clock3 } from "lucide-react";
import { useNotifikasi } from "../notifikasi/NotifikasiProvider";

const tanggalHariIni = () => {
  const date = new Date();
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

export default function UpdateMingguan({
  tahapan = [],
  riwayat = [],
  onChangeRiwayat,
}) {
  const { tampilkanNotifikasi } = useNotifikasi();
  const [tahapId, setTahapId] = useState(
    tahapan.find((item) => item.status === "in-progress")?.id || 1,
  );
  const [catatan, setCatatan] = useState("");
  const [author, setAuthor] = useState("");
  const [error, setError] = useState("");

  const riwayatTerurut = useMemo(
    () =>
      [...riwayat].sort(
        (a, b) =>
          (Number(b.createdAt) || 0) - (Number(a.createdAt) || 0),
      ),
    [riwayat],
  );

  const handleSubmit = (event) => {
    event.preventDefault();
    setError("");

    if (!catatan.trim()) {
      setError("Catatan perkembangan wajib diisi.");
      return;
    }

    const tahap = tahapan.find(
      (item) => String(item.id) === String(tahapId),
    );

    if (!tahap) {
      setError("Tahapan tidak ditemukan.");
      return;
    }

    const updateBaru = {
      id: `LOG-SERT-${Date.now()}`,
      tanggal: tanggalHariIni(),
      createdAt: Date.now(),
      tahapId: tahap.id,
      tahap: tahap.nama,
      catatan: catatan.trim(),
      author: author.trim() || "Tanpa nama",
    };

    onChangeRiwayat?.([updateBaru, ...riwayat], tahap.id);
    tampilkanNotifikasi("simpan");

    setCatatan("");
  };

  return (
    <div className="grid grid-cols-1 items-start gap-5 xl:grid-cols-[0.85fr_1.15fr]">
      <section className="rounded-xl border border-slate-200 bg-white p-4 sm:p-5">
        <h3 className="text-sm font-semibold text-slate-800">Input Update</h3>
        <p className="mt-1 text-xs text-slate-500">
          Catat perkembangan tahapan sertifikasi.
        </p>

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          <div>
            <label className="mb-1.5 block text-xs font-medium text-slate-700">
              Tahapan Pekerjaan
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
              Catatan Perkembangan
            </label>
            <textarea
              rows={5}
              value={catatan}
              onChange={(event) => setCatatan(event.target.value)}
              placeholder="Tuliskan perkembangan pekerjaan minggu ini..."
              className="w-full resize-y rounded-lg border border-slate-200 px-3 py-2.5 text-xs outline-none focus:border-blue-400"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-medium text-slate-700">
              Diperbarui Oleh
            </label>
            <input
              value={author}
              onChange={(event) => setAuthor(event.target.value)}
              placeholder="Nama petugas / tim"
              className="w-full rounded-lg border border-slate-200 px-3 py-2.5 text-xs outline-none focus:border-blue-400"
            />
          </div>

          {error && (
            <p className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-600">
              {error}
            </p>
          )}

          <button
            type="submit"
            className="w-full rounded-lg bg-[#0875D1] px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-[#0665B8]"
          >
            Simpan Update Mingguan
          </button>
        </form>
      </section>

      <section className="overflow-hidden rounded-xl border border-slate-200 bg-white">
        <div className="flex items-center justify-between border-b border-slate-100 px-4 py-4 sm:px-5">
          <div>
            <h3 className="text-sm font-semibold text-slate-800">Riwayat Update</h3>
            <p className="mt-1 text-xs text-slate-500">Catatan yang telah disimpan.</p>
          </div>
          <span className="rounded-full bg-slate-100 px-3 py-1 text-[10px] font-semibold text-slate-600">
            {riwayatTerurut.length} Update
          </span>
        </div>

        {riwayatTerurut.length === 0 ? (
          <div className="px-5 py-12 text-center">
            <ClipboardList className="mx-auto mb-2 text-slate-300" size={28} />
            <p className="text-sm font-medium text-slate-700">Belum ada riwayat update</p>
            <p className="mt-1 text-xs text-slate-400">
              Update yang disimpan akan muncul di sini.
            </p>
          </div>
        ) : (
          <div className="divide-y divide-slate-100">
            {riwayatTerurut.map((item) => (
              <article key={item.id} className="p-4 sm:px-5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 text-[10px] font-medium text-slate-500">
                    <Clock3 size={12} />
                    {formatTanggal(item.tanggal)}
                  </span>
                  <span className="rounded-md bg-blue-50 px-2 py-1 text-[10px] font-semibold text-[#0875D1]">
                    Tahap {item.tahapId}
                  </span>
                </div>
                <p className="mt-2 text-xs font-semibold text-slate-800">{item.tahap}</p>
                <p className="mt-1 whitespace-pre-wrap text-xs leading-relaxed text-slate-600">
                  {item.catatan}
                </p>
                <p className="mt-2 text-[10px] text-slate-400">
                  Diperbarui oleh {item.author || "Tanpa nama"}
                </p>
              </article>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
