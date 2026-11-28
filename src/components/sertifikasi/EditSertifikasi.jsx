
import { useEffect, useState } from "react";
import { useNotifikasi } from "../notifikasi/NotifikasiProvider";

export default function EditSertifikasi({
  pengaturan,
  persil = [],
  onChange,
}) {
  const { tampilkanNotifikasi } = useNotifikasi();

  const [formData, setFormData] = useState({
    pic: "",
  });

  // Sinkronisasi data ketika proyek berubah.
  useEffect(() => {
    setFormData({
      pic: pengaturan?.pic ?? "",
    });
  }, [pengaturan]);

  // Target otomatis mengikuti jumlah persil yang tersedia.
  const targetPersil = persil.length;

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    onChange({
      ...pengaturan,
      pic: formData.pic.trim(),
    });

    tampilkanNotifikasi("simpan");
  };

  return (
    <div className="space-y-6">
      {/* FORM */}
      <form
        onSubmit={handleSubmit}
        className="overflow-hidden rounded-xl border border-slate-200 bg-white"
      >
        <div className="border-b border-slate-100 px-5 py-4">
          <h3 className="text-sm font-semibold text-slate-800">
            Informasi Target dan Penanggung Jawab
          </h3>

          <p className="mt-1 text-xs text-slate-500">
            Pengaturan Sertifikasi untuk proyek yang sedang dipilih.
          </p>
        </div>

        <div className="space-y-5 p-5">
          {/* TARGET PERSIL OTOMATIS */}
          <div>
            <label
              htmlFor="targetPersil"
              className="mb-2 block text-sm font-medium text-slate-700"
            >
              Target Sertifikasi
            </label>

            <div className="relative">
              <input
                id="targetPersil"
                name="targetPersil"
                type="text"
                value={targetPersil.toLocaleString("id-ID")}
                disabled
                className="w-full cursor-not-allowed rounded-lg border border-slate-200 bg-slate-50 px-3 py-2.5 pr-16 text-sm text-slate-500 outline-none"
              />

              <span className="absolute right-3 top-1/2 -translate-y-1/2 text-sm text-slate-500">
                Persil
              </span>
            </div>

            <p className="mt-2 text-xs text-slate-500">
              Target dihitung otomatis berdasarkan jumlah bidang
              Pengadaan Tanah yang berstatus Bebas.
            </p>
          </div>

          {/* PIC */}
          <div>
            <label
              htmlFor="pic"
              className="mb-2 block text-sm font-medium text-slate-700"
            >
              PIC / Tim Penanggung Jawab
            </label>

            <input
              id="pic"
              name="pic"
              type="text"
              value={formData.pic}
              onChange={handleChange}
              placeholder="Masukkan nama PIC atau tim"
              className="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm text-slate-800 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
            />

            <p className="mt-2 text-xs text-slate-500">
              Nama individu atau tim yang bertanggung jawab terhadap
              proses sertifikasi persil.
            </p>
          </div>
        </div>

        {/* FOOTER */}
        <div className="flex flex-col gap-3 border-t border-slate-100 bg-slate-50 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
          <button
            type="submit"
            className="rounded-lg bg-blue-700 px-5 py-2.5 text-sm font-medium text-white transition hover:bg-blue-800 focus:outline-none focus:ring-2 focus:ring-blue-300 focus:ring-offset-2"
          >
            Simpan Perubahan
          </button>
        </div>
      </form>

      {/* INFORMASI */}
      <div className="rounded-lg border border-blue-100 bg-blue-50/70 p-4">
        <div className="flex gap-3">
          <span className="mt-0.5 text-blue-600">ⓘ</span>

          <div>
            <h4 className="text-sm font-semibold text-slate-800">
              Informasi Pengaturan
            </h4>

            <p className="mt-1 text-xs leading-relaxed text-slate-600">
              Target Sertifikasi mengikuti jumlah persil dari
              Pengadaan Tanah yang berstatus Bebas. Perubahan status
              sertifikasi setiap persil dilakukan melalui menu Persil.
              Tanggal mulai, durasi pekerjaan, anggaran rencana, dan
              anggaran realisasi dikelola secara terpisah melalui menu
              Timeline.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
