
import { useEffect, useMemo, useState } from "react";
import { createPortal } from "react-dom";
import {
  Plus,
  Search,
  FileText,
  ExternalLink,
  Pencil,
  Trash2,
  X,
  FolderOpen,
  CheckCircle2,
  AlertCircle,
} from "lucide-react";

import { butuhEvidenTahapan } from "../../data-dumy/datadumyperizinan";
import { useNotifikasi } from "../notifikasi/NotifikasiProvider";

const FORM_AWAL = {
  NamaDokumen: "",
  Link: "",
  Catatan: "",
  Author: "",
};


const normalisasiLink = (value) => {
  const link = value.trim();
  if (!link) return "";
  return /^https?:\/\//i.test(link) ? link : `https://${link}`;
};

export default function EvidenPerizinan({ izin, onChangeIzin }) {
  const { tampilkanNotifikasi } = useNotifikasi();

  const [selectedStageId, setSelectedStageId] = useState("");
  const [searchTerm, setSearchTerm] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [deletingItem, setDeletingItem] = useState(null);
  const [formData, setFormData] = useState(FORM_AWAL);
  const [formError, setFormError] = useState("");

  useEffect(() => {
    const tahapan = izin?.tahapan || [];

    if (!tahapan.length) {
      setSelectedStageId("");
      return;
    }

    setSelectedStageId(tahapan[0].id);
    setSearchTerm("");
    setShowForm(false);
    setEditingItem(null);
    setDeletingItem(null);
  }, [izin?.id]);

  const selectedTahapan = useMemo(
    () =>
      izin?.tahapan?.find((item) => item.id === selectedStageId) || null,
    [izin, selectedStageId]
  );

  const daftarEviden = selectedTahapan?.eviden || [];

  const totalEviden = (izin?.tahapan || []).reduce(
    (total, tahap) => total + (tahap.eviden?.length || 0),
    0
  );

  const evidenDitampilkan = daftarEviden.filter((item) => {
    const keyword = searchTerm.toLowerCase();

    return (
      item.NamaDokumen?.toLowerCase().includes(keyword) ||
      item.Catatan?.toLowerCase().includes(keyword) ||
      item.Author?.toLowerCase().includes(keyword)
    );
  });

  const updateEviden = (nextEviden) => {
    if (!izin || !selectedTahapan) return;

    const nextIzin = {
      ...izin,
      tahapan: izin.tahapan.map((tahap) =>
        tahap.id === selectedTahapan.id
          ? { ...tahap, eviden: nextEviden }
          : tahap
      ),
      updatedAt: new Date().toISOString().slice(0, 10),
    };

    onChangeIzin?.(nextIzin);
  };

  const bukaTambah = () => {
    setEditingItem(null);
    setFormData(FORM_AWAL);
    setFormError("");
    setShowForm(true);
  };

  const bukaEdit = (item) => {
    setEditingItem(item);
    setFormData({
      NamaDokumen: item.NamaDokumen || "",
      Link: item.Link || "",
      Catatan: item.Catatan || "",
      Author: item.Author || "",
    });
    setFormError("");
    setShowForm(true);
  };

  const tutupForm = () => {
    setShowForm(false);
    setEditingItem(null);
    setFormData(FORM_AWAL);
    setFormError("");
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    setFormError("");

    if (!formData.NamaDokumen.trim()) {
      setFormError("Nama dokumen wajib diisi.");
      return;
    }

    if (!formData.Link.trim()) {
      setFormError("Link dokumen wajib diisi.");
      return;
    }

    if (!formData.Author.trim()) {
      setFormError("Nama pengunggah wajib diisi.");
      return;
    }

    const link = normalisasiLink(formData.Link);

    try {
      const parsed = new URL(link);

      if (!["http:", "https:"].includes(parsed.protocol)) {
        setFormError("Link harus menggunakan HTTP atau HTTPS.");
        return;
      }
    } catch {
      setFormError("Format link dokumen tidak valid.");
      return;
    }

    const payload = {
      id: editingItem?.id || `EVD-IZIN-${Date.now()}`,
      NamaDokumen: formData.NamaDokumen.trim(),
      Link: link,
      Catatan: formData.Catatan.trim(),
      Author: formData.Author.trim(),
    };

    const nextEviden = editingItem
      ? daftarEviden.map((item) =>
          item.id === editingItem.id ? payload : item
        )
      : [...daftarEviden, payload];

    updateEviden(nextEviden);
    tampilkanNotifikasi(editingItem ? "simpan" : "tambah");
    tutupForm();
  };

  const konfirmasiHapus = () => {
    if (!deletingItem) return;

    updateEviden(
      daftarEviden.filter((item) => item.id !== deletingItem.id)
    );

    tampilkanNotifikasi("hapus");
    setDeletingItem(null);
  };

  if (!izin) {
    return (
      <EmptyState
        title="Pilih jenis izin terlebih dahulu"
        description="Pilih jenis izin pada card Monitoring Perizinan di atas."
      />
    );
  }

  return (
    <>
      <div className="space-y-4">
        {/* RINGKASAN IZIN */}
        <section className="flex flex-col gap-3 rounded-xl border border-slate-200 bg-white p-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-wide text-[#0875D1]">
              Jenis Izin Terpilih
            </p>
            <h3 className="mt-1 text-sm font-semibold text-slate-800">
              {izin.jenisIzin}
            </h3>
            <p className="mt-1 text-xs text-slate-500">
              Pilih tahapan untuk melihat dan mengelola dokumen pendukung.
            </p>
          </div>

          <div className="rounded-lg bg-blue-50 px-4 py-2.5">
            <p className="text-[10px] text-blue-600">Total Eviden</p>
            <p className="mt-0.5 text-lg font-bold tabular-nums text-blue-800">
              {totalEviden} <span className="text-xs font-medium">dokumen</span>
            </p>
          </div>
        </section>

        <div className="grid grid-cols-1 gap-4 xl:grid-cols-[300px_minmax(0,1fr)]">
          {/* DAFTAR TAHAPAN */}
          <section className="overflow-hidden rounded-xl border border-slate-200 bg-white">
            <div className="border-b border-slate-100 px-4 py-4">
              <h3 className="text-sm font-semibold text-slate-800">
                Tahapan {izin.jenisIzin}
              </h3>
              <p className="mt-1 text-xs text-slate-500">
                {izin.tahapan?.length || 0} tahapan proses
              </p>
            </div>

            <div className="max-h-[620px] space-y-1 overflow-y-auto p-3">
              {(izin.tahapan || []).map((tahap, index) => {
                const aktif = tahap.id === selectedStageId;
                const jumlah = tahap.eviden?.length || 0;
                const wajib = butuhEvidenTahapan(tahap.nama);

                return (
                  <button
                    key={tahap.id}
                    type="button"
                    onClick={() => {
                      setSelectedStageId(tahap.id);
                      setSearchTerm("");
                    }}
                    className={`flex w-full items-start gap-3 rounded-lg px-3 py-3 text-left transition ${
                      aktif
                        ? "bg-blue-50 ring-1 ring-blue-100"
                        : "hover:bg-slate-50"
                    }`}
                  >
                    <span
                      className={`mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-xs font-semibold ${
                        jumlah
                          ? "bg-emerald-100 text-emerald-700"
                          : aktif
                            ? "bg-[#0875D1] text-white"
                            : "bg-slate-100 text-slate-500"
                      }`}
                    >
                      {jumlah ? <CheckCircle2 size={16} /> : index + 1}
                    </span>

                    <span className="min-w-0 flex-1">
                      <span
                        className={`block text-xs font-semibold leading-relaxed ${
                          aktif ? "text-blue-800" : "text-slate-700"
                        }`}
                      >
                        {tahap.nama}
                      </span>
                      <span className="mt-1 block text-[10px] text-slate-400">
                        {jumlah} dokumen · {wajib ? "Wajib eviden" : "Opsional"}
                      </span>
                    </span>
                  </button>
                );
              })}
            </div>
          </section>

          {/* DETAIL EVIDEN */}
          <section className="min-w-0 overflow-hidden rounded-xl border border-slate-200 bg-white">
            <div className="flex flex-col gap-3 border-b border-slate-100 px-4 py-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="min-w-0">
                <p className="text-[10px] font-semibold text-[#0875D1]">
                  {izin.jenisIzin}
                </p>
                <h3 className="mt-1 text-sm font-semibold leading-relaxed text-slate-800">
                  {selectedTahapan?.nama || "Pilih tahapan"}
                </h3>
                <p className="mt-1 text-xs text-slate-500">
                  Kelola dokumen pendukung tahapan ini.
                </p>
              </div>

              <button
                type="button"
                onClick={bukaTambah}
                disabled={!selectedTahapan}
                className="inline-flex shrink-0 items-center justify-center gap-2 rounded-lg bg-[#0875D1] px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
              >
                <Plus size={15} />
                Tambah Eviden
              </button>
            </div>

            {selectedTahapan &&
              !butuhEvidenTahapan(selectedTahapan.nama) && (
                <div className="mx-4 mt-4 flex items-start gap-2 rounded-lg border border-amber-200 bg-amber-50 px-3 py-3">
                  <AlertCircle
                    size={16}
                    className="mt-0.5 shrink-0 text-amber-600"
                  />
                  <p className="text-xs leading-relaxed text-amber-800">
                    Eviden pada tahapan ini bersifat opsional sesuai ketentuan
                    proses Perizinan.
                  </p>
                </div>
              )}

            <div className="border-b border-slate-100 p-4">
              <div className="relative max-w-md">
                <Search
                  size={16}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                />
                <input
                  value={searchTerm}
                  onChange={(event) => setSearchTerm(event.target.value)}
                  placeholder="Cari nama dokumen, catatan, atau pengunggah..."
                  className="w-full rounded-lg border border-slate-200 py-2.5 pl-9 pr-3 text-xs outline-none transition focus:border-blue-400 focus:ring-2 focus:ring-blue-100"
                />
              </div>
            </div>

            <div className="p-4">
              {evidenDitampilkan.length ? (
                <div className="space-y-3">
                  {evidenDitampilkan.map((item) => (
                    <article
                      key={item.id}
                      className="flex flex-col gap-3 rounded-xl border border-slate-200 p-4 transition hover:border-blue-200 sm:flex-row sm:items-start sm:justify-between"
                    >
                      <div className="flex min-w-0 gap-3">
                        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-blue-50 text-blue-700">
                          <FileText size={19} />
                        </div>

                        <div className="min-w-0">
                          <h4 className="break-words text-sm font-semibold text-slate-800">
                            {item.NamaDokumen}
                          </h4>

                          {item.Catatan && (
                            <p className="mt-1 break-words text-xs leading-relaxed text-slate-500">
                              {item.Catatan}
                            </p>
                          )}

                          <p className="mt-2 text-[10px] text-slate-400">
                            Diunggah oleh: {item.Author || "-"}
                          </p>

                          <a
                            href={item.Link}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="mt-2 inline-flex max-w-full items-center gap-1.5 break-all text-xs font-semibold text-blue-700 hover:text-blue-900"
                          >
                            Buka dokumen <ExternalLink size={13} />
                          </a>
                        </div>
                      </div>

                      <div className="flex shrink-0 gap-2 sm:flex-col">
                        <button
                          type="button"
                          onClick={() => bukaEdit(item)}
                          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-2 text-[11px] font-medium text-slate-600 transition hover:bg-slate-50"
                        >
                          <Pencil size={13} /> Edit
                        </button>

                        <button
                          type="button"
                          onClick={() => setDeletingItem(item)}
                          className="inline-flex items-center gap-1.5 rounded-lg border border-red-100 px-3 py-2 text-[11px] font-medium text-red-600 transition hover:bg-red-50"
                        >
                          <Trash2 size={13} /> Hapus
                        </button>
                      </div>
                    </article>
                  ))}
                </div>
              ) : (
                <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-slate-200 px-5 py-12 text-center">
                  <FolderOpen size={28} className="mb-3 text-slate-300" />
                  <h4 className="text-sm font-semibold text-slate-700">
                    {searchTerm ? "Eviden tidak ditemukan" : "Belum ada eviden"}
                  </h4>
                  <p className="mt-1 max-w-sm text-xs leading-relaxed text-slate-500">
                    {searchTerm
                      ? "Coba gunakan kata kunci pencarian yang berbeda."
                      : "Belum ada dokumen yang ditambahkan pada tahapan ini."}
                  </p>

                  {!searchTerm && (
                    <button
                      type="button"
                      onClick={bukaTambah}
                      className="mt-4 inline-flex items-center gap-2 text-xs font-semibold text-blue-700 hover:text-blue-900"
                    >
                      <Plus size={15} /> Tambahkan eviden pertama
                    </button>
                  )}
                </div>
              )}
            </div>
          </section>
        </div>
      </div>

      {/* MODAL TAMBAH / EDIT */}
      {showForm &&
        createPortal(
          <div
            className="fixed inset-0 z-[11000] flex items-center justify-center overflow-y-auto bg-slate-900/50 p-4 backdrop-blur-[8px]"
            style={{
              position: "fixed",
              inset: 0,
              width: "100vw",
              height: "100dvh",
              minHeight: "100vh",
              backdropFilter: "blur(8px)",
              WebkitBackdropFilter: "blur(8px)",
            }}
            onMouseDown={(event) =>
              event.target === event.currentTarget && tutupForm()
            }
          >
            <div className="my-auto w-full max-w-lg rounded-2xl bg-white shadow-xl">
              <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
                <div>
                  <h3 className="text-sm font-semibold text-slate-800">
                    {editingItem ? "Edit Eviden" : "Tambah Eviden"}
                  </h3>
                  <p className="mt-1 text-[10px] text-slate-500">
                    {izin.jenisIzin} · {selectedTahapan?.nama}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={tutupForm}
                  aria-label="Tutup"
                  className="rounded-lg p-2 text-slate-400 transition hover:bg-slate-100"
                >
                  <X size={18} />
                </button>
              </div>

              <form onSubmit={handleSubmit} className="space-y-4 p-5">
                {[
                  ["NamaDokumen", "Nama Dokumen", "Contoh: Surat Persetujuan Teknis"],
                  ["Link", "Link Dokumen", "https://drive.google.com/..."],
                  ["Author", "Nama Pengunggah", "Nama PIC atau tim"],
                ].map(([name, label, placeholder]) => (
                  <div key={name}>
                    <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                      {label} <span className="text-red-500">*</span>
                    </label>
                    <input
                      name={name}
                      value={formData[name]}
                      onChange={(event) =>
                        setFormData((prev) => ({
                          ...prev,
                          [name]: event.target.value,
                        }))
                      }
                      placeholder={placeholder}
                      className="w-full rounded-lg border border-slate-200 px-3 py-2.5 text-xs outline-none transition focus:border-blue-400 focus:ring-2 focus:ring-blue-100"
                    />
                  </div>
                ))}

                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                    Catatan
                  </label>
                  <textarea
                    name="Catatan"
                    rows={3}
                    value={formData.Catatan}
                    onChange={(event) =>
                      setFormData((prev) => ({
                        ...prev,
                        Catatan: event.target.value,
                      }))
                    }
                    placeholder="Keterangan tambahan dokumen..."
                    className="w-full resize-y rounded-lg border border-slate-200 px-3 py-2.5 text-xs outline-none transition focus:border-blue-400 focus:ring-2 focus:ring-blue-100"
                  />
                </div>

                {formError && (
                  <p className="rounded-lg bg-red-50 px-3 py-2 text-xs text-red-600">
                    {formError}
                  </p>
                )}

                <div className="flex flex-col-reverse gap-2 border-t border-slate-100 pt-4 sm:flex-row sm:justify-end">
                  <button
                    type="button"
                    onClick={tutupForm}
                    className="rounded-lg border border-slate-200 px-4 py-2.5 text-xs font-semibold text-slate-600 hover:bg-slate-50"
                  >
                    Batal
                  </button>
                  <button
                    type="submit"
                    className="rounded-lg bg-[#0875D1] px-5 py-2.5 text-xs font-semibold text-white transition hover:bg-blue-700"
                  >
                    Simpan Eviden
                  </button>
                </div>
              </form>
            </div>
          </div>,
          document.body
        )}

      {/* MODAL HAPUS */}
      {deletingItem &&
        createPortal(
          <div
            className="fixed inset-0 z-[11001] flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-[8px]"
            style={{
              position: "fixed",
              inset: 0,
              width: "100vw",
              height: "100dvh",
              minHeight: "100vh",
              backdropFilter: "blur(8px)",
              WebkitBackdropFilter: "blur(8px)",
            }}
            onMouseDown={(event) =>
              event.target === event.currentTarget && setDeletingItem(null)
            }
          >
            <div
              role="alertdialog"
              aria-modal="true"
              className="w-full max-w-sm rounded-2xl bg-white p-6 shadow-xl"
            >
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-red-50 text-red-600">
                <Trash2 size={22} />
              </div>

              <h3 className="mt-4 text-center text-sm font-semibold text-slate-800">
                Hapus Eviden?
              </h3>

              <p className="mt-2 text-center text-xs leading-relaxed text-slate-500">
                Dokumen <strong>{deletingItem.NamaDokumen}</strong> akan dihapus
                dari tahapan ini.
              </p>

              <div className="mt-6 flex gap-2">
                <button
                  type="button"
                  onClick={() => setDeletingItem(null)}
                  className="flex-1 rounded-lg border border-slate-200 px-4 py-2.5 text-xs font-semibold text-slate-600 hover:bg-slate-50"
                >
                  Batal
                </button>
                <button
                  type="button"
                  onClick={konfirmasiHapus}
                  className="flex-1 rounded-lg bg-red-600 px-4 py-2.5 text-xs font-semibold text-white hover:bg-red-700"
                >
                  Ya, Hapus
                </button>
              </div>
            </div>
          </div>,
          document.body
        )}
    </>
  );
}

function EmptyState({ title, description }) {
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-8 text-center">
      <FolderOpen className="mx-auto mb-3 h-9 w-9 text-slate-300" />
      <p className="text-sm font-semibold text-slate-700">{title}</p>
      <p className="mt-1 text-xs text-slate-500">{description}</p>
    </div>
  );
}
