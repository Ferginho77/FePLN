import { useRef, useState } from "react";
import {
  X,
  Upload,
  FileUp,
  CheckCircle2,
  AlertCircle,
  LoaderCircle,
  MapPin,
  Route,
  Pentagon,
} from "lucide-react";

import { parseKmz } from "../../utils/visualisasi-proyek/kmzParser.js";

export default function FormInputKMZ({
  project,
  onUpload,
  onClose,
  storageReady,
}) {
  const inputRef = useRef(null);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [summary, setSummary] = useState(null);

  const handleFile = async (file) => {
    if (!file) return;

    setError("");
    setSuccess("");
    setSummary(null);

    if (!project) {
      setError("Pilih proyek terlebih dahulu sebelum mengunggah KMZ.");
      return;
    }

    if (!file.name.toLowerCase().endsWith(".kmz")) {
      setError("Format file tidak sesuai. Silakan pilih file KMZ.");
      return;
    }

    if (!storageReady) {
      setError("Penyimpanan lokal belum siap. Silakan tunggu sebentar.");
      return;
    }

    setLoading(true);

    try {
      const result = await parseKmz(file);

      await onUpload({
        projectId: project.ProyekId,
        projectName: project.NamaProyek,
        category: project.category,
        file,
        ...result,
      });

      setSummary(result.summary);
      setSuccess(
        `${result.summary.total} objek berhasil disimpan dan dimuat ke peta.`,
      );
    } catch (err) {
      setError(err.message || "File KMZ gagal diproses atau disimpan.");
    } finally {
      setLoading(false);

      if (inputRef.current) {
        inputRef.current.value = "";
      }
    }
  };

  return (
    <div className="visual-modal-backdrop" onMouseDown={onClose}>
      <section
        className="visual-modal visual-upload-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="visual-upload-title"
        onMouseDown={(event) => event.stopPropagation()}
      >
        <div className="visual-modal-header">
          <div className="visual-modal-heading">
            <span className="visual-modal-icon">
              <FileUp size={19} />
            </span>

            <div>
              <h2 id="visual-upload-title">Upload File KMZ</h2>
              <p>Tambahkan data koordinat dan jalur proyek ke peta.</p>
            </div>
          </div>

          <button
            type="button"
            className="visual-modal-close"
            onClick={onClose}
            aria-label="Tutup popup"
            disabled={loading}
          >
            <X size={19} />
          </button>
        </div>

        <div className="visual-modal-body">
          <div className="visual-upload-project">
            <span>PROYEK TUJUAN</span>
            <strong>{project?.NamaProyek || "Belum ada proyek dipilih"}</strong>
            <small>{project?.category || "Pilih proyek dari filter proyek"}</small>
          </div>

          {!project ? (
            <div className="visual-inline-alert warning">
              <AlertCircle size={17} />
              <span>Pilih proyek terlebih dahulu melalui filter di halaman Visualisasi Proyek.</span>
            </div>
          ) : (
            <button
              type="button"
              className="visual-upload-dropzone"
              onClick={() => inputRef.current?.click()}
              disabled={loading || !storageReady}
            >
              {loading ? (
                <LoaderCircle size={30} className="visual-spin" />
              ) : (
                <Upload size={30} />
              )}

              <strong>
                {loading ? "Memproses dan menyimpan KMZ..." : "Pilih file KMZ"}
              </strong>

              <span>
                {loading
                  ? "Mohon tunggu sampai proses selesai."
                  : "Klik di sini untuk memilih file dari perangkat Anda."}
              </span>

              <small>Format yang didukung: .KMZ</small>
            </button>
          )}

          <input
            ref={inputRef}
            type="file"
            accept=".kmz,application/vnd.google-earth.kmz"
            className="visual-hidden-input"
            onChange={(event) => handleFile(event.target.files?.[0])}
          />

          {!storageReady && (
            <div className="visual-inline-alert warning">
              <AlertCircle size={17} />
              <span>Menyiapkan penyimpanan lokal...</span>
            </div>
          )}

          {error && (
            <div className="visual-inline-alert error">
              <AlertCircle size={17} />
              <span>{error}</span>
            </div>
          )}

          {success && (
            <div className="visual-upload-result">
              <div className="visual-inline-alert success">
                <CheckCircle2 size={17} />
                <span>{success}</span>
              </div>

              {summary && (
                <div className="visual-upload-summary">
                  <div>
                    <MapPin size={15} />
                    <span>Titik</span>
                    <strong>{summary.points}</strong>
                  </div>

                  <div>
                    <Route size={15} />
                    <span>Garis</span>
                    <strong>{summary.lines}</strong>
                  </div>

                  <div>
                    <Pentagon size={15} />
                    <span>Area</span>
                    <strong>{summary.polygons}</strong>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>

        <div className="visual-modal-footer">
          <button
            type="button"
            className="visual-button-secondary"
            onClick={onClose}
            disabled={loading}
          >
            {success ? "Selesai" : "Tutup"}
          </button>

          {success && (
            <span className="visual-footer-success">
              <CheckCircle2 size={14} />
              Data tersimpan di perangkat
            </span>
          )}
        </div>
      </section>
    </div>
  );
}