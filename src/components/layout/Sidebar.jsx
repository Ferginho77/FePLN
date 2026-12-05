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
} from "lucide-react";

const mainItems = [
  { path: "/dashboard", name: "Dashboard", icon: LayoutDashboard },
];

const financeItems = [
  { path: "/anggaran", name: "Anggaran", icon: Banknote },
];

const workItems = [
  { path: "/perizinan", name: "Perizinan", icon: FileText },
  { path: "/pengadaan", name: "Pengadaan Tanah", icon: Map },
  { path: "/row", name: "Kompensasi ROW", icon: Coins },
  { path: "/sertifikasi", name: "Sertifikasi", icon: Award },
];

const archiveItems = [
  { path: "/arsip", name: "Arsip", icon: Archive },
];

function NavigationGroup({ title, items, collapsed, onNavigate }) {
  return (
    <div className="sidebar-group">
      {title && (
        <div className="sidebar-group-title">
          <span>{title}</span>
        </div>
      )}

      {items.map(({ path, name, icon: Icon }) => (
        <NavLink
          key={path}
          to={path}
          title={collapsed ? name : undefined}
          aria-label={collapsed ? name : undefined}
          className={({ isActive }) =>
            `nav-link ${isActive ? "active" : ""}`
          }
          onClick={onNavigate}
        >
          <Icon className="nav-icon" aria-hidden="true" />
          <span className="nav-label">{name}</span>
        </NavLink>
      ))}
    </div>
  );
}

// =====================================================
// MENU PROYEK
// =====================================================

function ProjectNavigation({ collapsed, onNavigate }) {
  return (
    <div className="sidebar-group">
      <div className="sidebar-group-title">
        <span>Menu Proyek</span>
      </div>

      <NavLink
        to="/proyek"
        end
        title={collapsed ? "Semua Proyek" : undefined}
        aria-label={collapsed ? "Semua Proyek" : undefined}
        className={({ isActive }) =>
          `nav-link ${isActive ? "active" : ""}`
        }
        onClick={onNavigate}
      >
        <Locate className="nav-icon" aria-hidden="true" />
        <span className="nav-label">Semua Proyek</span>
      </NavLink>

      {/* VISUALISASI PROYEK - LEVEL YANG SAMA */}

      <NavLink
        to="/visual"
        title={collapsed ? "Visualisasi Proyek" : undefined}
        aria-label={collapsed ? "Visualisasi Proyek" : undefined}
        className={({ isActive }) =>
          `nav-link ${isActive ? "active" : ""}`
        }
        onClick={onNavigate}
      >
        <UtilityPole className="nav-icon" aria-hidden="true" />
        <span className="nav-label">Visualisasi Proyek</span>
      </NavLink>
    </div>
  );
}

// =====================================================
// SIDEBAR CONTENT
// =====================================================

function SidebarContent({ collapsed = false, onNavigate }) {
  return (
    <>
      <div className="sidebar-header">
        <Link
          to="/dashboard"
          className="sidebar-brand"
          aria-label="GARIS - Dashboard"
          onClick={onNavigate}
        >
          <img src="/icon.png" alt="PLN" className="logo-image" />

          <span className="sidebar-brand-text">
            <strong>GARIS</strong>
            <small>Monitoring Proyek SUTT &amp; GI</small>
          </span>
        </Link>
      </div>

      <nav className="sidebar-nav" aria-label="Navigasi utama">
        <NavigationGroup
          items={mainItems}
          collapsed={collapsed}
          onNavigate={onNavigate}
        />

        <ProjectNavigation
          collapsed={collapsed}
          onNavigate={onNavigate}
        />

        <NavigationGroup
          title="Keuangan"
          items={financeItems}
          collapsed={collapsed}
          onNavigate={onNavigate}
        />

        <NavigationGroup
          title="Bidang Pekerjaan"
          items={workItems}
          collapsed={collapsed}
          onNavigate={onNavigate}
        />

        <NavigationGroup
          title="Dokumentasi"
          items={archiveItems}
          collapsed={collapsed}
          onNavigate={onNavigate}
        />
      </nav>

      <div className="sidebar-footer">
        <span className="sidebar-footer-label">GARIS</span>
        <span className="sidebar-footer-version">Project Monitoring</span>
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
        <SidebarContent collapsed={!desktopSidebarOpen} />
      </aside>
    </>
  );
}
