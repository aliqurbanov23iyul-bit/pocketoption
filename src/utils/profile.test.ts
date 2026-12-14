import test from "node:test";
import assert from "node:assert/strict";
import { totals, localTime, loyalty } from "../components/account/profileState";
import { computeSettlement } from "./tradingLogic";
import type { SimulatedTrade, TradeOutcome } from "../types/trading";
const trade = (amount: number, outcome: TradeOutcome) =>
  ({
    amount,
    id: "demo",
    assetId: "test",
    assetSymbol: "ABC",
    direction: "buy",
    payoutPercent: 80,
    entryPrice: 1,
    openedAt: 0,
    openedClockLabel: "00:00",
    durationSec: 3,
    status: "closed",
    outcome,
    ...computeSettlement(amount, 80, outcome),
    deadlineAt: Date.UTC(2026, 0, 2, 0, 30) - performance.timeOrigin,
  }) as SimulatedTrade;
test("Net result excludes returned stake and subtracts loss", () => {
  const rows = [trade(10, "win"), trade(20, "loss"), trade(30, "neutral")];
  assert.deepEqual(totals(rows), {
    count: 3,
    wins: 1,
    draw: 1,
    rate: 33.3,
    volume: 60,
    profit: -12,
  });
  assert.equal(totals([]).rate, 0);
  assert.equal(loyalty(rows).xp, 30);
  assert.equal(loyalty(Array(10).fill(rows[0])).level, "Təcrübəli");
});
test("Selected UTC offset crosses midnight for a performance deadline", () => {
  const t = trade(1, "win");
  assert.equal(localTime(-1, t).slice(0, 10), "2026-01-01");
  assert.equal(localTime(4, t).slice(0, 10), "2026-01-02");
});
