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
import { DATA_DUMMY_PERIZINAN, izinSudahSelesai } from "../data-dumy/datadumyperizinan";

const ProjectDataContext = createContext(null);

const STORAGE_KEY = "garis-monitoring-data-v1";
const STORAGE_VERSION = 1;

// ======================================================
// KRITERIA ARSIP
// ======================================================

const KRITERIA_ARSIP = {
  pengadaan: "pengadaan-seluruh-bidang-bebas-v1",
  row: "row-seluruh-bidang-bebas-v1",
  sertifikasi: "sertifikasi-seluruh-persil-selesai-v1",
  perizinan: "perizinan-seluruh-izin-tahap-terakhir-v1",
};

const DAFTAR_BIDANG = [
  "pengadaan",
  "row",
  "sertifikasi",
  "perizinan",
];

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
// PEMERIKSAAN PENYELESAIAN BIDANG
// ======================================================

// PENGADAAN TANAH
// Syarat: minimal satu bidang dan seluruh bidang Bebas.

const isPengadaanComplete = (projectData) => {
  const bidang = projectData?.bidang;

  return (
    Array.isArray(bidang) &&
    bidang.length > 0 &&
    bidang.every((item) => item?.Status === "Bebas")
  );
};

// KOMPENSASI ROW
// Syarat: minimal satu bidang individual dan seluruhnya Bebas.

const isROWComplete = (projectData) => {
  const bidang = projectData?.bidang;

  return (
    Array.isArray(bidang) &&
    bidang.length > 0 &&
    bidang.every((item) => item?.Status === "Bebas")
  );
};

// SERTIFIKASI
// Syarat: minimal satu persil eligible dan seluruhnya Selesai.

const isSertifikasiComplete = (pengadaanProject) => {
  const bidang = pengadaanProject?.bidang || [];

  const persilEligible = bidang.filter(
    (item) => item?.Status === "Bebas"
  );

  return (
    persilEligible.length > 0 &&
    persilEligible.every(
      (item) =>
        normalisasiStatusSertifikasi(item.SertiStatus) === "Selesai"
    )
  );
};

// PERIZINAN
// Syarat: minimal satu izin dan seluruh izin mencapai tahapan terakhir.

const isPerizinanComplete = (projectData) => {
  const daftarIzin = projectData?.daftarIzin;

  return (
    Array.isArray(daftarIzin) &&
    daftarIzin.length > 0 &&
    daftarIzin.every((izin) => izinSudahSelesai(izin))
  );
};

// ======================================================
// MENGHITUNG STATUS PENYELESAIAN SELURUH BIDANG
// ======================================================

const hitungStatusArsipProject = (data) => {
  const hasil = {};

  const seluruhProjectId = new Set([
    ...Object.keys(data.pengadaanByProject || {}),
    ...Object.keys(data.rowByProject || {}),
    ...Object.keys(data.sertifikasiByProject || {}),
    ...Object.keys(data.perizinanByProject || {}),
  ]);

  seluruhProjectId.forEach((projectId) => {
    const pengadaanProject =
      data.pengadaanByProject?.[projectId];

    hasil[projectId] = {
      pengadaan: isPengadaanComplete(pengadaanProject),

      row: isROWComplete(
        data.rowByProject?.[projectId]
      ),

      sertifikasi: isSertifikasiComplete(
        pengadaanProject
      ),

      perizinan: isPerizinanComplete(
        data.perizinanByProject?.[projectId]
      ),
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

  const seluruhProjectId = new Set([
    ...Object.keys(statusProject),
    ...Object.keys(arsipLama),
  ]);

  seluruhProjectId.forEach((projectId) => {
    const arsipProjectLama = arsipLama[projectId] || {};
    const arsipProjectBaru = {};

    const statusBidang = statusProject[projectId] || {};

    // Status arsip keseluruhan proyek adalah keputusan manual.
    if (arsipProjectLama.proyek) {
      arsipProjectBaru.proyek = arsipProjectLama.proyek;
    }

    DAFTAR_BIDANG.forEach((bidangKey) => {
      const selesai = statusBidang[bidangKey] === true;
      const metadataLama = arsipProjectLama[bidangKey];
      const kriteriaSekarang = KRITERIA_ARSIP[bidangKey];

      if (selesai) {
        // Pertahankan status arsip otomatis yang masih valid.
        if (
          metadataLama?.status === "arsip" &&
          metadataLama?.sumber === "otomatis" &&
          metadataLama?.kriteria === kriteriaSekarang
        ) {
          arsipProjectBaru[bidangKey] = metadataLama;
          return;
        }

        // Pertahankan keputusan buka kembali selama kriteria
        // penyelesaian masih terpenuhi.
        if (
          metadataLama?.status === "aktif" &&
          metadataLama?.sumber === "manual" &&
          metadataLama?.kriteria === kriteriaSekarang
        ) {
          arsipProjectBaru[bidangKey] = metadataLama;
          return;
        }

        // Bidang baru memenuhi kriteria arsip.
        arsipProjectBaru[bidangKey] = {
          status: "arsip",
          tanggalArsip: new Date().toISOString(),
          tanggalBukaKembali: null,
          sumber: "otomatis",
          kriteria: kriteriaSekarang,
        };

        return;
      }

      // Jika kriteria sudah tidak terpenuhi, metadata otomatis
      // maupun override buka kembali yang lama tidak dipertahankan.
      // Bidang akan dinilai ulang ketika selesai kembali.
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
// DATA AWAL
// ======================================================

const buatDataAwal = () => {
  const pengadaanByProject = cloneData(
    dataDumyPengadaanTanah
  );

  const perizinanByProject = Object.fromEntries(
    DATA_DUMMY_PERIZINAN.map((item) => [
      String(item.projectId),
      {
        daftarIzin: item.daftarIzin || [],
        riwayatUpdate: item.riwayatUpdate || [],
      },
    ])
  );

  return {
    version: STORAGE_VERSION,
    pengadaanByProject,
    rowByProject: cloneData(dataDumyKompensasiROW),
    sertifikasiByProject: buatDataSertifikasiAwal(
      pengadaanByProject
    ),
    perizinanByProject,
    arsipByProject: {},
  };
};

// ======================================================
// MIGRASI DAN PEMBACAAN LOCALSTORAGE
// ======================================================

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
        "Versi LocalStorage GARIS tidak sesuai. Menggunakan data awal."
      );

      return dataAwal;
    }

    // Data tersimpan diprioritaskan.
    // Data awal digunakan untuk melengkapi kategori/proyek
    // yang belum tersedia pada penyimpanan versi sebelumnya.
    return {
      ...dataAwal,
      ...parsedData,

      version: STORAGE_VERSION,

      pengadaanByProject: {
        ...dataAwal.pengadaanByProject,
        ...(parsedData.pengadaanByProject || {}),
      },

      rowByProject: {
        ...dataAwal.rowByProject,
        ...(parsedData.rowByProject || {}),
      },

      sertifikasiByProject: {
        ...dataAwal.sertifikasiByProject,
        ...(parsedData.sertifikasiByProject || {}),
      },

      perizinanByProject: {
        ...dataAwal.perizinanByProject,
        ...(parsedData.perizinanByProject || {}),
      },

      arsipByProject: parsedData.arsipByProject || {},
    };
  } catch (error) {
    console.error(
      "Gagal membaca LocalStorage GARIS:",
      error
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
    perizinanByProject,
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
        JSON.stringify(dataUntukDisimpan)
      );
    } catch (error) {
      console.error(
        "Gagal menyimpan data GARIS ke LocalStorage:",
        error
      );
    }
  }, [data]);

 // ====================================================
// FUNGSI UMUM UPDATE DATA PROYEK
// ====================================================

const updateProjectData = useCallback(
  (dataKey, projectId, updater) => {
    const id = String(projectId);

    // Hubungan penyimpanan data dengan bidang pekerjaan.
    const bidangKeyByDataKey = {
      pengadaanByProject: "pengadaan",
      rowByProject: "row",
      sertifikasiByProject: "sertifikasi",
      perizinanByProject: "perizinan",
    };

    const bidangKey = bidangKeyByDataKey[dataKey];

    setData((prev) => {
      const daftarProject = prev[dataKey];
      const current = daftarProject?.[id];

      if (!current) return prev;

      // Periksa status arsip keseluruhan proyek.
      const statusArsipProject =
        prev.arsipByProject?.[id]?.proyek?.status;

      // Periksa status arsip bidang yang sedang diperbarui.
      const statusArsipBidang = bidangKey
        ? prev.arsipByProject?.[id]?.[bidangKey]?.status
        : null;

      // Proyek yang diarsipkan tidak boleh diubah.
      if (statusArsipProject === "arsip") {
        return prev;
      }

      // Bidang yang diarsipkan tidak boleh diubah.
      if (statusArsipBidang === "arsip") {
        return prev;
      }

      const nextData =
        typeof updater === "function"
          ? updater(current)
          : updater;

      // Cegah update jika tidak ada perubahan.
      if (nextData === current) {
        return prev;
      }

      return {
        ...prev,
        [dataKey]: {
          ...daftarProject,
          [id]: nextData,
        },
      };
    });
  },
  []
);
  // ====================================================
  // PENGADAAN TANAH
  // ====================================================

  const updatePengadaanProject = useCallback(
    (projectId, updater) => {
      updateProjectData(
        "pengadaanByProject",
        projectId,
        updater
      );
    },
    [updateProjectData]
  );

  // ====================================================
  // KOMPENSASI ROW
  // ====================================================

  const updateRowProject = useCallback(
    (projectId, updater) => {
      updateProjectData(
        "rowByProject",
        projectId,
        updater
      );
    },
    [updateProjectData]
  );

  // ====================================================
  // SERTIFIKASI
  // ====================================================

  const updateSertifikasiProject = useCallback(
    (projectId, updater) => {
      updateProjectData(
        "sertifikasiByProject",
        projectId,
        updater
      );
    },
    [updateProjectData]
  );

  // ====================================================
  // PERIZINAN
  // ====================================================

  const updatePerizinanProject = useCallback(
    (projectId, updater) => {
      updateProjectData(
        "perizinanByProject",
        projectId,
        updater
      );
    },
    [updateProjectData]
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
            item.SertiStatus
          ),
        }));
    },
    [pengadaanByProject]
  );

  // ====================================================
// MEMPERBARUI STATUS SERTIFIKASI PERSIL
// ====================================================

const updateStatusPersil = useCallback(
  (projectId, bidangId, nextStatus) => {
    const id = String(projectId);

    setData((prev) => {
      const projectData =
        prev.pengadaanByProject?.[id];

      if (!projectData) return prev;

      // Periksa arsip keseluruhan proyek.
      const statusArsipProject =
        prev.arsipByProject?.[id]?.proyek?.status;

      // Status persil merupakan bagian dari pekerjaan Sertifikasi.
      const statusArsipSertifikasi =
        prev.arsipByProject?.[id]?.sertifikasi?.status;

      // Jangan izinkan perubahan jika proyek diarsipkan.
      if (statusArsipProject === "arsip") {
        return prev;
      }

      // Jangan izinkan perubahan jika Sertifikasi diarsipkan.
      if (statusArsipSertifikasi === "arsip") {
        return prev;
      }

      const bidangLama = projectData.bidang || [];

      const bidangBaru = bidangLama.map((item) =>
        String(item.id) === String(bidangId)
          ? {
              ...item,
              SertiStatus: nextStatus,
            }
          : item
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
  },
  []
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
        Object.prototype.hasOwnProperty.call(
          daftar || {},
          id
        )
      );

      if (!proyekTersedia) return false;

      const sekarang = new Date().toISOString();

      setData((prev) => {
        const arsipLama = prev.arsipByProject?.[id] || {};
        const metadataLama = arsipLama.proyek || {};

        const riwayatLama = Array.isArray(
          metadataLama.riwayat
        )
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
    ]
  );

  // ====================================================
  // BUKA KEMBALI PROYEK
  // ====================================================

  const bukaKembaliProject = useCallback(
    (projectId) => {
      if (!projectId) return false;

      const id = String(projectId);
      const metadataLama =
        arsipByProject?.[id]?.proyek;

      if (
        !metadataLama ||
        metadataLama.status !== "arsip"
      ) {
        return false;
      }

      const sekarang = new Date().toISOString();

      setData((prev) => {
        const arsipLama = prev.arsipByProject?.[id] || {};
        const metadataSaatIni = arsipLama.proyek;

        if (
          !metadataSaatIni ||
          metadataSaatIni.status !== "arsip"
        ) {
          return prev;
        }

        const riwayatLama = Array.isArray(
          metadataSaatIni.riwayat
        )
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
    [arsipByProject]
  );

  // ====================================================
  // BUKA KEMBALI ARSIP SATU BIDANG
  // ====================================================

  const bukaKembaliBidang = useCallback(
    (projectId, bidangKey) => {
      if (
        !projectId ||
        !DAFTAR_BIDANG.includes(bidangKey)
      ) {
        return false;
      }

      const id = String(projectId);
      const metadataLama =
        arsipByProject?.[id]?.[bidangKey];

      if (
        !metadataLama ||
        metadataLama.status !== "arsip"
      ) {
        return false;
      }

      const sekarang = new Date().toISOString();

      setData((prev) => {
        const arsipProject =
          prev.arsipByProject?.[id] || {};

        const metadataSaatIni =
          arsipProject[bidangKey];

        if (
          !metadataSaatIni ||
          metadataSaatIni.status !== "arsip"
        ) {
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
    [arsipByProject]
  );

  // ====================================================
  // MENGAMBIL STATUS ARSIP SATU BIDANG
  // ====================================================

  const getStatusArsipBidang = useCallback(
    (projectId, bidangKey) => {
      const id = String(projectId);

      const arsip =
        arsipByProject?.[id]?.[bidangKey];

      return arsip?.status === "arsip"
        ? "arsip"
        : "aktif";
    },
    [arsipByProject]
  );

  // ====================================================
  // MENGAMBIL STATUS ARSIP SELURUH PROYEK
  // ====================================================

  const getStatusArsipProject = useCallback(
    (projectId) => {
      const id = String(projectId);

      const metadataProject =
        arsipByProject?.[id]?.proyek;

      // Keputusan manual admin selalu diprioritaskan.
      if (
        metadataProject?.sumber === "manual" &&
        (metadataProject.status === "arsip" ||
          metadataProject.status === "aktif")
      ) {
        return metadataProject.status;
      }

      const semuaBidangSelesai = DAFTAR_BIDANG.every(
        (bidangKey) =>
          getStatusArsipBidang(id, bidangKey) === "arsip"
      );

      return semuaBidangSelesai ? "arsip" : "aktif";
    },
    [arsipByProject, getStatusArsipBidang]
  );

  // ====================================================
  // RINGKASAN STATUS ARSIP SATU PROYEK
  // ====================================================

  const getRingkasanArsipProject = useCallback(
    (projectId) => {
      const id = String(projectId);

      const daftarStatus = {
        pengadaan: getStatusArsipBidang(id, "pengadaan"),
        row: getStatusArsipBidang(id, "row"),
        sertifikasi: getStatusArsipBidang(id, "sertifikasi"),
        perizinan: getStatusArsipBidang(id, "perizinan"),
      };

      const jumlahSelesai = Object.values(
        daftarStatus
      ).filter((status) => status === "arsip").length;

      const metadataProject =
        arsipByProject?.[id]?.proyek || null;

      const statusProject = getStatusArsipProject(id);

      const proyekDiarsipkanManual =
        metadataProject?.sumber === "manual" &&
        metadataProject?.status === "arsip";

      const semuaBidangSelesai =
        jumlahSelesai === DAFTAR_BIDANG.length;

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
    [
      getStatusArsipBidang,
      getStatusArsipProject,
      arsipByProject,
    ]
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
      pengadaanByProject,
      rowByProject,
      sertifikasiByProject,
      perizinanByProject,
      arsipByProject,

      updatePengadaanProject,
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
    ]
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
      "useProjectData harus digunakan di dalam ProjectDataProvider"
    );
  }

  return context;
}
