import { current, act } from "../../session";
import { SAMPLE_ASSETS as catalog } from "../../data/sampleAssets";
import { Pending, type PendingProps } from "./Pending";
import React, { useState } from "react";
import {
  SAMPLE_PENDING_ORDERS,
  SAMPLE_SOCIAL_TRADERS,
} from "../../data/mockPanelsData";
import type { RightDrawerSection, SimulatedTrade } from "../../types/trading";
import {
  formatCurrency,
  formatShortCountdown,
  groupClosedTradesByDate,
} from "../../utils/tradingLogic";
import { AppIcon } from "../common/AppIcon";

interface RightDrawerProps {
  pending: PendingProps;
  section: RightDrawerSection | null;
  onClose: () => void;
  activeTrades: SimulatedTrade[];
  closedTrades: SimulatedTrade[];
  nowMs: number;
  currency: "USD" | "AZN";
  onDoubleUpPreview: (trade: SimulatedTrade) => void;
}

export const RightDrawer: React.FC<RightDrawerProps> = ({
  pending,
  section,
  onClose,
  activeTrades,
  closedTrades,
  nowMs,
  currency,
  onDoubleUpPreview,
}) => {
  const [tradesTab, setTradesTab] = useState<"open" | "closed">("open");
  const [signalsTab, setSignalsTab] = useState<"updates" | "all">("updates");
  const [pendingTab, setPendingTab] = useState<"time" | "price" | "current">(
    "time",
  );
  const loadingTimer = React.useRef<number>(0);
  React.useEffect(() => () => clearTimeout(loadingTimer.current), []);
  const [simulateLoading, setSimulateLoading] = useState(false);

  if (!section) return null;

  const headerTitle: Record<RightDrawerSection, string> = {
    trades: "Ticarətlər",
    signals: "Siqnallar",
    social: "Sosial ticarət",
    express: "Ekspress ticarət",
    pending: "Gözləyən əməliyyatlar",
  };

  const closedGroups = groupClosedTradesByDate(closedTrades);

  const triggerLoadingPreview = () => {
    setSimulateLoading(true);
    clearTimeout(loadingTimer.current);
    loadingTimer.current = window.setTimeout(
      () => setSimulateLoading(false),
      650,
    );
  };

  return (
    <aside
      aria-label={headerTitle[section]}
      data-testid={`right-drawer-${section}`}
      className="animate-popover-in w-full sm:w-[330px] bg-[#1E2131] border-l border-[#8EA5C0]/15 flex flex-col shrink-0 h-full z-30 absolute lg:relative inset-y-0 right-0"
    >
      {/* 40px Centered Header */}
      <div className="h-[40px] bg-[#2A3144] border-b border-[#8EA5C0]/15 px-3 flex items-center justify-between shrink-0">
        <button
          type="button"
          onClick={triggerLoadingPreview}
          title="Siyahını yenilə"
          aria-label="Siyahını yenilə"
          className="text-[#8EA5C0] hover:text-white p-1"
        >
          <AppIcon name="settings/list" size={15} />
        </button>
        <span className="text-[13px] font-semibold text-white">
          {headerTitle[section]}
        </span>
        <button
          type="button"
          onClick={onClose}
          aria-label="Paneli bağla"
          className="text-[#8EA5C0] hover:text-white p-1"
        >
          <AppIcon name="settings/close" size={14} />
        </button>
      </div>

      {/* TRADES PANEL */}
      {section === "trades" && (
        <div className="flex-1 flex flex-col min-h-0">
          <div className="grid grid-cols-2 border-b border-[#8EA5C0]/15 text-xs font-semibold">
            <button
              type="button"
              onClick={() => setTradesTab("open")}
              className={`h-9 border-b-2 transition-colors ${
                tradesTab === "open"
                  ? "border-[#3099F5] text-white"
                  : "border-transparent text-[#8EA5C0] hover:text-white"
              }`}
            >
              Açıldı ({activeTrades.length})
            </button>
            <button
              type="button"
              onClick={() => setTradesTab("closed")}
              className={`h-9 border-b-2 transition-colors ${
                tradesTab === "closed"
                  ? "border-[#3099F5] text-white"
                  : "border-transparent text-[#8EA5C0] hover:text-white"
              }`}
            >
              Bağlı ({closedTrades.length})
            </button>
          </div>

          <div className="flex-1 overflow-y-auto oxinvo-scroll p-2.5 space-y-2">
            {simulateLoading ? (
              <div className="space-y-2" aria-label="Yüklənir">
                {[1, 2, 3].map((s) => (
                  <div
                    key={s}
                    className="h-16 rounded-md bg-[#23283B] animate-pulse border border-[#8EA5C0]/10"
                  />
                ))}
              </div>
            ) : tradesTab === "open" ? (
              activeTrades.length === 0 ? (
                <div className="py-12 text-center space-y-2">
                  <div className="w-10 h-10 rounded-full bg-[#23283B] mx-auto flex items-center justify-center text-[#8EA5C0]">
                    <AppIcon name="navigation/trades" size={20} />
                  </div>
                  <p className="text-xs font-medium text-[#8EA5C0]">
                    Açıq ticarət yoxdur
                  </p>
                  <p className="text-[11px] text-[#8EA5C0]/70 px-4">
                    Simulyasiya başlatmaq üçün ALIŞ və ya SATIŞ düyməsini sıxın.
                  </p>
                </div>
              ) : (
                activeTrades.map((tr) => {
                  const remaining = Math.max(0, tr.deadlineAt - nowMs);
                  const isBuy = tr.direction === "buy";
                  return (
                    <div
                      key={tr.id}
                      className="p-2.5 rounded-md bg-[#23283B] border border-[#8EA5C0]/15 space-y-2"
                    >
                      <div className="flex items-center justify-between text-xs">
                        <div className="flex items-center gap-1.5 font-bold text-white">
                          <AppIcon
                            name={isBuy ? "trading/buy" : "trading/sell"}
                            size={14}
                            color={isBuy ? "#32AC41" : "#F3382C"}
                          />
                          <span>
                            {tr.assetSymbol}
                            {(tr.count ?? 1) > 1 && " ×" + tr.count}
                          </span>
                          <span className="text-[11px] font-medium text-[#32AC41]">
                            +{tr.payoutPercent}%
                          </span>
                        </div>
                        <span className="text-xs font-bold text-[#3099F5] tabular-nums">
                          {formatShortCountdown(remaining)}
                        </span>
                      </div>

                      <div className="flex items-center justify-between text-[11px] text-[#8EA5C0]">
                        <span>
                          Məbləğ:{" "}
                          <strong className="text-white tabular-nums">
                            {formatCurrency(tr.amount, currency)}
                          </strong>
                        </span>
                        <span className="tabular-nums">
                          {tr.openedClockLabel}
                        </span>
                      </div>

                      <div className="flex items-center gap-1.5 pt-1 border-t border-[#8EA5C0]/10">
                        <button
                          type="button"
                          onClick={() => onDoubleUpPreview(tr)}
                          className="flex-1 h-7 rounded bg-[#1E2335] hover:bg-[#2A3144] text-[11px] text-[#8EA5C0] hover:text-white flex items-center justify-center gap-1 transition-colors"
                        >
                          <AppIcon name="trading/double-up" size={12} />
                          <span>İkiqat</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => act("extend", { id: tr.id })}
                          title="Bu əməliyyatın müddətini ikiqat artır"
                          className="flex-1 h-7 rounded bg-[#1E2335]/60 text-[11px] text-[#8EA5C0]/55 flex items-center justify-center gap-1 cursor-pointer"
                        >
                          <AppIcon name="trading/rollover" size={12} />
                          <span>Uzat</span>
                        </button>
                      </div>
                    </div>
                  );
                })
              )
            ) : closedGroups.length === 0 ? (
              <div className="py-12 text-center text-xs text-[#8EA5C0]">
                Bağlı ticarət yoxdur
              </div>
            ) : (
              closedGroups.map((group) => (
                <div key={group.dateLabel} className="space-y-1.5">
                  <div className="text-[11px] font-semibold text-[#8EA5C0] px-1 pt-1">
                    {group.dateLabel}
                  </div>
                  {group.items.map((tr) => {
                    const isBuy = tr.direction === "buy";
                    const isWin = tr.outcome === "win";
                    return (
                      <div
                        key={tr.id}
                        className="p-2.5 rounded-md bg-[#23283B] border border-[#8EA5C0]/12 space-y-1"
                      >
                        <div className="text-[11px] text-slate-400">
                          {tr.entryPrice} → {tr.closePrice} · {tr.payoutPercent}
                          %
                        </div>
                        <div className="flex items-center justify-between text-xs">
                          <div className="flex items-center gap-1.5 font-semibold text-white">
                            <AppIcon
                              name={isBuy ? "trading/buy" : "trading/sell"}
                              size={13}
                              color={isBuy ? "#32AC41" : "#F3382C"}
                            />
                            <span>{tr.assetSymbol}</span>
                          </div>
                          <span
                            className={`font-bold tabular-nums ${
                              isWin
                                ? "text-[#32AC41]"
                                : tr.outcome === "neutral"
                                  ? "text-[#8EA5C0]"
                                  : "text-[#F3382C]"
                            }`}
                          >
                            {isWin
                              ? `+${formatCurrency(tr.profitAmount ?? 0, currency)}`
                              : tr.outcome === "neutral"
                                ? formatCurrency(tr.amount, currency)
                                : `-${formatCurrency(tr.amount, currency)}`}
                          </span>
                        </div>
                        <div className="flex items-center justify-between text-[11px] text-[#8EA5C0] tabular-nums">
                          <span>
                            Məbləğ: {formatCurrency(tr.amount, currency)} ·
                            Ödəniş:{" "}
                            {formatCurrency(tr.payoutAmount ?? 0, currency)}
                          </span>
                          <span>{tr.openedClockLabel}</span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {/* SIGNALS PANEL */}
      {section === "signals" && (
        <div className="flex-1 flex flex-col min-h-0">
          <div className="grid grid-cols-2 border-b border-[#8EA5C0]/15 text-xs font-semibold">
            {[
              { id: "updates" as const, label: "Yeniləmələr" },
              { id: "all" as const, label: "Hamısı" },
            ].map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setSignalsTab(t.id)}
                className={`h-9 border-b-2 transition-colors ${
                  signalsTab === t.id
                    ? "border-[#3099F5] text-white"
                    : "border-transparent text-[#8EA5C0] hover:text-white"
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>

          <div className="flex-1 overflow-y-auto oxinvo-scroll p-2.5 space-y-2">
            <div className="p-2 rounded bg-[#23283B] border border-[#8EA5C0]/12 text-[11px] text-[#8EA5C0]">
              Telegram · Sintetik testlər · Real proqnoz deyil.
            </div>
            {current.signals
              .slice(0, signalsTab === "updates" ? 2 : 30)
              .map((r: any) => {
                const sig = {
                  id: r.id,
                  direction: r.expected,
                  assetSymbol: catalog.find((a) => a.id === r.asset)?.symbol,
                  timeframe: r.duration + " s",
                  timeAgo: r.result || "Gözləyir",
                  strength: 3,
                  note:
                    [+r.t, +r.t + r.duration * 1000]
                      .map((t) =>
                        new Date(t).toLocaleTimeString("az-AZ", {
                          timeZone: "Asia/Baku",
                        }),
                      )
                      .join(" → ") + " Bakı",
                };
                const isBuy = sig.direction === "buy";
                return (
                  <div
                    key={sig.id}
                    className="p-2.5 rounded-md bg-[#23283B] border border-[#8EA5C0]/15 space-y-1.5"
                  >
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-bold text-white">
                        {sig.assetSymbol} · {sig.timeframe}
                      </span>
                      <span className="text-[11px] text-[#8EA5C0]">
                        {sig.timeAgo}
                      </span>
                    </div>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-1.5 text-xs font-semibold">
                        <AppIcon
                          name={isBuy ? "trading/buy" : "trading/sell"}
                          size={14}
                          color={isBuy ? "#32AC41" : "#F3382C"}
                        />
                        <span
                          className={
                            isBuy ? "text-[#32AC41]" : "text-[#F3382C]"
                          }
                        >
                          {isBuy ? "Alış yönü" : "Satış yönü"}
                        </span>
                      </div>
                      <div
                        className="flex items-center gap-0.5"
                        title="Siqnal gücü"
                      >
                        {[1, 2, 3].map((bar) => (
                          <span
                            key={bar}
                            className={`w-1.5 rounded-sm ${
                              bar <= sig.strength
                                ? "bg-[#32AC41]"
                                : "bg-[#8EA5C0]/25"
                            }`}
                            style={{ height: 6 + bar * 3 }}
                          />
                        ))}
                      </div>
                    </div>
                    <div className="text-[11px] text-[#8EA5C0]">{sig.note}</div>
                  </div>
                );
              })}
          </div>
        </div>
      )}

      {/* SOCIAL TRADING PREVIEW */}
      {section === "social" && (
        <div className="flex-1 overflow-y-auto oxinvo-scroll p-3 space-y-2.5">
          <div className="p-2.5 rounded-md bg-[#262C41] border border-[#8EA5C0]/20 text-[11px] text-[#8EA5C0]">
            Sosial ticarət bölməsi bu simulyatorda məlumat önizləməsi kimi
            göstərilir (kopyalama deaktivdir).
          </div>
          {SAMPLE_SOCIAL_TRADERS.map((tr) => (
            <div
              key={tr.id}
              className="p-2.5 rounded-md bg-[#23283B] border border-[#8EA5C0]/12 flex items-center justify-between gap-2 opacity-85"
            >
              <div>
                <div className="text-xs font-semibold text-white">
                  {tr.name}
                </div>
                <div className="text-[11px] text-[#8EA5C0] mt-0.5">
                  Dəqiqlik: {tr.winRate} · İzləyici: {tr.followers}
                </div>
              </div>
              <span className="text-xs font-bold text-[#32AC41] tabular-nums">
                {tr.profitPercent}
              </span>
            </div>
          ))}
        </div>
      )}

      {/* EXPRESS TRADING PREVIEW */}
      {section === "express" && (
        <div className="flex-1 overflow-y-auto oxinvo-scroll p-3 space-y-2.5">
          <div className="p-2.5 rounded-md bg-[#262C41] border border-[#8EA5C0]/20 text-[11px] text-[#8EA5C0]">
            İki ayrıca ticarət açılır. Hər biri 1 ₼, ümumi 2 ₼.
          </div>
          <div className="p-3 rounded-md bg-[#23283B] border border-[#8EA5C0]/12 space-y-2 opacity-80">
            <div className="flex items-center justify-between text-xs font-semibold text-white">
              <span>Kombinasiya (2 aktiv)</span>
              <span className="text-[#32AC41] tabular-nums">2 ₼</span>
            </div>
            <div className="text-[11px] text-[#8EA5C0]">
              1. EUR/USD — Alış (M1)
            </div>
            <div className="text-[11px] text-[#8EA5C0]">
              2. BTC/USD — Alış (M5)
            </div>
            <button
              type="button"
              onClick={() => act("express")}
              className="w-full h-8 rounded bg-[#1E2335] text-[11px] text-[#8EA5C0]/60 cursor-pointer"
            >
              Hər ikisini aç · 2 ₼
            </button>
          </div>
        </div>
      )}

      {/* PENDING ORDERS PREVIEW */}
      {section === "pending" && (
        <div className="flex-1 flex flex-col min-h-0">
          <div className="grid grid-cols-3 border-b border-[#8EA5C0]/15 text-[11px] font-semibold">
            {[
              { id: "time" as const, label: "Vaxta görə" },
              { id: "price" as const, label: "Qiymətə görə" },
              { id: "current" as const, label: "Cari" },
            ].map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setPendingTab(t.id)}
                className={`h-9 px-1 border-b-2 truncate transition-colors ${
                  pendingTab === t.id
                    ? "border-[#3099F5] text-white"
                    : "border-transparent text-[#8EA5C0] hover:text-white"
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>

          <div className="flex-1 overflow-y-auto oxinvo-scroll p-2.5 space-y-2">
            <Pending {...pending} mode={pendingTab} />
          </div>
        </div>
      )}
    </aside>
  );
};
