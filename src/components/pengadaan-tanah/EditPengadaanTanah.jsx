
import { useEffect, useState } from "react";

export default function EditPengadaanTanah({
  pengaturan,
  onChange,
}) {
  const [formData, setFormData] = useState({
    targetHa: "",
    pic: "",
  });

  const [berhasil, setBerhasil] = useState(false);

  // Sinkronisasi data ketika proyek berubah
  useEffect(() => {
    setFormData({
      targetHa: pengaturan?.targetHa ?? "",
      pic: pengaturan?.pic ?? "",
    });

    setBerhasil(false);
  }, [pengaturan]);

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));

    setBerhasil(false);
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    const target = Number(formData.targetHa);

    if (
      formData.targetHa === "" ||
      !Number.isFinite(target) ||
      target < 0
    ) {
      return;
    }

    onChange({
      ...pengaturan,
      targetHa: target,
      pic: formData.pic.trim(),
    });

    setBerhasil(true);
  };

  return (
    <div className="space-y-6">
    
     {/* Form */}
      <form
        onSubmit={handleSubmit}
        className="overflow-hidden rounded-xl border border-slate-200 bg-white"
      >
        <div className="border-b border-slate-100 px-5 py-4">
          <h3 className="text-sm font-semibold text-slate-800">
            Informasi Target dan Penanggung Jawab
          </h3>

          <p className="mt-1 text-xs text-slate-500">
            Perubahan akan diterapkan pada proyek yang sedang
            dipilih.
          </p>
        </div>

        <div className="space-y-5 p-5">
          {/* Target */}
          <div>
            <label
              htmlFor="targetHa"
              className="mb-2 block text-sm font-medium text-slate-700"
            >
              Target Pengadaan Tanah
              <span className="ml-1 text-red-500">*</span>
            </label>

            <div className="relative">
              <input
                id="targetHa"
                name="targetHa"
                type="number"
                min="0"
                step="0.01"
                required
                value={formData.targetHa}
                onChange={handleChange}
                placeholder="Contoh: 25"
                className="w-full rounded-lg border border-slate-300 px-3 py-2.5 pr-14 text-sm text-slate-800 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
              />

              <span className="absolute right-3 top-1/2 -translate-y-1/2 text-sm text-slate-500">
                Ha
              </span>
            </div>

            <p className="mt-2 text-xs text-slate-500">
              Target luas tanah yang harus dibebaskan dalam
              proyek ini.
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
              Nama individu atau tim yang bertanggung jawab
              terhadap pengadaan tanah.
            </p>
          </div>
        </div>

        {/* Footer */}
        <div className="flex flex-col gap-3 border-t border-slate-100 bg-slate-50 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            {berhasil && (
              <p className="flex items-center gap-2 text-sm font-medium text-green-600">
                <span>✓</span>
                Pengaturan berhasil diperbarui.
              </p>
            )}
          </div>

          <button
            type="submit"
            className="rounded-lg bg-blue-700 px-5 py-2.5 text-sm font-medium text-white transition hover:bg-blue-800 focus:outline-none focus:ring-2 focus:ring-blue-300 focus:ring-offset-2"
          >
            Simpan Perubahan
          </button>
        </div>
      </form>

      {/* Informasi */}
      <div className="rounded-lg border border-blue-100 bg-blue-50/70 p-4">
        <div className="flex gap-3">
          <span className="mt-0.5 text-blue-600">ⓘ</span>

          <div>
            <h4 className="text-sm font-semibold text-slate-800">
              Informasi Pengaturan
            </h4>

            <p className="mt-1 text-xs leading-relaxed text-slate-600">
              Tanggal mulai, durasi pekerjaan, anggaran rencana,
              dan anggaran realisasi dikelola secara terpisah
              melalui menu Timeline. Capaian luas tanah dihitung
              otomatis berdasarkan bidang dengan status Bebas.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
