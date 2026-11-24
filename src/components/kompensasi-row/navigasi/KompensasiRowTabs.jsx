
const TAB_LIST = [
  {
    id: "bidang",
    label: "Bidang",
  },
  {
    id: "eviden",
    label: "Eviden",
  },
  {
    id: "timeline",
    label: "Timeline",
  },
  {
    id: "update",
    label: "Update Mingguan",
  },
  {
    id: "edit",
    label: "Edit",
  },
];

export default function KompensasiRowTabs({
  activeTab,
  onChangeTab,
  counts = {},
}) {
  return (
    <nav
      className="border-b border-slate-200 bg-white"
      aria-label="Navigasi Kompensasi ROW"
    >
      <div className="overflow-x-auto">
        <div className="flex min-w-max px-3 sm:px-5">
          {TAB_LIST.map((tab) => {
            const active = activeTab === tab.id;

            const count =
              tab.id === "bidang"
                ? counts.bidang
                : tab.id === "eviden"
                  ? counts.eviden
                  : null;

            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => onChangeTab(tab.id)}
                aria-current={active ? "page" : undefined}
                className={`relative flex shrink-0 items-center gap-2 px-3 py-4 text-xs font-medium transition sm:px-4 ${
                  active
                    ? "text-[#0875D1]"
                    : "text-slate-500 hover:text-slate-800"
                }`}
              >
                {tab.label}

                {count !== null && count !== undefined && (
                  <span
                    className={`rounded-md px-1.5 py-0.5 text-[10px] ${
                      active
                        ? "bg-blue-50 text-[#0875D1]"
                        : "bg-slate-100 text-slate-500"
                    }`}
                  >
                    {count}
                  </span>
                )}

                {active && (
                  <span className="absolute bottom-0 left-3 right-3 h-0.5 rounded-full bg-[#0875D1] sm:left-4 sm:right-4" />
                )}
              </button>
            );
          })}
        </div>
      </div>
    </nav>
  );
}
