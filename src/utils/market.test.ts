import test from "node:test";
import assert from "node:assert/strict";
import { getSampleOHLCBars, quote } from "../data/sampleMarketData";
import { SAMPLE_ASSETS as assets } from "../data/sampleAssets";
import { resolveTradeOutcome, computeSettlement } from "./tradingLogic";
test("independent replay and settlement under asset switching", () => {
  const t = performance.now(),
    entry = quote(assets[0], t),
    end = quote(assets[0], t + 3100);
  assert.equal(new Set(assets.map((a) => a.id)).size, 100);
  for (const a of assets) assert.ok(quote(a, t) > 0);
  assert.equal(quote(assets[0], t), entry);
  assert.equal(quote(assets[0], t + 3100), end);
  for (const [a, b] of [
    [entry, end],
    [end, entry],
    [1, 1],
    [1, 2],
    [2, 1],
  ]) {
    const gain = (["buy", "sell"] as const).map(
      (d) =>
        computeSettlement(12, 92, resolveTradeOutcome(d, a, b)).balanceDelta,
    );
    assert.equal(50000 - 24 + gain[0] + gain[1], a === b ? 50000 : 49999.04);
  }
});
test("all timeframe endpoints match identical synthetic tick", () => {
  const t = performance.now();
  for (const f of [
    "S5",
    "S10",
    "S15",
    "S30",
    "M1",
    "M2",
    "M3",
    "M5",
    "M10",
    "M15",
    "M30",
    "H1",
    "H4",
    "D1",
  ] as const) {
    const series = getSampleOHLCBars(assets[4], f, t);
    assert.equal(series.at(-1)?.close, quote(assets[4], t));
    for (const [i, b] of series.entries()) {
      assert.ok(
        b.low <= Math.min(b.open, b.close) &&
          b.high >= Math.max(b.open, b.close),
      );
      if (i) assert.equal(series[i - 1].close, b.open);
    }
  }
});
test("a minute equals twelve complete five-second candles", () => {
  const t = performance.now(),
    b = getSampleOHLCBars(assets[3], "M1", t).at(-2)!,
    a = getSampleOHLCBars(assets[3], "S5", t).filter(
      (i) => i.time >= b.time && i.time < b.time + 60,
    );
  assert.equal(a.length, 12);
  assert.equal(Math.min(...a.map((i) => i.low)), b.low);
  assert.equal(Math.max(...a.map((i) => i.high)), b.high);
});
