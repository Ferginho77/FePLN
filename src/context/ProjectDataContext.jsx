
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";

import { dataDumyPengadaanTanah } from "../data-dumy/datadumypengadaantanah";
import { dataDumyKompensasiROW } from "../data-dumy/datadumykompensasirow";

const ProjectDataContext = createContext(null);

const STORAGE_KEY = "garis-monitoring-data-v1";
const STORAGE_VERSION = 1;

// Penanda aturan arsip.
// Digunakan untuk membedakan metadata arsip lama
// yang sebelumnya dibuat berdasarkan status tahapan.
const KRITERIA_ARSIP = {
  pengadaan: "pengadaan-seluruh-bidang-bebas-v1",
  row: "row-seluruh-bidang-bebas-v1",
  sertifikasi: "sertifikasi-seluruh-persil-selesai-v1",
};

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

// ======================================================
// NORMALISASI STATUS SERTIFIKASI
// ======================================================

const normalisasiStatusSertifikasi = (status) => {
  if (status === "Selesai" || status === "selesai") {
    return "Selesai";
  }

  if (status === "Proses" || status === "proses") {
    return "Proses";
  }

  return "Belum tersertifikasi";
};

// ======================================================
// LOGIKA PEMERIKSAAN PENYELESAIAN BIDANG
// ======================================================

// PENGADAAN TANAH
// Syarat:
// 1. Data bidang tersedia.
// 2. Minimal terdapat satu bidang.
// 3. Seluruh bidang berstatus Bebas.

const isPengadaanComplete = (projectData) => {
  const bidang = projectData?.bidang;

  return (
    Array.isArray(bidang) &&
    bidang.length > 0 &&
    bidang.every((item) => item?.Status === "Bebas")
  );
};

// KOMPENSASI ROW
// Syarat:
// 1. Data bidang individual tersedia.
// 2. Minimal terdapat satu bidang.
// 3. Seluruh bidang individual berstatus Bebas.
//
// Pemeriksaan dilakukan pada array bidang,
// bukan jumlah span atau kelompok jalur.

const isROWComplete = (projectData) => {
  const bidang = projectData?.bidang;

  return (
    Array.isArray(bidang) &&
    bidang.length > 0 &&
    bidang.every((item) => item?.Status === "Bebas")
  );
};

// SERTIFIKASI
// Persil berasal dari Pengadaan Tanah yang berstatus Bebas.
//
// Syarat:
// 1. Minimal terdapat satu persil eligible.
// 2. Seluruh persil eligible berstatus Selesai.
//
// Tidak menggunakan status tahapan Sertifikasi.

const isSertifikasiComplete = (pengadaanProject) => {
  const bidang = pengadaanProject?.bidang || [];

  const persilEligible = bidang.filter(
    (item) => item?.Status === "Bebas",
  );

  return (
    persilEligible.length > 0 &&
    persilEligible.every(
      (item) =>
        normalisasiStatusSertifikasi(item.SertiStatus) === "Selesai",
    )
  );
};

// ======================================================
// MENGHITUNG STATUS ARSIP SELURUH PROYEK
// ======================================================

const hitungStatusArsipProject = (data) => {
  const hasil = {};

  // Menggabungkan seluruh ID proyek dari sumber data.
  const seluruhProjectId = new Set([
    ...Object.keys(data.pengadaanByProject || {}),
    ...Object.keys(data.rowByProject || {}),
    ...Object.keys(data.sertifikasiByProject || {}),
  ]);

  seluruhProjectId.forEach((projectId) => {
    const pengadaanProject =
      data.pengadaanByProject?.[projectId];

    const rowProject =
      data.rowByProject?.[projectId];

    hasil[projectId] = {
      pengadaan: isPengadaanComplete(pengadaanProject),

      row: isROWComplete(rowProject),

      sertifikasi: isSertifikasiComplete(pengadaanProject),
    };
  });

  return hasil;
};

// ======================================================
// SINKRONISASI METADATA ARSIP
// ======================================================

const sinkronkanDataArsip = (data) => {
  const statusProject = hitungStatusArsipProject(data);
  const arsipLama = data.arsipByProject || {};
  const arsipBaru = {};

  // Gabungkan ID dari data pekerjaan dan metadata arsip lama.
  // Ini menjaga metadata arsip proyek tetap ada meskipun data
  // kategori tertentu belum tersedia.
  const seluruhProjectId = new Set([
    ...Object.keys(statusProject),
    ...Object.keys(arsipLama),
  ]);

  seluruhProjectId.forEach((projectId) => {
    const arsipProjectLama = arsipLama[projectId] || {};
    const arsipProjectBaru = {};
    const statusBidang = statusProject[projectId] || {};

    // Metadata arsip/buka kembali tingkat proyek adalah keputusan
    // manual admin. Sinkronisasi otomatis tidak boleh mengubahnya.
    if (arsipProjectLama.proyek) {
      arsipProjectBaru.proyek = arsipProjectLama.proyek;
    }

    // Arsip otomatis tetap dihitung per kategori berdasarkan
    // kriteria bisnis yang sudah berlaku.
    Object.entries(statusBidang).forEach(([bidangKey, selesai]) => {
      if (!selesai) return;

      const kriteriaSekarang = KRITERIA_ARSIP[bidangKey];
      const metadataLama = arsipProjectLama[bidangKey];

      if (
        metadataLama?.status === "arsip" &&
        metadataLama?.sumber === "otomatis" &&
        metadataLama?.kriteria === kriteriaSekarang
      ) {
        arsipProjectBaru[bidangKey] = metadataLama;
        return;
      }

      arsipProjectBaru[bidangKey] = {
        status: "arsip",
        tanggalArsip: new Date().toISOString(),
        sumber: "otomatis",
        kriteria: kriteriaSekarang,
      };
    });

    if (Object.keys(arsipProjectBaru).length > 0) {
      arsipBaru[projectId] = arsipProjectBaru;
    }
  });

  return arsipBaru;
};

// ======================================================
// PEMBUATAN TAHAPAN SERTIFIKASI
// ======================================================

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

// ======================================================
// DATA AWAL DAN LOCALSTORAGE
// ======================================================

const buatDataAwal = () => {
  const pengadaanByProject = cloneData(
    dataDumyPengadaanTanah,
  );

  return {
    version: STORAGE_VERSION,
    pengadaanByProject,
    rowByProject: cloneData(dataDumyKompensasiROW),
    sertifikasiByProject: buatDataSertifikasiAwal(
      pengadaanByProject,
    ),
    perizinanByProject: {},
    arsipByProject: {},
  };
};

const bacaDataTersimpan = () => {
  const dataAwal = buatDataAwal();

  if (typeof window === "undefined") {
    return dataAwal;
  }

  try {
    const dataTersimpan = localStorage.getItem(
      STORAGE_KEY,
    );

    if (!dataTersimpan) {
      return dataAwal;
    }

    const parsedData = JSON.parse(dataTersimpan);

    if (
      !parsedData ||
      parsedData.version !== STORAGE_VERSION
    ) {
      console.warn(
        "Versi LocalStorage GARIS tidak sesuai. Menggunakan data awal.",
      );

      return dataAwal;
    }

    return {
      ...dataAwal,
      ...parsedData,
      version: STORAGE_VERSION,
      arsipByProject:
        parsedData.arsipByProject || {},
    };
  } catch (error) {
    console.error(
      "Gagal membaca LocalStorage GARIS:",
      error,
    );

    return dataAwal;
  }
};

// ======================================================
// PROJECT DATA PROVIDER
// ======================================================

export function ProjectDataProvider({ children }) {
  const [data, setData] = useState(bacaDataTersimpan);

  const {
    pengadaanByProject,
    rowByProject,
    sertifikasiByProject,
    perizinanByProject,
    arsipByProject,
  } = data;

  // ====================================================
  // SINKRONISASI ARSIP OTOMATIS
  // ====================================================

  useEffect(() => {
    setData((prev) => {
      const arsipBaru = sinkronkanDataArsip(prev);

      if (
        JSON.stringify(arsipBaru) ===
        JSON.stringify(prev.arsipByProject || {})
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
  ]);

  // ====================================================
  // MENYIMPAN DATA KE LOCALSTORAGE
  // ====================================================

  useEffect(() => {
    try {
      const dataUntukDisimpan = {
        ...data,
        version: STORAGE_VERSION,
        updatedAt: new Date().toISOString(),
      };

      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify(dataUntukDisimpan),
      );
    } catch (error) {
      console.error(
        "Gagal menyimpan data GARIS ke LocalStorage:",
        error,
      );
    }
  }, [data]);

  // ====================================================
  // FUNGSI UMUM UPDATE DATA PROYEK
  // ====================================================

  const updateProjectData = useCallback(
    (dataKey, projectId, updater) => {
      setData((prev) => {
        const daftarProject = prev[dataKey];

        const current = daftarProject?.[projectId];

        if (!current) return prev;

        const nextData =
          typeof updater === "function"
            ? updater(current)
            : updater;

        return {
          ...prev,
          [dataKey]: {
            ...daftarProject,
            [projectId]: nextData,
          },
        };
      });
    },
    [],
  );

  // ====================================================
  // PENGADAAN TANAH
  // ====================================================

  const updatePengadaanProject = useCallback(
    (projectId, updater) => {
      updateProjectData(
        "pengadaanByProject",
        projectId,
        updater,
      );
    },
    [updateProjectData],
  );

  // ====================================================
  // KOMPENSASI ROW
  // ====================================================

  const updateRowProject = useCallback(
    (projectId, updater) => {
      updateProjectData(
        "rowByProject",
        projectId,
        updater,
      );
    },
    [updateProjectData],
  );

  // ====================================================
  // SERTIFIKASI
  // ====================================================

  const updateSertifikasiProject = useCallback(
    (projectId, updater) => {
      updateProjectData(
        "sertifikasiByProject",
        projectId,
        updater,
      );
    },
    [updateProjectData],
  );

  // ====================================================
  // MENGAMBIL PERSIL DARI PENGADAAN TANAH
  // ====================================================

  const getPersilProject = useCallback(
    (projectId) => {
      const bidang =
        pengadaanByProject[projectId]?.bidang || [];

      return bidang
        .filter((item) => item.Status === "Bebas")
        .map((item) => ({
          ...item,
          SertiStatus: normalisasiStatusSertifikasi(
            item.SertiStatus,
          ),
        }));
    },
    [pengadaanByProject],
  );

  // ====================================================
  // MEMPERBARUI STATUS SERTIFIKASI PERSIL
  // ====================================================

  const updateStatusPersil = useCallback(
    (projectId, bidangId, nextStatus) => {
      setData((prev) => {
        const projectData =
          prev.pengadaanByProject[projectId];

        if (!projectData) return prev;

        return {
          ...prev,
          pengadaanByProject: {
            ...prev.pengadaanByProject,
            [projectId]: {
              ...projectData,
              bidang: projectData.bidang.map((item) =>
                String(item.id) === String(bidangId)
                  ? {
                      ...item,
                      SertiStatus: nextStatus,
                    }
                  : item,
              ),
            },
          },
        };
      });
    },
    [],
  );

  // ====================================================
  // ARSIP MANUAL TINGKAT PROYEK
  // ====================================================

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

        // Hindari menambahkan riwayat arsip berulang jika proyek
        // memang sudah berada dalam status arsip manual.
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
                  { aksi: "arsipkan", tanggal: sekarang },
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

        // Validasi ulang di dalam updater agar tidak menimpa
        // perubahan status yang lebih baru.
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
                tanggalBukaKembali: sekarang,
                riwayat: [
                  ...riwayatLama,
                  { aksi: "buka-kembali", tanggal: sekarang },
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

  // ====================================================
  // MENGAMBIL STATUS ARSIP SATU BIDANG
  // ====================================================

  const getStatusArsipBidang = useCallback(
    (projectId, bidangKey) => {
      // Perizinan belum dimasukkan ke sistem arsip
      // karena halaman Perizinan akan dibangun ulang.
      if (bidangKey === "perizinan") {
        return "belum-dibangun";
      }

      const arsip =
        arsipByProject?.[projectId]?.[bidangKey];

      return arsip?.status === "arsip"
        ? "arsip"
        : "aktif";
    },
    [arsipByProject],
  );

  const getStatusArsipProject = useCallback(
    (projectId) => {
      const statusManual = arsipByProject?.[projectId]?.proyek?.status;

      if (statusManual === "arsip") return "arsip";

      // Cadangan untuk kondisi ketika seluruh kategori telah
      // memenuhi kriteria otomatis (termasuk Perizinan kelak).
      const semuaKategoriSelesai = [
        "pengadaan",
        "row",
        "sertifikasi",
        "perizinan",
      ].every((bidangKey) =>
        getStatusArsipBidang(projectId, bidangKey) === "arsip",
      );

      return semuaKategoriSelesai ? "arsip" : "aktif";
    },
    [arsipByProject, getStatusArsipBidang],
  );

  // ====================================================
  // RINGKASAN STATUS ARSIP SATU PROYEK
  // ====================================================

  const getRingkasanArsipProject = useCallback(
    (projectId) => {
      const daftarStatus = {
        pengadaan: getStatusArsipBidang(projectId, "pengadaan"),
        row: getStatusArsipBidang(projectId, "row"),
        sertifikasi: getStatusArsipBidang(projectId, "sertifikasi"),
        perizinan: "belum-dibangun",
      };

      const semuaBidangSelesai = Object.values(daftarStatus).every(
        (status) => status === "arsip",
      );

      const metadataProject = arsipByProject?.[projectId]?.proyek || null;
      const proyekDiarsipkanManual = metadataProject?.status === "arsip";
      const proyekSelesai = proyekDiarsipkanManual || semuaBidangSelesai;

      return {
        bidang: daftarStatus,
        jumlahSelesai: Object.values(daftarStatus).filter(
          (status) => status === "arsip",
        ).length,
        jumlahBidang: 4,
        proyekSelesai,
        statusProject: proyekSelesai ? "arsip" : "aktif",
        sumberPenyelesaian: proyekDiarsipkanManual
          ? "manual"
          : semuaBidangSelesai
            ? "otomatis"
            : null,
        metadataProject,
      };
    },
    [getStatusArsipBidang, arsipByProject],
  );

  // ====================================================
  // VALUE CONTEXT
  // ====================================================

  const value = useMemo(
    () => ({
      pengadaanByProject,
      rowByProject,
      sertifikasiByProject,
      perizinanByProject,
      arsipByProject,

      updatePengadaanProject,
      updateRowProject,
      updateSertifikasiProject,

      getPersilProject,
      updateStatusPersil,

      // Fungsi untuk kebutuhan halaman Arsip.
      arsipkanProject,
      bukaKembaliProject,
      getStatusArsipProject,
      getStatusArsipBidang,
      getRingkasanArsipProject,
    }),
    [
      pengadaanByProject,
      rowByProject,
      sertifikasiByProject,
      perizinanByProject,
      arsipByProject,
      updatePengadaanProject,
      updateRowProject,
      updateSertifikasiProject,
      getPersilProject,
      updateStatusPersil,
      arsipkanProject,
      bukaKembaliProject,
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

// ======================================================
// CUSTOM HOOK
// ======================================================

export function useProjectData() {
  const context = useContext(ProjectDataContext);

  if (!context) {
    throw new Error(
      "useProjectData harus digunakan di dalam ProjectDataProvider",
    );
  }

  return context;
}
