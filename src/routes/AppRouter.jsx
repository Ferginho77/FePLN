
import { Routes, Route, Navigate } from "react-router-dom";

import TataLetak from "../layouts/TataLetak";
import NotFound from "./NotFound";

import Login from "../pages/auth/Login";
import Register from "../pages/auth/Register";

import { APP_ROUTES, ROUTE_PATHS } from "./appRoutes";

import "../App.css";

export default function AppRouter() {
  return (
    <Routes>
      {/* Auth berdiri sendiri tanpa TataLetak utama */}
      <Route
        path="/login"
        element={<Login />}
      />

      <Route
        path="/register"
        element={<Register />}
      />

      {/* Layout utama GARIS tetap seperti sebelumnya */}
      <Route path="/" element={<TataLetak />}>
        <Route
          index
          element={
            <Navigate
              to={ROUTE_PATHS.DASHBOARD}
              replace
            />
          }
        />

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

        <Route
          path="*"
          element={<NotFound />}
        />
      </Route>
    </Routes>
  );
}
