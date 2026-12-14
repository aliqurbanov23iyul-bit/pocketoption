import React from "react";
import type { LeftNavSection, RightDrawerSection } from "../../types/trading";
import { AppIcon } from "../common/AppIcon";

interface MobileBottomNavProps {
  extra: (
    key:
      | "hotkeys"
      | "market"
      | "activities"
      | "chat"
      | "help"
      | "pending"
      | "social"
      | "express",
  ) => void;
  activeLeft: LeftNavSection;
  leftDrawerOpen: boolean;
  activeRight: RightDrawerSection | null;
  openTradesCount: number;
  onSelectLeft: (s: LeftNavSection) => void;
  onToggleRight: (r: RightDrawerSection) => void;
}

export const MobileBottomNav: React.FC<MobileBottomNavProps> = ({
  extra,
  activeLeft,
  leftDrawerOpen,
  activeRight,
  openTradesCount,
  onSelectLeft,
  onToggleRight,
}) => {
  const [open, toggle] = React.useState(false);
  return (
    <nav
      aria-label="Mobil naviqasiya"
      className="lg:hidden h-14 bg-[#1E2131] border-t border-[#8EA5C0]/15 grid grid-cols-6 relative shrink-0"
    >
      <button
        type="button"
        onClick={() => onSelectLeft("trading")}
        className={`flex flex-col items-center justify-center gap-0.5 text-[10px] font-medium ${
          activeLeft === "trading" && !leftDrawerOpen && !activeRight
            ? "text-white bg-[#2A3144]/60"
            : "text-[#8EA5C0]"
        }`}
      >
        <AppIcon name="navigation/trading" size={18} />
        <span>Ticarət</span>
      </button>

      <button
        type="button"
        onClick={() => onToggleRight("trades")}
        className={`relative flex flex-col items-center justify-center gap-0.5 text-[10px] font-medium ${
          activeRight === "trades"
            ? "text-white bg-[#2A3144]/60"
            : "text-[#8EA5C0]"
        }`}
      >
        <div className="relative">
          <AppIcon name="navigation/trades" size={18} />
          {openTradesCount > 0 && (
            <span className="absolute -top-1 -right-2 min-w-[14px] h-3.5 px-1 rounded-full bg-[#3099F5] text-white text-[9px] font-bold flex items-center justify-center tabular-nums">
              {openTradesCount}
            </span>
          )}
        </div>
        <span>Ticarətlər</span>
      </button>

      <button
        type="button"
        onClick={() => onToggleRight("signals")}
        className={`flex flex-col items-center justify-center gap-0.5 text-[10px] font-medium ${
          activeRight === "signals"
            ? "text-white bg-[#2A3144]/60"
            : "text-[#8EA5C0]"
        }`}
      >
        <AppIcon name="navigation/signals" size={18} />
        <span>Siqnallar</span>
      </button>

      <button
        type="button"
        onClick={() => onSelectLeft("finance")}
        className={`flex flex-col items-center justify-center gap-0.5 text-[10px] font-medium ${
          activeLeft === "finance" && leftDrawerOpen
            ? "text-white bg-[#2A3144]/60"
            : "text-[#8EA5C0]"
        }`}
      >
        <AppIcon name="navigation/finance" size={18} />
        <span>Maliyyə</span>
      </button>

      <button
        type="button"
        onClick={() => onSelectLeft("profile")}
        className={`flex flex-col items-center justify-center gap-0.5 text-[10px] font-medium ${
          activeLeft === "profile" && leftDrawerOpen
            ? "text-white bg-[#2A3144]/60"
            : "text-[#8EA5C0]"
        }`}
      >
        <AppIcon name="navigation/profile" size={18} />
        <span>Profil</span>
      </button>

      <button
        className="text-[10px] grid justify-items-center content-center gap-1"
        onClick={() => toggle(!open)}
      >
        <AppIcon name="settings/more" size={18} />
        Digər
      </button>
      {open && (
        <div className="absolute right-2 bottom-14 z-50 grid grid-cols-2 bg-[#262c41] rounded-lg shadow-xl p-2">
          {(
            [
              "market",
              "activities",
              "chat",
              "help",
              "pending",
              "social",
              "express",
              "hotkeys",
            ] as const
          ).map((k, i) => (
            <button
              key={k}
              className="p-3 text-xs text-left hover:bg-slate-700"
              onClick={() => {
                toggle(false);
                extra(k);
              }}
            >
              {
                [
                  "Bazar",
                  "Fəaliyyətlər",
                  "Söhbət",
                  "Yardım",
                  "Gözləyənlər",
                  "Sosial ticarət",
                  "Ekspress",
                  "Qısayollar",
                ][i]
              }
            </button>
          ))}
        </div>
      )}
    </nav>
  );
};
