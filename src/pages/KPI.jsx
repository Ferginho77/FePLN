import { useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  Target,
  Plus,
  BarChart3,
  ListChecks,
  History,
  Activity,
  CheckCircle2,
  AlertCircle,
  X,
} from "lucide-react";

import { useProjectData } from "../context/ProjectDataContext";

import KPIList from "../components/kpi/KPIList";
import KPIChart from "../components/kpi/navigasi/KPIChart";
import FormKPI from "../components/kpi/FormKPI";
import DetailKPI from "../components/kpi/DetailKPI";
import KPIHistory from "../components/kpi/KPIHistory";

import {
  hitungKPI,
  buatEventHistoryKPI,
} from "../utils/kpiCalculator";

const readSessionValue = (key, fallback, allowedValues = null) => {
  try {
    if (typeof window === "undefined") return fallback;
    const storedValue = window.sessionStorage.getItem(key);
    if (storedValue === null) return fallback;
    const value = JSON.parse(storedValue);
    if (allowedValues && !allowedValues.includes(value)) return fallback;
    return value;
  } catch {
    return fallback;
  }
};

const TAB = [
  { id: "daftar", label: "Daftar KPI", icon: ListChecks },
  { id: "visualisasi", label: "Visualisasi", icon: BarChart3 },
  { id: "riwayat", label: "Riwayat", icon: History },
];

const snapshotHistory = (hasil) => ({
  target: hasil?.target ?? 0,
  realisasi: hasil?.realisasi ?? 0,
  persentase: hasil?.persentase ?? 0,
  satuan: hasil?.satuan ?? "",
  eventKey: hasil?.eventKey ?? null,
  tanggalPencapaian: hasil?.tanggalPencapaian ?? null,
});

export default function KPI() {
  const {
    projects = [],
    pengadaanByProject = {},
    rowByProject = {},
    sertifikasiByProject = {},
    perizinanByProject = {},
    kpis = [],
    kpiHistory = [],
    createKPI,
    updateKPI,
    deleteKPI,
    addKPIHistory,
    markKPIAchieve,
    reopenKPI,
    getPersilProject,
  } = useProjectData();

  const [activeTab, setActiveTab] = useState(() =>
    readSessionValue("garis:kpi:activeTab", "daftar", [
      "daftar",
      "visualisasi",
      "riwayat",
    ]),
  );

  useEffect(() => {
    try {
      window.sessionStorage.setItem(
        "garis:kpi:activeTab",
        JSON.stringify(activeTab),
      );
    } catch {
      // Abaikan jika sessionStorage tidak tersedia.
    }
  }, [activeTab]);
  const [showForm, setShowForm] = useState(false);
  const [editingKPI, setEditingKPI] = useState(null);
  const [selectedKPI, setSelectedKPI] = useState(null);

  const [pesan, setPesan] = useState(null);

  const contextKPI = useMemo(
    () => ({
      projects,
      pengadaanByProject,
      rowByProject,
      sertifikasiByProject,
      perizinanByProject,
      getPersilProject,
      kpiHistory,
    }),
    [
      projects,
      pengadaanByProject,
      rowByProject,
      sertifikasiByProject,
      perizinanByProject,
      getPersilProject,
      kpiHistory,
    ],
  );

  const hasilKPI = useMemo(
    () =>
      kpis.map((item) =>
        hitungKPI(item, contextKPI),
      ),
    [kpis, contextKPI],
  );

  const hasilMap = useMemo(() => {
    const map = new Map();

    hasilKPI.forEach((hasil) => {
      map.set(String(hasil.kpiId), hasil);
    });

    return map;
  }, [hasilKPI]);

  const ringkasan = useMemo(() => {
    const total = hasilKPI.length;
    const tercapai = hasilKPI.filter((item) => item.tercapai).length;
    const monitoring = hasilKPI.filter(
      (item) => item.status === "Monitoring",
    ).length;

    return {
      total,
      tercapai,
      monitoring,
      persentase: total > 0 ? (tercapai / total) * 100 : 0,
    };
  }, [hasilKPI]);

  // Mencatat pencapaian otomatis satu kali untuk setiap eventKey.
  // addKPIHistory memiliki perlindungan duplikasi di ProjectDataContext.
  useEffect(() => {
    if (!Array.isArray(kpis) || !Array.isArray(kpiHistory)) return;

    kpis.forEach((item) => {
      const hasil = hasilMap.get(String(item.id));
      if (!hasil) return;

      const event = buatEventHistoryKPI(item, hasil, {
        kpiHistory,
      });

      if (event) {
        addKPIHistory?.(item.id, event);
      }
    });
  }, [kpis, kpiHistory, hasilMap, addKPIHistory]);

  const tampilkanPesan = (text, jenis = "success") => {
    setPesan({
      text,
      jenis,
      id: Date.now(),
    });
  };

  const bukaTambah = () => {
    setEditingKPI(null);
    setShowForm(true);
  };

  const bukaEdit = (item) => {
    setSelectedKPI(null);
    setEditingKPI(item);
    setShowForm(true);
  };

  const simpanKPI = async (payload) => {
    if (editingKPI?.id) {
      const berhasil = updateKPI?.(editingKPI.id, {
        nama: payload.nama,
        bidang: payload.bidang,
        periode: payload.periode,
        tahun: payload.tahun,
        projectIds: payload.projectIds,
      });

      if (berhasil === false) {
        throw new Error("Perubahan KPI tidak berhasil disimpan.");
      }

      tampilkanPesan("Konfigurasi KPI berhasil diperbarui.");
    } else {
      const id = createKPI?.(payload);

      if (!id) {
        throw new Error("KPI gagal dibuat. Periksa kembali data yang diisi.");
      }

      tampilkanPesan("KPI baru berhasil ditambahkan.");
    }

    setShowForm(false);
    setEditingKPI(null);
  };

  const hapusKPI = (kpiId) => {
    const berhasil = deleteKPI?.(kpiId);

    if (berhasil === false) {
      tampilkanPesan("KPI tidak ditemukan atau gagal dihapus.", "error");
      return false;
    }

    setSelectedKPI(null);

    tampilkanPesan(
      "Konfigurasi KPI dihapus. Riwayat pencatatannya tetap dipertahankan.",
    );

    return true;
  };

  const tandaiAchieve = (kpiId, hasil) => {
    if (!hasil?.tercapai) {
      tampilkanPesan(
        "Realisasi belum mencapai target. KPI belum dapat ditandai Achieve.",
        "error",
      );
      return;
    }

    const berhasil = markKPIAchieve?.(
      kpiId,
      snapshotHistory(hasil),
    );

    if (berhasil === false) {
      tampilkanPesan("KPI gagal dikonfirmasi sebagai Achieve.", "error");
      return;
    }

    setSelectedKPI(null);
    tampilkanPesan("KPI berhasil dikonfirmasi sebagai Achieve.");
  };

  const bukaKembali = (kpiId, hasil) => {
    const berhasil = reopenKPI?.(
      kpiId,
      snapshotHistory(hasil),
    );

    if (berhasil === false) {
      tampilkanPesan("KPI gagal dibuka kembali.", "error");
      return;
    }

    setSelectedKPI(null);

    tampilkanPesan(
      "KPI berhasil dibuka kembali. Riwayat sebelumnya tetap tersimpan.",
    );
  };

  const kpiTerpilih = useMemo(
    () =>
      kpis.find(
        (item) => String(item.id) === String(selectedKPI),
      ) || null,
    [kpis, selectedKPI],
  );

  const hasilTerpilih = kpiTerpilih
    ? hasilMap.get(String(kpiTerpilih.id))
    : null;

  useEffect(() => {
    if (!pesan) return undefined;

    const timeout = window.setTimeout(() => {
      setPesan(null);
    }, 4000);

    return () => window.clearTimeout(timeout);
  }, [pesan]);

  return (
    <motion.main
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25, ease: "easeOut" }}
      className="mx-auto flex w-full max-w-[1440px] flex-col gap-4 text-slate-800 dark:text-slate-200"
    >
      <header className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex min-w-0 items-center gap-3">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#216A9A] text-white shadow-sm">
            <Target size={20} />
          </span>

          <div className="min-w-0">
            <h1 className="text-xl font-bold tracking-tight text-slate-900 dark:text-slate-100 sm:text-2xl">
              Key Performance Indicator
            </h1>

            <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
              Monitoring pencapaian kinerja proyek SUTT, GI, dan Pembangkit.
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={bukaTambah}
          className="inline-flex items-center gap-2 rounded-lg bg-[#216A9A] px-4 py-2.5 text-xs font-semibold text-white shadow-sm transition hover:bg-[#19577f]"
        >
          <Plus size={15} />
          Tambah KPI
        </button>
      </header>

      <section className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <div className="rounded-xl border border-slate-200 bg-white p-3.5 dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center justify-between">
            <p className="text-[11px] font-medium text-slate-500">
              Total KPI
            </p>
            <Target size={15} className="text-[#216A9A]" />
          </div>

          <p className="mt-2 text-2xl font-bold tabular-nums text-slate-900 dark:text-slate-100">
            {ringkasan.total}
          </p>

          <p className="mt-1 text-[10px] text-slate-400">
            Seluruh konfigurasi KPI aktif
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-3.5 dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center justify-between">
            <p className="text-[11px] font-medium text-slate-500">
              Target Tercapai
            </p>
            <Activity size={15} className="text-emerald-600" />
          </div>

          <p className="mt-2 text-2xl font-bold tabular-nums text-emerald-600 dark:text-emerald-400">
            {ringkasan.tercapai}
          </p>

          <p className="mt-1 text-[10px] text-slate-400">
            On Target, Achieve – Terlambat, dan Achieve
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-3.5 dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center justify-between">
            <p className="text-[11px] font-medium text-slate-500">
              Masih Monitoring
            </p>
            <BarChart3 size={15} className="text-amber-600" />
          </div>

          <p className="mt-2 text-2xl font-bold tabular-nums text-amber-600 dark:text-amber-400">
            {ringkasan.monitoring}
          </p>

          <p className="mt-1 text-[10px] text-slate-400">
            KPI yang realisasinya belum mencapai target
          </p>
        </div>
      </section>

      <div className="rounded-xl border border-slate-200 bg-white p-1.5 dark:border-slate-800 dark:bg-slate-900">
        <div className="grid grid-cols-3 gap-1">
          {TAB.map((tab) => {
            const Icon = tab.icon;
            const aktif = activeTab === tab.id;

            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`inline-flex items-center justify-center gap-2 rounded-lg px-2 py-2.5 text-[11px] font-semibold transition ${
                  aktif
                    ? "bg-[#216A9A] text-white shadow-sm"
                    : "text-slate-500 hover:bg-slate-50 hover:text-slate-800 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-200"
                }`}
              >
                <Icon size={14} />
                {tab.label}

                {tab.id === "riwayat" && kpiHistory.length > 0 && (
                  <span
                    className={`rounded-full px-1.5 py-0.5 text-[9px] ${
                      aktif
                        ? "bg-white/20 text-white"
                        : "bg-slate-100 text-slate-500 dark:bg-slate-700 dark:text-slate-300"
                    }`}
                  >
                    {kpiHistory.length}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>

      <AnimatePresence mode="wait">
        <motion.section
          key={activeTab}
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -4 }}
          transition={{ duration: 0.18 }}
          className="min-w-0"
        >
          {activeTab === "daftar" && (
            <KPIList
              kpis={kpis}
              hasilKPI={hasilKPI}
              onDetail={(item) => setSelectedKPI(item.id)}
            />
          )}

          {activeTab === "visualisasi" && (
            <KPIChart hasilKPI={hasilKPI} />
          )}

          {activeTab === "riwayat" && (
            <KPIHistory
              history={kpiHistory}
              kpis={kpis}
            />
          )}
        </motion.section>
      </AnimatePresence>

      {/* NOTIFIKASI STANDAR GARIS */}
      <AnimatePresence>
        {pesan && (
          <motion.div
            key={pesan.id}
            role="status"
            aria-live="polite"
            initial={{ opacity: 0, y: -18, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -12, scale: 0.98 }}
            transition={{ duration: 0.2 }}
            className="fixed right-4 top-4 z-[120] flex w-[calc(100%-2rem)] max-w-sm items-center gap-3 rounded-xl border border-slate-200 bg-white px-4 py-3 shadow-xl dark:border-slate-700 dark:bg-slate-900 sm:right-6 sm:top-6"
          >
            {pesan.jenis === "error" ? (
              <AlertCircle
                size={19}
                className="shrink-0 text-red-600"
              />
            ) : (
              <CheckCircle2
                size={19}
                className="shrink-0 text-green-600"
              />
            )}

            <span
              className={`flex-1 text-xs font-semibold ${
                pesan.jenis === "error"
                  ? "text-red-700 dark:text-red-300"
                  : "text-slate-700 dark:text-slate-200"
              }`}
            >
              {pesan.text}
            </span>

            <button
              type="button"
              onClick={() => setPesan(null)}
              aria-label="Tutup notifikasi"
              className="rounded-md p-1 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800"
            >
              <X size={15} />
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {showForm && (
        <FormKPI
          mode={editingKPI ? "edit" : "create"}
          kpi={editingKPI}
          projects={projects}
          onClose={() => {
            setShowForm(false);
            setEditingKPI(null);
          }}
          onSave={simpanKPI}
        />
      )}

      {selectedKPI && kpiTerpilih && hasilTerpilih && (
        <DetailKPI
          kpi={kpiTerpilih}
          hasil={hasilTerpilih}
          projects={projects}
          onClose={() => setSelectedKPI(null)}
          onEdit={bukaEdit}
          onDelete={hapusKPI}
          onMarkAchieve={tandaiAchieve}
          onReopen={bukaKembali}
        />
      )}
    </motion.main>
  );
}
