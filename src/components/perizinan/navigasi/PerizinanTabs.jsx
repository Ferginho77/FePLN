import {
  FileCheck2,
  ClipboardList,
  CalendarRange,
  SlidersHorizontal,
} from "lucide-react";

export const PERIZINAN_TABS = [
  { id: "eviden", label: "Eviden", icon: FileCheck2 },
  { id: "update", label: "Update Mingguan", icon: ClipboardList },
  { id: "timeline", label: "Timeline", icon: CalendarRange },
  { id: "edit", label: "Edit", icon: SlidersHorizontal },
];

export default function PerizinanTabs({
  activeTab = "eviden",
  onChangeTab,
  counts = {},
}) {
  return (
    <nav
      aria-label="Menu workspace Perizinan"
      className="border-b border-slate-200 bg-white px-3 sm:px-6"
    >
      <div
        role="tablist"
        aria-orientation="horizontal"
        className="-mb-px flex gap-1 overflow-x-auto"
      >
        {PERIZINAN_TABS.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          const badgeCount = counts[tab.id];

          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={isActive}
              onClick={() => onChangeTab?.(tab.id)}
              className={`group flex shrink-0 items-center gap-2 border-b-2 px-3 py-3.5 text-xs font-medium transition-colors duration-200 ease-out sm:px-4 sm:text-sm ${
                isActive
                  ? "border-[#0088B8] text-[#006A91]"
                  : "border-transparent text-slate-600 hover:border-slate-300 hover:text-slate-900"
              }`}
            >
              <Icon
                size={16}
                className={
                  isActive
                    ? "text-[#0088B8]"
                    : "text-slate-400 group-hover:text-slate-600"
                }
              />

              <span>{tab.label}</span>

              {typeof badgeCount === "number" && (
                <span
                  className={`rounded-full px-2 py-0.5 text-[10px] tabular-nums ${
                    isActive
                      ? "bg-[#E6F6FC] font-semibold text-[#006A91]"
                      : "bg-slate-100 text-slate-500"
                  }`}
                >
                  {badgeCount}
                </span>
              )}
            </button>
          );
        })}
      </div>
    </nav>
  );
}