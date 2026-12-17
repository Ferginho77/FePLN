
import { useRef, useState } from "react";
import {
  X,
  Upload,
  FileUp,
  AlertCircle,
  LoaderCircle,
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

  const handleFile = async (file) => {
    if (!file) return;

    setError("");

    if (!project) {
      setError("Pilih proyek terlebih dahulu sebelum mengunggah file.");
      return;
    }

    const fileName = file.name.toLowerCase();

    if (!fileName.endsWith(".kml") && !fileName.endsWith(".kmz")) {
      setError("Format file tidak sesuai. Silakan pilih file KML atau KMZ.");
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

      // Popup hanya ditutup setelah parsing dan penyimpanan berhasil.
      onClose();
    } catch (err) {
      setError(
        err.message || "File KML/KMZ gagal diproses atau disimpan."
      );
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
              <h2 id="visual-upload-title">Upload File KML / KMZ</h2>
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
            <small>
              {project?.category || "Pilih proyek dari filter proyek"}
            </small>
          </div>

          {!project ? (
            <div className="visual-inline-alert warning">
              <AlertCircle size={17} />
              <span>
                Pilih proyek terlebih dahulu melalui filter proyek di
                halaman Visualisasi Proyek.
              </span>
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
                {loading
                  ? "Memproses dan menyimpan file..."
                  : "Pilih file KML atau KMZ"}
              </strong>

              <span>
                {loading
                  ? "Mohon tunggu sampai proses selesai."
                  : "Klik di sini untuk memilih file dari perangkat Anda."}
              </span>

              <small>Format yang didukung: .KML dan .KMZ</small>
            </button>
          )}

          <input
            ref={inputRef}
            type="file"
            accept=".kml,.kmz,application/vnd.google-earth.kml+xml,application/vnd.google-earth.kmz,application/xml,text/xml"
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
        </div>

        <div className="visual-modal-footer">
          <button
            type="button"
            className="visual-button-secondary"
            onClick={onClose}
            disabled={loading}
          >
            Tutup
          </button>
        </div>
      </section>
    </div>
  );
}
