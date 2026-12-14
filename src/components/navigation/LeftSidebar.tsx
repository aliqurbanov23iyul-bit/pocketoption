import React from "react";
import type { LeftNavSection } from "../../types/trading";
import { AppIcon } from "../common/AppIcon";

interface LeftSidebarProps {
  activeSection: LeftNavSection;
  drawerOpen: boolean;
  collapsed: boolean;
  onSelectSection: (section: LeftNavSection) => void;
  onToggleCollapse: () => void;
}

interface NavItemConfig {
  id: LeftNavSection;
  label: string;
  icon: string;
  badgeType?: "bell" | "count";
  badgeValue?: string;
}

const LEFT_NAV_ITEMS: NavItemConfig[] = [
  { id: "trading", label: "Ticarət", icon: "navigation/trading" },
  { id: "finance", label: "Maliyyə", icon: "navigation/finance" },
  { id: "profile", label: "Profil", icon: "navigation/profile" },
  { id: "market", label: "Bazar", icon: "navigation/market" },
  {
    id: "activities",
    label: "Fəaliyyətlər",
    icon: "navigation/activities",
    badgeType: "bell",
  },
  {
    id: "chat",
    label: "Söhbət",
    icon: "navigation/chat",
    badgeType: "count",
    badgeValue: "5",
  },
  {
    id: "help",
    label: "Yardım",
    icon: "navigation/help",
    badgeType: "bell",
  },
];

export const LeftSidebar: React.FC<LeftSidebarProps> = ({
  activeSection,
  drawerOpen,
  collapsed,
  onSelectSection,
  onToggleCollapse,
}) => {
  return (
    <aside
      data-rail={collapsed ? "Left" : undefined}
      aria-label="Əsas naviqasiya"
      className={`hidden lg:flex flex-col justify-between bg-[#1E2131] border-r border-[#8EA5C0]/12 shrink-0 select-none transition-[width] duration-200 ease-out ${
        collapsed ? "w-[60px]" : "w-[90px]"
      }`}
    >
      <nav className="flex flex-col items-center gap-1 pt-2 px-1.5 overflow-y-auto oxinvo-scroll">
        {LEFT_NAV_ITEMS.map((item) => {
          const isActive =
            item.id === activeSection &&
            (item.id === "trading" ? !drawerOpen : drawerOpen);
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onSelectSection(item.id)}
              aria-current={isActive ? "page" : undefined}
              aria-label={item.label}
              title={item.label}
              className={`group relative w-full py-2.5 px-1 rounded-lg flex flex-col items-center justify-center gap-1 transition-colors duration-150 ${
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
                {item.badgeType === "bell" && (
                  <span className="absolute -top-1.5 -right-2.5 w-4 h-4 rounded-full bg-[#3099F5] flex items-center justify-center">
                    <AppIcon
                      name="notifications/bell"
                      size={10}
                      color="#FFFFFF"
                    />
                  </span>
                )}
                {item.badgeType === "count" && (
                  <span className="absolute -top-1.5 -right-2.5 min-w-[16px] h-4 px-1 rounded-full bg-[#3099F5] text-white text-[10px] font-bold flex items-center justify-center tabular-nums">
                    {item.badgeValue}
                  </span>
                )}
              </div>
              {!collapsed && (
                <span className="text-[11px] leading-[14px] font-medium truncate max-w-full">
                  {item.label}
                </span>
              )}
            </button>
          );
        })}

        {collapsed ? (
          <div className="rail-links">
            {(
              [
                ["Yeni il 2027", "activities"],
                ["Promo", "market"],
                ["Söhbət", "chat"],
                ["Hədiyyələr", "activities"],
              ] as const
            ).map(([label, id]) => (
              <button
                key={label}
                title={label}
                aria-label={label}
                onClick={() => onSelectSection(id)}
              />
            ))}
          </div>
        ) : (
          <div className="po-cards">
            <button
              aria-label="Yeni il 2027"
              onClick={() => onSelectSection("activities")}
            />
            <button
              aria-label="Promo"
              onClick={() => onSelectSection("market")}
            />
          </div>
        )}
      </nav>

      {/* Bottom Collapse Toggle */}
      <div className="p-1.5 border-t border-[#8EA5C0]/10">
        <button
          type="button"
          onClick={onToggleCollapse}
          aria-label={
            collapsed ? "Sol menyunu genişləndir" : "Sol menyunu yığcamlaşdır"
          }
          title={collapsed ? "Genişləndir" : "Yığcamlaşdır"}
          className="w-full h-9 rounded-md flex items-center justify-center text-[#8EA5C0] hover:text-white hover:bg-[#2A3144] transition-colors"
        >
          <AppIcon
            name={collapsed ? "navigation/expand" : "navigation/collapse"}
            size={18}
          />
        </button>
      </div>
    </aside>
  );
};
