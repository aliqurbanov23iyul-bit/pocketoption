import type { SimulatedTrade } from "../types/trading";
const gap = 1200;
type Group = {
  key: string;
  summary: SimulatedTrade;
  count: number;
  open: number;
  stake: number;
  paid: number;
  last: number;
  weighted: number;
};
export class TradeGroups {
  private groups = new Map<string, Group>();
  private latest = new Map<string, string>();
  clear() {
    this.groups.clear();
    this.latest.clear();
  }
  add(tr: SimulatedTrade) {
    const key = [
      tr.assetId,
      tr.direction,
      tr.durationSec,
      tr.payoutPercent,
    ].join("|");
    let g = this.groups.get(this.latest.get(key) ?? "");
    if (
      !g ||
      g.count !== g.open ||
      tr.openedAt - g.last > gap ||
      tr.openedAt >= g.summary.openedAt + tr.durationSec * 1000
    ) {
      g = {
        key,
        summary: { ...tr },
        count: 0,
        open: 0,
        stake: 0,
        paid: 0,
        last: tr.openedAt,
        weighted: 0,
      };
      this.groups.set(tr.id, g);
      this.latest.set(key, tr.id);
    }
    tr.groupId = g.summary.id;
    g.open++;
    g.count++;
    g.last = tr.openedAt;
    const cents = Math.round(tr.amount * 100);
    g.stake += cents;
    g.weighted += tr.entryPrice * cents;
    g.summary = {
      ...g.summary,
      count: g.count,
      amount: g.stake / 100,
      entryPrice: g.weighted / g.stake,
      deadlineAt: tr.deadlineAt,
    };
    return g.summary;
  }
  active() {
    return Array.from(this.groups.values(), (g) => g.summary).reverse();
  }
  finish(tr: SimulatedTrade): SimulatedTrade | null {
    const id = tr.groupId ?? tr.id,
      g = this.groups.get(id);
    if (!g) throw Error("Sifariş qrupu tapılmadı");
    g.paid += Math.round((tr.payoutAmount ?? 0) * 100);
    if (--g.open) return null;
    this.groups.delete(id);
    if (this.latest.get(g.key) === id) this.latest.delete(g.key);
    const net = g.paid - g.stake;
    return {
      ...g.summary,
      status: "closed",
      outcome: net > 0 ? "win" : net < 0 ? "loss" : "neutral",
      payoutAmount: g.paid / 100,
      profitAmount: net / 100,
    };
  }
}
