import type { OHLCBar } from "../types/trading";

export interface ChartBounds {
  width: number;
  height: number;
  padLeft: number;
  padRight: number;
  padTop: number;
  padBottom: number;
  minPrice: number;
  maxPrice: number;
  visibleCount: number;
}

export function priceToY(price: number, bounds: ChartBounds): number {
  const plotHeight = Math.max(
    1,
    bounds.height - bounds.padTop - bounds.padBottom,
  );
  const range = Math.max(1e-9, bounds.maxPrice - bounds.minPrice);
  const norm = (price - bounds.minPrice) / range;
  return bounds.padTop + (1 - norm) * plotHeight;
}

export function yToPrice(y: number, bounds: ChartBounds): number {
  const plotHeight = Math.max(
    1,
    bounds.height - bounds.padTop - bounds.padBottom,
  );
  const range = Math.max(1e-9, bounds.maxPrice - bounds.minPrice);
  const norm = 1 - (y - bounds.padTop) / plotHeight;
  return bounds.minPrice + norm * range;
}

export function computePriceRange(
  bars: OHLCBar[],
  extraPrices: number[] = [],
  marginRatio = 0.16,
): { minPrice: number; maxPrice: number; highPrice: number; lowPrice: number } {
  if (bars.length === 0) {
    return { minPrice: 0, maxPrice: 1, highPrice: 1, lowPrice: 0 };
  }
  let high = -Infinity;
  let low = Infinity;
  for (const bar of bars) {
    if (bar.high > high) high = bar.high;
    if (bar.low < low) low = bar.low;
  }
  let minAll = low;
  let maxAll = high;
  for (const p of extraPrices) {
    if (Number.isFinite(p)) {
      if (p > maxAll) maxAll = p;
      if (p < minAll) minAll = p;
    }
  }
  const span = Math.max(1e-6, maxAll - minAll);
  const margin = span * marginRatio;
  return {
    minPrice: minAll - margin,
    maxPrice: maxAll + margin,
    highPrice: high,
    lowPrice: low,
  };
}

export function toHeikinAshi(bars: OHLCBar[]): OHLCBar[] {
  if (bars.length === 0) return [];
  const result: OHLCBar[] = [];
  for (let i = 0; i < bars.length; i++) {
    const b = bars[i];
    const haClose = (b.open + b.high + b.low + b.close) / 4;
    const prev = result[i - 1];
    const haOpen = prev ? (prev.open + prev.close) / 2 : (b.open + b.close) / 2;
    const haHigh = Math.max(b.high, haOpen, haClose);
    const haLow = Math.min(b.low, haOpen, haClose);
    result.push({
      time: b.time,
      open: haOpen,
      high: haHigh,
      low: haLow,
      close: haClose,
    });
  }
  return result;
}

export function computeSMA(
  bars: OHLCBar[],
  period: number,
): Array<number | null> {
  const p = Math.max(2, Math.floor(period));
  return bars.map((_, idx) => {
    if (idx < p - 1) return null;
    let sum = 0;
    for (let j = idx - p + 1; j <= idx; j++) {
      sum += bars[j].close;
    }
    return sum / p;
  });
}

export function computeBollingerBands(
  bars: OHLCBar[],
  period = 20,
  mult = 2,
): Array<{ mid: number; upper: number; lower: number } | null> {
  const p = Math.max(2, Math.floor(period));
  return bars.map((_, idx) => {
    if (idx < p - 1) return null;
    let sum = 0;
    for (let j = idx - p + 1; j <= idx; j++) {
      sum += bars[j].close;
    }
    const mean = sum / p;
    let sq = 0;
    for (let j = idx - p + 1; j <= idx; j++) {
      const d = bars[j].close - mean;
      sq += d * d;
    }
    const std = Math.sqrt(sq / p);
    return {
      mid: mean,
      upper: mean + mult * std,
      lower: mean - mult * std,
    };
  });
}

export function computeSampleRSI(bars: OHLCBar[], period = 14): number[] {
  const p = Math.max(2, Math.floor(period));
  if (bars.length === 0) return [];
  const rsi: number[] = [50];
  let avgGain = 0;
  let avgLoss = 0;
  for (let i = 1; i < bars.length; i++) {
    const change = bars[i].close - bars[i - 1].close;
    const gain = change > 0 ? change : 0;
    const loss = change < 0 ? -change : 0;
    if (i <= p) {
      avgGain += gain / p;
      avgLoss += loss / p;
    } else {
      avgGain = (avgGain * (p - 1) + gain) / p;
      avgLoss = (avgLoss * (p - 1) + loss) / p;
    }
    if (avgLoss === 0) {
      rsi.push(avgGain === 0 ? 50 : 100);
    } else {
      const rs = avgGain / avgLoss;
      rsi.push(100 - 100 / (1 + rs));
    }
  }
  return rsi;
}

export function staggerMarkerOffsets(
  markers: Array<{ id: string; x: number; y: number }>,
  minVerticalGap = 28,
  horizontalThreshold = 90,
): Map<string, number> {
  const offsets = new Map<string, number>();
  const sorted = [...markers].sort((a, b) => a.y - b.y);
  const placed: Array<{ x: number; y: number }> = [];

  for (const m of sorted) {
    let targetY = m.y;
    for (const prev of placed) {
      if (
        Math.abs(prev.x - m.x) < horizontalThreshold &&
        Math.abs(prev.y - targetY) < minVerticalGap
      ) {
        targetY = prev.y + minVerticalGap;
      }
    }
    placed.push({ x: m.x, y: targetY });
    offsets.set(m.id, targetY - m.y);
  }
  return offsets;
}

export function generatePriceGridTicks(
  minPrice: number,
  maxPrice: number,
  targetSteps = 5,
): number[] {
  const range = Math.max(1e-6, maxPrice - minPrice);
  const rawStep = range / Math.max(2, targetSteps);
  const mag = Math.pow(10, Math.floor(Math.log10(rawStep)));
  const norm = rawStep / mag;
  let stepFactor = 1;
  if (norm > 5) stepFactor = 10;
  else if (norm > 2.5) stepFactor = 5;
  else if (norm > 1.5) stepFactor = 2;
  const step = stepFactor * mag;
  const start = Math.ceil(minPrice / step) * step;
  const ticks: number[] = [];
  for (let val = start; val <= maxPrice; val += step) {
    ticks.push(val);
    if (ticks.length > 12) break;
  }
  return ticks;
}

export function ema(values: number[], period: number) {
  const alpha = 2 / (period + 1);
  let v = values[0];
  return values.map((x) => (v += (x - v) * alpha));
}
export function oscillator(b: OHLCBar[], name: string, n: number) {
  const close = b.map((i) => i.close);
  if (name === "rsi") return computeSampleRSI(b, n);
  if (name === "atr")
    return ema(
      b.map(
        (i, k) =>
          Math.max(i.high, b[k - 1]?.close ?? i.open) -
          Math.min(i.low, b[k - 1]?.close ?? i.open),
      ),
      2 * n - 1,
    );
  const slow = ema(close, n + 14);
  return ema(close, n).map((x, i) => x - slow[i]);
}
