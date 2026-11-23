
const getKategoriProyek = (jenis = "") => {
  const value = jenis.toLowerCase();

  if (value.includes("saluran udara") || value.includes("sutt")) {
    return "SUTT";
  }

  if (value.includes("gardu induk") || value === "gi") {
    return "GI";
  }

  if (value.includes("pembangkit")) {
    return "Pembangkit";
  }

  return jenis || "Proyek";
};

export default function ProjectOverview({
  project,
  onChangeProject,
}) {
  if (!project) return null;

  const kategori = getKategoriProyek(project.Jenis);

  return (
    <section className="rounded-xl border border-slate-200 bg-white p-4 sm:p-5">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex min-w-0 items-start gap-3">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-blue-50 text-sm font-bold text-[#0875D1]">
            ROW
          </div>

          <div className="min-w-0">
            <div className="mb-1 flex flex-wrap items-center gap-2">
              <span className="rounded-md bg-blue-50 px-2 py-1 text-[10px] font-semibold text-[#0875D1]">
                {kategori}
              </span>

              <span className="text-[10px] text-slate-400">
                {project.ProyekId}
              </span>
            </div>

            <h2 className="break-words text-base font-semibold text-slate-800 sm:text-lg">
              {project.NamaProyek}
            </h2>

            <p className="mt-1 text-xs text-slate-500">
              Monitoring pekerjaan Kompensasi ROW
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={onChangeProject}
          className="inline-flex w-full shrink-0 items-center justify-center gap-2 rounded-lg border border-slate-200 px-3 py-2 text-xs font-medium text-slate-600 transition hover:border-blue-200 hover:bg-blue-50 hover:text-[#0875D1] sm:w-auto"
        >
          <span>←</span>
          Ganti Proyek
        </button>
      </div>
    </section>
  );
}
