import { useState } from "react";
import {
  X,
  Database,
  FileArchive,
  Download,
  Trash2,
  CalendarDays,
  HardDrive,
  AlertCircle,
  CheckCircle2,
  LoaderCircle,
} from "lucide-react";

import {
  deleteKmzProject,
  downloadKmzProject,
} from "../../utils/visualisasi-proyek/kmzStorage.js";

function formatFileSize(size = 0) {
  if (size < 1024) return `${size} B`;
  if (size < 1024 * 1024) return `${(size / 1024).toFixed(1)} KB`;
  return `${(size / (1024 * 1024)).toFixed(2)} MB`;
}

function formatDate(value) {
  if (!value) return "-";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "-";

  return date.toLocaleString("id-ID", {
    dateStyle: "medium",
    timeStyle: "short",
  });
}

export default function ManajemenKMZ({
  files = {},
  onDelete,
  onClose,
}) {
  const [processingId, setProcessingId] = useState("");
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const savedFiles = Object.values(files).sort((a, b) => {
    return new Date(b.updatedAt || b.savedAt || 0) -
      new Date(a.updatedAt || a.savedAt || 0);
  });

  const handleDownload = async (file) => {
    setError("");
    setNotice("");
    setProcessingId(file.projectId);

    try {
      await downloadKmzProject(file.projectId);
      setNotice(`File ${file.fileName} berhasil disiapkan untuk diunduh.`);
    } catch (err) {
      setError(err.message || "File KMZ gagal diunduh.");
    } finally {
      setProcessingId("");
    }
  };

  const handleDelete = async (file) => {
    const confirmed = window.confirm(
      `Hapus file KMZ "${file.fileName}" dari proyek "${file.projectName}"?\n\nData visualisasi proyek ini akan dihapus dari penyimpanan lokal. Anda dapat mengunggah kembali file KMZ kapan saja.`,
    );

    if (!confirmed) return;

    setError("");
    setNotice("");
    setProcessingId(file.projectId);

    try {
      await deleteKmzProject(file.projectId);
      await onDelete(file.projectId);

      setNotice(
        `File KMZ ${file.fileName} berhasil dihapus. Anda dapat mengunggah kembali file KMZ untuk proyek ini.`,
      );
    } catch (err) {
      setError(err.message || "File KMZ gagal dihapus.");
    } finally {
      setProcessingId("");
    }
  };

  return (
    <div className="visual-modal-backdrop" onMouseDown={onClose}>
      <section
        className="visual-modal visual-management-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="visual-management-title"
        onMouseDown={(event) => event.stopPropagation()}
      >
        <div className="visual-modal-header">
          <div className="visual-modal-heading">
            <span className="visual-modal-icon">
              <Database size={19} />
            </span>

            <div>
              <h2 id="visual-management-title">Manajemen File KMZ</h2>
              <p>Kelola file KMZ yang tersimpan pada perangkat ini.</p>
            </div>
          </div>

          <button
            type="button"
            className="visual-modal-close"
            onClick={onClose}
            aria-label="Tutup popup"
            disabled={Boolean(processingId)}
          >
            <X size={19} />
          </button>
        </div>

        <div className="visual-modal-body">
          <div className="visual-management-summary">
            <div>
              <Database size={17} />
              <span>Total proyek tersimpan</span>
            </div>
            <strong>{savedFiles.length}</strong>
          </div>

          {error && (
            <div className="visual-inline-alert error">
              <AlertCircle size={17} />
              <span>{error}</span>
            </div>
          )}

          {notice && (
            <div className="visual-inline-alert success">
              <CheckCircle2 size={17} />
              <span>{notice}</span>
            </div>
          )}

          {savedFiles.length === 0 ? (
            <div className="visual-management-empty">
              <FileArchive size={34} />
              <strong>Belum ada file KMZ tersimpan</strong>
              <span>File KMZ yang Anda unggah akan muncul di bagian ini.</span>
            </div>
          ) : (
            <div className="visual-management-list">
              {savedFiles.map((file) => {
                const isProcessing = processingId === file.projectId;

                return (
                  <article
                    className="visual-management-item"
                    key={file.projectId}
                  >
                    <div className="visual-management-file-icon">
                      <FileArchive size={20} />
                    </div>

                    <div className="visual-management-file-info">
                      <strong title={file.fileName}>
                        {file.fileName || "File KMZ"}
                      </strong>

                      <span>{file.projectName || "Proyek tidak diketahui"}</span>

                      <div className="visual-management-meta">
                        <span>
                          <HardDrive size={12} />
                          {formatFileSize(file.fileSize)}
                        </span>

                        <span>
                          <CalendarDays size={12} />
                          {formatDate(file.savedAt)}
                        </span>
                      </div>
                    </div>

                    <div className="visual-management-actions">
                      <button
                        type="button"
                        className="visual-icon-button"
                        title="Unduh file KMZ"
                        aria-label={`Unduh ${file.fileName}`}
                        disabled={isProcessing}
                        onClick={() => handleDownload(file)}
                      >
                        {isProcessing ? (
                          <LoaderCircle size={16} className="visual-spin" />
                        ) : (
                          <Download size={16} />
                        )}
                      </button>

                      <button
                        type="button"
                        className="visual-icon-button danger"
                        title="Hapus file KMZ"
                        aria-label={`Hapus ${file.fileName}`}
                        disabled={isProcessing}
                        onClick={() => handleDelete(file)}
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </div>

        <div className="visual-modal-footer">
          <span className="visual-management-footnote">
            <Database size={13} />
            File tersimpan secara lokal di browser perangkat ini.
          </span>

          <button
            type="button"
            className="visual-button-secondary"
            onClick={onClose}
            disabled={Boolean(processingId)}
          >
            Tutup
          </button>
        </div>
      </section>
    </div>
  );
}