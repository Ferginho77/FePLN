
import { useMemo, useState } from "react";
import { createPortal } from "react-dom";
import {
  Search,
  Pencil,
  ClipboardList,
  CheckCircle2,
  Clock3,
  X,
  SlidersHorizontal,
} from "lucide-react";

import { useProjectData } from "../../../context/ProjectDataContext";
import { useNotifikasi } from "../../notifikasi/NotifikasiProvider";

import OverviewChart from "./navigasi/OverviewChart";

import {
  isPersekotAktif,
  angkaAman,
} from "../../../utils/timelinePersekotAdapter";

const BIDANG_LABEL = {
  pengadaan: "Pengadaan Tanah",
  row: "Kompensasi ROW",
  sertifikasi: "Sertifikasi",
  perizinan: "Perizinan",
};

const NAMA_BULAN = [
  "Januari", "Februari", "Maret", "April", "Mei", "Juni",
  "Juli", "Agustus", "September", "Oktober", "November", "Desember",
];

const RUPIAH = (value) =>
  new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(angkaAman(value));

const idProyek = (project) =>
  String(project?.ProyekId || project?.id || "");

const namaProyek = (project) =>
  project?.NamaProyek || project?.nama || "Proyek tanpa nama";

const jenisProyek = (project) => {
  const jenis = String(
    project?.Jenis || project?.jenis || ""
  ).toLowerCase();

  if (jenis.includes("sutt") || jenis.includes("saluran")) {
    return "SUTT";
  }

  if (jenis === "gi" || jenis.includes("gardu")) {
    return "GI";
  }

  if (jenis.includes("pembangkit")) {
    return "Pembangkit";
  }

  return project?.Jenis || project?.jenis || "Lainnya";
};

const periodePlan = (plan) =>
  `${NAMA_BULAN[Number(plan.month) - 1] || "—"} ${plan.year}`;

const planSudahSiap = (plan) =>
  ["READY", "REVISION_CONFIRMED"].includes(
    String(plan?.status || "").toUpperCase()
  );

function RingkasanBulan({ items, entries }) {
  const totalRencana = items.reduce(
    (total, item) =>
      total + angkaAman(item.estimatedBudget),
    0
  );

  const totalRealisasi = items.reduce((total, item) => {
    const entry = entries.find(
      (row) =>
        String(row.monthlyItemId) === String(item.id) &&
        isPersekotAktif(row)
    );

    return total + angkaAman(entry?.realizationAmount);
  }, 0);

  const selisih = totalRencana - totalRealisasi;

  const serapan =
    totalRencana > 0
      ? Math.round((totalRealisasi / totalRencana) * 100)
      : 0;

  return (
    <div className="flex flex-wrap items-center gap-2">
      <span className="rounded-full bg-emerald-50 px-2.5 py-1 text-[10px] font-semibold text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-300">
        Rencana {RUPIAH(totalRencana)}
      </span>

      <span className="rounded-full bg-blue-50 px-2.5 py-1 text-[10px] font-semibold text-blue-700 dark:bg-blue-500/10 dark:text-blue-300">
        Realisasi {RUPIAH(totalRealisasi)}
      </span>

      <span
        className={`rounded-full px-2.5 py-1 text-[10px] font-semibold ${
          selisih < 0
            ? "bg-red-50 text-red-700 dark:bg-red-500/10 dark:text-red-300"
            : "bg-emerald-50 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-300"
        }`}
      >
        Selisih {RUPIAH(selisih)} · Serapan {serapan}%
      </span>
    </div>
  );
}

function ModalRealisasi({
  item,
  project,
  plan,
  entry,
  onClose,
  onSave,
}) {
  const [nilai, setNilai] = useState(
    entry ? String(angkaAman(entry.realizationAmount)) : ""
  );

  const [catatan, setCatatan] = useState(
    entry?.realizationNote || ""
  );

  const [error, setError] = useState("");

  if (!item) return null;

  const simpan = (event) => {
    event.preventDefault();

    const realisasi = Number(nilai);

    if (
      nilai.trim() === "" ||
      !Number.isFinite(realisasi) ||
      realisasi < 0
    ) {
      setError(
        "Masukkan nilai realisasi yang valid. Nilai minimal adalah nol."
      );
      return;
    }

    onSave({
      item,
      project,
      plan,
      entry,
      realizationAmount: realisasi,
      realizationNote: catatan.trim(),
    });
  };

  return createPortal(
    <div
      className="fixed inset-0 z-[2147483000] flex items-center justify-center overflow-y-auto bg-slate-950/65 p-3 backdrop-blur-sm"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) {
          onClose();
        }
      }}
    >
      <form
        onSubmit={simpan}
        className="my-auto max-h-[94dvh] w-full max-w-lg overflow-y-auto rounded-2xl border border-slate-200 bg-white shadow-2xl dark:border-slate-700 dark:bg-slate-900"
      >
        <div className="flex items-start justify-between border-b border-slate-100 px-5 py-4 dark:border-slate-800">
          <div>
            <h3 className="text-base font-bold text-slate-900 dark:text-slate-100">
              {entry
                ? "Ubah Realisasi Aktivitas"
                : "Isi Realisasi Aktivitas"}
            </h3>

            <p className="mt-1 text-xs text-slate-500">
              Persekot Dinas · {periodePlan(plan)}
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-100 dark:hover:bg-slate-800"
            aria-label="Tutup"
          >
            <X size={18} />
          </button>
        </div>

        <div className="space-y-4 p-5">
          <div className="rounded-xl bg-slate-50 p-3 dark:bg-slate-800/70">
            <p className="text-xs font-bold text-slate-800 dark:text-slate-100">
              {item.stageName ||
                item.activityName ||
                "Aktivitas tanpa nama"}
            </p>

            <p className="mt-1 text-[11px] text-slate-500">
              {namaProyek(project)}
            </p>

            <p className="mt-1 text-[11px] text-slate-500">
              {BIDANG_LABEL[item.bidangKey] ||
                item.bidangName ||
                "Bidang"}
              {item.permitName ? ` · ${item.permitName}` : ""}
            </p>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="rounded-lg border border-slate-200 p-3 dark:border-slate-700">
              <p className="text-[11px] text-slate-500">
                Anggaran Rencana
              </p>

              <p className="mt-1 text-sm font-bold text-slate-800 dark:text-slate-100">
                {RUPIAH(item.estimatedBudget)}
              </p>
            </div>

            <div className="rounded-lg border border-slate-200 p-3 dark:border-slate-700">
              <p className="text-[11px] text-slate-500">
                Realisasi Saat Ini
              </p>

              <p className="mt-1 text-sm font-bold text-emerald-700 dark:text-emerald-300">
                {RUPIAH(entry?.realizationAmount)}
              </p>
            </div>
          </div>

          <label className="block">
            <span className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300">
              Nilai Realisasi *
            </span>

            <div className="flex overflow-hidden rounded-lg border border-slate-200 focus-within:border-blue-500 dark:border-slate-700">
              <span className="flex items-center border-r border-slate-200 bg-slate-50 px-3 text-xs font-semibold text-slate-500 dark:border-slate-700 dark:bg-slate-800">
                Rp
              </span>

              <input
                type="number"
                min="0"
                step="1"
                autoFocus
                value={nilai}
                onChange={(event) => {
                  setNilai(event.target.value);
                  setError("");
                }}
                placeholder="Masukkan nilai realisasi"
                className="w-full min-w-0 bg-white px-3 py-3 text-sm font-semibold text-slate-800 outline-none dark:bg-slate-950 dark:text-slate-100"
              />
            </div>

            <span className="mt-1 block text-[10px] text-slate-400">
              Realisasi dicatat sesuai nilai pengeluaran aktual. Tidak dibatasi harus lebih kecil dari anggaran rencana.
            </span>
          </label>

          <label className="block">
            <span className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300">
              Catatan Realisasi
            </span>

            <textarea
              rows={2}
              value={catatan}
              onChange={(event) => setCatatan(event.target.value)}
              placeholder="Catatan tambahan (opsional)"
              className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-xs outline-none focus:border-blue-500 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-200"
            />
          </label>

          {error && (
            <p className="rounded-lg bg-red-50 px-3 py-2 text-xs text-red-600 dark:bg-red-500/10 dark:text-red-300">
              {error}
            </p>
          )}
        </div>

        <div className="flex justify-end gap-2 border-t border-slate-100 px-5 py-4 dark:border-slate-800">
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg border border-slate-200 px-4 py-2.5 text-xs font-semibold text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
          >
            Batal
          </button>

          <button
            type="submit"
            className="rounded-lg bg-[#216A9A] px-4 py-2.5 text-xs font-bold text-white transition hover:bg-[#18577F]"
          >
            Simpan Realisasi
          </button>
        </div>
      </form>
    </div>,
    document.body
  );
}

export default function PersekotDinas() {
  const {
    projects = [],
    anggaranOperasional,
    updateAnggaranOperasional,
  } = useProjectData();

  const { tampilkanNotifikasi } = useNotifikasi();

  const [filterYear, setFilterYear] = useState("semua");
  const [filterMonth, setFilterMonth] = useState("semua");
  const [filterProjectType, setFilterProjectType] = useState("semua");
  const [filterProject, setFilterProject] = useState("semua");
  const [search, setSearch] = useState("");
  const [modalItem, setModalItem] = useState(null);

  const data = anggaranOperasional || {};

  const plans = Array.isArray(data.monthlyPlans)
    ? data.monthlyPlans
    : [];

  const items = Array.isArray(data.monthlyItems)
    ? data.monthlyItems
    : [];

  const entries = Array.isArray(data.persekotEntries)
    ? data.persekotEntries
    : [];

  const projectMap = useMemo(
    () =>
      new Map(
        projects.map((project) => [
          idProyek(project),
          project,
        ])
      ),
    [projects]
  );

  const planMap = useMemo(
    () =>
      new Map(
        plans.map((plan) => [String(plan.id), plan])
      ),
    [plans]
  );

  const entryMap = useMemo(() => {
    const map = new Map();

    entries
      .filter(isPersekotAktif)
      .forEach((entry) => {
        map.set(String(entry.monthlyItemId), entry);
      });

    return map;
  }, [entries]);

  const confirmedPlans = useMemo(
    () => plans.filter(planSudahSiap),
    [plans]
  );

  const years = useMemo(
    () =>
      [
        ...new Set(
          confirmedPlans.map((plan) => Number(plan.year))
        ),
      ]
        .filter(Number.isFinite)
        .sort((a, b) => b - a),
    [confirmedPlans]
  );

  const filteredItems = useMemo(() => {
    const keyword = search.trim().toLowerCase();

    return items.filter((item) => {
      const plan = planMap.get(String(item.planId));

      if (!plan || !planSudahSiap(plan)) {
        return false;
      }

      const project = projectMap.get(
        String(item.projectId)
      );

      const type = jenisProyek(project);

      const cocokTahun =
        filterYear === "semua" ||
        Number(plan.year) === Number(filterYear);

      const cocokBulan =
        filterMonth === "semua" ||
        Number(plan.month) === Number(filterMonth);

      const cocokJenis =
        filterProjectType === "semua" ||
        String(type).toLowerCase() ===
          filterProjectType.toLowerCase();

      const cocokProyek =
        filterProject === "semua" ||
        String(item.projectId) === String(filterProject);

      const cocokSearch =
        !keyword ||
        [
          item.activityName,
          namaProyek(project),
          item.stageName,
          item.permitName,
          item.bidangName,
          BIDANG_LABEL[item.bidangKey],
        ].some((value) =>
          String(value || "").toLowerCase().includes(keyword)
        );

      return (
        cocokTahun &&
        cocokBulan &&
        cocokJenis &&
        cocokProyek &&
        cocokSearch
      );
    });
  }, [
    items,
    planMap,
    projectMap,
    filterYear,
    filterMonth,
    filterProjectType,
    filterProject,
    search,
  ]);

  const kelompokBulan = useMemo(() => {
    const kelompok = new Map();

    filteredItems.forEach((item) => {
      const plan = planMap.get(String(item.planId));

      if (!plan) return;

      const key = String(plan.id);

      if (!kelompok.has(key)) {
        kelompok.set(key, {
          plan,
          items: [],
        });
      }

      kelompok.get(key).items.push(item);
    });

    return [...kelompok.values()].sort(
      (a, b) =>
        Number(b.plan.year) * 100 +
        Number(b.plan.month) -
        (Number(a.plan.year) * 100 +
          Number(a.plan.month))
    );
  }, [filteredItems, planMap]);

  const semuaProyekTersaring = useMemo(
    () =>
      projects.filter(
        (project) =>
          filterProjectType === "semua" ||
          jenisProyek(project).toLowerCase() ===
            filterProjectType.toLowerCase()
      ),
    [projects, filterProjectType]
  );

  const simpanRealisasi = ({
    item,
    project,
    plan,
    entry,
    realizationAmount,
    realizationNote,
  }) => {
    const sekarang = new Date().toISOString();

    const budgetAmount = angkaAman(
      item.estimatedBudget
    );

    const entryId =
      entry?.id ||
      `PD-${Number(plan.year)}-${String(Date.now()).slice(-6)}`;

    const payload = {
      ...(entry || {}),
      id: entryId,
      monthlyItemId: item.id,
      monthlyPlanId: plan.id,
      planVersion: Number(plan.version) || 1,
      projectId: item.projectId,
      projectType: jenisProyek(project),
      bidangKey: item.bidangKey,
      permitId:
        item.bidangKey === "perizinan"
          ? item.permitId || null
          : null,
      stageId: item.stageId,
      activityName:
        item.stageName || item.activityName || "",
      stageName: item.stageName || "",
      permitName: item.permitName || "",
      durationDays: Number(item.durationDays) || 1,
      budgetAmount,
      realizationAmount,
      realizationNote,
      realizationStatus:
        realizationAmount <= 0
          ? "NONE"
          : realizationAmount < budgetAmount
            ? "PARTIAL"
            : "FULL",
      approvalStatus:
        entry?.approvalStatus || "NOT_SUBMITTED",
      submittedAt: entry?.submittedAt || null,
      approvedAt: entry?.approvedAt || null,
      approvedBy: entry?.approvedBy || null,
      approvalNote: entry?.approvalNote || "",
      createdAt: entry?.createdAt || sekarang,
      updatedAt: sekarang,
      deletedAt: null,
      deletedBy: null,
    };

    updateAnggaranOperasional((current) => {
      const currentEntries =
        current.persekotEntries || [];

      const currentItems =
        current.monthlyItems || [];

      const sudahAda = currentEntries.some(
        (row) => String(row.id) === String(entryId)
      );

      return {
        ...current,

        persekotEntries: sudahAda
          ? currentEntries.map((row) =>
              String(row.id) === String(entryId)
                ? payload
                : row
            )
          : [...currentEntries, payload],

        monthlyItems: currentItems.map((row) =>
          String(row.id) === String(item.id)
            ? {
                ...row,
                persekotId: entryId,
                followUpStatus: "IN_PERSEKOT",
                updatedAt: sekarang,
              }
            : row
        ),
      };
    });

    setModalItem(null);

    tampilkanNotifikasi(
      "simpan",
      "Realisasi berhasil disimpan dan diteruskan ke Timeline bidang terkait."
    );
  };

  const resetFilter = () => {
    setFilterYear("semua");
    setFilterMonth("semua");
    setFilterProjectType("semua");
    setFilterProject("semua");
    setSearch("");
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <div className="text-[11px] text-slate-400">
            GARIS / Anggaran Operasional
          </div>

          <h2 className="mt-1 text-xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
            Persekot Dinas
          </h2>

          <p className="mt-1 max-w-2xl text-xs leading-relaxed text-slate-500 dark:text-slate-400">
            Rekap kebutuhan anggaran bulanan dan realisasi aktivitas seluruh proyek.
            Aktivitas berasal dari Rencana Anggaran yang telah dikonfirmasi siap.
          </p>
        </div>

        <span className="inline-flex items-center gap-1.5 rounded-full bg-blue-50 px-3 py-1.5 text-[10px] font-semibold text-blue-700 dark:bg-blue-500/10 dark:text-blue-300">
          <CheckCircle2 size={13} />
          Terhubung dengan Timeline
        </span>
      </div>

      <section className="rounded-xl border border-slate-200 bg-white p-3 dark:border-slate-800 dark:bg-slate-900 sm:p-4">
        <div className="mb-3 flex items-center gap-2 text-xs font-bold text-slate-700 dark:text-slate-200">
          <SlidersHorizontal
            size={15}
            className="text-[#216A9A]"
          />
          Filter Persekot Dinas
        </div>

        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 xl:grid-cols-5">
          <select
            value={filterYear}
            onChange={(event) =>
              setFilterYear(event.target.value)
            }
            className="rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-xs outline-none focus:border-blue-500 dark:border-slate-700 dark:bg-slate-950"
          >
            <option value="semua">Semua Tahun</option>

            {years.map((year) => (
              <option key={year} value={year}>
                {year}
              </option>
            ))}
          </select>

          <select
            value={filterMonth}
            onChange={(event) =>
              setFilterMonth(event.target.value)
            }
            className="rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-xs outline-none focus:border-blue-500 dark:border-slate-700 dark:bg-slate-950"
          >
            <option value="semua">Semua Bulan</option>

            {NAMA_BULAN.map((month, index) => (
              <option key={month} value={index + 1}>
                {month}
              </option>
            ))}
          </select>

          <select
            value={filterProjectType}
            onChange={(event) => {
              setFilterProjectType(event.target.value);
              setFilterProject("semua");
            }}
            className="rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-xs outline-none focus:border-blue-500 dark:border-slate-700 dark:bg-slate-950"
          >
            <option value="semua">Semua Jenis Proyek</option>
            <option value="SUTT">SUTT</option>
            <option value="GI">GI</option>
            <option value="Pembangkit">Pembangkit</option>
          </select>

          <select
            value={filterProject}
            onChange={(event) =>
              setFilterProject(event.target.value)
            }
            className="rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-xs outline-none focus:border-blue-500 dark:border-slate-700 dark:bg-slate-950"
          >
            <option value="semua">Semua Proyek</option>

            {semuaProyekTersaring.map((project) => (
              <option
                key={idProyek(project)}
                value={idProyek(project)}
              >
                {namaProyek(project)}
              </option>
            ))}
          </select>

          <div className="relative">
            <Search
              size={15}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
            />

            <input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Cari nama proyek..."
              className="w-full rounded-lg border border-slate-200 bg-white py-2.5 pl-9 pr-3 text-xs outline-none focus:border-blue-500 dark:border-slate-700 dark:bg-slate-950"
            />
          </div>
        </div>

        <div className="mt-2 flex justify-end">
          <button
            type="button"
            onClick={resetFilter}
            className="text-[10px] font-semibold text-[#216A9A] hover:underline"
          >
            Reset filter
          </button>
        </div>
      </section>

      <OverviewChart
        entries={entries}
        monthlyPlans={confirmedPlans}
        selectedYear={filterYear}
        selectedMonth={filterMonth}
        selectedProject={filterProject}
        selectedProjectType={filterProjectType}
      />

      <section className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">
              Rincian Aktivitas Persekot Dinas
            </h3>

            <p className="mt-1 text-xs text-slate-500">
              {filteredItems.length} aktivitas dari rencana anggaran yang telah siap.
            </p>
          </div>
        </div>

        {kelompokBulan.length === 0 ? (
          <div className="rounded-xl border border-dashed border-slate-300 bg-white px-5 py-14 text-center dark:border-slate-700 dark:bg-slate-900">
            <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-blue-50 text-[#216A9A] dark:bg-blue-500/10 dark:text-blue-300">
              <ClipboardList size={23} />
            </span>

            <h4 className="mt-3 text-sm font-bold text-slate-700 dark:text-slate-200">
              Belum ada aktivitas Persekot Dinas
            </h4>

            <p className="mx-auto mt-1 max-w-md text-xs leading-relaxed text-slate-400">
              Aktivitas akan muncul di sini setelah Rencana Anggaran bulanan dikonfirmasi siap.
            </p>
          </div>
        ) : (
          kelompokBulan.map(({ plan, items: aktivitas }) => (
            <section
              key={plan.id}
              className="overflow-hidden rounded-xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900"
            >
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 px-4 py-3.5 dark:border-slate-800">
                <div>
                  <h4 className="text-sm font-bold text-slate-900 dark:text-slate-100">
                    {periodePlan(plan)}
                  </h4>

                  <p className="mt-1 text-[10px] text-slate-400">
                    {aktivitas.length} aktivitas · Versi rencana{" "}
                    {plan.version || 1}
                  </p>
                </div>

                <RingkasanBulan
                  items={aktivitas}
                  entries={entries}
                />
              </div>

              <div className="overflow-x-auto">
                <table className="w-full min-w-[920px] text-left">
                  <thead className="bg-slate-50 dark:bg-slate-800/60">
                    <tr>
                      {[
                        "Proyek",
                        "Bidang · Tahapan",
                        "Rencana",
                        "Realisasi",
                        "Selisih",
                        "Aksi",
                      ].map((label) => (
                        <th
                          key={label}
                          className="px-4 py-3 text-[10px] font-semibold uppercase tracking-wide text-slate-400"
                        >
                          {label}
                        </th>
                      ))}
                    </tr>
                  </thead>

                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                    {aktivitas.map((item) => {
                      const project = projectMap.get(
                        String(item.projectId)
                      );

                      const entry = entryMap.get(
                        String(item.id)
                      );

                      const rencana = angkaAman(
                        item.estimatedBudget
                      );

                      const realisasi = angkaAman(
                        entry?.realizationAmount
                      );

                      const selisih = rencana - realisasi;

                      return (
                        <tr
                          key={item.id}
                          className="transition hover:bg-slate-50/70 dark:hover:bg-slate-800/40"
                        >
                          <td className="px-4 py-3">
                            <p className="max-w-[280px] text-xs font-medium text-slate-800 dark:text-slate-200">
                              {namaProyek(project)}
                            </p>

                            <p className="mt-1 text-[10px] text-slate-400">
                              {jenisProyek(project)}
                            </p>
                          </td>

                          <td className="px-4 py-3">
                            <p className="text-xs text-slate-700 dark:text-slate-200">
                              {BIDANG_LABEL[item.bidangKey] ||
                                item.bidangName ||
                                "—"}
                            </p>

                            {item.bidangKey === "perizinan" &&
                              item.permitName && (
                                <p className="mt-1 text-[10px] text-blue-600 dark:text-blue-300">
                                  {item.permitName}
                                </p>
                              )}

                            <p className="mt-1 text-[11px] text-slate-500">
                              {item.stageName ||
                                item.activityName ||
                                "Tahapan belum tersedia"}
                            </p>
                          </td>

                          <td className="whitespace-nowrap px-4 py-3 text-xs font-semibold text-slate-700 dark:text-slate-200">
                            {RUPIAH(rencana)}
                          </td>

                          <td className="whitespace-nowrap px-4 py-3">
                            {entry ? (
                              <span className="text-xs font-semibold text-slate-700 dark:text-slate-200">
                                {RUPIAH(realisasi)}
                              </span>
                            ) : (
                              <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2 py-1 text-[10px] font-semibold text-amber-700 dark:bg-amber-500/10 dark:text-amber-300">
                                <Clock3 size={11} />
                                Belum diisi
                              </span>
                            )}
                          </td>

                          <td
                            className={`whitespace-nowrap px-4 py-3 text-xs font-semibold ${
                              selisih < 0
                                ? "text-red-600 dark:text-red-300"
                                : "text-emerald-700 dark:text-emerald-300"
                            }`}
                          >
                            {RUPIAH(selisih)}
                          </td>

                          <td className="px-4 py-3">
                            <div className="flex justify-end">
                              <button
                                type="button"
                                onClick={() =>
                                  setModalItem({
                                    item,
                                    plan,
                                    entry,
                                    project,
                                  })
                                }
                                className="inline-flex items-center gap-1.5 rounded-lg border border-blue-200 px-3 py-2 text-[11px] font-semibold text-[#216A9A] transition hover:bg-blue-50 dark:border-blue-900/50 dark:text-blue-300 dark:hover:bg-blue-500/10"
                              >
                                <Pencil size={13} />
                                {entry
                                  ? "Ubah Realisasi"
                                  : "Isi Realisasi"}
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </section>
          ))
        )}
      </section>

      {modalItem && (
        <ModalRealisasi
          item={modalItem.item}
          plan={modalItem.plan}
          entry={modalItem.entry}
          project={modalItem.project}
          onClose={() => setModalItem(null)}
          onSave={simpanRealisasi}
        />
      )}
    </div>
  );
}
