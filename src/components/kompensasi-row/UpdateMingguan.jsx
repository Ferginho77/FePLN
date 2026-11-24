
import { useMemo, useState } from "react";
import {
  CalendarDays,
  ClipboardList,
  TrendingUp,
  History,
  PlusCircle,
  FileText,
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
  const [form, setForm] = useState({
    tanggal: new Date().toISOString().slice(0, 10),
    tahapId: "",
    catatan: "",
    author: "",
  });

  const [error, setError] = useState("");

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

  const handleSubmit = (event) => {
    event.preventDefault();
    setError("");

    if (!form.tahapId) {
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
      perubahanBidangBebas:
        totalBidangBebas - previousAchievement,
      totalBidang,
      catatan: form.catatan.trim(),
      author: form.author.trim(),
    };

    onChangeRiwayat?.([...riwayat, payload]);

    setForm({
      tanggal: new Date().toISOString().slice(0, 10),
      tahapId: "",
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
                onChange={(e) =>
                  setForm({ ...form, tahapId: e.target.value })
                }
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
                Dari total {formatNumber(totalBidang)} bidang ROW.
                Angka dihitung otomatis dari data Bidang.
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
              <p className="rounded-lg bg-red-50 px-3 py-2 text-xs text-red-600">
                {error}
              </p>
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

          <div className="max-h-[760px] space-y-3 overflow-y-auto p-4">
            {sortedRiwayat.map((item) => (
              <article
                key={item.id}
                className="relative rounded-xl border border-slate-200 p-4"
              >
                <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 text-[11px] font-medium text-slate-500">
                    <CalendarDays size={13} />
                    {formatDate(item.tanggal)}
                  </span>

                  <span className="rounded-full bg-blue-50 px-2.5 py-1 text-[10px] font-semibold text-blue-700">
                    {item.capaianBidangBebas ?? 0} Bidang Bebas
                  </span>
                </div>

                <h4 className="text-xs font-semibold leading-relaxed text-slate-800">
                  {item.tahap || "-"}
                </h4>

                <div className="mt-3 flex flex-wrap gap-2 text-[10px]">
                  <span className="rounded-md bg-slate-100 px-2 py-1 text-slate-600">
                    Total bidang: {item.totalBidang ?? "-"}
                  </span>
                  <span className={`rounded-md px-2 py-1 ${
                    Number(item.perubahanBidangBebas) > 0
                      ? "bg-emerald-50 text-emerald-700"
                      : "bg-slate-100 text-slate-500"
                  }`}>
                    Perubahan: {Number(item.perubahanBidangBebas) > 0 ? "+" : ""}
                    {item.perubahanBidangBebas ?? 0}
                  </span>
                </div>

                <div className="mt-3 flex items-start gap-2">
                  <FileText size={14} className="mt-0.5 shrink-0 text-slate-400" />
                  <p className="whitespace-pre-line text-xs leading-relaxed text-slate-600">
                    {item.catatan}
                  </p>
                </div>

                <p className="mt-3 border-t border-slate-100 pt-3 text-[10px] text-slate-400">
                  Dicatat oleh: {item.author || "-"}
                </p>
              </article>
            ))}

            {sortedRiwayat.length === 0 && (
              <div className="py-12 text-center">
                <History size={30} className="mx-auto mb-3 text-slate-300" />
                <p className="text-xs font-medium text-slate-600">
                  Belum ada riwayat update
                </p>
                <p className="mt-1 text-[11px] text-slate-400">
                  Update yang disimpan akan muncul di sini.
                </p>
              </div>
            )}
          </div>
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
      <span className="text-xs font-semibold text-slate-600">{label}</span>
      {children}
    </label>
  );
}
