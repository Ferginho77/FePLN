
const legendItems = [
  {
    label: "SUTT / Tower",
    color: "#2563EB",
    shape: "tower",
  },
  {
    label: "Gardu Induk",
    color: "#E59A24",
    shape: "square",
  },
  {
    label: "Pembangkit",
    color: "#16A36A",
    shape: "circle",
  },
  {
    label: "Jalur / Garis",
    color: "#F97316",
    shape: "line",
  },
  {
    label: "Area / Tapak",
    color: "#8B5CF6",
    shape: "area",
  },
];

export default function LegendaPeta() {
  return (
    <div className="w-44 rounded-xl border border-slate-200 bg-white/95 p-3 shadow-sm backdrop-blur">
      <p className="mb-3 text-xs font-bold text-slate-700">
        Legenda Peta
      </p>

      <div className="space-y-2.5">
        {legendItems.map((item) => (
          <div
            key={item.label}
            className="flex items-center gap-2.5"
          >
            <span className="flex h-5 w-5 shrink-0 items-center justify-center">
              {item.shape === "line" ? (
                <span
                  className="h-1 w-5 rounded-full"
                  style={{ backgroundColor: item.color }}
                />
              ) : item.shape === "area" ? (
                <span
                  className="h-3.5 w-3.5 rounded-sm border-2"
                  style={{
                    borderColor: item.color,
                    backgroundColor: `${item.color}25`,
                  }}
                />
              ) : item.shape === "square" ? (
                <span
                  className="h-3.5 w-3.5 rounded-sm"
                  style={{ backgroundColor: item.color }}
                />
              ) : item.shape === "circle" ? (
                <span
                  className="h-3.5 w-3.5 rounded-full"
                  style={{ backgroundColor: item.color }}
                />
              ) : (
                <span
                  className="h-3.5 w-3.5 rotate-45 rounded-sm"
                  style={{ backgroundColor: item.color }}
                />
              )}
            </span>

            <span className="text-[11px] text-slate-600">
              {item.label}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
