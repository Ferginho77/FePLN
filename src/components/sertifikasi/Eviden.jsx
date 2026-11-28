
import { useEffect, useMemo, useState } from "react";
import {
  Plus,
  Search,
  FileText,
  Pencil,
  Trash2,
  X,
  FolderOpen,
  CheckCircle2,
  ExternalLink,
} from "lucide-react";
import { useNotifikasi } from "../notifikasi/NotifikasiProvider";

const FORM_AWAL = {
  nama: "",
  nomor: "",
  tanggal: "",
};

export default function Eviden({ tahapan = [], onChange }) {
  const { tampilkanNotifikasi } = useNotifikasi();

  const [selectedStageId, setSelectedStageId] = useState(
    tahapan[0]?.id ?? null,
  );
  const [searchTerm, setSearchTerm] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [deletingItem, setDeletingItem] = useState(null);
  const [formData, setFormData] = useState(FORM_AWAL);
  const [formError, setFormError] = useState("");

  useEffect(() => {
    if (!tahapan.length) {
      setSelectedStageId(null);
      return;
    }

    const selectedExists = tahapan.some(
      (item) => String(item.id) === String(selectedStageId),
    );

    if (!selectedExists) {
      setSelectedStageId(tahapan[0].id);
    }
  }, [tahapan, selectedStageId]);

  const selectedTahapan = useMemo(
    () =>
      tahapan.find(
        (item) => String(item.id) === String(selectedStageId),
      ),
    [tahapan, selectedStageId],
  );

  const daftarEviden = selectedTahapan?.eviden || [];

  const totalEviden = tahapan.reduce(
    (total, item) => total + (item.eviden?.length || 0),
    0,
  );

  const evidenDitampilkan = useMemo(() => {
    const keyword = searchTerm.toLowerCase().trim();

    return daftarEviden.filter((item) =>
      [item.nama, item.nomor, item.tanggal].some((value) =>
        String(value || "").toLowerCase().includes(keyword),
      ),
    );
  }, [daftarEviden, searchTerm]);

  const bukaTambah = () => {
    setEditingItem(null);
    setFormData(FORM_AWAL);
    setFormError("");
    setShowForm(true);
  };

  const bukaEdit = (item) => {
    setEditingItem(item);
    setFormData({
      nama: item.nama || "",
      nomor: item.nomor || "",
      tanggal: item.tanggal || "",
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

    if (!selectedTahapan) {
      setFormError("Tahapan Sertifikasi belum dipilih.");
      return;
    }

    if (!formData.nama.trim()) {
      setFormError("Nama dokumen wajib diisi.");
      return;
    }

    const evidenBaru = editingItem
      ? daftarEviden.map((item) =>
          item.id === editingItem.id
            ? {
                ...item,
                nama: formData.nama.trim(),
                nomor: formData.nomor.trim(),
                tanggal: formData.tanggal || null,
              }
            : item,
        )
      : [
          ...daftarEviden,
          {
            id: `EVD-${Date.now()}`,
            nama: formData.nama.trim(),
            nomor: formData.nomor.trim(),
            tanggal: formData.tanggal || null,
          },
        ];

    onChange?.(selectedTahapan.id, evidenBaru);
    tampilkanNotifikasi(editingItem ? "simpan" : "tambah");
    tutupForm();
  };

  const konfirmasiHapus = () => {
    if (!selectedTahapan || !deletingItem) return;

    const evidenBaru = daftarEviden.filter(
      (item) => item.id !== deletingItem.id,
    );

    onChange?.(selectedTahapan.id, evidenBaru);
    tampilkanNotifikasi("hapus");
    setDeletingItem(null);
  };

  const statusTahapan = (status) => {
    if (status === "completed") {
      return {
        label: "Selesai",
        className: "bg-emerald-50 text-emerald-700",
      };
    }

    if (status === "in-progress") {
      return {
        label: "Berjalan",
        className: "bg-blue-50 text-blue-700",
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
      </div>
    );
  }

  return (
    <>
      <div className="grid grid-cols-1 items-start gap-5 xl:grid-cols-[300px_minmax(0,1fr)]">
        <section className="overflow-hidden rounded-xl border border-slate-200 bg-white">
          <div className="border-b border-slate-100 px-5 py-4">
            <h3 className="text-sm font-semibold text-slate-800">
              Tahapan Sertifikasi
            </h3>
            <p className="mt-1 text-xs text-slate-500">
              Pilih tahapan untuk melihat eviden.
            </p>
          </div>

          <div className="max-h-[650px] space-y-1 overflow-y-auto p-3">
            {tahapan.map((item, index) => {
              const aktif =
                String(item.id) === String(selectedStageId);
              const jumlah = item.eviden?.length || 0;
              const status = statusTahapan(item.status);

              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    setSelectedStageId(item.id);
                    setSearchTerm("");
                  }}
                  className={`flex w-full items-center gap-3 rounded-lg px-3 py-3 text-left transition ${
                    aktif
                      ? "bg-blue-50 ring-1 ring-blue-100"
                      : "hover:bg-slate-50"
                  }`}
                >
                  <span
                    className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-xs font-semibold ${
                      jumlah > 0
                        ? "bg-emerald-100 text-emerald-700"
                        : aktif
                          ? "bg-[#0875D1] text-white"
                          : "bg-slate-100 text-slate-500"
                    }`}
                  >
                    {jumlah > 0 ? <CheckCircle2 size={17} /> : index + 1}
                  </span>

                  <span className="min-w-0 flex-1">
                    <span
                      className={`block text-xs font-semibold ${
                        aktif ? "text-blue-800" : "text-slate-700"
                      }`}
                    >
                      {item.nama}
                    </span>
                    <span className="mt-1 block text-[10px] text-slate-400">
                      {jumlah} dokumen · {status.label}
                    </span>
                  </span>

                  {aktif && (
                    <span className="h-2 w-2 shrink-0 rounded-full bg-[#0875D1]" />
                  )}
                </button>
              );
            })}
          </div>

          <div className="border-t border-slate-100 bg-slate-50 px-5 py-4">
            <div className="flex items-center justify-between text-xs">
              <span className="text-slate-500">Total seluruh eviden</span>
              <span className="font-semibold text-slate-800">
                {totalEviden} dokumen
              </span>
            </div>
          </div>
        </section>

        <section className="min-w-0 overflow-hidden rounded-xl border border-slate-200 bg-white">
          <div className="flex flex-col gap-4 border-b border-slate-100 px-5 py-5 sm:flex-row sm:items-center sm:justify-between">
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <h3 className="text-base font-semibold text-slate-800">
                  {selectedTahapan?.nama || "Pilih Tahapan"}
                </h3>

                {selectedTahapan && (
                  <span
                    className={`rounded-full px-2.5 py-1 text-[10px] font-semibold ${
                      statusTahapan(selectedTahapan.status).className
                    }`}
                  >
                    {statusTahapan(selectedTahapan.status).label}
                  </span>
                )}
              </div>
              <p className="mt-1 text-xs text-slate-500">
                Kelola dokumen pendukung untuk tahapan ini.
              </p>
            </div>

            <button
              type="button"
              onClick={bukaTambah}
              className="inline-flex shrink-0 items-center justify-center gap-2 rounded-lg bg-[#0875D1] px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-[#0665B8]"
            >
              <Plus size={15} />
              Tambah Eviden
            </button>
          </div>

          <div className="border-b border-slate-100 p-4 sm:p-5">
            <div className="relative max-w-md">
              <Search
                size={16}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
              />
              <input
                value={searchTerm}
                onChange={(event) => setSearchTerm(event.target.value)}
                placeholder="Cari nama atau nomor dokumen..."
                className="w-full rounded-lg border border-slate-200 py-2.5 pl-10 pr-3 text-xs outline-none transition focus:border-blue-400 focus:ring-2 focus:ring-blue-50"
              />
            </div>
          </div>

          <div className="p-4 sm:p-5">
            {evidenDitampilkan.length > 0 ? (
              <div className="space-y-3">
                {evidenDitampilkan.map((item) => (
                  <article
                    key={item.id}
                    className="flex flex-col gap-3 rounded-xl border border-slate-200 p-4 transition hover:border-slate-300 sm:flex-row sm:items-start sm:justify-between"
                  >
                    <div className="flex min-w-0 gap-3">
                      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-blue-50 text-[#0875D1]">
                        <FileText size={19} />
                      </div>

                      <div className="min-w-0">
                        <h4 className="break-words text-sm font-semibold text-slate-800">
                          {item.nama}
                        </h4>
                        <p className="mt-1 text-xs text-slate-500">
                          Nomor: {item.nomor || "Tidak dicantumkan"}
                        </p>
                        <p className="mt-1 text-xs text-slate-500">
                          Tanggal: {item.tanggal || "Tidak dicantumkan"}
                        </p>
                      </div>
                    </div>

                    <div className="flex shrink-0 items-center gap-2 sm:justify-end">
                      <button
                        type="button"
                        onClick={() => bukaEdit(item)}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-2 text-xs font-medium text-slate-600 transition hover:bg-slate-50"
                      >
                        <Pencil size={13} />
                        Edit
                      </button>

                      <button
                        type="button"
                        onClick={() => setDeletingItem(item)}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-red-100 px-3 py-2 text-xs font-medium text-red-600 transition hover:bg-red-50"
                      >
                        <Trash2 size={13} />
                        Hapus
                      </button>
                    </div>
                  </article>
                ))}
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-slate-200 px-5 py-12 text-center">
                <FolderOpen size={28} className="mb-3 text-slate-300" />
                <p className="text-sm font-semibold text-slate-700">
                  {searchTerm ? "Eviden tidak ditemukan" : "Belum ada eviden"}
                </p>
                <p className="mt-1 text-xs text-slate-400">
                  {searchTerm
                    ? "Coba gunakan kata kunci pencarian lain."
                    : "Tambahkan dokumen untuk tahapan yang dipilih."}
                </p>
                {!searchTerm && (
                  <button
                    type="button"
                    onClick={bukaTambah}
                    className="mt-4 inline-flex items-center gap-2 text-xs font-semibold text-[#0875D1]"
                  >
                    <Plus size={14} />
                    Tambahkan eviden pertama
                  </button>
                )}
              </div>
            )}
          </div>
        </section>
      </div>

      {showForm && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center overflow-y-auto bg-slate-950/50 p-4 backdrop-blur-sm"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) tutupForm();
          }}
        >
          <div className="my-auto w-full max-w-lg overflow-hidden rounded-2xl bg-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
              <div>
                <h3 className="text-sm font-semibold text-slate-800">
                  {editingItem ? "Edit Eviden" : "Tambah Eviden"}
                </h3>
                <p className="mt-1 text-xs text-slate-500">
                  {selectedTahapan?.nama}
                </p>
              </div>
              <button
                type="button"
                onClick={tutupForm}
                className="rounded-lg p-2 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
                aria-label="Tutup formulir"
              >
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4 p-5">
              <div>
                <label className="mb-1.5 block text-xs font-medium text-slate-700">
                  Nama Dokumen <span className="text-red-500">*</span>
                </label>
                <input
                  value={formData.nama}
                  onChange={(event) =>
                    setFormData((prev) => ({
                      ...prev,
                      nama: event.target.value,
                    }))
                  }
                  placeholder="Masukkan nama dokumen"
                  className="w-full rounded-lg border border-slate-200 px-3 py-2.5 text-xs outline-none focus:border-blue-400 focus:ring-2 focus:ring-blue-50"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-medium text-slate-700">
                  Nomor Dokumen
                </label>
                <input
                  value={formData.nomor}
                  onChange={(event) =>
                    setFormData((prev) => ({
                      ...prev,
                      nomor: event.target.value,
                    }))
                  }
                  placeholder="Masukkan nomor dokumen"
                  className="w-full rounded-lg border border-slate-200 px-3 py-2.5 text-xs outline-none focus:border-blue-400 focus:ring-2 focus:ring-blue-50"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-medium text-slate-700">
                  Tanggal Dokumen
                </label>
                <input
                  type="date"
                  value={formData.tanggal}
                  onChange={(event) =>
                    setFormData((prev) => ({
                      ...prev,
                      tanggal: event.target.value,
                    }))
                  }
                  className="w-full rounded-lg border border-slate-200 px-3 py-2.5 text-xs outline-none focus:border-blue-400 focus:ring-2 focus:ring-blue-50"
                />
              </div>

              {formError && (
                <p className="rounded-lg border border-red-200 bg-red-50 px-3 py-2.5 text-xs text-red-600">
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
                  className="rounded-lg bg-[#0875D1] px-5 py-2.5 text-xs font-semibold text-white hover:bg-[#0665B8]"
                >
                  {editingItem ? "Simpan Perubahan" : "Tambah Eviden"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {deletingItem && (
        <div
          className="fixed inset-0 z-[110] flex items-center justify-center bg-slate-950/50 p-4 backdrop-blur-sm"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) setDeletingItem(null);
          }}
        >
          <div className="w-full max-w-sm rounded-2xl bg-white p-5 shadow-2xl">
            <div className="flex h-11 w-11 items-center justify-center rounded-full bg-red-50 text-red-600">
              <Trash2 size={20} />
            </div>
            <h3 className="mt-4 text-sm font-semibold text-slate-800">
              Hapus Eviden?
            </h3>
            <p className="mt-2 text-xs leading-relaxed text-slate-500">
              Apakah Anda yakin akan menghapus dokumen{" "}
              <strong className="text-slate-700">
                {deletingItem.nama}
              </strong>
              ? Data yang dihapus tidak dapat dikembalikan.
            </p>
            <div className="mt-5 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
              <button
                type="button"
                onClick={() => setDeletingItem(null)}
                className="rounded-lg border border-slate-200 px-4 py-2.5 text-xs font-semibold text-slate-600 hover:bg-slate-50"
              >
                Batal
              </button>
              <button
                type="button"
                onClick={konfirmasiHapus}
                className="rounded-lg bg-red-600 px-4 py-2.5 text-xs font-semibold text-white hover:bg-red-700"
              >
                Ya, Hapus
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
