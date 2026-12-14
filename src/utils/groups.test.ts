import test from "node:test";
import assert from "node:assert/strict";
import { TradeGroups } from "./tradeGroups";
import type { SimulatedTrade } from "../types/trading";
function trade(i: number): SimulatedTrade {
  return {
    id: String(i),
    assetId: "aud",
    assetSymbol: "AUD/CHF",
    direction: "buy",
    amount: 10,
    payoutPercent: 92,
    entryPrice: 0.58,
    openedAt: i * 100,
    openedClockLabel: "",
    durationSec: 30,
    deadlineAt: 30000 + i * 100,
    status: "active",
  };
}
for (const wins of [0, 4, 10])
  test("10 grouped trades with " + wins + " wins", () => {
    const groups = new TradeGroups();
    const trades = Array.from({ length: 10 }, (_, i) => trade(i));
    trades.forEach((t) => groups.add(t));
    assert.equal(groups.active().length, 1);
    assert.equal(groups.active()[0].amount, 100);
    const results = trades
      .map((t, i) => groups.finish({ ...t, payoutAmount: i < wins ? 19.2 : 0 }))
      .filter(Boolean);
    assert.equal(results.length, 1);
    assert.equal(results[0]?.payoutAmount, (wins * 1920) / 100);
    assert.equal(results[0]?.profitAmount, (wins * 1920 - 10000) / 100);
    assert.equal(groups.active().length, 0);
  });
test("separate bursts, sides, assets and durations", () => {
  const groups = new TradeGroups();
  groups.add(trade(0));
  groups.add(trade(13));
  groups.add({ ...trade(14), direction: "sell" });
  groups.add({ ...trade(15), assetId: "eur" });
  groups.add({ ...trade(16), durationSec: 20 });
  assert.equal(groups.active().length, 5);
});
