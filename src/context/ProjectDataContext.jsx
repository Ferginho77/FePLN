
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
// LOGIKA PEMERIKSAAN PENYELESAIAN BIDANG
// ======================================================

// Bidang dianggap selesai hanya jika seluruh tahapan
// tersedia dan setiap tahapan berstatus completed.
export const isBidangComplete = (projectData) => {
  const tahapan = projectData?.tahapan;

  return (
    Array.isArray(tahapan) &&
    tahapan.length > 0 &&
    tahapan.every(
      (stage) => stage?.status === "completed",
    )
  );
};

// Memeriksa seluruh bidang yang proses datanya sudah tersedia.
// Perizinan sengaja tidak dimasukkan karena akan dibangun ulang.
const hitungStatusArsipProject = (data) => {
  const hasil = {};

  const sumberBidang = [
    {
      key: "pengadaan",
      dataKey: "pengadaanByProject",
    },
    {
      key: "row",
      dataKey: "rowByProject",
    },
    {
      key: "sertifikasi",
      dataKey: "sertifikasiByProject",
    },
  ];

  sumberBidang.forEach(({ key, dataKey }) => {
    const daftarProject = data[dataKey] || {};

    Object.entries(daftarProject).forEach(
      ([projectId, projectData]) => {
        if (!hasil[projectId]) {
          hasil[projectId] = {};
        }

        hasil[projectId][key] =
          isBidangComplete(projectData);
      },
    );
  });

  return hasil;
};

// Membuat metadata arsip berdasarkan status tahapan.
// Metadata lama dipertahankan agar tanggal arsip
// tidak berubah setiap kali aplikasi diperbarui.
const sinkronkanDataArsip = (data) => {
  const statusProject = hitungStatusArsipProject(data);
  const arsipLama = data.arsipByProject || {};
  const arsipBaru = {};

  Object.entries(statusProject).forEach(
    ([projectId, statusBidang]) => {
      const arsipProjectLama =
        arsipLama[projectId] || {};

      const arsipProjectBaru = {
        ...arsipProjectLama,
      };

      Object.entries(statusBidang).forEach(
        ([bidangKey, selesai]) => {
          if (selesai) {
            // Jika sudah pernah diarsipkan,
            // pertahankan metadata sebelumnya.
            if (!arsipProjectLama[bidangKey]) {
              arsipProjectBaru[bidangKey] = {
                status: "arsip",
                tanggalArsip: new Date().toISOString(),
                sumber: "otomatis",
              };
            }
          } else {
            // Bidang yang belum memenuhi syarat
            // tidak boleh memiliki status arsip.
            delete arsipProjectBaru[bidangKey];
          }
        },
      );

      if (Object.keys(arsipProjectBaru).length > 0) {
        arsipBaru[projectId] = arsipProjectBaru;
      }
    },
  );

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

  // Sinkronisasi arsip otomatis setiap kali data bidang berubah.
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

  // Menyimpan seluruh data ke LocalStorage.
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

  // Fungsi umum untuk memperbarui data satu proyek.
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

  // Pengadaan Tanah.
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

  // Kompensasi ROW.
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

  // Sertifikasi.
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

  // Mengambil persil dari bidang Pengadaan Tanah yang berstatus Bebas.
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

  // Memperbarui status Sertifikasi pada bidang sumber.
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

  // Mengambil status arsip satu bidang.
  const getStatusArsipBidang = useCallback(
    (projectId, bidangKey) => {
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

  // Ringkasan status arsip seluruh bidang dalam satu proyek.
  const getRingkasanArsipProject = useCallback(
    (projectId) => {
      const daftarStatus = {
        pengadaan: getStatusArsipBidang(
          projectId,
          "pengadaan",
        ),
        row: getStatusArsipBidang(projectId, "row"),
        sertifikasi: getStatusArsipBidang(
          projectId,
          "sertifikasi",
        ),
        perizinan: "belum-dibangun",
      };

      const semuaBidangSelesai =
        Object.values(daftarStatus).every(
          (status) => status === "arsip",
        );

      return {
        bidang: daftarStatus,
        jumlahSelesai: Object.values(
          daftarStatus,
        ).filter((status) => status === "arsip")
          .length,
        jumlahBidang: 4,
        proyekSelesai: semuaBidangSelesai,
      };
    },
    [getStatusArsipBidang],
  );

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

      // Fungsi baru untuk kebutuhan Arsip.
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
