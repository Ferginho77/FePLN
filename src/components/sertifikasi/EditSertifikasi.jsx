
import { useEffect, useState } from "react";
import { useNotifikasi } from "../notifikasi/NotifikasiProvider";

export default function EditSertifikasi({ pengaturan = {}, onChange }) {
  const { tampilkanNotifikasi } = useNotifikasi();

  const [formData, setFormData] = useState({
    pic: pengaturan.pic || "",
    tanggalMulai: pengaturan.tanggalMulai || "",
  });

  useEffect(() => {
    setFormData({
      pic: pengaturan.pic || "",
      tanggalMulai: pengaturan.tanggalMulai || "",
    });
  }, [pengaturan]);

  const handleSubmit = (event) => {
    event.preventDefault();

    onChange?.({
      ...pengaturan,
      pic: formData.pic.trim(),
      tanggalMulai: formData.tanggalMulai || null,
    });

    tampilkanNotifikasi("simpan");
  };

  return (
    <div className="space-y-4">
      <form
        onSubmit={handleSubmit}
        className="overflow-hidden rounded-xl border border-slate-200 bg-white"
      >
        <div className="border-b border-slate-100 px-5 py-4">
          <h3 className="text-sm font-semibold text-slate-800">
            Pengaturan Sertifikasi
          </h3>
          <p className="mt-1 text-xs text-slate-500">
            Informasi penanggung jawab dan tanggal mulai pekerjaan sertifikasi.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-5 p-5 sm:grid-cols-2">
          <div>
            <label className="mb-2 block text-xs font-medium text-slate-700">
              PIC / Tim Penanggung Jawab
            </label>
            <input
              value={formData.pic}
              onChange={(event) =>
                setFormData((prev) => ({ ...prev, pic: event.target.value }))
              }
              placeholder="Masukkan nama PIC atau tim"
              className="w-full rounded-lg border border-slate-200 px-3 py-2.5 text-xs outline-none focus:border-blue-400"
            />
          </div>

          <div>
            <label className="mb-2 block text-xs font-medium text-slate-700">
              Tanggal Mulai Sertifikasi
            </label>
            <input
              type="date"
              value={formData.tanggalMulai}
              onChange={(event) =>
                setFormData((prev) => ({
                  ...prev,
                  tanggalMulai: event.target.value,
                }))
              }
              className="w-full rounded-lg border border-slate-200 px-3 py-2.5 text-xs outline-none focus:border-blue-400"
            />
          </div>
        </div>

        <div className="flex justify-end border-t border-slate-100 bg-slate-50 px-5 py-4">
          <button
            type="submit"
            className="rounded-lg bg-[#0875D1] px-5 py-2.5 text-xs font-semibold text-white transition hover:bg-[#0665B8]"
          >
            Simpan Perubahan
          </button>
        </div>
      </form>

      <div className="rounded-lg border border-blue-100 bg-blue-50/70 p-4">
        <p className="text-xs leading-relaxed text-slate-600">
          Daftar persil Sertifikasi mengikuti bidang Pengadaan Tanah yang
          berstatus Bebas. Pengaturan ini tidak mengubah data pembebasan tanah.
          Jadwal dan anggaran setiap tahapan dikelola melalui menu Timeline.
        </p>
      </div>
    </div>
  );
}
