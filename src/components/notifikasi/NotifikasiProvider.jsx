
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from "react";

import { AlertTriangle, CheckCircle2, X } from "lucide-react";

const NotifikasiContext = createContext(null);

const PESAN_NOTIFIKASI = {
  simpan: {
    judul: "Perubahan berhasil disimpan",
    deskripsi: "Data telah berhasil diperbarui.",
  },
  tambah: {
    judul: "Data berhasil ditambahkan",
    deskripsi: "Data baru telah berhasil ditambahkan.",
  },
  hapus: {
    judul: "Data berhasil dihapus",
    deskripsi: "Data telah berhasil dihapus.",
  },
  duplikat: {
    judul: "Data bidang sudah ada",
    deskripsi: "Nomor bidang tersebut sudah terdaftar pada proyek ini.",
  },
};

export function NotifikasiProvider({ children }) {
  const [notifikasi, setNotifikasi] = useState(null);
  const nomorNotifikasi = useRef(0);

  const tampilkanNotifikasi = useCallback((jenis, detail = null) => {
    const pesan = PESAN_NOTIFIKASI[jenis];

    if (!pesan) {
      console.warn("Jenis notifikasi tidak dikenal:", jenis);
      return;
    }

    nomorNotifikasi.current += 1;

    setNotifikasi({
      id: nomorNotifikasi.current,
      jenis,
      judul: pesan.judul,
      deskripsi: detail || pesan.deskripsi,
    });
  }, []);

  const tutupNotifikasi = useCallback(() => {
    setNotifikasi(null);
  }, []);

  useEffect(() => {
    if (!notifikasi) return;

    const timer = setTimeout(() => {
      setNotifikasi(null);
    }, 3000);

    return () => clearTimeout(timer);
  }, [notifikasi]);

  const isWarning = notifikasi?.jenis === "duplikat";

  const IkonNotifikasi = isWarning ? AlertTriangle : CheckCircle2;

  const warnaNotifikasi = isWarning
    ? {
        border: "border-amber-200",
        background: "bg-amber-50",
        icon: "bg-amber-100 text-amber-600",
        title: "text-amber-800",
      }
    : {
        border: "border-emerald-100",
        background: "bg-white",
        icon: "bg-emerald-50 text-emerald-600",
        title: "text-slate-800",
      };

  return (
    <NotifikasiContext.Provider value={{ tampilkanNotifikasi }}>
      {children}

      {notifikasi && (
        <div
          key={notifikasi.id}
          className="fixed right-4 top-4 z-[2147483600] w-[calc(100%-2rem)] max-w-sm animate-notifikasi"
          role={isWarning ? "alert" : "status"}
          aria-live={isWarning ? "assertive" : "polite"}
        >
          <div
            className={`flex items-start gap-3 rounded-xl border ${warnaNotifikasi.border} ${warnaNotifikasi.background} p-3.5 shadow-lg shadow-slate-900/10`}
          >
            <div
              className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full ${warnaNotifikasi.icon}`}
            >
              <IkonNotifikasi size={21} />
            </div>

            <div className="min-w-0 flex-1 pt-0.5">
              <p className={`text-xs font-bold ${warnaNotifikasi.title}`}>
                {notifikasi.judul}
              </p>

              <p className="mt-1 text-[11px] leading-relaxed text-slate-500">
                {notifikasi.deskripsi}
              </p>
            </div>

            <button
              type="button"
              onClick={tutupNotifikasi}
              aria-label="Tutup notifikasi"
              className="rounded-md p-1 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
            >
              <X size={16} />
            </button>
          </div>
        </div>
      )}
    </NotifikasiContext.Provider>
  );
}

export function useNotifikasi() {
  const context = useContext(NotifikasiContext);

  if (!context) {
    throw new Error(
      "useNotifikasi harus digunakan di dalam NotifikasiProvider"
    );
  }

  return context;
}
