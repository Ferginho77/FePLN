import { createPortal } from "react-dom";
import { useMemo, useState } from "react";
import {
  Upload,
  FileSpreadsheet,
  X,
  CheckCircle2,
  AlertCircle,
  RefreshCw,
} from "lucide-react";

import { parseBidangExcelFile } from "../../utils/importBidangExcel";

export default function ImportBidangExcelDialog({
  data = [],
  onChange,
  domain,
  sheetName,
  nominalField,
  sertiDefault,
  title,
}) {
  const [open, setOpen] = useState(false);
  const [file, setFile] = useState(null);
  const [parsed, setParsed] = useState(null);
  const [loading, setLoading] = useState(false);

  const closeModal = () => {
    setOpen(false);
    setFile(null);
    setParsed(null);
    setLoading(false);
  };

  const comparison = useMemo(() => {
    if (!parsed) {
      return { added: 0, updated: 0 };
    }

    const existingNumbers = new Set(
      data.map((item) =>
        String(item.NoBidang ?? "").trim().toLowerCase(),
      ),
    );

    let added = 0;
    let updated = 0;

    parsed.valid.forEach((item) => {
      if (
        existingNumbers.has(
          String(item.NoBidang).trim().toLowerCase(),
        )
      ) {
        updated += 1;
      } else {
        added += 1;
      }
    });

    return { added, updated };
  }, [data, parsed]);

  const handleFileChange = async (event) => {
    const selectedFile = event.target.files?.[0];

    if (!selectedFile) return;

    setFile(selectedFile);
    setParsed(null);
    setLoading(true);

    try {
      const result = await parseBidangExcelFile(
        selectedFile,
        sheetName,
      );

      setParsed(result);
    } catch {
      setParsed({
        valid: [],
        errors: [
          {
            row: "-",
            reason: "Terjadi kesalahan ketika membaca file Excel.",
          },
        ],
        skippedExample: 0,
      });
    } finally {
      setLoading(false);
    }
  };

  const handleImport = () => {
    if (!parsed?.valid?.length) return;

    const nextData = [...data];

    parsed.valid.forEach((row, index) => {
      const nomorKey = row.NoBidang.trim().toLowerCase();

      const existingIndex = nextData.findIndex(
        (item) =>
          String(item.NoBidang ?? "").trim().toLowerCase() ===
          nomorKey,
      );

      const fields = {
        NamaGrup: row.NamaGrup,
        NoBidang: row.NoBidang,
        Luas: row.Luas,
        Status: row.Status,
        Desa: row.Desa,
        Kecamatan: row.Kecamatan,
        Kabupaten: row.Kabupaten,
        Pemilik: row.Pemilik,
        AlasHak: row.AlasHak,
        [nominalField]: row.nominal,
      };

      if (existingIndex >= 0) {
        // Update data lama dengan tetap mempertahankan ID,
        // status sertifikasi, dan properti lain yang tidak
        // tersedia pada template Excel.
        nextData[existingIndex] = {
          ...nextData[existingIndex],
          ...fields,
          id: nextData[existingIndex].id,
          SertiStatus:
            nextData[existingIndex].SertiStatus || sertiDefault,
        };
      } else {
        nextData.push({
          ...fields,
          id: `BID-IMPORT-${Date.now()}-${index}`,
          SertiStatus: sertiDefault,
        });
      }
    });

    onChange?.(nextData);
    closeModal();
  };

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="inline-flex items-center justify-center gap-2 rounded-lg border border-[#0875D1] bg-white px-3 py-2 text-xs font-semibold text-[#0875D1] transition hover:bg-blue-50"
      >
        <Upload size={15} />
        Import Excel
      </button>

      {open &&
        createPortal(
          <div
            className="fixed inset-0 z-[10000] flex items-center justify-center overflow-y-auto bg-slate-900/50 p-4 backdrop-blur-[2px]"
            onMouseDown={(event) => {
              if (event.target === event.currentTarget) {
                closeModal();
              }
            }}
          >
            <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-xl bg-white shadow-2xl">
              <div className="flex items-center justify-between border-b border-slate-100 p-4">
                <div>
                  <h3 className="text-sm font-bold text-slate-800">
                    Import Data {title}
                  </h3>

                  <p className="mt-1 text-xs text-slate-500">
                    Gunakan template Excel resmi GARIS.
                  </p>
                </div>

                <button
                  type="button"
                  onClick={closeModal}
                  className="rounded-lg p-2 text-slate-400 transition hover:bg-slate-100"
                >
                  <X size={18} />
                </button>
              </div>

              <div className="space-y-4 p-4">
                <div className="rounded-lg border border-dashed border-slate-300 bg-slate-50 p-5 text-center">
                  <FileSpreadsheet
                    size={30}
                    className="mx-auto text-[#0875D1]"
                  />

                  <p className="mt-2 text-xs font-semibold text-slate-700">
                    Pilih file template Excel
                  </p>

                  <p className="mt-1 text-[11px] text-slate-400">
                    Format .xlsx atau .xls
                  </p>

                  <input
                    type="file"
                    accept=".xlsx,.xls"
                    onChange={handleFileChange}
                    className="mt-3 block w-full text-xs text-slate-500 file:mr-3 file:rounded-lg file:border-0 file:bg-[#0875D1] file:px-3 file:py-2 file:text-xs file:font-semibold file:text-white hover:file:bg-[#0665B7]"
                  />

                  {file && (
                    <p className="mt-2 break-all text-[11px] text-slate-600">
                      {file.name}
                    </p>
                  )}
                </div>

                {loading && (
                  <div className="flex items-center gap-2 rounded-lg bg-blue-50 p-3 text-xs text-[#0875D1]">
                    <RefreshCw size={15} className="animate-spin" />
                    Membaca dan memvalidasi Excel...
                  </div>
                )}

                {parsed && !loading && (
                  <>
                    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                      <Summary
                        label="Data Baru"
                        value={comparison.added}
                        color="blue"
                      />

                      <Summary
                        label="Data Diperbarui"
                        value={comparison.updated}
                        color="amber"
                      />

                      <Summary
                        label="Contoh Dilewati"
                        value={parsed.skippedExample}
                        color="slate"
                      />
                    </div>

                    {parsed.errors.length > 0 && (
                      <div className="rounded-lg border border-amber-200 bg-amber-50 p-3">
                        <div className="flex items-center gap-2 text-xs font-semibold text-amber-800">
                          <AlertCircle size={15} />
                          {parsed.errors.length} baris perlu diperiksa
                        </div>

                        <div className="mt-2 max-h-32 space-y-1 overflow-y-auto">
                          {parsed.errors.map((error, index) => (
                            <p
                              key={`${error.row}-${index}`}
                              className="text-[11px] text-amber-800"
                            >
                              Baris {error.row}: {error.reason}
                            </p>
                          ))}
                        </div>
                      </div>
                    )}

                    {parsed.valid.length > 0 && (
                      <div className="overflow-hidden rounded-lg border border-slate-200">
                        <div className="border-b border-slate-100 bg-slate-50 px-3 py-2">
                          <p className="text-xs font-semibold text-slate-700">
                            Pratinjau Data ({parsed.valid.length} bidang)
                          </p>
                        </div>

                        <div className="max-h-48 overflow-auto">
                          <table className="w-full min-w-[500px] text-left">
                            <thead className="sticky top-0 bg-white">
                              <tr className="text-[10px] uppercase text-slate-400">
                                <th className="px-3 py-2">Grup</th>
                                <th className="px-3 py-2">Nomor Bidang</th>
                                <th className="px-3 py-2">Pemilik</th>
                                <th className="px-3 py-2">Status</th>
                              </tr>
                            </thead>

                            <tbody className="divide-y divide-slate-100">
                              {parsed.valid.slice(0, 20).map((row) => (
                                <tr
                                  key={`${row.NoBidang}-${row.excelRow}`}
                                  className="text-xs text-slate-600"
                                >
                                  <td className="px-3 py-2">
                                    {row.NamaGrup}
                                  </td>
                                  <td className="px-3 py-2 font-medium">
                                    {row.NoBidang}
                                  </td>
                                  <td className="px-3 py-2">
                                    {row.Pemilik}
                                  </td>
                                  <td className="px-3 py-2">
                                    {row.Status}
                                  </td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>

                        {parsed.valid.length > 20 && (
                          <p className="border-t border-slate-100 px-3 py-2 text-[10px] text-slate-400">
                            Menampilkan 20 dari {parsed.valid.length} data.
                          </p>
                        )}
                      </div>
                    )}

                    {comparison.updated > 0 && (
                      <div className="rounded-lg border border-amber-200 bg-amber-50 p-3 text-xs leading-relaxed text-amber-800">
                        <strong>Perhatian:</strong> ditemukan{" "}
                        {comparison.updated} nomor bidang yang sudah
                        terdaftar. Jika dilanjutkan, informasi bidang
                        tersebut akan diperbarui mengikuti Excel.
                        ID dan status sertifikasi yang sudah ada tetap
                        dipertahankan.
                      </div>
                    )}

                    {parsed.valid.length > 0 && (
                      <div className="flex items-start gap-2 text-[11px] text-emerald-700">
                        <CheckCircle2 size={15} className="shrink-0" />
                        Data valid siap disimpan ke proyek ini.
                      </div>
                    )}
                  </>
                )}
              </div>

              <div className="flex justify-end gap-2 border-t border-slate-100 p-4">
                <button
                  type="button"
                  onClick={closeModal}
                  className="rounded-lg border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-50"
                >
                  Batal
                </button>

                <button
                  type="button"
                  onClick={handleImport}
                  disabled={!parsed?.valid?.length || loading}
                  className="rounded-lg bg-[#0875D1] px-4 py-2 text-xs font-semibold text-white transition hover:bg-[#0665B7] disabled:cursor-not-allowed disabled:opacity-40"
                >
                  Konfirmasi dan Import
                </button>
              </div>
            </div>
          </div>,
          document.body,
        )}
    </>
  );
}

function Summary({ label, value, color }) {
  const colors = {
    blue: "bg-blue-50 text-blue-700",
    amber: "bg-amber-50 text-amber-700",
    slate: "bg-slate-100 text-slate-600",
  };

  return (
    <div className={`rounded-lg p-3 ${colors[color]}`}>
      <p className="text-[10px] font-medium">{label}</p>
      <p className="mt-1 text-lg font-bold tabular-nums">{value}</p>
    </div>
  );
}
