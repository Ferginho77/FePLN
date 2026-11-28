
import { useEffect, useState } from "react";
import {
  CalendarDays,
  Users,
  FileCheck2,
  CheckCircle2,
  LoaderCircle,
  CircleDashed,
  Info,
} from "lucide-react";
import { useNotifikasi } from "../notifikasi/NotifikasiProvider";

export default function EditSertifikasi({
  pengaturan = {},
  persil = [],
  onChange,
}) {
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

  const totalPersil = persil.length;
  const selesai = persil.filter(
    (item) => item.SertiStatus === "Selesai",
  ).length;
  const proses = persil.filter(
    (item) => item.SertiStatus === "Proses",
  ).length;
  const belum = totalPersil - selesai - proses;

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
    <div className="space-y-5">
      <section className="grid grid-cols-2 gap-3 xl:grid-cols-4">
        <Summary
          icon={FileCheck2}
          label="Total Persil"
          value={totalPersil}
          color="blue"
        />
        <Summary
          icon={CircleDashed}
          label="Belum Tersertifikasi"
          value={belum}
          color="amber"
        />
        <Summary
          icon={LoaderCircle}
          label="Dalam Proses"
          value={proses}
          color="cyan"
        />
        <Summary
          icon={CheckCircle2}
          label="Sertifikat Selesai"
          value={selesai}
          color="emerald"
        />
      </section>

      <form
        onSubmit={handleSubmit}
        className="overflow-hidden rounded-xl border border-slate-200 bg-white"
      >
        <div className="border-b border-slate-100 px-5 py-4">
          <h3 className="text-sm font-semibold text-slate-800">
            Pengaturan Sertifikasi
          </h3>
          <p className="mt-1 text-xs text-slate-500">
            Atur penanggung jawab dan tanggal mulai pekerjaan Sertifikasi.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-5 p-5 md:grid-cols-2">
          <div>
            <label className="mb-2 flex items-center gap-2 text-xs font-medium text-slate-700">
              <Users size={14} className="text-slate-400" />
              PIC / Tim Penanggung Jawab
            </label>
            <input
              value={formData.pic}
              onChange={(event) =>
                setFormData((prev) => ({
                  ...prev,
                  pic: event.target.value,
                }))
              }
              placeholder="Masukkan nama PIC atau tim"
              className="w-full rounded-lg border border-slate-200 px-3 py-2.5 text-xs outline-none transition focus:border-blue-400 focus:ring-2 focus:ring-blue-50"
            />
            <p className="mt-1.5 text-[10px] text-slate-400">
              Nama individu atau tim yang bertanggung jawab.
            </p>
          </div>

          <div>
            <label className="mb-2 flex items-center gap-2 text-xs font-medium text-slate-700">
              <CalendarDays size={14} className="text-slate-400" />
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
              className="w-full rounded-lg border border-slate-200 px-3 py-2.5 text-xs outline-none transition focus:border-blue-400 focus:ring-2 focus:ring-blue-50"
            />
            <p className="mt-1.5 text-[10px] text-slate-400">
              Tanggal mulai aktual pekerjaan Sertifikasi.
            </p>
          </div>
        </div>

        <div className="border-t border-slate-100 px-5 py-4">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="text-xs font-semibold text-slate-700">
                Jumlah Persil Sertifikasi
              </p>
              <p className="mt-1 text-[10px] text-slate-400">
                Data mengikuti bidang berstatus Bebas di Pengadaan Tanah.
              </p>
            </div>

            <div className="rounded-lg border border-blue-100 bg-blue-50 px-4 py-3 sm:min-w-40">
              <p className="text-[10px] font-medium text-blue-700">
                Total Persil
              </p>
              <p className="mt-1 text-2xl font-bold text-[#0875D1]">
                {totalPersil}
              </p>
              <p className="text-[10px] text-blue-600">Persil tersedia</p>
            </div>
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

      <div className="rounded-xl border border-blue-100 bg-blue-50/70 p-4">
        <div className="flex items-start gap-3">
          <Info size={17} className="mt-0.5 shrink-0 text-blue-600" />
          <div>
            <h4 className="text-xs font-semibold text-slate-800">
              Informasi Pengaturan Sertifikasi
            </h4>
            <p className="mt-1 text-xs leading-relaxed text-slate-600">
              Persil Sertifikasi berasal dari bidang Pengadaan Tanah yang
              berstatus Bebas. Perubahan status Sertifikasi tidak mengubah
              status pembebasan tanah. Jadwal dan anggaran setiap tahapan
              dikelola melalui menu Timeline.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

function Summary({ icon: Icon, label, value, color }) {
  const styles = {
    blue: "bg-blue-50 text-blue-700",
    amber: "bg-amber-50 text-amber-700",
    cyan: "bg-cyan-50 text-cyan-700",
    emerald: "bg-emerald-50 text-emerald-700",
  };

  return (
    <article className="rounded-xl border border-slate-200 bg-white p-3 sm:p-4">
      <div className="flex items-center gap-2">
        <span className={`flex h-8 w-8 items-center justify-center rounded-lg ${styles[color]}`}>
          <Icon size={16} />
        </span>
        <p className="text-[10px] font-medium text-slate-500">{label}</p>
      </div>
      <p className="mt-3 text-xl font-bold text-slate-800">{value}</p>
    </article>
  );
}
