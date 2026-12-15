
import {
  FolderKanban,
  ArrowLeftRight,
  Users,
  MapPin,
  Map,
  Building2,
} from "lucide-react";

import ProjectLogo from "../../../assets/logo/ProjectLogo";

export default function ProjectOverview({
  project,
  data = [],
  onChangeProject,
}) {
  if (!project) return null;

  const konsultan = String(
    project.konsultan?.pengadaan || ""
  ).trim();

  const hitungLokasiUnik = (field) => {
    const nilaiUnik = new Set(
      (Array.isArray(data) ? data : [])
        .map((item) =>
          String(item?.[field] ?? "").trim().toLocaleLowerCase("id-ID")
        )
        .filter(Boolean)
    );

    return nilaiUnik.size;
  };

  const jumlahDesa = hitungLokasiUnik("Desa");
  const jumlahKecamatan = hitungLokasiUnik("Kecamatan");
  const jumlahKabupaten = hitungLokasiUnik("Kabupaten");

  return (
    <section className="rounded-xl border border-slate-200 bg-white p-4 sm:p-5">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex min-w-0 items-start gap-3">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#E8F3FF]">
            <ProjectLogo
              jenis={project.Jenis || project.jenisKey}
              className="h-8 w-8"
              fallbackClassName="text-slate-400"
            />
          </div>

          <div className="min-w-0 flex-1">
            <p className="text-[10px] font-bold uppercase tracking-[0.12em] text-[#0875D1]">
              Proyek Terpilih
            </p>

            <h2 className="mt-1 break-words text-sm font-bold leading-snug text-slate-800 sm:text-base">
              {project.NamaProyek || "Nama proyek tidak tersedia"}
            </h2>

            <p className="mt-1 text-xs text-slate-500">
              Informasi proyek yang sedang dikelola.
            </p>

            <div className="mt-3 flex flex-wrap gap-x-6 gap-y-3 border-t border-slate-100 pt-3">
              <div className="flex min-w-0 items-start gap-2">
                <FolderKanban
                  size={14}
                  className="mt-0.5 shrink-0 text-slate-400"
                />

                <div className="min-w-0">
                  <p className="text-[10px] font-medium text-slate-400">
                    Jenis Proyek
                  </p>
                  <p className="mt-0.5 text-xs font-semibold text-slate-700">
                    {project.Jenis || "Belum tersedia"}
                  </p>
                </div>
              </div>

              <div className="flex min-w-0 items-start gap-2">
                <Users
                  size={14}
                  className="mt-0.5 shrink-0 text-slate-400"
                />

                <div className="min-w-0">
                  <p className="text-[10px] font-medium text-slate-400">
                    Konsultan Pengadaan Tanah
                  </p>
                  <p className="mt-0.5 break-words text-xs font-semibold text-slate-700">
                    {konsultan || "Belum ditentukan"}
                  </p>
                </div>
              </div>

              <div className="flex min-w-0 items-start gap-2">
                <MapPin
                  size={14}
                  className="mt-0.5 shrink-0 text-slate-400"
                />
                <div>
                  <p className="text-[10px] font-medium text-slate-400">
                    Jumlah Desa
                  </p>
                  <p className="mt-0.5 text-xs font-semibold text-slate-700 tabular-nums">
                    {jumlahDesa}
                  </p>
                </div>
              </div>

              <div className="flex min-w-0 items-start gap-2">
                <Map
                  size={14}
                  className="mt-0.5 shrink-0 text-slate-400"
                />
                <div>
                  <p className="text-[10px] font-medium text-slate-400">
                    Jumlah Kecamatan
                  </p>
                  <p className="mt-0.5 text-xs font-semibold text-slate-700 tabular-nums">
                    {jumlahKecamatan}
                  </p>
                </div>
              </div>

              <div className="flex min-w-0 items-start gap-2">
                <Building2
                  size={14}
                  className="mt-0.5 shrink-0 text-slate-400"
                />
                <div>
                  <p className="text-[10px] font-medium text-slate-400">
                    Jumlah Kabupaten
                  </p>
                  <p className="mt-0.5 text-xs font-semibold text-slate-700 tabular-nums">
                    {jumlahKabupaten}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>

        <button
          type="button"
          onClick={onChangeProject}
          className="inline-flex w-full shrink-0 items-center justify-center gap-2 rounded-lg bg-[#0875D1] px-4 py-2.5 text-xs font-semibold text-white shadow-sm transition-colors hover:bg-[#0665B8] focus:outline-none focus:ring-2 focus:ring-[#0875D1]/30 focus:ring-offset-2 sm:w-auto"
        >
          <ArrowLeftRight size={15} strokeWidth={2} />
          Ganti Proyek
        </button>
      </div>
    </section>
  );
}
