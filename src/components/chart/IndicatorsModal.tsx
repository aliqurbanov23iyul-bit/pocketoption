import { useChartAnchor } from "./useChartAnchor";
import React, { useEffect, useState } from "react";
import { INDICATORS_MANIFEST } from "../../data/indicatorsManifest";
import type { ActiveIndicator, IndicatorDefinition } from "../../types/trading";
import { AppIcon } from "../common/AppIcon";

interface IndicatorsModalProps {
  open: boolean;
  onClose: () => void;
  activeIndicators: ActiveIndicator[];
  onAddIndicator: (def: IndicatorDefinition) => void;
  onUpdateIndicator: (
    instanceId: string,
    patch: Partial<ActiveIndicator>,
  ) => void;
  onRemoveIndicator: (instanceId: string) => void;
}

export const IndicatorsModal: React.FC<IndicatorsModalProps> = ({
  open,
  onClose,
  activeIndicators,
  onAddIndicator,
  onUpdateIndicator,
  onRemoveIndicator,
}) => {
  const [stars, setStars] = useState<string[]>([]);
  const [search, setSearch] = useState("");
  const [editingId, setEditingId] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open]);

  const anchor = useChartAnchor(open, "indicators-btn");
  if (!open) return null;

  const q = search.trim().toLowerCase();
  const visibleDefs = [
    ...INDICATORS_MANIFEST.slice(1),
    INDICATORS_MANIFEST[0],
  ].filter(
    (d) =>
      !q ||
      d.name.toLowerCase().includes(q) ||
      d.shortName.toLowerCase().includes(q),
  );

  return (
    <div
      ref={anchor}
      className="chart-flyout fly-studies fixed inset-0 z-50 flex items-start p-3"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        role="dialog"
        aria-label="İndikatorlar"
        className="animate-modal-in w-full max-w-[540px] bg-[#262C41] border border-[#8EA5C0]/20 rounded-xl shadow-2xl overflow-hidden flex flex-col max-h-[480px]"
      >
        <div className="h-11 px-3.5 bg-[#2A3144] border-b border-[#8EA5C0]/15 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-2">
            <AppIcon name="chart/indicators" size={18} color="#3099F5" />
            <span className="text-xs font-semibold text-white">
              İndikatorlar (Vizual nümunə)
            </span>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="İndikator pəncərəsini bağla"
            className="text-[#8EA5C0] hover:text-white p-1"
          >
            <AppIcon name="settings/close" size={14} />
          </button>
        </div>

        <div className="p-3 border-b border-[#8EA5C0]/12">
          <div className="relative">
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="İndikator axtar (RSI, MACD, ATR, Bollinger...)"
              className="w-full h-9 bg-[#1E2335] border border-[#8EA5C0]/20 rounded-md pl-3 pr-8 text-xs text-white placeholder-[#8EA5C0]/60 focus:outline-none focus:border-[#3099F5]"
            />
            <span className="absolute right-2.5 top-1/2 -translate-y-1/2">
              <AppIcon name="settings/search" size={14} color="#8EA5C0" />
            </span>
          </div>
        </div>

        <div className="overflow-y-auto oxinvo-scroll">
          <div className="study-list">
            {visibleDefs
              .slice()
              .sort(
                (a, b) =>
                  Number(stars.includes(b.id)) - Number(stars.includes(a.id)),
              )
              .map((def) => {
                const pinned = stars.includes(def.id);
                const preview = ![
                  "rsi",
                  "atr",
                  "macd",
                  "moving-average",
                  "ema",
                  "bollinger-bands",
                ].includes(def.id);
                return (
                  <div key={def.id} className="study-row">
                    <button
                      aria-label={def.name + " • Sevimli"}
                      aria-pressed={pinned}
                      onClick={() =>
                        setStars((ids) =>
                          pinned
                            ? ids.filter((id) => id !== def.id)
                            : [...ids, def.id],
                        )
                      }
                    >
                      {pinned ? "★" : "☆"}
                    </button>
                    <button
                      title={def.name + (preview ? " · önizləmə" : "")}
                      onClick={() => onAddIndicator(def)}
                    >
                      <span className="truncate">
                        {def.name.length > (preview ? 14 : 21)
                          ? def.shortName
                          : def.name}
                      </span>
                      {preview && <small> · önizləmə</small>}
                    </button>
                  </div>
                );
              })}
          </div>
          {/* Active Indicators & Config */}
          <div className="overflow-y-auto oxinvo-scroll p-2.5 space-y-2 bg-[#1E2335]/50">
            <div className="text-[11px] font-semibold text-[#8EA5C0]">
              Aktiv indikatorlar ({activeIndicators.length})
            </div>
            {activeIndicators.length === 0 ? (
              <div className="py-8 text-center text-xs text-[#8EA5C0]">
                Aktiv indikator yoxdur. Siyahıdan əlavə edin.
              </div>
            ) : (
              activeIndicators.map((ind) => {
                const isEditing = editingId === ind.instanceId;
                return (
                  <div
                    key={ind.instanceId}
                    className="p-2.5 rounded-md bg-[#23283B] border border-[#8EA5C0]/15 space-y-2"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2 min-w-0">
                        <span
                          className="w-2.5 h-2.5 rounded-full shrink-0"
                          style={{ backgroundColor: ind.color }}
                        />
                        <span className="text-xs font-semibold text-white truncate">
                          {ind.shortName} ({ind.period})
                        </span>
                      </div>
                      <div className="flex items-center gap-1 shrink-0">
                        <button
                          type="button"
                          onClick={() =>
                            setEditingId(isEditing ? null : ind.instanceId)
                          }
                          aria-label={`${ind.shortName} parametrlərini redaktə et`}
                          className="p-1 rounded hover:bg-[#2A3144] text-[#8EA5C0] hover:text-white"
                        >
                          <AppIcon name="settings/edit" size={13} />
                        </button>
                        <button
                          type="button"
                          onClick={() => onRemoveIndicator(ind.instanceId)}
                          aria-label={`${ind.shortName} sil`}
                          className="p-1 rounded hover:bg-[#F3382C]/20 text-[#8EA5C0] hover:text-[#F3382C]"
                        >
                          <AppIcon name="settings/delete" size={13} />
                        </button>
                      </div>
                    </div>

                    {isEditing && (
                      <div className="pt-2 border-t border-[#8EA5C0]/12 grid grid-cols-2 gap-2 text-[11px]">
                        <label className="text-[#8EA5C0]">
                          Dövr
                          <input
                            type="number"
                            min={2}
                            max={60}
                            value={ind.period}
                            onChange={(e) =>
                              onUpdateIndicator(ind.instanceId, {
                                period: Math.max(
                                  2,
                                  Math.min(60, Number(e.target.value) || 14),
                                ),
                              })
                            }
                            className="mt-1 w-full h-7 bg-[#1E2335] border border-[#8EA5C0]/20 rounded px-2 text-white tabular-nums"
                          />
                        </label>
                        <label className="text-[#8EA5C0]">
                          Rəng
                          <input
                            type="color"
                            value={ind.color}
                            onChange={(e) =>
                              onUpdateIndicator(ind.instanceId, {
                                color: e.target.value,
                              })
                            }
                            className="mt-1 w-full h-7 rounded bg-[#1E2335] border border-[#8EA5C0]/20 cursor-pointer"
                          />
                        </label>
                      </div>
                    )}
                  </div>
                );
              })
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
