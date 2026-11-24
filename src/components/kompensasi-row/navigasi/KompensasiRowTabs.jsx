import React from "react";
import { Map, FileCheck2, CalendarRange, ClipboardList, SlidersHorizontal } from "lucide-react";

export const PENGADAAN_TABS = [
  { id: "bidang", label: "Bidang", icon: Map },
  { id: "eviden", label: "Eviden", icon: FileCheck2 },
  { id: "timeline", label: "Timeline", icon: CalendarRange },
  { id: "update", label: "Update Mingguan", icon: ClipboardList },
  { id: "edit", label: "Edit", icon: SlidersHorizontal },
];

export default function PengadaanTabs({
  activeTab = "bidang",
  onChangeTab,
  counts = {},
}) {
  return (
    <nav
      aria-label="Menu workspace pengadaan tanah"
      className="border-b border-slate-200 bg-white px-6"
    >
      <div
        role="tablist"
        aria-orientation="horizontal"
        className="-mb-px flex gap-1 overflow-x-auto"
      >
        {PENGADAAN_TABS.map((tab) => {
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
              className={`group flex shrink-0 items-center gap-2 border-b-2 px-4 py-3.5 text-sm font-medium transition-colors duration-150 ${
                isActive
                  ? "border-[#0088B8] text-[#006A91]"
                  : "border-transparent text-slate-600 hover:border-slate-300 hover:text-slate-900"
              }`}
            >
              <Icon
                className={`h-4 w-4 ${
                  isActive ? "text-[#0088B8]" : "text-slate-400 group-hover:text-slate-600"
                }`}
                aria-hidden="true"
              />
              <span>{tab.label}</span>
              {typeof badgeCount === "number" && (
                <span
                  className={`rounded-full px-2 py-0.5 text-xs tabular-nums ${
                    isActive
                      ? "bg-[#E6F6FC] font-semibold text-[#006A91]"
                      : "bg-slate-100 text-slate-600"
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