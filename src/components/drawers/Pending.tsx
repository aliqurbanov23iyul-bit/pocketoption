import React, { useState } from "react";
import type { SampleAsset, TradeDirection } from "../../types/trading";
export type Order = {
  asset: SampleAsset;
  amount: number;
  term: number;
  due: number;
  target: number;
  sign: number;
  direction: TradeDirection;
  id: string;
};
export type PendingProps = {
  orders: Order[];
  setOrders: React.Dispatch<React.SetStateAction<Order[]>>;
  asset: SampleAsset;
  amount: number;
  term: number;
  price: number;
  balance: number;
  nowMs: number;
};
export function Pending({
  mode,
  orders,
  setOrders,
  asset,
  amount,
  term,
  price,
  balance,
  nowMs,
}: PendingProps & { mode: string }) {
  const [delay, setDelay] = useState(10),
    [target, setTarget] = useState("");
  const timed = mode === "time";
  function add(direction: TradeDirection) {
    setOrders((prev) => [
      ...prev,
      {
        id: crypto.randomUUID(),
        direction,
        asset,
        amount,
        term,
        due: timed ? performance.now() + delay * 1000 : 0,
        sign: price < +target ? 1 : -1,
        target: +target,
      },
    ]);
  }
  return (
    <div className="space-y-3 text-xs p-3 bg-[#23283b] rounded-lg">
      {mode !== "current" && (
        <>
          <b>
            {asset.symbol} · {amount} · {term} s
          </b>
          <label className="block">
            {timed ? "Gecikmə (saniyə)" : "Hədəf qiyməti · " + price}
            <input
              className="w-full bg-[#191d2e] p-2 mt-2"
              type="number"
              step="any"
              value={timed ? delay : target}
              onChange={(e) =>
                timed ? setDelay(+e.target.value) : setTarget(e.target.value)
              }
            />
          </label>
          <p>Balans çatmasa, sifariş ləğv ediləcək.</p>
          {(["buy", "sell"] as const).map((d) => (
            <button
              key={d}
              className="p-2 mr-2 rounded disabled:opacity-40"
              style={{ background: d === "buy" ? "#32ac41" : "#f3382c" }}
              disabled={
                amount > balance ||
                orders.length >= 20 ||
                (timed
                  ? !(delay >= 1 && delay <= 86400)
                  : !(+target > 0 && +target !== price))
              }
              onClick={() => add(d)}
            >
              {d === "buy" ? "Alış" : "Satış"} planla
            </button>
          ))}
        </>
      )}
      {!orders.length && <p>Gözləyən sifariş yoxdur</p>}
      {orders.map((o) => (
        <div key={o.id} className="border-t border-slate-600 pt-2">
          {o.asset.symbol} · {o.direction === "buy" ? "Alış" : "Satış"} ·{" "}
          {o.amount} ·{" "}
          {o.due ? Math.ceil((o.due - nowMs) / 1000) + " s" : o.target}
          <button
            className="block text-blue-300 p-1"
            onClick={() => setOrders((a) => a.filter((i) => i !== o))}
          >
            Ləğv et
          </button>
        </div>
      ))}
    </div>
  );
}
