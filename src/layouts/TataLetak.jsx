
import { useEffect, useState } from "react";
import { Outlet, useLocation } from "react-router-dom";

import Header from "../components/layout/Header";
import Sidebar from "../components/layout/Sidebar";

import { ProjectDataProvider } from "../context/ProjectDataContext";
import { NotifikasiProvider } from "../components/notifikasi/NotifikasiProvider";

import { getRouteLayout } from "../routes/appRoutes";

import "../components/notifikasi/Notifikasi.css";
import "./TataLetak.css";

export default function TataLetak() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [desktopSidebarOpen, setDesktopSidebarOpen] = useState(true);

  const location = useLocation();

  const routeLayout = getRouteLayout(location.pathname);
  const isFullWidthPage = routeLayout.fullWidth;

  // =====================================================
  // TUTUP DRAWER MOBILE SAAT BERPINDAH HALAMAN
  // =====================================================

  useEffect(() => {
    setMobileMenuOpen(false);
  }, [location.pathname]);

  // =====================================================
  // SIDEBAR OTOMATIS BERDASARKAN HALAMAN
  // =====================================================

  useEffect(() => {
    // Visualisasi: sidebar ciut agar area peta lebih luas.
    // Halaman lain: sidebar terbuka kembali.
    setDesktopSidebarOpen(!isFullWidthPage);
  }, [location.pathname, isFullWidthPage]);

  // =====================================================
  // TUTUP DRAWER MOBILE DENGAN TOMBOL ESCAPE
  // =====================================================

  useEffect(() => {
    const handleEscape = (event) => {
      if (event.key === "Escape") {
        setMobileMenuOpen(false);
      }
    };

    window.addEventListener("keydown", handleEscape);

    return () => {
      window.removeEventListener("keydown", handleEscape);
    };
  }, []);

  // =====================================================
  // RENDER
  // =====================================================

  return (
    <ProjectDataProvider>
      <NotifikasiProvider>
        <div
          className={[
            "layout-container",
            desktopSidebarOpen
              ? "sidebar-expanded"
              : "sidebar-collapsed",
            isFullWidthPage ? "visual-map-layout" : "",
          ]
            .filter(Boolean)
            .join(" ")}
        >
          <Sidebar
            mobileMenuOpen={mobileMenuOpen}
            setMobileMenuOpen={setMobileMenuOpen}
            desktopSidebarOpen={desktopSidebarOpen}
          />

          <div className="main-content">
            <Header
              mobileMenuOpen={mobileMenuOpen}
              setMobileMenuOpen={setMobileMenuOpen}
              desktopSidebarOpen={desktopSidebarOpen}
              setDesktopSidebarOpen={setDesktopSidebarOpen}
            />

            <main
              className={[
                "content-area",
                isFullWidthPage ? "visual-map-content" : "",
              ]
                .filter(Boolean)
                .join(" ")}
            >
              <Outlet />
            </main>
          </div>
        </div>
      </NotifikasiProvider>
    </ProjectDataProvider>
  );
}
