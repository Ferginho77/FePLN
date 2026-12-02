
const legendItems = [
  {
    label: "SUTT / Tower",
    color: "#0875D1",
    icon: (
      <svg viewBox="0 0 24 24" width="15" height="15"
        fill="none" stroke="currentColor" strokeWidth="1.8"
        strokeLinecap="round" strokeLinejoin="round">
        <path d="M12 2 6 22M12 2l6 20" />
        <path d="M8 15h8M9 10h6M7 19h10M5 7h14" />
      </svg>
    ),
  },
  {
    label: "Gardu Induk",
    color: "#E59A24",
    icon: (
      <svg viewBox="0 0 24 24" width="15" height="15"
        fill="none" stroke="currentColor" strokeWidth="1.8"
        strokeLinecap="round" strokeLinejoin="round">
        <path d="M3 21V9l9-6 9 6v12" />
        <path d="M8 21v-7h8v7M9 9h6" />
      </svg>
    ),
  },
  {
    label: "Pembangkit",
    color: "#16A36A",
    icon: (
      <svg viewBox="0 0 24 24" width="15" height="15"
        fill="none" stroke="currentColor" strokeWidth="1.8"
        strokeLinecap="round" strokeLinejoin="round">
        <path d="M3 21V9l6 4V8l6 4V4h6v17Z" />
        <path d="M17 4V2h3v2M7 17h2m4 0h2m3 0h1" />
      </svg>
    ),
  },
];

export default function LegendaPeta() {
  return (
    <section className="visual-legend-panel">
      <h3>Legenda Peta</h3>

      <div className="visual-legend-list">
        {legendItems.map((item) => (
          <div className="visual-legend-item" key={item.label}>
            <span
              className="visual-legend-symbol"
              style={{ color: item.color }}
            >
              {item.icon}
            </span>

            <span>{item.label}</span>
          </div>
        ))}

        <div className="visual-legend-item">
          <span className="visual-legend-line" />
          <span>Jalur SUTT</span>
        </div>

        <div className="visual-legend-item">
          <span className="visual-legend-area" />
          <span>Area / Tapak</span>
        </div>
      </div>
    </section>
  );
}
