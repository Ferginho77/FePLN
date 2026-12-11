
import Dashboard from "../pages/Dashboard";
import Proyek from "../pages/Proyek";
import Anggaran from "../pages/Anggaran";
import KPI from "../pages/KPI";
import Perizinan from "../pages/Perizinan";
import PengadaanTanah from "../pages/PengadaanTanah";
import KompensasiRow from "../pages/KompensasiRow";
import Sertifikasi from "../pages/Sertifikasi";
import Arsip from "../pages/Arsip";
import Visualisasi from "../pages/VisualisasiMaps";

/**
 * =====================================================
 * CENTRAL ROUTE PATHS
 * =====================================================
 */

export const ROUTE_PATHS = Object.freeze({
  ROOT: "/",
  DASHBOARD: "/dashboard",
  PROJECTS: "/proyek",
  BUDGET: "/anggaran",
  KPI: "/kpi",

  PERIZINAN: "/perizinan",
  PENGADAAN: "/pengadaan",
  ROW: "/row",
  SERTIFIKASI: "/sertifikasi",

  ARCHIVE: "/arsip",
  VISUALIZATION: "/visual",
});

/**
 * =====================================================
 * CENTRAL APPLICATION ROUTES
 * =====================================================
 */

export const APP_ROUTES = Object.freeze([
  {
    key: "dashboard",
    path: ROUTE_PATHS.DASHBOARD,
    title: "Dashboard",
    component: Dashboard,
    navigation: {
      visible: true,
      group: "main",
      label: "Dashboard",
    },
  },
  {
    key: "projects",
    path: ROUTE_PATHS.PROJECTS,
    title: "Semua Proyek",
    component: Proyek,
    navigation: {
      visible: true,
      group: "projects",
      label: "Semua Proyek",
    },
  },
  {
    key: "visualization",
    path: ROUTE_PATHS.VISUALIZATION,
    title: "Visualisasi Proyek",
    component: Visualisasi,
    navigation: {
      visible: true,
      group: "projects",
      label: "Visualisasi Proyek",
    },
    layout: {
      fullWidth: true,
    },
  },
  {
    key: "budget",
    path: ROUTE_PATHS.BUDGET,
    title: "Anggaran",
    component: Anggaran,
    navigation: {
      visible: true,
      group: "finance",
      label: "Anggaran",
    },
  },
  {
    key: "kpi",
    path: ROUTE_PATHS.KPI,
    title: "Key Performance Indicator",
    component: KPI,
    navigation: {
      visible: true,
      group: "performance",
      label: "KPI",
    },
  },
  {
    key: "perizinan",
    path: ROUTE_PATHS.PERIZINAN,
    title: "Perizinan",
    component: Perizinan,
    navigation: {
      visible: true,
      group: "work",
      label: "Perizinan",
    },
  },
  {
    key: "pengadaan",
    path: ROUTE_PATHS.PENGADAAN,
    title: "Pengadaan Tanah",
    component: PengadaanTanah,
    navigation: {
      visible: true,
      group: "work",
      label: "Pengadaan Tanah",
    },
  },
  {
    key: "row",
    path: ROUTE_PATHS.ROW,
    title: "Kompensasi ROW",
    component: KompensasiRow,
    navigation: {
      visible: true,
      group: "work",
      label: "Kompensasi ROW",
    },
  },
  {
    key: "sertifikasi",
    path: ROUTE_PATHS.SERTIFIKASI,
    title: "Sertifikasi",
    component: Sertifikasi,
    navigation: {
      visible: true,
      group: "work",
      label: "Sertifikasi",
    },
  },
  {
    key: "archive",
    path: ROUTE_PATHS.ARCHIVE,
    title: "Arsip",
    component: Arsip,
    navigation: {
      visible: true,
      group: "documentation",
      label: "Arsip",
    },
  },
]);

/**
 * =====================================================
 * ROUTE HELPERS
 * =====================================================
 */

export const normalizePath = (pathname = "/") => {
  const cleanPath = String(pathname)
    .split("?")[0]
    .split("#")[0];

  if (!cleanPath || cleanPath === "/") {
    return "/";
  }

  return cleanPath.replace(/\/+$/, "");
};

/**
 * Mengambil konfigurasi route berdasarkan pathname.
 */
export const getRouteByPath = (pathname) => {
  const normalizedPath = normalizePath(pathname);

  return (
    APP_ROUTES.find(
      (route) => normalizePath(route.path) === normalizedPath,
    ) || null
  );
};

/**
 * Mengambil judul halaman berdasarkan pathname.
 */
export const getRouteTitle = (pathname) => {
  const route = getRouteByPath(pathname);

  return route?.title || "Halaman Tidak Ditemukan";
};

/**
 * Mengambil konfigurasi layout berdasarkan pathname.
 */
export const getRouteLayout = (pathname) => {
  const route = getRouteByPath(pathname);

  return {
    fullWidth: route?.layout?.fullWidth === true,
    hideSidebar: route?.layout?.hideSidebar === true,
  };
};

/**
 * Memeriksa apakah halaman yang sedang dibuka
 * merupakan halaman Visualisasi Proyek.
 */
export const isVisualizationRoute = (pathname) => {
  return normalizePath(pathname) === ROUTE_PATHS.VISUALIZATION;
};

/**
 * Mengambil daftar route yang ditampilkan di Sidebar
 * berdasarkan kelompok menu.
 */
export const getNavigationRoutes = (group) => {
  return APP_ROUTES.filter(
    (route) =>
      route.navigation?.visible === true &&
      route.navigation?.group === group,
  );
};
