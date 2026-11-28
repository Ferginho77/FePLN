
import { useMemo, useState } from "react";
import {
  ClipboardList,
  Clock3,
  FileCheck2,
  CheckCircle2,
  LoaderCircle,
  CircleDashed,
} from "lucide-react";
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

  const totalPersil = persil.length;
  const selesai = persil.filter(
    (item) => item.SertiStatus === "Selesai",
  ).length;
  const proses = persil.filter(
    (item) => item.SertiStatus === "Proses",
  ).length;
  const belum = totalPersil - selesai - proses;

  const persentaseSelesai =
    totalPersil > 0 ? (selesai / totalPersil) * 100 : 0;

  const riwayatTerurut = useMemo(
    () =>
      [...riwayat].sort((a, b) => {
        const waktuA =
          Number(a.createdAt) ||
          new Date(`${a.tanggal || "1970-01-01"}T00:00:00`).getTime();

        const waktuB =
          Number(b.createdAt) ||
          new Date(`${b.tanggal || "1970-01-01"}T00:00:00`).getTime();

        return waktuB - waktuA;
      }),
    [riwayat],
  );

  const handleSubmit = (event) => {
    event.preventDefault();
    setPesanError("");

    if (!tahapId) {
      setPesanError("Silakan pilih tahapan pekerjaan.");
      return;
    }

    if (!catatan.trim()) {
      setPesanError("Catatan perkembangan wajib diisi.");
      return;
    }

    const tahap = tahapan.find(
      (item) => String(item.id) === String(tahapId),
    );

    if (!tahap) {
      setPesanError("Tahapan yang dipilih tidak ditemukan.");
      return;
    }

    const updateBaru = {
      id: `LOG-SERT-${Date.now()}`,
      tanggal: tanggalHariIni(),
      createdAt: Date.now(),
      tahapId: tahap.id,
      tahap: tahap.nama,
      totalPersil,
      persilSelesai: selesai,
      persilProses: proses,
      persilBelum: belum,
      persentaseSelesai,
      catatan: catatan.trim(),
      author: author.trim() || "Tanpa nama",
    };

    onChangeRiwayat?.([updateBaru, ...riwayat], tahap.id);

    tampilkanNotifikasi("simpan");
    setCatatan("");
  };

  return (
    <div className="space-y-5">
      <section className="grid grid-cols-2 gap-3 xl:grid-cols-4">
        <Summary
          icon={FileCheck2}
          label="Total Persil"
          value={totalPersil}
          color="blue"
        />
        <Summary
          icon={CircleDashed}
          label="Belum Tersertifikasi"
          value={belum}
          color="amber"
        />
        <Summary
          icon={LoaderCircle}
          label="Dalam Proses"
          value={proses}
          color="cyan"
        />
        <Summary
          icon={CheckCircle2}
          label="Sertifikat Selesai"
          value={selesai}
          color="emerald"
        />
      </section>

      <div className="grid grid-cols-1 items-start gap-5 xl:grid-cols-[0.85fr_1.15fr]">
        <section className="rounded-xl border border-slate-200 bg-white p-4 sm:p-5">
          <div className="mb-5">
            <h3 className="text-sm font-semibold text-slate-800">
              Input Update Mingguan
            </h3>
            <p className="mt-1 text-xs text-slate-500">
              Catat perkembangan pekerjaan Sertifikasi pada proyek ini.
            </p>
          </div>

          <div className="mb-5 rounded-xl border border-blue-100 bg-blue-50/70 p-4">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-[10px] font-medium text-slate-500">
                  Capaian Sertifikasi Saat Ini
                </p>
                <p className="mt-2 text-2xl font-bold text-[#0875D1]">
                  {persentaseSelesai.toLocaleString("id-ID", {
                    maximumFractionDigits: 1,
                  })}
                  %
                </p>
                <p className="mt-1 text-[10px] text-slate-500">
                  {selesai} dari {totalPersil} persil telah selesai.
                </p>
              </div>
              <span className="rounded-md bg-white px-2.5 py-1 text-[10px] font-semibold text-[#0875D1]">
                Otomatis
              </span>
            </div>

            <div className="mt-3 h-2 overflow-hidden rounded-full bg-white">
              <div
                className="h-full rounded-full bg-emerald-500 transition-all"
                style={{ width: `${persentaseSelesai}%` }}
              />
            </div>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="mb-1.5 block text-xs font-medium text-slate-700">
                Tahapan Pekerjaan
              </label>
              <select
                value={tahapId}
                onChange={(event) => setTahapId(event.target.value)}
                required
                className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-xs outline-none transition focus:border-blue-400 focus:ring-2 focus:ring-blue-50"
              >
                <option value="">Pilih tahapan pekerjaan</option>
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
                className="w-full resize-y rounded-lg border border-slate-200 px-3 py-2.5 text-xs outline-none transition focus:border-blue-400 focus:ring-2 focus:ring-blue-50"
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
                className="w-full rounded-lg border border-slate-200 px-3 py-2.5 text-xs outline-none transition focus:border-blue-400 focus:ring-2 focus:ring-blue-50"
              />
            </div>

            {pesanError && (
              <p className="rounded-lg border border-red-200 bg-red-50 px-3 py-2.5 text-xs text-red-600">
                {pesanError}
              </p>
            )}

            <button
              type="submit"
              className="flex w-full items-center justify-center gap-2 rounded-lg bg-[#0875D1] px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-[#0665B8]"
            >
              <ClipboardList size={15} />
              Simpan Update Mingguan
            </button>
          </form>
        </section>

        <section className="min-w-0 overflow-hidden rounded-xl border border-slate-200 bg-white">
          <div className="flex items-center justify-between gap-3 border-b border-slate-100 px-4 py-4 sm:px-5">
            <div>
              <h3 className="text-sm font-semibold text-slate-800">
                Riwayat Update
              </h3>
              <p className="mt-1 text-xs text-slate-500">
                Catatan perkembangan yang telah disimpan.
              </p>
            </div>
            <span className="shrink-0 rounded-full bg-slate-100 px-3 py-1 text-[10px] font-semibold text-slate-600">
              {riwayatTerurut.length} Update
            </span>
          </div>

          {riwayatTerurut.length === 0 ? (
            <div className="flex flex-col items-center justify-center px-5 py-12 text-center">
              <ClipboardList size={28} className="mb-3 text-slate-300" />
              <p className="text-sm font-semibold text-slate-700">
                Belum ada riwayat update
              </p>
              <p className="mt-1 text-xs text-slate-400">
                Update yang disimpan akan muncul di bagian ini.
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
                    <span className="rounded-md bg-blue-50 px-2.5 py-1 text-[10px] font-semibold text-[#0875D1]">
                      Tahap {item.tahapId}
                    </span>
                  </div>

                  <h4 className="mt-2 text-xs font-semibold text-slate-800">
                    {item.tahap}
                  </h4>

                  <p className="mt-1 whitespace-pre-wrap text-xs leading-relaxed text-slate-600">
                    {item.catatan}
                  </p>

                  <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 border-t border-slate-100 pt-3 text-[10px] text-slate-400">
                    <span>
                      Persil selesai:{" "}
                      <strong className="text-emerald-700">
                        {item.persilSelesai ?? "-"}
                      </strong>
                    </span>
                    <span>
                      Total persil:{" "}
                      <strong className="text-slate-600">
                        {item.totalPersil ?? "-"}
                      </strong>
                    </span>
                    <span>Diperbarui oleh {item.author || "Tanpa nama"}</span>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}

function Summary({ icon: Icon, label, value, color }) {
  const styles = {
    blue: "bg-blue-50 text-blue-700",
    amber: "bg-amber-50 text-amber-700",
    cyan: "bg-cyan-50 text-cyan-700",
    emerald: "bg-emerald-50 text-emerald-700",
  };

  return (
    <article className="rounded-xl border border-slate-200 bg-white p-3 sm:p-4">
      <div className="flex items-center gap-2">
        <span className={`flex h-8 w-8 items-center justify-center rounded-lg ${styles[color]}`}>
          <Icon size={16} />
        </span>
        <p className="text-[10px] font-medium text-slate-500">{label}</p>
      </div>
      <p className="mt-3 text-xl font-bold text-slate-800">{value}</p>
    </article>
  );
}
