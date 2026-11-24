
import { faseKompensasiROW } from "../../../data-dumy/datadumykompensasirow";

export default function StageProgress({ tahapan = [] }) {
  let currentIndex = 0;

  const phaseGroups = faseKompensasiROW.map((fase) => {
    const startIndex = currentIndex;

    const phaseStages = tahapan.slice(
      startIndex,
      startIndex + fase.jumlahTahapan
    );

    currentIndex += fase.jumlahTahapan;

    return {
      ...fase,
      tahapan: phaseStages,
    };
  });

  const renderPhase = (fase) => {
    const selesai = fase.tahapan.filter(
      (item) => item.status === "completed"
    ).length;

    return (
      <div
        key={fase.id}
        className="min-w-0 rounded-xl border border-slate-200 bg-white p-4"
      >
        {/* Header Fase */}
        <div className="mb-4 flex items-center justify-between gap-3">
          <h3 className="text-xs font-semibold text-slate-700">
            {fase.label}
          </h3>

          <span className="shrink-0 rounded-md bg-slate-100 px-2 py-1 text-[10px] font-medium text-slate-500">
            {selesai}/{fase.jumlahTahapan} selesai
          </span>
        </div>

        {/* Stepper */}
        <div className="overflow-x-auto pb-3">
          <div className="flex min-w-max items-start">
            {fase.tahapan.map((tahap, index) => {
              const isCompleted = tahap.status === "completed";
              const isActive = tahap.status === "in-progress";

              const circleStyle = isCompleted
                ? "bg-emerald-500 text-white"
                : isActive
                  ? "bg-[#0875D1] text-white"
                  : "bg-slate-300 text-white";

              const lineStyle = isCompleted
                ? "bg-emerald-500"
                : "bg-slate-200";

              return (
                <div
                  key={tahap.id || index}
                  className="flex w-28 shrink-0 flex-col items-center"
                >
                  {/* Nomor dan Garis */}
                  <div className="flex w-full items-center">
                    {index > 0 && (
                      <div
                        className={`h-[2px] flex-1 ${lineStyle}`}
                      />
                    )}

                    <div
                      className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-[10px] font-semibold ${circleStyle}`}
                    >
                      {tahap.id || index + 1}
                    </div>

                    {index < fase.tahapan.length - 1 && (
                      <div
                        className={`h-[2px] flex-1 ${lineStyle}`}
                      />
                    )}
                  </div>

                  {/* Nama Tahapan */}
                  <p
                    className={`mt-2 w-full px-1 text-center text-[10px] leading-relaxed ${
                      isActive
                        ? "font-semibold text-[#0875D1]"
                        : isCompleted
                          ? "font-medium text-emerald-700"
                          : "text-slate-500"
                    }`}
                  >
                    {tahap.nama}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    );
  };

  return (
    <section className="space-y-4 rounded-xl border border-slate-200 bg-white p-4">
      {/* Fase 1 dan 2: Full Width */}
      <div className="space-y-4">
        {phaseGroups.slice(0, 2).map(renderPhase)}
      </div>

      {/* Fase 3 dan 4: Dua Kolom */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        {phaseGroups.slice(2, 4).map(renderPhase)}
      </div>
    </section>
  );
}
