import { useChartAnchor } from "./useChartAnchor";
import React, { useEffect } from "react";
import type {
  ChartSettings,
  ChartType,
  TimeframeId,
} from "../../types/trading";
import { AppIcon } from "../common/AppIcon";

interface ChartTypePopoverProps {
  open: boolean;
  onClose: () => void;
  chartType: ChartType;
  onChangeChartType: (type: ChartType) => void;
  timeframe: TimeframeId;
  onChangeTimeframe: (tf: TimeframeId) => void;
  settings: ChartSettings;
  onUpdateSettings: (patch: Partial<ChartSettings>) => void;
}

const CHART_TYPES: Array<{ id: ChartType; label: string; icon: string }> = [
  { id: "line", label: "Xətt", icon: "chart/chart-line" },
  { id: "candles", label: "Şamlar", icon: "chart/chart-candles" },
  { id: "bars", label: "Barlar", icon: "chart/chart-bars" },
  { id: "heikin_ashi", label: "Heikin Ashi", icon: "chart/heikin-ashi" },
];

const TIMEFRAMES: TimeframeId[] = [
  "S5",
  "S10",
  "S15",
  "S30",
  "M1",
  "M2",
  "M3",
  "M5",
  "M10",
  "M15",
  "M30",
  "H1",
  "H4",
  "D1",
];

export const ChartTypePopover: React.FC<ChartTypePopoverProps> = ({
  open,
  onClose,
  chartType,
  onChangeChartType,
  timeframe,
  onChangeTimeframe,
  settings,
  onUpdateSettings,
}) => {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open]);

  const anchor = useChartAnchor(open, "chart-type-btn");
  if (!open) return null;

  return (
    <div
      ref={anchor}
      className="chart-flyout fly-types fixed inset-0 z-50 flex items-start p-3"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        role="dialog"
        aria-label="Qrafik növü və zaman aralığı"
        className="animate-popover-in w-full max-w-[330px] bg-[#262C41] border border-[#8EA5C0]/20 rounded-xl shadow-2xl p-3.5 space-y-3.5"
      >
        <div className="flex items-center justify-between">
          <span className="text-xs font-semibold text-white">Qrafik növü</span>
          <button
            type="button"
            onClick={onClose}
            aria-label="Qrafik parametrlərini bağla"
            className="text-[#8EA5C0] hover:text-white p-1"
          >
            <AppIcon name="settings/close" size={14} />
          </button>
        </div>

        <div className="grid grid-cols-2 gap-2">
          {CHART_TYPES.map((t) => {
            const active = chartType === t.id;
            return (
              <button
                key={t.id}
                aria-pressed={active}
                type="button"
                onClick={() => onChangeChartType(t.id)}
                className={`h-11 px-2.5 rounded-lg border flex items-center gap-2 text-xs font-medium transition-colors ${
                  active
                    ? "bg-[#2A3144] border-[#3099F5] text-white"
                    : "bg-[#1E2335] border-[#8EA5C0]/15 text-[#8EA5C0] hover:text-white"
                }`}
              >
                <AppIcon
                  name={t.icon}
                  size={42}
                  color={active ? "#ffffff" : "#c3ccda"}
                />
                <span>{t.label}</span>
              </button>
            );
          })}
        </div>

        {chartType !== "line" && (
          <div>
            <div className="text-xs font-semibold text-white mb-2">
              Zaman aralığı
            </div>
            <div className="grid grid-cols-7 gap-1">
              {TIMEFRAMES.map((tf) => {
                const active = timeframe === tf;
                return (
                  <button
                    key={tf}
                    aria-pressed={active}
                    type="button"
                    onClick={() => onChangeTimeframe(tf)}
                    className={`h-7 rounded text-[11px] font-semibold tabular-nums transition-colors ${
                      active
                        ? "bg-[#3099F5] text-white"
                        : "bg-[#1E2335] text-[#8EA5C0] hover:text-white hover:bg-[#2A3144]"
                    }`}
                  >
                    {tf}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        <div className="pt-2 border-t border-[#8EA5C0]/15 space-y-2 text-xs">
          {[
            { key: "showArea" as const, label: "Sahə dolğusu (Xətt)" },
            { key: "showTimer" as const, label: "Taymer və bitmə xətti" },
            { key: "autoScroll" as const, label: "Avto-fokus" },
            { key: "snapGrid" as const, label: "Tora bağla" },
          ]
            .filter(
              (t) =>
                t.key === "autoScroll" ||
                (chartType === "line"
                  ? t.key === "showArea"
                  : t.key !== "showArea"),
            )
            .map((toggle) => (
              <label
                key={toggle.key}
                className="flex items-center justify-between cursor-pointer text-[#8EA5C0] hover:text-white"
              >
                <span>{toggle.label}</span>
                <input
                  type="checkbox"
                  checked={settings[toggle.key]}
                  onChange={(e) =>
                    onUpdateSettings({ [toggle.key]: e.target.checked })
                  }
                  className="accent-[#3099F5] w-4 h-4 cursor-pointer"
                />
              </label>
            ))}
        </div>

        {chartType !== "line" && (
          <div className="pt-2 border-t border-[#8EA5C0]/15 flex items-center justify-between text-xs">
            <span className="text-[#8EA5C0]">Şam rəngləri</span>
            <div className="flex items-center gap-2">
              <label className="inline-flex items-center gap-1 text-[11px] text-[#8EA5C0]">
                <span>Alış</span>
                <input
                  type="color"
                  value={settings.bullColor}
                  onChange={(e) =>
                    onUpdateSettings({ bullColor: e.target.value })
                  }
                  className="w-6 h-6 rounded bg-transparent border-0 cursor-pointer"
                />
              </label>
              <label className="inline-flex items-center gap-1 text-[11px] text-[#8EA5C0]">
                <span>Satış</span>
                <input
                  type="color"
                  value={settings.bearColor}
                  onChange={(e) =>
                    onUpdateSettings({ bearColor: e.target.value })
                  }
                  className="w-6 h-6 rounded bg-transparent border-0 cursor-pointer"
                />
              </label>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
