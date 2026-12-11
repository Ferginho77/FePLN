
import { NavLink, Link } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";

import {
  Award,
  Coins,
  FileText,
  LayoutDashboard,
  Map,
  Banknote,
  Locate,
  Archive,
  UtilityPole,
  ChartNoAxesCombined,
} from "lucide-react";

import {
  ROUTE_PATHS,
  getNavigationRoutes,
} from "../../routes/appRoutes";

// =====================================================
// KONFIGURASI IKON MENU
// =====================================================

const navigationIcons = {
  dashboard: LayoutDashboard,
  projects: Locate,
  visualization: UtilityPole,
  budget: Banknote,
  kpi: ChartNoAxesCombined,
  perizinan: FileText,
  pengadaan: Map,
  row: Coins,
  sertifikasi: Award,
  archive: Archive,
};

// =====================================================
// KELOMPOK NAVIGASI
// =====================================================

const navigationGroups = [
  {
    key: "main",
    title: null,
  },
  {
    key: "projects",
    title: "Menu Proyek",
  },
  {
    key: "finance",
    title: "Keuangan",
  },
  {
    key: "performance",
    title: "Kinerja",
  },
  {
    key: "work",
    title: "Bidang Pekerjaan",
  },
  {
    key: "documentation",
    title: "Dokumentasi",
  },
];

// =====================================================
// KOMPONEN KELOMPOK MENU
// =====================================================

function NavigationGroup({
  group,
  collapsed,
  onNavigate,
}) {
  const items = getNavigationRoutes(group.key);

  if (!items.length) return null;

  return (
    <div className="sidebar-group">
      {group.title && (
        <div className="sidebar-group-title">
          <span>{group.title}</span>
        </div>
      )}

      {items.map((route) => {
        const Icon = navigationIcons[route.key];

        if (!Icon) return null;

        return (
          <NavLink
            key={route.key}
            to={route.path}
            end={route.key === "projects"}
            title={
              collapsed
                ? route.navigation.label
                : undefined
            }
            aria-label={
              collapsed
                ? route.navigation.label
                : undefined
            }
            className={({ isActive }) =>
              `nav-link ${isActive ? "active" : ""}`
            }
            onClick={onNavigate}
          >
            <Icon
              className="nav-icon"
              aria-hidden="true"
            />

            <span className="nav-label">
              {route.navigation.label}
            </span>
          </NavLink>
        );
      })}
    </div>
  );
}

// =====================================================
// SIDEBAR CONTENT
// =====================================================

function SidebarContent({
  collapsed = false,
  onNavigate,
}) {
  return (
    <>
      <div className="sidebar-header">
        <Link
          to={ROUTE_PATHS.DASHBOARD}
          className="sidebar-brand"
          aria-label="GARIS - Dashboard"
          onClick={onNavigate}
        >
          <img
            src="/icon.png"
            alt="PLN"
            className="logo-image"
          />

          <span className="sidebar-brand-text">
            <strong>GARIS</strong>
            <small>
              Monitoring Proyek SUTT &amp; GI
            </small>
          </span>
        </Link>
      </div>

      <nav
        className="sidebar-nav"
        aria-label="Navigasi utama"
      >
        {navigationGroups.map((group) => (
          <NavigationGroup
            key={group.key}
            group={group}
            collapsed={collapsed}
            onNavigate={onNavigate}
          />
        ))}
      </nav>

      <div className="sidebar-footer">
        <span className="sidebar-footer-label">
          GARIS
        </span>

        <span className="sidebar-footer-version">
          Project Monitoring
        </span>
      </div>
    </>
  );
}

// =====================================================
// SIDEBAR UTAMA
// =====================================================

export default function Sidebar({
  mobileMenuOpen,
  setMobileMenuOpen,
  desktopSidebarOpen,
}) {
  return (
    <>
      <AnimatePresence>
        {mobileMenuOpen && (
          <>
            <motion.button
              type="button"
              className="sidebar-overlay"
              aria-label="Tutup navigasi"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setMobileMenuOpen(false)}
            />

            <motion.aside
              id="mobile-navigation"
              className="sidebar mobile"
              initial={{ x: "-100%" }}
              animate={{ x: 0 }}
              exit={{ x: "-100%" }}
              transition={{
                type: "spring",
                bounce: 0,
                duration: 0.3,
              }}
            >
              <SidebarContent
                onNavigate={() => setMobileMenuOpen(false)}
              />
            </motion.aside>
          </>
        )}
      </AnimatePresence>

      <aside
        id="desktop-navigation"
        className={`sidebar desktop ${
          desktopSidebarOpen ? "" : "collapsed"
        }`}
        aria-label="Navigasi desktop"
      >
        <SidebarContent
          collapsed={!desktopSidebarOpen}
        />
      </aside>
    </>
  );
}
