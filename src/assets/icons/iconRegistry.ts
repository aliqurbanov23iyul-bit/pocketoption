export interface SvgIconSpec {
  viewBox?: string;
  strokeWidth?: number;
  paths: string[];
  circles?: Array<{
    cx: number;
    cy: number;
    r: number;
    fill?: string;
    opacity?: number;
  }>;
  rects?: Array<{
    x: number;
    y: number;
    width: number;
    height: number;
    rx?: number;
  }>;
}

export const ICON_REGISTRY: Record<string, SvgIconSpec> = {
  // Navigation
  "navigation/oxinvo": {
    strokeWidth: 2.2,
    paths: [
      "M12 2L20.5 6.8V17.2L12 22L3.5 17.2V6.8Z",
      "M8.5 14.5L15.5 9.5",
      "M8.5 9.5L11 11.2",
      "M13 12.8L15.5 14.5",
    ],
  },
  "navigation/trading": {
    strokeWidth: 1.6,
    paths: ["M3 3V21H21", "M7 15L11 10.5L14.5 12.5L20.5 5.5"],
  },
  "navigation/finance": {
    strokeWidth: 1.6,
    rects: [{ x: 3, y: 7, width: 18, height: 13, rx: 2 }],
    paths: [
      "M8 7V5.5C8 4 9.8 3 12 3C14.2 3 16 4 16 5.5V7",
      "M3 12Q12 15.5 21 12",
    ],
  },
  "navigation/profile": {
    strokeWidth: 1.6,
    circles: [
      { cx: 12, cy: 12, r: 9.5 },
      { cx: 12, cy: 9.2, r: 3 },
    ],
    paths: ["M6.5 19Q12 12.8 17.5 19"],
  },
  "navigation/market": {
    strokeWidth: 1.6,
    paths: [
      "M4.5 7.5H19.5L20.5 19Q20.5 21 18.5 21H5.5Q3.5 21 3.5 19Z",
      "M8.5 11C8.5 15.5 15.5 15.5 15.5 11",
      "M9 7.5V5.5Q12 2 15 5.5V7.5",
    ],
  },
  "navigation/activities": {
    strokeWidth: 1.6,
    paths: [
      "M20.5 12A8.5 8.5 0 1 1 12 3.5",
      "M16.5 12A4.5 4.5 0 1 1 12 7.5",
      "M12 12L20.5 3.5",
      "M17 3.5V7H20.5",
    ],
  },
  "navigation/chat": {
    strokeWidth: 1.6,
    paths: [
      "M11 16.5H20L18.8 13.5A6.8 6.8 0 1 0 6.2 10.5",
      "M3.5 20.5L4.5 17.5A4.8 4.8 0 1 1 8.5 19.5Z",
    ],
  },
  "navigation/help": {
    strokeWidth: 1.6,
    circles: [{ cx: 12, cy: 12, r: 9.5 }],
    paths: [
      "M9.2 9.2C9.2 6.6 14.8 6.6 14.8 9.2C14.8 11 12 11.4 12 13.5",
      "M12 17H12.1",
    ],
  },
  "navigation/trades": {
    strokeWidth: 1.6,
    paths: [
      "M7 20.5V3.5L3.5 7",
      "M7 3.5L10.5 7",
      "M17 3.5V20.5L13.5 17",
      "M17 20.5L20.5 17",
    ],
  },
  "navigation/signals": {
    strokeWidth: 1.6,
    circles: [{ cx: 12, cy: 10, r: 1.5 }],
    paths: [
      "M12 12V20.5",
      "M8.2 6.5Q4.8 10 8.2 13.5",
      "M15.8 6.5Q19.2 10 15.8 13.5",
      "M5.2 3.8Q0.5 10 5.2 16.2",
      "M18.8 3.8Q23.5 10 18.8 16.2",
    ],
  },
  "navigation/social": {
    strokeWidth: 1.6,
    circles: [
      { cx: 12, cy: 9, r: 2.8 },
      { cx: 4.5, cy: 10.5, r: 1.8 },
      { cx: 19.5, cy: 10.5, r: 1.8 },
    ],
    paths: [
      "M6.5 19Q12 12.2 17.5 19",
      "M2.2 18Q2.5 15 5.2 15",
      "M18.8 15Q21.5 15 21.8 18",
    ],
  },
  "navigation/express": {
    strokeWidth: 1.6,
    circles: [{ cx: 12, cy: 12, r: 9 }],
    paths: ["M13.8 5.5L7.5 13H11.2L10.2 18.5L16.5 10.5H12.8Z"],
  },
  "navigation/pending": {
    strokeWidth: 1.6,
    circles: [{ cx: 12, cy: 12.5, r: 8.5 }],
    paths: ["M12 7.5V12.5L15.5 14.5", "M3.8 4.2L2 6.8", "M20.2 4.2L22 6.8"],
  },
  "navigation/hotkeys": {
    strokeWidth: 1.6,
    rects: [{ x: 2.5, y: 5.5, width: 19, height: 13, rx: 2 }],
    paths: [
      "M6 9.5H6.3",
      "M10 9.5H10.3",
      "M14 9.5H14.3",
      "M18 9.5H18.3",
      "M6 12.5H6.3",
      "M10 12.5H10.3",
      "M14 12.5H14.3",
      "M18 12.5H18.3",
      "M8 15.5H16",
    ],
  },
  "navigation/fullscreen": {
    strokeWidth: 1.6,
    paths: [
      "M3.5 9V3.5H9",
      "M15 3.5H20.5V9",
      "M20.5 15V20.5H15",
      "M9 20.5H3.5V15",
    ],
  },
  "navigation/collapse": {
    strokeWidth: 1.6,
    paths: ["M4.5 12H19.5", "M9.5 7L4.5 12L9.5 17"],
  },
  "navigation/expand": {
    strokeWidth: 1.6,
    paths: ["M4.5 12H19.5", "M14.5 7L19.5 12L14.5 17"],
  },

  // Trading
  "trading/buy": {
    strokeWidth: 2,
    circles: [{ cx: 12, cy: 12, r: 11, fill: "#000000", opacity: 0.14 }],
    paths: ["M7.5 16.5L16.5 7.5", "M8 7.5H16.5V16"],
  },
  "trading/sell": {
    strokeWidth: 2,
    circles: [{ cx: 12, cy: 12, r: 11, fill: "#000000", opacity: 0.14 }],
    paths: ["M7.5 7.5L16.5 16.5", "M8 16.5H16.5V8"],
  },
  "trading/expiry": {
    strokeWidth: 1.6,
    circles: [{ cx: 12, cy: 12, r: 9 }],
    paths: ["M12 6.5V12L15.8 14"],
  },
  "trading/amount": {
    strokeWidth: 1.6,
    circles: [{ cx: 12, cy: 12, r: 9.5 }],
    paths: [
      "M14.8 8.5C10.5 6.8 8 10.6 12 12C16 13.4 13.5 17.2 9.2 15.5",
      "M12 5.5V7.5",
      "M12 16.5V18.5",
    ],
  },
  "trading/double-up": {
    strokeWidth: 1.6,
    paths: ["M5.5 13L12 6.5L18.5 13", "M5.5 18.5L12 12L18.5 18.5"],
  },
  "trading/rollover": {
    strokeWidth: 1.6,
    paths: ["M5.5 5.5L12 12L5.5 18.5", "M12 5.5L18.5 12L12 18.5"],
  },
  "trading/favorite": {
    strokeWidth: 1.6,
    paths: [
      "M12 2.8L14.8 8.6L21.2 9.5L16.6 14L17.7 20.4L12 17.4L6.3 20.4L7.4 14L2.8 9.5L9.2 8.6Z",
    ],
  },
  "trading/calculator": {
    strokeWidth: 1.6,
    rects: [
      { x: 5, y: 2.5, width: 14, height: 19, rx: 2 },
      { x: 8, y: 5.5, width: 8, height: 3.8, rx: 0.8 },
    ],
    paths: [
      "M9 13H9.3",
      "M12 13H12.3",
      "M15 13H15.3",
      "M9 17H9.3",
      "M12 17H12.3",
      "M15 17H15.3",
    ],
  },
  "trading/backspace": {
    strokeWidth: 1.6,
    paths: [
      "M9 5.5H21V18.5H9L2.5 12Z",
      "M12.5 9.2L17.5 14.8",
      "M17.5 9.2L12.5 14.8",
    ],
  },
  "trading/commodities": {
    strokeWidth: 1.6,
    paths: [
      "M4 14H10.5L12.5 19.5H2.5Z",
      "M13.5 14H20L21.5 19.5H11.5",
      "M9 5.5H15L17 11H7Z",
    ],
  },
  "trading/indices": {
    strokeWidth: 1.6,
    paths: [
      "M3.5 20V11.5H7.2V20Z",
      "M10.2 20V4.5H13.8V20Z",
      "M16.8 20V8.5H20.5V20Z",
    ],
  },
  "trading/stocks": {
    strokeWidth: 1.6,
    paths: ["M3.5 18L9 10.5L13 14.2L20.5 5.5", "M15.5 5.5H20.5V10.5"],
  },
  "trading/crypto": {
    strokeWidth: 1.6,
    circles: [{ cx: 12, cy: 12, r: 9 }],
    paths: [
      "M9.2 7.5V16.5H13.2C17.2 16.5 17.2 12 13.2 12H9.2",
      "M9.2 7.5H13C16.5 7.5 16.5 12 13 12",
      "M11.2 5.5V7.5",
      "M11.2 16.5V18.5",
    ],
  },

  // Chart
  "chart/chart-line": {
    strokeWidth: 1.6,
    paths: ["M3 16L8.2 10.5L12 13.2L20.5 4.5", "M3 20H21"],
  },
  "chart/chart-candles": {
    strokeWidth: 1.6,
    rects: [
      { x: 4.5, y: 9, width: 4.8, height: 8.5, rx: 0.8 },
      { x: 14.7, y: 5.5, width: 4.8, height: 9.5, rx: 0.8 },
    ],
    paths: ["M6.9 5V9", "M6.9 17.5V20.5", "M17.1 2.5V5.5", "M17.1 15V19"],
  },
  "chart/chart-bars": {
    strokeWidth: 1.6,
    paths: [
      "M5.5 7V19.5",
      "M2.5 15H5.5",
      "M5.5 10H8.5",
      "M12 3V17.5",
      "M9 6.5H12",
      "M12 13H15",
      "M18.5 5.5V20.5",
      "M15.5 16.5H18.5",
      "M18.5 9.5H21.5",
    ],
  },
  "chart/heikin-ashi": {
    strokeWidth: 1.6,
    rects: [
      { x: 4, y: 4.5, width: 3.6, height: 7.5, rx: 0.5 },
      { x: 10.2, y: 9, width: 3.6, height: 7, rx: 0.5 },
      { x: 16.4, y: 12.5, width: 3.6, height: 7, rx: 0.5 },
    ],
    paths: [
      "M5.8 2.5V4.5",
      "M5.8 12V14.5",
      "M12 7V9",
      "M12 16V18.5",
      "M18.2 10.5V12.5",
      "M18.2 19.5V21.5",
    ],
  },
  "chart/indicators": {
    strokeWidth: 1.6,
    circles: [
      { cx: 16, cy: 7.5, r: 2.3 },
      { cx: 8, cy: 16.5, r: 2.3 },
    ],
    paths: ["M3 7.5H13.5", "M18.5 7.5H21", "M3 16.5H5.5", "M10.5 16.5H21"],
  },
  "chart/drawing": {
    strokeWidth: 1.6,
    circles: [{ cx: 12, cy: 5.2, r: 2 }],
    paths: ["M11 7.2L4.5 20.5", "M13 7.2L19.5 20.5", "M5 12.5Q12 19.5 19 12.5"],
  },
  "chart/layout": {
    strokeWidth: 1.6,
    rects: [{ x: 3.5, y: 3.5, width: 17, height: 17, rx: 2 }],
    paths: ["M12.8 3.5V20.5", "M12.8 12H20.5"],
  },
  "chart/expiration-flag": {
    strokeWidth: 1.6,
    paths: ["M5.5 21.5V3.5H19.5L16.5 7.5L19.5 11.5H5.5"],
  },
  "chart/horizontal": {
    strokeWidth: 1.6,
    paths: ["M2.5 12H21.5"],
  },
  "chart/vertical": {
    strokeWidth: 1.6,
    paths: ["M12 2.5V21.5"],
  },
  "chart/ray": {
    strokeWidth: 1.6,
    circles: [{ cx: 5, cy: 18.5, r: 1.5 }],
    paths: ["M6.2 17.3L21 3.5"],
  },
  "chart/trend": {
    strokeWidth: 1.6,
    circles: [
      { cx: 5, cy: 18, r: 1.5 },
      { cx: 19, cy: 6, r: 1.5 },
    ],
    paths: ["M6.2 16.9L17.8 7.1"],
  },
  "chart/parallel": {
    strokeWidth: 1.6,
    paths: ["M3 14.5L15.5 3.5", "M8.5 20.5L21 9.5"],
  },
  "chart/rectangle": {
    strokeWidth: 1.6,
    rects: [{ x: 3.5, y: 5.5, width: 17, height: 13, rx: 1 }],
    paths: [],
  },
  "chart/pitchfork": {
    strokeWidth: 1.6,
    paths: [
      "M3.5 20.5L19.5 4.5",
      "M4.5 12L12 19.5",
      "M4.5 12L14 2.5",
      "M12 19.5L21.5 10",
    ],
  },
  "chart/fibonacci-fan": {
    strokeWidth: 1.6,
    paths: ["M3.5 20.5L19.5 3.5", "M3.5 20.5L20.5 11", "M3.5 20.5H21"],
  },
  "chart/fibonacci": {
    strokeWidth: 1.6,
    paths: ["M3 4.5H21", "M3 9H21", "M3 12.5H21", "M3 16.5H21", "M3 20H21"],
  },
  "chart/crosshair": {
    strokeWidth: 1.6,
    rects: [{ x: 8.5, y: 8.5, width: 7, height: 7, rx: 0.5 }],
    paths: ["M2.5 12H21.5", "M12 2.5V21.5"],
  },

  // Indicators (31 items)
  "indicators/accelerator-oscillator": {
    strokeWidth: 1.45,
    paths: [
      "M2 12L6 16L10 18L14 14L18 10L22 7",
      "M5 13V18",
      "M9 13V17",
      "M15 13V8",
      "M19 13V7",
    ],
  },
  "indicators/adx": {
    strokeWidth: 1.45,
    paths: ["M2 17L7 15L12 10L17 6L22 8", "M2 12L7 8L12 9L17 13L22 16"],
  },
  "indicators/alligator": {
    strokeWidth: 1.45,
    paths: ["M2 17L7 12L12 7L17 8L22 14", "M2 10L7 8L12 12L17 16L22 15"],
  },
  "indicators/aroon": {
    strokeWidth: 1.45,
    paths: ["M2 14L7 7L12 9L17 16L22 18", "M2 8L7 12L12 16L17 14L22 10"],
  },
  "indicators/atr": {
    strokeWidth: 1.45,
    paths: ["M2 7L7 7L12 14L17 18L22 13", "M2 12L7 15L12 15L17 10L22 8"],
  },
  "indicators/awesome-oscillator": {
    strokeWidth: 1.45,
    paths: [
      "M2 7L7 13L12 18L17 13L22 7",
      "M6 13V16",
      "M10 13V18",
      "M16 13V9",
      "M20 13V7",
    ],
  },
  "indicators/bears-power": {
    strokeWidth: 1.45,
    paths: ["M2 10L7 17L12 14L17 7L22 9", "M7 13V18", "M11 13V16", "M17 13V7"],
  },
  "indicators/bollinger-bands": {
    strokeWidth: 1.45,
    paths: ["M2 16L7 17L12 10L17 6L22 14", "M2 4.5H22", "M2 19.5H22"],
  },
  "indicators/bollinger-width": {
    strokeWidth: 1.45,
    paths: ["M2 18L7 12L12 6L17 13L22 18", "M2 10L7 9L12 14L17 15L22 10"],
  },
  "indicators/bulls-power": {
    strokeWidth: 1.45,
    paths: ["M2 14L7 7L12 12L17 18L22 12", "M7 13V7", "M13 13V17", "M17 13V18"],
  },
  "indicators/cci": {
    strokeWidth: 1.45,
    paths: ["M2 9L6 6L12 17L18 9L22 6", "M2 11L7 15L12 12L17 8L22 12"],
  },
  "indicators/donchian": {
    strokeWidth: 1.45,
    paths: ["M2 7L7 12L12 17L17 9L22 8", "M2 4.5H22", "M2 19.5H22"],
  },
  "indicators/demarker": {
    strokeWidth: 1.45,
    paths: ["M2 9L7 17L12 12L17 6L22 15", "M2 16L7 12L12 8L17 14L22 14"],
  },
  "indicators/envelopes": {
    strokeWidth: 1.45,
    paths: ["M2 15L6 17L12 7L18 15L22 17", "M2 4.5H22", "M2 19.5H22"],
  },
  "indicators/fractal": {
    strokeWidth: 1.45,
    paths: ["M2 17L7 10L12 7L17 16L22 12", "M2 11L7 8L12 14L17 10L22 8"],
  },
  "indicators/fractal-chaos": {
    strokeWidth: 1.45,
    paths: ["M2 15L7 7L12 14L17 17L22 7", "M2 4.5H22", "M2 19.5H22"],
  },
  "indicators/ichimoku": {
    strokeWidth: 1.45,
    paths: ["M2 10L6 7L12 17L18 8L22 9", "M2 9L7 15L12 11L17 8L22 16"],
  },
  "indicators/keltner": {
    strokeWidth: 1.45,
    paths: ["M2 6L7 14L12 16L17 7L22 16", "M2 4.5H22", "M2 19.5H22"],
  },
  "indicators/macd": {
    strokeWidth: 1.45,
    paths: [
      "M2 8L7 17L12 9L17 11L22 17",
      "M4 13V9",
      "M8 13V18",
      "M14 13V11",
      "M19 13V8",
    ],
  },
  "indicators/momentum": {
    strokeWidth: 1.45,
    paths: ["M2 13L6 17L12 6L18 18L22 12", "M2 15L7 9L12 14L17 12L22 8"],
  },
  "indicators/moving-average": {
    strokeWidth: 1.45,
    paths: ["M2 17L5 16L9 7L15 17L22 6"],
  },
  "indicators/osma": {
    strokeWidth: 1.45,
    paths: [
      "M2 17L7 7L12 16L17 11L22 9",
      "M4 13V18",
      "M10 13V8",
      "M16 13V15",
      "M20 13V18",
    ],
  },
  "indicators/parabolic-sar": {
    strokeWidth: 1.45,
    circles: [
      { cx: 3.5, cy: 5.5, r: 1 },
      { cx: 7, cy: 6.2, r: 1 },
      { cx: 10.5, cy: 8, r: 1 },
      { cx: 14, cy: 10.8, r: 1 },
      { cx: 17.5, cy: 14.5, r: 1 },
      { cx: 21, cy: 18.5, r: 1 },
    ],
    paths: [],
  },
  "indicators/rsi": {
    strokeWidth: 1.45,
    paths: ["M2 7H4.5L8 17H10.5L14 7H16.5L20 17H22", "M2 4.5H22", "M2 19.5H22"],
  },
  "indicators/rate-of-change": {
    strokeWidth: 1.45,
    paths: ["M2 7L7 17L12 7L17 17L22 11", "M2 15L8 9L14 15L20 9L22 9"],
  },
  "indicators/schaff": {
    strokeWidth: 1.45,
    paths: ["M2 11L5 17L10 7L16 18L22 6", "M2 16L7 9L13 15L19 8L22 13"],
  },
  "indicators/stochastic": {
    strokeWidth: 1.45,
    paths: ["M2 17L8 7L14 18L20 6L22 9", "M2 13L6 8L10 16L16 8L22 16"],
  },
  "indicators/supertrend": {
    strokeWidth: 1.45,
    paths: ["M2 17L7 7L12 17L18 6L22 16", "M2 4.5H22", "M2 19.5H22"],
  },
  "indicators/vortex": {
    strokeWidth: 1.45,
    paths: ["M2 14L5 7L10 18L16 6L22 17", "M2 8L7 15L12 8L17 16L22 9"],
  },
  "indicators/williams-r": {
    strokeWidth: 1.45,
    paths: ["M2 8L7 17L13 6L19 17L22 11", "M2 10L6 16L11 8L16 16L22 9"],
  },
  "indicators/zigzag": {
    strokeWidth: 1.45,
    paths: ["M2.5 18L7.2 5.5L12 16L17 4.5L21.5 13"],
  },

  // Finance
  "finance/wallet": {
    strokeWidth: 1.6,
    rects: [{ x: 3, y: 6.5, width: 18, height: 14, rx: 2 }],
    paths: ["M4.5 6.5L16.5 2.5V6.5", "M21 11.5H15.5V15.5H21"],
  },
  "finance/deposit": {
    strokeWidth: 1.6,
    paths: [
      "M3.5 15.5V20.5H20.5V15.5",
      "M12 3V16",
      "M7.5 11.5L12 16L16.5 11.5",
    ],
  },
  "finance/withdraw": {
    strokeWidth: 1.6,
    paths: ["M3.5 15.5V20.5H20.5V15.5", "M12 16V3", "M7.5 7.5L12 3L16.5 7.5"],
  },
  "finance/cashback": {
    strokeWidth: 1.6,
    paths: [
      "M4 10.5A8 8 0 1 1 5.5 17",
      "M4 4.5V10.5H10",
      "M14 9Q9.5 7.5 11.5 12Q15.5 14 11 16",
    ],
  },
  "finance/history": {
    strokeWidth: 1.6,
    paths: [
      "M3.5 12A8.5 8.5 0 1 1 6.2 18.2",
      "M3.5 6.5V12H9",
      "M12 7.5V12L15.8 14.5",
    ],
  },
  "finance/promo": {
    strokeWidth: 1.6,
    rects: [{ x: 2.5, y: 5.5, width: 19, height: 13, rx: 2 }],
    paths: ["M8 16L16 8", "M8.5 9H8.8", "M15.2 15H15.5"],
  },
  "finance/currency": {
    strokeWidth: 1.6,
    paths: ["M3.5 7.5H20.5L16.8 3.8", "M20.5 16.5H3.5L7.2 20.2"],
  },
  "finance/vault": {
    strokeWidth: 1.6,
    rects: [{ x: 2.5, y: 3.5, width: 19, height: 17, rx: 2 }],
    circles: [{ cx: 11, cy: 12, r: 4.5 }],
    paths: ["M18 10V14", "M11 9.5V14.5", "M8.5 12H13.5"],
  },

  // Profile
  "profile/avatar": {
    strokeWidth: 1.6,
    circles: [{ cx: 12, cy: 9, r: 3.2 }],
    paths: ["M6 19.5Q12 11.5 18 19.5"],
  },
  "profile/security": {
    strokeWidth: 1.6,
    paths: [
      "M12 2.5L20.5 6.2Q20.5 16.5 12 21.5Q3.5 16.5 3.5 6.2Z",
      "M8.2 12L11 14.8L15.8 9.2",
    ],
  },
  "profile/loyalty": {
    strokeWidth: 1.6,
    paths: [
      "M2.5 8.5L7 3.5H17L21.5 8.5L12 20.5Z",
      "M2.5 8.5H21.5",
      "M7.5 8.5L12 20.5L16.5 8.5",
    ],
  },
  "profile/friends": {
    strokeWidth: 1.6,
    circles: [{ cx: 8.5, cy: 8.5, r: 3.8 }],
    paths: ["M2.5 20Q8.5 9.5 14.5 20", "M16 11.5H21.5", "M18.8 8.8V14.2"],
  },
  "profile/trophy": {
    strokeWidth: 1.6,
    paths: [
      "M7.5 3.5H16.5V10Q12 19 7.5 10Z",
      "M7.5 5.5H3Q3 12 7.5 12",
      "M16.5 5.5H21Q21 12 16.5 12",
      "M12 15V20.5",
      "M7.5 20.5H16.5",
    ],
  },
  "profile/tasks": {
    strokeWidth: 1.6,
    rects: [{ x: 4.5, y: 3, width: 15, height: 18, rx: 2 }],
    paths: ["M8 8.5L10 10.5L15 6", "M8 14H16", "M8 17H13"],
  },
  "profile/gift": {
    strokeWidth: 1.6,
    rects: [{ x: 3.5, y: 8.5, width: 17, height: 4.5, rx: 1.2 }],
    paths: [
      "M5.5 13V20.5H18.5V13",
      "M12 8.5V20.5",
      "M12 8.5C5.5 9 6.5 1 12 8.5C17.5 1 18.5 9 12 8.5",
    ],
  },
  "profile/support": {
    strokeWidth: 1.6,
    paths: [
      "M3.5 14V11A8.5 8.5 0 0 1 20.5 11V17H16.8V11H20.5",
      "M3.5 11H7.2V17H3.5Z",
      "M18.5 17Q18.5 21.5 12 20.5",
    ],
  },
  "profile/guide": {
    strokeWidth: 1.6,
    paths: [
      "M12 6.2Q7.2 3.5 2.8 5.2V18.8Q7.2 17 12 19.8Q16.8 17 21.2 18.8V5.2Q16.8 3.5 12 6.2V19.8",
    ],
  },
  "profile/logout": {
    strokeWidth: 1.6,
    paths: ["M10 3.5H4.5V20.5H10", "M9 12H21L16.5 7.5", "M21 12L16.5 16.5"],
  },

  // Settings & Controls
  "settings/settings": {
    strokeWidth: 1.6,
    circles: [{ cx: 12, cy: 12, r: 3.2 }],
    paths: [
      "M12 2.5V5",
      "M12 19V21.5",
      "M4.9 4.9L6.8 6.8",
      "M17.2 17.2L19.1 19.1",
      "M2.5 12H5",
      "M19 12H21.5",
      "M4.9 19.1L6.8 17.2",
      "M17.2 6.8L19.1 4.9",
    ],
  },
  "settings/search": {
    strokeWidth: 1.6,
    circles: [{ cx: 10.5, cy: 10.5, r: 6.8 }],
    paths: ["M15.5 15.5L21 21"],
  },
  "settings/more": {
    strokeWidth: 1.6,
    circles: [
      { cx: 5.5, cy: 12, r: 1.2 },
      { cx: 12, cy: 12, r: 1.2 },
      { cx: 18.5, cy: 12, r: 1.2 },
    ],
    paths: [],
  },
  "settings/refresh": {
    strokeWidth: 1.6,
    paths: [
      "M4.2 10A8 8 0 0 1 18.8 7.2L20.8 10",
      "M20.8 4.5V10H15.2",
      "M19.8 14A8 8 0 0 1 5.2 16.8L3.2 14",
      "M3.2 19.5V14H8.8",
    ],
  },
  "settings/close": {
    strokeWidth: 1.6,
    paths: ["M5.5 5.5L18.5 18.5", "M18.5 5.5L5.5 18.5"],
  },
  "settings/plus": {
    strokeWidth: 1.6,
    paths: ["M4 12H20", "M12 4V20"],
  },
  "settings/minus": {
    strokeWidth: 1.6,
    paths: ["M4 12H20"],
  },
  "settings/down": {
    strokeWidth: 1.6,
    paths: ["M5.5 9L12 15.5L18.5 9"],
  },
  "settings/up": {
    strokeWidth: 1.6,
    paths: ["M5.5 15L12 8.5L18.5 15"],
  },
  "settings/sound": {
    strokeWidth: 1.6,
    paths: [
      "M3.5 9.2H7.5L13 4.5V19.5L7.5 14.8H3.5Z",
      "M16 9Q18.8 12 16 15",
      "M18.8 6.2Q23.5 12 18.8 17.8",
    ],
  },
  "settings/mute": {
    strokeWidth: 1.6,
    paths: [
      "M3.5 9.2H7.5L13 4.5V19.5L7.5 14.8H3.5Z",
      "M16.2 9.2L21.2 14.8",
      "M21.2 9.2L16.2 14.8",
    ],
  },
  "settings/list": {
    strokeWidth: 1.6,
    paths: [
      "M3.5 5.5H5.2",
      "M9 5.5H20.5",
      "M3.5 12H5.2",
      "M9 12H20.5",
      "M3.5 18.5H5.2",
      "M9 18.5H20.5",
    ],
  },
  "settings/edit": {
    strokeWidth: 1.6,
    paths: ["M4.5 16L16.8 3.8L20.2 7.2L8 19.5L3.5 20.5Z", "M14 6.5L17.5 10"],
  },
  "settings/delete": {
    strokeWidth: 1.6,
    paths: [
      "M3.5 6.5H20.5",
      "M9 3.5H15",
      "M6.2 6.5L7.2 20.5H16.8L17.8 6.5",
      "M10 10.5V17",
      "M14 10.5V17",
    ],
  },
  "settings/sort": {
    strokeWidth: 1.6,
    paths: ["M7.2 19.5V4.5L3.8 8", "M16.8 4.5V19.5L20.2 16"],
  },
  "settings/send": {
    strokeWidth: 1.6,
    paths: ["M2.5 10.2L21 3.5L14.5 21L10.8 13.8Z", "M10.8 13.8L21 3.5"],
  },

  // Notifications
  "notifications/bell": {
    strokeWidth: 2,
    paths: [
      "M4.5 17Q6.5 15 6.5 10A5.5 5.5 0 0 1 17.5 10Q17.5 15 19.5 17Z",
      "M10 20Q12 22.5 14 20",
      "M12 2.5V4.5",
    ],
  },
  "notifications/success": {
    strokeWidth: 1.8,
    circles: [{ cx: 12, cy: 12, r: 9.5 }],
    paths: ["M7.5 12L10.8 15.2L16.5 9"],
  },
  "notifications/loss": {
    strokeWidth: 1.8,
    circles: [{ cx: 12, cy: 12, r: 9.5 }],
    paths: ["M8.5 8.5L15.5 15.5", "M15.5 8.5L8.5 15.5"],
  },
  "notifications/info": {
    strokeWidth: 1.6,
    circles: [{ cx: 12, cy: 12, r: 9 }],
    paths: ["M12 11V16.5", "M12 7.5H12.1"],
  },
  "notifications/warning": {
    strokeWidth: 1.6,
    paths: ["M12 2.8L22 20.5H2Z", "M12 9.2V14", "M12 17H12.1"],
  },
};
