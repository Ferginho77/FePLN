
import { useEffect, useState } from "react";
import { Outlet, useLocation } from "react-router-dom";

import Header from "../components/layout/Header";
import Sidebar from "../components/layout/Sidebar";

import { ProjectDataProvider } from "../context/ProjectDataContext";
import { NotifikasiProvider } from "../components/notifikasi/NotifikasiProvider";

import { isVisualizationRoute } from "../routes/appRoutes";

import "../components/notifikasi/Notifikasi.css";
import "./TataLetak.css";

export default function TataLetak() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [desktopSidebarOpen, setDesktopSidebarOpen] = useState(true);

  const location = useLocation();

  // Pemeriksaan halaman Visualisasi menggunakan appRoutes.js.
  const isVisualPage = isVisualizationRoute(location.pathname);

  const effectiveSidebarOpen = isVisualPage
    ? false
    : desktopSidebarOpen;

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

  useEffect(() => {
    setMobileMenuOpen(false);
  }, [location.pathname]);

  return (
    <ProjectDataProvider>
      <NotifikasiProvider>
        <div
          className={[
            "layout-container",
            effectiveSidebarOpen
              ? "sidebar-expanded"
              : "sidebar-collapsed",
            isVisualPage ? "visual-map-layout" : "",
          ].join(" ")}
        >
          <Sidebar
            mobileMenuOpen={mobileMenuOpen}
            setMobileMenuOpen={setMobileMenuOpen}
            desktopSidebarOpen={effectiveSidebarOpen}
          />

          <div className="main-content">
            <Header
              mobileMenuOpen={mobileMenuOpen}
              setMobileMenuOpen={setMobileMenuOpen}
              desktopSidebarOpen={effectiveSidebarOpen}
              setDesktopSidebarOpen={setDesktopSidebarOpen}
            />

            <main
              className={
                isVisualPage
                  ? "content-area visual-map-content"
                  : "content-area"
              }
            >
              <Outlet />
            </main>
          </div>
        </div>
      </NotifikasiProvider>
    </ProjectDataProvider>
  );
}
