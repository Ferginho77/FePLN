
import { useMemo, useState } from "react";
import { useNotifikasi } from "../notifikasi/NotifikasiProvider";

const formatPersil = (angka) =>
  `${Number(angka || 0).toLocaleString("id-ID", {
    maximumFractionDigits: 0,
  })} Persil`;

const formatTanggal = (tanggal) => {
  if (!tanggal) return "-";

  return new Date(`${tanggal}T00:00:00`).toLocaleDateString("id-ID", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

const getTanggalHariIni = () => {
  const sekarang = new Date();
  const tahun = sekarang.getFullYear();
  const bulan = String(sekarang.getMonth() + 1).padStart(2, "0");
  const tanggal = String(sekarang.getDate()).padStart(2, "0");

  return `${tahun}-${bulan}-${tanggal}`;
};

export default function UpdateMingguan({
  persil = [],
  tahapan = [],
  riwayat = [],
  onChangeRiwayat,
}) {
  const { tampilkanNotifikasi } = useNotifikasi();

  const [tahapId, setTahapId] = useState(
    tahapan.find((item) => item.status === "in-progress")?.id ||
      tahapan[0]?.id ||
      "",
  );

  const [catatan, setCatatan] = useState("");
  const [author, setAuthor] = useState("");
  const [pesanError, setPesanError] = useState("");

  // Capaian Sertifikasi otomatis mengikuti jumlah persil berstatus Selesai.
  const capaianPersil = useMemo(() => {
    return persil.filter(
      (item) => item.SertiStatus === "Selesai",
    ).length;
  }, [persil]);

  // Riwayat ditampilkan dari update paling baru.
  const riwayatTerurut = useMemo(() => {
    return [...riwayat].sort((a, b) => {
      const waktuA =
        Number(a.createdAt) ||
        new Date(`${a.tanggal || "1970-01-01"}T00:00:00`).getTime();

      const waktuB =
        Number(b.createdAt) ||
        new Date(`${b.tanggal || "1970-01-01"}T00:00:00`).getTime();

      return waktuB - waktuA;
    });
  }, [riwayat]);

  // Memeriksa eviden pada tahapan yang akan diselesaikan.
  const validasiEvidenTahapan = (tahapTerpilih) => {
    const indexTahapTerpilih = tahapan.findIndex(
      (item) => String(item.id) === String(tahapTerpilih.id),
    );

    const indexTahapAktif = tahapan.findIndex(
      (item) => item.status === "in-progress",
    );

    // Jika tahapan aktif tidak ditemukan, jangan memaksakan validasi.
    if (indexTahapAktif === -1 || indexTahapTerpilih === -1) {
      return {
        valid: true,
        tahapanKosong: [],
      };
    }

    // Tahapan sama atau mundur tidak memerlukan validasi eviden.
    if (indexTahapTerpilih <= indexTahapAktif) {
      return {
        valid: true,
        tahapanKosong: [],
      };
    }

    // Hanya memeriksa tahapan yang akan berubah menjadi completed.
    // Tahapan yang sudah completed sebelumnya tidak diperiksa ulang.
    const tahapanYangAkanDiselesaikan = tahapan.slice(
      indexTahapAktif,
      indexTahapTerpilih,
    );

    const tahapanKosong = tahapanYangAkanDiselesaikan.filter(
      (item) =>
        item.status !== "completed" &&
        (!Array.isArray(item.eviden) || item.eviden.length === 0),
    );

    return {
      valid: tahapanKosong.length === 0,
      tahapanKosong,
    };
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    setPesanError("");

    if (!tahapId) {
      setPesanError("Silakan pilih tahapan pekerjaan terlebih dahulu.");
      return;
    }

    const tahapTerpilih = tahapan.find(
      (item) => String(item.id) === String(tahapId),
    );

    if (!tahapTerpilih) {
      setPesanError("Tahapan yang dipilih tidak ditemukan.");
      return;
    }

    // VALIDASI EVIDEN SEBELUM MEMAJUKAN TAHAPAN.
    const hasilValidasi = validasiEvidenTahapan(tahapTerpilih);

    if (!hasilValidasi.valid) {
      const daftarTahapan = hasilValidasi.tahapanKosong
        .map((item) => item.nama)
        .join(", ");

      setPesanError(
        `Update belum dapat disimpan. Lengkapi eviden terlebih dahulu pada tahapan: ${daftarTahapan}.`,
      );

      return;
    }

    const updateBaru = {
      id: `LOG-${Date.now()}`,
      tanggal: getTanggalHariIni(),
      createdAt: Date.now(),
      tahapId: tahapTerpilih.id,
      tahap: tahapTerpilih.nama,
      capaianPersil,
      catatan: catatan.trim(),
      author: author.trim() || "Tanpa nama",
    };

    // Halaman induk menyimpan riwayat sekaligus memperbarui tahapan.
    onChangeRiwayat?.(
      [updateBaru, ...riwayat],
      tahapTerpilih.id,
    );

    tampilkanNotifikasi("simpan");
    setCatatan("");
  };

  const hitungPerubahan = (index) => {
    const dataSekarang = riwayatTerurut[index];
    const dataSebelumnya = riwayatTerurut[index + 1];

    if (!dataSekarang) return 0;

    const capaianSekarang =
      Number(dataSekarang.capaianPersil) || 0;

    if (!dataSebelumnya) return capaianSekarang;

    return (
      capaianSekarang -
      (Number(dataSebelumnya.capaianPersil) || 0)
    );
  };

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-1 items-start gap-5 xl:grid-cols-[0.85fr_1.15fr]">
        {/* FORM UPDATE */}
        <section className="rounded-xl border border-slate-200 bg-white p-5">
          <div className="mb-5">
            <h3 className="text-base font-semibold text-slate-800">
              Input Update
            </h3>
            <p className="mt-1 text-xs text-slate-500">
              Capaian sertifikasi dihitung otomatis dari persil yang
              telah berstatus Selesai.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            {/* CAPAIAN OTOMATIS */}
            <div>
              <label className="mb-2 block text-sm font-medium text-slate-700">
                Capaian Sertifikasi
              </label>

              <div className="flex items-center justify-between rounded-lg border border-blue-100 bg-blue-50 px-4 py-3">
                <div>
                  <p className="text-xs text-slate-500">
                    Total persil berstatus Selesai
                  </p>
                  <p className="mt-1 text-xl font-semibold text-blue-700">
                    {formatPersil(capaianPersil)}
                  </p>
                </div>

                <span className="rounded-md bg-white px-2.5 py-1 text-xs font-medium text-blue-700">
                  Otomatis
                </span>
              </div>

              <p className="mt-1.5 text-xs text-slate-400">
                Dihitung berdasarkan status sertifikasi pada tab Persil.
              </p>
            </div>

            {/* TAHAPAN */}
            <div>
              <label
                htmlFor="update-tahapan-sertifikasi"
                className="mb-2 block text-sm font-medium text-slate-700"
              >
                Tahapan Pekerjaan
              </label>

              <select
                id="update-tahapan-sertifikasi"
                value={tahapId}
                onChange={(event) => {
                  setTahapId(event.target.value);
                  setPesanError("");
                }}
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-700 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                required
              >
                <option value="">
                  Pilih tahapan pekerjaan
                </option>

                {tahapan.map((item) => (
                  <option key={item.id} value={item.id}>
                    {item.nama}
                  </option>
                ))}
              </select>
            </div>

            {/* CATATAN */}
            <div>
              <label
                htmlFor="update-catatan-sertifikasi"
                className="mb-2 block text-sm font-medium text-slate-700"
              >
                Catatan Perkembangan
              </label>

              <textarea
                id="update-catatan-sertifikasi"
                rows={4}
                value={catatan}
                onChange={(event) => setCatatan(event.target.value)}
                placeholder="Tuliskan perkembangan sertifikasi minggu ini..."
                className="w-full resize-y rounded-lg border border-slate-300 px-3 py-2.5 text-sm text-slate-700 outline-none transition placeholder:text-slate-400 focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
              />
            </div>

            {/* AUTHOR */}
            <div>
              <label
                htmlFor="update-author-sertifikasi"
                className="mb-2 block text-sm font-medium text-slate-700"
              >
                Diperbarui Oleh
              </label>

              <input
                id="update-author-sertifikasi"
                type="text"
                value={author}
                onChange={(event) => setAuthor(event.target.value)}
                placeholder="Nama petugas / tim"
                className="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm text-slate-700 outline-none transition placeholder:text-slate-400 focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
              />
            </div>

            {pesanError && (
              <div
                role="alert"
                className="rounded-lg border border-red-200 bg-red-50 px-3 py-2.5 text-sm leading-relaxed text-red-600"
              >
                {pesanError}
              </div>
            )}

            <button
              type="submit"
              className="flex w-full items-center justify-center gap-2 rounded-lg bg-blue-700 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-blue-800"
            >
              <span>+</span>
              Simpan Update Mingguan
            </button>
          </form>
        </section>

        {/* RIWAYAT UPDATE */}
        <section className="min-w-0 rounded-xl border border-slate-200 bg-white">
          <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
            <div>
              <h3 className="text-base font-semibold text-slate-800">
                Riwayat Update
              </h3>
              <p className="mt-1 text-xs text-slate-500">
                Catatan perkembangan sertifikasi yang telah disimpan.
              </p>
            </div>

            <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-600">
              {riwayatTerurut.length} Update
            </span>
          </div>

          {riwayatTerurut.length === 0 ? (
            <div className="flex flex-col items-center justify-center px-5 py-12 text-center">
              <div className="mb-3 flex h-11 w-11 items-center justify-center rounded-full bg-slate-100 text-slate-400">
                <svg
                  viewBox="0 0 24 24"
                  className="h-5 w-5"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.7"
                >
                  <circle cx="12" cy="12" r="9" />
                  <path d="M12 7v5l3 2" />
                </svg>
              </div>

              <p className="text-sm font-medium text-slate-700">
                Belum ada riwayat update
              </p>
              <p className="mt-1 text-xs text-slate-400">
                Update yang disimpan akan muncul di bagian ini.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[760px] text-left text-sm">
                <thead className="bg-slate-50 text-xs font-semibold uppercase tracking-wide text-slate-500">
                  <tr>
                    <th className="px-4 py-3">Tanggal</th>
                    <th className="px-4 py-3">Capaian</th>
                    <th className="px-4 py-3">Δ</th>
                    <th className="px-4 py-3">Tahapan</th>
                    <th className="px-4 py-3">Oleh</th>
                    <th className="px-4 py-3">Catatan</th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-slate-100">
                  {riwayatTerurut.map((item, index) => {
                    const perubahan = hitungPerubahan(index);

                    return (
                      <tr
                        key={item.id}
                        className="align-top transition hover:bg-slate-50"
                      >
                        <td className="whitespace-nowrap px-4 py-3 text-slate-500">
                          {formatTanggal(item.tanggal)}
                        </td>

                        <td className="whitespace-nowrap px-4 py-3 font-medium text-slate-700">
                          {formatPersil(item.capaianPersil)}
                        </td>

                        <td className="whitespace-nowrap px-4 py-3">
                          <span
                            className={`font-medium ${
                              perubahan > 0
                                ? "text-green-600"
                                : perubahan < 0
                                  ? "text-red-600"
                                  : "text-slate-500"
                            }`}
                          >
                            {perubahan > 0 ? "+" : ""}
                            {formatPersil(perubahan)}
                          </span>
                        </td>

                        <td className="px-4 py-3 text-slate-600">
                          {item.tahap || "-"}
                        </td>

                        <td className="px-4 py-3 text-slate-600">
                          {item.author || "Tanpa nama"}
                        </td>

                        <td className="max-w-[220px] whitespace-normal px-4 py-3 text-slate-500">
                          {item.catatan || "-"}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
