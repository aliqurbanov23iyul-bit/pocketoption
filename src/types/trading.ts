export type LeftNavSection =
  "trading" | "finance" | "profile" | "market" | "activities" | "chat" | "help";

export type RightDrawerSection =
  "trades" | "signals" | "social" | "express" | "pending";

export type ChartType = "line" | "candles" | "bars" | "heikin_ashi";

export type TimeframeId =
  | "S1"
  | "S5"
  | "S10"
  | "S15"
  | "S30"
  | "M1"
  | "M2"
  | "M3"
  | "M5"
  | "M10"
  | "M15"
  | "M30"
  | "H1"
  | "H4"
  | "D1";

export type TradeDirection = "buy" | "sell";

export type TradeOutcome = "win" | "loss" | "neutral";

export type TradingMachineState =
  | "idle"
  | "hoverBuy"
  | "hoverSell"
  | "opening"
  | "active"
  | "expiring"
  | "closedWin"
  | "closedLoss"
  | "closedNeutral";

export type AssetCategory =
  | "currencies"
  | "crypto"
  | "commodities"
  | "stocks"
  | "indices"
  | "favorites"
  | "schedule";

export interface SampleAsset {
  id: string;
  symbol: string;
  displayName: string;
  category: Exclude<AssetCategory, "favorites" | "schedule">;
  payoutPercent: number;
  basePrice: number;
  decimals: number;
  pipStep: number;
  baseCode: string;
  quoteCode: string;
  isFavorite?: boolean;
  scheduleHours: string;
}

export interface OHLCBar {
  time: number; // unix seconds
  open: number;
  high: number;
  low: number;
  close: number;
}

export interface SimulatedTrade {
  groupId?: string;
  count?: number;
  id: string;
  assetId: string;
  assetSymbol: string;
  direction: TradeDirection;
  amount: number;
  payoutPercent: number;
  entryPrice: number;
  closePrice?: number;
  openedAt: number; // performance.now() ms
  openedClockLabel: string;
  durationSec: number;
  deadlineAt: number; // performance.now() ms
  status: "active" | "closed";
  outcome?: TradeOutcome;
  payoutAmount?: number;
  profitAmount?: number;
  dateGroup?: string;
}

export interface TradeToastMessage {
  count?: number;
  id: string;
  variant: "opening" | "win" | "loss" | "neutral";
  assetSymbol: string;
  direction: TradeDirection;
  amount: number;
  payoutAmount?: number;
  profitAmount?: number;
  timestamp: number;
}

export interface IndicatorDefinition {
  id: string;
  name: string;
  shortName: string;
  category: "trend" | "oscillator" | "volatility";
  placement: "overlay" | "subpane";
  iconKey: string;
  defaultPeriod: number;
  defaultColor: string;
}

export interface ActiveIndicator {
  instanceId: string;
  indicatorId: string;
  name: string;
  shortName: string;
  placement: "overlay" | "subpane";
  period: number;
  color: string;
  visible: boolean;
}

export type DrawingToolType =
  | "horizontal"
  | "vertical"
  | "ray"
  | "trend"
  | "parallel"
  | "rectangle"
  | "pitchfork"
  | "fibonacci_fan"
  | "fibonacci"
  | "crosshair";

export interface ChartDrawing {
  id: string;
  tool: DrawingToolType;
  label: string;
  color: string;
  thickness: number;
  p1: { xRatio: number; price: number };
  p2: { xRatio: number; price: number };
}

export interface ChartSettings {
  showGrid: boolean;
  snapGrid?: boolean;
  showArea: boolean;
  showTimer: boolean;
  autoScroll: boolean;
  showSentiment: boolean;
  bullColor: string;
  bearColor: string;
  layoutMode: "1x1" | "2v" | "2h" | "2x2" | "3top" | "3bottom" | "3left" | "3right" | "3v" | "4top" | "4bottom" | "4left" | "4right";
}

export interface AppNotification {
  id: string;
  title: string;
  description: string;
  time: string;
  type: "info" | "success" | "warning";
  read: boolean;
}

export interface SampleSignal {
  id: string;
  assetSymbol: string;
  timeframe: TimeframeId;
  direction: TradeDirection;
  strength: number; // 1 to 3
  timeAgo: string;
  note: string;
}

export interface SamplePendingOrder {
  id: string;
  assetSymbol: string;
  mode: "time" | "price";
  targetLabel: string;
  durationLabel: string;
  amount: number;
  direction: TradeDirection;
  payoutPercent: number;
}
