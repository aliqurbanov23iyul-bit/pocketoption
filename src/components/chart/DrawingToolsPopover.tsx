import { useChartAnchor } from "./useChartAnchor";
import React, { useEffect } from "react";
import type { ChartDrawing, DrawingToolType } from "../../types/trading";
import { AppIcon } from "../common/AppIcon";

interface DrawingToolsPopoverProps {
  open: boolean;
  onClose: () => void;
  activeTool: DrawingToolType | null;
  onSelectTool: (tool: DrawingToolType | null) => void;
  drawColor: string;
  onChangeColor: (color: string) => void;
  drawThickness: number;
  onChangeThickness: (thickness: number) => void;
  drawings: ChartDrawing[];
  onRemoveDrawing: (id: string) => void;
  onClearDrawings: () => void;
}

export const DRAWING_TOOLS: Array<{
  id: DrawingToolType;
  label: string;
  icon: string;
}> = [
  { id: "horizontal", label: "Üfüqi xətt", icon: "chart/horizontal" },
  { id: "vertical", label: "Şaquli xətt", icon: "chart/vertical" },
  { id: "ray", label: "Şüa", icon: "chart/ray" },
  { id: "fibonacci", label: "Fibonaççi", icon: "chart/fibonacci" },
  {
    id: "fibonacci_fan",
    label: "Fibonaççi yelpazəsi",
    icon: "chart/fibonacci-fan",
  },
  { id: "trend", label: "Trend xətti", icon: "chart/trend" },
  { id: "parallel", label: "Paralel kanal", icon: "chart/parallel" },
  { id: "rectangle", label: "Düzbucaqlı", icon: "chart/rectangle" },
  { id: "pitchfork", label: "Pitchfork", icon: "chart/pitchfork" },
  { id: "crosshair", label: "Kəsişmə", icon: "chart/crosshair" },
];

export const DrawingToolsPopover: React.FC<DrawingToolsPopoverProps> = ({
  open,
  onClose,
  activeTool,
  onSelectTool,
  drawColor,
  onChangeColor,
  drawThickness,
  onChangeThickness,
  drawings,
  onRemoveDrawing,
  onClearDrawings,
}) => {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open]);

  const anchor = useChartAnchor(open, "drawing-tools-btn");
  if (!open) return null;

  return (
    <div
      ref={anchor}
      className="chart-flyout fly-draw fixed inset-0 z-50 flex items-start p-3"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        role="dialog"
        aria-label="Rəsm alətləri"
        className="animate-popover-in w-full max-w-[340px] bg-[#262C41] border border-[#8EA5C0]/20 rounded-xl shadow-2xl p-3.5 space-y-3"
      >
        <div className="flex items-center justify-between">
          <span className="text-xs font-semibold text-white">
            Rəsm alətləri
          </span>
          <button
            type="button"
            onClick={onClose}
            aria-label="Rəsm alətlərini bağla"
            className="text-[#8EA5C0] hover:text-white p-1"
          >
            <AppIcon name="settings/close" size={14} />
          </button>
        </div>

        <div className="grid grid-cols-2 gap-1.5">
          {DRAWING_TOOLS.map((tool) => {
            const active = activeTool === tool.id;
            return (
              <button
                key={tool.id}
                type="button"
                onClick={() => {
                  onSelectTool(active ? null : tool.id);
                  if (!active) onClose();
                }}
                className={`h-9 px-2.5 rounded-md border flex items-center gap-2 text-xs transition-colors text-left ${
                  active
                    ? "bg-[#2A3144] border-[#3099F5] text-white"
                    : "bg-[#1E2335] border-[#8EA5C0]/15 text-[#8EA5C0] hover:text-white"
                }`}
              >
                <AppIcon
                  name={tool.icon}
                  size={16}
                  color={active ? "#3099F5" : "#8EA5C0"}
                />
                <span className="truncate">{tool.label}</span>
              </button>
            );
          })}
        </div>

        <div className="pt-2 border-t border-[#8EA5C0]/15 flex items-center justify-between gap-3 text-xs">
          <label className="flex items-center gap-2 text-[#8EA5C0]">
            <span>Rəng</span>
            <input
              type="color"
              value={drawColor}
              onChange={(e) => onChangeColor(e.target.value)}
              className="w-6 h-6 rounded bg-transparent border-0 cursor-pointer"
            />
          </label>
          <div className="flex items-center gap-1">
            <span className="text-[#8EA5C0] mr-1">Qalınlıq</span>
            {[1, 2, 3].map((px) => (
              <button
                key={px}
                type="button"
                onClick={() => onChangeThickness(px)}
                className={`w-7 h-6 rounded text-[11px] font-semibold ${
                  drawThickness === px
                    ? "bg-[#3099F5] text-white"
                    : "bg-[#1E2335] text-[#8EA5C0] hover:text-white"
                }`}
              >
                {px}px
              </button>
            ))}
          </div>
        </div>

        {drawings.length > 0 && (
          <div className="pt-2 border-t border-[#8EA5C0]/15 space-y-1.5">
            <div className="flex items-center justify-between text-[11px]">
              <span className="text-[#8EA5C0]">
                Aktiv rəsmlər ({drawings.length})
              </span>
              <button
                type="button"
                onClick={onClearDrawings}
                className="text-[#F3382C] hover:underline"
              >
                Hamısını sil
              </button>
            </div>
            <div className="max-h-28 overflow-y-auto oxinvo-scroll space-y-1">
              {drawings.map((d) => (
                <div
                  key={d.id}
                  className="px-2 py-1.5 rounded bg-[#1E2335] flex items-center justify-between text-xs"
                >
                  <div className="flex items-center gap-2">
                    <span
                      className="w-2.5 h-2.5 rounded-full"
                      style={{ backgroundColor: d.color }}
                    />
                    <span className="text-white">{d.label}</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => onRemoveDrawing(d.id)}
                    aria-label={`${d.label} sil`}
                    className="text-[#8EA5C0] hover:text-[#F3382C]"
                  >
                    <AppIcon name="settings/delete" size={13} />
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
