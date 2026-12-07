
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

  // Tutup drawer mobile saat pengguna berpindah halaman.
  useEffect(() => {
    setMobileMenuOpen(false);
  }, [location.pathname]);

  // Saat masuk Visualisasi, ciutkan Sidebar,
  // tetapi jangan menghilangkannya.
  useEffect(() => {
    if (isFullWidthPage) {
      setDesktopSidebarOpen(false);
    }
  }, [location.pathname, isFullWidthPage]);

  // Tutup drawer mobile dengan tombol Escape.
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
