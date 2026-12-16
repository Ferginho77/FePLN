
import { useNotifikasi } from "../notifikasi/NotifikasiProvider";
import ImportDataBidangExcel from "./ImportDataBidangExcel";

import { createPortal } from "react-dom";
import { useMemo, useState } from "react";
import {
  Plus,
  Search,
  Pencil,
  Trash2,
  X,
  MapPin,
  Users,
  Ruler,
  Wallet,
} from "lucide-react";

const STATUS_OPTIONS = ["Belum Sepakat", "Sepakat", "Bebas"];
const SERTI_OPTIONS = ["Belum Sertifikasi", "Dalam Proses", "Selesai"];

const EMPTY_FORM = {
  NamaGrup: "",
  NoBidang: "",
  Pemilik: "",
  Luas: "",
  Status: "Belum Sepakat",
  Desa: "",
  Kecamatan: "",
  Kabupaten: "",
  AlasHak: "",
  NominalKompensasi: "",
  SertiStatus: "Belum Sertifikasi",
};

// Menampilkan luas dengan maksimal 2 angka desimal.
const formatAngka = (value) => {
  const angka = parseLuas(value);

  return new Intl.NumberFormat("id-ID", {
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  }).format(angka);
};

// Mendukung angka desimal dengan koma maupun titik.
const parseLuas = (value) => {
  const raw = String(value ?? "").trim();

  if (!raw) return 0;

  const normalized = raw.includes(",")
    ? raw.replace(/\./g, "").replace(",", ".")
    : raw;

  const parsed = Number(normalized);

  return Number.isFinite(parsed) && parsed >= 0 ? parsed : 0;
};

export default function DataBidang({ data = [], onChange }) {
  const { tampilkanNotifikasi } = useNotifikasi();
  const [keyword, setKeyword] = useState("");
  const [filterStatus, setFilterStatus] = useState("Semua");
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [deletingItem, setDeletingItem] = useState(null);

  const filteredData = useMemo(() => {
    return data.filter((item) => {
      const searchText = [
        item.NamaGrup,
        item.NoBidang,
        item.Pemilik,
        item.Desa,
        item.Kecamatan,
        item.Kabupaten,
      ]
        .join(" ")
        .toLowerCase();

      const matchKeyword = searchText.includes(keyword.toLowerCase());

      const matchStatus =
        filterStatus === "Semua" || item.Status === filterStatus;

      return matchKeyword && matchStatus;
    });
  }, [data, keyword, filterStatus]);

  const totalLuas = data.reduce(
    (total, item) => total + parseLuas(item.Luas),
    0,
  );

  const totalBebas = data.filter((item) => item.Status === "Bebas").length;

  const openAddForm = () => {
    setEditingId(null);
    setForm({ ...EMPTY_FORM });
    setShowForm(true);
  };

  const openEditForm = (item) => {
    setEditingId(item.id);
    setForm({
      ...EMPTY_FORM,
      ...item,
      Luas: String(item.Luas ?? ""),
      NominalKompensasi: String(item.NominalKompensasi ?? ""),
    });
    setShowForm(true);
  };

  const closeForm = () => {
    setShowForm(false);
    setEditingId(null);
    setForm({ ...EMPTY_FORM });
  };

  const updateForm = (field, value) => {
    setForm((current) => ({
      ...current,
      [field]: value,
    }));
  };

  const handleSubmit = (event) => {
    event.preventDefault();

    if (!form.NamaGrup.trim()) {
      alert("Nama span wajib diisi.");
      return;
    }

    if (!form.NoBidang.trim() || !form.Pemilik.trim()) {
      alert("Nomor bidang dan nama pemilik wajib diisi.");
      return;
    }

    const duplicate = data.some(
      (item) =>
        String(item.NoBidang).toLowerCase() ===
          form.NoBidang.trim().toLowerCase() && item.id !== editingId,
    );

    if (duplicate) {
      tampilkanNotifikasi(
        "duplikat",
        `Nomor bidang ${form.NoBidang.trim()} sudah terdaftar pada proyek ini.`,
      );
      return;
    }

    const payload = {
      ...form,
      id: editingId || `ROW-${Date.now()}`,
      NamaGrup: form.NamaGrup.trim(),
      NoBidang: form.NoBidang.trim(),
      Pemilik: form.Pemilik.trim(),
      Luas: parseLuas(form.Luas),
      NominalKompensasi: Number(form.NominalKompensasi) || 0,
    };

    const nextData = editingId
      ? data.map((item) => (item.id === editingId ? payload : item))
      : [...data, payload];

    onChange?.(nextData);
    tampilkanNotifikasi(editingId ? "simpan" : "tambah");
    closeForm();
  };

  const confirmDelete = () => {
    if (!deletingItem) return;

    onChange?.(data.filter((item) => item.id !== deletingItem.id));
    tampilkanNotifikasi("hapus");

    setDeletingItem(null);
  };

  const statusStyle = (status) => {
    if (status === "Bebas") {
      return "bg-emerald-50 text-emerald-700";
    }

    if (status === "Sepakat") {
      return "bg-blue-50 text-blue-700";
    }

    return "bg-amber-50 text-amber-700";
  };

  const formatRupiah = (value) =>
    new Intl.NumberFormat("id-ID", {
      style: "currency",
      currency: "IDR",
      maximumFractionDigits: 0,
    }).format(Number(value) || 0);

  const totalNominalKompensasi = data.reduce(
    (total, item) => total + (Number(item.NominalKompensasi) || 0),
    0,
  );

  const totalSudahDibayarkan = data.reduce(
    (total, item) =>
      item.Status === "Bebas"
        ? total + (Number(item.NominalKompensasi) || 0)
        : total,
    0,
  );

  return (
    <section className="space-y-4">
      {/* Ringkasan */}
      <div className="grid w-full grid-cols-1 items-stretch gap-3 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-5">
        <SummaryCard
          icon={<MapPin size={18} />}
          label="Total Bidang ROW"
          value={data.length}
        />

        <SummaryCard
          icon={<Ruler size={18} />}
          label="Total Luas ROW"
          value={`${formatAngka(totalLuas)} m²`}
        />

        <SummaryCard
          icon={<Users size={18} />}
          label="Bidang Sudah Bebas"
          value={totalBebas}
        />

        <SummaryCard
          icon={<Wallet size={18} />}
          label="Total Ganti Rugi ROW"
          value={formatRupiah(totalNominalKompensasi)}
        />

        <SummaryCard
          icon={<Wallet size={18} />}
          label="Sudah Dibayarkan"
          value={formatRupiah(totalSudahDibayarkan)}
          tone="green"
        />
      </div>

      {/* Tabel */}
      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
        <div className="flex flex-col gap-3 border-b border-slate-100 p-4 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <h3 className="text-sm font-semibold text-slate-800">
              Daftar Bidang Kompensasi ROW
            </h3>
            <p className="mt-1 text-xs text-slate-500">
              Data bidang berdasarkan span pada proyek yang dipilih.
            </p>
          </div>

          <div className="flex flex-col gap-2 sm:flex-row">
            <ImportDataBidangExcel data={data} onChange={onChange} />

            <button
              type="button"
              onClick={openAddForm}
              className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#0875D1] px-3 py-2 text-xs font-semibold text-white transition hover:bg-[#0665B7]"
            >
              <Plus size={15} />
              Tambah Bidang
            </button>
          </div>
        </div>

        {/* Pencarian dan filter */}
        <div className="flex flex-col gap-3 border-b border-slate-100 p-4 sm:flex-row">
          <div className="relative flex-1">
            <Search
              size={16}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
            />
            <input
              type="text"
              value={keyword}
              onChange={(event) => setKeyword(event.target.value)}
              placeholder="Cari span, nomor bidang, pemilik, atau lokasi..."
              className="w-full rounded-lg border border-slate-200 py-2 pl-9 pr-3 text-xs outline-none transition focus:border-[#0875D1]"
            />
          </div>

          <select
            value={filterStatus}
            onChange={(event) => setFilterStatus(event.target.value)}
            className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs text-slate-600 outline-none focus:border-[#0875D1]"
          >
            <option value="Semua">Semua Status</option>
            {STATUS_OPTIONS.map((status) => (
              <option key={status} value={status}>
                {status}
              </option>
            ))}
          </select>
        </div>

        {/* Isi tabel */}
        <div className="overflow-x-auto">
          <table className="w-full min-w-[1120px] table-fixed text-left">
            <thead className="bg-slate-50">
              <tr className="text-[10px] font-semibold uppercase tracking-wide text-slate-500">
                <th className="w-[55px] px-4 py-3">No.</th>
                <th className="w-[190px] px-4 py-3">Span / No. Bidang</th>
                <th className="w-[180px] px-4 py-3">Nama Pemilik</th>
                <th className="w-[180px] px-4 py-3">Lokasi</th>
                <th className="w-[105px] px-4 py-3">Luas</th>
                <th className="w-[125px] px-4 py-3">Status</th>
                <th className="w-[190px] px-4 py-3">Nominal Kompensasi</th>
                <th className="w-[95px] px-2 py-3 text-center">Aksi</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-slate-100">
              {filteredData.map((item, index) => (
                <tr
                  key={item.id}
                  className="text-xs text-slate-600 transition hover:bg-slate-50/70"
                >
                  <td className="px-4 py-3">{index + 1}</td>

                  <td className="px-4 py-3">
                    <p className="break-words font-semibold text-slate-800">
                      {item.NamaGrup || "-"}
                    </p>
                    <p className="mt-1 text-[11px] text-slate-400">
                      Bidang {item.NoBidang || "-"}
                    </p>
                  </td>

                  <td className="break-words px-4 py-3 font-medium text-slate-700">
                    {item.Pemilik || "-"}
                  </td>

                  <td className="break-words px-4 py-3">
                    <p>{item.Desa || "-"}</p>
                    <p className="mt-1 text-[11px] text-slate-400">
                      {item.Kecamatan || "-"}, {item.Kabupaten || "-"}
                    </p>
                  </td>

                  <td className="px-4 py-3 tabular-nums">
                    {formatAngka(item.Luas)} m²
                  </td>

                  <td className="px-4 py-3">
                    <span
                      className={`inline-flex whitespace-nowrap rounded-full px-2.5 py-1 text-[10px] font-semibold ${statusStyle(
                        item.Status,
                      )}`}
                    >
                      {item.Status || "Belum Sepakat"}
                    </span>
                  </td>

                  <td className="break-words px-4 py-3 tabular-nums">
                    Rp {formatAngka(item.NominalKompensasi)}
                  </td>

                  <td className="px-2 py-3">
                    <div className="flex items-center justify-center gap-1">
                      <button
                        type="button"
                        onClick={() => openEditForm(item)}
                        title="Edit bidang"
                        aria-label={`Edit bidang ${item.NoBidang || ""}`}
                        className="rounded-md p-2 text-slate-400 transition hover:bg-blue-50 hover:text-[#0875D1]"
                      >
                        <Pencil size={15} />
                      </button>

                      <button
                        type="button"
                        onClick={() => setDeletingItem(item)}
                        title="Hapus bidang"
                        aria-label={`Hapus bidang ${item.NoBidang || ""}`}
                        className="rounded-md p-2 text-slate-400 transition hover:bg-red-50 hover:text-red-600"
                      >
                        <Trash2 size={15} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}

              {filteredData.length === 0 && (
                <tr>
                  <td
                    colSpan="8"
                    className="px-4 py-12 text-center text-xs text-slate-400"
                  >
                    Tidak ada data bidang yang sesuai.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        <div className="border-t border-slate-100 px-4 py-3 text-[11px] text-slate-400">
          Menampilkan {filteredData.length} dari {data.length} bidang.
        </div>
      </div>

      {/* Modal tambah / edit */}
      {showForm &&
        createPortal(
          <div
            className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-slate-900/50 p-4 backdrop-blur-[2px]"
            onMouseDown={(event) => {
              if (event.target === event.currentTarget) closeForm();
            }}
          >
            <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-xl bg-white shadow-xl">
              <div className="flex items-center justify-between border-b border-slate-100 p-4">
                <div>
                  <h3 className="text-sm font-bold text-slate-800">
                    {editingId
                      ? "Edit Data Bidang ROW"
                      : "Tambah Data Bidang ROW"}
                  </h3>
                  <p className="mt-1 text-xs text-slate-500">
                    Lengkapi informasi bidang pada span terkait.
                  </p>
                </div>

                <button
                  type="button"
                  onClick={closeForm}
                  className="rounded-lg p-2 text-slate-400 hover:bg-slate-100"
                >
                  <X size={18} />
                </button>
              </div>

              <form onSubmit={handleSubmit} className="space-y-4 p-4">
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <FormField label="Nama Span *">
                    <input
                      required
                      value={form.NamaGrup}
                      onChange={(e) => updateForm("NamaGrup", e.target.value)}
                      placeholder="Contoh: Span T3-T4"
                      className="form-input"
                    />
                  </FormField>

                  <FormField label="Nomor Bidang *">
                    <input
                      required
                      value={form.NoBidang}
                      onChange={(e) => updateForm("NoBidang", e.target.value)}
                      placeholder="Contoh: R-014"
                      className="form-input"
                    />
                  </FormField>

                  <FormField label="Nama Pemilik *">
                    <input
                      required
                      value={form.Pemilik}
                      onChange={(e) => updateForm("Pemilik", e.target.value)}
                      placeholder="Masukkan nama pemilik"
                      className="form-input"
                    />
                  </FormField>

                  <FormField label="Luas (m²)">
                    <input
                      type="text"
                      inputMode="decimal"
                      value={form.Luas}
                      onChange={(e) => updateForm("Luas", e.target.value)}
                      className="form-input"
                    />
                  </FormField>

                  <FormField label="Status Kompensasi">
                    <select
                      value={form.Status}
                      onChange={(e) => updateForm("Status", e.target.value)}
                      className="form-input"
                    >
                      {STATUS_OPTIONS.map((status) => (
                        <option key={status} value={status}>
                          {status}
                        </option>
                      ))}
                    </select>
                  </FormField>

                  <FormField label="Alas Hak">
                    <input
                      value={form.AlasHak}
                      onChange={(e) => updateForm("AlasHak", e.target.value)}
                      placeholder="Contoh: Sertifikat Hak Milik"
                      className="form-input"
                    />
                  </FormField>

                  <FormField label="Desa">
                    <input
                      value={form.Desa}
                      onChange={(e) => updateForm("Desa", e.target.value)}
                      className="form-input"
                    />
                  </FormField>

                  <FormField label="Kecamatan">
                    <input
                      value={form.Kecamatan}
                      onChange={(e) => updateForm("Kecamatan", e.target.value)}
                      className="form-input"
                    />
                  </FormField>

                  <FormField label="Kabupaten">
                    <input
                      value={form.Kabupaten}
                      onChange={(e) => updateForm("Kabupaten", e.target.value)}
                      className="form-input"
                    />
                  </FormField>

                  <FormField label="Nominal Kompensasi (Rp)">
                    <input
                      type="number"
                      min="0"
                      value={form.NominalKompensasi}
                      onChange={(e) =>
                        updateForm("NominalKompensasi", e.target.value)
                      }
                      className="form-input"
                    />
                  </FormField>

                  <FormField label="Status Sertifikasi">
                    <select
                      value={form.SertiStatus}
                      onChange={(e) =>
                        updateForm("SertiStatus", e.target.value)
                      }
                      className="form-input"
                    >
                      {SERTI_OPTIONS.map((status) => (
                        <option key={status} value={status}>
                          {status}
                        </option>
                      ))}
                    </select>
                  </FormField>
                </div>

                <div className="flex justify-end gap-2 border-t border-slate-100 pt-4">
                  <button
                    type="button"
                    onClick={closeForm}
                    className="rounded-lg border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-50"
                  >
                    Batal
                  </button>

                  <button
                    type="submit"
                    className="rounded-lg bg-[#0875D1] px-4 py-2 text-xs font-semibold text-white hover:bg-[#0665B7]"
                  >
                    {editingId ? "Simpan Perubahan" : "Simpan Bidang"}
                  </button>
                </div>
              </form>
            </div>
          </div>,
          document.body,
        )}

      {/* Popup konfirmasi hapus */}
      {deletingItem &&
        createPortal(
          <div
            className="fixed inset-0 z-[10000] flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-[2px]"
            onMouseDown={(event) => {
              if (event.target === event.currentTarget) {
                setDeletingItem(null);
              }
            }}
          >
            <div
              role="alertdialog"
              aria-modal="true"
              aria-labelledby="delete-row-title"
              className="w-full max-w-sm rounded-xl bg-white p-5 shadow-2xl"
            >
              <h3
                id="delete-row-title"
                className="text-sm font-bold text-slate-800"
              >
                Hapus Data Bidang?
              </h3>

              <p className="mt-2 text-xs leading-relaxed text-slate-500">
                Data bidang{" "}
                <span className="font-semibold text-slate-700">
                  {deletingItem.NoBidang}
                </span>{" "}
                pada span{" "}
                <span className="font-semibold text-slate-700">
                  {deletingItem.NamaGrup}
                </span>{" "}
                akan dihapus secara permanen. Apakah Anda yakin?
              </p>

              <div className="mt-5 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setDeletingItem(null)}
                  className="rounded-lg border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-600 transition hover:bg-slate-50"
                >
                  Batal
                </button>

                <button
                  type="button"
                  onClick={confirmDelete}
                  className="rounded-lg bg-red-600 px-4 py-2 text-xs font-semibold text-white transition hover:bg-red-700"
                >
                  Ya, Hapus
                </button>
              </div>
            </div>
          </div>,
          document.body,
        )}
    </section>
  );
}

function SummaryCard({ icon, label, value, tone = "blue" }) {
  const toneStyle = {
    blue: {
      icon: "bg-blue-50 text-[#0875D1]",
      value: "text-slate-800",
    },
    green: {
      icon: "bg-green-50 text-green-600",
      value: "text-green-600",
    },
    amber: {
      icon: "bg-amber-50 text-amber-600",
      value: "text-amber-600",
    },
  };

  const style = toneStyle[tone] || toneStyle.blue;

  return (
    <div className="flex h-full min-h-[76px] min-w-0 items-center gap-2 rounded-xl border border-slate-200 bg-white p-3">
      <div
        className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-lg ${style.icon}`}
      >
        {icon}
      </div>

      <div className="min-w-0 flex-1">
        <p className="line-clamp-2 min-h-[28px] text-[11px] leading-3.5 text-slate-500">
          {label}
        </p>
        <p
          className={`mt-1 break-words text-sm font-bold tabular-nums ${style.value}`}
        >
          {value}
        </p>
      </div>
    </div>
  );
}

function FormField({ label, children }) {
  return (
    <label className="block space-y-1.5">
      <span className="text-[11px] font-semibold text-slate-600">{label}</span>
      {children}
    </label>
  );
}
