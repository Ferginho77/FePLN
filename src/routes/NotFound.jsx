
import { Link } from "react-router-dom";
import { ROUTE_PATHS } from "./appRoutes";

export default function NotFound() {
  return (
    <section className="min-h-[70vh] flex items-center justify-center px-4">
      <div className="w-full max-w-md text-center">
        <div className="mb-5">
          <h1 className="text-8xl font-bold tracking-tight text-blue-700">
            404
          </h1>
        </div>

        <h2 className="text-xl font-semibold text-slate-800 mb-2">
          Halaman Tidak Ditemukan
        </h2>

        <p className="text-sm text-slate-500 leading-relaxed mb-6">
          Halaman yang Anda cari tidak tersedia atau alamat yang
          dimasukkan tidak sesuai.
        </p>

        <Link
          to={ROUTE_PATHS.DASHBOARD}
          className="inline-flex items-center justify-center
          px-5 py-2.5 rounded-lg bg-blue-700 text-white
          text-sm font-medium hover:bg-blue-800
          transition-colors"
        >
          Kembali ke Dashboard
        </Link>
      </div>
    </section>
  );
}
