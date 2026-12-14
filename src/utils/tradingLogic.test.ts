import test from "node:test";
import assert from "node:assert/strict";
import {
  calculatePayout,
  clampTradeAmount,
  computeSettlement,
  filterAndSortAssets,
  formatCurrency,
  formatDurationClock,
  formatShortCountdown,
  interpolateBalance,
  parseAmountInput,
  resolveTradeOutcome,
  transitionTradingState,
} from "./tradingLogic";
import type { SampleAsset } from "../types/trading";

test("formatCurrency formats USD and AZN cleanly", () => {
  assert.equal(formatCurrency(50000, "USD"), "$50,000.00");
  assert.equal(formatCurrency(17.2, "AZN"), "₼17.20");
});

test("formatDurationClock and formatShortCountdown format times correctly", () => {
  assert.equal(formatDurationClock(3), "00:00:03");
  assert.equal(formatDurationClock(125), "00:02:05");
  assert.equal(formatDurationClock(3661), "01:01:01");
  assert.equal(formatShortCountdown(2400), "00:03");
  assert.equal(formatShortCountdown(65000), "01:05");
});

test("amount parsing and clamping respect virtual balance limits", () => {
  assert.equal(parseAmountInput("12.50abc"), 12.5);
  assert.equal(clampTradeAmount(0, 50000), 1);
  assert.equal(clampTradeAmount(120, 100), 100);
  assert.equal(clampTradeAmount(10, 50000), 10);
});

test("calculatePayout and computeSettlement calculate Win/Loss/Neutral outcomes", () => {
  const { payoutTotal, netProfit } = calculatePayout(10, 72);
  assert.equal(payoutTotal, 17.2);
  assert.equal(netProfit, 7.2);

  const win = computeSettlement(10, 88, "win");
  assert.equal(win.payoutAmount, 18.8);
  assert.equal(win.profitAmount, 8.8);
  assert.equal(win.balanceDelta, 18.8);

  const loss = computeSettlement(10, 88, "loss");
  assert.equal(loss.payoutAmount, 0);
  assert.equal(loss.profitAmount, 0);
  assert.equal(loss.balanceDelta, 0);

  const neutral = computeSettlement(10, 88, "neutral");
  assert.equal(neutral.payoutAmount, 10);
  assert.equal(neutral.profitAmount, 0);
  assert.equal(neutral.balanceDelta, 10);
});

test("resolveTradeOutcome uses only price comparison", () => {
  assert.equal(resolveTradeOutcome("buy", 1.0, 1.05), "win");
  assert.equal(resolveTradeOutcome("sell", 1.0, 1.05), "loss");
  assert.equal(resolveTradeOutcome("buy", 1.0, 1.0), "neutral");
});

test("trading state machine transitions smoothly across hover and trade states", () => {
  let state = transitionTradingState("idle", "HOVER_BUY");
  assert.equal(state, "hoverBuy");
  state = transitionTradingState(state, "HOVER_SELL");
  assert.equal(state, "hoverSell");
  state = transitionTradingState(state, "LEAVE_HOVER");
  assert.equal(state, "idle");
  state = transitionTradingState(state, "OPEN_TRADE");
  assert.equal(state, "opening");
  state = transitionTradingState(state, "ENTER_ACTIVE");
  assert.equal(state, "active");
  state = transitionTradingState(state, "CLOSE_WIN");
  assert.equal(state, "closedWin");
});

test("filterAndSortAssets filters by category, query, favorites and sorts properly", () => {
  const assets: SampleAsset[] = [
    {
      id: "eur-usd",
      symbol: "EUR/USD",
      displayName: "Avro / ABŞ Dolları",
      category: "currencies",
      payoutPercent: 92,
      basePrice: 1.084,
      decimals: 5,
      pipStep: 0.00001,
      baseCode: "EU",
      quoteCode: "US",
      scheduleHours: "00:00 - 24:00",
    },
    {
      id: "aud-chf",
      symbol: "AUD/CHF",
      displayName: "Avstraliya Dolları / İsveçrə Frankı",
      category: "currencies",
      payoutPercent: 72,
      basePrice: 0.575,
      decimals: 5,
      pipStep: 0.00001,
      baseCode: "AU",
      quoteCode: "CH",
      scheduleHours: "00:00 - 24:00",
    },
    {
      id: "btc-usd",
      symbol: "BTC/USD",
      displayName: "Bitcoin / ABŞ Dolları",
      category: "crypto",
      payoutPercent: 85,
      basePrice: 92450,
      decimals: 2,
      pipStep: 0.5,
      baseCode: "BT",
      quoteCode: "US",
      scheduleHours: "24/7",
    },
  ];

  const currencies = filterAndSortAssets(assets, {
    category: "currencies",
    query: "",
    favorites: new Set(["aud-chf"]),
    sortBy: "payout_desc",
  });
  assert.equal(currencies.length, 2);
  assert.equal(currencies[0].id, "eur-usd");

  const favs = filterAndSortAssets(assets, {
    category: "favorites",
    query: "aud",
    favorites: new Set(["aud-chf"]),
    sortBy: "name_asc",
  });
  assert.equal(favs.length, 1);
  assert.equal(favs[0].id, "aud-chf");
});

test("interpolateBalance eases smoothly between bounds", () => {
  assert.equal(interpolateBalance(50000, 50010, 0), 50000);
  assert.equal(interpolateBalance(50000, 50010, 1), 50010);
  const mid = interpolateBalance(50000, 50010, 0.5);
  assert.ok(mid > 50000 && mid < 50010);
});
