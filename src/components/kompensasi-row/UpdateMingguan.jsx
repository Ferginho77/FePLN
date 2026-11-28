
import { useEffect, useMemo, useState } from "react";
import { useNotifikasi } from "../notifikasi/NotifikasiProvider";
import {
  CalendarDays,
  ClipboardList,
  TrendingUp,
  History,
  PlusCircle,
} from "lucide-react";

const formatNumber = (value) =>
  new Intl.NumberFormat("id-ID").format(Number(value) || 0);

const formatDate = (value) => {
  if (!value) return "-";

  const date = new Date(`${value}T00:00:00`);

  return new Intl.DateTimeFormat("id-ID", {
    day: "2-digit",
    month: "long",
    year: "numeric",
  }).format(date);
};

export default function UpdateMingguan({
  bidang = [],
  tahapan = [],
  riwayat = [],
  onChangeRiwayat,
}) {
  const { tampilkanNotifikasi } = useNotifikasi();

  const [form, setForm] = useState({
    tanggal: new Date().toISOString().slice(0, 10),
    tahapId: "",
    catatan: "",
    author: "",
  });

  const [error, setError] = useState("");

  // Menentukan tahapan aktif berdasarkan status yang tersimpan.
  const activeStage = useMemo(() => {
    return tahapan.find((item) => item.status === "in-progress");
  }, [tahapan]);

  // Mengisi pilihan awal dengan tahapan aktif.
  useEffect(() => {
    if (!tahapan.length || form.tahapId) return;

    const tahapAwal =
      activeStage ||
      tahapan.find((item) => item.status === "pending") ||
      tahapan[0];

    if (tahapAwal) {
      setForm((prev) => ({
        ...prev,
        tahapId: String(tahapAwal.id),
      }));
    }
  }, [tahapan, activeStage, form.tahapId]);

  const totalBidangBebas = useMemo(
    () => bidang.filter((item) => item.Status === "Bebas").length,
    [bidang]
  );

  const totalBidang = bidang.length;

  const selectedStage = tahapan.find(
    (item) => String(item.id) === String(form.tahapId)
  );

  const sortedRiwayat = useMemo(() => {
    return [...riwayat].sort((a, b) => {
      return new Date(b.tanggal) - new Date(a.tanggal);
    });
  }, [riwayat]);

  // Menentukan posisi tahapan terakhir yang sedang dikerjakan.
  const getCurrentStageIndex = () => {
    const activeIndex = tahapan.findIndex(
      (item) => item.status === "in-progress"
    );

    if (activeIndex >= 0) return activeIndex;

    // Fallback untuk data lama yang belum memiliki status in-progress.
    const riwayatTerakhir = [...riwayat].sort(
      (a, b) => new Date(b.tanggal) - new Date(a.tanggal)
    )[0];

    if (riwayatTerakhir) {
      const historyIndex = tahapan.findIndex(
        (item) => String(item.id) === String(riwayatTerakhir.tahapId)
      );

      if (historyIndex >= 0) return historyIndex;
    }

    const pendingIndex = tahapan.findIndex(
      (item) => item.status === "pending"
    );

    return pendingIndex >= 0 ? pendingIndex : 0;
  };

  // Memeriksa eviden sebelum tahapan sebelumnya dinyatakan selesai.
  const validateEvidenBeforeMovingForward = (selectedIndex) => {
    const currentIndex = getCurrentStageIndex();

    // Tidak perlu validasi ketika tahapan sama atau bergerak mundur.
    if (selectedIndex <= currentIndex) {
      return {
        valid: true,
        missingStages: [],
      };
    }

    // Tahapan yang akan diselesaikan adalah tahapan aktif
    // sampai satu tahap sebelum pilihan baru.
    const stagesToComplete = tahapan.slice(
      currentIndex,
      selectedIndex
    );

    const missingStages = stagesToComplete.filter(
      (item) => !Array.isArray(item.eviden) || item.eviden.length === 0
    );

    return {
      valid: missingStages.length === 0,
      missingStages,
    };
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    setError("");

    if (!selectedStage) {
      setError("Silakan pilih tahapan pekerjaan.");
      return;
    }

    if (!form.catatan.trim()) {
      setError("Catatan perkembangan wajib diisi.");
      return;
    }

    if (!form.author.trim()) {
      setError("Nama author wajib diisi.");
      return;
    }

    if (!form.tanggal) {
      setError("Tanggal update wajib diisi.");
      return;
    }

    const selectedIndex = tahapan.findIndex(
      (item) => String(item.id) === String(selectedStage.id)
    );

    if (selectedIndex < 0) {
      setError("Tahapan yang dipilih tidak ditemukan.");
      return;
    }

    // VALIDASI EVIDEN SEBELUM PINDAH KE TAHAPAN BERIKUTNYA.
    const validation = validateEvidenBeforeMovingForward(
      selectedIndex
    );

    if (!validation.valid) {
      const daftarTahapan = validation.missingStages
        .map((item) => item.nama)
        .join(", ");

      setError(
        `Perpindahan tahapan belum dapat dilakukan. Silakan lengkapi eviden pada tahapan: ${daftarTahapan}.`
      );

      return;
    }

    const previous = [...riwayat].sort(
      (a, b) => new Date(a.tanggal) - new Date(b.tanggal)
    );

    const previousAchievement =
      previous.length > 0
        ? Number(previous[previous.length - 1].capaianBidangBebas) || 0
        : 0;

    const payload = {
      id: `LOG-ROW-${Date.now()}`,
      tanggal: form.tanggal,
      tahapId: selectedStage.id,
      tahap: selectedStage.nama,
      capaianBidangBebas: totalBidangBebas,
      perubahanBidangBebas: totalBidangBebas - previousAchievement,
      totalBidang,
      catatan: form.catatan.trim(),
      author: form.author.trim(),
    };

    // Callback akan memperbarui riwayat sekaligus status tahapan.
    onChangeRiwayat?.(
      [...riwayat, payload],
      selectedStage.id
    );

    tampilkanNotifikasi("simpan");

    setForm({
      tanggal: new Date().toISOString().slice(0, 10),
      tahapId: String(selectedStage.id),
      catatan: "",
      author: "",
    });
  };

  return (
    <div className="space-y-4">
      {/* Ringkasan capaian */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <SummaryCard
          icon={<ClipboardList size={18} />}
          label="Total Bidang ROW"
          value={totalBidang}
        />

        <SummaryCard
          icon={<TrendingUp size={18} />}
          label="Bidang Sudah Bebas"
          value={totalBidangBebas}
        />

        <SummaryCard
          icon={<CalendarDays size={18} />}
          label="Total Update"
          value={riwayat.length}
        />
      </div>

      {/* Form dan riwayat */}
      <div className="grid grid-cols-1 items-start gap-4 xl:grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)]">
        {/* Form */}
        <section className="overflow-hidden rounded-xl border border-slate-200 bg-white">
          <div className="border-b border-slate-100 p-4">
            <div className="flex items-center gap-2">
              <PlusCircle size={17} className="text-[#0875D1]" />
              <h3 className="text-sm font-semibold text-slate-800">
                Update Mingguan
              </h3>
            </div>

            <p className="mt-1 text-xs text-slate-500">
              Catat perkembangan pekerjaan Kompensasi ROW.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4 p-4">
            <Field label="Tanggal Update *">
              <input
                type="date"
                required
                value={form.tanggal}
                onChange={(e) =>
                  setForm({ ...form, tanggal: e.target.value })
                }
                className="form-input"
              />
            </Field>

            <Field label="Tahapan Pekerjaan *">
              <select
                required
                value={form.tahapId}
                onChange={(e) => {
                  setError("");
                  setForm({
                    ...form,
                    tahapId: e.target.value,
                  });
                }}
                className="form-input"
              >
                <option value="">Pilih tahapan</option>

                {tahapan.map((item) => (
                  <option key={item.id} value={item.id}>
                    {item.id}. {item.nama}
                  </option>
                ))}
              </select>
            </Field>

            <div className="rounded-lg border border-blue-100 bg-blue-50 p-3">
              <p className="text-[10px] font-medium uppercase tracking-wide text-blue-600">
                Capaian bidang bebas saat ini
              </p>

              <p className="mt-1 text-xl font-bold text-blue-800">
                {formatNumber(totalBidangBebas)} Bidang
              </p>

              <p className="mt-1 text-[10px] text-blue-600">
                Dari total {formatNumber(totalBidang)} bidang ROW. Angka
                dihitung otomatis dari data Bidang.
              </p>
            </div>

            <Field label="Catatan Perkembangan *">
              <textarea
                required
                rows={5}
                value={form.catatan}
                onChange={(e) =>
                  setForm({ ...form, catatan: e.target.value })
                }
                className="form-input"
                placeholder="Tuliskan perkembangan, kendala, dan tindak lanjut pekerjaan..."
              />
            </Field>

            <Field label="Author / Penanggung Jawab *">
              <input
                required
                value={form.author}
                onChange={(e) =>
                  setForm({ ...form, author: e.target.value })
                }
                className="form-input"
                placeholder="Masukkan nama penanggung jawab"
              />
            </Field>

            {error && (
              <div
                role="alert"
                className="rounded-lg border border-red-200 bg-red-50 px-3 py-3 text-xs leading-relaxed text-red-600"
              >
                <p className="font-semibold">
                  Eviden belum lengkap
                </p>
                <p className="mt-1">{error}</p>
                <p className="mt-2">
                  Silakan buka tab Eviden Kompensasi ROW dan lengkapi
                  dokumen pada tahapan yang disebutkan.
                </p>
              </div>
            )}

            <button
              type="submit"
              className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-[#0875D1] px-4 py-2.5 text-xs font-semibold text-white hover:bg-[#0665B7]"
            >
              <PlusCircle size={15} />
              Simpan Update
            </button>
          </form>
        </section>

        {/* Riwayat */}
        <section className="overflow-hidden rounded-xl border border-slate-200 bg-white">
          <div className="border-b border-slate-100 p-4">
            <div className="flex items-center gap-2">
              <History size={17} className="text-[#0875D1]" />

              <h3 className="text-sm font-semibold text-slate-800">
                Riwayat Update
              </h3>

              <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[10px] text-slate-500">
                {riwayat.length}
              </span>
            </div>

            <p className="mt-1 text-xs text-slate-500">
              Catatan perkembangan yang telah disimpan.
            </p>
          </div>

          {sortedRiwayat.length === 0 ? (
            <div className="flex flex-col items-center justify-center px-5 py-12 text-center">
              <History size={28} className="mb-3 text-slate-300" />

              <p className="text-xs font-medium text-slate-600">
                Belum ada riwayat update
              </p>

              <p className="mt-1 text-[11px] text-slate-400">
                Update yang disimpan akan muncul di bagian ini.
              </p>
            </div>
          ) : (
            <div className="max-h-[520px] overflow-auto">
              <table className="w-full min-w-[760px] text-left text-xs">
                <thead className="sticky top-0 bg-slate-50 text-[10px] font-semibold uppercase tracking-wide text-slate-500">
                  <tr>
                    <th className="px-3 py-2.5">Tanggal</th>
                    <th className="px-3 py-2.5">Capaian</th>
                    <th className="px-3 py-2.5">Δ</th>
                    <th className="px-3 py-2.5">Tahapan</th>
                    <th className="px-3 py-2.5">Total Bidang</th>
                    <th className="px-3 py-2.5">Oleh</th>
                    <th className="px-3 py-2.5">Catatan</th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-slate-100">
                  {sortedRiwayat.map((item) => (
                    <tr
                      key={item.id}
                      className="align-top transition hover:bg-slate-50"
                    >
                      <td className="whitespace-nowrap px-3 py-2.5 text-slate-500">
                        {formatDate(item.tanggal)}
                      </td>

                      <td className="whitespace-nowrap px-3 py-2.5 font-semibold text-slate-700">
                        {formatNumber(item.capaianBidangBebas)} Bidang
                      </td>

                      <td className="whitespace-nowrap px-3 py-2.5">
                        <span
                          className={`font-semibold ${
                            Number(item.perubahanBidangBebas) > 0
                              ? "text-emerald-600"
                              : Number(item.perubahanBidangBebas) < 0
                                ? "text-red-600"
                                : "text-slate-500"
                          }`}
                        >
                          {Number(item.perubahanBidangBebas) > 0 ? "+" : ""}
                          {formatNumber(item.perubahanBidangBebas)}
                        </span>
                      </td>

                      <td className="min-w-[150px] px-3 py-2.5 text-slate-600">
                        {item.tahap || "-"}
                      </td>

                      <td className="whitespace-nowrap px-3 py-2.5 text-slate-600">
                        {formatNumber(item.totalBidang)}
                      </td>

                      <td className="whitespace-nowrap px-3 py-2.5 text-slate-600">
                        {item.author || "-"}
                      </td>

                      <td className="min-w-[180px] whitespace-pre-line px-3 py-2.5 text-slate-500">
                        {item.catatan || "-"}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}

function SummaryCard({ icon, label, value }) {
  return (
    <div className="flex items-center gap-3 rounded-xl border border-slate-200 bg-white p-4">
      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-blue-50 text-[#0875D1]">
        {icon}
      </div>

      <div>
        <p className="text-[11px] text-slate-500">{label}</p>
        <p className="mt-1 text-lg font-bold text-slate-800">
          {formatNumber(value)}
        </p>
      </div>
    </div>
  );
}

function Field({ label, children }) {
  return (
    <label className="block space-y-1.5">
      <span className="text-xs font-semibold text-slate-600">
        {label}
      </span>
      {children}
    </label>
  );
}
