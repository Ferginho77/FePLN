
import { Routes, Route, Navigate } from "react-router-dom";

import TataLetak from "../layouts/TataLetak";
import NotFound from "./NotFound";

import { APP_ROUTES, ROUTE_PATHS } from "./appRoutes";

import "../App.css";

/**
 * =====================================================
 * CENTRAL APPLICATION ROUTER
 * =====================================================
 */

export default function AppRouter() {
  return (
    <Routes>
      <Route path="/" element={<TataLetak />}>
        {/* Halaman utama diarahkan ke Dashboard */}
        <Route
          index
          element={
            <Navigate
              to={ROUTE_PATHS.DASHBOARD}
              replace
            />
          }
        />

        {/* Seluruh halaman diambil dari appRoutes.js */}
        {APP_ROUTES.map((route) => {
          const PageComponent = route.component;
          const relativePath = route.path.replace(/^\/+/, "");

          return (
            <Route
              key={route.key}
              path={relativePath}
              element={<PageComponent />}
            />
          );
        })}

        {/* Fallback untuk URL yang tidak terdaftar */}
        <Route
          path="*"
          element={<NotFound />}
        />
      </Route>
    </Routes>
  );
}
