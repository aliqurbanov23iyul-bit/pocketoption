import React from "react";
import type { RightDrawerSection } from "../../types/trading";
import { AppIcon } from "../common/AppIcon";

interface RightSidebarProps {
  classic: boolean;
  toggleMode: () => void;
  activeDrawer: RightDrawerSection | null;
  openTradesCount: number;
  collapsed: boolean;
  isFullscreen: boolean;
  onToggleDrawer: (drawer: RightDrawerSection) => void;
  onOpenHotkeys: () => void;
  onToggleFullscreen: () => void;
  onToggleCollapse: () => void;
}

const RIGHT_ITEMS: Array<{
  id: RightDrawerSection;
  label: string;
  icon: string;
}> = [
  { id: "trades", label: "Ticarətlər", icon: "navigation/trades" },
  { id: "signals", label: "Siqnallar", icon: "navigation/signals" },
  { id: "social", label: "Sosial Tica...", icon: "navigation/social" },
  { id: "express", label: "Ekspress ...", icon: "navigation/express" },
  { id: "pending", label: "Gözləyən ...", icon: "navigation/pending" },
];

export const RightSidebar: React.FC<RightSidebarProps> = ({
  classic,
  toggleMode,
  activeDrawer,
  openTradesCount,
  collapsed,
  isFullscreen,
  onToggleDrawer,
  onOpenHotkeys,
  onToggleFullscreen,
  onToggleCollapse,
}) => {
  return (
    <aside
      data-rail={collapsed ? "Right" : undefined}
      aria-label="Sağ panel naviqasiyası"
      className={`hidden lg:flex flex-col justify-between bg-[#1E2131] border-l border-[#8EA5C0]/12 shrink-0 select-none transition-[width] duration-200 ease-out ${
        collapsed ? "w-[58px]" : "w-[90px]"
      }`}
    >
      <div className="flex flex-col items-center gap-1 pt-2 px-1.5">
        <button
          className="classic"
          title="Xətt və şam qrafikləri arasında keçid"
          onClick={toggleMode}
        >
          <svg
            width="20"
            height="20"
            viewBox="0 0 20 20"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.4"
          >
            <rect x="1" y="1" width="18" height="18" rx="6" />
            <path d="M7 8l3-3 3 3M7 12l3 3 3-3" />
          </svg>
          <span>{classic ? "Classic mode" : "Şam rejimi"}</span>
        </button>
        {RIGHT_ITEMS.map((item) => {
          const isActive = activeDrawer === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onToggleDrawer(item.id)}
              aria-expanded={isActive}
              aria-label={item.label}
              title={item.label}
              className={`relative w-full py-2.5 px-1 rounded-lg flex flex-col items-center justify-center gap-1 transition-colors duration-150 ${
                isActive
                  ? "bg-[#2A3144] text-white"
                  : "text-[#8EA5C0] hover:text-white hover:bg-[#2A3144]/50"
              }`}
            >
              <div className="relative flex items-center justify-center">
                <AppIcon
                  name={item.icon}
                  size={24}
                  color={isActive ? "#FFFFFF" : "currentColor"}
                />
                {item.id === "trades" && openTradesCount > 0 && (
                  <span
                    data-testid="open-trades-badge"
                    className="absolute -top-1.5 -right-2.5 min-w-[16px] h-4 px-1 rounded-full bg-[#3099F5] text-white text-[10px] font-bold flex items-center justify-center tabular-nums"
                  >
                    {openTradesCount}
                  </span>
                )}
              </div>
              {!collapsed && (
                <span className="text-[11px] leading-[15px] font-medium truncate max-w-full">
                  {item.label}
                </span>
              )}
            </button>
          );
        })}

        <button
          type="button"
          onClick={onOpenHotkeys}
          title="Qısayollar"
          className="w-full py-2.5 px-1 rounded-lg flex flex-col items-center justify-center gap-1 text-[#8EA5C0] hover:text-white hover:bg-[#2A3144]/50 transition-colors duration-150"
        >
          <AppIcon name="navigation/hotkeys" size={24} />
          {!collapsed && (
            <span className="text-[11px] leading-[15px] font-medium truncate max-w-full">
              Qısayollar
            </span>
          )}
        </button>
      </div>

      <div className="flex flex-col items-center gap-1 p-1.5 border-t border-[#8EA5C0]/10">
        <button
          type="button"
          onClick={onToggleFullscreen}
          title={isFullscreen ? "Tam ekrandan çıx" : "Tam ekran"}
          className={`w-full py-2 px-1 rounded-lg flex flex-col items-center justify-center gap-1 transition-colors ${
            isFullscreen
              ? "bg-[#2A3144] text-white"
              : "text-[#8EA5C0] hover:text-white hover:bg-[#2A3144]/50"
          }`}
        >
          <AppIcon name="navigation/fullscreen" size={20} />
          {!collapsed && (
            <span className="text-[11px] leading-[15px] font-medium truncate max-w-full">
              Tam ekran
            </span>
          )}
        </button>

        <button
          type="button"
          onClick={onToggleCollapse}
          aria-label={
            collapsed ? "Sağ menyunu genişləndir" : "Sağ menyunu yığcamlaşdır"
          }
          className="w-full h-9 rounded-md flex items-center justify-center text-[#8EA5C0] hover:text-white hover:bg-[#2A3144] transition-colors"
        >
          <AppIcon
            name={collapsed ? "navigation/collapse" : "navigation/expand"}
            size={18}
          />
        </button>
      </div>
    </aside>
  );
};
