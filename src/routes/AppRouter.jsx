
import {
  Routes,
  Route,
  Navigate,
} from "react-router-dom";

import TataLetak from "../layouts/TataLetak";
import NotFound from "./NotFound";

import {
  APP_ROUTES,
  ROUTE_PATHS,
} from "./appRoutes";

import "../App.css";

/**
 * =====================================================
 * CENTRAL APPLICATION ROUTER
 * =====================================================
 **/

export default function AppRouter() {
  return (
    <Routes>
      <Route path="/" element={<TataLetak />}>
        {/* Redirect halaman utama */}
        <Route
          index
          element={
            <Navigate
              to={ROUTE_PATHS.DASHBOARD}
              replace
            />
          }
        />

        {/* Seluruh halaman aplikasi */}
        {APP_ROUTES.map((route) => {
          const PageComponent = route.component;

          return (
            <Route
              key={route.key}
              path={route.path.replace(/^\//, "")}
              element={<PageComponent />}
            />
          );
        })}

        {/* Halaman tidak ditemukan */}
        <Route
          path="*"
          element={<NotFound />}
        />
      </Route>
    </Routes>
  );
}
