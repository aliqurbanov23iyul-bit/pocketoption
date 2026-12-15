import type { OHLCBar, SampleAsset, TimeframeId } from "../types/trading";
export const seconds = (tf: TimeframeId) =>
  Number(tf.slice(1)) * ({ S: 1, M: 60, H: 3600, D: 86400 }[tf[0]] || 1);
export const market = {
  volatility: 1,
  trend: 1,
  consolidation: 0.65,
  seed: 731,
};
let offset=0; export const marketOrigin=()=>performance.timeOrigin+offset;export function syncMarket(ms:number){if(Number.isFinite(ms)&&Math.abs(ms-offset)>100)offset=ms}
const origin = Math.floor(performance.timeOrigin / 86400000) * 86400;
const cache = new Map<string, OHLCBar>();
function noise(x: number, seed: number) {
  let k = Math.floor(x),
    f = x - k;
  function hash(n: number) {
    let h = Math.imul(n ^ seed, 0x45d9f3b);
    h = Math.imul(h ^ (h >>> 16), 0x45d9f3b);
    return ((h ^ (h >>> 16)) >>> 0) / 2147483648 - 1;
  }
  return hash(k) * (1 - f) + hash(k + 1) * f;
}
const seeds = new Map<string, number>();
function sample(a: SampleAsset, t: number) {
  let s = seeds.get(a.id);
  if (!s) {
    s = [...a.id].reduce(
      (h, c) => (Math.imul(h, 31) + c.charCodeAt(0)) | 0,
      market.seed,
    );
    seeds.set(a.id, s);
  }
  const v = 1 + market.consolidation * noise(t / 220, s + 7);
  const move =
    (noise(t * 1.76, s) * 2 +
      noise(t / 4, s + 1) * 5 +
      noise(t / 26, s + 2) * 11) *
      v +
    market.trend *
      (noise(t / 165, s + 3) * 22 +
        noise(t / 1400, s + 4) * 46 +
        noise(t / 18000, s + 5) * 93 +
        noise(t / 370000, s + 6) * 190);
  return a.basePrice + move * a.pipStep * market.volatility;
}
// Historic segments use progressively coarser linear knots. All intervals share the same knots.
const epoch = Math.floor(performance.timeOrigin / 60000) * 60;
function step(t: number) {
  return t >= epoch - 3600
    ? 0.25
    : t >= epoch - 86400
      ? 5
      : t >= origin - 86400 * 10
        ? 60
        : 900;
}
export function at(a: SampleAsset, t: number, d = step(t)) {
  const k = Math.floor(t / d) * d,
    f = (t - k) / d;
  return +(sample(a, k) * (1 - f) + sample(a, k + d) * f).toFixed(a.decimals);
}
export const quote = (a: SampleAsset, ms: number) =>
  at(a, (marketOrigin() + ms) / 1000);
function bar(a: SampleAsset, start: number, end: number) {
  const key = a.id + "|" + start + "|" + end;
  const cached = cache.get(key);
  if (cached) return cached;
  const open = at(a, start),
    close = at(a, end);
  let high = Math.max(open, close),
    low = Math.min(open, close);
  for (let t = start; t < end;) {
    const d = step(t);
    t = (Math.floor(t / d) + 1) * d;
    if (t >= end) break;
    const x = sample(a, t);
    high = Math.max(high, x);
    low = Math.min(low, x);
  }
  const b = {
    time: start,
    open,
    close,
    high: +high.toFixed(a.decimals),
    low: +low.toFixed(a.decimals),
  };
  if (Number.isInteger(end)) {
    if (cache.size >= 6000) cache.delete(cache.keys().next().value!);
    cache.set(key, b);
  }
  return b;
}
let historyKey = "",
  history: OHLCBar[] = [];
export function getSampleOHLCBars(
  a: SampleAsset,
  tf: TimeframeId,
  ms = performance.now(),
) {
  const d = seconds(tf),
    end = (marketOrigin() + ms) / 1000,
    start = Math.floor(end / d) * d;
  const stamp = a.id + ":" + tf + ":" + start;
  if (historyKey !== stamp) {
    historyKey = stamp;
    history = Array.from({ length: 480 }, (_, i) =>
      bar(a, start + (i - 480) * d, start + (i - 479) * d),
    );
  }
  const bars = history.slice();
  const split = Math.max(start, Math.floor(end / 60) * 60);
  const first = bar(a, start, split),
    last = bar(a, split, end);
  bars.push({
    time: start,
    open: first.open,
    high: Math.max(first.high, last.high),
    low: Math.min(first.low, last.low),
    close: last.close,
  });
  return bars;
}
