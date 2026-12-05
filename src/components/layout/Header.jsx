
import { useEffect, useRef, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";

import {
  Menu,
  X,
  ChevronDown,
  UserRound,
  LogOut,
} from "lucide-react";

import { getRouteTitle } from "../../routes/appRoutes";

export default function Header({
  mobileMenuOpen,
  setMobileMenuOpen,
  desktopSidebarOpen,
  setDesktopSidebarOpen,
}) {
  const [accountMenuOpen, setAccountMenuOpen] = useState(false);

  const accountMenuRef = useRef(null);

  const location = useLocation();
  const navigate = useNavigate();

  // Judul halaman diambil dari konfigurasi route terpusat.
  const pageTitle = getRouteTitle(location.pathname);

  // =====================================================
  // MENUTUP DROPDOWN KETIKA KLIK DI LUAR AREA
  // =====================================================

  useEffect(() => {
    if (!accountMenuOpen) return;

    const handlePointerDown = (event) => {
      if (
        accountMenuRef.current &&
        !accountMenuRef.current.contains(event.target)
      ) {
        setAccountMenuOpen(false);
      }
    };

    const handleEscape = (event) => {
      if (event.key === "Escape") {
        setAccountMenuOpen(false);
      }
    };

    document.addEventListener(
      "pointerdown",
      handlePointerDown
    );

    document.addEventListener(
      "keydown",
      handleEscape
    );

    return () => {
      document.removeEventListener(
        "pointerdown",
        handlePointerDown
      );

      document.removeEventListener(
        "keydown",
        handleEscape
      );
    };
  }, [accountMenuOpen]);

  // =====================================================
  // MENUTUP DROPDOWN SAAT BERPINDAH HALAMAN
  // =====================================================

  useEffect(() => {
    setAccountMenuOpen(false);
  }, [location.pathname]);

  // =====================================================
  // LOGOUT
  // =====================================================

  const handleLogout = () => {
    localStorage.removeItem("token");

    setAccountMenuOpen(false);

    // Perilaku lama dipertahankan sementara.
    // Alur autentikasi akan disesuaikan saat AuthContext
    // dan halaman Login sudah dibangun.
    navigate("/login", { replace: true });
  };

  // =====================================================
  // RENDER HEADER
  // =====================================================

  return (
    <header className="app-header">
      <div className="header-left">
        {/* TOGGLE SIDEBAR DESKTOP */}

        <button
          type="button"
          className="icon-btn desktop-menu-toggle"
          aria-label={
            desktopSidebarOpen
              ? "Ciutkan navigasi"
              : "Buka navigasi"
          }
          aria-expanded={desktopSidebarOpen}
          aria-controls="desktop-navigation"
          onClick={() =>
            setDesktopSidebarOpen((open) => !open)
          }
        >
          <Menu aria-hidden="true" />
        </button>

        {/* TOGGLE SIDEBAR MOBILE */}

        <button
          type="button"
          className="icon-btn mobile-menu-toggle"
          aria-label={
            mobileMenuOpen
              ? "Tutup navigasi"
              : "Buka navigasi"
          }
          aria-expanded={mobileMenuOpen}
          aria-controls="mobile-navigation"
          onClick={() =>
            setMobileMenuOpen((open) => !open)
          }
        >
          {mobileMenuOpen ? (
            <X aria-hidden="true" />
          ) : (
            <Menu aria-hidden="true" />
          )}
        </button>

        {/* JUDUL HALAMAN */}

        <div className="page-heading">
          <h1 className="page-title">
            {pageTitle}
          </h1>

          <p className="page-subtitle">
            Monitoring Proyek SUTT &amp; GI
          </p>
        </div>
      </div>

      {/* MENU AKUN */}

      <div className="header-right">
        <div
          className="account-menu-wrapper"
          ref={accountMenuRef}
        >
          <button
            type="button"
            className="account-trigger"
            aria-label="Menu Akun Pengguna"
            aria-expanded={accountMenuOpen}
            aria-haspopup="menu"
            onClick={() =>
              setAccountMenuOpen((open) => !open)
            }
          >
            <UserRound
              className="account-trigger-icon"
              aria-hidden="true"
            />

            <span className="account-name">
              Akun Pengguna
            </span>

            <ChevronDown
              className={`account-chevron ${
                accountMenuOpen ? "is-open" : ""
              }`}
              aria-hidden="true"
            />
          </button>

          {accountMenuOpen && (
            <div
              className="account-dropdown"
              role="menu"
            >
              <div className="account-dropdown-heading">
                <span className="account-avatar">
                  <UserRound aria-hidden="true" />
                </span>

                <span className="account-dropdown-name">
                  Akun Pengguna
                </span>
              </div>

              <button
                type="button"
                className="account-logout"
                role="menuitem"
                onClick={handleLogout}
              >
                <LogOut aria-hidden="true" />
                <span>Logout</span>
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
