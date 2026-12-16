
import { useMemo, useState } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion } from "framer-motion";
import {
  X,
  Plus,
  Trash2,
  CalendarDays,
  Lock,
  AlertCircle,
  Layers3,
  ListChecks,
  Wallet,
  Search,
  AlertTriangle,
} from "lucide-react";

import { hitungTotalEstimasi } from "../../../data-dumy/datadummyanggaranoperasional";
import { dataDumyPengadaanTanah } from "../../../data-dumy/datadumypengadaantanah";
import { dataDumyKompensasiROW } from "../../../data-dumy/datadumykompensasirow";
import { DATA_DUMMY_PERIZINAN } from "../../../data-dumy/datadumyperizinan";
import {
  TAHAPAN_SERTIFIKASI,
  useProjectData,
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

const JENIS_PROYEK = ["SUTT", "GI", "Pembangkit"];

const BIDANG = [
  { id: "pengadaan", nama: "Pengadaan Tanah" },
  { id: "row", nama: "Kompensasi ROW" },
  { id: "sertifikasi", nama: "Sertifikasi" },
  { id: "perizinan", nama: "Perizinan" },
];

const inputClass =
  "w-full rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-xs text-slate-700 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100 disabled:cursor-not-allowed disabled:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:disabled:bg-slate-800/70";

const labelClass =
  "mb-1.5 block text-xs font-semibold text-slate-500 dark:text-slate-400";

const angkaDariInput = (value) =>
  String(value || "").replace(/\D/g, "");

const formatRupiahInput = (value) => {
  const angka = angkaDariInput(value);
  if (!angka) return "";
  return new Intl.NumberFormat("id-ID").format(Number(angka));
};

const RUPIAH = (value) =>
  new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(Number(value) || 0);

const PROJECT_TYPE = (jenis) => {
  const value = String(jenis || "").toLowerCase();

  if (value.includes("gardu") || value === "gi") return "GI";
  if (value.includes("saluran") || value.includes("sutt")) return "SUTT";
  if (value.includes("pembangkit")) return "Pembangkit";

  return "";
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
  estimatedBudget: "",
  followUpStatus: "PENDING",
  persekotId: null,
});

export default function FormRencanaBulanan({
  mode = "create",
  plan,
  activities = [],
  allPlans = [],
  onClose,
  onSave,
}) {
  const sekarang = new Date();

  const [month, setMonth] = useState(
    Number(plan?.month || sekarang.getMonth() + 1),
  );

  const [year, setYear] = useState(
    Number(plan?.year || sekarang.getFullYear()),
  );

  const [preparationDate, setPreparationDate] = useState(
    plan?.preparationDate || "",
  );

  const [rows, setRows] = useState(
    activities.length
      ? activities.map((item) => ({
          ...buatAktivitasKosong(),
          ...item,
          estimatedBudget: formatRupiahInput(item.estimatedBudget),
          projectId: String(item.projectId || ""),
          stageId:
            item.stageId === null || item.stageId === undefined
              ? ""
              : String(item.stageId),
          permitId: item.permitId ? String(item.permitId) : "",
        }))
      : [buatAktivitasKosong()],
  );

  const [error, setError] = useState("");
  const [deleteIndex, setDeleteIndex] = useState(null);
  const [projectSearch, setProjectSearch] = useState({});
  const [projectPickerMode, setProjectPickerMode] = useState({});

  const isRevision = mode === "revision";
  const isCreate = mode === "create";

  // Mengambil data proyek dan status arsip dari ProjectDataContext.
  const { projects = [], getStatusArsipProject } = useProjectData();

  // Hanya proyek aktif yang dapat dipilih.
  const proyekAktif = useMemo(
    () =>
      projects.filter((item) => {
        const projectId = String(item.ProyekId || item.id || "");

        return (
          projectId &&
          (!getStatusArsipProject ||
            getStatusArsipProject(projectId) !== "arsip")
        );
      }),
    [projects, getStatusArsipProject],
  );

  const proyekTerpilih = (projectId) =>
    proyekAktif.find(
      (item) =>
        String(item.ProyekId || item.id) === String(projectId),
    );

  const izinTerpilih = (projectId) => {
    const data = DATA_DUMMY_PERIZINAN.find(
      (item) => String(item.projectId) === String(projectId),
    );

    return (data?.daftarIzin || []).filter(
      (izin) => izin.digunakan !== false,
    );
  };

  const proyekBerdasarkanJenis = (jenis) =>
    proyekAktif.filter(
      (item) => PROJECT_TYPE(item.Jenis) === jenis,
    );

  const updateRow = (index, field, value) => {
    setRows((current) =>
      current.map((row, i) =>
        i === index ? { ...row, [field]: value } : row,
      ),
    );
  };

  const tambahAktivitas = () => {
    setRows((current) => [
      ...current,
      buatAktivitasKosong(),
    ]);
  };

  const hapusAktivitas = () => {
    if (deleteIndex === null) return;

    setRows((current) =>
      current.filter((_, index) => index !== deleteIndex),
    );

    setDeleteIndex(null);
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
        (item) => String(item.id) === String(row.permitId),
      );

      return (izin?.tahapan || []).map((item) => ({
        id: item.id,
        nama: item.nama,
      }));
    }

    return [];
  };

  const totalEstimasi = useMemo(
    () =>
      hitungTotalEstimasi(
        rows.map((row) => ({
          ...row,
          estimatedBudget:
            Number(angkaDariInput(row.estimatedBudget)) || 0,
        })),
      ),
    [rows],
  );

  const handleProjectTypeChange = (index, projectType) => {
    setRows((current) =>
      current.map((row, i) =>
        i === index
          ? {
              ...row,
              projectType,
              projectId: "",
              projectName: "",
              bidangKey: "",
              bidangName: "",
              permitId: "",
              permitName: null,
              stageId: "",
              stageName: "",
              activityName: "",
            }
          : row,
      ),
    );

    setProjectSearch((current) => ({
      ...current,
      [index]: "",
    }));
  };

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
              activityName: "",
            }
          : row,
      ),
    );

    setProjectSearch((current) => ({
      ...current,
      [index]: project?.NamaProyek || "",
    }));
  };

  const handleBidangChange = (index, bidangKey) => {
    const bidang = BIDANG.find(
      (item) => item.id === bidangKey,
    );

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
              activityName: "",
            }
          : row,
      ),
    );
  };

  const handlePermitChange = (index, permitId) => {
    const row = rows[index];

    const izin = izinTerpilih(row.projectId).find(
      (item) => String(item.id) === String(permitId),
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
              activityName: "",
            }
          : item,
      ),
    );
  };

  const handleStageChange = (index, stageId) => {
    const row = rows[index];

    const tahap = getTahapan(row).find(
      (item) => String(item.id) === String(stageId),
    );

    setRows((current) =>
      current.map((item, i) =>
        i === index
          ? {
              ...item,
              stageId,
              stageName: tahap?.nama || "",
              activityName: tahap?.nama || "",
            }
          : item,
      ),
    );
  };

  const submit = (event) => {
    event.preventDefault();
    setError("");

    if (
      !month ||
      !year ||
      Number(year) < 2020 ||
      Number(year) > 2100
    ) {
      setError("Periode bulan dan tahun belum valid.");
      return;
    }

    const duplicate = allPlans.some(
      (item) =>
        String(item.id) !== String(plan?.id || "") &&
        Number(item.month) === Number(month) &&
        Number(item.year) === Number(year),
    );

    if (duplicate) {
      setError(
        "Rencana untuk bulan dan tahun tersebut sudah tersedia.",
      );
      return;
    }

    if (!preparationDate) {
      setError("Tentukan batas persiapan rencana anggaran.");
      return;
    }

    const batas = new Date(`${preparationDate}T00:00:00`);
    const awalBulan = new Date(
      Number(year),
      Number(month) - 1,
      1,
    );

    if (batas >= awalBulan) {
      setError(
        "Batas persiapan harus sebelum bulan rencana dimulai.",
      );
      return;
    }

    if (!rows.length) {
      setError("Tambahkan minimal satu aktivitas.");
      return;
    }

    for (let index = 0; index < rows.length; index += 1) {
      const row = rows[index];

      if (!row.projectId || !row.projectName) {
        setError(
          `Pilih proyek untuk aktivitas ${index + 1}.`,
        );
        return;
      }

      // Pastikan proyek belum diarsipkan saat disimpan.
      if (
        !proyekAktif.some(
          (item) =>
            String(item.ProyekId || item.id) ===
            String(row.projectId),
        )
      ) {
        setError(
          `Proyek pada aktivitas ${index + 1} sudah diarsipkan atau tidak tersedia. Pilih proyek aktif.`,
        );
        return;
      }

      if (!row.projectType) {
        setError(
          `Pilih jenis proyek untuk aktivitas ${index + 1}.`,
        );
        return;
      }

      if (!row.bidangKey || !row.bidangName) {
        setError(
          `Pilih bidang untuk aktivitas ${index + 1}.`,
        );
        return;
      }

      if (
        row.bidangKey === "perizinan" &&
        (!row.permitId || !row.permitName)
      ) {
        setError(
          `Pilih jenis izin untuk aktivitas ${index + 1}.`,
        );
        return;
      }

      if (!row.stageId || !row.stageName) {
        setError(
          `Pilih tahapan untuk aktivitas ${index + 1}.`,
        );
        return;
      }

      if (
        Number(angkaDariInput(row.estimatedBudget)) <= 0
      ) {
        setError(
          `Estimasi anggaran aktivitas ${index + 1} harus lebih dari nol.`,
        );
        return;
      }

      if (row.bidangKey !== "perizinan" && row.permitId) {
        setError(
          `Aktivitas ${index + 1} tidak boleh memiliki referensi izin.`,
        );
        return;
      }

      const tahapanValid = getTahapan(row).some(
        (item) => String(item.id) === String(row.stageId),
      );

      if (!tahapanValid) {
        setError(
          `Tahapan aktivitas ${index + 1} tidak sesuai dengan bidang atau izin.`,
        );
        return;
      }
    }

    const finalActivities = rows.map((row) => ({
      ...row,
      activityName: row.stageName,
      description: "",
      stageId:
        row.bidangKey === "perizinan"
          ? row.stageId
          : Number(row.stageId),
      permitId: row.permitId || null,
      estimatedBudget: Number(
        angkaDariInput(row.estimatedBudget),
      ),
      activityDate: "",
      confirmationDeadline: null,
      deadlineStatus: null,
    }));

    onSave({
      plan: {
        ...(plan || {}),
        month: Number(month),
        year: Number(year),
        preparationDate,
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

  return createPortal(
    <>
      <motion.div
        className="fixed inset-0 z-[2147483000] flex items-center justify-center overflow-y-auto bg-slate-950/65 p-3 backdrop-blur-sm"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onMouseDown={(event) => {
          if (event.target === event.currentTarget) onClose();
        }}
      >
        <motion.form
          onSubmit={submit}
          initial={{ opacity: 0, y: 22, scale: 0.98 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 15, scale: 0.98 }}
          transition={{ duration: 0.2 }}
          className="my-auto flex max-h-[94dvh] w-full max-w-5xl flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl dark:border-slate-700 dark:bg-slate-900"
        >
          <header className="flex shrink-0 items-center justify-between gap-3 border-b border-slate-100 px-5 py-4 dark:border-slate-800">
            <div>
              <h2 className="text-base font-bold text-slate-900 dark:text-slate-100">
                {title}
              </h2>
              <p className="mt-1 text-xs text-slate-500">
                Tentukan periode, batas persiapan, proyek, bidang, dan tahapan.
              </p>
            </div>

            <button
              type="button"
              onClick={onClose}
              className="rounded-lg p-2 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800"
              aria-label="Tutup formulir"
            >
              <X size={18} />
            </button>
          </header>

          <div className="flex-1 space-y-5 overflow-y-auto p-4 sm:p-5">
            <section className="rounded-xl border border-slate-200 p-4 dark:border-slate-700">
              <div className="mb-3 flex items-center gap-2">
                <CalendarDays
                  size={16}
                  className="text-[#216A9A]"
                />
                <h3 className="text-xs font-bold text-slate-700 dark:text-slate-200">
                  Periode dan Batas Persiapan
                </h3>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                <label>
                  <span className={labelClass}>Bulan Rencana</span>
                  <select
                    value={month}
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
                    onChange={(event) =>
                      setYear(Number(event.target.value))
                    }
                    className={inputClass}
                  />
                </label>

                <label>
                  <span className={labelClass}>Batas Persiapan</span>
                  <input
                    type="date"
                    value={preparationDate}
                    onChange={(event) =>
                      setPreparationDate(event.target.value)
                    }
                    className={inputClass}
                  />
                </label>
              </div>

              <p className="mt-2 text-[10px] leading-relaxed text-slate-400">
                Tanggal ini berlaku untuk seluruh rencana bulanan,
                bukan tanggal kegiatan masing-masing aktivitas.
                Batas persiapan harus sebelum tanggal 1 pada bulan
                rencana.
              </p>
            </section>

            <section>
              <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h3 className="text-xs font-bold text-slate-700 dark:text-slate-200">
                    Rincian Aktivitas
                  </h3>
                  <p className="mt-1 text-[11px] text-slate-400">
                    Aktivitas terbentuk dari pilihan proyek, bidang,
                    dan tahapan.
                  </p>
                </div>

                <button
                  type="button"
                  onClick={tambahAktivitas}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-blue-200 px-3 py-2 text-xs font-semibold text-[#216A9A] transition hover:bg-blue-50 dark:border-blue-900/50 dark:text-blue-300 dark:hover:bg-blue-500/10"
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

                  const keyword = String(
                    projectSearch[index] ?? row.projectName ?? "",
                  )
                    .trim()
                    .toLowerCase();

                  const projectOptions = proyekBerdasarkanJenis(
                    row.projectType,
                  ).filter((item) =>
                    String(item.NamaProyek || "")
                      .toLowerCase()
                      .includes(keyword),
                  );

                  return (
                    <article
                      key={row.id || `aktivitas-${index}`}
                      className="rounded-xl border border-slate-200 p-4 dark:border-slate-700"
                    >
                      <div className="mb-4 flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-blue-50 text-xs font-bold text-[#216A9A] dark:bg-blue-500/10 dark:text-blue-300">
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
                            onClick={() => setDeleteIndex(index)}
                            title="Hapus aktivitas"
                            className="rounded-lg p-2 text-slate-400 transition hover:bg-red-50 hover:text-red-600"
                          >
                            <Trash2 size={15} />
                          </button>
                        )}
                      </div>

                      <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                        <label>
                          <span className={labelClass}>
                            Jenis Proyek
                          </span>

                          <select
                            value={row.projectType}
                            disabled={locked}
                            onChange={(event) =>
                              handleProjectTypeChange(
                                index,
                                event.target.value,
                              )
                            }
                            className={inputClass}
                          >
                            <option value="">
                              Pilih Jenis Proyek
                            </option>

                            {JENIS_PROYEK.map((jenis) => (
                              <option key={jenis} value={jenis}>
                                {jenis}
                              </option>
                            ))}
                          </select>
                        </label>

                        <div>
                          <span className={labelClass}>
                            Metode Pilih Proyek
                          </span>

                          <div className="flex rounded-lg border border-slate-200 p-1 dark:border-slate-700">
                            {[
                              {
                                value: "search",
                                label: "Cari Proyek",
                              },
                              {
                                value: "list",
                                label: "Daftar Proyek",
                              },
                            ].map((option) => (
                              <button
                                key={option.value}
                                type="button"
                                disabled={
                                  locked || !row.projectType
                                }
                                onClick={() =>
                                  setProjectPickerMode((current) => ({
                                    ...current,
                                    [index]: option.value,
                                  }))
                                }
                                className={`flex-1 rounded-md px-2 py-2 text-[10px] font-semibold transition ${
                                  (projectPickerMode[index] || "search") ===
                                  option.value
                                    ? "bg-[#216A9A] text-white"
                                    : "text-slate-500 hover:bg-slate-50 dark:hover:bg-slate-800"
                                }`}
                              >
                                {option.label}
                              </button>
                            ))}
                          </div>
                        </div>

                        <div className="md:col-span-2">
                          <span className={labelClass}>Proyek</span>

                          {(projectPickerMode[index] || "search") ===
                          "search" ? (
                            <div>
                              {/* Input pencarian dengan tinggi tetap */}
                              <div className="relative">
                                <span className="pointer-events-none absolute inset-y-0 left-0 z-10 flex w-10 items-center justify-center text-slate-400">
                                  <Search
                                    size={14}
                                    strokeWidth={2}
                                  />
                                </span>

                                <input
                                  value={
                                    projectSearch[index] ??
                                    row.projectName ??
                                    ""
                                  }
                                  disabled={
                                    locked || !row.projectType
                                  }
                                  onChange={(event) => {
                                    const value = event.target.value;

                                    setProjectSearch((current) => ({
                                      ...current,
                                      [index]: value,
                                    }));

                                    // Bersihkan pilihan sebelumnya tanpa
                                    // menghapus teks yang sedang diketik.
                                    if (row.projectId) {
                                      setRows((current) =>
                                        current.map((item, rowIndex) =>
                                          rowIndex === index
                                            ? {
                                                ...item,
                                                projectId: "",
                                                projectName: "",
                                                bidangKey: "",
                                                bidangName: "",
                                                permitId: "",
                                                permitName: null,
                                                stageId: "",
                                                stageName: "",
                                                activityName: "",
                                              }
                                            : item,
                                        ),
                                      );
                                    }
                                  }}
                                  placeholder={
                                    row.projectType
                                      ? "Ketik nama proyek untuk mencari..."
                                      : "Pilih jenis proyek terlebih dahulu"
                                  }
                                  className={`${inputClass} h-10 pl-10 pr-3`}
                                />
                              </div>

                              {/* Hasil pencarian terpisah dari input.
                                  Dropdown ditutup setelah proyek dipilih. */}
                              {!locked &&
                                row.projectType &&
                                !row.projectId &&
                                keyword && (
                                  <div className="mt-1 max-h-40 overflow-y-auto rounded-lg border border-slate-200 bg-white shadow-lg dark:border-slate-700 dark:bg-slate-900">
                                    {projectOptions.length > 0 ? (
                                      projectOptions.map((item) => (
                                        <button
                                          key={
                                            item.ProyekId || item.id
                                          }
                                          type="button"
                                          onClick={() =>
                                            handleProjectChange(
                                              index,
                                              item.ProyekId || item.id,
                                            )
                                          }
                                          className="block w-full px-3 py-2.5 text-left text-xs text-slate-700 transition hover:bg-blue-50 dark:text-slate-200 dark:hover:bg-slate-800"
                                        >
                                          {item.NamaProyek}
                                        </button>
                                      ))
                                    ) : (
                                      <p className="px-3 py-3 text-[11px] text-slate-400">
                                        Tidak ada proyek dengan nama
                                        tersebut.
                                      </p>
                                    )}
                                  </div>
                                )}
                            </div>
                          ) : (
                            <select
                              value={row.projectId}
                              disabled={
                                locked || !row.projectType
                              }
                              onChange={(event) =>
                                handleProjectChange(
                                  index,
                                  event.target.value,
                                )
                              }
                              className={inputClass}
                            >
                              <option value="">
                                Pilih dari daftar proyek
                              </option>

                              {proyekBerdasarkanJenis(
                                row.projectType,
                              ).map((item) => (
                                <option
                                  key={item.ProyekId || item.id}
                                  value={item.ProyekId || item.id}
                                >
                                  {item.NamaProyek}
                                </option>
                              ))}
                            </select>
                          )}

                          {row.projectType === "Pembangkit" &&
                            proyekBerdasarkanJenis("Pembangkit")
                              .length === 0 && (
                              <p className="mt-1 text-[10px] text-amber-600">
                                Data dummy proyek Pembangkit belum
                                tersedia.
                              </p>
                            )}

                          {row.projectName && (
                            <p className="mt-1 text-[10px] text-emerald-600">
                              Proyek dipilih: {row.projectName}
                            </p>
                          )}
                        </div>

                        <label>
                          <span className={labelClass}>Bidang</span>

                          <div className="relative">
                            <Layers3
                              size={14}
                              className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                            />

                            <select
                              value={row.bidangKey}
                              disabled={
                                locked || !row.projectId
                              }
                              onChange={(event) =>
                                handleBidangChange(
                                  index,
                                  event.target.value,
                                )
                              }
                              className={`${inputClass} pl-9`}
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
                          </div>
                        </label>

                        {row.bidangKey === "perizinan" && (
                          <label>
                            <span className={labelClass}>
                              Jenis Izin
                            </span>

                            <select
                              value={row.permitId || ""}
                              disabled={locked}
                              onChange={(event) =>
                                handlePermitChange(
                                  index,
                                  event.target.value,
                                )
                              }
                              className={inputClass}
                            >
                              <option value="">
                                Pilih Jenis Izin
                              </option>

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

                        <label
                          className={
                            row.bidangKey === "perizinan"
                              ? ""
                              : "md:col-span-2"
                          }
                        >
                          <span className={labelClass}>Tahapan</span>

                          <div className="relative">
                            <ListChecks
                              size={14}
                              className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                            />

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
                                  event.target.value,
                                )
                              }
                              className={`${inputClass} pl-9`}
                            >
                              <option value="">
                                Pilih Tahapan
                              </option>

                              {tahapanOptions.map((tahap) => (
                                <option
                                  key={String(tahap.id)}
                                  value={String(tahap.id)}
                                >
                                  {tahap.nama}
                                </option>
                              ))}
                            </select>
                          </div>
                        </label>

                        <label className="md:col-span-2">
                          <span className={labelClass}>
                            Estimasi Anggaran
                          </span>

                          <div className="relative">
                            <Wallet
                              size={14}
                              className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                            />

                            <input
                              type="text"
                              inputMode="numeric"
                              value={row.estimatedBudget}
                              disabled={locked}
                              onChange={(event) =>
                                updateRow(
                                  index,
                                  "estimatedBudget",
                                  formatRupiahInput(
                                    event.target.value,
                                  ),
                                )
                              }
                              placeholder="Contoh: 25.000.000"
                              className={`${inputClass} pl-9`}
                            />
                          </div>
                        </label>
                      </div>

                      {project && (
                        <div className="mt-3 rounded-lg bg-slate-50 px-3 py-2 dark:bg-slate-800/60">
                          <p className="text-[10px] text-slate-500">
                            Jenis proyek:{" "}
                            <strong className="font-semibold text-slate-700 dark:text-slate-200">
                              {row.projectType}
                            </strong>
                          </p>
                        </div>
                      )}

                      {row.stageName && (
                        <div className="mt-3 rounded-lg border border-blue-100 bg-blue-50/70 px-3 py-2 dark:border-blue-900/40 dark:bg-blue-500/10">
                          <p className="text-[10px] font-semibold text-[#216A9A] dark:text-blue-300">
                            Aktivitas yang dipilih
                          </p>

                          <p className="mt-1 text-xs font-bold text-slate-700 dark:text-slate-200">
                            {row.bidangName}
                            {row.permitName
                              ? ` · ${row.permitName}`
                              : ""}
                            {" · "}
                            {row.stageName}
                          </p>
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
                <AlertCircle
                  size={15}
                  className="mt-0.5 shrink-0"
                />
                {error}
              </div>
            )}

            <p className="text-[10px] leading-relaxed text-slate-400">
              Tanggal mulai dan durasi pekerjaan dikelola melalui
              Timeline bidang terkait. Batas persiapan di atas hanya
              berlaku untuk rencana bulanan.
            </p>
          </div>

          <footer className="flex shrink-0 flex-wrap justify-end gap-2 border-t border-slate-100 px-5 py-4 dark:border-slate-800">
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg border border-slate-200 px-4 py-2.5 text-xs font-semibold text-slate-600 transition hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300"
            >
              Batal
            </button>

            <button
              type="submit"
              className="rounded-lg bg-[#216A9A] px-4 py-2.5 text-xs font-semibold text-white shadow-sm transition hover:bg-[#18577F]"
            >
              Simpan Rencana
            </button>
          </footer>
        </motion.form>
      </motion.div>

      <AnimatePresence>
        {deleteIndex !== null && (
          <motion.div
            className="fixed inset-0 z-[2147483001] flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-sm"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onMouseDown={(event) => {
              if (event.target === event.currentTarget) {
                setDeleteIndex(null);
              }
            }}
          >
            <motion.div
              initial={{ opacity: 0, y: 14, scale: 0.97 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 10, scale: 0.98 }}
              className="w-full max-w-sm overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl dark:border-slate-700 dark:bg-slate-900"
            >
              <div className="flex items-start gap-3 p-5">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-red-50 text-red-600 dark:bg-red-500/10 dark:text-red-300">
                  <AlertTriangle size={20} />
                </span>

                <div>
                  <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">
                    Hapus Aktivitas?
                  </h3>

                  <p className="mt-1 text-xs leading-relaxed text-slate-500 dark:text-slate-400">
                    Aktivitas {deleteIndex + 1} akan dihapus dari
                    draft rencana anggaran. Tindakan ini tidak dapat
                    dibatalkan.
                  </p>
                </div>
              </div>

              <div className="flex justify-end gap-2 border-t border-slate-100 px-5 py-4 dark:border-slate-800">
                <button
                  type="button"
                  onClick={() => setDeleteIndex(null)}
                  className="rounded-lg border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
                >
                  Batal
                </button>

                <button
                  type="button"
                  onClick={hapusAktivitas}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-red-600 px-4 py-2 text-xs font-semibold text-white hover:bg-red-700"
                >
                  <Trash2 size={13} />
                  Ya, Hapus
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>,
    document.body,
  );
}
