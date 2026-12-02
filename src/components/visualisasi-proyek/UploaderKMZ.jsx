
import { useRef, useState } from "react";
import {
  FileUp,
  Upload,
  CheckCircle2,
  AlertCircle,
  LoaderCircle,
} from "lucide-react";

import { parseKmz } from "../../utils/visualisasi-proyek/kmzParser.js";

export default function UploaderKMZ({ project, onUpload }) {
  const inputRef = useRef(null);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const handleFile = async (file) => {
    if (!file) return;

    setError("");
    setSuccess("");

    if (!file.name.toLowerCase().endsWith(".kmz")) {
      setError("Format tidak sesuai. Silakan pilih file KMZ.");
      return;
    }

    if (!project) {
      setError("Pilih proyek terlebih dahulu.");
      return;
    }

    setLoading(true);

    try {
      const result = await parseKmz(file);

      onUpload({
        projectId: project.ProyekId,
        projectName: project.NamaProyek,
        category: project.category,
        ...result,
      });

      setSuccess(
        `${result.summary.total} objek berhasil dibaca dari KMZ.`
      );
    } catch (err) {
      setError(err.message || "File KMZ gagal diproses.");
    } finally {
      setLoading(false);

      if (inputRef.current) {
        inputRef.current.value = "";
      }
    }
  };

  return (
    <section className="rounded-xl border border-slate-200 bg-white p-4">
      <div className="mb-3 flex items-center gap-3">
        <div className="rounded-lg bg-blue-50 p-2.5 text-blue-700">
          <FileUp size={21} />
        </div>

        <div>
          <h3 className="text-sm font-bold text-slate-800">
            Import Data KMZ
          </h3>
          <p className="text-xs text-slate-500">
            Unggah koordinat dan jalur proyek.
          </p>
        </div>
      </div>

      <div className="mb-3 rounded-lg bg-slate-50 p-3">
        <p className="text-[10px] font-medium uppercase tracking-wide text-slate-400">
          Proyek tujuan
        </p>

        <p className="mt-1 text-xs font-semibold text-slate-700">
          {project?.NamaProyek || "Pilih proyek terlebih dahulu"}
        </p>
      </div>

      <button
        type="button"
        disabled={loading || !project}
        onClick={() => inputRef.current?.click()}
        className="flex w-full items-center justify-center gap-2 rounded-lg border-2 border-dashed border-blue-200 bg-blue-50/50 px-4 py-5 text-sm font-semibold text-blue-700 transition hover:border-blue-400 hover:bg-blue-50 disabled:cursor-not-allowed disabled:opacity-50"
      >
        {loading ? (
          <LoaderCircle size={18} className="animate-spin" />
        ) : (
          <Upload size={18} />
        )}

        {loading ? "Memproses KMZ..." : "Pilih File KMZ"}
      </button>

      <input
        ref={inputRef}
        type="file"
        accept=".kmz,application/vnd.google-earth.kmz"
        className="hidden"
        onChange={(event) =>
          handleFile(event.target.files?.[0])
        }
      />

      <p className="mt-2 text-center text-[11px] text-slate-400">
        Hanya format .kmz yang didukung
      </p>

      {error && (
        <div className="mt-3 flex items-start gap-2 rounded-lg bg-red-50 p-3 text-xs text-red-700">
          <AlertCircle size={16} className="mt-0.5 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {success && (
        <div className="mt-3 flex items-start gap-2 rounded-lg bg-emerald-50 p-3 text-xs text-emerald-700">
          <CheckCircle2 size={16} className="mt-0.5 shrink-0" />
          <span>{success}</span>
        </div>
      )}
    </section>
  );
}
