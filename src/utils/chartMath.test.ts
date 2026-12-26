import test from "node:test";
import assert from "node:assert/strict";
import {
  computeBollingerBands,
  computePriceRange,
  computeSampleRSI,
  computeSMA,
  priceToY,
  staggerMarkerOffsets,
  toHeikinAshi,
  yToPrice,
} from "./chartMath";
import type { OHLCBar } from "../types/trading";

const sampleBars: OHLCBar[] = [
  { time: 1, open: 100, high: 105, low: 98, close: 103 },
  { time: 2, open: 103, high: 108, low: 101, close: 106 },
  { time: 3, open: 106, high: 110, low: 104, close: 109 },
  { time: 4, open: 109, high: 112, low: 105, close: 107 },
];

test("priceToY and yToPrice are inverse transforms", () => {
  const bounds = {
    width: 800,
    height: 400,
    padLeft: 10,
    padRight: 70,
    padTop: 20,
    padBottom: 30,
    minPrice: 0.574,
    maxPrice: 0.576,
    visibleCount: 40,
  };
  const y = priceToY(0.575, bounds);
  const recovered = yToPrice(y, bounds);
  assert.ok(Math.abs(recovered - 0.575) < 1e-7);
});

test("computePriceRange computes padded min/max and exact high/low", () => {
  const range = computePriceRange(sampleBars);
  assert.equal(range.highPrice, 112);
  assert.equal(range.lowPrice, 98);
  assert.ok(range.minPrice < 98);
  assert.ok(range.maxPrice > 112);
});

test("a tighter chart margin still includes off-range trade prices", () => {
  const range = computePriceRange(sampleBars, [95, 115], 0.07);
  assert.equal(range.minPrice, 93.6);
  assert.equal(range.maxPrice, 116.4);
  assert.equal(range.highPrice, 112);
  assert.equal(range.lowPrice, 98);
});

test("toHeikinAshi transforms OHLC bars accurately", () => {
  const ha = toHeikinAshi(sampleBars);
  assert.equal(ha.length, sampleBars.length);
  assert.equal(ha[0].close, (100 + 105 + 98 + 103) / 4);
  assert.equal(ha[1].open, (ha[0].open + ha[0].close) / 2);
});

test("indicators compute SMA, Bollinger Bands, and RSI", () => {
  const sma = computeSMA(sampleBars, 2);
  assert.equal(sma[0], null);
  assert.equal(sma[1], (103 + 106) / 2);

  const bb = computeBollingerBands(sampleBars, 2, 2);
  assert.ok(bb[1] && bb[1].upper > bb[1].mid && bb[1].lower < bb[1].mid);

  const rsi = computeSampleRSI(sampleBars, 2);
  assert.equal(rsi.length, sampleBars.length);
  assert.ok(rsi.every((v) => v >= 0 && v <= 100));
});

test("staggerMarkerOffsets prevents colliding markers at same coordinates", () => {
  const offsets = staggerMarkerOffsets(
    [
      { id: "a", x: 300, y: 150 },
      { id: "b", x: 310, y: 154 },
    ],
    28,
    90,
  );
  assert.equal(offsets.get("a"), 0);
  assert.ok((offsets.get("b") ?? 0) >= 20);
});
