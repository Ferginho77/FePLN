
import { useMemo, useState } from "react";
import {
  Archive,
  Search,
  FolderKanban,
  CheckCircle2,
  Clock3,
  SlidersHorizontal,
  X,
} from "lucide-react";

import { dataDumyProyek } from "../data-dumy/datadumyproyek";
import { useProjectData } from "../context/ProjectDataContext";

import ArsipProjectSelector from "../components/arsip/ArsipProjectSelector";
import ArsipProjectDetail from "../components/arsip/ArsipProjectDetail";
import ArsipConfirmModal from "../components/arsip/ArsipConfirmModal";

// ======================================================
// HITUNG STATUS BIDANG PEKERJAAN
// ======================================================

const hitungKategori = (
  projectId,
  kategori,
  data,
  getStatusArsipBidang
) => {
  const pengadaan = data.pengadaanByProject?.[projectId];
  const row = data.rowByProject?.[projectId];

  // PENGADAAN TANAH
  if (kategori === "pengadaan") {
    const records = Array.isArray(pengadaan?.bidang)
      ? pengadaan.bidang
      : [];

    const selesai = records.filter(
      (item) => item?.Status === "Bebas"
    ).length;

    const statusArsip = getStatusArsipBidang(
      projectId,
      kategori
    );

    return {
      id: kategori,
      label: "Pengadaan Tanah",
      total: records.length,
      selesai,
      records,
      status:
        statusArsip === "arsip" ||
        (records.length > 0 && selesai === records.length)
          ? "selesai"
          : "aktif",
    };
  }

  // KOMPENSASI ROW
  if (kategori === "row") {
    const records = Array.isArray(row?.bidang)
      ? row.bidang
      : [];

    const selesai = records.filter(
      (item) => item?.Status === "Bebas"
    ).length;

    const statusArsip = getStatusArsipBidang(
      projectId,
      kategori
    );

    return {
      id: kategori,
      label: "Kompensasi ROW",
      total: records.length,
      selesai,
      records,
      status:
        statusArsip === "arsip" ||
        (records.length > 0 && selesai === records.length)
          ? "selesai"
          : "aktif",
    };
  }

  // SERTIFIKASI
  if (kategori === "sertifikasi") {
    const bidang = Array.isArray(pengadaan?.bidang)
      ? pengadaan.bidang
      : [];

    const records = bidang.filter(
      (item) => item?.Status === "Bebas"
    );

    const selesai = records.filter(
      (item) =>
        item?.SertiStatus === "Selesai" ||
        item?.SertiStatus === "selesai"
    ).length;

    const statusArsip = getStatusArsipBidang(
      projectId,
      kategori
    );

    return {
      id: kategori,
      label: "Sertifikasi",
      total: records.length,
      selesai,
      records,
      status:
        statusArsip === "arsip" ||
        (records.length > 0 && selesai === records.length)
          ? "selesai"
          : "aktif",
    };
  }

  // PERIZINAN BELUM DIBANGUN ULANG
  return {
    id: "perizinan",
    label: "Perizinan",
    total: 0,
    selesai: 0,
    records: [],
    status: "belum-dibangun",
  };
};

// ======================================================
// HALAMAN ARSIP
// ======================================================

export default function Arsip() {
  const {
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

  const [tab, setTab] = useState("aktif");
  const [search, setSearch] = useState("");
  const [jenis, setJenis] = useState("semua");

  const [selectedProjectId, setSelectedProjectId] =
    useState(null);

  const [modal, setModal] = useState({
    open: false,
    action: null,
    project: null,
  });

  const [toast, setToast] = useState("");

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
    ]
  );

  // ====================================================
  // DAFTAR SELURUH PROYEK
  // ====================================================

  const projects = useMemo(() => {
    return dataDumyProyek.map((project) => {
      const kategori = [
        hitungKategori(
          project.ProyekId,
          "pengadaan",
          data,
          getStatusArsipBidang
        ),
        hitungKategori(
          project.ProyekId,
          "row",
          data,
          getStatusArsipBidang
        ),
        hitungKategori(
          project.ProyekId,
          "sertifikasi",
          data,
          getStatusArsipBidang
        ),
        hitungKategori(
          project.ProyekId,
          "perizinan",
          data,
          getStatusArsipBidang
        ),
      ];

      const jumlahKategoriSelesai = kategori.filter(
        (item) => item.status === "selesai"
      ).length;

      const statusArsip = getStatusArsipProject(
        project.ProyekId
      );

      const metadataArsip =
        arsipByProject?.[project.ProyekId]?.proyek || null;

      return {
        ...project,
        kategori,
        jumlahKategoriSelesai,
        jumlahKategoriAktif: kategori.filter(
          (item) => item.status === "aktif"
        ).length,
        statusArsip,
        metadataArsip,
      };
    });
  }, [
    data,
    getStatusArsipBidang,
    getStatusArsipProject,
    arsipByProject,
  ]);

  // ====================================================
  // FILTER TAB AKTIF / SELESAI
  // ====================================================

  const daftarTab = useMemo(() => {
    return projects.filter((project) =>
      tab === "selesai"
        ? project.statusArsip === "arsip"
        : project.statusArsip !== "arsip"
    );
  }, [projects, tab]);

  // ====================================================
  // PENCARIAN DAN FILTER JENIS PROYEK
  // ====================================================

  const hasilFilter = useMemo(() => {
    const keyword = search.trim().toLowerCase();

    return daftarTab.filter((project) => {
      const cocokNama =
        !keyword ||
        `${project.NamaProyek || ""} ${
          project.ProyekId || ""
        }`
          .toLowerCase()
          .includes(keyword);

      const jenisProject = String(
        project.Jenis || ""
      ).toLowerCase();

      const cocokJenis =
        jenis === "semua" ||
        jenisProject.includes(jenis);

      return cocokNama && cocokJenis;
    });
  }, [daftarTab, search, jenis]);

  // ====================================================
  // PROYEK TERPILIH
  // ====================================================

  const selectedProject =
    projects.find(
      (project) =>
        String(project.ProyekId) ===
        String(selectedProjectId)
    ) || null;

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
  // KONFIRMASI ARSIP / BUKA KEMBALI
  // ====================================================

  const konfirmasiAksi = () => {
    const project = modal.project;

    if (!project) return;

    const berhasil =
      modal.action === "arsip"
        ? arsipkanProject(project.ProyekId)
        : bukaKembaliProject(project.ProyekId);

    if (berhasil) {
      setToast(
        modal.action === "arsip"
          ? "Proyek berhasil diarsipkan."
          : "Proyek berhasil dibuka kembali."
      );

      setTab(
        modal.action === "arsip"
          ? "selesai"
          : "aktif"
      );

      setSelectedProjectId(null);
    } else {
      setToast(
        "Tindakan tidak dapat diproses. Periksa status proyek."
      );
    }

    tutupModal();
  };

  // ====================================================
  // STATISTIK PROYEK
  // ====================================================

  const jumlahAktif = projects.filter(
    (item) => item.statusArsip !== "arsip"
  ).length;

  const jumlahSelesai = projects.filter(
    (item) => item.statusArsip === "arsip"
  ).length;

  // ====================================================
  // TAMPILAN
  // ====================================================

  return (
    <main className="mx-auto flex w-full max-w-[1440px] flex-col gap-4 pb-8">

      {/* HEADER */}
      <header className="pt-1">
        <div className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.14em] text-[#0875D1]">
          <Archive size={14} />
          Pusat Arsip GARIS
        </div>

        <div className="mt-2 flex flex-col gap-1 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h1 className="text-xl font-bold tracking-tight text-slate-800 sm:text-2xl">
              Arsip Proyek
            </h1>

            <p className="mt-1 text-xs text-slate-500">
              Kelola proyek aktif dan proyek yang telah diarsipkan.
            </p>
          </div>

          <div className="flex gap-3 text-[11px] text-slate-500">
            <span className="inline-flex items-center gap-1">
              <FolderKanban size={13} />
              {projects.length} proyek
            </span>

            <span className="inline-flex items-center gap-1 text-blue-700">
              <Clock3 size={13} />
              {jumlahAktif} aktif
            </span>

            <span className="inline-flex items-center gap-1 text-green-700">
              <CheckCircle2 size={13} />
              {jumlahSelesai} selesai
            </span>
          </div>
        </div>
      </header>

      {/* TAB, SEARCH, FILTER */}
      <section className="rounded-xl border border-slate-200 bg-white p-3 sm:p-4">
        <div className="flex gap-1 rounded-lg bg-slate-100 p-1">
          <button
            type="button"
            onClick={() => {
              setTab("aktif");
              setSelectedProjectId(null);
            }}
            className={`flex flex-1 items-center justify-center gap-2 rounded-md px-3 py-2 text-xs font-semibold transition ${
              tab === "aktif"
                ? "bg-white text-[#0875D1] shadow-sm"
                : "text-slate-500 hover:text-slate-700"
            }`}
          >
            <Clock3 size={14} />
            Aktif
            <span className="rounded-full bg-slate-100 px-1.5 py-0.5 text-[10px]">
              {jumlahAktif}
            </span>
          </button>

          <button
            type="button"
            onClick={() => {
              setTab("selesai");
              setSelectedProjectId(null);
            }}
            className={`flex flex-1 items-center justify-center gap-2 rounded-md px-3 py-2 text-xs font-semibold transition ${
              tab === "selesai"
                ? "bg-white text-green-700 shadow-sm"
                : "text-slate-500 hover:text-slate-700"
            }`}
          >
            <CheckCircle2 size={14} />
            Selesai
            <span className="rounded-full bg-slate-100 px-1.5 py-0.5 text-[10px]">
              {jumlahSelesai}
            </span>
          </button>
        </div>

        <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-[minmax(0,1fr)_180px]">
          <label className="relative block">
            <Search
              size={15}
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
              size={14}
              className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
            />

            <select
              value={jenis}
              onChange={(event) => setJenis(event.target.value)}
              className="h-10 w-full appearance-none rounded-lg border border-slate-200 bg-white pl-9 pr-3 text-xs text-slate-700 outline-none focus:border-[#0875D1] focus:ring-2 focus:ring-blue-100"
            >
              <option value="semua">Semua Jenis Proyek</option>
              <option value="sutt">SUTT</option>
              <option value="gi">GI</option>
              <option value="pembangkit">Pembangkit</option>
            </select>
          </label>
        </div>

        {(search || jenis !== "semua") && (
          <button
            type="button"
            onClick={() => {
              setSearch("");
              setJenis("semua");
            }}
            className="mt-2 inline-flex items-center gap-1 text-[10px] font-semibold text-[#0875D1] hover:underline"
          >
            <X size={11} />
            Reset pencarian dan filter
          </button>
        )}
      </section>

      {/* DAFTAR PROYEK DAN DETAIL */}
      <div className="grid grid-cols-1 items-start gap-4 lg:grid-cols-[minmax(300px,0.85fr)_minmax(0,1.5fr)]">
        <ArsipProjectSelector
          projects={hasilFilter}
          selectedProjectId={selectedProjectId}
          onSelect={setSelectedProjectId}
        />

        <ArsipProjectDetail
          project={selectedProject}
          onArchive={(project) =>
            bukaModal("arsip", project)
          }
          onRestore={(project) =>
            bukaModal("buka", project)
          }
        />
      </div>

      <p className="text-[10px] leading-relaxed text-slate-400">
        Pengarsipan manual berlaku untuk satu proyek beserta seluruh bidang pekerjaannya. Data sumber, eviden, dan riwayat tidak dihapus. Status otomatis tetap mengikuti kriteria penyelesaian masing-masing bidang.
      </p>

      {/* NOTIFIKASI */}
      {toast && (
        <div className="fixed bottom-5 right-5 z-[110] flex max-w-[calc(100%-2rem)] items-center gap-3 rounded-xl border border-slate-200 bg-white px-4 py-3 text-xs font-semibold text-slate-700 shadow-xl">
          <CheckCircle2
            size={16}
            className="shrink-0 text-green-600"
          />

          <span>{toast}</span>

          <button
            type="button"
            onClick={() => setToast("")}
            aria-label="Tutup notifikasi"
            className="ml-1 text-slate-400 hover:text-slate-700"
          >
            ×
          </button>
        </div>
      )}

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
