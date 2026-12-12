import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";

import { dataDumyProyek } from "../data-dumy/datadumyproyek";
import { dataDumyPengadaanTanah } from "../data-dumy/datadumypengadaantanah";
import { dataDumyKompensasiROW } from "../data-dumy/datadumykompensasirow";
import {
  DATA_DUMMY_PERIZINAN,
  JENIS_IZIN,
  buatTahapanIzin,
  izinSudahSelesai,
} from "../data-dumy/datadumyperizinan";
import {
  MONTHLY_BUDGET_PLANS,
  MONTHLY_BUDGET_ITEMS,
  PERSEKOT_ENTRIES,
  TIMELINE_BUDGET_BASE,
  PERSEKOT_APPROVAL_HISTORY,
  PERSEKOT_AUDIT_LOGS,
} from "../data-dumy/datadummyanggaranoperasional";

const ProjectDataContext = createContext(null);

const STORAGE_KEY = "garis-monitoring-data-v1";
const STORAGE_VERSION = 1;

const KRITERIA_ARSIP = {
  pengadaan: "pengadaan-seluruh-bidang-bebas-v1",
  row: "row-seluruh-bidang-bebas-v1",
  sertifikasi: "sertifikasi-seluruh-persil-selesai-v1",
  perizinan: "perizinan-seluruh-izin-tahap-terakhir-v1",
};

const DAFTAR_BIDANG = ["pengadaan", "row", "sertifikasi", "perizinan"];

export const TAHAPAN_SERTIFIKASI = [
  "Penyusunan Berkas Permohonan",
  "Pendaftaran",
  "Pembayaran SPS I",
  "Pengukuran Lapangan",
  "Verifikasi Tim Ukur",
  "PBT Terbit",
  "Penyusunan Berkas Daftar SK",
  "Pendaftaran SK Hak",
  "Pembayaran SPS II",
  "Tinjauan Panitia",
  "Verifikasi Tim PHP",
  "SK Hak Terbit",
  "Penyusunan Dok. Daftar Sertifikat",
  "Pendaftaran Sertifikat",
  "Sertifikat Terbit",
];

const cloneData = (data) => JSON.parse(JSON.stringify(data));

const buatDataKPIAwal = () => ({
  kpis: [],
  kpiHistory: [],
});

const buatIdKPI = (prefix = "KPI") =>
  `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;

const normalisasiDataKPI = (dataTersimpan) => {
  const sumber = dataTersimpan || {};

  return {
    kpis: Array.isArray(sumber.kpis) ? sumber.kpis : [],
    kpiHistory: Array.isArray(sumber.kpiHistory)
      ? sumber.kpiHistory
      : [],
  };
};

// Data awal Anggaran Operasional disimpan terpusat bersama data proyek.
const buatDataAnggaranOperasionalAwal = () => ({
  monthlyPlans: cloneData(MONTHLY_BUDGET_PLANS),
  monthlyItems: cloneData(MONTHLY_BUDGET_ITEMS),
  persekotEntries: cloneData(PERSEKOT_ENTRIES),
  timelineBudgetBase: cloneData(TIMELINE_BUDGET_BASE),
  approvalHistory: cloneData(PERSEKOT_APPROVAL_HISTORY),
  auditLogs: cloneData(PERSEKOT_AUDIT_LOGS),
});

const normalisasiArrayDenganDefault = (dataTersimpan, dataAwal) => {
  if (!Array.isArray(dataTersimpan)) {
    return cloneData(dataAwal);
  }

  const defaultById = new Map(
    (Array.isArray(dataAwal) ? dataAwal : [])
      .filter((item) => item?.id !== undefined && item?.id !== null)
      .map((item) => [String(item.id), item]),
  );

  return dataTersimpan.map((item) => {
    if (item?.id === undefined || item?.id === null) {
      return item;
    }

    const defaultItem = defaultById.get(String(item.id));

    if (!defaultItem) return item;

    return {
      ...defaultItem,
      ...item,
    };
  });
};

// Menjaga kompatibilitas data Anggaran lama dan struktur baru.
const normalisasiAnggaranOperasional = (dataTersimpan) => {
  const dataAwal = buatDataAnggaranOperasionalAwal();
  const sumber = dataTersimpan || {};

  const monthlyPlans = normalisasiArrayDenganDefault(
    sumber.monthlyPlans,
    dataAwal.monthlyPlans,
  );

  const monthlyItems = normalisasiArrayDenganDefault(
    sumber.monthlyItems,
    dataAwal.monthlyItems,
  );

  const persekotEntries = normalisasiArrayDenganDefault(
    sumber.persekotEntries,
    dataAwal.persekotEntries,
  ).map((entry) => {
    const aktivitas = monthlyItems.find(
      (item) => String(item.id) === String(entry.monthlyItemId),
    );

    if (!aktivitas) return entry;

    return {
      ...entry,

      // Menjaga hubungan transaksi dengan aktivitas rencana.
      monthlyPlanId: entry.monthlyPlanId || aktivitas.planId,

      // Identitas proyek.
      projectId: entry.projectId || aktivitas.projectId,
      projectName: entry.projectName || aktivitas.projectName,
      projectType: entry.projectType || aktivitas.projectType,

      // Identitas bidang.
      bidangKey: entry.bidangKey || aktivitas.bidangKey,
      bidangName: entry.bidangName || aktivitas.bidangName,

      // Identitas izin Perizinan.
      permitId: entry.permitId ?? aktivitas.permitId ?? null,
      permitName: entry.permitName ?? aktivitas.permitName ?? null,

      // Identitas tahapan.
      stageId: entry.stageId ?? aktivitas.stageId,
      stageName: entry.stageName || aktivitas.stageName,

      // Nilai rencana berasal dari aktivitas RA.
      budgetAmount: entry.budgetAmount ?? aktivitas.estimatedBudget,
    };
  });

  return {
    ...sumber,

    structureVersion: 2,

    monthlyPlans,
    monthlyItems,
    persekotEntries,

    timelineBudgetBase: normalisasiArrayDenganDefault(
      sumber.timelineBudgetBase,
      dataAwal.timelineBudgetBase,
    ),

    approvalHistory: normalisasiArrayDenganDefault(
      sumber.approvalHistory,
      dataAwal.approvalHistory,
    ),

    auditLogs: normalisasiArrayDenganDefault(
      sumber.auditLogs,
      dataAwal.auditLogs,
    ),
  };
};


// Membersihkan seluruh relasi data yang dimiliki satu proyek.
// Monthly plan tidak dihapus karena satu rencana bulanan dapat
// menampung aktivitas dari beberapa proyek.
const bersihkanDataTerkaitProyek = (data, projectId) => {
  const id = String(projectId || "").trim();
  if (!id) return data;

  const anggaranLama = data.anggaranOperasional || {};

  const monthlyItemsLama = Array.isArray(anggaranLama.monthlyItems)
    ? anggaranLama.monthlyItems
    : [];

  const monthlyItemsTerhapus = monthlyItemsLama.filter(
    (item) => String(item?.projectId || "") === id,
  );

  const monthlyItemIdsTerhapus = new Set(
    monthlyItemsTerhapus
      .map((item) => String(item?.id || ""))
      .filter(Boolean),
  );

  const persekotLama = Array.isArray(anggaranLama.persekotEntries)
    ? anggaranLama.persekotEntries
    : [];

  const persekotTerhapus = persekotLama.filter(
    (entry) =>
      String(entry?.projectId || "") === id ||
      monthlyItemIdsTerhapus.has(String(entry?.monthlyItemId || "")) ||
      monthlyItemsTerhapus.some(
        (item) => String(item?.persekotId || "") === String(entry?.id || ""),
      ),
  );

  const persekotIdsTerhapus = new Set(
    persekotTerhapus
      .map((entry) => String(entry?.id || ""))
      .filter(Boolean),
  );

  const bersihkanRiwayatAnggaran = (daftar = []) =>
    (Array.isArray(daftar) ? daftar : []).filter((item) => {
      const terkaitProject =
        String(item?.projectId || "") === id ||
        (Array.isArray(item?.projectIds) &&
          item.projectIds.some((project) => String(project) === id));

      const terkaitAktivitas = monthlyItemIdsTerhapus.has(
        String(item?.monthlyItemId || ""),
      );

      const idPersekotTerkait = [
        item?.persekotId,
        item?.persekotEntryId,
        item?.entryId,
      ].some((value) => persekotIdsTerhapus.has(String(value || "")));

      return !terkaitProject && !terkaitAktivitas && !idPersekotTerkait;
    });

  const anggaranBaru = {
    ...anggaranLama,
    monthlyItems: monthlyItemsLama.filter(
      (item) => String(item?.projectId || "") !== id,
    ),
    persekotEntries: persekotLama.filter(
      (entry) =>
        String(entry?.projectId || "") !== id &&
        !monthlyItemIdsTerhapus.has(String(entry?.monthlyItemId || "")) &&
        !monthlyItemsTerhapus.some(
          (item) => String(item?.persekotId || "") === String(entry?.id || ""),
        ),
    ),
    timelineBudgetBase: bersihkanRiwayatAnggaran(
      anggaranLama.timelineBudgetBase,
    ),
    approvalHistory: bersihkanRiwayatAnggaran(
      anggaranLama.approvalHistory,
    ),
    auditLogs: bersihkanRiwayatAnggaran(anggaranLama.auditLogs),
  };

  // KPI yang terhubung ke beberapa proyek tetap dipertahankan.
  // Hanya relasi proyek yang dihapus; KPI dihapus jika tidak punya
  // proyek tersisa.
  const kpiTerhapusIds = new Set();
  const kpisBaru = (Array.isArray(data.kpis) ? data.kpis : []).reduce(
    (hasil, kpi) => {
      const projectIds = Array.isArray(kpi?.projectIds)
        ? kpi.projectIds.map((value) => String(value))
        : [];

      const projectIdsTersisa = projectIds.filter(
        (value) => value !== id,
      );

      const punyaProjectIdTunggal =
        String(kpi?.projectId || "") === id;

      if (projectIds.length > 0) {
        if (projectIdsTersisa.length === 0) {
          kpiTerhapusIds.add(String(kpi.id));
          return hasil;
        }

        hasil.push({
          ...kpi,
          projectIds: projectIdsTersisa,
          projectId: punyaProjectIdTunggal
            ? projectIdsTersisa[0]
            : kpi.projectId,
        });
        return hasil;
      }

      if (punyaProjectIdTunggal) {
        kpiTerhapusIds.add(String(kpi.id));
        return hasil;
      }

      hasil.push(kpi);
      return hasil;
    },
    [],
  );

  const kpiHistoryBaru = (
    Array.isArray(data.kpiHistory) ? data.kpiHistory : []
  ).reduce((hasil, history) => {
    if (kpiTerhapusIds.has(String(history?.kpiId || ""))) {
      return hasil;
    }

    if (String(history?.projectId || "") === id) {
      return hasil;
    }

    if (Array.isArray(history?.projectIds)) {
      const projectIdsTersisa = history.projectIds
        .map((value) => String(value))
        .filter((value) => value !== id);

      if (projectIdsTersisa.length === 0) return hasil;

      hasil.push({
        ...history,
        projectIds: projectIdsTersisa,
      });
      return hasil;
    }

    hasil.push(history);
    return hasil;
  }, []);

  return {
    ...data,
    anggaranOperasional: anggaranBaru,
    kpis: kpisBaru,
    kpiHistory: kpiHistoryBaru,
  };
};

const normalisasiStatusSertifikasi = (status) => {
  if (status === "Selesai" || status === "selesai") return "Selesai";
  if (status === "Proses" || status === "proses") return "Proses";
  return "Belum tersertifikasi";
};

const isPengadaanComplete = (projectData) => {
  const bidang = projectData?.bidang;

  return (
    Array.isArray(bidang) &&
    bidang.length > 0 &&
    bidang.every((item) => item?.Status === "Bebas")
  );
};

const isROWComplete = (projectData) => {
  const bidang = projectData?.bidang;

  return (
    Array.isArray(bidang) &&
    bidang.length > 0 &&
    bidang.every((item) => item?.Status === "Bebas")
  );
};

const isSertifikasiComplete = (pengadaanProject) => {
  const bidang = pengadaanProject?.bidang || [];

  const persilEligible = bidang.filter((item) => item?.Status === "Bebas");

  return (
    persilEligible.length > 0 &&
    persilEligible.every(
      (item) => normalisasiStatusSertifikasi(item.SertiStatus) === "Selesai",
    )
  );
};

const isPerizinanComplete = (projectData) => {
  const daftarIzin = projectData?.daftarIzin;

  return (
    Array.isArray(daftarIzin) &&
    daftarIzin.length > 0 &&
    daftarIzin.every((izin) => izinSudahSelesai(izin))
  );
};

const hitungStatusArsipProject = (data) => {
  const hasil = {};

  const seluruhProjectId = new Set([
    ...Object.keys(data.pengadaanByProject || {}),
    ...Object.keys(data.rowByProject || {}),
    ...Object.keys(data.sertifikasiByProject || {}),
    ...Object.keys(data.perizinanByProject || {}),
  ]);

  seluruhProjectId.forEach((projectId) => {
    const pengadaanProject = data.pengadaanByProject?.[projectId];

    hasil[projectId] = {
      pengadaan: isPengadaanComplete(pengadaanProject),
      row: isROWComplete(data.rowByProject?.[projectId]),
      sertifikasi: isSertifikasiComplete(pengadaanProject),
      perizinan: isPerizinanComplete(data.perizinanByProject?.[projectId]),
    };
  });

  return hasil;
};

const sinkronkanDataArsip = (data) => {
  const statusProject = hitungStatusArsipProject(data);
  const arsipLama = data.arsipByProject || {};
  const arsipBaru = {};

  const seluruhProjectId = new Set([
    ...Object.keys(statusProject),
    ...Object.keys(arsipLama),
  ]);

  seluruhProjectId.forEach((projectId) => {
    const arsipProjectLama = arsipLama[projectId] || {};
    const arsipProjectBaru = {};
    const statusBidang = statusProject[projectId] || {};

    if (arsipProjectLama.proyek) {
      arsipProjectBaru.proyek = arsipProjectLama.proyek;
    }

    DAFTAR_BIDANG.forEach((bidangKey) => {
      const selesai = statusBidang[bidangKey] === true;
      const metadataLama = arsipProjectLama[bidangKey];
      const kriteriaSekarang = KRITERIA_ARSIP[bidangKey];

      if (selesai) {
        if (
          metadataLama?.status === "arsip" &&
          metadataLama?.sumber === "otomatis" &&
          metadataLama?.kriteria === kriteriaSekarang
        ) {
          arsipProjectBaru[bidangKey] = metadataLama;
          return;
        }

        if (
          metadataLama?.status === "aktif" &&
          metadataLama?.sumber === "manual" &&
          metadataLama?.kriteria === kriteriaSekarang
        ) {
          arsipProjectBaru[bidangKey] = metadataLama;
          return;
        }

        arsipProjectBaru[bidangKey] = {
          status: "arsip",
          tanggalArsip: new Date().toISOString(),
          tanggalBukaKembali: null,
          sumber: "otomatis",
          kriteria: kriteriaSekarang,
        };

        return;
      }

      if (
        metadataLama?.sumber === "manual" &&
        metadataLama?.status === "arsip"
      ) {
        arsipProjectBaru[bidangKey] = metadataLama;
      }
    });

    if (Object.keys(arsipProjectBaru).length > 0) {
      arsipBaru[projectId] = arsipProjectBaru;
    }
  });

  return arsipBaru;
};

const buatTahapanSertifikasi = () =>
  TAHAPAN_SERTIFIKASI.map((nama, index) => ({
    id: index + 1,
    nama,
    status: index === 0 ? "in-progress" : "pending",
    tanggalMulai: null,
    tanggalSelesai: null,
    durasiHari: 0,
    anggaranRencana: 0,
    anggaranRealisasi: 0,
    eviden: [],
  }));

const buatDataSertifikasiAwal = (dataPengadaan) =>
  Object.keys(dataPengadaan).reduce((hasil, projectId) => {
    hasil[projectId] = {
      pengaturan: {
        pic: "",
        tanggalMulai: null,
      },
      activeStage: 1,
      tahapan: buatTahapanSertifikasi(),
      riwayat: [],
    };

    return hasil;
  }, {});

// Membuat struktur Pengadaan Tanah baru dengan bentuk data
// yang sama seperti data dummy, tetapi tanpa data bidang contoh.
const buatDataPengadaanBaru = () => {
  const template = cloneData(dataDumyPengadaanTanah["DUMMY-001"]);

  return {
    ...template,
    pengaturan: {
      targetHa: 0,
      pic: "",
      tanggalMulai: null,
      targetSelesai: null,
    },
    activeStage: 1,
    tahapan: (template.tahapan || []).map((tahap, index) => ({
      ...tahap,
      id: index + 1,
      status: index === 0 ? "in-progress" : "pending",
      tanggalMulai: null,
      tanggalSelesai: null,
      durasiHari: 0,
      anggaranRencana: 0,
      anggaranRealisasi: 0,
      eviden: [],
    })),
    bidang: [],
    riwayat: [],
  };
};

// Struktur ROW menggunakan format data ROW yang sudah tersedia.
const buatDataROWBaru = () => {
  const template = cloneData(dataDumyKompensasiROW["DUMMY-001"]);

  return {
    ...template,
    pengaturan: {
      targetBidang: 0,
      pic: "",
      tanggalMulai: null,
      targetSelesai: null,
    },
    activeStage: 1,
    tahapan: (template.tahapan || []).map((tahap) => ({
      ...tahap,
      status: "pending",
      tanggalMulai: null,
      tanggalSelesai: null,
      anggaranRealisasi: 0,
      eviden: [],
    })),
    bidang: [],
    riwayat: [],
  };
};

const buatDataPerizinanBaru = (projectId) => {
  const sekarang = new Date().toISOString().slice(0, 10);

  const daftarIzin = JENIS_IZIN.map((jenis) => ({
    id: `izin-${String(projectId)}-${jenis.id}`,
    jenisIzin: jenis.nama,
    status: "Aktif",
    tahapAktif: 0,
    tanggalMulai: "",
    targetTanggalSelesai: "",
    pic: "",
    anggaranRencana: 0,
    anggaranRealisasi: 0,
    tahapan: buatTahapanIzin(jenis.nama),
    riwayatUpdate: [],
    createdAt: sekarang,
    updatedAt: sekarang,
  }));

  return {
    daftarIzin,
    riwayatUpdate: [],
  };
};

// Membuat data awal dari file dummy.
const buatDataAwal = () => {
  const pengadaanByProject = cloneData(dataDumyPengadaanTanah);

  const perizinanByProject = Object.fromEntries(
    DATA_DUMMY_PERIZINAN.map((item) => [
      String(item.projectId),
      {
        daftarIzin: item.daftarIzin || [],
        riwayatUpdate: item.riwayatUpdate || [],
      },
    ]),
  );

  return {
    version: STORAGE_VERSION,
    deletedProjectIds: [],
    projects: cloneData(dataDumyProyek),
    pengadaanByProject,
    rowByProject: cloneData(dataDumyKompensasiROW),
    sertifikasiByProject: buatDataSertifikasiAwal(pengadaanByProject),
    perizinanByProject,
    anggaranOperasional: buatDataAnggaranOperasionalAwal(),
    ...buatDataKPIAwal(),
    arsipByProject: {},
  };
};

// Menggabungkan proyek awal dan proyek tersimpan.
const gabungkanProjects = (projectsAwal = [], projectsTersimpan = []) => {
  const hasil = new Map();

  projectsAwal.forEach((project) => {
    const id = String(project.ProyekId || project.id || "");

    if (id) {
      hasil.set(id, project);
    }
  });

  projectsTersimpan.forEach((project) => {
    const id = String(project.ProyekId || project.id || "");

    if (id) {
      hasil.set(id, {
        ...hasil.get(id),
        ...project,
        ProyekId: id,
      });
    }
  });

  return Array.from(hasil.values());
};

// Menggabungkan data awal dan LocalStorage tanpa menghidupkan kembali
// data milik proyek yang sudah dihapus.
const gabungkanDataByProject = (
  dataAwal = {},
  dataTersimpan = {},
  deletedProjectIds = [],
) => {
  const idTerhapus = new Set(deletedProjectIds.map(String));
  const hasil = { ...(dataAwal || {}) };

  Object.entries(dataTersimpan || {}).forEach(([projectId, projectData]) => {
    if (idTerhapus.has(String(projectId))) return;

    const dataDefault = hasil[projectId];

    hasil[projectId] =
      dataDefault &&
      dataDefault !== null &&
      typeof dataDefault === "object" &&
      projectData &&
      typeof projectData === "object"
        ? { ...dataDefault, ...projectData }
        : projectData;
  });

  idTerhapus.forEach((id) => {
    delete hasil[id];
  });

  return hasil;
};

// Membaca dan memigrasikan LocalStorage tanpa menghapus data sumber.
// Versi 1 adalah format yang saat ini digunakan GARIS. Data lama tanpa
// properti version diterima hanya jika bentuk objeknya masih dikenali.
const bacaDataTersimpan = () => {
  const dataAwal = buatDataAwal();

  if (typeof window === "undefined") {
    return { data: dataAwal, bolehSimpan: true };
  }

  try {
    const dataTersimpan = localStorage.getItem(STORAGE_KEY);

    if (!dataTersimpan) {
      return { data: dataAwal, bolehSimpan: true };
    }

    const parsedData = JSON.parse(dataTersimpan);

    if (
      !parsedData ||
      typeof parsedData !== "object" ||
      Array.isArray(parsedData)
    ) {
      console.error(
        "LocalStorage GARIS tidak berbentuk objek. Data asli dipertahankan dan penyimpanan sementara dinonaktifkan.",
      );

      return { data: dataAwal, bolehSimpan: false };
    }

    const versiTersimpan = parsedData.version ?? 1;
    const versiDidukung = versiTersimpan === 1;

    if (!versiDidukung) {
      console.warn(
        "Versi LocalStorage GARIS belum didukung. Data asli tidak ditimpa.",
      );

      return { data: dataAwal, bolehSimpan: false };
    }

    const strukturDikenali =
      Array.isArray(parsedData.projects) ||
      parsedData.pengadaanByProject ||
      parsedData.rowByProject ||
      parsedData.sertifikasiByProject ||
      parsedData.perizinanByProject;

    if (!strukturDikenali) {
      console.error(
        "Struktur LocalStorage GARIS tidak dikenali. Data asli dipertahankan dan penyimpanan sementara dinonaktifkan.",
      );

      return { data: dataAwal, bolehSimpan: false };
    }

    const deletedProjectIds = Array.from(
      new Set(
        (Array.isArray(parsedData.deletedProjectIds)
          ? parsedData.deletedProjectIds
          : []
        )
          .map((id) => String(id || "").trim())
          .filter(Boolean),
      ),
    );

    const idTerhapus = new Set(deletedProjectIds);

    const projectsGabungan = gabungkanProjects(
      dataAwal.projects,
      Array.isArray(parsedData.projects) ? parsedData.projects : [],
    ).filter((project) => {
      const id = String(project.ProyekId || project.id || "");
      return id && !idTerhapus.has(id);
    });

    const dataHasil = {
      ...dataAwal,
      ...parsedData,
      version: STORAGE_VERSION,
      deletedProjectIds,

      projects: projectsGabungan,

      pengadaanByProject: gabungkanDataByProject(
        dataAwal.pengadaanByProject,
        parsedData.pengadaanByProject || {},
        deletedProjectIds,
      ),

      rowByProject: gabungkanDataByProject(
        dataAwal.rowByProject,
        parsedData.rowByProject || {},
        deletedProjectIds,
      ),

      sertifikasiByProject: gabungkanDataByProject(
        dataAwal.sertifikasiByProject,
        parsedData.sertifikasiByProject || {},
        deletedProjectIds,
      ),

      perizinanByProject: gabungkanDataByProject(
        dataAwal.perizinanByProject,
        parsedData.perizinanByProject || {},
        deletedProjectIds,
      ),

      arsipByProject: gabungkanDataByProject(
        {},
        parsedData.arsipByProject || {},
        deletedProjectIds,
      ),

      anggaranOperasional: normalisasiAnggaranOperasional(
        parsedData.anggaranOperasional,
      ),

      ...normalisasiDataKPI(parsedData),
    };

    const dataHasilBersih = deletedProjectIds.reduce(
      (hasil, projectId) =>
        bersihkanDataTerkaitProyek(hasil, projectId),
      dataHasil,
    );

    return { data: dataHasilBersih, bolehSimpan: true };
  } catch (error) {
    console.error(
      "Gagal membaca LocalStorage GARIS. Data sumber tidak ditimpa:",
      error,
    );

    return { data: dataAwal, bolehSimpan: false };
  }
};

export function ProjectDataProvider({ children }) {
  const [hasilBacaAwal] = useState(() => bacaDataTersimpan());
  const [data, setData] = useState(hasilBacaAwal.data);

  const {
    projects = [],
    pengadaanByProject,
    rowByProject,
    sertifikasiByProject,
    perizinanByProject,
    anggaranOperasional,
    kpis = [],
    kpiHistory = [],
    arsipByProject,
  } = data;

  // Sinkronisasi arsip otomatis.
  useEffect(() => {
    setData((prev) => {
      const arsipBaru = sinkronkanDataArsip(prev);

      if (
        JSON.stringify(arsipBaru) === JSON.stringify(prev.arsipByProject || {})
      ) {
        return prev;
      }

      return {
        ...prev,
        arsipByProject: arsipBaru,
      };
    });
  }, [
    pengadaanByProject,
    rowByProject,
    sertifikasiByProject,
    perizinanByProject,
  ]);

  // Penyimpanan seluruh data ke LocalStorage.
  // Jika data lama rusak atau versinya tidak dikenal, data sumber
  // tidak akan ditimpa oleh data default.
  useEffect(() => {
    if (!hasilBacaAwal.bolehSimpan) return;

    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({
          ...data,
          version: STORAGE_VERSION,
          updatedAt: new Date().toISOString(),
        }),
      );
    } catch (error) {
      console.error("Gagal menyimpan data GARIS ke LocalStorage:", error);
    }
  }, [data, hasilBacaAwal.bolehSimpan]);

  // Mendaftarkan proyek baru dan menginisialisasi empat bidangnya.
  const registerProject = useCallback((project) => {
    const id = String(project?.ProyekId || project?.id || "").trim();

    if (!id || !project?.NamaProyek?.trim()) {
      throw new Error("ID dan nama proyek wajib tersedia.");
    }

    setData((prev) => {
      const sudahAda = prev.projects.some(
        (item) => String(item.ProyekId || item.id) === id,
      );

      if (sudahAda) {
        throw new Error("ID proyek sudah terdaftar.");
      }

      const proyekBaru = {
        ...project,
        ProyekId: id,
      };

      const pengadaanBaru = buatDataPengadaanBaru();

      const sertifikasiBaru = {
        pengaturan: {
          pic: "",
          tanggalMulai: null,
        },
        activeStage: 1,
        tahapan: buatTahapanSertifikasi(),
        riwayat: [],
      };

      return {
        ...prev,

        // Menghapus tombstone jika ID yang sama didaftarkan kembali.
        deletedProjectIds: (prev.deletedProjectIds || []).filter(
          (deletedId) => String(deletedId) !== id,
        ),

        projects: [...prev.projects, proyekBaru],

        pengadaanByProject: {
          ...prev.pengadaanByProject,
          [id]: pengadaanBaru,
        },

        rowByProject: {
          ...prev.rowByProject,
          [id]: buatDataROWBaru(),
        },

        sertifikasiByProject: {
          ...prev.sertifikasiByProject,
          [id]: sertifikasiBaru,
        },

        perizinanByProject: {
          ...prev.perizinanByProject,
          [id]: buatDataPerizinanBaru(id),
        },
      };
    });

    return id;
  }, []);

  // Memperbarui metadata proyek tanpa mengubah data bidang.
  const updateProjectMetadata = useCallback((projectId, changes) => {
    const id = String(projectId);

    setData((prev) => ({
      ...prev,
      projects: prev.projects.map((project) =>
        String(project.ProyekId || project.id) === id
          ? { ...project, ...changes, ProyekId: id }
          : project,
      ),
    }));
  }, []);

  // Menghapus proyek beserta seluruh data bidang, arsip,
  // Anggaran Operasional, serta relasi KPI milik proyek.
  // Tombstone mencegah proyek dummy muncul kembali setelah refresh.
  const deleteProject = useCallback(
    (projectId) => {
      const id = String(projectId || "").trim();

      if (!id) return false;

      const proyekAda = (projects || []).some(
        (project) => String(project.ProyekId || project.id || "") === id,
      );

      if (!proyekAda) return false;

      setData((prev) => {
        const hapusId = (obj) => {
          const hasil = { ...(obj || {}) };
          delete hasil[id];
          return hasil;
        };

        const dataBersih = bersihkanDataTerkaitProyek(prev, id);

        const deletedProjectIds = Array.from(
          new Set([...(prev.deletedProjectIds || []).map(String), id]),
        );

        return {
          ...dataBersih,
          deletedProjectIds,
          projects: (prev.projects || []).filter(
            (project) =>
              String(project.ProyekId || project.id || "") !== id,
          ),
          pengadaanByProject: hapusId(prev.pengadaanByProject),
          rowByProject: hapusId(prev.rowByProject),
          sertifikasiByProject: hapusId(prev.sertifikasiByProject),
          perizinanByProject: hapusId(prev.perizinanByProject),
          arsipByProject: hapusId(prev.arsipByProject),
        };
      });

      return true;
    },
    [projects],
  );

  // Fungsi umum untuk memperbarui data bidang berdasarkan ID proyek.
  const updateProjectData = useCallback((dataKey, projectId, updater) => {
    const id = String(projectId);

    setData((prev) => {
      const daftarProject = prev[dataKey];
      const current = daftarProject?.[id];

      if (!current) return prev;

      const nextData =
        typeof updater === "function" ? updater(current) : updater;

      if (nextData === current) return prev;

      return {
        ...prev,
        [dataKey]: {
          ...daftarProject,
          [id]: nextData,
        },
      };
    });
  }, []);

  const updatePengadaanProject = useCallback(
    (projectId, updater) =>
      updateProjectData("pengadaanByProject", projectId, updater),
    [updateProjectData],
  );

  const updateRowProject = useCallback(
    (projectId, updater) =>
      updateProjectData("rowByProject", projectId, updater),
    [updateProjectData],
  );

  const updateSertifikasiProject = useCallback(
    (projectId, updater) =>
      updateProjectData("sertifikasiByProject", projectId, updater),
    [updateProjectData],
  );

  const updatePerizinanProject = useCallback(
    (projectId, updater) =>
      updateProjectData("perizinanByProject", projectId, updater),
    [updateProjectData],
  );

  // Memperbarui seluruh data Anggaran Operasional secara terpusat.
  const updateAnggaranOperasional = useCallback((updater) => {
    setData((prev) => {
      const current =
        prev.anggaranOperasional || buatDataAnggaranOperasionalAwal();

      const nextData =
        typeof updater === "function" ? updater(current) : updater;

      if (!nextData || nextData === current) return prev;

      return {
        ...prev,
        anggaranOperasional: nextData,
      };
    });
  }, []);

  // Membuat KPI baru. Target dan realisasi tidak disimpan di sini karena
  // keduanya dihitung dari sumber data bidang melalui kpiCalculator.js.
  const createKPI = useCallback((payload) => {
    if (!payload || typeof payload !== "object") {
      throw new Error("Data KPI tidak valid.");
    }

    const nama = String(payload.nama || payload.namaKPI || "").trim();
    const bidang = String(payload.bidang || "").trim();
    const periode = String(payload.periode || "").trim();
    const tahun = Number(payload.tahun);
    const projectIds = Array.from(
      new Set(
        (Array.isArray(payload.projectIds) ? payload.projectIds : [])
          .map((id) => String(id || "").trim())
          .filter(Boolean),
      ),
    );

    if (!nama) throw new Error("Nama KPI wajib diisi.");
    if (!["perizinan", "pengadaan", "row", "sertifikasi"].includes(bidang)) {
      throw new Error("Bidang KPI tidak valid.");
    }
    if (!["semester-1", "semester-2", "tahunan"].includes(periode)) {
      throw new Error("Periode KPI tidak valid.");
    }
    if (!Number.isInteger(tahun) || tahun < 2000 || tahun > 9999) {
      throw new Error("Tahun KPI tidak valid.");
    }
    if (projectIds.length === 0) {
      throw new Error("Pilih minimal satu proyek untuk KPI.");
    }

    const sekarang = new Date().toISOString();
    const id = String(payload.id || buatIdKPI());

    const kpiBaru = {
      ...payload,
      id,
      nama,
      bidang,
      periode,
      tahun,
      projectIds,
      manualAchieve: false,
      manualAchieveAt: null,
      createdAt: payload.createdAt || sekarang,
      updatedAt: sekarang,
    };

    setData((prev) => {
      if ((prev.kpis || []).some((item) => String(item.id) === id)) {
        return prev;
      }

      return {
        ...prev,
        kpis: [...(prev.kpis || []), kpiBaru],
        kpiHistory: Array.isArray(prev.kpiHistory) ? prev.kpiHistory : [],
      };
    });

    return id;
  }, []);

  // Memperbarui konfigurasi KPI tanpa menimpa history yang sudah tercatat.
  const updateKPI = useCallback((kpiId, changes) => {
    const id = String(kpiId || "").trim();
    if (!id || !changes || typeof changes !== "object") return false;

    setData((prev) => {
      const daftar = prev.kpis || [];
      const ditemukan = daftar.some((item) => String(item.id) === id);
      if (!ditemukan) return prev;

      const sekarang = new Date().toISOString();

      return {
        ...prev,
        kpis: daftar.map((item) =>
          String(item.id) === id
            ? {
                ...item,
                ...changes,
                id: item.id,
                createdAt: item.createdAt,
                updatedAt: sekarang,
              }
            : item,
        ),
      };
    });

    return true;
  }, []);

  // Menghapus konfigurasi KPI. History sengaja dipertahankan sebagai audit trail.
  const deleteKPI = useCallback((kpiId) => {
    const id = String(kpiId || "").trim();
    if (!id) return false;

    setData((prev) => {
      const daftar = prev.kpis || [];
      if (!daftar.some((item) => String(item.id) === id)) return prev;

      return {
        ...prev,
        kpis: daftar.filter((item) => String(item.id) !== id),
      };
    });

    return true;
  }, []);

  // Mencatat kejadian KPI. eventKey dapat digunakan kalkulator untuk mencegah
  // event pencapaian yang sama tercatat berulang kali.
  const addKPIHistory = useCallback((kpiId, eventData = {}) => {
    const id = String(kpiId || "").trim();
    if (!id || !eventData || typeof eventData !== "object") return false;

    const sekarang = new Date().toISOString();
    const historyId = String(eventData.id || buatIdKPI("KPI-HISTORY"));
    const catatan = {
      ...eventData,
      id: historyId,
      kpiId: id,
      tanggal: eventData.tanggal || sekarang,
      createdAt: eventData.createdAt || sekarang,
    };

    setData((prev) => {
      const daftarKPI = prev.kpis || [];
      if (!daftarKPI.some((item) => String(item.id) === id)) return prev;

      const riwayat = Array.isArray(prev.kpiHistory) ? prev.kpiHistory : [];
      if (
        riwayat.some(
          (item) =>
            String(item.id) === historyId ||
            (catatan.eventKey &&
              String(item.kpiId) === id &&
              item.eventKey === catatan.eventKey),
        )
      ) {
        return prev;
      }

      return {
        ...prev,
        kpiHistory: [...riwayat, catatan],
      };
    });

    return historyId;
  }, []);

  // Konfirmasi manual penyelesaian KPI. Snapshot perhitungan dapat dikirim
  // dari halaman Detail KPI agar history menyimpan nilai pada saat tindakan.
  const markKPIAchieve = useCallback((kpiId, snapshot = {}) => {
    const id = String(kpiId || "").trim();
    if (!id) return false;

    const sekarang = new Date().toISOString();
    const historyId = buatIdKPI("KPI-HISTORY");

    setData((prev) => {
      const daftar = prev.kpis || [];
      const kpi = daftar.find((item) => String(item.id) === id);
      if (!kpi || kpi.manualAchieve) return prev;

      const history = {
        ...snapshot,
        id: historyId,
        kpiId: id,
        namaKPI: kpi.nama,
        bidang: kpi.bidang,
        periode: kpi.periode,
        tahun: kpi.tahun,
        event: "manual-achieve",
        status: "Achieve",
        tanggal: sekarang,
        createdAt: sekarang,
      };

      return {
        ...prev,
        kpis: daftar.map((item) =>
          String(item.id) === id
            ? {
                ...item,
                manualAchieve: true,
                manualAchieveAt: sekarang,
                updatedAt: sekarang,
              }
            : item,
        ),
        kpiHistory: [...(prev.kpiHistory || []), history],
      };
    });

    return true;
  }, []);

  // Membuka kembali KPI dan mencatat tindakan tanpa menghapus history lama.
  const reopenKPI = useCallback((kpiId, snapshot = {}) => {
    const id = String(kpiId || "").trim();
    if (!id) return false;

    const sekarang = new Date().toISOString();
    const historyId = buatIdKPI("KPI-HISTORY");

    setData((prev) => {
      const daftar = prev.kpis || [];
      const kpi = daftar.find((item) => String(item.id) === id);
      if (!kpi || !kpi.manualAchieve) return prev;

      const history = {
        ...snapshot,
        id: historyId,
        kpiId: id,
        namaKPI: kpi.nama,
        bidang: kpi.bidang,
        periode: kpi.periode,
        tahun: kpi.tahun,
        event: "manual-reopen",
        statusSebelumnya: "Achieve",
        tanggal: sekarang,
        createdAt: sekarang,
      };

      return {
        ...prev,
        kpis: daftar.map((item) =>
          String(item.id) === id
            ? {
                ...item,
                manualAchieve: false,
                manualAchieveAt: null,
                updatedAt: sekarang,
              }
            : item,
        ),
        kpiHistory: [...(prev.kpiHistory || []), history],
      };
    });

    return true;
  }, []);

  // Mengambil persil yang sudah bebas dari Pengadaan Tanah.
  const getPersilProject = useCallback(
    (projectId) => {
      const bidang = pengadaanByProject[projectId]?.bidang || [];

      return bidang
        .filter((item) => item.Status === "Bebas")
        .map((item) => ({
          ...item,
          SertiStatus: normalisasiStatusSertifikasi(item.SertiStatus),
        }));
    },
    [pengadaanByProject],
  );

  // Memperbarui status sertifikasi persil.
  const updateStatusPersil = useCallback((projectId, bidangId, nextStatus) => {
    const id = String(projectId);

    setData((prev) => {
      const projectData = prev.pengadaanByProject?.[id];

      if (!projectData) return prev;

      const bidangBaru = (projectData.bidang || []).map((item) =>
        String(item.id) === String(bidangId)
          ? { ...item, SertiStatus: nextStatus }
          : item,
      );

      return {
        ...prev,
        pengadaanByProject: {
          ...prev.pengadaanByProject,
          [id]: {
            ...projectData,
            bidang: bidangBaru,
          },
        },
      };
    });
  }, []);

  // Mengarsipkan seluruh proyek secara manual.
  const arsipkanProject = useCallback(
    (projectId) => {
      if (!projectId) return false;

      const id = String(projectId);

      const proyekTersedia = [
        pengadaanByProject,
        rowByProject,
        sertifikasiByProject,
        perizinanByProject,
      ].some((daftar) =>
        Object.prototype.hasOwnProperty.call(daftar || {}, id),
      );

      if (!proyekTersedia) return false;

      const sekarang = new Date().toISOString();

      setData((prev) => {
        const arsipLama = prev.arsipByProject?.[id] || {};
        const metadataLama = arsipLama.proyek || {};

        const riwayatLama = Array.isArray(metadataLama.riwayat)
          ? metadataLama.riwayat
          : [];

        if (
          metadataLama.status === "arsip" &&
          metadataLama.sumber === "manual"
        ) {
          return prev;
        }

        return {
          ...prev,
          arsipByProject: {
            ...prev.arsipByProject,
            [id]: {
              ...arsipLama,
              proyek: {
                ...metadataLama,
                status: "arsip",
                sumber: "manual",
                tanggalArsip: sekarang,
                tanggalBukaKembali: null,
                riwayat: [
                  ...riwayatLama,
                  {
                    aksi: "arsipkan",
                    tanggal: sekarang,
                  },
                ],
              },
            },
          },
        };
      });

      return true;
    },
    [
      pengadaanByProject,
      rowByProject,
      sertifikasiByProject,
      perizinanByProject,
    ],
  );

  // Membuka kembali proyek yang diarsipkan secara manual.
  const bukaKembaliProject = useCallback(
    (projectId) => {
      if (!projectId) return false;

      const id = String(projectId);
      const metadataLama = arsipByProject?.[id]?.proyek;

      if (!metadataLama || metadataLama.status !== "arsip") {
        return false;
      }

      const sekarang = new Date().toISOString();

      setData((prev) => {
        const arsipLama = prev.arsipByProject?.[id] || {};
        const metadataSaatIni = arsipLama.proyek;

        if (!metadataSaatIni || metadataSaatIni.status !== "arsip") {
          return prev;
        }

        const riwayatLama = Array.isArray(metadataSaatIni.riwayat)
          ? metadataSaatIni.riwayat
          : [];

        return {
          ...prev,
          arsipByProject: {
            ...prev.arsipByProject,
            [id]: {
              ...arsipLama,
              proyek: {
                ...metadataSaatIni,
                status: "aktif",
                sumber: "manual",
                tanggalBukaKembali: sekarang,
                riwayat: [
                  ...riwayatLama,
                  {
                    aksi: "buka-kembali",
                    tanggal: sekarang,
                  },
                ],
              },
            },
          },
        };
      });

      return true;
    },
    [arsipByProject],
  );

  // Membuka kembali satu bidang.
  const bukaKembaliBidang = useCallback(
    (projectId, bidangKey) => {
      if (!projectId || !DAFTAR_BIDANG.includes(bidangKey)) {
        return false;
      }

      const id = String(projectId);
      const metadataLama = arsipByProject?.[id]?.[bidangKey];

      if (!metadataLama || metadataLama.status !== "arsip") {
        return false;
      }

      const sekarang = new Date().toISOString();

      setData((prev) => {
        const arsipProject = prev.arsipByProject?.[id] || {};
        const metadataSaatIni = arsipProject[bidangKey];

        if (!metadataSaatIni || metadataSaatIni.status !== "arsip") {
          return prev;
        }

        return {
          ...prev,
          arsipByProject: {
            ...prev.arsipByProject,
            [id]: {
              ...arsipProject,
              [bidangKey]: {
                ...metadataSaatIni,
                status: "aktif",
                sumber: "manual",
                kriteria: KRITERIA_ARSIP[bidangKey],
                tanggalBukaKembali: sekarang,
              },
            },
          },
        };
      });

      return true;
    },
    [arsipByProject],
  );

  // Mendapatkan status arsip bidang.
  const getStatusArsipBidang = useCallback(
    (projectId, bidangKey) => {
      const id = String(projectId);

      return arsipByProject?.[id]?.[bidangKey]?.status === "arsip"
        ? "arsip"
        : "aktif";
    },
    [arsipByProject],
  );

  // Mendapatkan status arsip seluruh proyek.
  const getStatusArsipProject = useCallback(
    (projectId) => {
      const id = String(projectId);
      const metadataProject = arsipByProject?.[id]?.proyek;

      if (
        metadataProject?.sumber === "manual" &&
        (metadataProject.status === "arsip" ||
          metadataProject.status === "aktif")
      ) {
        return metadataProject.status;
      }

      const semuaBidangSelesai = DAFTAR_BIDANG.every(
        (bidangKey) => getStatusArsipBidang(id, bidangKey) === "arsip",
      );

      return semuaBidangSelesai ? "arsip" : "aktif";
    },
    [arsipByProject, getStatusArsipBidang],
  );

  // Mendapatkan ringkasan arsip proyek.
  const getRingkasanArsipProject = useCallback(
    (projectId) => {
      const id = String(projectId);

      const daftarStatus = {
        pengadaan: getStatusArsipBidang(id, "pengadaan"),
        row: getStatusArsipBidang(id, "row"),
        sertifikasi: getStatusArsipBidang(id, "sertifikasi"),
        perizinan: getStatusArsipBidang(id, "perizinan"),
      };

      const jumlahSelesai = Object.values(daftarStatus).filter(
        (status) => status === "arsip",
      ).length;

      const metadataProject = arsipByProject?.[id]?.proyek || null;
      const statusProject = getStatusArsipProject(id);

      const proyekDiarsipkanManual =
        metadataProject?.sumber === "manual" &&
        metadataProject?.status === "arsip";

      const semuaBidangSelesai = jumlahSelesai === DAFTAR_BIDANG.length;

      return {
        bidang: daftarStatus,
        jumlahSelesai,
        jumlahBidang: DAFTAR_BIDANG.length,
        proyekSelesai: statusProject === "arsip",
        statusProject,
        sumberPenyelesaian: proyekDiarsipkanManual
          ? "manual"
          : semuaBidangSelesai
            ? "otomatis"
            : null,
        metadataProject,
      };
    },
    [getStatusArsipBidang, getStatusArsipProject, arsipByProject],
  );

  const value = useMemo(
    () => ({
      projects,
      registerProject,
      updateProjectMetadata,
      deleteProject,

      pengadaanByProject,
      rowByProject,
      sertifikasiByProject,
      perizinanByProject,
      anggaranOperasional,
      kpis,
      kpiHistory,
      arsipByProject,

      createKPI,
      updateKPI,
      deleteKPI,
      addKPIHistory,
      markKPIAchieve,
      reopenKPI,

      updatePengadaanProject,
      updateAnggaranOperasional,
      updateRowProject,
      updateSertifikasiProject,
      updatePerizinanProject,

      getPersilProject,
      updateStatusPersil,

      arsipkanProject,
      bukaKembaliProject,
      bukaKembaliBidang,

      getStatusArsipProject,
      getStatusArsipBidang,
      getRingkasanArsipProject,
    }),
    [
      projects,
      registerProject,
      updateProjectMetadata,
      deleteProject,

      pengadaanByProject,
      rowByProject,
      sertifikasiByProject,
      perizinanByProject,
      anggaranOperasional,
      kpis,
      kpiHistory,
      arsipByProject,

      createKPI,
      updateKPI,
      deleteKPI,
      addKPIHistory,
      markKPIAchieve,
      reopenKPI,

      updatePengadaanProject,
      updateAnggaranOperasional,
      updateRowProject,
      updateSertifikasiProject,
      updatePerizinanProject,

      getPersilProject,
      updateStatusPersil,

      arsipkanProject,
      bukaKembaliProject,
      bukaKembaliBidang,

      getStatusArsipProject,
      getStatusArsipBidang,
      getRingkasanArsipProject,
    ],
  );

  return (
    <ProjectDataContext.Provider value={value}>
      {children}
    </ProjectDataContext.Provider>
  );
}

export function useProjectData() {
  const context = useContext(ProjectDataContext);

  if (!context) {
    throw new Error(
      "useProjectData harus digunakan di dalam ProjectDataProvider",
    );
  }

  return context;
}
