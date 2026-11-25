import { createPortal } from "react-dom";
import { useMemo, useState } from "react";
import {
  FileText,
  Plus,
  Search,
  ExternalLink,
  Pencil,
  Trash2,
  X,
  CheckCircle2,
  AlertCircle,
} from "lucide-react";

const FORM_KOSONG = {
  NamaDokumen: "",
  Link: "",
  Catatan: "",
  Author: "",
};

export default function Eviden({ tahapan = [], onChange }) {
  const [selectedStage, setSelectedStage] = useState(
    tahapan[0]?.id ?? ""
  );
  const [keyword, setKeyword] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(FORM_KOSONG);
  const [deleteTarget, setDeleteTarget] = useState(null);

  const activeStage =
    tahapan.find((item) => item.id === selectedStage) || tahapan[0];

  const eviden = activeStage?.eviden || [];

  const totalEviden = tahapan.reduce(
    (total, item) => total + (item.eviden?.length || 0),
    0
  );

  const tahapanTerisi = tahapan.filter(
    (item) => (item.eviden?.length || 0) > 0
  ).length;

  const filteredEviden = useMemo(() => {
    return eviden.filter((item) => {
      const text = [
        item.NamaDokumen,
        item.Catatan,
        item.Author,
      ]
        .join(" ")
        .toLowerCase();

      return text.includes(keyword.toLowerCase());
    });
  }, [eviden, keyword]);

  const updateStageEviden = (nextEviden) => {
    if (!activeStage) return;
    onChange?.(activeStage.id, nextEviden);
  };

  const openAddForm = () => {
    setEditingId(null);
    setForm({ ...FORM_KOSONG });
    setShowForm(true);
  };

  const openEditForm = (item) => {
    setEditingId(item.id);
    setForm({
      NamaDokumen: item.NamaDokumen || "",
      Link: item.Link || "",
      Catatan: item.Catatan || "",
      Author: item.Author || "",
    });
    setShowForm(true);
  };

  const closeForm = () => {
    setShowForm(false);
    setEditingId(null);
    setForm({ ...FORM_KOSONG });
  };

  const handleSubmit = (event) => {
    event.preventDefault();

    if (!form.NamaDokumen.trim() || !form.Link.trim()) {
      alert("Nama dokumen dan link wajib diisi.");
      return;
    }

    const payload = {
      ...form,
      id: editingId || `EVD-${Date.now()}`,
      NamaDokumen: form.NamaDokumen.trim(),
      Link: form.Link.trim(),
      Catatan: form.Catatan.trim(),
      Author: form.Author.trim(),
    };

    const nextEviden = editingId
      ? eviden.map((item) =>
          item.id === editingId ? payload : item
        )
      : [...eviden, payload];

    updateStageEviden(nextEviden);
    closeForm();
  };

  const confirmDelete = () => {
    if (!deleteTarget) return;

    updateStageEviden(
      eviden.filter((item) => item.id !== deleteTarget.id)
    );

    setDeleteTarget(null);
  };

  if (!tahapan.length) {
    return (
      <EmptyState message="Data tahapan ROW belum tersedia." />
    );
  }

  return (
    <div className="space-y-4">
      {/* Ringkasan */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <SummaryCard
          label="Total Tahapan"
          value={tahapan.length}
        />
        <SummaryCard
          label="Tahapan Memiliki Eviden"
          value={tahapanTerisi}
        />
        <SummaryCard
          label="Total Dokumen Eviden"
          value={totalEviden}
        />
      </div>

      {/* Daftar tahapan */}
      <section className="overflow-hidden rounded-xl border border-slate-200 bg-white">
        <div className="border-b border-slate-100 p-4">
          <h3 className="text-sm font-semibold text-slate-800">
            Eviden Kompensasi ROW
          </h3>
          <p className="mt-1 text-xs text-slate-500">
            Kelola dokumen pendukung pada setiap tahapan pekerjaan.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-[280px_minmax(0,1fr)]">
          {/* Sidebar tahapan */}
          <div className="border-b border-slate-100 lg:border-b-0 lg:border-r">
            <div className="border-b border-slate-100 px-4 py-3">
              <p className="text-xs font-semibold text-slate-600">
                Daftar Tahapan
              </p>
            </div>

            <div className="max-h-[560px] overflow-y-auto p-2">
              {tahapan.map((item, index) => {
                const active = item.id === activeStage?.id;
                const jumlah = item.eviden?.length || 0;

                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setSelectedStage(item.id)}
                    className={`mb-1 flex w-full items-start gap-3 rounded-lg p-3 text-left transition ${
                      active
                        ? "bg-blue-50 text-[#0875D1]"
                        : "text-slate-600 hover:bg-slate-50"
                    }`}
                  >
                    <span
                      className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-[10px] font-semibold ${
                        jumlah
                          ? "bg-emerald-100 text-emerald-700"
                          : "bg-slate-100 text-slate-500"
                      }`}
                    >
                      {jumlah ? <CheckCircle2 size={14} /> : index + 1}
                    </span>

                    <span className="min-w-0 flex-1">
                      <span className="block text-xs font-medium leading-relaxed">
                        {item.nama}
                      </span>
                      <span className="mt-1 block text-[10px] text-slate-400">
                        {jumlah} dokumen
                      </span>
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Detail eviden */}
          <div className="min-w-0">
            <div className="flex flex-col gap-3 border-b border-slate-100 p-4 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <p className="text-[10px] font-medium uppercase tracking-wide text-slate-400">
                  Tahapan terpilih
                </p>
                <h4 className="mt-1 text-sm font-semibold text-slate-800">
                  {activeStage?.nama}
                </h4>
              </div>

              <button
                type="button"
                onClick={openAddForm}
                className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#0875D1] px-3 py-2 text-xs font-semibold text-white hover:bg-[#0665B7]"
              >
                <Plus size={15} />
                Tambah Eviden
              </button>
            </div>

            <div className="border-b border-slate-100 p-4">
              <div className="relative">
                <Search
                  size={15}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                />
                <input
                  value={keyword}
                  onChange={(event) => setKeyword(event.target.value)}
                  placeholder="Cari nama dokumen, catatan, atau author..."
                  className="w-full rounded-lg border border-slate-200 py-2 pl-9 pr-3 text-xs outline-none focus:border-[#0875D1]"
                />
              </div>
            </div>

            <div className="space-y-3 p-4">
              {filteredEviden.map((item) => (
                <div
                  key={item.id}
                  className="rounded-xl border border-slate-200 p-4"
                >
                  <div className="flex items-start gap-3">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-blue-50 text-[#0875D1]">
                      <FileText size={19} />
                    </div>

                    <div className="min-w-0 flex-1">
                      <h5 className="break-words text-xs font-semibold text-slate-800">
                        {item.NamaDokumen}
                      </h5>

                      <p className="mt-1 text-[11px] text-slate-400">
                        Oleh {item.Author || "-"}
                      </p>

                      {item.Catatan && (
                        <p className="mt-2 break-words text-xs leading-relaxed text-slate-600">
                          {item.Catatan}
                        </p>
                      )}

                      <a
                        href={item.Link}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="mt-3 inline-flex items-center gap-1.5 text-xs font-semibold text-[#0875D1] hover:underline"
                      >
                        Buka Dokumen
                        <ExternalLink size={13} />
                      </a>
                    </div>

                    <div className="flex shrink-0 gap-1">
                      <button
                        type="button"
                        onClick={() => openEditForm(item)}
                        title="Edit eviden"
                        className="rounded-md p-2 text-slate-400 hover:bg-blue-50 hover:text-[#0875D1]"
                      >
                        <Pencil size={14} />
                      </button>
                      <button
                        type="button"
                        onClick={() => setDeleteTarget(item)}
                        title="Hapus eviden"
                        className="rounded-md p-2 text-slate-400 hover:bg-red-50 hover:text-red-600"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </div>
                </div>
              ))}

              {filteredEviden.length === 0 && (
                <div className="py-12 text-center">
                  <FileText className="mx-auto mb-3 text-slate-300" size={30} />
                  <p className="text-xs font-medium text-slate-600">
                    Belum ada eviden
                  </p>
                  <p className="mt-1 text-[11px] text-slate-400">
                    Tambahkan dokumen untuk tahapan ini.
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Modal */}
      {showForm && (
        <Modal title={editingId ? "Edit Eviden" : "Tambah Eviden"} onClose={closeForm}>
          <form onSubmit={handleSubmit} className="space-y-4">
            <Field label="Nama Dokumen *">
              <input
                required
                value={form.NamaDokumen}
                onChange={(e) =>
                  setForm({ ...form, NamaDokumen: e.target.value })
                }
                className="form-input"
                placeholder="Masukkan nama dokumen"
              />
            </Field>

            <Field label="Link Dokumen *">
              <input
                required
                type="url"
                value={form.Link}
                onChange={(e) =>
                  setForm({ ...form, Link: e.target.value })
                }
                className="form-input"
                placeholder="https://..."
              />
            </Field>

            <Field label="Catatan">
              <textarea
                rows={3}
                value={form.Catatan}
                onChange={(e) =>
                  setForm({ ...form, Catatan: e.target.value })
                }
                className="form-input"
                placeholder="Catatan dokumen (opsional)"
              />
            </Field>

            <Field label="Author">
              <input
                value={form.Author}
                onChange={(e) =>
                  setForm({ ...form, Author: e.target.value })
                }
                className="form-input"
                placeholder="Nama pengunggah / penanggung jawab"
              />
            </Field>

            <ModalActions
              onCancel={closeForm}
              submitLabel={editingId ? "Simpan Perubahan" : "Simpan Eviden"}
            />
          </form>
        </Modal>
      )}

      {/* Konfirmasi hapus */}
      {deleteTarget && (
        <ConfirmDelete
          title="Hapus Eviden?"
          description={`Dokumen "${deleteTarget.NamaDokumen}" akan dihapus dari tahapan ini.`}
          onCancel={() => setDeleteTarget(null)}
          onConfirm={confirmDelete}
        />
      )}
    </div>
  );
}

function SummaryCard({ label, value }) {
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-4">
      <p className="text-xs text-slate-500">{label}</p>
      <p className="mt-2 text-xl font-bold text-slate-800">{value}</p>
    </div>
  );
}

function EmptyState({ message }) {
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-10 text-center text-sm text-slate-500">
      {message}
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

function Modal({ title, onClose, children }) {
  return createPortal(
    (
      <div
        className="fixed inset-0 z-[10000] flex items-center justify-center overflow-y-auto bg-slate-900/50 p-4 backdrop-blur-[2px]"
        onMouseDown={(event) => {
          if (event.target === event.currentTarget) onClose();
        }}
      >
        <div className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-xl bg-white p-5 shadow-xl">
          <div className="mb-5 flex items-center justify-between">
            <h3 className="text-sm font-bold text-slate-800">
              {title}
            </h3>

            <button
              type="button"
              onClick={onClose}
              className="rounded-lg p-2 text-slate-400 hover:bg-slate-100"
            >
              <X size={17} />
            </button>
          </div>

          {children}
        </div>
      </div>
    ),
    document.body
  );
}

function ModalActions({ onCancel, submitLabel }) {
  return (
    <div className="flex justify-end gap-2 border-t border-slate-100 pt-4">
      <button type="button" onClick={onCancel} className="rounded-lg border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-600">
        Batal
      </button>
      <button type="submit" className="rounded-lg bg-[#0875D1] px-4 py-2 text-xs font-semibold text-white hover:bg-[#0665B7]">
        {submitLabel}
      </button>
    </div>
  );
}

function ConfirmDelete({ title, description, onCancel, onConfirm }) {
  return createPortal(
    (
      <div
        className="fixed inset-0 z-[10000] flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-[2px]"
        onMouseDown={(event) => {
          if (event.target === event.currentTarget) onCancel();
        }}
      >
        <div
          role="alertdialog"
          aria-modal="true"
          aria-labelledby="delete-eviden-title"
          className="w-full max-w-sm rounded-xl bg-white p-5 shadow-2xl"
        >
          <h3
            id="delete-eviden-title"
            className="text-sm font-bold text-slate-800"
          >
            {title}
          </h3>

          <p className="mt-2 text-xs leading-relaxed text-slate-500">
            {description}
          </p>

          <div className="mt-5 flex justify-end gap-2">
            <button
              type="button"
              onClick={onCancel}
              className="rounded-lg border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-600 transition hover:bg-slate-50"
            >
              Batal
            </button>

            <button
              type="button"
              onClick={onConfirm}
              className="rounded-lg bg-red-600 px-4 py-2 text-xs font-semibold text-white transition hover:bg-red-700"
            >
              Ya, Hapus
            </button>
          </div>
        </div>
      </div>
    ),
    document.body
  );
}