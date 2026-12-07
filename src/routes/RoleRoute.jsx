
import { Navigate, Outlet, useLocation } from "react-router-dom";

import { hasAnyRole } from "../config/accessControl";

/**
 * =====================================================
 * ROLE ROUTE
 * =====================================================
 **/

// =====================================================
// ROLE ROUTE COMPONENT
// =====================================================

export default function RoleRoute({
  user = null,
  allowedRoles = [],
  redirectTo = "/dashboard",
  children,
}) {
  const location = useLocation();

  // Tanpa konfigurasi role, akses ditolak.
  if (!Array.isArray(allowedRoles) || allowedRoles.length === 0) {
    return (
      <Navigate
        to={redirectTo}
        replace
        state={{
          from: location,
          reason: "ROLE_NOT_CONFIGURED",
        }}
      />
    );
  }

  // Periksa role pengguna.
  const isAllowed = hasAnyRole(user, allowedRoles);

  // Pengguna tidak memiliki role yang sesuai.
  if (!isAllowed) {
    return (
      <Navigate
        to={redirectTo}
        replace
        state={{
          from: location,
          reason: "ACCESS_DENIED",
        }}
      />
    );
  }

  // Role sesuai, halaman dapat ditampilkan.
  return children ?? <Outlet />;
}
