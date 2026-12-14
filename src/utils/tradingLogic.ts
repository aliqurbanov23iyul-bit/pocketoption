import type {
  AssetCategory,
  SampleAsset,
  SimulatedTrade,
  TradeDirection,
  TradeOutcome,
  TradingMachineState,
} from "../types/trading";

export const MIN_TRADE_AMOUNT = 1;
export const MAX_TRADE_AMOUNT = 50000;
export const MIN_DURATION_SEC = 3;
export const MAX_DURATION_SEC = 14400; // 4 hours

export function formatCurrency(
  value: number,
  currency: "USD" | "AZN" = "USD",
): string {
  const safe = Number.isFinite(value) ? value : 0;
  const formatted = safe.toLocaleString("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
  return currency === "AZN" ? `₼${formatted}` : `$${formatted}`;
}

export function formatDurationClock(totalSeconds: number): string {
  const clamped = Math.max(0, Math.floor(totalSeconds));
  const hours = Math.floor(clamped / 3600);
  const mins = Math.floor((clamped % 3600) / 60);
  const secs = clamped % 60;
  const hh = String(hours).padStart(2, "0");
  const mm = String(mins).padStart(2, "0");
  const ss = String(secs).padStart(2, "0");
  return `${hh}:${mm}:${ss}`;
}

export function formatShortCountdown(remainingMs: number): string {
  const secs = Math.max(0, Math.ceil(remainingMs / 1000));
  if (secs < 60) {
    return `00:${String(secs).padStart(2, "0")}`;
  }
  const mins = Math.floor(secs / 60);
  const rem = secs % 60;
  if (mins < 60) {
    return `${String(mins).padStart(2, "0")}:${String(rem).padStart(2, "0")}`;
  }
  return formatDurationClock(secs);
}

export function clampTradeAmount(amount: number, maxBalance: number): number {
  if (!Number.isFinite(amount) || amount < MIN_TRADE_AMOUNT) {
    return MIN_TRADE_AMOUNT;
  }
  const upper = Math.max(
    MIN_TRADE_AMOUNT,
    Math.min(MAX_TRADE_AMOUNT, maxBalance),
  );
  return Math.round(Math.min(amount, upper) * 100) / 100;
}

export function parseAmountInput(raw: string): number {
  const cleaned = raw.replace(/[^0-9.]/g, "");
  const parts = cleaned.split(".");
  const normalized =
    parts.length > 2 ? `${parts[0]}.${parts.slice(1).join("")}` : cleaned;
  const num = Number.parseFloat(normalized);
  if (!Number.isFinite(num)) {
    return 0;
  }
  return Math.round(num * 100) / 100;
}

export function calculatePayout(
  amount: number,
  payoutPercent: number,
): { payoutTotal: number; netProfit: number } {
  const safeAmount = Math.max(0, Number.isFinite(amount) ? amount : 0);
  const safePercent = Math.max(
    0,
    Number.isFinite(payoutPercent) ? payoutPercent : 0,
  );
  const netProfit = Math.round(safeAmount * (safePercent / 100) * 100) / 100;
  const payoutTotal = Math.round((safeAmount + netProfit) * 100) / 100;
  return { payoutTotal, netProfit };
}

export function resolveTradeOutcome(
  direction: TradeDirection,
  entryPrice: number,
  closePrice: number,
): TradeOutcome {
  const diff = closePrice - entryPrice;
  if (Math.abs(diff) < 1e-9) {
    return "neutral";
  }
  if (direction === "buy") {
    return diff > 0 ? "win" : "loss";
  }
  return diff < 0 ? "win" : "loss";
}

export function computeSettlement(
  amount: number,
  payoutPercent: number,
  outcome: TradeOutcome,
): { payoutAmount: number; profitAmount: number; balanceDelta: number } {
  if (outcome === "win") {
    const { payoutTotal, netProfit } = calculatePayout(amount, payoutPercent);
    return {
      payoutAmount: payoutTotal,
      profitAmount: netProfit,
      balanceDelta: payoutTotal,
    };
  }
  if (outcome === "neutral") {
    return {
      payoutAmount: amount,
      profitAmount: 0,
      balanceDelta: amount,
    };
  }
  return {
    payoutAmount: 0,
    profitAmount: 0,
    balanceDelta: 0,
  };
}

export function transitionTradingState(
  current: TradingMachineState,
  event:
    | "HOVER_BUY"
    | "HOVER_SELL"
    | "LEAVE_HOVER"
    | "OPEN_TRADE"
    | "ENTER_ACTIVE"
    | "EXPIRING"
    | "CLOSE_WIN"
    | "CLOSE_LOSS"
    | "CLOSE_NEUTRAL"
    | "RESET_IDLE",
): TradingMachineState {
  switch (event) {
    case "HOVER_BUY":
      return current === "idle" ||
        current === "hoverSell" ||
        current.startsWith("closed")
        ? "hoverBuy"
        : current;
    case "HOVER_SELL":
      return current === "idle" ||
        current === "hoverBuy" ||
        current.startsWith("closed")
        ? "hoverSell"
        : current;
    case "LEAVE_HOVER":
      return current === "hoverBuy" || current === "hoverSell"
        ? "idle"
        : current;
    case "OPEN_TRADE":
      return "opening";
    case "ENTER_ACTIVE":
      return "active";
    case "EXPIRING":
      return "expiring";
    case "CLOSE_WIN":
      return "closedWin";
    case "CLOSE_LOSS":
      return "closedLoss";
    case "CLOSE_NEUTRAL":
      return "closedNeutral";
    case "RESET_IDLE":
      return "idle";
    default:
      return current;
  }
}

export function filterAndSortAssets(
  assets: SampleAsset[],
  options: {
    category: AssetCategory;
    query: string;
    favorites: Set<string>;
    sortBy: "payout_desc" | "payout_asc" | "name_asc";
  },
): SampleAsset[] {
  const q = options.query.trim().toLowerCase();
  const filtered = assets.filter((asset) => {
    if (options.category === "favorites") {
      if (!options.favorites.has(asset.id)) return false;
    } else if (options.category !== "schedule") {
      if (asset.category !== options.category) return false;
    }
    if (!q) return true;
    return (
      asset.symbol.toLowerCase().includes(q) ||
      asset.displayName.toLowerCase().includes(q)
    );
  });

  return [...filtered].sort((a, b) => {
    if (options.sortBy === "payout_desc") {
      return (
        b.payoutPercent - a.payoutPercent || a.symbol.localeCompare(b.symbol)
      );
    }
    if (options.sortBy === "payout_asc") {
      return (
        a.payoutPercent - b.payoutPercent || a.symbol.localeCompare(b.symbol)
      );
    }
    return a.symbol.localeCompare(b.symbol);
  });
}

export function groupClosedTradesByDate(
  trades: SimulatedTrade[],
): Array<{ dateLabel: string; items: SimulatedTrade[] }> {
  const map = new Map<string, SimulatedTrade[]>();
  for (const t of trades) {
    if (t.status !== "closed") continue;
    const key = t.dateGroup || "Bu gün";
    const list = map.get(key) ?? [];
    list.push(t);
    map.set(key, list);
  }
  return Array.from(map.entries()).map(([dateLabel, items]) => ({
    dateLabel,
    items,
  }));
}

export function interpolateBalance(
  from: number,
  to: number,
  progress: number,
): number {
  const t = Math.max(0, Math.min(1, progress));
  const eased = 1 - Math.pow(1 - t, 3);
  return Math.round((from + (to - from) * eased) * 100) / 100;
}
