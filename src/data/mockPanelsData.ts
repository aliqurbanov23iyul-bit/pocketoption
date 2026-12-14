import type {
  AppNotification,
  SamplePendingOrder,
  SampleSignal,
  SimulatedTrade,
} from "../types/trading";

export const INITIAL_CLOSED_TRADES: SimulatedTrade[] = [
  {
    id: "seed-closed-1",
    assetId: "sample-aud-chf",
    assetSymbol: "AUD/CHF",
    direction: "buy",
    amount: 10,
    payoutPercent: 72,
    entryPrice: 0.57505,
    closePrice: 0.57574,
    openedAt: 0,
    openedClockLabel: "15:42:41",
    durationSec: 15,
    deadlineAt: 0,
    status: "closed",
    outcome: "win",
    payoutAmount: 17.2,
    profitAmount: 7.2,
    dateGroup: "Bu gün (Nümunə)",
  },
  {
    id: "seed-closed-2",
    assetId: "sample-eur-usd",
    assetSymbol: "EUR/USD",
    direction: "sell",
    amount: 25,
    payoutPercent: 92,
    entryPrice: 1.08445,
    closePrice: 1.08482,
    openedAt: 0,
    openedClockLabel: "15:36:12",
    durationSec: 30,
    deadlineAt: 0,
    status: "closed",
    outcome: "loss",
    payoutAmount: 0,
    profitAmount: 0,
    dateGroup: "Bu gün (Nümunə)",
  },
  {
    id: "seed-closed-3",
    assetId: "sample-btc-usd",
    assetSymbol: "BTC/USD",
    direction: "buy",
    amount: 50,
    payoutPercent: 86,
    entryPrice: 92410.0,
    closePrice: 92485.0,
    openedAt: 0,
    openedClockLabel: "14:58:04",
    durationSec: 60,
    deadlineAt: 0,
    status: "closed",
    outcome: "win",
    payoutAmount: 93.0,
    profitAmount: 43.0,
    dateGroup: "Dünən (Nümunə)",
  },
];

export const INITIAL_NOTIFICATIONS: AppNotification[] = [
  {
    id: "notif-1",
    title: "Simulyasiya rejimi aktivdir",
    description:
      "Bütün əməliyyatlar simulyatorda nümayiş məqsədilə icra olunur.",
    time: "İndi",
    type: "info",
    read: false,
  },
  {
    id: "notif-2",
    title: "Nümunə qrafik yeniləndi",
    description:
      "Xətt, Şamlar, Barlar və Heikin Ashi rejimləri qrafik panelində aktivdir.",
    time: "4 dəq əvvəl",
    type: "success",
    read: false,
  },
  {
    id: "notif-3",
    title: "Qısayollar deaktivdir",
    description:
      'Klaviatura qısayollarını sağ menyudakı "Qısayollar" bölməsindən aktivləşdirə bilərsiniz.',
    time: "18 dəq əvvəl",
    type: "warning",
    read: true,
  },
];

export const SAMPLE_SIGNALS: SampleSignal[] = [
  {
    id: "sig-1",
    assetSymbol: "EUR/USD",
    timeframe: "M1",
    direction: "buy",
    strength: 3,
    timeAgo: "1 dəq əvvəl",
    note: "Nümunə impuls siqnalı",
  },
  {
    id: "sig-2",
    assetSymbol: "AUD/CHF",
    timeframe: "M5",
    direction: "sell",
    strength: 2,
    timeAgo: "3 dəq əvvəl",
    note: "Nümunə müqavimət zonası",
  },
  {
    id: "sig-3",
    assetSymbol: "BTC/USD",
    timeframe: "M15",
    direction: "buy",
    strength: 3,
    timeAgo: "7 dəq əvvəl",
    note: "Nümunə trend davamı",
  },
  {
    id: "sig-4",
    assetSymbol: "GBP/USD",
    timeframe: "S30",
    direction: "sell",
    strength: 1,
    timeAgo: "12 dəq əvvəl",
    note: "Nümunə qısamüddətli korreksiya",
  },
];

export const SAMPLE_PENDING_ORDERS: SamplePendingOrder[] = [
  {
    id: "pend-1",
    assetSymbol: "EUR/USD",
    mode: "time",
    targetLabel: "16:00:00 UTC+4",
    durationLabel: "00:01:00",
    amount: 25,
    direction: "buy",
    payoutPercent: 92,
  },
  {
    id: "pend-2",
    assetSymbol: "AUD/CHF",
    mode: "price",
    targetLabel: "0.57620",
    durationLabel: "00:00:30",
    amount: 15,
    direction: "sell",
    payoutPercent: 72,
  },
  {
    id: "pend-3",
    assetSymbol: "BTC/USD",
    mode: "price",
    targetLabel: "92,650.00",
    durationLabel: "00:05:00",
    amount: 50,
    direction: "buy",
    payoutPercent: 86,
  },
];

export const SAMPLE_SOCIAL_TRADERS = [
  {
    id: "soc-1",
    name: "Nümunə Təlimçi #1",
    profitPercent: "+148%",
    winRate: "68%",
    followers: 124,
  },
  {
    id: "soc-2",
    name: "Nümunə Təlimçi #2",
    profitPercent: "+92%",
    winRate: "64%",
    followers: 86,
  },
  {
    id: "soc-3",
    name: "Nümunə Təlimçi #3",
    profitPercent: "+67%",
    winRate: "61%",
    followers: 53,
  },
];

export const SAMPLE_CHAT_MESSAGES = [
  {
    id: "chat-1",
    author: "Moderator (Nümunə)",
    time: "15:30",
    text: "Pocket Option simulyasiya terminalına xoş gəlmisiniz. Suallarınızı burada nəzərdən keçirə bilərsiniz.",
  },
  {
    id: "chat-2",
    author: "İstifadəçi #204",
    time: "15:35",
    text: "Şamlar və Heikin Ashi rejimləri arasında keçid çox rahat işləyir.",
  },
  {
    id: "chat-3",
    author: "İstifadəçi #118",
    time: "15:40",
    text: "Bollinger zolaqları və RSI indikatorlarını test edirəm.",
  },
];
