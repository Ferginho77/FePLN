import { useEffect, useMemo, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import {
  Archive,
  Search,
  SlidersHorizontal,
  X,
  CheckCircle2,
  AlertCircle,
} from "lucide-react";

import { izinSudahSelesai } from "../data-dumy/datadumyperizinan";
import { useProjectData } from "../context/ProjectDataContext";

import ArsipProjectSelector from "../components/arsip/ArsipProjectSelector";
import ArsipProjectDetail from "../components/arsip/ArsipProjectDetail";
import ArsipConfirmModal from "../components/arsip/ArsipConfirmModal";
import ArsipProgressOverview from "../components/arsip/ArsipProgressOverview";

// ======================================================
// KLASIFIKASI JENIS PROYEK
// ======================================================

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

const klasifikasiJenisProyek = (jenis = "") => {
  const value = String(jenis).trim().toLowerCase();

  if (value.includes("gardu induk") || value === "gi") {
    return { key: "gi", label: "GI" };
  }

  if (value.includes("saluran udara") || value.includes("sutt")) {
    return { key: "sutt", label: "SUTT" };
  }

  if (value.includes("pembangkit")) {
    return { key: "pembangkit", label: "Pembangkit" };
  }

  return {
    key: "lainnya",
    label: jenis || "Lainnya",
  };
};

// ======================================================
// HITUNG KATEGORI PEKERJAAN
// ======================================================

const hitungKategori = (
  projectId,
  kategori,
  data,
  getStatusArsipBidang,
  proyekDiarsipkanManual = false,
) => {
  const pengadaan = data.pengadaanByProject?.[projectId];
  const row = data.rowByProject?.[projectId];

  const metadata = data.arsipByProject?.[projectId]?.[kategori];

  const statusArsip = getStatusArsipBidang(projectId, kategori);

  const dibukaKembaliManual =
    metadata?.status === "aktif" && metadata?.sumber === "manual";

  const tentukanStatus = (complete) => {
    // Pengarsipan manual berlaku untuk seluruh bidang dalam proyek.
    if (proyekDiarsipkanManual) return "selesai";

    if (statusArsip === "arsip") return "selesai";

    if (complete && !dibukaKembaliManual) {
      return "selesai";
    }

    return "aktif";
  };

  // ----------------------------------------------------
  // PENGADAAN TANAH
  // ----------------------------------------------------

  if (kategori === "pengadaan") {
    const records = Array.isArray(pengadaan?.bidang)
      ? pengadaan.bidang
      : [];

    const selesai = records.filter(
      (item) => item?.Status === "Bebas",
    ).length;

    const complete =
      records.length > 0 && selesai === records.length;

    return {
      id: kategori,
      label: "Pengadaan Tanah",
      total: records.length,
      selesai,
      status: tentukanStatus(complete),
    };
  }

  // ----------------------------------------------------
  // KOMPENSASI ROW
  // ----------------------------------------------------

  if (kategori === "row") {
    const records = Array.isArray(row?.bidang)
      ? row.bidang
      : [];

    const selesai = records.filter(
      (item) => item?.Status === "Bebas",
    ).length;

    const complete =
      records.length > 0 && selesai === records.length;

    return {
      id: kategori,
      label: "Kompensasi ROW",
      total: records.length,
      selesai,
      status: tentukanStatus(complete),
    };
  }

  // ----------------------------------------------------
  // SERTIFIKASI
  // ----------------------------------------------------

  if (kategori === "sertifikasi") {
    const bidang = Array.isArray(pengadaan?.bidang)
      ? pengadaan.bidang
      : [];

    const records = bidang.filter(
      (item) => item?.Status === "Bebas",
    );

    const selesai = records.filter(
      (item) =>
        item?.SertiStatus === "Selesai" ||
        item?.SertiStatus === "selesai",
    ).length;

    const complete =
      records.length > 0 && selesai === records.length;

    return {
      id: kategori,
      label: "Sertifikasi",
      total: records.length,
      selesai,
      status: tentukanStatus(complete),
    };
  }

  // ----------------------------------------------------
  // PERIZINAN
  // ----------------------------------------------------

  if (kategori === "perizinan") {
    const records = Array.isArray(
      data.perizinanByProject?.[projectId]?.daftarIzin,
    )
      ? data.perizinanByProject[projectId].daftarIzin
      : [];

    const selesai = records.filter(
      (izin) => izinSudahSelesai(izin),
    ).length;

    const complete =
      records.length > 0 && selesai === records.length;

    return {
      id: kategori,
      label: "Perizinan",
      total: records.length,
      selesai,
      status: tentukanStatus(complete),
    };
  }

  return {
    id: kategori,
    label: kategori,
    total: 0,
    selesai: 0,
    status: "aktif",
  };
};

// ======================================================
// HALAMAN ARSIP
// ======================================================

export default function Arsip() {
  const navigate = useNavigate();
  const location = useLocation();

  const {
    projects: projectData = [],

    pengadaanByProject,
    rowByProject,
    sertifikasiByProject,
    perizinanByProject,
    arsipByProject,

    arsipkanProject,
    bukaKembaliProject,

    getStatusArsipProject,
    getStatusArsipBidang,
  } = useProjectData();

  const [filterStatus, setFilterStatus] = useState(() =>
    location.state?.selectedProjectId
      ? "semua"
      : readSessionValue("garis:arsip:filterStatus", "aktif", [
          "semua",
          "aktif",
          "selesai",
        ]),
  );
  const [search, setSearch] = useState("");
  const [jenis, setJenis] = useState("semua");
  const [selectedProjectId, setSelectedProjectId] = useState(() => {
    const incomingProjectId = location.state?.selectedProjectId;
    return incomingProjectId
      ? String(incomingProjectId)
      : readSessionValue("garis:arsip:selectedProjectId", null);
  });

  // Simpan hanya filter status dan proyek yang sedang dibuka.
  useEffect(() => {
    try {
      window.sessionStorage.setItem(
        "garis:arsip:filterStatus",
        JSON.stringify(filterStatus),
      );
      if (selectedProjectId) {
        window.sessionStorage.setItem(
          "garis:arsip:selectedProjectId",
          JSON.stringify(String(selectedProjectId)),
        );
      } else {
        window.sessionStorage.removeItem("garis:arsip:selectedProjectId");
      }
    } catch {
      // Abaikan jika sessionStorage tidak tersedia.
    }
  }, [filterStatus, selectedProjectId]);

  const [modal, setModal] = useState({
    open: false,
    action: null,
    project: null,
  });

  const [toast, setToast] = useState(null);

  // ====================================================
  // PULIHKAN PROYEK SETELAH KEMBALI DARI HALAMAN BIDANG
  // ====================================================

  useEffect(() => {
    const projectId = location.state?.selectedProjectId;

    if (!projectId) return;

    setFilterStatus("semua");
    setSelectedProjectId(String(projectId));

    navigate("/arsip", {
      replace: true,
      state: null,
    });
  }, [location.key]);

  // ====================================================
  // NOTIFIKASI OTOMATIS HILANG
  // ====================================================

  useEffect(() => {
    if (!toast) return undefined;

    const timer = window.setTimeout(() => {
      setToast(null);
    }, 3500);

    return () => window.clearTimeout(timer);
  }, [toast]);

  // ====================================================
  // DATA CONTEXT
  // ====================================================

  const data = useMemo(
    () => ({
      pengadaanByProject,
      rowByProject,
      sertifikasiByProject,
      perizinanByProject,
      arsipByProject,
    }),
    [
      pengadaanByProject,
      rowByProject,
      sertifikasiByProject,
      perizinanByProject,
      arsipByProject,
    ],
  );

  // ====================================================
  // SUSUN DATA PROYEK DARI PROJECT DATA CONTEXT
  // ====================================================

  const projects = useMemo(() => {
    return projectData.map((project) => {
      const projectId = String(
        project.ProyekId || project.id || "",
      );

      const jenisData = klasifikasiJenisProyek(
        project.Jenis || project.jenis || "",
      );

      // Status pengarsipan utama proyek.
      const statusArsip = getStatusArsipProject(projectId);

      const metadataArsip =
        data.arsipByProject?.[projectId]?.proyek || null;

      // Pengarsipan manual berlaku untuk keseluruhan proyek.
      const proyekDiarsipkanManual =
        metadataArsip?.sumber === "manual" &&
        metadataArsip?.status === "arsip";

      const kategori = [
        hitungKategori(
          projectId,
          "perizinan",
          data,
          getStatusArsipBidang,
          proyekDiarsipkanManual,
        ),
        hitungKategori(
          projectId,
          "pengadaan",
          data,
          getStatusArsipBidang,
          proyekDiarsipkanManual,
        ),
        hitungKategori(
          projectId,
          "row",
          data,
          getStatusArsipBidang,
          proyekDiarsipkanManual,
        ),
        hitungKategori(
          projectId,
          "sertifikasi",
          data,
          getStatusArsipBidang,
          proyekDiarsipkanManual,
        ),
      ];

      const jumlahKategoriSelesai = kategori.filter(
        (item) => item.status === "selesai",
      ).length;

      const jumlahKategoriAktif = kategori.filter(
        (item) => item.status === "aktif",
      ).length;

      return {
        ...project,
        ProyekId: projectId,
        jenisKey: jenisData.key,
        jenisLabel: jenisData.label,
        kategori,
        jumlahKategoriSelesai,
        jumlahKategoriAktif,
        statusArsip,
        metadataArsip,
      };
    });
  }, [
    projectData,
    data,
    getStatusArsipBidang,
    getStatusArsipProject,
  ]);

  // ====================================================
  // STATISTIK
  // ====================================================

  const jumlahAktif = projects.filter(
    (item) => item.statusArsip !== "arsip",
  ).length;

  const jumlahSelesai = projects.filter(
    (item) => item.statusArsip === "arsip",
  ).length;

  // ====================================================
  // FILTER STATUS, JENIS, DAN PENCARIAN
  // ====================================================

  const hasilFilter = useMemo(() => {
    const keyword = search.trim().toLowerCase();

    return projects.filter((project) => {
      const cocokStatus =
        filterStatus === "semua" ||
        (filterStatus === "aktif" &&
          project.statusArsip !== "arsip") ||
        (filterStatus === "selesai" &&
          project.statusArsip === "arsip");

      const cocokJenis =
        jenis === "semua" || project.jenisKey === jenis;

      const teksPencarian = [
        project.NamaProyek,
        project.ProyekId,
        project.Jenis,
        project.jenisLabel,
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();

      const cocokSearch =
        !keyword || teksPencarian.includes(keyword);

      return cocokStatus && cocokJenis && cocokSearch;
    });
  }, [projects, filterStatus, jenis, search]);

  // ====================================================
  // PROYEK TERPILIH
  // ====================================================

  const selectedProject =
    projects.find(
      (project) =>
        String(project.ProyekId) ===
        String(selectedProjectId),
    ) || null;

  // Jika proyek tidak lagi termasuk filter, lepaskan pilihan.
  useEffect(() => {
    if (
      selectedProjectId &&
      !hasilFilter.some(
        (project) =>
          String(project.ProyekId) ===
          String(selectedProjectId),
      )
    ) {
      setSelectedProjectId(null);
    }
  }, [hasilFilter, selectedProjectId]);

  // ====================================================
  // MODAL
  // ====================================================

  const bukaModal = (action, project) => {
    setModal({
      open: true,
      action,
      project,
    });
  };

  const tutupModal = () => {
    setModal({
      open: false,
      action: null,
      project: null,
    });
  };

  // ====================================================
  // KONFIRMASI TINDAKAN
  // ====================================================

  const konfirmasiAksi = () => {
    const project = modal.project;

    if (!project) return;

    const action = modal.action;

    const berhasil =
      action === "arsip"
        ? arsipkanProject(project.ProyekId)
        : bukaKembaliProject(project.ProyekId);

    if (berhasil) {
      setToast({
        type: "success",
        message:
          action === "arsip"
            ? "Proyek berhasil diarsipkan."
            : "Proyek berhasil dibuka kembali.",
      });

      setFilterStatus(
        action === "arsip" ? "selesai" : "aktif",
      );

      setSelectedProjectId(null);
    } else {
      setToast({
        type: "error",
        message:
          "Tindakan tidak dapat diproses. Periksa status proyek.",
      });
    }

    tutupModal();
  };

  // ====================================================
  // RESET FILTER
  // ====================================================

  const resetFilter = () => {
    setSearch("");
    setJenis("semua");
    setFilterStatus("aktif");
    setSelectedProjectId(null);
  };

  // ====================================================
  // NAVIGASI KE BIDANG PEKERJAAN
  // ====================================================

  const handleOpenField = (project, fieldKey) => {
    const routes = {
      perizinan: "/perizinan",
      pengadaan: "/pengadaan",
      row: "/row",
      sertifikasi: "/sertifikasi",
    };

    const route = routes[fieldKey];

    if (!route || !project?.ProyekId) return;

    navigate(route, {
      state: {
        fromArchive: true,
        projectId: String(project.ProyekId),
        fieldKey,
      },
    });
  };

  // ====================================================
  // TAMPILAN
  // ====================================================

  return (
    <main className="mx-auto flex w-full max-w-[1440px] flex-col gap-4 pb-8">
      {/* HEADER + FILTER DALAM SATU CARD */}
      <section className="relative overflow-hidden rounded-2xl border border-blue-100 bg-white shadow-sm">
        <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-[#005A9C] via-[#0875D1] to-[#39B8EA]" />

        <div className="relative overflow-hidden bg-gradient-to-br from-[#075B9C] via-[#0875D1] to-[#1595D0] px-4 py-5 text-white sm:px-6 sm:py-6">
          <div className="pointer-events-none absolute -right-10 -top-16 h-48 w-48 rounded-full border-[24px] border-white/5" />
          <div className="pointer-events-none absolute -bottom-20 right-28 h-40 w-40 rounded-full bg-white/5" />

          <div className="relative flex items-start gap-3">
            <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl border border-white/20 bg-white/15">
              <Archive size={21} />
            </span>

            <div>
              <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-blue-100">
                GARIS · Dokumentasi Proyek
              </p>

              <h1 className="mt-1 text-xl font-bold tracking-tight sm:text-2xl">
                Arsip Proyek
              </h1>

              <p className="mt-1 max-w-xl text-xs leading-relaxed text-blue-100">
                Kelola proyek aktif dan proyek yang telah selesai atau
                diarsipkan.
              </p>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-3 p-4 sm:grid-cols-[minmax(0,1fr)_220px] sm:p-5">
          <label className="relative block">
            <Search
              size={16}
              className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
            />

            <input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Cari nama atau kode proyek..."
              className="h-10 w-full rounded-lg border border-slate-200 bg-white pl-9 pr-3 text-xs text-slate-700 outline-none transition placeholder:text-slate-400 focus:border-[#0875D1] focus:ring-2 focus:ring-blue-100"
            />
          </label>

          <label className="relative block">
            <SlidersHorizontal
              size={15}
              className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
            />

            <select
              value={jenis}
              onChange={(event) => setJenis(event.target.value)}
              className="h-10 w-full appearance-none rounded-lg border border-slate-200 bg-white pl-9 pr-3 text-xs text-slate-700 outline-none transition focus:border-[#0875D1] focus:ring-2 focus:ring-blue-100"
            >
              <option value="semua">Semua Jenis Proyek</option>
              <option value="sutt">SUTT</option>
              <option value="gi">GI</option>
              <option value="pembangkit">Pembangkit</option>
            </select>
          </label>

          {(search || jenis !== "semua") && (
            <div className="sm:col-span-2">
              <button
                type="button"
                onClick={() => {
                  setSearch("");
                  setJenis("semua");
                }}
                className="inline-flex items-center gap-1 text-[10px] font-semibold text-[#0875D1] hover:underline"
              >
                <X size={12} />
                Reset pencarian dan filter jenis
              </button>
            </div>
          )}
        </div>
      </section>

      {/* CARD NAVIGASI PROYEK, AKTIF, SELESAI */}
      <ArsipProgressOverview
        total={projects.length}
        aktif={jumlahAktif}
        selesai={jumlahSelesai}
        activeFilter={filterStatus}
        onChange={(value) => {
          setFilterStatus(value);
          setSelectedProjectId(null);
        }}
      />

      {/* DAFTAR DAN DETAIL */}
      <div className="grid grid-cols-1 items-start gap-4 lg:grid-cols-[minmax(300px,0.85fr)_minmax(0,1.5fr)]">
        <ArsipProjectSelector
          projects={hasilFilter}
          selectedProjectId={selectedProjectId}
          onSelect={setSelectedProjectId}
        />

        <ArsipProjectDetail
          project={selectedProject}
          onArchive={(project) => bukaModal("arsip", project)}
          onRestore={(project) => bukaModal("buka", project)}
          onOpenField={handleOpenField}
        />
      </div>

      <p className="text-[10px] leading-relaxed text-slate-400">
        Pengarsipan manual berlaku untuk satu proyek beserta seluruh bidang
        pekerjaannya. Data sumber, eviden, dan riwayat tetap tersimpan.
      </p>

      {/* NOTIFIKASI DI ATAS */}
      <AnimatePresence>
        {toast && (
          <motion.div
            key="arsip-toast"
            role="status"
            aria-live="polite"
            initial={{ opacity: 0, y: -18, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -12, scale: 0.98 }}
            transition={{ duration: 0.2 }}
            className="fixed right-4 top-4 z-[120] flex w-[calc(100%-2rem)] max-w-sm items-center gap-3 rounded-xl border border-slate-200 bg-white px-4 py-3 shadow-xl sm:right-6 sm:top-6"
          >
            {toast.type === "success" ? (
              <CheckCircle2 size={19} className="shrink-0 text-green-600" />
            ) : (
              <AlertCircle size={19} className="shrink-0 text-red-600" />
            )}

            <span
              className={`flex-1 text-xs font-semibold ${
                toast.type === "success"
                  ? "text-slate-700"
                  : "text-red-700"
              }`}
            >
              {toast.message}
            </span>

            <button
              type="button"
              onClick={() => setToast(null)}
              aria-label="Tutup notifikasi"
              className="rounded-md p-1 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
            >
              <X size={15} />
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* MODAL KONFIRMASI */}
      <ArsipConfirmModal
        open={modal.open}
        action={modal.action}
        project={modal.project}
        onClose={tutupModal}
        onConfirm={konfirmasiAksi}
      />
    </main>
  );
}
