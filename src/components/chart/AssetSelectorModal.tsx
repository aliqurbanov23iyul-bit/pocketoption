import { useChartAnchor } from "./useChartAnchor";
import React, { useEffect, useRef, useState } from "react";
import type { AssetCategory, SampleAsset } from "../../types/trading";
import { filterAndSortAssets } from "../../utils/tradingLogic";
import { AppIcon } from "../common/AppIcon";
import { AssetBadge } from "../common/AssetBadge";

interface AssetSelectorModalProps {
  open: boolean;
  onClose: () => void;
  assets: SampleAsset[];
  selectedAssetId: string;
  favorites: Set<string>;
  onSelectAsset: (asset: SampleAsset) => void;
  onToggleFavorite: (assetId: string) => void;
}

const CATEGORIES: Array<{ id: AssetCategory; label: string; icon: string }> = [
  { id: "currencies", label: "Valyutalar", icon: "finance/currency" },
  { id: "crypto", label: "Kriptovalyutalar", icon: "trading/crypto" },
  { id: "commodities", label: "Əmtəələr", icon: "trading/commodities" },
  { id: "stocks", label: "Səhmlər", icon: "trading/stocks" },
  { id: "indices", label: "İndekslər", icon: "trading/indices" },
  { id: "favorites", label: "Sevimlilər", icon: "trading/favorite" },
  { id: "schedule", label: "Cədvəl", icon: "trading/expiry" },
];

export const AssetSelectorModal: React.FC<AssetSelectorModalProps> = ({
  open,
  onClose,
  assets,
  selectedAssetId,
  favorites,
  onSelectAsset,
  onToggleFavorite,
}) => {
  const [category, setCategory] = useState<AssetCategory>("currencies");
  const [schedule, setSchedule] = useState(false);
  const [query, setQuery] = useState("");
  const [sortBy, setSortBy] = useState<
    "payout_desc" | "payout_asc" | "name_asc"
  >("payout_desc");
  const searchRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!open) return;
    const timer = setTimeout(() => searchRef.current?.focus(), 40);
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKey);
    return () => {
      clearTimeout(timer);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const anchor = useChartAnchor(open, "asset-switcher-btn");
  if (!open) return null;

  const filtered = filterAndSortAssets(assets, {
    category,
    query,
    favorites,
    sortBy,
  });

  const cycleSort = () => {
    setSortBy((prev) =>
      prev === "payout_desc"
        ? "payout_asc"
        : prev === "payout_asc"
          ? "name_asc"
          : "payout_desc",
    );
  };

  return (
    <div
      ref={anchor}
      className="chart-flyout fly-assets fixed inset-0 z-50 flex items-start p-3"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        role="dialog"
        aria-label="Aktiv seçimi"
        data-testid="asset-selector-modal"
        className="animate-modal-in w-full max-w-[580px] bg-[#262C41] border border-[#8EA5C0]/20 rounded-xl shadow-2xl overflow-hidden flex flex-col sm:flex-row max-h-[470px]"
      >
        {/* Left Category Rail */}
        <div className="w-full sm:w-[195px] bg-[#1E2335] border-b sm:border-b-0 sm:border-r border-[#8EA5C0]/15 p-2.5 flex flex-col justify-between shrink-0">
          <div className="grid grid-cols-2 sm:grid-cols-1 gap-1.5">
            {CATEGORIES.map((cat) => {
              const active =
                cat.id === "schedule" ? schedule : category === cat.id;
              return (
                <button
                  key={cat.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() =>
                    cat.id === "schedule"
                      ? setSchedule((v) => !v)
                      : setCategory(cat.id)
                  }
                  className={`h-9 px-2.5 rounded-md flex items-center gap-2 text-xs font-medium transition-colors text-left ${
                    active
                      ? "bg-[#2A3144] border border-[#3099F5] text-white"
                      : "border border-[#8EA5C0]/12 text-[#8EA5C0] hover:text-white hover:bg-[#23283B]"
                  }`}
                >
                  <AppIcon
                    name={cat.icon}
                    size={16}
                    color={active ? "#FFFFFF" : "#8EA5C0"}
                  />
                  <span className="truncate">{cat.label}</span>
                </button>
              );
            })}
          </div>

          <p className="hidden sm:block text-[10px] text-[#8EA5C0]/80 leading-relaxed mt-3 px-1">
            Sintetik OTC · Bütün qiymətlər və faizlər simulyasiyadır.
          </p>
        </div>

        {/* Right Search & Asset Rows */}
        <div className="flex-1 flex flex-col min-w-0">
          <div className="p-3 pb-2 flex items-center gap-2 border-b border-[#8EA5C0]/12">
            <div className="relative flex-1">
              <input
                ref={searchRef}
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Axtarış"
                aria-label="Aktiv axtarışı"
                className="w-full h-9 bg-[#1E2335] border border-[#8EA5C0]/20 rounded-md pl-3 pr-8 text-xs text-white placeholder-[#8EA5C0]/70 focus:outline-none focus:border-[#3099F5]"
              />
              <span className="absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none">
                <AppIcon name="settings/search" size={14} color="#8EA5C0" />
              </span>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Aktiv pəncərəsini bağla"
              className="w-9 h-9 rounded-md bg-[#1E2335] hover:bg-[#2A3144] border border-[#8EA5C0]/15 flex items-center justify-center text-[#8EA5C0] hover:text-white"
            >
              <AppIcon name="settings/close" size={14} />
            </button>
          </div>

          <div className="px-3 py-1.5 flex items-center justify-between text-[11px] text-[#8EA5C0] border-b border-[#8EA5C0]/10">
            <button
              type="button"
              onClick={() => setSortBy("name_asc")}
              className="hover:text-white transition-colors"
            >
              Aktiv
            </button>
            <button
              type="button"
              onClick={schedule ? () => setSortBy("name_asc") : cycleSort}
              className="inline-flex items-center gap-1 hover:text-white transition-colors"
            >
              <span>{schedule ? "Cədvəl" : "Ödəniş"}</span>
              <AppIcon name="settings/sort" size={12} />
            </button>
          </div>

          <div className="flex-1 overflow-y-auto oxinvo-scroll p-1.5 space-y-0.5">
            {filtered.length === 0 ? (
              <div className="py-10 text-center text-xs text-[#8EA5C0]">
                {category === "favorites" && !query
                  ? "Sevimlilərə əlavə etmək üçün aktivin yanındakı ulduzu seçin."
                  : "Axtarışa uyğun nümunə aktiv tapılmadı."}
              </div>
            ) : (
              filtered.map((asset) => {
                const isSelected = asset.id === selectedAssetId;
                const isFav = favorites.has(asset.id);
                return (
                  <div
                    key={asset.id}
                    aria-current={isSelected}
                    className={`asset-line flex items-center justify-between px-2 py-2 rounded-md transition-colors ${
                      isSelected ? "bg-[#2A3144]" : "hover:bg-[#23283B]"
                    }`}
                  >
                    <div className="flex items-center gap-2.5 min-w-0 flex-1">
                      <button
                        type="button"
                        onClick={() => onToggleFavorite(asset.id)}
                        aria-label={
                          isFav
                            ? `${asset.symbol} sevimlilərdən çıxar`
                            : `${asset.symbol} sevimlilərə əlavə et`
                        }
                        className="p-0.5 rounded hover:bg-[#1E2335] shrink-0"
                      >
                        <AppIcon
                          name="trading/favorite"
                          size={14}
                          filled={isFav}
                          color="#F6AF33"
                        />
                      </button>

                      <button
                        type="button"
                        onClick={() => {
                          onSelectAsset(asset);
                          onClose();
                        }}
                        className="flex items-center gap-2.5 min-w-0 flex-1 text-left"
                      >
                        <AssetBadge asset={asset} size="sm" />
                        <div className="min-w-0">
                          <div className="text-xs font-semibold text-white truncate">
                            {asset.symbol}
                          </div>
                          <div className="text-[10px] text-[#8EA5C0] truncate">
                            {asset.displayName}
                          </div>
                        </div>
                      </button>
                    </div>

                    <button
                      type="button"
                      onClick={() => {
                        onSelectAsset(asset);
                        onClose();
                      }}
                      className="text-xs font-semibold tabular-nums text-[#8EA5C0] hover:text-white pl-2 shrink-0"
                    >
                      {schedule
                        ? asset.scheduleHours || "—"
                        : `+${asset.payoutPercent}%`}
                    </button>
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
