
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

    if (!project) {
      setError("Pilih proyek terlebih dahulu.");
      return;
    }

    if (!file.name.toLowerCase().endsWith(".kmz")) {
      setError("Format tidak sesuai. Silakan pilih file KMZ.");
      return;
    }

    setLoading(true);

    try {
      const result = await parseKmz(file);

      // Menyimpan hasil parsing beserta file KMZ asli.
      await onUpload({
        projectId: project.ProyekId,
        projectName: project.NamaProyek,
        category: project.category,
        file,
        ...result,
      });

      setSuccess(
        `${result.summary.total} objek berhasil disimpan dan dimuat ke peta.`
      );
    } catch (err) {
      setError(
        err.message || "File KMZ gagal diproses atau disimpan."
      );
    } finally {
      setLoading(false);

      if (inputRef.current) {
        inputRef.current.value = "";
      }
    }
  };

  return (
    <section className="visual-uploader">
      <div className="visual-uploader-heading">
        <div className="visual-uploader-icon">
          <FileUp size={17} />
        </div>

        <div>
          <h3>Import KMZ</h3>
          <p>Unggah jalur dan koordinat proyek</p>
        </div>
      </div>

      <button
        type="button"
        disabled={!project || loading}
        onClick={() => inputRef.current?.click()}
        className="visual-uploader-button"
      >
        {loading ? (
          <LoaderCircle size={16} className="animate-spin" />
        ) : (
          <Upload size={16} />
        )}

        <span>
          {loading ? "Menyimpan data..." : "Pilih File KMZ"}
        </span>
      </button>

      <input
        ref={inputRef}
        type="file"
        accept=".kmz,application/vnd.google-earth.kmz"
        className="visual-uploader-input"
        onChange={(event) =>
          handleFile(event.target.files?.[0])
        }
      />

      <p className="visual-uploader-hint">
        Format yang didukung: .KMZ
      </p>

      {!project && (
        <div className="visual-uploader-warning">
          Pilih proyek terlebih dahulu untuk mengaktifkan upload.
        </div>
      )}

      {error && (
        <div className="visual-uploader-message error">
          <AlertCircle size={15} />
          <span>{error}</span>
        </div>
      )}

      {success && (
        <div className="visual-uploader-message success">
          <CheckCircle2 size={15} />
          <span>{success}</span>
        </div>
      )}
    </section>
  );
}
