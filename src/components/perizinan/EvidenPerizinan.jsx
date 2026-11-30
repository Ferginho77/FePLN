
import { useEffect, useMemo, useState } from "react";
import {
  Plus, Search, FileText, ExternalLink, Pencil, Trash2, X,
  FolderOpen, CheckCircle2, AlertCircle, FileCheck2,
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

export default function EvidenPerizinan({
  daftarIzin = [],
  onChangeIzin,
}) {
  const [selectedIzinId, setSelectedIzinId] = useState(
    daftarIzin.find((item) => item.status === "Aktif")?.id ?? ""
  );
  const [selectedStageId, setSelectedStageId] = useState("");
  const [searchTerm, setSearchTerm] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [deletingItem, setDeletingItem] = useState(null);
  const [formData, setFormData] = useState(FORM_AWAL);
  const [formError, setFormError] = useState("");
  const { tampilkanNotifikasi } = useNotifikasi();

  const daftarIzinAktif = useMemo(
    () => daftarIzin.filter((item) => item.status === "Aktif"),
    [daftarIzin]
  );

  const selectedIzin = daftarIzin.find(
    (item) => item.id === selectedIzinId
  );

  useEffect(() => {
    if (!daftarIzinAktif.length) {
      setSelectedIzinId("");
      setSelectedStageId("");
      return;
    }

    if (!daftarIzinAktif.some((item) => item.id === selectedIzinId)) {
      setSelectedIzinId(daftarIzinAktif[0].id);
    }
  }, [daftarIzinAktif, selectedIzinId]);

  useEffect(() => {
    const tahapan = selectedIzin?.tahapan ?? [];
    if (!tahapan.length) {
      setSelectedStageId("");
      return;
    }

    if (!tahapan.some((item) => item.id === selectedStageId)) {
      setSelectedStageId(tahapan[0].id);
    }
  }, [selectedIzin, selectedStageId]);

  const selectedTahapan = selectedIzin?.tahapan?.find(
    (item) => item.id === selectedStageId
  );

  const daftarEviden = selectedTahapan?.eviden ?? [];

  const totalEviden = daftarIzin.reduce(
    (total, izin) =>
      total +
      (izin.tahapan ?? []).reduce(
        (jumlah, tahap) => jumlah + (tahap.eviden?.length ?? 0),
        0
      ),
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
    if (!selectedIzin || !selectedTahapan) return;

    const nextIzin = {
      ...selectedIzin,
      tahapan: selectedIzin.tahapan.map((tahap) =>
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
      NamaDokumen: item.NamaDokumen ?? "",
      Link: item.Link ?? "",
      Catatan: item.Catatan ?? "",
      Author: item.Author ?? "",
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
      id: editingItem?.id ?? `EVD-IZIN-${Date.now()}`,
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

  if (!daftarIzinAktif.length) {
    return (
      <div className="rounded-xl border border-slate-200 bg-white p-8 text-center">
        <FileCheck2 className="mx-auto mb-3 h-9 w-9 text-slate-300" />
        <p className="font-semibold text-slate-700">
          Belum ada jenis izin aktif
        </p>
        <p className="mt-1 text-sm text-slate-500">
          Aktifkan jenis izin melalui menu Edit untuk mulai mengelola eviden.
        </p>
      </div>
    );
  }

  return (
    <>
      <div className="space-y-4">
        <section className="rounded-xl border border-slate-200 bg-white p-4 sm:p-5">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h3 className="font-semibold text-slate-800">Dokumen dan Eviden Perizinan</h3>
              <p className="mt-1 text-xs text-slate-500">
                Pilih jenis izin untuk melihat dokumen pada setiap tahapannya.
              </p>
            </div>
            <div className="rounded-lg bg-sky-50 px-3 py-2 text-sm font-semibold text-sky-800">
              {totalEviden} dokumen tersimpan
            </div>
          </div>

          <div className="mt-4 flex flex-wrap gap-2">
            {daftarIzinAktif.map((izin) => (
              <button
                key={izin.id}
                type="button"
                onClick={() => {
                  setSelectedIzinId(izin.id);
                  setSelectedStageId("");
                  setSearchTerm("");
                }}
                className={`rounded-lg border px-3.5 py-2 text-sm font-medium transition ${
                  selectedIzinId === izin.id
                    ? "border-sky-600 bg-sky-600 text-white"
                    : "border-slate-200 bg-white text-slate-600 hover:border-sky-300 hover:bg-sky-50"
                }`}
              >
                {izin.jenisIzin}
              </button>
            ))}
          </div>
        </section>

        <div className="grid grid-cols-1 gap-5 xl:grid-cols-[300px_minmax(0,1fr)]">
          <section className="overflow-hidden rounded-xl border border-slate-200 bg-white">
            <div className="border-b border-slate-100 px-5 py-4">
              <h3 className="font-semibold text-slate-800">Tahapan {selectedIzin?.jenisIzin}</h3>
              <p className="mt-1 text-xs text-slate-500">
                Pilih tahapan untuk mengelola dokumen.
              </p>
            </div>

            <div className="max-h-[620px] space-y-1 overflow-y-auto p-3">
              {(selectedIzin?.tahapan ?? []).map((tahap, index) => {
                const aktif = tahap.id === selectedStageId;
                const jumlah = tahap.eviden?.length ?? 0;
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
                      aktif ? "bg-sky-50 ring-1 ring-sky-100" : "hover:bg-slate-50"
                    }`}
                  >
                    <span className={`mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-xs font-semibold ${
                      jumlah > 0
                        ? "bg-emerald-100 text-emerald-700"
                        : aktif
                          ? "bg-sky-600 text-white"
                          : "bg-slate-100 text-slate-500"
                    }`}>
                      {jumlah > 0 ? <CheckCircle2 size={17} /> : index + 1}
                    </span>

                    <span className="min-w-0 flex-1">
                      <span className={`block text-sm font-medium ${
                        aktif ? "text-sky-800" : "text-slate-700"
                      }`}>
                        {tahap.nama}
                      </span>
                      <span className="mt-1 block text-xs text-slate-400">
                        {jumlah} dokumen · {wajib ? "Wajib eviden" : "Opsional"}
                      </span>
                    </span>
                  </button>
                );
              })}
            </div>
          </section>

          <section className="min-w-0 overflow-hidden rounded-xl border border-slate-200 bg-white">
            <div className="flex flex-col gap-3 border-b border-slate-100 px-5 py-5 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <p className="text-xs font-medium text-sky-700">{selectedIzin?.jenisIzin}</p>
                <h3 className="mt-1 text-lg font-semibold text-slate-800">
                  {selectedTahapan?.nama ?? "Pilih tahapan"}
                </h3>
                <p className="mt-1 text-xs text-slate-500">
                  Kelola dokumen pendukung tahapan ini.
                </p>
              </div>

              <button
                type="button"
                onClick={bukaTambah}
                disabled={!selectedTahapan}
                className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#0088B8] px-4 py-2.5 text-sm font-medium text-white transition hover:bg-[#006F98] disabled:cursor-not-allowed disabled:opacity-50"
              >
                <Plus size={17} /> Tambah Eviden
              </button>
            </div>

            {selectedTahapan && !butuhEvidenTahapan(selectedTahapan.nama) && (
              <div className="mx-5 mt-5 flex items-start gap-3 rounded-lg border border-amber-200 bg-amber-50 px-4 py-3">
                <AlertCircle size={18} className="mt-0.5 shrink-0 text-amber-600" />
                <p className="text-sm text-amber-800">
                  Eviden pada tahapan ini bersifat opsional sesuai ketentuan proses Perizinan.
                </p>
              </div>
            )}

            <div className="border-b border-slate-100 p-5">
              <div className="relative max-w-md">
                <Search size={17} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  value={searchTerm}
                  onChange={(event) => setSearchTerm(event.target.value)}
                  placeholder="Cari nama dokumen, catatan, atau pengunggah..."
                  className="w-full rounded-lg border border-slate-200 py-2.5 pl-10 pr-4 text-sm outline-none focus:border-sky-400 focus:ring-2 focus:ring-sky-100"
                />
              </div>
            </div>

            <div className="p-5">
              {evidenDitampilkan.length ? (
                <div className="space-y-3">
                  {evidenDitampilkan.map((item) => (
                    <article key={item.id} className="flex flex-col gap-4 rounded-xl border border-slate-200 p-4 sm:flex-row sm:items-start sm:justify-between">
                      <div className="flex min-w-0 gap-3">
                        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-sky-50 text-sky-700">
                          <FileText size={21} />
                        </div>
                        <div className="min-w-0">
                          <h4 className="break-words font-semibold text-slate-800">{item.NamaDokumen}</h4>
                          {item.Catatan && <p className="mt-1 break-words text-sm text-slate-500">{item.Catatan}</p>}
                          <p className="mt-2 text-xs text-slate-400">Diunggah oleh: {item.Author}</p>
                          <a href={item.Link} target="_blank" rel="noopener noreferrer" className="mt-3 inline-flex max-w-full items-center gap-1.5 break-all text-sm font-medium text-sky-700 hover:text-sky-900">
                            Buka dokumen <ExternalLink size={14} />
                          </a>
                        </div>
                      </div>
                      <div className="flex shrink-0 gap-2">
                        <button type="button" onClick={() => bukaEdit(item)} className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-2 text-xs font-medium text-slate-600 hover:bg-slate-50">
                          <Pencil size={14} /> Edit
                        </button>
                        <button type="button" onClick={() => setDeletingItem(item)} className="inline-flex items-center gap-1.5 rounded-lg border border-red-100 px-3 py-2 text-xs font-medium text-red-600 hover:bg-red-50">
                          <Trash2 size={14} /> Hapus
                        </button>
                      </div>
                    </article>
                  ))}
                </div>
              ) : (
                <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-slate-200 px-5 py-12 text-center">
                  <FolderOpen size={28} className="mb-3 text-slate-300" />
                  <h4 className="font-medium text-slate-700">
                    {searchTerm ? "Eviden tidak ditemukan" : "Belum ada eviden"}
                  </h4>
                  <p className="mt-1 max-w-sm text-sm text-slate-500">
                    {searchTerm
                      ? "Coba gunakan kata kunci pencarian yang berbeda."
                      : "Belum ada dokumen yang ditambahkan pada tahapan ini."}
                  </p>
                  {!searchTerm && (
                    <button type="button" onClick={bukaTambah} className="mt-4 inline-flex items-center gap-2 text-sm font-medium text-sky-700 hover:text-sky-900">
                      <Plus size={16} /> Tambahkan eviden pertama
                    </button>
                  )}
                </div>
              )}
            </div>
          </section>
        </div>
      </div>

      {showForm && (
        <div
          className="fixed inset-0 z-[9999] flex items-center justify-center overflow-y-auto bg-slate-900/50 p-4 backdrop-blur-[2px]"
          onMouseDown={(event) => event.target === event.currentTarget && tutupForm()}
        >
          <div className="my-auto w-full max-w-lg rounded-2xl bg-white shadow-xl">
            <div className="flex items-center justify-between border-b border-slate-100 px-6 py-4">
              <div>
                <h3 className="font-semibold text-slate-800">{editingItem ? "Edit Eviden" : "Tambah Eviden"}</h3>
                <p className="mt-1 text-xs text-slate-500">{selectedIzin?.jenisIzin} · {selectedTahapan?.nama}</p>
              </div>
              <button type="button" onClick={tutupForm} aria-label="Tutup" className="rounded-lg p-2 text-slate-400 hover:bg-slate-100">
                <X size={19} />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4 p-6">
              {[
                ["NamaDokumen", "Nama Dokumen", "Contoh: Surat Persetujuan Teknis"],
                ["Link", "Link Dokumen", "https://drive.google.com/..."],
                ["Author", "Nama Pengunggah", "Nama PIC atau tim"],
              ].map(([name, label, placeholder]) => (
                <div key={name}>
                  <label className="mb-1.5 block text-sm font-medium text-slate-700">{label} <span className="text-red-500">*</span></label>
                  <input
                    name={name}
                    value={formData[name]}
                    onChange={(event) => setFormData((prev) => ({ ...prev, [name]: event.target.value }))}
                    placeholder={placeholder}
                    className="w-full rounded-lg border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-sky-400 focus:ring-2 focus:ring-sky-100"
                  />
                </div>
              ))}

              <div>
                <label className="mb-1.5 block text-sm font-medium text-slate-700">Catatan</label>
                <textarea
                  name="Catatan"
                  rows={3}
                  value={formData.Catatan}
                  onChange={(event) => setFormData((prev) => ({ ...prev, Catatan: event.target.value }))}
                  placeholder="Keterangan tambahan dokumen..."
                  className="w-full resize-y rounded-lg border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-sky-400 focus:ring-2 focus:ring-sky-100"
                />
              </div>

              {formError && <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-600">{formError}</p>}

              <div className="flex flex-col-reverse gap-2 border-t border-slate-100 pt-4 sm:flex-row sm:justify-end">
                <button type="button" onClick={tutupForm} className="rounded-lg border border-slate-200 px-4 py-2.5 text-sm font-medium text-slate-600 hover:bg-slate-50">Batal</button>
                <button type="submit" className="rounded-lg bg-[#0088B8] px-5 py-2.5 text-sm font-medium text-white hover:bg-[#006F98]">Simpan Eviden</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {deletingItem && (
        <div
          className="fixed inset-0 z-[10000] flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-[2px]"
          onMouseDown={(event) => event.target === event.currentTarget && setDeletingItem(null)}
        >
          <div role="alertdialog" aria-modal="true" className="w-full max-w-sm rounded-2xl bg-white p-6 shadow-xl">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-red-50 text-red-600">
              <Trash2 size={22} />
            </div>
            <h3 className="mt-4 text-center font-semibold text-slate-800">Hapus Eviden?</h3>
            <p className="mt-2 text-center text-sm text-slate-500">
              Dokumen <strong>{deletingItem.NamaDokumen}</strong> akan dihapus dari tahapan ini.
            </p>
            <div className="mt-6 flex gap-2">
              <button type="button" onClick={() => setDeletingItem(null)} className="flex-1 rounded-lg border border-slate-200 px-4 py-2.5 text-sm font-medium text-slate-600 hover:bg-slate-50">Batal</button>
              <button type="button" onClick={konfirmasiHapus} className="flex-1 rounded-lg bg-red-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-red-700">Ya, Hapus</button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
