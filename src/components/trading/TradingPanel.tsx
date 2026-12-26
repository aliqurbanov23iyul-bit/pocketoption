import { CircleDollarSign } from "lucide-react";
import {snapshot} from '../../live'
import React, { useEffect, useRef, useState } from "react";
import type { TradeDirection } from "../../types/trading";
import {
  calculatePayout,
  clampTradeAmount,
  formatCurrency,
  formatDurationClock,
  MAX_DURATION_SEC,
  MIN_DURATION_SEC,
  parseAmountInput,
} from "../../utils/tradingLogic";
import { AppIcon } from "../common/AppIcon";

interface TradingPanelProps {
  durationSec: number;
  onChangeDuration: (sec: number) => void;
  amount: number;
  onChangeAmount: (amount: number) => void;
  payoutPercent: number;
  maxBalance: number;
  currency: "USD" | "AZN";
  onHoverDirection: (dir: TradeDirection | null) => void;
  onExecuteTrade: (dir: TradeDirection) => void;
}

const DURATION_PRESETS: Array<{ label: string; sec: number }> = [
  { label: "S3", sec: 3 },
  { label: "S15", sec: 15 },
  { label: "S30", sec: 30 },
  { label: "M1", sec: 60 },
  { label: "M3", sec: 180 },
  { label: "M5", sec: 300 },
  { label: "M30", sec: 1800 },
  { label: "H1", sec: 3600 },
  { label: "H4", sec: 14400 },
];

const KEYPAD_KEYS = [
  "7",
  "8",
  "9",
  "4",
  "5",
  "6",
  "1",
  "2",
  "3",
  ".",
  "0",
  "BACK",
];

export const TradingPanel: React.FC<TradingPanelProps> = ({
  durationSec,
  onChangeDuration,
  amount,
  onChangeAmount,
  payoutPercent,
  maxBalance,
  currency,
  onHoverDirection,
  onExecuteTrade,
}) => {
  const [durationOpen, setDurationOpen] = useState(false);
  const [keypadOpen, setKeypadOpen] = useState(false);
  const [rawAmountStr, setRawAmountStr] = useState(String(amount));
  const [tooltip, setTooltip] = useState<"time" | "amount" | "payout" | null>(
    null,
  );

  const durationRef = useRef<HTMLDivElement>(null);
  const amountRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setRawAmountStr(String(amount));
  }, [amount]);

  useEffect(() => {
    const onOutside = (e: MouseEvent) => {
      const target = e.target as Node;
      if (durationRef.current && !durationRef.current.contains(target)) {
        setDurationOpen(false);
      }
      if (amountRef.current && !amountRef.current.contains(target)) {
        setKeypadOpen(false);
      }
    };
    const onEsc = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setDurationOpen(false);
        setKeypadOpen(false);
        setTooltip(null);
      }
    };
    document.addEventListener("mousedown", onOutside);
    document.addEventListener("keydown", onEsc);
    return () => {
      document.removeEventListener("mousedown", onOutside);
      document.removeEventListener("keydown", onEsc);
    };
  }, []);

  const { payoutTotal } = calculatePayout(amount, payoutPercent);

  const adjustTimePart = (deltaSec: number) => {
    const next = Math.max(
      MIN_DURATION_SEC,
      Math.min(MAX_DURATION_SEC, durationSec + deltaSec),
    );
    onChangeDuration(next);
  };

  const hours = Math.floor(durationSec / 3600);
  const minutes = Math.floor((durationSec % 3600) / 60);
  const seconds = durationSec % 60;

  const handleKeypadClick = (key: string) => {
    if (key === "BACK") {
      const sliced = rawAmountStr.slice(0, -1);
      setRawAmountStr(sliced || "0");
      onChangeAmount(
        clampTradeAmount(parseAmountInput(sliced || "1"), maxBalance),
      );
      return;
    }
    if (key === ".") {
      if (rawAmountStr.includes(".")) return;
      const next = `${rawAmountStr}.`;
      setRawAmountStr(next);
      return;
    }
    const base = rawAmountStr === "0" ? "" : rawAmountStr;
    const next = `${base}${key}`;
    if (next.length > 8 || next.split(".")[1]?.length > 2) return;
    setRawAmountStr(next);
    const parsed = parseAmountInput(next);
    if (parsed >= 1) {
      onChangeAmount(clampTradeAmount(parsed, maxBalance));
    }
  };

  return (
    <aside
      aria-label="Ticarət idarəetmə paneli"
      className="w-full lg:w-[160px] bg-[#23283B] border-t lg:border-t-0 lg:border-l border-[#8EA5C0]/12 px-2.5 py-2.5 flex flex-col gap-2.5 shrink-0 z-30"
    >
      {/* Top Inputs Grid (2 columns on mobile, stacked on desktop) */}
      <div className="grid grid-cols-2 lg:grid-cols-1 gap-2">
        {/* Vaxt (Duration) */}
        <div className="relative" ref={durationRef}>
          <div className="flex items-center justify-between mb-1">
            <span className="text-[12px] leading-[16px] text-[#8EA5C0] flex items-center gap-1">
              <span>Vaxt</span>
              <button
                type="button"
                onClick={() => setTooltip(tooltip === "time" ? null : "time")}
                aria-expanded={tooltip === "time"}
                aria-label="Bitmə vaxtı haqqında məlumat"
                className="ticket-info text-[#8EA5C0] hover:text-white"
              >
                <AppIcon name="notifications/info" size={12} />
              </button>
            </span>
          </div>

          {tooltip === "time" && (
            <div className="animate-popover-in mb-1.5 p-2 rounded bg-[#1C202E] border border-[#8EA5C0]/20 text-[10px] text-[#8EA5C0]">
              Əməliyyatın davametmə müddəti (3 saniyədən 4 saata qədər).
            </div>
          )}

          <button
            type="button"
            onClick={() => {
              setDurationOpen((p) => !p);
              setKeypadOpen(false);
            }}
            data-testid="duration-trigger"
            className="w-full h-10 bg-[#1E2335] hover:bg-[#262D42] border border-[#8EA5C0]/18 rounded-md px-2.5 flex items-center justify-between text-white transition-colors"
          >
            <span className="text-[14px] font-semibold tabular-nums">
              {formatDurationClock(durationSec)}
            </span>
            <AppIcon name="trading/expiry" size={19} color="currentColor" />
          </button>

          {durationOpen && (
            <div
              role="dialog"
              aria-label="Müddət seçimi"
              className="animate-popover-in absolute right-0 lg:right-[154px] top-0 mt-11 lg:mt-0 w-[236px] bg-[#262C41] border border-[#8EA5C0]/25 rounded-xl shadow-2xl p-3 z-50"
            >
              <div className="text-xs font-semibold text-white mb-2">
                Bitmə vaxtı
              </div>

              {/* HH : MM : SS Steppers */}
              <div className="grid grid-cols-3 gap-1.5 text-center mb-3">
                {[
                  { label: "Saat", val: hours, step: 3600 },
                  { label: "Dəq", val: minutes, step: 60 },
                  { label: "San", val: seconds, step: 1 },
                ].map((col) => (
                  <div
                    key={col.label}
                    className="bg-[#1E2335] border border-[#8EA5C0]/15 rounded-md p-1.5 flex flex-col items-center gap-1"
                  >
                    <button
                      type="button"
                      onClick={() => adjustTimePart(col.step)}
                      aria-label={`${col.label} artır`}
                      className="w-full h-6 rounded hover:bg-[#2A3144] flex items-center justify-center text-[#8EA5C0] hover:text-white"
                    >
                      <AppIcon name="settings/plus" size={12} />
                    </button>
                    <span className="text-sm font-bold text-white tabular-nums">
                      {String(col.val).padStart(2, "0")}
                    </span>
                    <button
                      type="button"
                      onClick={() => adjustTimePart(-col.step)}
                      aria-label={`${col.label} azalt`}
                      className="w-full h-6 rounded hover:bg-[#2A3144] flex items-center justify-center text-[#8EA5C0] hover:text-white"
                    >
                      <AppIcon name="settings/minus" size={12} />
                    </button>
                  </div>
                ))}
              </div>

              <div className="grid grid-cols-3 gap-1.5">
                {[...DURATION_PRESETS,...(snapshot?.training?.durations||[]).filter(n=>!DURATION_PRESETS.some(p=>p.sec===n)).map(sec=>({sec,label:sec<60?'S'+sec:'M'+sec/60}))].sort((a,b)=>a.sec-b.sec).map((p) => (
                  <button
                    key={p.label}
                    type="button"
                    onClick={() => {
                      onChangeDuration(p.sec);
                      setDurationOpen(false);
                    }}
                    className={`h-7 rounded text-[11px] font-semibold transition-colors ${
                      durationSec === p.sec
                        ? "bg-[#3099F5] text-white"
                        : "bg-[#1E2335] text-[#8EA5C0] hover:text-white hover:bg-[#2A3144]"
                    }`}
                  >
                    {p.label}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Məbləğ (Amount) */}
        <div className="relative" ref={amountRef}>
          <div className="flex items-center justify-between mb-1">
            <span className="text-[12px] leading-[16px] text-[#8EA5C0] flex items-center gap-1">
              <span>Məbləğ</span>
              <button
                type="button"
                onClick={() =>
                  setTooltip(tooltip === "amount" ? null : "amount")
                }
                aria-expanded={tooltip === "amount"}
                aria-label="Məbləğ haqqında məlumat"
                className="ticket-info text-[#8EA5C0] hover:text-white"
              >
                <AppIcon name="notifications/info" size={12} />
              </button>
            </span>
          </div>

          {tooltip === "amount" && (
            <div className="animate-popover-in mb-1.5 p-2 rounded bg-[#1C202E] border border-[#8EA5C0]/20 text-[10px] text-[#8EA5C0]">
              Simulyasiya məbləği (minimum 1 virtual vahid).
            </div>
          )}

          <div className="h-10 bg-[#1E2335] border border-[#8EA5C0]/18 rounded-md px-2.5 flex items-center justify-between gap-1 focus-within:border-[#3099F5]">
            <input
              type="text"
              inputMode="decimal"
              aria-label="Ticarət məbləği"
              data-testid="amount-input"
              value={rawAmountStr}
              onChange={(e) => {
                if (!/^\d{0,5}(?:[.,]\d{0,2})?$/.test(e.target.value)) return;
                setRawAmountStr(e.target.value.replace(",", "."));
                const parsed = parseAmountInput(
                  e.target.value.replace(",", "."),
                );
                if (parsed >= 1) {
                  onChangeAmount(clampTradeAmount(parsed, maxBalance));
                }
              }}
              onBlur={() => {
                const clamped = clampTradeAmount(
                  parseAmountInput(rawAmountStr),
                  maxBalance,
                );
                onChangeAmount(clamped);
                setRawAmountStr(String(clamped));
              }}
              className="min-w-0 w-full bg-transparent text-[14px] font-semibold text-white tabular-nums focus:outline-none"
            />
            <button
              type="button"
              onClick={() => {
                setKeypadOpen((p) => !p);
                setDurationOpen(false);
              }}
              aria-label="Rəqəm klaviaturasını aç"
              className="text-[#8EA5C0] lg:text-white hover:text-white shrink-0 flex"
            >
              {currency === "USD" ? (
                <CircleDollarSign size={18} strokeWidth={1.6} />
              ) : (
                <AppIcon name="trading/amount" size={18} />
              )}
            </button>
          </div>

          {keypadOpen && (
            <div
              role="dialog"
              aria-label="Məbləğ klaviaturası"
              className="animate-popover-in absolute right-0 lg:right-[154px] top-0 mt-11 lg:mt-0 w-[230px] bg-[#262C41] border border-[#8EA5C0]/25 rounded-xl shadow-2xl p-3 z-50 space-y-2.5"
            >
              <div className="flex items-center justify-between text-xs font-semibold text-white">
                <span className="flex items-center gap-1.5">
                  <AppIcon
                    name="trading/calculator"
                    size={15}
                    color="#3099F5"
                  />
                  <span>Məbləğ</span>
                </span>
                <button
                  type="button"
                  onClick={() => {
                    onChangeAmount(1);
                    setRawAmountStr("1");
                  }}
                  className="text-[11px] text-[#8EA5C0] hover:text-white"
                >
                  Təmizlə
                </button>
              </div>

              <div className="flex justify-between items-center">
                {[-1, 1].map((step) => (
                  <button
                    type="button"
                    key={step}
                    className="rounded bg-[#1E2335] px-4 py-1"
                    onClick={() => {
                      const val = clampTradeAmount(amount + step, maxBalance);
                      onChangeAmount(val);
                      setRawAmountStr(String(val));
                    }}
                  >
                    {step < 0 ? "−1" : "+1"}
                  </button>
                ))}
                <strong>{rawAmountStr}</strong>
              </div>
              <div className="grid grid-cols-3 gap-1.5">
                {KEYPAD_KEYS.map((k) => (
                  <button
                    key={k}
                    type="button"
                    onClick={() => handleKeypadClick(k)}
                    className="h-9 rounded-md bg-[#1E2335] hover:bg-[#2A3144] text-white text-sm font-semibold tabular-nums flex items-center justify-center transition-colors"
                  >
                    {k === "BACK" ? (
                      <AppIcon
                        name="trading/backspace"
                        size={16}
                        color="#8EA5C0"
                      />
                    ) : (
                      k
                    )}
                  </button>
                ))}
              </div>

              <div className="grid grid-cols-4 gap-1">
                {[1, 5, 10, 50].map((preset) => (
                  <button
                    key={preset}
                    type="button"
                    onClick={() =>
                      onChangeAmount(clampTradeAmount(preset, maxBalance))
                    }
                    className="h-7 rounded bg-[#1E2335] hover:bg-[#3099F5]/25 text-[11px] font-semibold text-[#8EA5C0] hover:text-white tabular-nums"
                  >
                    ${preset}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Ödəniş (Payout Summary) */}
      <div>
        <div className="flex items-center gap-1 text-[12px] leading-[16px] text-[#8EA5C0] mb-1">
          <span>Ödəniş</span>
          <button
            type="button"
            onClick={() => setTooltip(tooltip === "payout" ? null : "payout")}
            aria-expanded={tooltip === "payout"}
            aria-label="Ödəniş haqqında məlumat"
            className="ticket-info text-[#8EA5C0] hover:text-white"
          >
            <AppIcon name="notifications/info" size={12} />
          </button>
        </div>

        <div className="rounded-md bg-[#1E2335]/80 border border-[#8EA5C0]/12 py-1 px-2.5 text-center">
          <div className="text-[14px] font-bold text-[#32AC41] tabular-nums">
            +{payoutPercent}%
          </div>
          <div className="text-[12px] font-medium text-[#32AC41]/90 tabular-nums mt-0.5">
            +{formatCurrency(payoutTotal, currency)}
          </div>
        </div>
      </div>

      {/* ALIŞ & SATIŞ Primary Action Buttons */}
      <div className="grid grid-cols-2 lg:grid-cols-1 gap-2">
        <button
          type="button"
          disabled={maxBalance < amount || amount < 1}
          data-testid="buy-btn"
          onMouseEnter={() => onHoverDirection("buy")}
          onMouseLeave={() => onHoverDirection(null)}
          onFocus={() => onHoverDirection("buy")}
          onBlur={() => onHoverDirection(null)}
          onClick={() => onExecuteTrade("buy")}
          className="h-12 w-full rounded-[8px] bg-[#32AC41] hover:bg-[#38C049] hover:shadow-[0_4px_18px_rgba(50,172,65,0.42)] active:scale-[0.97] text-white/95 font-bold text-[14px] tracking-wide flex items-center justify-center gap-2 transition-all duration-300 ease-out cursor-pointer"
        >
          <AppIcon name="trading/buy" size={18} color="#FFFFFF" />
          <span>ALIŞ</span>
        </button>

        <button
          type="button"
          disabled={maxBalance < amount || amount < 1}
          data-testid="sell-btn"
          onMouseEnter={() => onHoverDirection("sell")}
          onMouseLeave={() => onHoverDirection(null)}
          onFocus={() => onHoverDirection("sell")}
          onBlur={() => onHoverDirection(null)}
          onClick={() => onExecuteTrade("sell")}
          className="h-12 w-full rounded-[8px] bg-[#F3382C] hover:bg-[#FF463A] hover:shadow-[0_4px_18px_rgba(243,56,44,0.42)] active:scale-[0.97] text-white/95 font-bold text-[14px] tracking-wide flex items-center justify-center gap-2 transition-all duration-300 ease-out cursor-pointer"
        >
          <AppIcon name="trading/sell" size={18} color="#FFFFFF" />
          <span>SATIŞ</span>
        </button>
      </div>

      <div className="hidden lg:block mt-auto text-center text-[11px] text-[#8ea5c0]">
        Sintetik OTC
      </div>
    </aside>
  );
};
