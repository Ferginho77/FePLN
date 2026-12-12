import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";

import {
  X,
  Plus,
  FolderPlus,
  AlertCircle,
  Users,
  FileText,
  MapPinned,
  Route,
  Award,
  Loader2,
  Pencil,
} from "lucide-react";

const INITIAL_FORM = {
  NamaProyek: "",
  konsultanPerizinan: "",
  konsultanPengadaan: "",
  konsultanROW: "",
  konsultanSertifikasi: "",
};

const INPUT_FIELDS = [
  {
    name: "konsultanPerizinan",
    label: "Konsultan Perizinan",
    icon: FileText,
    placeholder: "Nama konsultan perizinan",
  },
  {
    name: "konsultanPengadaan",
    label: "Konsultan Pengadaan Tanah",
    icon: MapPinned,
    placeholder: "Nama konsultan pengadaan tanah",
  },
  {
    name: "konsultanROW",
    label: "Konsultan Kompensasi ROW",
    icon: Route,
    placeholder: "Nama konsultan kompensasi ROW",
  },
  {
    name: "konsultanSertifikasi",
    label: "Konsultan Sertifikasi",
    icon: Award,
    placeholder: "Nama konsultan sertifikasi",
  },
];

export default function ProyekTambahModal({
  open,
  onClose,
  onSubmit,
  submitting = false,
  mode = "tambah",
  initialData = null,
}) {
  const [formData, setFormData] = useState(INITIAL_FORM);
  const [error, setError] = useState("");

  // ----------------------------------------------------
  // RESET FORM SAAT MODAL DIBUKA
  // ----------------------------------------------------

  useEffect(() => {
    if (!open) return;

    if (mode === "edit" && initialData) {
      setFormData({
        NamaProyek: initialData.NamaProyek || "",
        konsultanPerizinan:
          initialData.konsultan?.perizinan ||
          initialData.konsultanPerizinan ||
          "",
        konsultanPengadaan:
          initialData.konsultan?.pengadaan ||
          initialData.konsultanPengadaan ||
          "",
        konsultanROW:
          initialData.konsultan?.row ||
          initialData.konsultanROW ||
          "",
        konsultanSertifikasi:
          initialData.konsultan?.sertifikasi ||
          initialData.konsultanSertifikasi ||
          "",
      });
    } else {
      setFormData(INITIAL_FORM);
    }

    setError("");
  }, [open, mode, initialData]);

  // ----------------------------------------------------
  // TUTUP MODAL DENGAN ESCAPE
  // ----------------------------------------------------

  useEffect(() => {
    if (!open) return undefined;

    const handleKeyDown = (event) => {
      if (event.key === "Escape" && !submitting) {
        onClose();
      }
    };

    window.addEventListener("keydown", handleKeyDown);

    return () => {
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [open, onClose, submitting]);

  // ----------------------------------------------------
  // INPUT CHANGE
  // ----------------------------------------------------

  const handleChange = (event) => {
    const { name, value } = event.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));

    setError("");
  };

  // ----------------------------------------------------
  // SUBMIT
  // ----------------------------------------------------

  const handleSubmit = async (event) => {
    event.preventDefault();

    const namaProyek = String(
      formData.NamaProyek || "",
    ).trim();

    if (!namaProyek) {
      setError("Nama proyek wajib diisi.");
      return;
    }

    try {
      setError("");

      await onSubmit({
        ...formData,
        NamaProyek: namaProyek,
      });
    } catch (err) {
      setError(
        err.message ||
          "Gagal menyimpan proyek. Silakan coba kembali.",
      );
    }
  };

  return (
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center overflow-y-auto p-4">
          {/* BACKDROP */}
          <motion.button
            type="button"
            aria-label="Tutup modal"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => {
              if (!submitting) onClose();
            }}
            className="fixed inset-0 cursor-default bg-slate-950/55 backdrop-blur-sm"
          />

          {/* MODAL CONTENT */}
          <motion.section
            role="dialog"
            aria-modal="true"
            aria-labelledby="tambah-proyek-title"
            initial={{
              opacity: 0,
              y: 14,
              scale: 0.97,
            }}
            animate={{
              opacity: 1,
              y: 0,
              scale: 1,
            }}
            exit={{
              opacity: 0,
              y: 10,
              scale: 0.98,
            }}
            transition={{ duration: 0.2 }}
            className="relative z-10 my-auto w-full max-w-xl overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl"
          >
            {/* HEADER */}
            <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
              <div className="flex items-center gap-3">
                <span className="grid h-10 w-10 place-items-center rounded-xl bg-blue-50 text-[#0875D1]">
                  <FolderPlus size={19} />
                </span>

                <div>
                  <h2
                    id="tambah-proyek-title"
                    className="text-sm font-bold text-slate-800"
                  >
                    {mode === "edit" ? "Edit Proyek" : "Tambah Proyek"}
                  </h2>

                  <p className="mt-0.5 text-[10px] text-slate-400">
                    {mode === "edit"
                      ? "Perbarui nama proyek dan informasi konsultan."
                      : "Daftarkan proyek dan konsultan setiap bidang."}
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={onClose}
                disabled={submitting}
                aria-label="Tutup modal"
                className="rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700 disabled:cursor-not-allowed disabled:opacity-50"
              >
                <X size={17} />
              </button>
            </div>

            {/* FORM */}
            <form
              onSubmit={handleSubmit}
              className="max-h-[calc(100vh-150px)] space-y-4 overflow-y-auto p-5"
            >
              {error && (
                <div
                  className="flex items-center gap-2 rounded-lg border border-red-200 bg-red-50 px-3 py-2.5 text-xs text-red-700"
                  role="alert"
                >
                  <AlertCircle size={15} />
                  <span>{error}</span>
                </div>
              )}

              {/* NAMA PROYEK */}
              <div>
                <label
                  htmlFor="NamaProyek"
                  className="mb-1.5 block text-xs font-semibold text-slate-700"
                >
                  Nama Proyek{" "}
                  <span className="text-red-500">*</span>
                </label>

                <input
                  id="NamaProyek"
                  name="NamaProyek"
                  type="text"
                  required
                  autoFocus
                  value={formData.NamaProyek}
                  onChange={handleChange}
                  disabled={submitting}
                  placeholder="Contoh: SUTT 150 kV Bandung Selatan - Cibatu"
                  className="h-10 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 text-xs text-slate-700 outline-none transition placeholder:text-slate-400 focus:border-[#0875D1] focus:bg-white focus:ring-2 focus:ring-blue-100 disabled:opacity-60"
                />

                <p className="mt-1.5 text-[10px] leading-relaxed text-slate-400">
                  Jenis proyek dan logo akan dikenali otomatis dari nama proyek.
                </p>
              </div>

              {/* PEMBATAS */}
              <div className="flex items-center gap-2 border-t border-slate-100 pt-3">
                <Users
                  size={15}
                  className="text-[#0875D1]"
                />

                <div>
                  <p className="text-xs font-bold text-slate-700">
                    Informasi Konsultan
                  </p>

                  <p className="mt-0.5 text-[10px] text-slate-400">
                    Seluruh konsultan bersifat opsional.
                  </p>
                </div>
              </div>

              {/* INPUT KONSULTAN */}
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                {INPUT_FIELDS.map((field) => {
                  const Icon = field.icon;

                  return (
                    <div key={field.name}>
                      <label
                        htmlFor={field.name}
                        className="mb-1.5 block text-[11px] font-semibold text-slate-700"
                      >
                        <span className="flex items-center gap-1.5">
                          <Icon
                            size={13}
                            className="text-slate-400"
                          />

                          {field.label}
                        </span>
                      </label>

                      <input
                        id={field.name}
                        name={field.name}
                        type="text"
                        value={formData[field.name]}
                        onChange={handleChange}
                        disabled={submitting}
                        placeholder={field.placeholder}
                        className="h-9 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 text-[11px] text-slate-700 outline-none transition placeholder:text-slate-400 focus:border-[#0875D1] focus:bg-white focus:ring-2 focus:ring-blue-100 disabled:opacity-60"
                      />
                    </div>
                  );
                })}
              </div>

              {/* INFORMASI INISIALISASI HANYA UNTUK PROYEK BARU */}
              {mode === "tambah" && (
                <div className="rounded-lg border border-blue-100 bg-blue-50/70 px-3 py-3">
                  <p className="text-[10px] font-bold text-blue-800">
                    Inisialisasi bidang otomatis
                  </p>

                  <p className="mt-1 text-[10px] leading-relaxed text-blue-700">
                    Setelah proyek disimpan, sistem akan langsung membuat empat
                    bidang pekerjaan: Perizinan, Pengadaan Tanah, Kompensasi ROW,
                    dan Sertifikasi.
                  </p>
                </div>
              )}

              {/* FOOTER */}
              <div className="flex justify-end gap-2 border-t border-slate-100 pt-4">
                <button
                  type="button"
                  onClick={onClose}
                  disabled={submitting}
                  className="rounded-lg px-4 py-2 text-xs font-semibold text-slate-600 transition hover:bg-slate-100 disabled:opacity-50"
                >
                  Batal
                </button>

                <button
                  type="submit"
                  disabled={submitting}
                  className="inline-flex items-center gap-2 rounded-lg bg-[#0875D1] px-4 py-2 text-xs font-semibold text-white transition hover:bg-[#0666b8] disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {submitting ? (
                    <Loader2
                      size={14}
                      className="animate-spin"
                    />
                  ) : mode === "edit" ? (
                    <Pencil size={14} />
                  ) : (
                    <Plus size={14} />
                  )}

                  {submitting
                    ? "Menyimpan..."
                    : mode === "edit"
                      ? "Simpan Perubahan"
                      : "Simpan Proyek"}
                </button>
              </div>
            </form>
          </motion.section>
        </div>
      )}
    </AnimatePresence>
  );
}