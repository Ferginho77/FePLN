
import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
} from "react";

import { dataDumyPengadaanTanah } from "../data-dumy/datadumypengadaantanah";

const ProjectDataContext = createContext(null);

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
  if (
    status === "Selesai" ||
    status === "selesai"
  ) {
    return "Selesai";
  }

  if (
    status === "Proses" ||
    status === "proses"
  ) {
    return "Proses";
  }

  return "Belum tersertifikasi";
};

export function ProjectDataProvider({ children }) {
  const [pengadaanByProject, setPengadaanByProject] = useState(() =>
    cloneData(dataDumyPengadaanTanah),
  );

  const [sertifikasiByProject, setSertifikasiByProject] = useState(() =>
    buatDataSertifikasiAwal(dataDumyPengadaanTanah),
  );

  const updatePengadaanProject = useCallback((projectId, updater) => {
    setPengadaanByProject((prev) => {
      const current = prev[projectId];
      if (!current) return prev;

      return {
        ...prev,
        [projectId]:
          typeof updater === "function" ? updater(current) : updater,
      };
    });
  }, []);

  const updateSertifikasiProject = useCallback((projectId, updater) => {
    setSertifikasiByProject((prev) => {
      const current = prev[projectId];
      if (!current) return prev;

      return {
        ...prev,
        [projectId]:
          typeof updater === "function" ? updater(current) : updater,
      };
    });
  }, []);

  // Persil berasal langsung dari bidang Pengadaan Tanah yang berstatus Bebas.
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

  // Perubahan status Sertifikasi disimpan pada bidang sumber yang sama.
  // Status pembebasan tanah (Status) tidak pernah diubah oleh fungsi ini.
  const updateStatusPersil = useCallback(
    (projectId, bidangId, nextStatus) => {
      setPengadaanByProject((prev) => {
        const projectData = prev[projectId];
        if (!projectData) return prev;

        return {
          ...prev,
          [projectId]: {
            ...projectData,
            bidang: projectData.bidang.map((item) =>
              String(item.id) === String(bidangId)
                ? { ...item, SertiStatus: nextStatus }
                : item,
            ),
          },
        };
      });
    },
    [],
  );

  const value = useMemo(
    () => ({
      pengadaanByProject,
      sertifikasiByProject,
      updatePengadaanProject,
      updateSertifikasiProject,
      getPersilProject,
      updateStatusPersil,
    }),
    [
      pengadaanByProject,
      sertifikasiByProject,
      updatePengadaanProject,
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
