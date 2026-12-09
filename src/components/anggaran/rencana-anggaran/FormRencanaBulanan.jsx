
import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  X,
  Plus,
  Trash2,
  CalendarDays,
  Info,
  Lock,
} from "lucide-react";

import {
  hitungDeadlineKonfirmasi,
  hitungStatusDeadline,
  hitungTotalEstimasi,
} from "../../../data-dumy/datadummyanggaranoperasional";

const BULAN = [
  "Januari", "Februari", "Maret", "April",
  "Mei", "Juni", "Juli", "Agustus",
  "September", "Oktober", "November", "Desember",
];

const rupiah = (value) =>
  new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(Number(value) || 0);

const buatAktivitasKosong = () => ({
  id: "",
  activityName: "",
  description: "",
  activityDate: "",
  estimatedBudget: "",
  followUpStatus: "PENDING",
  persekotId: null,
});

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
          ...item,
          estimatedBudget: String(item.estimatedBudget ?? ""),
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

    setRows((current) =>
      current.filter((_, i) => i !== index)
    );
  };

  const submit = (event) => {
    event.preventDefault();
    setError("");

    if (!month || !year) {
      setError("Bulan dan tahun rencana wajib diisi.");
      return;
    }

    if (isCreate) {
      const duplicate = allPlans.some(
        (item) =>
          Number(item.month) === Number(month) &&
          Number(item.year) === Number(year)
      );

      if (duplicate) {
        setError("Rencana untuk bulan dan tahun tersebut sudah tersedia.");
        return;
      }
    }

    if (rows.length === 0) {
      setError("Tambahkan minimal satu aktivitas.");
      return;
    }

    const invalid = rows.some(
      (row) =>
        !row.activityName.trim() ||
        !row.activityDate ||
        Number(row.estimatedBudget) <= 0
    );

    if (invalid) {
      setError(
        "Lengkapi nama aktivitas, tanggal kegiatan, dan estimasi anggaran lebih dari nol."
      );
      return;
    }

    const finalActivities = rows.map((row) => {
      const deadline = hitungDeadlineKonfirmasi(
        row.activityDate
      );

      return {
        ...row,
        estimatedBudget: Number(row.estimatedBudget),
        confirmationDeadline: deadline,
        deadlineStatus: hitungStatusDeadline(
          row.activityDate
        ),
      };
    });

    const total = hitungTotalEstimasi(finalActivities);

    onSave({
      plan: {
        ...(plan || {}),
        month: Number(month),
        year: Number(year),
        totalEstimatedBudget: total,
        totalActivities: finalActivities.length,
      },
      activities: finalActivities,
    });
  };

  const total = rows.reduce(
    (sum, row) =>
      sum + Math.max(0, Number(row.estimatedBudget) || 0),
    0
  );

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
        className="flex max-h-[92vh] w-full max-w-4xl flex-col overflow-hidden rounded-2xl bg-white shadow-2xl dark:bg-slate-900"
      >
        <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4 dark:border-slate-800">
          <div>
            <h2 className="text-base font-bold text-slate-800 dark:text-slate-100">
              {title}
            </h2>
            <p className="mt-1 text-xs text-slate-400">
              {isRevision
                ? "Perubahan akan disimpan sebagai revisi dan memerlukan konfirmasi ulang."
                : "Masukkan periode dan rincian aktivitas kebutuhan anggaran."}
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
              <label className="block">
                <span className="mb-1.5 block text-xs font-medium text-slate-500">
                  Bulan
                </span>
                <select
                  value={month}
                  disabled={!isCreate}
                  onChange={(event) =>
                    setMonth(Number(event.target.value))
                  }
                  className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm outline-none focus:border-blue-500 disabled:bg-slate-100 dark:border-slate-700 dark:bg-slate-800"
                >
                  {BULAN.map((nama, index) => (
                    <option key={nama} value={index + 1}>
                      {nama}
                    </option>
                  ))}
                </select>
              </label>

              <label className="block">
                <span className="mb-1.5 block text-xs font-medium text-slate-500">
                  Tahun
                </span>
                <input
                  type="number"
                  min="2020"
                  max="2100"
                  value={year}
                  disabled={!isCreate}
                  onChange={(event) =>
                    setYear(Number(event.target.value))
                  }
                  className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm outline-none focus:border-blue-500 disabled:bg-slate-100 dark:border-slate-700 dark:bg-slate-800"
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
                  Setiap aktivitas memiliki estimasi anggaran tersendiri.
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
                const deadline = row.activityDate
                  ? hitungDeadlineKonfirmasi(row.activityDate)
                  : null;

                const deadlineStatus = row.activityDate
                  ? hitungStatusDeadline(row.activityDate)
                  : null;

                return (
                  <div
                    key={row.id || `new-${index}`}
                    className="rounded-xl border border-slate-200 p-4 dark:border-slate-700"
                  >
                    <div className="mb-3 flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <span className="flex h-6 w-6 items-center justify-center rounded-md bg-blue-50 text-[10px] font-bold text-blue-600">
                          {index + 1}
                        </span>
                        <span className="text-xs font-bold text-slate-700 dark:text-slate-200">
                          Aktivitas {index + 1}
                        </span>
                        {locked && (
                          <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2 py-1 text-[10px] text-slate-500">
                            <Lock size={10} />
                            Terhubung PD
                          </span>
                        )}
                      </div>

                      {!locked && rows.length > 1 && (
                        <button
                          type="button"
                          onClick={() => hapusAktivitas(index)}
                          className="rounded-md p-1.5 text-slate-400 transition hover:bg-red-50 hover:text-red-600"
                          title="Hapus aktivitas"
                        >
                          <Trash2 size={15} />
                        </button>
                      )}
                    </div>

                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                      <label className="block sm:col-span-2">
                        <span className="mb-1.5 block text-xs font-medium text-slate-500">
                          Nama Aktivitas
                        </span>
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
                          className="w-full rounded-lg border border-slate-200 px-3 py-2.5 text-xs outline-none focus:border-blue-500 disabled:bg-slate-100 dark:border-slate-700 dark:bg-slate-800"
                        />
                      </label>

                      <label className="block sm:col-span-2">
                        <span className="mb-1.5 block text-xs font-medium text-slate-500">
                          Deskripsi Kegiatan
                        </span>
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
                          className="w-full resize-y rounded-lg border border-slate-200 px-3 py-2.5 text-xs outline-none focus:border-blue-500 disabled:bg-slate-100 dark:border-slate-700 dark:bg-slate-800"
                        />
                      </label>

                      <label className="block">
                        <span className="mb-1.5 block text-xs font-medium text-slate-500">
                          Tanggal Kegiatan
                        </span>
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
                          className="w-full rounded-lg border border-slate-200 px-3 py-2.5 text-xs outline-none focus:border-blue-500 disabled:bg-slate-100 dark:border-slate-700 dark:bg-slate-800"
                        />
                      </label>

                      <label className="block">
                        <span className="mb-1.5 block text-xs font-medium text-slate-500">
                          Estimasi Anggaran
                        </span>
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
                          className="w-full rounded-lg border border-slate-200 px-3 py-2.5 text-xs outline-none focus:border-blue-500 disabled:bg-slate-100 dark:border-slate-700 dark:bg-slate-800"
                        />
                      </label>
                    </div>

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
                  </div>
                );
              })}
            </div>
          </section>

          <div className="flex items-center justify-between rounded-xl bg-blue-50 px-4 py-3 dark:bg-blue-500/10">
            <div>
              <p className="text-xs font-semibold text-blue-800 dark:text-blue-300">
                Total Estimasi Anggaran
              </p>
              <p className="mt-1 text-[10px] text-blue-600 dark:text-blue-400">
                Akumulasi seluruh aktivitas
              </p>
            </div>
            <p className="text-base font-bold text-blue-700 dark:text-blue-300">
              {rupiah(total)}
            </p>
          </div>

          {error && (
            <p className="rounded-lg bg-red-50 px-3 py-2 text-xs text-red-600">
              {error}
            </p>
          )}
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
