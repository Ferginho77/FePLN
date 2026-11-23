
import { faseKompensasiROW } from "../../../data-dumy/datadumykompensasirow";

export default function StageProgress({ tahapan = [] }) {
  const jumlahSelesai = tahapan.filter(
    (item) => item.status === "completed",
  ).length;

  const jumlahProses = tahapan.filter(
    (item) => item.status === "in-progress",
  ).length;

  let offset = 0;

  return (
    <section className="overflow-hidden rounded-xl border border-slate-200 bg-white p-4 sm:p-5">
      <div className="mb-5 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-sm font-semibold text-slate-800">
            Progres Tahapan Kompensasi ROW
          </h2>

          <p className="mt-1 text-xs text-slate-500">
            Pemantauan 21 tahapan pekerjaan berdasarkan empat fase.
          </p>
        </div>

        <div className="flex flex-wrap gap-3 text-[10px] text-slate-500">
          <span className="flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-full bg-emerald-500" />
            Selesai
          </span>

          <span className="flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-full bg-blue-500" />
            Berjalan
          </span>

          <span className="flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-full bg-slate-300" />
            Belum
          </span>
        </div>
      </div>

      <div className="mb-5 flex flex-wrap gap-x-5 gap-y-2 border-b border-slate-100 pb-4">
        <p className="text-xs text-slate-500">
          Total tahapan{" "}
          <strong className="text-slate-800">
            {tahapan.length}
          </strong>
        </p>

        <p className="text-xs text-slate-500">
          Selesai{" "}
          <strong className="text-emerald-600">
            {jumlahSelesai}
          </strong>
        </p>

        <p className="text-xs text-slate-500">
          Berjalan{" "}
          <strong className="text-blue-600">
            {jumlahProses}
          </strong>
        </p>
      </div>

      <div className="space-y-6">
        {faseKompensasiROW.map((fase) => {
          const faseTahapan = tahapan.slice(
            offset,
            offset + fase.jumlahTahapan,
          );

          offset += fase.jumlahTahapan;

          const selesai = faseTahapan.filter(
            (item) => item.status === "completed",
          ).length;

          return (
            <div key={fase.id} className="min-w-0">
              <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                <h3 className="text-xs font-semibold leading-relaxed text-slate-700">
                  {fase.label}
                </h3>

                <span className="shrink-0 rounded-md bg-slate-100 px-2 py-1 text-[10px] font-medium text-slate-500">
                  {selesai}/{fase.jumlahTahapan} selesai
                </span>
              </div>

              <div className="overflow-x-auto pb-3">
                <div className="flex min-w-max items-start">
                  {faseTahapan.map((item, index) => {
                    const completed = item.status === "completed";
                    const inProgress = item.status === "in-progress";

                    const color = completed
                      ? "bg-emerald-500"
                      : inProgress
                        ? "bg-blue-500"
                        : "bg-slate-300";

                    const textColor = completed
                      ? "text-emerald-700"
                      : inProgress
                        ? "text-blue-700"
                        : "text-slate-500";

                    return (
                      <div
                        key={item.id}
                        className="flex w-[112px] shrink-0 flex-col items-center"
                      >
                        <div className="flex h-6 w-full items-center">
                          {index > 0 && (
                            <div
                              className={`h-0.5 flex-1 ${
                                completed ? "bg-emerald-500" : "bg-slate-200"
                              }`}
                            />
                          )}

                          {index === 0 && (
                            <div className="flex-1" />
                          )}

                          <div
                            className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-[10px] font-bold text-white ${color}`}
                          >
                            {completed ? "✓" : item.id}
                          </div>

                          {index < faseTahapan.length - 1 && (
                            <div
                              className={`h-0.5 flex-1 ${
                                completed ? "bg-emerald-500" : "bg-slate-200"
                              }`}
                            />
                          )}

                          {index === faseTahapan.length - 1 && (
                            <div className="flex-1" />
                          )}
                        </div>

                        <p
                          className={`mt-2 w-full px-1 text-center text-[10px] font-medium leading-relaxed ${textColor}`}
                          title={item.nama}
                        >
                          {item.nama}
                        </p>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
