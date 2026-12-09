import { useMemo, useState } from "react";
import { motion } from "framer-motion";
import {
  X,
  Plus,
  Trash2,
  CalendarDays,
  Info,
  Lock,
  AlertCircle,
} from "lucide-react";

import {
  hitungDeadlineKonfirmasi,
  hitungStatusDeadline,
  hitungTotalEstimasi,
} from "../../../data-dumy/datadummyanggaranoperasional";

import { dataDumyProyek } from "../../../data-dumy/datadumyproyek";
import {
  dataDumyPengadaanTanah,
} from "../../../data-dumy/datadumypengadaantanah";
import {
  dataDumyKompensasiROW,
} from "../../../data-dumy/datadumykompensasirow";
import {
  DATA_DUMMY_PERIZINAN,
} from "../../../data-dumy/datadumyperizinan";
import {
  TAHAPAN_SERTIFIKASI,
} from "../../../context/ProjectDataContext";

const BULAN = [
  "Januari",
  "Februari",
  "Maret",
  "April",
  "Mei",
  "Juni",
  "Juli",
  "Agustus",
  "September",
  "Oktober",
  "November",
  "Desember",
];

const BIDANG = [
  { id: "pengadaan", nama: "Pengadaan Tanah" },
  { id: "row", nama: "Kompensasi ROW" },
  { id: "sertifikasi", nama: "Sertifikasi" },
  { id: "perizinan", nama: "Perizinan" },
];

const RUPIAH = (value) =>
  new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(Number(value) || 0);

const PROJECT_TYPE = (jenis) => {
  const value = String(jenis || "").toLowerCase();

  if (value.includes("gardu")) return "GI";
  if (value.includes("saluran")) return "SUTT";
  if (value.includes("pembangkit")) return "Pembangkit";

  return jenis || "";
};

const buatAktivitasKosong = () => ({
  id: "",
  activityName: "",
  description: "",
  projectId: "",
  projectName: "",
  projectType: "",
  bidangKey: "",
  bidangName: "",
  permitId: null,
  permitName: null,
  stageId: "",
  stageName: "",
  activityDate: "",
  estimatedBudget: "",
  followUpStatus: "PENDING",
  persekotId: null,
});

const inputClass =
  "w-full rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-xs text-slate-700 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100 disabled:cursor-not-allowed disabled:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:disabled:bg-slate-800/70";

const labelClass =
  "mb-1.5 block text-xs font-medium text-slate-500 dark:text-slate-400";

export default function FormRencanaBulanan({
  mode = "create",
  plan,
  activities = [],
  allPlans = [],
  allItems = [],
  onClose,
  onSave,
}) {
  const sekarang = new Date();

  const [month, setMonth] = useState(
    plan?.month || sekarang.getMonth() + 1
  );

  const [year, setYear] = useState(
    plan?.year || sekarang.getFullYear()
  );

  const [rows, setRows] = useState(
    activities.length
      ? activities.map((item) => ({
          ...buatAktivitasKosong(),
          ...item,
          estimatedBudget: String(item.estimatedBudget ?? ""),
          projectId: String(item.projectId || ""),
          stageId:
            item.stageId === null || item.stageId === undefined
              ? ""
              : String(item.stageId),
          permitId: item.permitId || "",
        }))
      : [buatAktivitasKosong()]
  );

  const [error, setError] = useState("");

  const isRevision = mode === "revision";
  const isCreate = mode === "create";

  const updateRow = (index, field, value) => {
    setRows((current) =>
      current.map((row, i) =>
        i === index ? { ...row, [field]: value } : row
      )
    );
  };

  const tambahAktivitas = () => {
    setRows((current) => [
      ...current,
      buatAktivitasKosong(),
    ]);
  };

  const hapusAktivitas = (index) => {
    const row = rows[index];

    if (row?.persekotId) return;

    const setuju = window.confirm(
      `Hapus Aktivitas ${index + 1} dari rencana ini?`
    );

    if (!setuju) return;

    setRows((current) =>
      current.filter((_, i) => i !== index)
    );
  };

  const proyekTerpilih = (projectId) =>
    dataDumyProyek.find(
      (item) => String(item.ProyekId) === String(projectId)
    );

  const izinTerpilih = (projectId) => {
    const data = DATA_DUMMY_PERIZINAN.find(
      (item) => String(item.projectId) === String(projectId)
    );

    return (data?.daftarIzin || []).filter(
      (izin) => izin.digunakan !== false
    );
  };

  const getTahapan = (row) => {
    if (!row.projectId || !row.bidangKey) return [];

    if (row.bidangKey === "pengadaan") {
      return (
        dataDumyPengadaanTanah[row.projectId]?.tahapan || []
      ).map((item) => ({
        id: item.id,
        nama: item.nama,
      }));
    }

    if (row.bidangKey === "row") {
      return (
        dataDumyKompensasiROW[row.projectId]?.tahapan || []
      ).map((item) => ({
        id: item.id,
        nama: item.nama,
      }));
    }

    if (row.bidangKey === "sertifikasi") {
      return TAHAPAN_SERTIFIKASI.map((nama, index) => ({
        id: index + 1,
        nama,
      }));
    }

    if (row.bidangKey === "perizinan") {
      const izin = izinTerpilih(row.projectId).find(
        (item) => String(item.id) === String(row.permitId)
      );

      return (izin?.tahapan || []).map((item) => ({
        id: item.id,
        nama: item.nama,
      }));
    }

    return [];
  };

  const totalEstimasi = useMemo(
    () => hitungTotalEstimasi(rows),
    [rows]
  );

  const handleProjectChange = (index, projectId) => {
    const project = proyekTerpilih(projectId);

    setRows((current) =>
      current.map((row, i) =>
        i === index
          ? {
              ...row,
              projectId,
              projectName: project?.NamaProyek || "",
              projectType: PROJECT_TYPE(project?.Jenis),
              bidangKey: "",
              bidangName: "",
              permitId: "",
              permitName: null,
              stageId: "",
              stageName: "",
            }
          : row
      )
    );
  };

  const handleBidangChange = (index, bidangKey) => {
    const bidang = BIDANG.find((item) => item.id === bidangKey);

    setRows((current) =>
      current.map((row, i) =>
        i === index
          ? {
              ...row,
              bidangKey,
              bidangName: bidang?.nama || "",
              permitId: "",
              permitName: null,
              stageId: "",
              stageName: "",
            }
          : row
      )
    );
  };

  const handlePermitChange = (index, permitId) => {
    const row = rows[index];
    const izin = izinTerpilih(row.projectId).find(
      (item) => String(item.id) === String(permitId)
    );

    setRows((current) =>
      current.map((item, i) =>
        i === index
          ? {
              ...item,
              permitId,
              permitName: izin?.jenisIzin || null,
              stageId: "",
              stageName: "",
            }
          : item
      )
    );
  };

  const handleStageChange = (index, stageId) => {
    const row = rows[index];
    const tahapan = getTahapan(row);

    const tahap = tahapan.find(
      (item) => String(item.id) === String(stageId)
    );

    setRows((current) =>
      current.map((item, i) =>
        i === index
          ? {
              ...item,
              stageId,
              stageName: tahap?.nama || "",
            }
          : item
      )
    );
  };

  const submit = (event) => {
    event.preventDefault();
    setError("");

    if (!month || !year || Number(year) < 2020) {
      setError("Periode bulan dan tahun rencana belum valid.");
      return;
    }

    if (isCreate) {
      const duplicate = allPlans.some(
        (item) =>
          Number(item.month) === Number(month) &&
          Number(item.year) === Number(year)
      );

      if (duplicate) {
        setError(
          "Rencana untuk bulan dan tahun tersebut sudah tersedia."
        );
        return;
      }
    }

    if (rows.length === 0) {
      setError("Tambahkan minimal satu aktivitas.");
      return;
    }

    for (let index = 0; index < rows.length; index += 1) {
      const row = rows[index];

      if (!row.activityName.trim()) {
        setError(`Nama Aktivitas ${index + 1} wajib diisi.`);
        return;
      }

      if (!row.projectId || !row.projectName) {
        setError(`Pilih proyek untuk Aktivitas ${index + 1}.`);
        return;
      }

      if (!row.bidangKey || !row.bidangName) {
        setError(`Pilih bidang untuk Aktivitas ${index + 1}.`);
        return;
      }

      if (
        row.bidangKey === "perizinan" &&
        (!row.permitId || !row.permitName)
      ) {
        setError(`Pilih jenis izin untuk Aktivitas ${index + 1}.`);
        return;
      }

      if (!row.stageId || !row.stageName) {
        setError(`Pilih tahapan untuk Aktivitas ${index + 1}.`);
        return;
      }

      if (!row.activityDate) {
        setError(`Tanggal kegiatan Aktivitas ${index + 1} wajib diisi.`);
        return;
      }

      if (Number(row.estimatedBudget) <= 0) {
        setError(
          `Estimasi anggaran Aktivitas ${index + 1} harus lebih dari nol.`
        );
        return;
      }

      if (row.bidangKey !== "perizinan" && row.permitId) {
        setError(
          `Aktivitas ${index + 1} tidak boleh memiliki referensi izin.`
        );
        return;
      }

      const tahapanValid = getTahapan(row).some(
        (item) => String(item.id) === String(row.stageId)
      );

      if (!tahapanValid) {
        setError(
          `Tahapan Aktivitas ${index + 1} tidak sesuai dengan bidang yang dipilih.`
        );
        return;
      }
    }

    const finalActivities = rows.map((row) => {
      const deadline = hitungDeadlineKonfirmasi(
        row.activityDate
      );

      return {
        ...row,
        stageId:
          row.bidangKey === "perizinan"
            ? row.stageId
            : Number(row.stageId),
        permitId: row.permitId || null,
        estimatedBudget: Number(row.estimatedBudget),
        confirmationDeadline: deadline,
        deadlineStatus: hitungStatusDeadline(
          row.activityDate
        ),
      };
    });

    onSave({
      plan: {
        ...(plan || {}),
        month: Number(month),
        year: Number(year),
        totalEstimatedBudget:
          hitungTotalEstimasi(finalActivities),
        totalActivities: finalActivities.length,
      },
      activities: finalActivities,
    });
  };

  const title = isCreate
    ? "Buat Rencana Anggaran"
    : isRevision
      ? "Revisi Rencana Anggaran"
      : "Edit Draft Rencana Anggaran";

  return (
    <motion.div
      className="fixed inset-0 z-[1000] flex items-center justify-center bg-slate-950/50 p-3 backdrop-blur-[2px]"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <motion.form
        onSubmit={submit}
        initial={{ opacity: 0, y: 24, scale: 0.98 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: 16, scale: 0.98 }}
        transition={{ duration: 0.22 }}
        className="flex max-h-[92vh] w-full max-w-5xl flex-col overflow-hidden rounded-2xl bg-white shadow-2xl dark:bg-slate-900"
      >
        <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4 dark:border-slate-800">
          <div>
            <h2 className="text-base font-bold text-slate-800 dark:text-slate-100">
              {title}
            </h2>

            <p className="mt-1 text-xs text-slate-400">
              {isRevision
                ? "Perubahan akan disimpan sebagai revisi dan memerlukan konfirmasi ulang."
                : "Tentukan proyek, bidang, tahapan, dan kebutuhan anggaran setiap aktivitas."}
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-2 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
          >
            <X size={18} />
          </button>
        </div>

        <div className="flex-1 space-y-5 overflow-y-auto p-5">
          <section className="rounded-xl border border-slate-200 p-4 dark:border-slate-700">
            <div className="mb-3 flex items-center gap-2">
              <CalendarDays size={16} className="text-blue-600" />

              <h3 className="text-xs font-bold text-slate-700 dark:text-slate-200">
                Periode Rencana Anggaran
              </h3>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <label>
                <span className={labelClass}>Bulan</span>

                <select
                  value={month}
                  disabled={!isCreate}
                  onChange={(event) =>
                    setMonth(Number(event.target.value))
                  }
                  className={inputClass}
                >
                  {BULAN.map((nama, index) => (
                    <option key={nama} value={index + 1}>
                      {nama}
                    </option>
                  ))}
                </select>
              </label>

              <label>
                <span className={labelClass}>Tahun</span>

                <input
                  type="number"
                  min="2020"
                  max="2100"
                  value={year}
                  disabled={!isCreate}
                  onChange={(event) =>
                    setYear(Number(event.target.value))
                  }
                  className={inputClass}
                />
              </label>
            </div>
          </section>

          <section>
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
              <div>
                <h3 className="text-xs font-bold text-slate-700 dark:text-slate-200">
                  Rincian Aktivitas
                </h3>

                <p className="mt-1 text-[11px] text-slate-400">
                  Setiap aktivitas harus terhubung dengan proyek, bidang, dan tahapan.
                </p>
              </div>

              <button
                type="button"
                onClick={tambahAktivitas}
                className="inline-flex items-center gap-1.5 rounded-lg border border-blue-200 px-3 py-2 text-xs font-semibold text-blue-600 transition hover:bg-blue-50"
              >
                <Plus size={14} />
                Tambah Aktivitas
              </button>
            </div>

            <div className="space-y-3">
              {rows.map((row, index) => {
                const locked = Boolean(row.persekotId);
                const project = proyekTerpilih(row.projectId);
                const izinOptions = izinTerpilih(row.projectId);
                const tahapanOptions = getTahapan(row);

                const deadline = row.activityDate
                  ? hitungDeadlineKonfirmasi(row.activityDate)
                  : null;

                const deadlineStatus = row.activityDate
                  ? hitungStatusDeadline(row.activityDate)
                  : null;

                return (
                  <article
                    key={row.id || `aktivitas-baru-${index}`}
                    className="rounded-xl border border-slate-200 p-4 dark:border-slate-700"
                  >
                    <div className="mb-4 flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-blue-50 text-xs font-bold text-blue-600 dark:bg-blue-500/10 dark:text-blue-400">
                          {index + 1}
                        </span>

                        <div>
                          <p className="text-xs font-bold text-slate-700 dark:text-slate-200">
                            Aktivitas {index + 1}
                          </p>

                          {locked && (
                            <p className="mt-0.5 inline-flex items-center gap-1 text-[10px] text-slate-400">
                              <Lock size={10} />
                              Sudah terhubung ke Persekot Dinas
                            </p>
                          )}
                        </div>
                      </div>

                      {!locked && rows.length > 1 && (
                        <button
                          type="button"
                          onClick={() => hapusAktivitas(index)}
                          title="Hapus aktivitas"
                          className="rounded-lg p-2 text-slate-400 transition hover:bg-red-50 hover:text-red-600"
                        >
                          <Trash2 size={15} />
                        </button>
                      )}
                    </div>

                    <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                      <label className="md:col-span-2">
                        <span className={labelClass}>Nama Aktivitas</span>

                        <input
                          type="text"
                          value={row.activityName}
                          disabled={locked}
                          onChange={(event) =>
                            updateRow(
                              index,
                              "activityName",
                              event.target.value
                            )
                          }
                          placeholder="Contoh: Pengukuran dan Pematokan Lokasi"
                          className={inputClass}
                        />
                      </label>

                      <label className="md:col-span-2">
                        <span className={labelClass}>Deskripsi Kegiatan</span>

                        <textarea
                          rows={2}
                          value={row.description || ""}
                          disabled={locked}
                          onChange={(event) =>
                            updateRow(
                              index,
                              "description",
                              event.target.value
                            )
                          }
                          placeholder="Jelaskan kebutuhan dan ruang lingkup aktivitas..."
                          className={inputClass}
                        />
                      </label>

                      <label>
                        <span className={labelClass}>Proyek</span>

                        <select
                          value={row.projectId}
                          disabled={locked}
                          onChange={(event) =>
                            handleProjectChange(
                              index,
                              event.target.value
                            )
                          }
                          className={inputClass}
                        >
                          <option value="">Pilih Proyek</option>

                          {dataDumyProyek.map((item) => (
                            <option
                              key={item.ProyekId}
                              value={item.ProyekId}
                            >
                              {item.NamaProyek}
                            </option>
                          ))}
                        </select>
                      </label>

                      <label>
                        <span className={labelClass}>Bidang</span>

                        <select
                          value={row.bidangKey}
                          disabled={locked || !row.projectId}
                          onChange={(event) =>
                            handleBidangChange(
                              index,
                              event.target.value
                            )
                          }
                          className={inputClass}
                        >
                          <option value="">Pilih Bidang</option>

                          {BIDANG.map((item) => (
                            <option
                              key={item.id}
                              value={item.id}
                            >
                              {item.nama}
                            </option>
                          ))}
                        </select>
                      </label>

                      {row.bidangKey === "perizinan" && (
                        <label className="md:col-span-2">
                          <span className={labelClass}>Jenis Izin</span>

                          <select
                            value={row.permitId || ""}
                            disabled={locked}
                            onChange={(event) =>
                              handlePermitChange(
                                index,
                                event.target.value
                              )
                            }
                            className={inputClass}
                          >
                            <option value="">Pilih Jenis Izin</option>

                            {izinOptions.map((izin) => (
                              <option
                                key={izin.id}
                                value={izin.id}
                              >
                                {izin.jenisIzin}
                              </option>
                            ))}
                          </select>
                        </label>
                      )}

                      <label className="md:col-span-2">
                        <span className={labelClass}>Tahapan</span>

                        <select
                          value={row.stageId}
                          disabled={
                            locked ||
                            !row.bidangKey ||
                            (row.bidangKey === "perizinan" &&
                              !row.permitId)
                          }
                          onChange={(event) =>
                            handleStageChange(
                              index,
                              event.target.value
                            )
                          }
                          className={inputClass}
                        >
                          <option value="">Pilih Tahapan</option>

                          {tahapanOptions.map((tahap) => (
                            <option
                              key={String(tahap.id)}
                              value={String(tahap.id)}
                            >
                              {tahap.nama}
                            </option>
                          ))}
                        </select>

                        {row.bidangKey === "perizinan" &&
                          !row.permitId && (
                            <span className="mt-1 block text-[10px] text-slate-400">
                              Pilih jenis izin terlebih dahulu.
                            </span>
                          )}
                      </label>

                      <label>
                        <span className={labelClass}>Tanggal Kegiatan</span>

                        <input
                          type="date"
                          value={row.activityDate || ""}
                          disabled={locked}
                          onChange={(event) =>
                            updateRow(
                              index,
                              "activityDate",
                              event.target.value
                            )
                          }
                          className={inputClass}
                        />
                      </label>

                      <label>
                        <span className={labelClass}>Estimasi Anggaran</span>

                        <input
                          type="number"
                          min="1"
                          value={row.estimatedBudget}
                          disabled={locked}
                          onChange={(event) =>
                            updateRow(
                              index,
                              "estimatedBudget",
                              event.target.value
                            )
                          }
                          placeholder="Contoh: 15000000"
                          className={inputClass}
                        />
                      </label>
                    </div>

                    {project && (
                      <div className="mt-3 rounded-lg bg-slate-50 px-3 py-2 dark:bg-slate-800/60">
                        <p className="text-[10px] text-slate-500">
                          Jenis proyek:{" "}
                          <strong className="font-semibold text-slate-700 dark:text-slate-200">
                            {project.Jenis}
                          </strong>
                        </p>
                      </div>
                    )}

                    {row.activityDate && (
                      <div className="mt-3 flex flex-wrap items-center gap-2 rounded-lg bg-slate-50 px-3 py-2 dark:bg-slate-800/60">
                        <Info size={13} className="text-blue-500" />

                        <span className="text-[10px] text-slate-500">
                          Batas konfirmasi H-21:{" "}
                          <strong>{deadline}</strong>
                        </span>

                        <span
                          className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                            deadlineStatus === "OVERDUE"
                              ? "bg-red-50 text-red-600"
                              : "bg-emerald-50 text-emerald-600"
                          }`}
                        >
                          {deadlineStatus === "OVERDUE"
                            ? "Terlambat"
                            : "Tepat waktu"}
                        </span>
                      </div>
                    )}
                  </article>
                );
              })}
            </div>
          </section>

          <div className="flex items-center justify-between gap-3 rounded-xl bg-blue-50 px-4 py-3 dark:bg-blue-500/10">
            <div>
              <p className="text-xs font-semibold text-blue-800 dark:text-blue-300">
                Total Estimasi Anggaran
              </p>

              <p className="mt-1 text-[10px] text-blue-600 dark:text-blue-400">
                Akumulasi seluruh aktivitas
              </p>
            </div>

            <p className="text-base font-bold text-blue-700 dark:text-blue-300">
              {RUPIAH(totalEstimasi)}
            </p>
          </div>

          {error && (
            <div className="flex items-start gap-2 rounded-lg bg-red-50 px-3 py-2.5 text-xs text-red-600 dark:bg-red-500/10 dark:text-red-400">
              <AlertCircle size={15} className="mt-0.5 shrink-0" />
              {error}
            </div>
          )}

          <p className="text-[10px] leading-relaxed text-slate-400">
            Catatan: aktivitas yang sudah memiliki Persekot Dinas tidak dapat
            dihapus atau diubah dari formulir rencana anggaran.
          </p>
        </div>

        <div className="flex flex-wrap justify-end gap-2 border-t border-slate-100 px-5 py-4 dark:border-slate-800">
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg border border-slate-200 px-4 py-2.5 text-xs font-semibold text-slate-600 transition hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300"
          >
            Batal
          </button>

          <button
            type="submit"
            className="rounded-lg bg-blue-600 px-4 py-2.5 text-xs font-semibold text-white shadow-sm transition hover:bg-blue-700"
          >
            Simpan Rencana
          </button>
        </div>
      </motion.form>
    </motion.div>
  );
}