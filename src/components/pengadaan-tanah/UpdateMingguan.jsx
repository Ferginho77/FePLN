import { useMemo, useState } from "react";

const formatHa = (angka) =>
  `${Number(angka || 0).toLocaleString("id-ID", {
    minimumFractionDigits: 0,
    maximumFractionDigits: 4,
  })} Ha`;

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
  bidang = [],
  tahapan = [],
  riwayat = [],
  onChangeRiwayat,
}) {
  const [tahapId, setTahapId] = useState(
    tahapan.find((item) => item.status === "in-progress")?.id ||
      tahapan[0]?.id ||
      "",
  );
  const [catatan, setCatatan] = useState("");
  const [author, setAuthor] = useState("");
  const [pesanError, setPesanError] = useState("");
  const [berhasil, setBerhasil] = useState(false);

  // Capaian otomatis mengikuti total luas bidang berstatus Bebas.
  const capaianHa = useMemo(() => {
    const totalLuasBebas = bidang
      .filter((item) => item.Status === "Bebas")
      .reduce((total, item) => total + (Number(item.Luas) || 0), 0);

    return totalLuasBebas / 10000;
  }, [bidang]);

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

  const handleSubmit = (event) => {
    event.preventDefault();
    setPesanError("");
    setBerhasil(false);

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

    const updateBaru = {
      id: `LOG-${Date.now()}`,
      tanggal: getTanggalHariIni(),
      createdAt: Date.now(),
      tahapId: tahapTerpilih.id,
      tahap: tahapTerpilih.nama,
      capaianHa,
      catatan: catatan.trim(),
      author: author.trim() || "Tanpa nama",
    };

    // Update terbaru diletakkan di urutan pertama.
    // Halaman induk akan menyimpan riwayat sekaligus memperbarui tahapan.
    onChangeRiwayat?.([updateBaru, ...riwayat], tahapTerpilih.id);

    setCatatan("");
    setBerhasil(true);

    setTimeout(() => setBerhasil(false), 3000);
  };

  const hitungPerubahan = (index) => {
    const dataSekarang = riwayatTerurut[index];
    const dataSebelumnya = riwayatTerurut[index + 1];

    if (!dataSekarang) return 0;

    const capaianSekarang = Number(dataSekarang.capaianHa) || 0;

    if (!dataSebelumnya) return capaianSekarang;

    return capaianSekarang - (Number(dataSebelumnya.capaianHa) || 0);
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
              Capaian luas tanah akan dihitung otomatis dari data bidang.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            {/* CAPAIAN OTOMATIS */}
            <div>
              <label className="mb-2 block text-sm font-medium text-slate-700">
                Capaian Pengadaan Tanah
              </label>

              <div className="flex items-center justify-between rounded-lg border border-blue-100 bg-blue-50 px-4 py-3">
                <div>
                  <p className="text-xs text-slate-500">
                    Total tanah berstatus Bebas
                  </p>
                  <p className="mt-1 text-xl font-semibold text-blue-700">
                    {formatHa(capaianHa)}
                  </p>
                </div>

                <span className="rounded-md bg-white px-2.5 py-1 text-xs font-medium text-blue-700">
                  Otomatis
                </span>
              </div>

              <p className="mt-1.5 text-xs text-slate-400">
                Dihitung dari total luas bidang berstatus Bebas ÷ 10.000.
              </p>
            </div>

            {/* TAHAPAN */}
            <div>
              <label
                htmlFor="update-tahapan"
                className="mb-2 block text-sm font-medium text-slate-700"
              >
                Tahapan Pekerjaan
              </label>

              <select
                id="update-tahapan"
                value={tahapId}
                onChange={(event) => setTahapId(event.target.value)}
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-700 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                required
              >
                <option value="">Pilih tahapan pekerjaan</option>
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
                htmlFor="update-catatan"
                className="mb-2 block text-sm font-medium text-slate-700"
              >
                Catatan Perkembangan
              </label>

              <textarea
                id="update-catatan"
                rows={4}
                value={catatan}
                onChange={(event) => setCatatan(event.target.value)}
                placeholder="Tuliskan perkembangan pekerjaan minggu ini..."
                className="w-full resize-y rounded-lg border border-slate-300 px-3 py-2.5 text-sm text-slate-700 outline-none transition placeholder:text-slate-400 focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
              />
            </div>

            {/* AUTHOR */}
            <div>
              <label
                htmlFor="update-author"
                className="mb-2 block text-sm font-medium text-slate-700"
              >
                Diperbarui Oleh
              </label>

              <input
                id="update-author"
                type="text"
                value={author}
                onChange={(event) => setAuthor(event.target.value)}
                placeholder="Nama petugas / tim"
                className="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm text-slate-700 outline-none transition placeholder:text-slate-400 focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
              />
            </div>

            {pesanError && (
              <div className="rounded-lg border border-red-200 bg-red-50 px-3 py-2.5 text-sm text-red-600">
                {pesanError}
              </div>
            )}

            {berhasil && (
              <div className="rounded-lg border border-green-200 bg-green-50 px-3 py-2.5 text-sm text-green-700">
                Update mingguan berhasil disimpan.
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
                Catatan perkembangan yang telah disimpan.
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
                          {formatHa(item.capaianHa)}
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
                            {formatHa(perubahan)}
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
