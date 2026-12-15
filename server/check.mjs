import assert from "node:assert/strict";
import fs from "node:fs";
const url = "http://127.0.0.1:" + process.env.QT_PORT;
const password = process.env.QT_TEST_PASS;
const name = "local" + Date.now(),
  pass = crypto.randomUUID();
function client() {
  let cookie = "";
  return async (path,body,status=200,wallet="virtual") => {
    const r = await fetch(url + "/api/" + path, {
      method: body ? "POST" : "GET",
      headers: {
        Origin: url,"X-QT-Wallet":wallet,
        Cookie: cookie,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(body),
    });
    if (r.headers.has("set-cookie"))
      cookie = r.headers.get("set-cookie").split(";")[0];
    const d = await r.json();
    assert.equal(
      r.status,
      status,
      path + " " + (body?.op || body?.action || "") + " " + (d.error || ""),
    );
    return d;
  };
}
const user = client(),
  admin = client(),
  call = (op, ...args) => ({ op, args, key: crypto.randomUUID() });
await user("admin", undefined, 401);
await user("auth", {
  action: "register",
  username: name,
  password: pass,
  email: name + "@gmail.com",
});
const id = (await user("auth")).user.id;
await user("admin", undefined, 401);
await user("terminal", call("balances.adjust", {}), 403);
await admin("admin/auth", { action: "admin", username: "admin", password });
await admin(
  "admin",
  call("telegram.updateSettings", {
    channelId: "-1234567",
    defaultAsset: "EUR/USD OTC",
    defaultDuration: "1 dəq",
    autoDispatch: false,
  }),
);
const tg = await admin(
  "admin",
  call("telegram.addAuthorizedAccount", "12345678", "@local", "Baş Admin"),
);
assert(tg.telegram.authorizedAccounts.length);
await admin(
  "admin",
  call(
    "telegram.removeAuthorizedAccount",
    tg.telegram.authorizedAccounts[0].id,
  ),
);
await admin(
  "admin",
  call("settings.update", { soundNotificationsEnabled: false }),
);
await admin(
  "admin",
  call("settings.update", { soundNotificationsEnabled: true }),
);
const start = await admin("admin");
assert(start.accounts.find((x) => x.id === id));
assert.equal(start.otcAssets.length >= 100, true);
const dep = call("request", { amount: 200, method: 0 });
let t = await user("terminal", dep);
assert.equal(t.balance, 50000);
assert.equal((await user("terminal", dep)).rows.length, 1);
const rid = t.rows[0].id;
const responses = await Promise.allSettled([
  admin("admin", call("deposits.approve", rid, "ok")),
  admin("admin", call("deposits.approve", rid, "ok")),
]);
assert.equal(responses.filter((x) => x.status === "fulfilled").length, 1);
await admin("admin", call("deposits.approve", rid, ""), 409);
assert.equal((await user("terminal")).balance, 50200);
const wd = await user("terminal", call("request", { amount: -100, method: 0 }));
await admin("admin", call("withdrawals.reject", wd.rows[0].id, "test"));
assert.equal((await user("terminal")).balance, 50200);
const wd2 = await user(
  "terminal",
  call("request", { amount: -100, method: 0 }),
);
await admin("admin", call("withdrawals.approve", wd2.rows[0].id, "ok"));
const edit = call("balances.adjust", {
  accountId: id,
  balanceType: "virtual",
  operation: "subtract",
  amount: 50100,
  reason: "test",
});
await admin("admin", edit);
await admin("admin", edit);
assert.equal((await user("terminal")).balance, 0);
await user("terminal", call("request", { amount: -100, method: 0 }), 409);
await admin(
  "admin",
  call("balances.adjust", { ...edit.args[0], operation: "add", amount: 500 }),
);
const asset = {
  ...start.otcAssets[0],
  id: "OTC-" + crypto.randomUUID(),
  symbol: name,
  payoutPercent: 79,
  active: true,
};
await admin("admin", call("otcAssets.save", asset));
await admin("admin", call("otcAssets.toggleActive", asset.id));
await user(
  "terminal",
  call("trade", { asset: asset.id, side: "buy", amount: 10, duration: 3 }),
  422,
);
await admin("admin", call("otcAssets.save", { ...asset, payoutPercent: 83 }));
const demo=(body)=>user('terminal',body,200,'demo')
const dep2=await demo(call('request',{amount:70,method:0}))
await admin('admin',call('deposits.approve',dep2.rows[0].id,'test'))
assert.equal((await demo()).balance,70)
const out2=await demo(call('request',{amount:-20,method:0}))
await admin('admin',call('withdrawals.approve',out2.rows[0].id,'test'))
assert.equal((await demo()).balance,50)
assert.equal((await user('terminal')).balance,500)
const dt=await demo(call('trade',{asset:asset.id,side:'buy',amount:5,duration:3}))
assert.equal(dt.balance,45)
const tr = await user(
  "terminal",
  call("trade", { asset: asset.id, side: "buy", amount: 10, duration: 3 }),
);
assert.equal(tr.trades[0].payoutPercent, 83);
assert.equal(tr.balance, 490);
await new Promise((r) => setTimeout(r, 3200));
assert.notEqual((await user("terminal")).trades[0].status, "Açıq");
const done=await demo()
assert.equal(done.trades.length,1)
assert.equal(done.balance,50+done.trades[0].pnl)
console.log('PASS wallet isolation, settlements, deposits, withdrawals')
await admin("admin", call("accounts.updateStatus", id, "Bloklanıb"));
await user("terminal", undefined, 401);
await user("auth", { action: "login", username: name, password: pass }, 403);
await admin("admin", call("accounts.updateStatus", id, "Aktiv"));
await user("auth", { action: "login", username: name, password: pass });
const s = await admin("admin", call("notifications.markAllAsRead"));
assert(s.notifications.every((x) => x.read));
assert(s.accounts.find((x) => x.id === id).financeHistory.length >= 5);
console.log(
  "PASS sessions, roles, requests, concurrency, idempotency, ledger, trades, OTC, suspension, notifications",
);
