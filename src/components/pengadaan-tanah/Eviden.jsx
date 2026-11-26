import { useNotifikasi } from "../notifikasi/NotifikasiProvider";

import { useEffect, useMemo, useState } from "react";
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

const FORM_AWAL = {
  NamaDokumen: "",
  Link: "",
  Catatan: "",
  Author: "",
};

const Eviden = ({ tahapan = [], onChange }) => {
  const [selectedStageId, setSelectedStageId] = useState(
    tahapan[0]?.id ?? null
  );
  const { tampilkanNotifikasi } = useNotifikasi();
  const [searchTerm, setSearchTerm] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [deletingItem, setDeletingItem] = useState(null);
  const [formData, setFormData] = useState(FORM_AWAL);
  const [formError, setFormError] = useState("");

  // Memastikan tahapan terpilih tetap tersedia
  useEffect(() => {
    if (!tahapan.length) {
      setSelectedStageId(null);
      return;
    }

    const selectedExists = tahapan.some(
      (item) => item.id === selectedStageId
    );

    if (!selectedExists) {
      setSelectedStageId(tahapan[0].id);
    }
  }, [tahapan, selectedStageId]);

  // Mengambil tahapan yang sedang dipilih
  const selectedTahapan = useMemo(
    () => tahapan.find((item) => item.id === selectedStageId),
    [tahapan, selectedStageId]
  );

  const daftarEviden = selectedTahapan?.eviden ?? [];

  // Menghitung seluruh eviden
  const totalEviden = tahapan.reduce(
    (total, item) => total + (item.eviden?.length ?? 0),
    0
  );

  // Pencarian dokumen
  const evidenDitampilkan = daftarEviden.filter((item) => {
    const keyword = searchTerm.toLowerCase();

    return (
      item.NamaDokumen?.toLowerCase().includes(keyword) ||
      item.Catatan?.toLowerCase().includes(keyword) ||
      item.Author?.toLowerCase().includes(keyword)
    );
  });

  // Membuka form tambah
  const handleOpenAdd = () => {
    setEditingItem(null);
    setFormData(FORM_AWAL);
    setFormError("");
    setShowForm(true);
  };

  // Membuka form edit
  const handleOpenEdit = (item) => {
    setEditingItem(item);

    setFormData({
      NamaDokumen: item.NamaDokumen ?? "",
      Link: item.Link ?? "",
      Catatan: item.Catatan ?? "",
      Author: item.Author ?? "",
    });

    setFormError("");
    setShowForm(true);
  };

  // Menutup form
  const handleCloseForm = () => {
    setShowForm(false);
    setEditingItem(null);
    setFormData(FORM_AWAL);
    setFormError("");
  };

  // Mengubah input form
  const handleFormChange = (event) => {
    const { name, value } = event.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  // Menormalkan link
  const normalizeLink = (value) => {
    const trimmedValue = value.trim();

    if (!trimmedValue) return "";

    return /^https?:\/\//i.test(trimmedValue)
      ? trimmedValue
      : `https://${trimmedValue}`;
  };

  // Menyimpan eviden
  const handleSubmit = (event) => {
    event.preventDefault();
    setFormError("");

    if (!formData.NamaDokumen.trim()) {
      setFormError("Nama dokumen harus diisi.");
      return;
    }

    if (!formData.Link.trim()) {
      setFormError("Link dokumen harus diisi.");
      return;
    }

    if (!formData.Author.trim()) {
      setFormError("Nama author harus diisi.");
      return;
    }

    const normalizedLink = normalizeLink(formData.Link);

    try {
      const parsedLink = new URL(normalizedLink);

      if (!["http:", "https:"].includes(parsedLink.protocol)) {
        setFormError("Link harus menggunakan alamat HTTP atau HTTPS.");
        return;
      }
    } catch {
      setFormError("Format link dokumen tidak valid.");
      return;
    }

    if (!selectedTahapan) return;

    let nextEviden;

    if (editingItem) {
      nextEviden = daftarEviden.map((item) =>
        item.id === editingItem.id
          ? {
              ...item,
              NamaDokumen: formData.NamaDokumen.trim(),
              Link: normalizedLink,
              Catatan: formData.Catatan.trim(),
              Author: formData.Author.trim(),
            }
          : item
      );
    } else {
      const newItem = {
        id: `EVD-${Date.now()}`,
        NamaDokumen: formData.NamaDokumen.trim(),
        Link: normalizedLink,
        Catatan: formData.Catatan.trim(),
        Author: formData.Author.trim(),
      };

      nextEviden = [...daftarEviden, newItem];
    }

    onChange?.(selectedTahapan.id, nextEviden);
    tampilkanNotifikasi(editingItem ? "simpan" : "tambah");
    handleCloseForm();
  };

  // Konfirmasi hapus eviden
  const handleConfirmDelete = () => {
    if (!selectedTahapan || !deletingItem) return;

    const nextEviden = daftarEviden.filter(
      (item) => item.id !== deletingItem.id
    );

    onChange?.(selectedTahapan.id, nextEviden);
    tampilkanNotifikasi("hapus");
    setDeletingItem(null);
  };

  // Membatalkan penghapusan
  const handleCancelDelete = () => {
    setDeletingItem(null);
  };

  // Konfigurasi status tahapan
  const getStatusTahapan = (status) => {
    if (status === "completed") {
      return {
        label: "Selesai",
        className: "bg-emerald-50 text-emerald-700",
      };
    }

    if (status === "in-progress") {
      return {
        label: "Berjalan",
        className: "bg-sky-50 text-sky-700",
      };
    }

    return {
      label: "Belum dimulai",
      className: "bg-slate-100 text-slate-500",
    };
  };

  if (!tahapan.length) {
    return (
      <div className="rounded-xl border border-slate-200 bg-white p-8 text-center">
        <FolderOpen className="mx-auto mb-3 h-9 w-9 text-slate-300" />

        <p className="font-medium text-slate-700">
          Data tahapan belum tersedia
        </p>

        <p className="mt-1 text-sm text-slate-500">
          Silakan pilih proyek terlebih dahulu.
        </p>
      </div>
    );
  }

  return (
    <>
      <div className="grid grid-cols-1 gap-5 xl:grid-cols-[300px_minmax(0,1fr)]">

        {/* =====================================
            PANEL DAFTAR TAHAPAN
        ====================================== */}
        <section className="overflow-hidden rounded-xl border border-slate-200 bg-white">

          <div className="border-b border-slate-100 px-5 py-4">
            <h3 className="font-semibold text-slate-800">
              Tahapan Pengadaan Tanah
            </h3>

            <p className="mt-1 text-sm text-slate-500">
              Pilih tahapan untuk melihat eviden.
            </p>
          </div>

          <div className="space-y-1 p-3">
            {tahapan.map((item, index) => {
              const isActive = item.id === selectedStageId;
              const jumlahEviden = item.eviden?.length ?? 0;
              const sudahAdaEviden = jumlahEviden > 0;
              const status = getStatusTahapan(item.status);

              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    setSelectedStageId(item.id);
                    setSearchTerm("");
                  }}
                  className={`flex w-full items-center gap-3 rounded-lg px-3 py-3 text-left transition ${
                    isActive
                      ? "bg-sky-50 ring-1 ring-sky-100"
                      : "hover:bg-slate-50"
                  }`}
                >
                  {/* Indikator eviden */}
                  <span
                    className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-xs font-semibold ${
                      sudahAdaEviden
                        ? "bg-emerald-100 text-emerald-700"
                        : isActive
                          ? "bg-sky-600 text-white"
                          : "bg-slate-100 text-slate-500"
                    }`}
                  >
                    {sudahAdaEviden ? (
                      <CheckCircle2 size={18} />
                    ) : (
                      index + 1
                    )}
                  </span>

                  {/* Informasi tahapan */}
                  <span className="min-w-0 flex-1">
                    <span
                      className={`block text-sm font-medium ${
                        isActive
                          ? "text-sky-800"
                          : "text-slate-700"
                      }`}
                    >
                      {item.nama}
                    </span>

                    <span className="mt-1 block text-xs text-slate-400">
                      {jumlahEviden} dokumen
                    </span>
                  </span>

                  {isActive && (
                    <span className="h-2 w-2 shrink-0 rounded-full bg-sky-600" />
                  )}
                </button>
              );
            })}
          </div>

          <div className="border-t border-slate-100 bg-slate-50 px-5 py-4">
            <div className="flex items-center justify-between text-sm">
              <span className="text-slate-500">
                Total seluruh eviden
              </span>

              <span className="font-semibold text-slate-800">
                {totalEviden} dokumen
              </span>
            </div>
          </div>
        </section>

        {/* =====================================
            PANEL DETAIL EVIDEN
        ====================================== */}
        <section className="min-w-0 overflow-hidden rounded-xl border border-slate-200 bg-white">

          <div className="flex flex-col gap-4 border-b border-slate-100 px-5 py-5 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h3 className="text-lg font-semibold text-slate-800">
                  {selectedTahapan?.nama}
                </h3>

                {selectedTahapan && (
                  <span
                    className={`rounded-full px-2.5 py-1 text-xs font-medium ${
                      getStatusTahapan(selectedTahapan.status).className
                    }`}
                  >
                    {getStatusTahapan(selectedTahapan.status).label}
                  </span>
                )}
              </div>

              <p className="mt-1 text-sm text-slate-500">
                Kelola dokumen pendukung untuk tahapan ini.
              </p>
            </div>

            <button
              type="button"
              onClick={handleOpenAdd}
              className="inline-flex shrink-0 items-center justify-center gap-2 rounded-lg bg-[#0088B8] px-4 py-2.5 text-sm font-medium text-white transition hover:bg-[#006F98]"
            >
              <Plus size={17} />
              Tambah Eviden
            </button>
          </div>

          {/* Informasi eviden opsional */}
          {selectedTahapan?.nama === "Verifikasi UIP" && (
            <div className="mx-5 mt-5 flex items-start gap-3 rounded-lg border border-amber-200 bg-amber-50 px-4 py-3">
              <AlertCircle
                size={18}
                className="mt-0.5 shrink-0 text-amber-600"
              />

              <p className="text-sm leading-relaxed text-amber-800">
                Eviden pada tahap Verifikasi UIP bersifat opsional.
              </p>
            </div>
          )}

          {/* Pencarian */}
          <div className="border-b border-slate-100 p-5">
            <div className="relative max-w-md">
              <Search
                size={17}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
              />

              <input
                type="text"
                value={searchTerm}
                onChange={(event) => setSearchTerm(event.target.value)}
                placeholder="Cari nama dokumen, catatan, atau author..."
                className="w-full rounded-lg border border-slate-200 py-2.5 pl-10 pr-4 text-sm outline-none transition placeholder:text-slate-400 focus:border-sky-400 focus:ring-2 focus:ring-sky-100"
              />
            </div>
          </div>

          {/* Daftar dokumen */}
          <div className="p-5">
            {evidenDitampilkan.length > 0 ? (
              <div className="space-y-3">
                {evidenDitampilkan.map((item) => (
                  <article
                    key={item.id}
                    className="flex flex-col gap-4 rounded-xl border border-slate-200 p-4 transition hover:border-slate-300 sm:flex-row sm:items-start sm:justify-between"
                  >
                    <div className="flex min-w-0 gap-3">
                      <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-sky-50 text-sky-700">
                        <FileText size={21} />
                      </div>

                      <div className="min-w-0">
                        <h4 className="break-words font-semibold text-slate-800">
                          {item.NamaDokumen}
                        </h4>

                        {item.Catatan && (
                          <p className="mt-1 break-words text-sm leading-relaxed text-slate-500">
                            {item.Catatan}
                          </p>
                        )}

                        <p className="mt-2 text-xs text-slate-400">
                          Diunggah oleh: {item.Author}
                        </p>

                        <a
                          href={item.Link}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="mt-3 inline-flex max-w-full items-center gap-1.5 break-all text-sm font-medium text-sky-700 hover:text-sky-900"
                        >
                          Buka dokumen
                          <ExternalLink size={14} className="shrink-0" />
                        </a>
                      </div>
                    </div>

                    {/* Tombol aksi */}
                    <div className="flex shrink-0 items-center gap-2 sm:justify-end">
                      <button
                        type="button"
                        onClick={() => handleOpenEdit(item)}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-2 text-xs font-medium text-slate-600 transition hover:bg-slate-50"
                      >
                        <Pencil size={14} />
                        Edit
                      </button>

                      <button
                        type="button"
                        onClick={() => setDeletingItem(item)}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-red-100 px-3 py-2 text-xs font-medium text-red-600 transition hover:bg-red-50"
                      >
                        <Trash2 size={14} />
                        Hapus
                      </button>
                    </div>
                  </article>
                ))}
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-slate-200 px-5 py-12 text-center">
                <div className="mb-3 flex h-14 w-14 items-center justify-center rounded-full bg-slate-100 text-slate-400">
                  <FolderOpen size={25} />
                </div>

                <h4 className="font-medium text-slate-700">
                  {searchTerm
                    ? "Eviden tidak ditemukan"
                    : "Belum ada eviden"}
                </h4>

                <p className="mt-1 max-w-sm text-sm text-slate-500">
                  {searchTerm
                    ? "Coba gunakan kata kunci pencarian yang berbeda."
                    : "Belum ada dokumen yang ditambahkan pada tahapan ini."}
                </p>

                {!searchTerm && (
                  <button
                    type="button"
                    onClick={handleOpenAdd}
                    className="mt-4 inline-flex items-center gap-2 text-sm font-medium text-sky-700 hover:text-sky-900"
                  >
                    <Plus size={16} />
                    Tambahkan eviden pertama
                  </button>
                )}
              </div>
            )}
          </div>
        </section>
      </div>

      {/* =====================================
          MODAL TAMBAH / EDIT EVIDEN
      ====================================== */}
      {showForm && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-slate-900/50 p-4 backdrop-blur-[2px]"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              handleCloseForm();
            }
          }}
        >
          <div className="my-auto w-full max-w-lg rounded-2xl bg-white shadow-xl">

            <div className="flex items-center justify-between border-b border-slate-100 px-6 py-4">
              <div>
                <h3 className="font-semibold text-slate-800">
                  {editingItem ? "Edit Eviden" : "Tambah Eviden"}
                </h3>

                <p className="mt-1 text-xs text-slate-500">
                  Tahapan: {selectedTahapan?.nama}
                </p>
              </div>

              <button
                type="button"
                onClick={handleCloseForm}
                className="rounded-lg p-2 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
                aria-label="Tutup formulir"
              >
                <X size={19} />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4 p-6">

              <div>
                <label className="mb-1.5 block text-sm font-medium text-slate-700">
                  Nama Dokumen <span className="text-red-500">*</span>
                </label>

                <input
                  type="text"
                  name="NamaDokumen"
                  value={formData.NamaDokumen}
                  onChange={handleFormChange}
                  placeholder="Contoh: Berita Acara Sosialisasi"
                  className="w-full rounded-lg border border-slate-200 px-3.5 py-2.5 text-sm outline-none transition focus:border-sky-400 focus:ring-2 focus:ring-sky-100"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-sm font-medium text-slate-700">
                  Link Dokumen <span className="text-red-500">*</span>
                </label>

                <input
                  type="text"
                  name="Link"
                  value={formData.Link}
                  onChange={handleFormChange}
                  placeholder="https://drive.google.com/..."
                  className="w-full rounded-lg border border-slate-200 px-3.5 py-2.5 text-sm outline-none transition focus:border-sky-400 focus:ring-2 focus:ring-sky-100"
                />

                <p className="mt-1.5 text-xs text-slate-400">
                  Masukkan tautan dokumen yang dapat diakses.
                </p>
              </div>

              <div>
                <label className="mb-1.5 block text-sm font-medium text-slate-700">
                  Catatan
                </label>

                <textarea
                  name="Catatan"
                  value={formData.Catatan}
                  onChange={handleFormChange}
                  rows={3}
                  placeholder="Tambahkan keterangan dokumen jika diperlukan..."
                  className="w-full resize-y rounded-lg border border-slate-200 px-3.5 py-2.5 text-sm outline-none transition focus:border-sky-400 focus:ring-2 focus:ring-sky-100"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-sm font-medium text-slate-700">
                  Author <span className="text-red-500">*</span>
                </label>

                <input
                  type="text"
                  name="Author"
                  value={formData.Author}
                  onChange={handleFormChange}
                  placeholder="Nama pengunggah dokumen"
                  className="w-full rounded-lg border border-slate-200 px-3.5 py-2.5 text-sm outline-none transition focus:border-sky-400 focus:ring-2 focus:ring-sky-100"
                />
              </div>

              {formError && (
                <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-600">
                  {formError}
                </p>
              )}

              <div className="flex justify-end gap-2 border-t border-slate-100 pt-4">
                <button
                  type="button"
                  onClick={handleCloseForm}
                  className="rounded-lg border border-slate-200 px-4 py-2.5 text-sm font-medium text-slate-600 transition hover:bg-slate-50"
                >
                  Batal
                </button>

                <button
                  type="submit"
                  className="rounded-lg bg-[#0088B8] px-4 py-2.5 text-sm font-medium text-white transition hover:bg-[#006F98]"
                >
                  {editingItem ? "Simpan Perubahan" : "Simpan Eviden"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* =====================================
          POPUP KONFIRMASI HAPUS
      ====================================== */}
      {deletingItem && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-slate-900/50 p-4">
          <div
            role="alertdialog"
            aria-modal="true"
            aria-labelledby="hapus-eviden-title"
            className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl"
          >
            {/* Ikon peringatan */}
            <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-red-50 text-red-600">
              <Trash2 size={22} />
            </div>

            <h3
              id="hapus-eviden-title"
              className="text-center text-lg font-semibold text-slate-800"
            >
              Apakah Anda yakin?
            </h3>

            <p className="mt-2 text-center text-sm leading-relaxed text-slate-500">
              Anda akan menghapus eviden{" "}
              <span className="font-semibold text-slate-700">
                {deletingItem.NamaDokumen}
              </span>
              . Data yang dihapus tidak dapat dikembalikan.
            </p>

            {/* Tombol konfirmasi */}
            <div className="mt-6 flex justify-center gap-3">
              <button
                type="button"
                onClick={handleCancelDelete}
                className="rounded-lg border border-slate-200 px-5 py-2.5 text-sm font-medium text-slate-600 transition hover:bg-slate-50"
              >
                Batal
              </button>

              <button
                type="button"
                onClick={handleConfirmDelete}
                className="rounded-lg bg-red-600 px-5 py-2.5 text-sm font-medium text-white transition hover:bg-red-700"
              >
                Ya, Hapus Eviden
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default Eviden;