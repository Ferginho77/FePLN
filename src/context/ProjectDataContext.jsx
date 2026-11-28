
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

// Data awal apabila LocalStorage belum tersedia.
const buatDataAwal = () => {
  const pengadaanByProject = cloneData(dataDumyPengadaanTanah);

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

// Membaca penyimpanan ketika aplikasi pertama kali dijalankan.
const bacaDataTersimpan = () => {
  const dataAwal = buatDataAwal();

  if (typeof window === "undefined") {
    return dataAwal;
  }

  try {
    const dataTersimpan = localStorage.getItem(STORAGE_KEY);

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
    };
  } catch (error) {
    console.error(
      "Gagal membaca LocalStorage GARIS:",
      error,
    );

    return dataAwal;
  }
};

export function ProjectDataProvider({ children }) {
  const [data, setData] = useState(bacaDataTersimpan);

  const {
    pengadaanByProject,
    rowByProject,
    sertifikasiByProject,
    perizinanByProject,
    arsipByProject,
  } = data;

  // Menyimpan seluruh data ketika terjadi perubahan.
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
