
import { Navigate, Outlet, useLocation } from "react-router-dom";

/**
 * =====================================================
 * PROTECTED ROUTE
 * =====================================================
 **/

// =====================================================
// LOADING VIEW
// =====================================================

function AuthenticationLoading() {
  return (
    <div
      className="auth-loading"
      role="status"
      aria-live="polite"
    >
      <span className="auth-loading__spinner" />
      <p>Memeriksa autentikasi...</p>
    </div>
  );
}

// =====================================================
// PROTECTED ROUTE COMPONENT
// =====================================================

export default function ProtectedRoute({
  isAuthenticated = null,
  isLoading = false,
  redirectTo = "/login",
  children,
}) {
  const location = useLocation();

  // Menunggu proses pemeriksaan autentikasi.
  if (isLoading) {
    return <AuthenticationLoading />;
  }

  // Autentikasi belum diintegrasikan.
  // Pertahankan akses aplikasi yang sedang berjalan.
  if (isAuthenticated === null || isAuthenticated === undefined) {
    return children ?? <Outlet />;
  }

  // Pengguna belum login.
  if (isAuthenticated !== true) {
    return (
      <Navigate
        to={redirectTo}
        replace
        state={{
          from: location,
        }}
      />
    );
  }

  // Pengguna sudah login.
  return children ?? <Outlet />;
}
