
import { useMemo, useState } from "react";
import { Search, MapPin, UserRound, RefreshCw } from "lucide-react";
import { useNotifikasi } from "../notifikasi/NotifikasiProvider";

const STATUS = [
  "Belum tersertifikasi",
  "Proses",
  "Selesai",
];

const STATUS_STYLE = {
  "Belum tersertifikasi": "bg-amber-50 text-amber-700 border-amber-200",
  Proses: "bg-blue-50 text-blue-700 border-blue-200",
  Selesai: "bg-emerald-50 text-emerald-700 border-emerald-200",
};

const formatLuas = (value) =>
  `${Number(value || 0).toLocaleString("id-ID")} m²`;

export default function Persil({
  data = [],
  onChangeStatus,
}) {
  const { tampilkanNotifikasi } = useNotifikasi();
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("Semua");

  const hasil = useMemo(() => {
    const keyword = search.toLowerCase().trim();

    return data.filter((item) => {
      const cocokStatus =
        filter === "Semua" || item.SertiStatus === filter;

      const cocokSearch = [
        item.NoBidang,
        item.Pemilik,
        item.NamaGrup,
        item.Desa,
        item.Kecamatan,
      ].some((value) => String(value || "").toLowerCase().includes(keyword));

      return cocokStatus && cocokSearch;
    });
  }, [data, search, filter]);

  const handleStatus = (item, nextStatus) => {
    if (item.SertiStatus === nextStatus) return;

    onChangeStatus?.(item.id, nextStatus);

    tampilkanNotifikasi(
      "simpan",
      `Status sertifikasi persil ${item.NoBidang || item.id} berhasil diperbarui.`,
    );
  };

  return (
    <section className="space-y-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h3 className="text-sm font-semibold text-slate-800">Data Persil</h3>
          <p className="mt-1 text-xs text-slate-500">
            Daftar bidang tanah yang telah berstatus Bebas pada Pengadaan Tanah.
          </p>
        </div>

        <span className="w-fit rounded-full bg-blue-50 px-3 py-1.5 text-xs font-semibold text-[#0875D1]">
          {data.length} Persil tersedia
        </span>
      </div>

      <div className="flex flex-col gap-2 sm:flex-row">
        <div className="relative min-w-0 flex-1">
          <Search
            size={15}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
          />
          <input
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Cari nomor bidang, pemilik, atau lokasi..."
            className="w-full rounded-lg border border-slate-200 bg-white py-2.5 pl-9 pr-3 text-xs outline-none focus:border-blue-400 focus:ring-2 focus:ring-blue-50"
          />
        </div>

        <select
          value={filter}
          onChange={(event) => setFilter(event.target.value)}
          className="rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-xs text-slate-700 outline-none focus:border-blue-400"
        >
          <option value="Semua">Semua Status</option>
          {STATUS.map((status) => (
            <option key={status} value={status}>{status}</option>
          ))}
        </select>
      </div>

      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
        <div className="hidden overflow-x-auto md:block">
          <table className="w-full min-w-[850px] text-left">
            <thead className="bg-slate-50">
              <tr className="text-[10px] font-semibold uppercase tracking-wide text-slate-500">
                <th className="px-4 py-3">No. Bidang</th>
                <th className="px-4 py-3">Nama Pemilik</th>
                <th className="px-4 py-3">Lokasi</th>
                <th className="px-4 py-3">Luas</th>
                <th className="px-4 py-3">Status Sertifikasi</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-slate-100">
              {hasil.map((item) => (
                <tr key={item.id} className="hover:bg-slate-50/70">
                  <td className="px-4 py-3">
                    <p className="text-xs font-semibold text-slate-800">
                      {item.NoBidang || "-"}
                    </p>
                    <p className="mt-0.5 text-[10px] text-slate-400">
                      {item.NamaGrup || "-"}
                    </p>
                  </td>

                  <td className="px-4 py-3 text-xs text-slate-700">
                    {item.Pemilik || "-"}
                  </td>

                  <td className="px-4 py-3 text-xs text-slate-600">
                    {[item.Desa, item.Kecamatan, item.Kabupaten]
                      .filter(Boolean)
                      .join(", ") || "-"}
                  </td>

                  <td className="px-4 py-3 text-xs font-medium text-slate-700">
                    {formatLuas(item.Luas)}
                  </td>

                  <td className="px-4 py-3">
                    <select
                      value={item.SertiStatus}
                      onChange={(event) => handleStatus(item, event.target.value)}
                      className={`max-w-[190px] rounded-lg border px-2.5 py-2 text-[11px] font-semibold outline-none ${STATUS_STYLE[item.SertiStatus]}`}
                    >
                      {STATUS.map((status) => (
                        <option key={status} value={status}>{status}</option>
                      ))}
                    </select>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="divide-y divide-slate-100 md:hidden">
          {hasil.map((item) => (
            <article key={item.id} className="space-y-3 p-4">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-xs font-bold text-slate-800">
                    Bidang {item.NoBidang || "-"}
                  </p>
                  <p className="mt-1 text-[10px] text-slate-400">
                    {item.NamaGrup || "-"}
                  </p>
                </div>
                <span className={`rounded-full border px-2 py-1 text-[9px] font-semibold ${STATUS_STYLE[item.SertiStatus]}`}>
                  {item.SertiStatus}
                </span>
              </div>

              <div className="grid grid-cols-2 gap-3 text-xs">
                <div>
                  <p className="text-[10px] text-slate-400">Nama Pemilik</p>
                  <p className="mt-1 font-medium text-slate-700">{item.Pemilik || "-"}</p>
                </div>
                <div>
                  <p className="text-[10px] text-slate-400">Luas</p>
                  <p className="mt-1 font-medium text-slate-700">{formatLuas(item.Luas)}</p>
                </div>
              </div>

              <div className="flex items-start gap-1.5 text-[10px] text-slate-500">
                <MapPin size={13} className="shrink-0" />
                {[item.Desa, item.Kecamatan, item.Kabupaten].filter(Boolean).join(", ") || "-"}
              </div>

              <select
                value={item.SertiStatus}
                onChange={(event) => handleStatus(item, event.target.value)}
                className={`w-full rounded-lg border px-3 py-2.5 text-xs font-semibold outline-none ${STATUS_STYLE[item.SertiStatus]}`}
              >
                {STATUS.map((status) => (
                  <option key={status} value={status}>{status}</option>
                ))}
              </select>
            </article>
          ))}
        </div>

        {hasil.length === 0 && (
          <div className="px-5 py-12 text-center">
            <RefreshCw className="mx-auto mb-2 text-slate-300" size={25} />
            <p className="text-sm font-medium text-slate-700">Persil tidak ditemukan</p>
            <p className="mt-1 text-xs text-slate-400">
              Periksa kata kunci atau status yang dipilih.
            </p>
          </div>
        )}
      </div>

      {data.length === 0 && (
        <div className="rounded-lg border border-amber-200 bg-amber-50 p-4 text-xs leading-relaxed text-amber-800">
          Belum ada bidang berstatus Bebas pada proyek ini. Persil akan muncul
          otomatis setelah status bidang di Pengadaan Tanah menjadi Bebas.
        </div>
      )}
    </section>
  );
}
