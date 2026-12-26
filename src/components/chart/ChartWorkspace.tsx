import { marketOrigin } from "../../data/sampleMarketData";
import { ema, oscillator } from "../../utils/chartMath";
import { seconds } from "../../data/sampleMarketData";
import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import type {
  ActiveIndicator,
  ChartDrawing,
  ChartSettings,
  ChartType,
  DrawingToolType,
  OHLCBar,
  SampleAsset,
  TimeframeId,
  TradeDirection,
  TradeToastMessage,
} from "../../types/trading";
import {
  computeBollingerBands,
  computePriceRange,
  computeSampleRSI,
  computeSMA,
  generatePriceGridTicks,
  priceToY,
  staggerMarkerOffsets,
  toHeikinAshi,
  yToPrice,
  type ChartBounds,
} from "../../utils/chartMath";
import { formatCurrency, formatShortCountdown } from "../../utils/tradingLogic";
import { AppIcon } from "../common/AppIcon";
import { AssetBadge } from "../common/AssetBadge";
import { DRAWING_TOOLS } from "./DrawingToolsPopover";

export interface ChartTradeOverlayItem {
  count?: number;
  assetId: string;
  openedAt: number;
  id: string;
  direction: TradeDirection;
  amount: number;
  entryPrice: number;
  remainingMs: number;
  status: "active" | "closed";
  outcome?: "win" | "loss" | "neutral";
  payoutAmount?: number;
  closingVisualUntil?: number;
}

const layouts = {
  "1x1": ["a"],
  "2h": ["a", "b"],
  "2v": ["ab"],
  "3top": ["aa", "bc"],
  "3bottom": ["ab", "cc"],
  "3left": ["ab", "ac"],
  "3right": ["ab", "cb"],
  "3v": ["abc"],
  "2x2": ["ab", "cd"],
  "4top": ["aaa", "bcd"],
  "4bottom": ["abc", "ddd"],
  "4left": ["ab", "ac", "ad"],
  "4right": ["ab", "cb", "db"],
};
function LayoutDiagram({
  mode,
  large = false,
}: {
  mode: keyof typeof layouts;
  large?: boolean;
}) {
  const rows = layouts[mode];
  return (
    <span
      aria-hidden="true"
      className={large ? "layout-preview" : "layout-icon"}
      style={{
        gridTemplateAreas: rows
          .map((row) => '"' + [...row].join(" ") + '"')
          .join(" "),
        gridTemplateColumns: "repeat(" + rows[0].length + ",1fr)",
        gridTemplateRows: "repeat(" + rows.length + ",1fr)",
      }}
    >
      {[...new Set(rows.join(""))].map((key) => (
        <span key={key} style={{ gridArea: key }} />
      ))}
    </span>
  );
}
const ranges: [string, TimeframeId, number][] = [
  ["M5", "S1", 300],
  ["M10", "S5", 600],
  ["M30", "S10", 1800],
  ["H1", "S15", 3600],
  ["H4", "M1", 14400],
  ["D1", "M5", 86400],
  ["D7", "H1", 604800],
  ["D14", "H1", 1209600],
];
interface ChartWorkspaceProps {
  onRangeInterval: (interval: TimeframeId) => void;
  asset: SampleAsset;
  bars: OHLCBar[];
  currentPrice: number;
  chartType: ChartType;
  timeframe: TimeframeId;
  settings: ChartSettings;
  activeIndicators: ActiveIndicator[];
  drawings: ChartDrawing[];
  activeDrawingTool: DrawingToolType | null;
  drawColor: string;
  drawThickness: number;
  hoverDirection: TradeDirection | null;
  activeTrades: ChartTradeOverlayItem[];
  closingBadges: ChartTradeOverlayItem[];
  toast: TradeToastMessage | null;
  durationSec: number;
  currency: "USD" | "AZN";
  utcClock: string;
  nowMs: number;
  onOpenAssetSelector: () => void;
  onOpenChartTypes: () => void;
  onOpenIndicators: () => void;
  onOpenDrawings: () => void;
  onUpdateSettings: (patch: Partial<ChartSettings>) => void;
  onAddDrawing: (drawing: ChartDrawing) => void;
  onCancelDrawingTool: () => void;
}

export const ChartWorkspace: React.FC<ChartWorkspaceProps> = ({
  onRangeInterval,
  asset,
  bars,
  currentPrice,
  chartType,
  timeframe,
  settings,
  activeIndicators,
  drawings,
  activeDrawingTool,
  drawColor,
  drawThickness,
  hoverDirection,
  activeTrades,
  closingBadges,
  toast,
  durationSec,
  currency,
  utcClock,
  nowMs,
  onOpenAssetSelector,
  onOpenChartTypes,
  onOpenIndicators,
  onOpenDrawings,
  onUpdateSettings,
  onAddDrawing,
  onCancelDrawingTool,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [size, setSize] = useState({ width: 900, height: 520 });

  const [rangeOpen, setRangeOpen] = useState(false);
  // The minute view shows 21 candles and leaves ten minutes ahead of the price.
  const minuteCandles = chartType === "candles" && timeframe === "M1";
  const anchor = chartType === "candles" ? 21 / 31 : 0.69;
  const initialCount: number = minuteCandles ? 21 : chartType === "line" ? 207 : 124;
  const pendingCount = useRef<number | null>(null);
  const [visibleCount, setVisibleCount] = useState(initialCount);
  const targetZoom = useRef(initialCount),
    frame = useRef(0);

  function zoom(next: number) {
    cancelAnimationFrame(frame.current);
    const target = (targetZoom.current = Math.max(
      7,
      Math.min(260, Math.round(next)),
    ));
    const start = performance.now();
    function step(t: number) {
      const progress = Math.min(1, Math.max(0, (t - start) / 180));
      setVisibleCount(target + (visibleCount - target) * (1 - progress) ** 3);
      if (progress < 1) frame.current = requestAnimationFrame(step);
    }
    frame.current = requestAnimationFrame(step);
  }
  useEffect(() => {
    targetZoom.current = pendingCount.current ?? initialCount;
    pendingCount.current = null;
    setVisibleCount(targetZoom.current);
    shift(0);
    return () => cancelAnimationFrame(frame.current);
  }, [timeframe, chartType]);
  const [crosshair, setCrosshair] = useState<{ x: number; y: number } | null>(
    null,
  );
  const [layoutMenuOpen, setLayoutMenuOpen] = useState(false);
  const [moreMenuOpen, setMoreMenuOpen] = useState(false);
  useEffect(() => {
    const dismiss = (e: Event) => {
      if (
        e.type === "keydown"
          ? (e as KeyboardEvent).key === "Escape"
          : !(e.target as Element).closest(".zoom-tools")
      )
        setRangeOpen(false);
      if (
        e.type === "keydown"
          ? (e as KeyboardEvent).key === "Escape"
          : !(e.target as Element).closest(".chart-tools")
      ) {
        setLayoutMenuOpen(false);
        setMoreMenuOpen(false);
      }
    };
    document.addEventListener("pointerdown", dismiss);
    document.addEventListener("keydown", dismiss);
    return () => {
      document.removeEventListener("pointerdown", dismiss);
      document.removeEventListener("keydown", dismiss);
    };
  }, []);
  const [pendingStart, setPendingStart] = useState<{
    xRatio: number;
    price: number;
  } | null>(null);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const observer = new ResizeObserver((entries) => {
      for (const entry of entries) {
        const w = Math.max(260, Math.floor(entry.contentRect.width));
        const h = Math.max(220, Math.floor(entry.contentRect.height));
        setSize((prev) =>
          prev.width === w && prev.height === h
            ? prev
            : { width: w, height: h },
        );
      }
    });
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const [offset, shift] = useState(0);
  const drag = useRef<{ x: number; start: number } | null>(null);
  const interval = seconds(timeframe);
  const latest = bars.at(-1)!.time;
  const previous = useRef(latest);
  useEffect(() => {
    shift(0);
    previous.current = latest;
    setPendingStart(null);
  }, [asset.id, timeframe]);
  useEffect(() => {
    if (!settings.autoScroll || offset > 0) {
      const delta = (latest - previous.current) / interval;
      shift((old) => Math.min(210, old + delta));
    }
    previous.current = latest;
  }, [latest]);
  const displayBars = useMemo(() => {
    const sliced = bars.slice(
      bars.length - Math.ceil(visibleCount) - offset,
      bars.length - offset,
    );
    return chartType === "heikin_ashi" ? toHeikinAshi(sliced) : sliced;
  }, [bars, offset, visibleCount, chartType]);
  const hasSubpane = useMemo(
    () => activeIndicators.some((i) => i.visible && i.placement === "subpane"),
    [activeIndicators],
  );

  const subpaneHeight = hasSubpane ? 78 : 0;

  const bounds: ChartBounds = useMemo(() => {
    const extraPrices = offset
      ? []
      : [
          currentPrice,
          ...activeTrades.map((t) => t.entryPrice),
          ...closingBadges.map((t) => t.entryPrice),
        ];
    const wideCandles = minuteCandles && size.width > 680;
    const range = computePriceRange(
      displayBars,
      extraPrices,
      wideCandles ? 0.07 : undefined,
    );
    // Keep the partly visible candle on the left aligned during animated zoom.
    const firstCenter = wideCandles ? 0.14 : 0.82;
    return {
      width: size.width,
      height: size.height - subpaneHeight,
      padLeft:
        ((size.width - 63) *
          anchor *
          (visibleCount - Math.ceil(visibleCount) + firstCenter)) /
        (visibleCount - 1 + firstCenter),
      padRight: 63,
      padTop: size.width < 500 ? 82 : wideCandles ? 52 : 65,
      padBottom: 20,
      minPrice: range.minPrice,
      maxPrice: range.maxPrice,
      visibleCount: Math.max(10, displayBars.length),
    };
  }, [
    displayBars,
    size,
    subpaneHeight,
    currentPrice,
    activeTrades,
    closingBadges,
    visibleCount,
    anchor,
    minuteCandles,
  ]);

  const priceAnchorX = (bounds.width - bounds.padRight) * anchor;

  const scaleX = (priceAnchorX - bounds.padLeft) / (displayBars.length - 1);
  const atTime = (ms: number) =>
    bounds.padLeft +
    (((marketOrigin() + ms) / 1000 - displayBars[0].time) / interval) * scaleX;
  const expiryX = Math.min(
    bounds.width - bounds.padRight,
    atTime(nowMs + (activeTrades[0]?.remainingMs ?? durationSec * 1000)),
  );
  const drawMainCanvas = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const dpr = Math.min(
      2,
      ((window.devicePixelRatio || 1) * canvas.getBoundingClientRect().width) /
        size.width,
    );
    const totalW = size.width;
    const totalH = size.height;

    if (
      canvas.width !== Math.floor(totalW * dpr) ||
      canvas.height !== Math.floor(totalH * dpr)
    ) {
      canvas.width = Math.floor(totalW * dpr);
      canvas.height = Math.floor(totalH * dpr);
    }

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    ctx.save();
    ctx.scale(dpr, dpr);
    ctx.clearRect(0, 0, totalW, totalH);

    const plotW = Math.max(1, bounds.width - bounds.padLeft - bounds.padRight);
    const stepX =
      (priceAnchorX - bounds.padLeft) / Math.max(1, displayBars.length - 1);

    // 1. Grid lines
    const ticks = generatePriceGridTicks(
      bounds.minPrice,
      bounds.maxPrice,
      minuteCandles ? 3 : 5,
    );
    ctx.font = '11px "Noto Sans", Arial, sans-serif';
    ctx.textBaseline = "middle";

    if (settings.showGrid) {
      ctx.strokeStyle = "rgba(142, 165, 192, 0.10)";
      ctx.lineWidth = 1;
      for (const t of ticks) {
        const y = Math.round(priceToY(t, bounds)) + 0.5;
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(bounds.width, y);
        ctx.stroke();
      }
    }

    // Price scale labels on right
    ctx.fillStyle = "#8EA5C0";
    ctx.textAlign = "left";
    for (const t of ticks) {
      const y = priceToY(t, bounds);
      if (
        y > (bounds.width < 680 ? 104 : 16) &&
        y < bounds.height - 26 &&
        Math.abs(y - priceToY(currentPrice, bounds)) > 19
      ) {
        ctx.fillText(
          t.toFixed(asset.decimals),
          bounds.width - bounds.padRight + 8,
          y,
        );
      }
    }

    // Time labels along bottom
    ctx.textAlign = "center";
    const timeY = bounds.height - 9;
    const every =
      [
        1, 2, 5, 10, 15, 30, 60, 120, 300, 600, 900, 1800, 3600, 7200, 14400,
        43200, 86400, 172800, 604800, 1209600, 2592000, 5184000,
      ].find(
        (n) =>
          n >= interval &&
          (n / interval) * stepX >= 75,
      ) || interval * 60;
    const first = displayBars[0].time;
    for (
      let stamp = Math.ceil(first / every) * every;
      stamp < first + (bounds.width * interval) / stepX;
      stamp += every
    ) {
      const x = bounds.padLeft + ((stamp - first) * stepX) / interval;
      const dt = new Date(stamp * 1000 + 14400000).toISOString();
      if (settings.showGrid) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, bounds.height - bounds.padBottom);
        ctx.stroke();
      }
      if (x > 20 && x < bounds.width - 22)
        ctx.fillText(
          every >= 86400 ? dt.slice(5, 10) : dt.slice(11, stamp % 60 ? 19 : 16),
          x,
          timeY,
        );
    }
    // 2. Hover BUY / SELL translucent regions
    const currentY = Math.min(
      bounds.height - bounds.padBottom,
      Math.max(bounds.padTop, priceToY(currentPrice, bounds)),
    );
    if (hoverDirection === "buy") {
      const grad = ctx.createLinearGradient(0, 0, 0, currentY);
      grad.addColorStop(0, "rgba(50, 172, 65, 0.04)");
      grad.addColorStop(1, "rgba(50, 172, 65, 0.22)");
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, bounds.width - bounds.padRight, Math.max(0, currentY));

      ctx.save();
      ctx.setLineDash([4, 4]);
      ctx.strokeStyle = "#32AC41";
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(0, currentY);
      ctx.lineTo(bounds.width - bounds.padRight, currentY);
      ctx.stroke();
      ctx.restore();
    } else if (hoverDirection === "sell") {
      const bottomLimit = bounds.height - bounds.padBottom;
      const grad = ctx.createLinearGradient(0, currentY, 0, bottomLimit);
      grad.addColorStop(0, "rgba(243, 56, 44, 0.22)");
      grad.addColorStop(1, "rgba(243, 56, 44, 0.04)");
      ctx.fillStyle = grad;
      ctx.fillRect(
        0,
        currentY,
        bounds.width - bounds.padRight,
        Math.max(0, bottomLimit - currentY),
      );

      ctx.save();
      ctx.setLineDash([4, 4]);
      ctx.strokeStyle = "#F3382C";
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(0, currentY);
      ctx.lineTo(bounds.width - bounds.padRight, currentY);
      ctx.stroke();
      ctx.restore();
    }

    // 3. Plot Line / Candles / Bars / Heikin Ashi
    if (displayBars.length > 1) {
      if (chartType === "line") {
        if (settings.showArea) {
          ctx.beginPath();
          displayBars.forEach((b, idx) => {
            const x = bounds.padLeft + idx * stepX;
            const y = priceToY(b.close, bounds);
            if (idx === 0) ctx.moveTo(x, y);
            else ctx.lineTo(x, y);
          });
          const lastX = bounds.padLeft + (displayBars.length - 1) * stepX;
          ctx.lineTo(lastX, bounds.height - bounds.padBottom);
          ctx.lineTo(bounds.padLeft, bounds.height - bounds.padBottom);
          ctx.closePath();
          const areaGrad = ctx.createLinearGradient(
            0,
            bounds.padTop,
            0,
            bounds.height - bounds.padBottom,
          );
          areaGrad.addColorStop(0, "rgba(76, 126, 182, .36)");
          areaGrad.addColorStop(1, "rgba(46, 85, 125, 0.15)");
          ctx.fillStyle = areaGrad;
          ctx.fill();
        }

        ctx.beginPath();
        displayBars.forEach((b, idx) => {
          const x = bounds.padLeft + idx * stepX;
          const y = priceToY(b.close, bounds);
          if (idx === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        });
        ctx.strokeStyle = "#4d739c";
        ctx.lineWidth = 1.65;
        ctx.lineJoin = "round";
        ctx.stroke();
      } else if (chartType === "candles" || chartType === "heikin_ashi") {
        const candleW = Math.max(1, stepX * 0.94);
        displayBars.forEach((b, idx) => {
          const x = bounds.padLeft + idx * stepX;
          const isBull = b.close >= b.open;
          const color = isBull ? settings.bullColor : settings.bearColor;
          const yHigh = priceToY(b.high, bounds);
          const yLow = priceToY(b.low, bounds);
          const yOpen = priceToY(b.open, bounds);
          const yClose = priceToY(b.close, bounds);

          ctx.strokeStyle = color;
          ctx.lineWidth = 1.1;
          ctx.beginPath();
          ctx.moveTo(x, yHigh);
          ctx.lineTo(x, yLow);
          ctx.stroke();

          ctx.fillStyle = color;
          const top = Math.min(yOpen, yClose);
          const h = Math.max(2, Math.abs(yOpen - yClose));
          ctx.fillRect(x - candleW / 2, top, candleW, h);
        });
      } else if (chartType === "bars") {
        const tickW = Math.max(3, Math.min(7, stepX * 0.35));
        displayBars.forEach((b, idx) => {
          const x = bounds.padLeft + idx * stepX;
          const isBull = b.close >= b.open;
          const color = isBull ? settings.bullColor : settings.bearColor;
          const yHigh = priceToY(b.high, bounds);
          const yLow = priceToY(b.low, bounds);
          const yOpen = priceToY(b.open, bounds);
          const yClose = priceToY(b.close, bounds);

          ctx.strokeStyle = color;
          ctx.lineWidth = 1.5;
          ctx.beginPath();
          ctx.moveTo(x, yHigh);
          ctx.lineTo(x, yLow);
          ctx.moveTo(x - tickW, yOpen);
          ctx.lineTo(x, yOpen);
          ctx.moveTo(x, yClose);
          ctx.lineTo(x + tickW, yClose);
          ctx.stroke();
        });
      }
    }

    // 4. Overlay Indicators
    for (const ind of activeIndicators) {
      if (!ind.visible || ind.placement !== "overlay") continue;
      if (
        ind.indicatorId === "bollinger-bands" ||
        ind.indicatorId === "donchian" ||
        ind.indicatorId === "envelopes" ||
        ind.indicatorId === "keltner"
      ) {
        const bands = computeBollingerBands(displayBars, ind.period, 1.8);
        ctx.strokeStyle = ind.color;
        ctx.lineWidth = 1.2;
        (["upper", "mid", "lower"] as const).forEach((bandKey, bIdx) => {
          ctx.beginPath();
          ctx.globalAlpha = bIdx === 1 ? 0.65 : 0.9;
          let started = false;
          bands.forEach((b, idx) => {
            if (!b) return;
            const x = bounds.padLeft + idx * stepX;
            const y = priceToY(b[bandKey], bounds);
            if (!started) {
              ctx.moveTo(x, y);
              started = true;
            } else {
              ctx.lineTo(x, y);
            }
          });
          ctx.stroke();
        });
        ctx.globalAlpha = 1;
      } else if (ind.indicatorId === "parabolic-sar") {
        ctx.fillStyle = ind.color;
        displayBars.forEach((b, idx) => {
          const x = bounds.padLeft + idx * stepX;
          const offset =
            b.close >= b.open
              ? b.low - asset.pipStep * 6
              : b.high + asset.pipStep * 6;
          const y = priceToY(offset, bounds);
          ctx.beginPath();
          ctx.arc(x, y, 2.2, 0, Math.PI * 2);
          ctx.fill();
        });
      } else {
        const sma =
          ind.indicatorId === "ema"
            ? ema(
                displayBars.map((b) => b.close),
                ind.period,
              )
            : computeSMA(displayBars, ind.period);
        ctx.strokeStyle = ind.color;
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        let started = false;
        sma.forEach((val, idx) => {
          if (val === null) return;
          const x = bounds.padLeft + idx * stepX;
          const y = priceToY(val, bounds);
          if (!started) {
            ctx.moveTo(x, y);
            started = true;
          } else {
            ctx.lineTo(x, y);
          }
        });
        ctx.stroke();
      }
    }

    // 5. User Drawings
    for (const d of drawings) {
      const x1 =
        bounds.padLeft +
        ((d.p1.xRatio - displayBars[0].time) * stepX) / interval;
      const y1 = priceToY(d.p1.price, bounds);
      const x2 =
        bounds.padLeft +
        ((d.p2.xRatio - displayBars[0].time) * stepX) / interval;
      const y2 = priceToY(d.p2.price, bounds);

      ctx.save();
      ctx.strokeStyle = d.color;
      ctx.lineWidth = d.thickness;

      if (d.tool === "crosshair") {
        ctx.beginPath();
        ctx.moveTo(x1, 0);
        ctx.lineTo(x1, bounds.height);
        ctx.moveTo(0, y1);
        ctx.lineTo(bounds.width, y1);
        ctx.stroke();
      } else if (d.tool === "ray") {
        ctx.beginPath();
        ctx.moveTo(x1, y1);
        ctx.lineTo(x1 + 500 * (x2 - x1), y1 + 500 * (y2 - y1));
        ctx.stroke();
      } else if (d.tool === "fibonacci_fan" || d.tool === "pitchfork") {
        for (const k of d.tool === "pitchfork"
          ? [-1, 0, 1]
          : [0.382, 0.5, 0.618, 1]) {
          const dy = d.tool === "pitchfork" ? 24 * k : 0;
          ctx.beginPath();
          ctx.moveTo(x1, y1 + dy);
          ctx.lineTo(x2, y1 + dy + (y2 - y1) * (dy || !k ? 1 : k));
          ctx.stroke();
        }
      } else if (d.tool === "horizontal") {
        ctx.beginPath();
        ctx.moveTo(0, y1);
        ctx.lineTo(bounds.width - bounds.padRight, y1);
        ctx.stroke();
      } else if (d.tool === "vertical") {
        ctx.beginPath();
        ctx.moveTo(x1, 0);
        ctx.lineTo(x1, bounds.height - bounds.padBottom);
        ctx.stroke();
      } else if (d.tool === "rectangle") {
        ctx.fillStyle = `${d.color}22`;
        ctx.fillRect(
          Math.min(x1, x2),
          Math.min(y1, y2),
          Math.abs(x2 - x1),
          Math.abs(y2 - y1),
        );
        ctx.strokeRect(
          Math.min(x1, x2),
          Math.min(y1, y2),
          Math.abs(x2 - x1),
          Math.abs(y2 - y1),
        );
      } else if (d.tool === "fibonacci") {
        const levels = [0, 0.236, 0.382, 0.5, 0.618, 1];
        levels.forEach((lvl) => {
          const ly = y1 + (y2 - y1) * lvl;
          ctx.beginPath();
          ctx.moveTo(Math.min(x1, x2), ly);
          ctx.lineTo(Math.max(x1, x2) + 80, ly);
          ctx.fillStyle = d.color;
          ctx.fillText(
            (lvl * 100).toFixed(1) + "%",
            Math.max(x1, x2) + 48,
            ly - 6,
          );
          ctx.stroke();
        });
      } else {
        ctx.beginPath();
        ctx.moveTo(x1, y1);
        ctx.lineTo(x2, y2);
        ctx.stroke();
        if (d.tool === "parallel") {
          ctx.beginPath();
          ctx.moveTo(x1, y1 + 26);
          ctx.lineTo(x2, y2 + 26);
          ctx.stroke();
        }
      }
      ctx.restore();
    }

    // 6. Expiration Vertical Line
    if (settings.showTimer && !offset) {
      ctx.save();
      ctx.strokeStyle = "rgba(142, 165, 192, 0.38)";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(expiryX, 10);
      ctx.lineTo(expiryX, bounds.height - bounds.padBottom);
      ctx.stroke();
      ctx.restore();
    }

    // 7. Entry horizontal lines for active trades
    for (const tr of activeTrades) {
      const ty = priceToY(tr.entryPrice, bounds);
      const color = tr.direction === "buy" ? "#32AC41" : "#F3382C";
      ctx.save();
      ctx.strokeStyle = color;
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(atTime(tr.openedAt), ty);
      const end = Math.min(
        bounds.width - bounds.padRight,
        atTime(nowMs + tr.remainingMs),
      );
      ctx.lineTo(end, ty);
      ctx.stroke();
      ctx.beginPath();
      ctx.setLineDash([3, 4]);
      ctx.moveTo(end, ty);
      ctx.lineTo(end, bounds.padTop);
      ctx.stroke();
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.arc(atTime(tr.openedAt), ty, 3, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // 8. Current price horizontal guide + right axis pill
    ctx.save();
    ctx.strokeStyle = "rgba(91, 134, 186, .75)";
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(0, currentY);
    ctx.lineTo(bounds.width - 50, currentY);
    ctx.stroke();

    const pillW = 56;
    const pillH = 24;
    const pillX = bounds.width - bounds.padRight + 5;
    const pillY = Math.max(
      12,
      Math.min(bounds.height - 34, currentY - pillH / 2),
    );
    ctx.fillStyle = "#486990";
    ctx.beginPath();
    ctx.roundRect(pillX, pillY, pillW, pillH, 4);
    ctx.fill();
    ctx.fillStyle = "#FFFFFF";
    ctx.font = '600 11px "Noto Sans", Arial, sans-serif';
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(
      currentPrice.toFixed(asset.decimals),
      pillX + pillW / 2,
      pillY + pillH / 2 + 0.5,
    );
    ctx.restore();

    // 9. High / Low floating markers
    let highIdx = 0;
    let lowIdx = 0;
    displayBars.forEach((b, idx) => {
      if (b.high > displayBars[highIdx].high) highIdx = idx;
      if (b.low < displayBars[lowIdx].low) lowIdx = idx;
    });
    if (displayBars.length > 0) {
      const drawBadge = (idx: number, price: number, isHigh: boolean) => {
        const bx = Math.max(
          36,
          Math.min(
            bounds.width - bounds.padRight - 36,
            bounds.padLeft + idx * stepX,
          ),
        );
        const by = Math.min(
          bounds.height - (bx < 125 ? 72 : 30),
          Math.max(
            bx < 75 ? 182 : 94,
            priceToY(price, bounds) + (isHigh ? -15 : 15),
          ),
        );
        ctx.save();
        ctx.fillStyle = "rgba(35, 40, 59, 0.85)";
        ctx.beginPath();
        ctx.roundRect(bx - 28, by - 9, 56, 18, 4);
        ctx.fill();
        ctx.fillStyle = "#8EA5C0";
        ctx.font = '500 10px "Noto Sans", Arial, sans-serif';
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(price.toFixed(asset.decimals), bx, by + 0.5);
        ctx.restore();
      };
      drawBadge(highIdx, displayBars[highIdx].high, true);
      drawBadge(lowIdx, displayBars[lowIdx].low, false);
    }

    // 10. Crosshair
    if (
      crosshair &&
      crosshair.x > 6 &&
      crosshair.x < bounds.width - bounds.padRight &&
      crosshair.y < bounds.height - bounds.padBottom
    ) {
      ctx.save();
      ctx.setLineDash([3, 3]);
      ctx.strokeStyle = "rgba(142, 165, 192, 0.35)";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(crosshair.x, 0);
      ctx.lineTo(crosshair.x, bounds.height - bounds.padBottom);
      ctx.moveTo(0, crosshair.y);
      ctx.lineTo(bounds.width - bounds.padRight, crosshair.y);
      ctx.stroke();
      ctx.restore();

      const hoverPrice = yToPrice(crosshair.y, bounds);
      ctx.save();
      ctx.fillStyle = "#2A3144";
      ctx.beginPath();
      ctx.roundRect(
        bounds.width - bounds.padRight + 4,
        crosshair.y - 10,
        66,
        20,
        4,
      );
      ctx.fill();
      ctx.fillStyle = "#FFFFFF";
      ctx.font = '500 10px "Noto Sans", Arial, sans-serif';
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      const cursorTime =
        displayBars[0].time +
        ((crosshair.x - bounds.padLeft) / stepX) * interval;
      ctx.fillText(
        new Date((cursorTime + 14400) * 1000)
          .toISOString()
          .slice(5, 19)
          .replace("T", " "),
        Math.min(bounds.width - 65, Math.max(144, crosshair.x)),
        bounds.height - 26,
      );
      ctx.fillText(
        hoverPrice.toFixed(asset.decimals),
        bounds.width - bounds.padRight + 32,
        crosshair.y,
      );
      ctx.restore();
    }

    // 11. Sub-pane Oscillator Visual Preview
    if (hasSubpane) {
      const subInd = activeIndicators.find(
        (i) => i.visible && i.placement === "subpane",
      );
      const topY = bounds.height;
      ctx.save();
      ctx.fillStyle = "rgba(22, 26, 39, 0.72)";
      ctx.fillRect(0, topY, totalW, subpaneHeight);
      ctx.strokeStyle = "rgba(142, 165, 192, 0.16)";
      ctx.beginPath();
      ctx.moveTo(0, topY + 0.5);
      ctx.lineTo(totalW, topY + 0.5);
      ctx.stroke();

      if (subInd?.indicatorId === "volume") {
        // Simulated activity from OHLC ranges. No exchange volume feed.
        const activity = displayBars.map((b) => Math.max(0, b.high - b.low));
        const peak = Math.max(...activity, Number.EPSILON);
        ctx.fillStyle = subInd.color;
        activity.forEach((value, i) => {
          const h = (value / peak) * (subpaneHeight - 25);
          ctx.fillRect(
            bounds.padLeft + i * stepX - stepX * 0.35,
            topY + subpaneHeight - 3 - h,
            Math.max(1, stepX * 0.7),
            h,
          );
        });
        ctx.font = '11px "Noto Sans", sans-serif';
        ctx.fillText("Həcm · sintetik önizləmə", 12, topY + 14);
      } else if (subInd) {
        const raw = oscillator(displayBars, subInd.indicatorId, subInd.period);
        const low = Math.min(...raw),
          high = Math.max(...raw);
        const rsi =
          subInd.indicatorId === "rsi"
            ? raw
            : raw.map((x) => (100 * (x - low)) / (high - low || 1));
        ctx.strokeStyle = subInd.color;
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        rsi.forEach((v, idx) => {
          const x = bounds.padLeft + idx * stepX;
          const y =
            topY + subpaneHeight - 10 - (v / 100) * (subpaneHeight - 22);
          if (idx === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        });
        ctx.stroke();

        ctx.fillStyle = "#8EA5C0";
        ctx.font = '600 10px "Noto Sans", Arial, sans-serif';
        ctx.textAlign = "left";
        ctx.fillText(
          `${subInd.shortName} (${subInd.period}) · ${raw.at(-1)?.toFixed(asset.decimals)}`,
          12,
          topY + 12,
        );
      }
      ctx.restore();
    }

    ctx.restore();
  }, [
    size,
    bounds,
    displayBars,
    chartType,
    settings,
    activeIndicators,
    drawings,
    hoverDirection,
    currentPrice,
    asset.decimals,
    expiryX,
    minuteCandles,
    priceAnchorX,
    activeTrades,
    crosshair,
    hasSubpane,
    subpaneHeight,
  ]);

  useEffect(() => {
    drawMainCanvas();
  }, [drawMainCanvas]);

  const handleCanvasClick = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (!activeDrawingTool) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - rect.left) * size.width) / rect.width;
    const y = ((e.clientY - rect.top) * size.height) / rect.height;
    const index = (x - bounds.padLeft) / scaleX;
    const snap = settings.snapGrid && chartType !== "line";
    const xRatio =
      displayBars[0].time + (snap ? Math.round(index) : index) * interval;
    const rawPrice = yToPrice(y, bounds);
    const price =
      snap && asset.pipStep > 0
        ? Math.round(rawPrice / asset.pipStep) * asset.pipStep
        : rawPrice;
    const toolMeta = DRAWING_TOOLS.find((t) => t.id === activeDrawingTool);
    const label = toolMeta?.label ?? "Rəsm";

    if (
      activeDrawingTool === "horizontal" ||
      activeDrawingTool === "vertical" ||
      activeDrawingTool === "crosshair"
    ) {
      onAddDrawing({
        id: `draw-${Date.now()}`,
        tool: activeDrawingTool,
        label,
        color: drawColor,
        thickness: drawThickness,
        p1: { xRatio, price },
        p2: { xRatio: xRatio + interval, price },
      });
      onCancelDrawingTool();
      return;
    }

    if (!pendingStart) {
      setPendingStart({ xRatio, price });
    } else {
      onAddDrawing({
        id: `draw-${Date.now()}`,
        tool: activeDrawingTool,
        label,
        color: drawColor,
        thickness: drawThickness,
        p1: pendingStart,
        p2: { xRatio, price },
      });
      setPendingStart(null);
      onCancelDrawingTool();
    }
  };

  // Compute marker positions & stagger overlapping badges
  const markerNodes = useMemo(() => {
    const combined = [
      ...activeTrades.map((t) => ({
        ...t,
        x: atTime(t.openedAt),
        y: Math.max(
          24,
          Math.min(bounds.height - 34, priceToY(t.entryPrice, bounds)),
        ),
      })),
      ...closingBadges.map((t) => ({
        ...t,
        x: atTime(t.openedAt),
        y: Math.max(
          24,
          Math.min(bounds.height - 34, priceToY(t.entryPrice, bounds)),
        ),
      })),
    ];
    const offsets = staggerMarkerOffsets(
      combined.map((m) => ({ id: m.id, x: m.x, y: m.y })),
      28,
      90,
    );
    return combined.map((m) => ({
      ...m,
      offsetY: offsets.get(m.id) ?? 0,
    }));
  }, [activeTrades, closingBadges, priceAnchorX, bounds]);

  // Expiration clock label
  const expiryClockLabel = useMemo(() => {
    const now = new Date(marketOrigin() + nowMs);
    const exp = new Date(
      now.getTime() +
        14400000 +
        (activeTrades[0]?.remainingMs ?? durationSec * 1000),
    );
    return `${String(exp.getUTCHours()).padStart(2, "0")}:${String(
      exp.getUTCMinutes(),
    ).padStart(2, "0")}:${String(exp.getUTCSeconds()).padStart(2, "0")}`;
  }, [durationSec, utcClock, activeTrades[0]?.id]);

  const currentY = priceToY(currentPrice, bounds);

  return (
    <section
      ref={containerRef}
      aria-label="Qrafik iş sahəsi"
      data-testid="chart-workspace"
      className="relative flex-1 min-w-0 self-stretch bg-[#191D2E] overflow-hidden select-none"
    >
      <svg
        aria-hidden="true"
        className="absolute inset-0 w-full h-full pointer-events-none"
        viewBox={size.width > 680 ? "26 -35 1509 864" : "0 0 1507 801"}
        preserveAspectRatio="xMidYMid slice"
      >
        <defs>
          <image
            id="summit-photo"
            href="/assets/images/backgrounds/summit.webp"
            width="1507"
            height="801"
          />
          <linearGradient id="summit-sky" x2="0" y2="1">
            <stop stopColor="#202437" />
            <stop offset="1" stopColor="#262b3e" />
          </linearGradient>
          <filter
            id="summit-blend"
            colorInterpolationFilters="sRGB"
            x="-20%"
            y="-30%"
            width="140%"
            height="160%"
          >
            <feGaussianBlur stdDeviation="5" />
          </filter>
        </defs>
        <use href="#summit-photo" />
        {/* Extend the ridge across the right margin and blend the sky under the toolbar. */}
        <use href="#summit-photo" transform="translate(3014 0) scale(-1 1)" />
        {size.width > 680 && (
          <rect x="0" y="-36" width="1536" height="40" fill="#1f2336" />
        )}
        <path
          d="M0 -3H508V88H193V121H0Z"
          fill="url(#summit-sky)"
          filter="url(#summit-blend)"
        />
        <svg x="18" y="118" width="56" height="99" viewBox="74 118 56 99">
          <use href="#summit-photo" />
        </svg>
        <svg x="831" y="345" width="22" height="26" viewBox="851 342 22 26">
          <use href="#summit-photo" />
        </svg>
        <rect
          x="13"
          y="720"
          width="115"
          height="70"
          fill="#1c2030"
          filter="url(#summit-blend)"
        />
      </svg>
      {/* Interactive Canvas Layer */}
      {offset > 0 && (
        <button
          className="absolute bottom-14 right-4 z-30 rounded p-2 text-xs bg-blue-600"
          onClick={() => shift(0)}
        >
          Son qiymət →
        </button>
      )}
      <canvas
        style={{ touchAction: "none" }}
        onPointerDown={(e) => {
          if (!activeDrawingTool) {
            drag.current = { x: e.clientX, start: offset };
            e.currentTarget.setPointerCapture(e.pointerId);
          }
        }}
        onPointerMove={(e) => {
          if (drag.current)
            shift(
              Math.max(
                0,
                Math.min(
                  210,
                  drag.current.start +
                    Math.round(
                      ((e.clientX - drag.current.x) * size.width) /
                        e.currentTarget.getBoundingClientRect().width /
                        scaleX,
                    ),
                ),
              ),
            );
        }}
        onLostPointerCapture={() => (drag.current = null)}
        ref={canvasRef}
        data-testid="trading-chart-canvas"
        onClick={handleCanvasClick}
        onMouseMove={(e) => {
          const rect = e.currentTarget.getBoundingClientRect();
          setCrosshair({
            x: ((e.clientX - rect.left) * size.width) / rect.width,
            y: ((e.clientY - rect.top) * size.height) / rect.height,
          });
        }}
        onMouseLeave={() => setCrosshair(null)}
        onWheel={(e) => zoom(targetZoom.current * (e.deltaY > 0 ? 1.16 : 0.86))}
        className={`absolute inset-0 block w-full h-full ${activeDrawingTool ? "cursor-crosshair" : "cursor-default"}`}
      />

      {settings.layoutMode !== "1x1" && (
        <LayoutDiagram mode={settings.layoutMode} large />
      )}

      {/* Animated Current Price Pulsing Dot */}
      <div
        className="pointer-events-none absolute z-10"
        style={{
          left: priceAnchorX,
          display: offset || chartType !== "line" ? "none" : "block",
          transition: "top 100ms linear",
          top: currentY,
          transform: "translate(-50%, -50%)",
        }}
      >
        <span className="animate-pulse-ring absolute inset-0 w-4 h-4 -m-1 rounded-full bg-[#00B8FF]/45" />
        <span className="relative block w-2 h-2 rounded-full bg-[#00C8FF] shadow-[0_0_8px_#00C8FF]" />
      </div>

      {/* Hover BUY / SELL Directional Preview Tag */}
      {hoverDirection && (
        <div
          data-testid={`hover-preview-${hoverDirection}`}
          className={`pointer-events-none absolute z-20 px-2.5 py-1 rounded-md text-[11px] font-bold flex items-center gap-1.5 shadow-lg transition-opacity duration-200 ${
            hoverDirection === "buy"
              ? "bg-[#32AC41] text-white"
              : "bg-[#F3382C] text-white"
          }`}
          style={{
            left: Math.max(16, priceAnchorX - 118),
            top:
              hoverDirection === "buy"
                ? Math.max(66, currentY - 34)
                : Math.min(bounds.height - 52, currentY + 14),
          }}
        >
          <AppIcon
            name={hoverDirection === "buy" ? "trading/buy" : "trading/sell"}
            size={23}
            color="#FFFFFF"
          />
          <span>
            {hoverDirection === "buy" ? "ALIŞ ÖNİZLƏMƏSİ" : "SATIŞ ÖNİZLƏMƏSİ"}
          </span>
        </div>
      )}

      {/* Expiration Flag & Label at Top */}
      {settings.showTimer && !offset && (
        <div
          className="expiry-caption pointer-events-none absolute top-2 z-10 flex items-start gap-1.5"
          style={{ left: expiryX + 4 }}
        >
          <div className="-ml-1.5 bg-[#2A3144] border border-[#8EA5C0]/25 rounded p-0.5">
            <AppIcon name="chart/expiration-flag" size={12} color="#FFFFFF" />
          </div>
          <div className="leading-tight hidden sm:block">
            <div className="text-[11px] text-[#8EA5C0]">Bitmə vaxtı</div>
            <div className="text-[11px] text-[#8EA5C0]/80 tabular-nums">
              {expiryClockLabel}
            </div>
          </div>
        </div>
      )}

      {/* Active Trade Markers & Closing Outcome Badges */}
      {markerNodes.map((m) => {
        if (m.status === "active") {
          const isBuy = m.direction === "buy";
          return (
            <div
              key={m.id}
              data-testid={`trade-marker-${m.id}`}
              className={`animate-marker-pop pointer-events-none absolute z-20 px-2 py-0.5 rounded flex items-center gap-1.5 text-[11px] font-bold text-white shadow-md tabular-nums ${
                isBuy ? "bg-[#32AC41]" : "bg-[#F3382C]"
              }`}
              style={{
                left: m.x - 5,
                top: m.y + m.offsetY,
                transform: "translate(-100%, -50%)",
              }}
            >
              <span>{isBuy ? "▲" : "▼"}</span>
              <span>
                {formatCurrency(m.amount, currency).replace(".00", "")}
                {(m.count ?? 1) > 1 && " ×" + m.count}
              </span>
              <span className="text-[10px] font-medium opacity-90">
                {formatShortCountdown(m.remainingMs)}
              </span>
            </div>
          );
        }

        // Closing badge (Win / Loss / Neutral)
        const isWin = m.outcome === "win";
        const isLoss = m.outcome === "loss";
        const fadeReady =
          m.closingVisualUntil && nowMs > m.closingVisualUntil - 600
            ? "opacity-40"
            : "opacity-100";

        return (
          <div
            key={m.id}
            data-testid={`trade-result-pill-${m.outcome}`}
            className={`pointer-events-none absolute z-20 px-2.5 py-1 rounded-full bg-[#111521]/95 border flex items-center gap-1.5 text-[11px] font-bold tabular-nums shadow-lg transition-opacity duration-300 ${fadeReady} ${
              isWin
                ? "border-[#32AC41] text-white"
                : isLoss
                  ? "border-[#F3382C] text-white"
                  : "border-[#8EA5C0] text-white"
            }`}
            style={{
              left: m.x,
              top: m.y + m.offsetY,
              transform: "translate(-50%, -50%)",
            }}
          >
            <span>
              {(m.payoutAmount ?? 0).toLocaleString("en-US", {
                maximumFractionDigits: 2,
              })}{" "}
              {currency}
            </span>
            <AppIcon
              name={
                isWin
                  ? "notifications/success"
                  : isLoss
                    ? "notifications/loss"
                    : "notifications/info"
              }
              size={14}
              color={isWin ? "#32AC41" : isLoss ? "#F3382C" : "#8EA5C0"}
            />
          </div>
        );
      })}

      {/* Floating chart toolbar */}
      <div className="absolute top-3 left-3 lg:top-[22px] lg:left-[22px] z-30 flex flex-col items-start gap-2">
        <div className="chart-tools flex flex-wrap items-center gap-1.5">
          {/* Asset Switcher */}
          <button
            type="button"
            onClick={onOpenAssetSelector}
            data-testid="asset-switcher-btn"
            className="h-9 px-2.5 rounded-md bg-[#23283B]/95 hover:bg-[#2A3144] border border-[#8EA5C0]/20 flex items-center gap-2 transition-colors shadow-sm"
          >
            <AssetBadge asset={asset} size="sm" />
            <span className="text-xs font-bold text-white whitespace-nowrap">
              {asset.symbol}
            </span>
            <AppIcon name="settings/down" size={13} color="#8EA5C0" />
          </button>

          {/* Chart Type */}
          <button
            type="button"
            onClick={onOpenChartTypes}
            aria-label="Qrafik növü"
            title="Qrafik növü və zaman aralığı"
            data-testid="chart-type-btn"
            className="relative w-9 h-9 rounded-md bg-[#23283B]/95 hover:bg-[#2A3144] border border-[#8EA5C0]/20 flex items-center justify-center text-[#8EA5C0] hover:text-white transition-colors"
          >
            {chartType !== "line" && (
              <span className="absolute -top-1 -right-1 rounded-full bg-sky-700 text-white text-[9px] min-w-4 leading-4">
                {timeframe}
              </span>
            )}
            <AppIcon
              name={
                chartType === "candles"
                  ? "chart/chart-candles"
                  : chartType === "bars"
                    ? "chart/chart-bars"
                    : chartType === "heikin_ashi"
                      ? "chart/heikin-ashi"
                      : "chart/chart-line"
              }
              size={18}
            />
          </button>

          {/* Indicators */}
          <button
            type="button"
            onClick={onOpenIndicators}
            aria-label="İndikatorlar"
            title="İndikatorlar"
            data-testid="indicators-btn"
            className={`relative w-9 h-9 rounded-md border flex items-center justify-center transition-colors ${
              activeIndicators.length > 0
                ? "bg-[#2A3144] border-[#3099F5]/50 text-white"
                : "bg-[#23283B]/95 hover:bg-[#2A3144] border-[#8EA5C0]/20 text-[#8EA5C0] hover:text-white"
            }`}
          >
            <AppIcon name="chart/indicators" size={18} />
            {activeIndicators.length > 0 && (
              <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-[#3099F5] text-white text-[9px] font-bold flex items-center justify-center tabular-nums">
                {activeIndicators.length}
              </span>
            )}
          </button>

          {/* Drawing Tools */}
          <button
            type="button"
            onClick={onOpenDrawings}
            aria-label="Rəsm alətləri"
            title="Rəsm alətləri"
            data-testid="drawing-tools-btn"
            className={`relative w-9 h-9 rounded-md border flex items-center justify-center transition-colors ${
              activeDrawingTool || drawings.length > 0
                ? "bg-[#2A3144] border-[#3099F5]/50 text-white"
                : "bg-[#23283B]/95 hover:bg-[#2A3144] border-[#8EA5C0]/20 text-[#8EA5C0] hover:text-white"
            }`}
          >
            <AppIcon name="chart/drawing" size={18} />
          </button>

          {/* Layout Mode */}
          <div className="relative">
            <button
              type="button"
              onClick={() => {
                setLayoutMenuOpen((p) => !p);
                setMoreMenuOpen(false);
              }}
              aria-label="Qrafik düzülüşü"
              title="Qrafik düzülüşü"
              className="w-9 h-9 rounded-md bg-[#23283B]/95 hover:bg-[#2A3144] border border-[#8EA5C0]/20 flex items-center justify-center text-[#8EA5C0] hover:text-white transition-colors"
            >
              <AppIcon name="chart/layout" size={18} />
            </button>
            {layoutMenuOpen && (
              <div className="chart-layout-menu animate-popover-in">
                {[1, 2, 3, 4].map((count) => (
                  <div key={count}>
                    <span>{count} qrafik</span>
                    {(Object.keys(layouts) as (keyof typeof layouts)[])
                      .filter(
                        (id) => new Set(layouts[id].join("")).size === count,
                      )
                      .map((id) => (
                        <button
                          key={id}
                          type="button"
                          aria-pressed={settings.layoutMode === id}
                          title={id + " · Önizləmə"}
                          aria-label={id + " · Önizləmə"}
                          onClick={() => {
                            onUpdateSettings({ layoutMode: id });
                            setLayoutMenuOpen(false);
                          }}
                        >
                          <LayoutDiagram mode={id} />
                        </button>
                      ))}
                  </div>
                ))}
                <small>Önizləmə</small>
              </div>
            )}
          </div>

          {/* More Settings */}
          <div className="relative">
            <button
              type="button"
              onClick={() => {
                setMoreMenuOpen((p) => !p);
                setLayoutMenuOpen(false);
              }}
              aria-label="Əlavə qrafik parametrləri"
              title="Əlavə parametrlər"
              className="w-9 h-9 rounded-md bg-[#23283B]/95 hover:bg-[#2A3144] border border-[#8EA5C0]/20 flex items-center justify-center text-[#8EA5C0] hover:text-white transition-colors"
            >
              <AppIcon
                name={moreMenuOpen ? "settings/close" : "settings/more"}
                size={18}
              />
            </button>
            {moreMenuOpen && (
              <div className="animate-popover-in absolute right-0 mt-1.5 w-48 bg-[#262C41] border border-[#8EA5C0]/20 rounded-lg shadow-xl p-2.5 space-y-2 z-40 text-xs">
                <label className="flex items-center justify-between text-[#8EA5C0] hover:text-white cursor-pointer">
                  <span>Şəbəkə xətləri</span>
                  <input
                    type="checkbox"
                    checked={settings.showGrid}
                    onChange={(e) =>
                      onUpdateSettings({ showGrid: e.target.checked })
                    }
                    className="accent-[#3099F5]"
                  />
                </label>
                <label className="flex items-center justify-between text-[#8EA5C0] hover:text-white cursor-pointer">
                  <span>Sentiment paneli</span>
                  <input
                    type="checkbox"
                    checked={settings.showSentiment}
                    onChange={(e) =>
                      onUpdateSettings({ showSentiment: e.target.checked })
                    }
                    className="accent-[#3099F5]"
                  />
                </label>
                <button
                  type="button"
                  onClick={() => {
                    zoom(visibleCount > 90 ? Math.min(initialCount, 60) : 224);
                    setMoreMenuOpen(false);
                  }}
                  className="w-full py-1.5 rounded bg-[#1E2335] hover:bg-[#2A3144] text-white text-center font-medium"
                >
                  Sürətli böyütmə
                </button>
                <button
                  type="button"
                  onClick={() => {
                    shift(0);
                    zoom(initialCount);
                    setMoreMenuOpen(false);
                  }}
                  className="w-full py-1.5 rounded bg-[#1E2335] hover:bg-[#2A3144] text-white text-center font-medium"
                >
                  Miqyası sıfırla
                </button>
              </div>
            )}
          </div>
        </div>

        <div className="quick-tools">
          <button
            aria-label="Avtomatik sürüşdürmə"
            title="Avtomatik sürüşdürmə"
            aria-pressed={settings.autoScroll}
            onClick={() => {
              shift(0);
              onUpdateSettings({ autoScroll: !settings.autoScroll });
            }}
          >
            A
          </button>
        </div>
        {/* Clock UTC+4 & Drawing Hint */}
        <div className="flex items-center gap-2 text-[11px] text-[#8EA5C0] tabular-nums">
          <span>{utcClock}</span>
          <button
            type="button"
            onClick={onOpenChartTypes}
            aria-label="Qrafik tənzimləmələri"
            className="text-[#8EA5C0] hover:text-white transition-colors"
          >
            <AppIcon name="settings/settings" size={13} />
          </button>
          {activeDrawingTool && (
            <span className="ml-2 px-2 py-0.5 rounded bg-[#3099F5]/20 border border-[#3099F5]/50 text-white text-[10px] flex items-center gap-1.5">
              <span>
                {pendingStart
                  ? "İkinci nöqtəni qrafikdə klikləyin"
                  : "Qrafik üzərində klikləyin"}
              </span>
              <button
                type="button"
                onClick={() => {
                  setPendingStart(null);
                  onCancelDrawingTool();
                }}
                className="hover:text-[#F3382C]"
              >
                Ləğv et
              </button>
            </span>
          )}
        </div>
      </div>

      {/* Trade Opening / Closing Toast (Lower-Left Inside Plot) */}
      {toast && (
        <div
          data-testid="trade-toast"
          key={toast.id}
          className="animate-toast-in absolute left-3 lg:left-[20px] bottom-[52px] z-30 w-[192px] bg-[#1C2133]/95 border border-[#8EA5C0]/25 rounded-[6px] p-2.5 shadow-xl"
        >
          <div className="flex items-center justify-between gap-1.5 text-[11px] font-semibold text-white">
            <span className="truncate">
              {toast.variant === "opening"
                ? "Ticarət sifarişi verilir"
                : "Ticarət bağlandı"}
            </span>
            <AppIcon
              name={
                toast.variant === "loss"
                  ? "notifications/loss"
                  : "notifications/success"
              }
              size={14}
              color={toast.variant === "loss" ? "#F3382C" : "#32AC41"}
            />
          </div>

          <div className="mt-1 flex items-center gap-1.5 text-xs font-bold text-white">
            <span>
              {toast.assetSymbol}
              {(toast.count ?? 1) > 1 && " ×" + toast.count}
            </span>
            <AppIcon
              name={toast.direction === "buy" ? "trading/buy" : "trading/sell"}
              size={13}
              color={toast.direction === "buy" ? "#32AC41" : "#F3382C"}
            />
          </div>

          {toast.variant === "opening" ? (
            <div className="mt-2 grid grid-cols-2 gap-2 text-[11px]">
              <div>
                <div className="text-[#8EA5C0] text-[10px]">Proqnoz</div>
                <div className="text-white font-semibold mt-0.5">
                  {toast.direction === "buy" ? "Alış" : "Satış"}
                </div>
              </div>
              <div>
                <div className="text-[#8EA5C0] text-[10px]">Məbləğ</div>
                <div className="text-white font-semibold tabular-nums mt-0.5">
                  {formatCurrency(toast.amount, currency)}
                </div>
              </div>
            </div>
          ) : (
            <div className="mt-2 grid grid-cols-2 gap-2 text-[11px]">
              <div>
                <div className="text-[#8EA5C0] text-[10px]">Ödəniş</div>
                <div className="text-white font-semibold tabular-nums mt-0.5">
                  {formatCurrency(toast.payoutAmount ?? 0, currency)}
                </div>
              </div>
              <div>
                <div className="text-[#8EA5C0] text-[10px]">Xalis gəlir</div>
                <div
                  className={`font-semibold tabular-nums mt-0.5 ${
                    (toast.profitAmount ?? 0) > 0
                      ? "text-[#32AC41]"
                      : "text-white"
                  }`}
                >
                  {formatCurrency(toast.profitAmount ?? 0, currency)}
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Bottom-Left Timeframe Pill & Zoom Controls */}
      <div
        className="zoom-tools absolute left-3 lg:left-[23px] z-20 flex items-center gap-2"
        style={{ bottom: subpaneHeight + 28 }}
      >
        {rangeOpen && (
          <section
            className="range-list oxinvo-scroll"
            aria-label="Vaxt diapazonları"
          >
            {ranges.map(([name, tf, duration]) => {
              const count = Math.round((duration * anchor) / seconds(tf));
              return (
                <button
                  type="button"
                  key={name}
                  aria-pressed={
                    tf === timeframe && Math.round(visibleCount) === count
                  }
                  onClick={() => {
                    setRangeOpen(false);
                    shift(0);
                    if (tf === timeframe) zoom(count);
                    else {
                      pendingCount.current = count;
                      onRangeInterval(tf);
                    }
                  }}
                >
                  {name}
                </button>
              );
            })}
          </section>
        )}
        <button
          type="button"
          aria-label="Görünən müddət"
          aria-expanded={rangeOpen}
          onClick={() => setRangeOpen((v) => !v)}
          className="h-7 px-2 rounded border border-[#8EA5C0]/25 flex items-center gap-1.5 tabular-nums transition-colors"
        >
          {(() => {
            const mins = Math.max(
              1,
              Math.round((visibleCount * interval) / anchor / 60),
            );
            return mins >= 1440
              ? "D" + Math.round(mins / 1440)
              : mins >= 60
                ? "H" + Math.round(mins / 60)
                : "M" + mins;
          })()}
          <span className={rangeOpen ? "" : "rotate-180"}>
            <AppIcon name="settings/down" size={11} />
          </span>
        </button>

        <div className="hidden sm:flex items-center bg-[#23283B]/90 border border-[#8EA5C0]/15 rounded overflow-hidden">
          <button
            type="button"
            onClick={() => zoom(targetZoom.current * 1.16)}
            aria-label="Qrafiki uzaqlaşdır"
            title="Uzaqlaşdır"
            className="w-7 h-7 flex items-center justify-center text-[#8EA5C0] hover:text-white hover:bg-[#2A3144]"
          >
            <AppIcon name="settings/minus" size={12} />
          </button>
          <button
            type="button"
            onClick={() => zoom(targetZoom.current * 0.86)}
            aria-label="Qrafiki yaxınlaşdır"
            title="Yaxınlaşdır"
            className="w-7 h-7 flex items-center justify-center text-[#8EA5C0] hover:text-white hover:bg-[#2A3144] border-l border-[#8EA5C0]/12"
          >
            <AppIcon name="settings/plus" size={12} />
          </button>
        </div>
      </div>
    </section>
  );
};
