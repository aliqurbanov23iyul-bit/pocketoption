import pg from "pg";
import { at } from "../src/data/sampleMarketData.js";
import { SAMPLE_ASSETS as assets } from "../src/data/sampleAssets.js";
import {
  resolveTradeOutcome,
  computeSettlement,
} from "../src/utils/tradingLogic.js";
export { assets };
export const env = process.env,
  pool = new pg.Pool({
    connectionString: env.DATABASE_URL,
    max: 4,
    idleTimeoutMillis: 5000,
  });
export function check(x: any, msg = "Sorğu yanlışdır", status = 400) {
  if (!x) throw Object.assign(Error(msg), { status });
}
export const asset = (id: string) => {
  const a = assets.find((x) => x.id === id);
  check(a);
  return a!;
};
export const price = (id: string, t: number) => at(asset(id), t / 1000);
export const direction = (id: string, t: number, d: number) =>
  Math.sign(price(id, +t + d * 1000) - price(id, +t)) === 1
    ? "buy"
    : price(id, +t + d * 1000) === price(id, +t)
      ? "flat"
      : "sell";
export const clock = (t: number) =>
  new Date(+t + 14400000).toISOString().slice(11, 19);
export type Query = (sql: string, ...values: any[]) => Promise<any[]>;
export async function tx<T>(fn: (q: Query) => Promise<T>) {
  const client = await pool.connect();
  try {
    await client.query("begin");
    const result = await fn(
      async (sql, ...values) => (await client.query(sql, values)).rows,
    );
    await client.query("commit");
    return result;
  } catch (e) {
    await client.query("rollback");
    throw e;
  } finally {
    client.release();
  }
}
export async function move(q: Query, u: number, n: number, kind: string) {
  const [r] = await q(
    "update wallets set balance=balance+$1 where uid=$2 and balance+$1>=0 returning balance",
    n,
    u,
  );
  check(r, "Balans kifayət deyil");
  await q(
    "insert into wallet_transactions(uid,delta,balance,kind) values($1,$2,$3,$4)",
    u,
    n,
    r.balance,
    kind,
  );
}
export async function settle(q: Query, u: number) {
  const now = Date.now();
  const due = await q(
    "select * from trades where uid=$1 and not closed and deadline<=$2 order by deadline,id for update",
    u,
    now,
  );
  for (const { id, data: d } of due) {
    d.closePrice = price(d.assetId, d.deadlineAt);
    d.outcome = resolveTradeOutcome(d.direction, d.entryPrice, d.closePrice);
    const s = computeSettlement(d.amount, d.payoutPercent, d.outcome);
    Object.assign(d, {
      status: "closed",
      profitAmount: s.profitAmount,
      payoutAmount: s.payoutAmount,
      dateGroup: new Date(d.deadlineAt).toLocaleDateString("az-AZ", {
        timeZone: "Asia/Baku",
      }),
    });
    await q("update trades set closed=true,data=$1 where id=$2", d, id);
    if (s.balanceDelta)
      await move(q, u, Math.round(s.balanceDelta * 100), "Nəticə " + id);
    if (d.outcome === "loss")
      await q(
        "insert into cashback select $1,$2,round($3::numeric*value),false from settings where key='cashback' and round($3::numeric*value)>0",
        id,
        u,
        d.amount,
      );
  }
}
export async function openTrade(
  q: Query,
  u: number,
  id: string,
  n: number,
  d: number,
  side: string,
) {
  const m = asset(id);
  check(
    n >= 100 &&
      n <= 5000000 &&
      Number.isInteger(d) &&
      d >= 3 &&
      d <= 14400 &&
      ["buy", "sell"].includes(side),
  );
  const t = Date.now(),
    end = t + d * 1000;
  const data = {
    assetId: id,
    assetSymbol: m.symbol,
    direction: side,
    amount: n / 100,
    payoutPercent: m.payoutPercent,
    entryPrice: price(id, t),
    openedAt: t,
    openedClockLabel: clock(t),
    durationSec: d,
    deadlineAt: end,
    status: "active",
  };
  const [r] = await q(
    "insert into trades(uid,asset,deadline,data) values($1,$2,$3,$4) returning id",
    u,
    id,
    end,
    data,
  );
  await move(q, u, -n, "Ticarət " + r.id);
  return { ...data, id: r.id };
}
export async function processOrders(q: Query, u: number) {
  const rows = await q(
    "select * from orders where uid=$1 order by created for update",
    u,
  );
  for (const o of rows) {
    const now = Date.now();
    if (o.due ? +o.due > now : (price(o.asset, now) - o.target) * o.sign < 0)
      continue;
    const [w] = await q(
      "select balance from wallets where uid=$1 for update",
      u,
    );
    if (+w.balance >= +o.amount)
      await openTrade(q, u, o.asset, +o.amount, o.term, o.direction);
    else
      await q(
        "insert into audit_logs(actor,action,target) values($1,'Sifariş üçün balans çatmır',$2)",
        String(u),
        o.id,
      );
    await q("delete from orders where id=$1", o.id);
  }
}
