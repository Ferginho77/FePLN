const STATUS_CONFIG = {
  completed: {
    label: "Selesai",
    color: "bg-emerald-500",
    textColor: "text-emerald-700",
  },
  "in-progress": {
    label: "Sedang berjalan",
    color: "bg-[#0088B8]",
    textColor: "text-[#006A91]",
  },
  pending: {
    label: "Belum dimulai",
    color: "bg-slate-200",
    textColor: "text-slate-400",
  },
};

export default function StageProgress({ tahapan = [] }) {
  const totalTahapan = tahapan.length;

  const selesai = tahapan.filter((item) => item.status === "completed").length;

  const berjalan = tahapan.find((item) => item.status === "in-progress");

  const persentase = totalTahapan > 0 ? (selesai / totalTahapan) * 100 : 0;

  return (
    <section className="rounded-xl border border-slate-200 bg-white p-4 sm:p-5">
      {/* Header */}
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h3 className="text-sm font-semibold text-slate-800">
            Progres Tahapan Pengadaan Tanah
          </h3>

          <p className="mt-1 text-xs text-slate-500">
            Urutan penyelesaian sepuluh tahapan pekerjaan
          </p>
        </div>

        <div className="text-right">
          <p className="text-lg font-bold tabular-nums text-slate-800">
            {selesai}/{totalTahapan}
          </p>

          <p className="text-[11px] text-slate-500">Tahapan selesai</p>
        </div>
      </div>

      {/* Overall Progress */}
      <div className="mt-4">
        <div className="mb-2 flex items-center justify-between text-xs">
          <span className="font-medium text-slate-600">
            Penyelesaian tahapan
          </span>

          <span className="font-semibold tabular-nums text-slate-700">
            {persentase.toLocaleString("id-ID", {
              maximumFractionDigits: 1,
            })}
            %
          </span>
        </div>

        <div className="flex h-1.5 gap-1 overflow-hidden">
          {tahapan.map((item) => (
            <div
              key={item.id}
              className={`flex-1 rounded-full ${
                STATUS_CONFIG[item.status]?.color || "bg-slate-200"
              }`}
            />
          ))}
        </div>
      </div>

      {/* Current Stage Information */}
      {berjalan && (
        <div className="mt-4 flex flex-wrap items-center gap-2 text-xs">
          <span className="h-2 w-2 rounded-full bg-[#0088B8]" />

          <span className="text-slate-500">Tahapan sedang berjalan:</span>

          <span className="font-semibold text-[#006A91]">{berjalan.nama}</span>
        </div>
      )}

      {/* Horizontal Stepper */}
      <div className="mt-6 overflow-x-auto pb-2">
        <div className="flex min-w-[1000px]">
          {tahapan.map((item, index) => {
            const status = STATUS_CONFIG[item.status] || STATUS_CONFIG.pending;

            return (
              <div key={item.id ?? index} className="min-w-0 flex-1">
                {/* Line */}
                <div className="relative flex h-3 items-center">
                  <div
                    className={`h-[3px] w-full ${
                      item.status === "completed"
                        ? "bg-emerald-500"
                        : item.status === "in-progress"
                          ? "bg-[#0088B8]"
                          : "bg-slate-200"
                    }`}
                  />

                  {/* Stage Marker */}
                  <div
                    className={`absolute left-1/2 top-1/2 z-10 h-2.5 w-2.5 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-white ${
                      item.status === "completed"
                        ? "bg-emerald-500"
                        : item.status === "in-progress"
                          ? "bg-[#0088B8] ring-2 ring-[#BCE8F5]"
                          : "bg-slate-300"
                    }`}
                  />
                </div>

                {/* Stage Information */}
                <div className="px-2 pt-3 text-center">
                  <p className="text-[10px] font-semibold tracking-wide text-slate-400">
                    TAHAP {String(item.id ?? index + 1).padStart(2, "0")}
                  </p>

                  <p
                    className={`mt-1 min-h-9 text-[11px] leading-relaxed ${
                      item.status === "pending"
                        ? "text-slate-400"
                        : "font-semibold text-slate-700"
                    }`}
                  >
                    {item.nama}
                  </p>

                  <p className={`mt-1 text-[10px] ${status.textColor}`}>
                    {status.label}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Legend */}
      <div className="mt-4 flex flex-wrap gap-x-5 gap-y-2 border-t border-slate-100 pt-3">
        <Legend color="bg-[#0088B8]" label="Selesai" />
        <Legend
          color="bg-[#0088B8] ring-2 ring-[#BCE8F5]"
          label="Sedang berjalan"
        />
        <Legend color="bg-slate-300" label="Belum dimulai" />
      </div>
    </section>
  );
}

function Legend({ color, label }) {
  return (
    <div className="flex items-center gap-2">
      <span className={`h-2.5 w-2.5 rounded-full ${color}`} />
      <span className="text-[10px] text-slate-500">{label}</span>
    </div>
  );
}
