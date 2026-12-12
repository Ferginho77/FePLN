import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  X,
  Plus,
  FolderPlus,
  AlertCircle,
} from "lucide-react";

const INITIAL_FORM = {
  NamaProyek: "",
  Jenis: "",
  Perizinan: "",
};

const JENIS_OPTIONS = [
  {
    value: "Saluran Udara Tegangan Tinggi",
    label: "SUTT — Saluran Udara Tegangan Tinggi",
  },
  {
    value: "Gardu Induk",
    label: "GI — Gardu Induk",
  },
  {
    value: "Pembangkit",
    label: "Pembangkit",
  },
];

const PERIZINAN_OPTIONS = [
  "Belum diproses",
  "Dalam proses perizinan",
  "Perizinan sebagian selesai",
  "Perizinan selesai",
];

export default function ProyekTambahModal({
  open,
  onClose,
  onSubmit,
}) {
  const [formData, setFormData] = useState(INITIAL_FORM);
  const [error, setError] = useState("");

  useEffect(() => {
    if (open) {
      setFormData(INITIAL_FORM);
      setError("");
    }
  }, [open]);

  useEffect(() => {
    if (!open) return undefined;

    const handleKeyDown = (event) => {
      if (event.key === "Escape") {
        onClose();
      }
    };

    window.addEventListener("keydown", handleKeyDown);

    return () => {
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [open, onClose]);

  const handleChange = (event) => {
    const { name, value } = event.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));

    setError("");
  };

  const handleSubmit = (event) => {
    event.preventDefault();

    if (!formData.NamaProyek.trim()) {
      setError("Nama proyek wajib diisi.");
      return;
    }

    if (!formData.Jenis) {
      setError("Pilih jenis proyek.");
      return;
    }

    if (!formData.Perizinan) {
      setError("Pilih keterangan perizinan.");
      return;
    }

    onSubmit(formData);
  };

  return (
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center overflow-y-auto p-4">
          <motion.button
            type="button"
            aria-label="Tutup modal"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 cursor-default bg-slate-950/55 backdrop-blur-sm"
          />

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
            className="relative z-10 w-full max-w-lg overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
              <div className="flex items-center gap-3">
                <span className="grid h-9 w-9 place-items-center rounded-xl bg-blue-50 text-[#0875D1]">
                  <FolderPlus size={18} />
                </span>

                <div>
                  <h2
                    id="tambah-proyek-title"
                    className="text-sm font-bold text-slate-800"
                  >
                    Tambah Proyek
                  </h2>

                  <p className="mt-0.5 text-[10px] text-slate-400">
                    Lengkapi identitas proyek baru
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={onClose}
                aria-label="Tutup"
                className="rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
              >
                <X size={17} />
              </button>
            </div>

            <form
              onSubmit={handleSubmit}
              className="space-y-4 p-5"
            >
              {error && (
                <div className="flex items-center gap-2 rounded-lg border border-red-200 bg-red-50 px-3 py-2.5 text-xs text-red-700">
                  <AlertCircle size={15} />
                  {error}
                </div>
              )}

              <div>
                <label
                  htmlFor="NamaProyek"
                  className="mb-1.5 block text-xs font-semibold text-slate-700"
                >
                  Nama Proyek <span className="text-red-500">*</span>
                </label>

                <input
                  id="NamaProyek"
                  name="NamaProyek"
                  value={formData.NamaProyek}
                  onChange={handleChange}
                  placeholder="Contoh: SUTT 150 kV Bandung Selatan - Cibatu"
                  className="h-10 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 text-xs text-slate-700 outline-none transition placeholder:text-slate-400 focus:border-[#0875D1] focus:bg-white focus:ring-2 focus:ring-blue-100"
                />
              </div>

              <div>
                <label
                  htmlFor="Jenis"
                  className="mb-1.5 block text-xs font-semibold text-slate-700"
                >
                  Jenis Proyek <span className="text-red-500">*</span>
                </label>

                <select
                  id="Jenis"
                  name="Jenis"
                  value={formData.Jenis}
                  onChange={handleChange}
                  className="h-10 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 text-xs text-slate-700 outline-none transition focus:border-[#0875D1] focus:bg-white focus:ring-2 focus:ring-blue-100"
                >
                  <option value="">Pilih jenis proyek</option>

                  {JENIS_OPTIONS.map((item) => (
                    <option
                      key={item.value}
                      value={item.value}
                    >
                      {item.label}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="Perizinan"
                  className="mb-1.5 block text-xs font-semibold text-slate-700"
                >
                  Keterangan Perizinan{" "}
                  <span className="text-red-500">*</span>
                </label>

                <select
                  id="Perizinan"
                  name="Perizinan"
                  value={formData.Perizinan}
                  onChange={handleChange}
                  className="h-10 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 text-xs text-slate-700 outline-none transition focus:border-[#0875D1] focus:bg-white focus:ring-2 focus:ring-blue-100"
                >
                  <option value="">Pilih keterangan</option>

                  {PERIZINAN_OPTIONS.map((item) => (
                    <option key={item} value={item}>
                      {item}
                    </option>
                  ))}
                </select>
              </div>

              <div className="rounded-lg bg-blue-50 px-3 py-2.5 text-[10px] leading-relaxed text-blue-700">
                Catatan: proyek baru akan masuk ke daftar lokal browser.
                Data awal empat bidang pekerjaan belum dibuat karena
                ProjectDataContext tetap dipertahankan tanpa perubahan.
              </div>

              <div className="flex justify-end gap-2 border-t border-slate-100 pt-4">
                <button
                  type="button"
                  onClick={onClose}
                  className="rounded-lg px-4 py-2 text-xs font-semibold text-slate-600 transition hover:bg-slate-100"
                >
                  Batal
                </button>

                <button
                  type="submit"
                  className="inline-flex items-center gap-2 rounded-lg bg-[#0875D1] px-4 py-2 text-xs font-semibold text-white transition hover:bg-[#0666b8]"
                >
                  <Plus size={14} />
                  Simpan Proyek
                </button>
              </div>
            </form>
          </motion.section>
        </div>
      )}
    </AnimatePresence>
  );
}