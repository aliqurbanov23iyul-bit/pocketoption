import {syncMarket,marketOrigin} from './data/sampleMarketData'
import type { SampleAsset, SimulatedTrade } from "./types/trading";
export type Wallet = 'virtual'|'demo'
const preference=()=> 'qt.wallet.'+document.documentElement.dataset.uid
export function chooseWallet(wallet:Wallet){
 if(snapshot.wallet===wallet)return
 sessionStorage.setItem(preference(),wallet)
 location.reload()
}
export type Snapshot = {
 wallet:Wallet
 balances:Record<Wallet,number>
  training:{durations:number[],scenarios:{id:string;asset:string;starts:string;ends:string;direction:string;duration:number}[]};maxDeposit: number;
  balance: number;
  assets: (SampleAsset & { active: boolean })[];
  trades: any[];
  rows: any[];
};
export let snapshot: Snapshot;
let queue = Promise.resolve();
export function sync(op?: string, payload?: object) {
  const body = op
    ? JSON.stringify({ op, key: crypto.randomUUID(), args: [payload] })
    : undefined;
  const task = queue.then(async () => {
    const wallet=sessionStorage.getItem(preference())==="demo"?"demo":"virtual"; const options = body
      ? {
          method: "POST",
          headers: { "Content-Type": "application/json","X-QT-Wallet":wallet },
          body,
        }
      : { cache: "no-store" as const,headers:{"X-QT-Wallet":wallet} };
    const before=performance.now(); const res = await fetch("/api/terminal", options).catch(() =>
      fetch("/api/terminal", options),
    );
    if (res.status === 401) location.reload();
    const data = await res.json();
    if (!res.ok) throw Object.assign(Error(data.error), { status: res.status });
    syncMarket(data.serverTime-performance.timeOrigin-(before+performance.now())/2);snapshot = data;
    window.dispatchEvent(new Event("qt-sync"));
    return snapshot;
  });
  queue = task.then(
    () => {},
    () => {},
  );
  return task;
}
export function tradeRow(t: any): SimulatedTrade {
  const closed = t.status !== "Açıq";
  return {
    id: t.id,
    assetId: t.instrument.id,
    assetSymbol: t.asset,
    direction: t.side,
    amount: t.amount,
    payoutPercent: t.payoutPercent,
    entryPrice: t.entryPrice,
    openedAt: t.time - marketOrigin(),
    openedClockLabel: t.openedAt.slice(-8),
    durationSec: (t.deadline - t.time) / 1000,
    deadlineAt: t.deadline - marketOrigin(),
    status: closed ? "closed" : "active",
    ...(closed
      ? {
          closePrice: t.currentOrExitPrice,
          outcome:
            t.pnl > 0
              ? ("win" as const)
              : t.pnl < 0
                ? ("loss" as const)
                : ("neutral" as const),
          payoutAmount: t.amount + t.pnl,
          profitAmount: t.pnl,
          dateGroup: new Date(t.deadline).toLocaleDateString("az-AZ", {
            timeZone: "Asia/Baku",
          }),
        }
      : {}),
  };
}
