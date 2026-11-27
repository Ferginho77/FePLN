
import {
  Map,
  FileCheck2,
  CalendarRange,
  ClipboardList,
  SlidersHorizontal,
} from "lucide-react";

const TABS = [
  { id: "persil", label: "Persil", icon: Map },
  { id: "eviden", label: "Eviden", icon: FileCheck2 },
  { id: "timeline", label: "Timeline", icon: CalendarRange },
  { id: "update", label: "Update Mingguan", icon: ClipboardList },
  { id: "edit", label: "Edit", icon: SlidersHorizontal },
];

export default function SertifikasiTabs({ activeTab, onChangeTab, counts = {} }) {
  return (
    <nav
      aria-label="Menu workspace Sertifikasi"
      className="border-b border-slate-200 bg-white px-3 sm:px-6"
    >
      <div role="tablist" className="-mb-px flex gap-1 overflow-x-auto">
        {TABS.map((tab) => {
          const Icon = tab.icon;
          const active = activeTab === tab.id;

          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => onChangeTab?.(tab.id)}
              className={`group flex shrink-0 items-center gap-2 border-b-2 px-3 py-3.5 text-xs font-medium transition sm:px-4 sm:text-sm ${
                active
                  ? "border-[#0088B8] text-[#006A91]"
                  : "border-transparent text-slate-600 hover:border-slate-300 hover:text-slate-900"
              }`}
            >
              <Icon
                size={16}
                className={active ? "text-[#0088B8]" : "text-slate-400"}
              />
              {tab.label}
              {typeof counts[tab.id] === "number" && (
                <span className={`rounded-full px-2 py-0.5 text-[10px] ${
                  active ? "bg-[#E6F6FC] text-[#006A91]" : "bg-slate-100 text-slate-500"
                }`}>
                  {counts[tab.id]}
                </span>
              )}
            </button>
          );
        })}
      </div>
    </nav>
  );
}
