import assert from "node:assert/strict";
import { chromium } from "playwright";
import { pool, env, assets, price, direction } from "./db.js";
import { telegram, tick, outcome, snapshot } from "./bot.js";
import { quote } from "../src/data/sampleMarketData.js";
import { randomUUID } from "node:crypto";
const origin = env.APP_URL!;
assert.equal(origin, "http://localhost:3228");
assert.equal(env.PGOPTIONS, "-c search_path=qt_test");
const password = randomUUID(),
  email = "test@qt.local",
  account = { email, password, confirm: password };
function client() {
  let cookie = "";
  return async (op: string, body: any = {}, status = 200) => {
    const r = await fetch(origin + "/api/qt", {
      method: "POST",
      headers: {
        origin,
        cookie,
        "content-type": "application/json",
        "x-qt": "1",
      },
      body: JSON.stringify({ key: randomUUID(), op, ...body }),
    });
    const x = await r.json();
    assert.equal(r.status, status, op + " " + JSON.stringify(x).slice(0, 120));
    if (r.headers.has("set-cookie")) {
      assert.match(r.headers.get("set-cookie")!, /HttpOnly/);
      cookie = r.headers.get("set-cookie")!.split(";")[0];
    }
    return x;
  };
}
const u = client(),
  a = client(),
  v = client();
assert.equal((await u("register", account)).uid, 102848058);
assert.equal(
  (await v("register", { ...account, email: "two@qt.local" })).uid,
  102848059,
);
await u("logout");
await u("state", {}, 401);
await u("login", account);
await u("panel", { tab: "users" }, 403);
await a("admin", { email: env.ADMIN_EMAIL, password: env.ADMIN_PASSWORD });
for (const tab of [
  "dashboard",
  "users",
  "sessions",
  "deposits",
  "withdrawals",
  "wallets",
  "trades",
  "notifications",
  "cashback",
  "settings",
  "audit_logs",
  "test_scenarios",
  "telegram_users",
  "promo_codes",
])
  await a("panel", { tab });
console.log("OK auth, IDs, roles, 14 admin views");
const balance = async () => (await u("state")).balance;
const key = randomUUID();
await u("request", { method: 0, amount: 170, key });
await u("request", { method: 0, amount: 170, key }, 409);
const id = (await u("finance")).rows[0].id;
const approval = { tab: "deposits", id, status: "approved" };
await a("decide", approval);
await a("decide", approval, 409);
assert.equal(await balance(), 50170);
for (const status of ["cancelled", "rejected", "approved"]) {
  await u("request", { method: 44, amount: 170, out: true });
  assert.equal(await balance(), 50000);
  const id = (await u("finance")).rows[0].id;
  await (status === "cancelled" ? u : a)("decide", {
    tab: "withdrawals",
    status,
    id,
  });
  assert.equal(await balance(), status === "approved" ? 50000 : 50170);
}
await u("request", { method: 44, amount: 50001, out: true }, 400);
await a("promo", { code: "QT5", amount: 5 });
await u("redeem", { code: "QT5" });
await u("redeem", { code: "QT5" }, 409);
assert.equal(await balance(), 50005);
console.log("OK ledger, requests, promo, duplicate guard");
for (const d of ["buy", "sell"])
  await u("trade", { amount: 10, term: 3, direction: d, id: assets[0].id });
assert.equal(await balance(), 49985);
await new Promise((r) => setTimeout(r, 3050));
const state = await u("state");
assert.equal(state.trades.length, 2);
for (const x of state.trades) {
  assert.equal(x.status, "closed");
  assert.equal(x.closePrice, price(x.assetId, x.deadlineAt));
  assert.equal(
    x.entryPrice,
    quote(assets[0], x.openedAt - performance.timeOrigin),
  );
}
assert.equal(
  state.balance,
  49985 + state.trades.reduce((sum, x) => sum + x.payoutAmount, 0),
);
if ((await u("finance")).bonus) await u("claim");
const scenarios = (await a("panel", { tab: "test_scenarios" })).rows;
assert.equal(scenarios.length, 6);
assert(scenarios.every((x) => x.ok));
await snapshot();
assert.equal(
  (await pool.query("select * from candles")).rowCount,
  assets.length,
);
console.log("OK trading, chart prices, OHLC, scenarios 6/6");
const realFetch = global.fetch,
  messages: any[] = [];
env.TELEGRAM_ALLOWED_USER_IDS = "42";
env.TELEGRAM_BOT_TOKEN = randomUUID();
global.fetch = async (url, options) => {
  assert(String(url).startsWith("https://api.telegram.org/"));
  messages.push(JSON.parse(String(options.body)));
  return Response.json({ ok: true });
};
const message = { from: { id: 42 }, chat: { id: 42, type: "private" } };
await telegram({ message: { ...message, from: { id: 43 }, text: "/start" } });
assert(!messages.length);
for (const cmd of ["start", "signal", "settings", "status", "help", "history"])
  await telegram({
    update_id: randomUUID(),
    message: { ...message, text: "/" + cmd },
  });
assert.equal(messages.length, 6);
assert.equal(messages[0].reply_markup.inline_keyboard.flat().length, 5);
const cb = (data: string) =>
  telegram({
    update_id: randomUUID(),
    callback_query: { id: "1", message, from: message.from, data },
  });
await cb(messages[1].reply_markup.inline_keyboard[0][0].callback_data);
const keys = messages.at(-1).reply_markup.inline_keyboard;
assert.equal(keys.length, 7);
await cb(keys[0][0].callback_data);
global.fetch = realFetch;
const s = (await u("state")).signals[0];
assert.equal(direction(s.asset, s.t, s.duration), s.expected);
assert.equal(outcome({ ...s, expected: "bad" }, +s.t + 5000), "Uyğun deyil");
assert.equal(outcome(s, +s.t + 70000), "Vaxtı keçib");
await new Promise((r) => setTimeout(r, +s.t + 5100 - Date.now()));
global.fetch = async (url, o) => {
  messages.push(JSON.parse(String(o.body)));
  return Response.json({ ok: true });
};
await tick();
global.fetch = realFetch;
assert.match(messages.at(-1).text, /UĞURLA/);
assert.equal((await u("state")).signals[0].result, "Uyğundur");
console.log("OK mocked Telegram, buttons, signal sync and worker");
await u("profile", { nick: "Test", avatar: 1 });
assert.equal((await u("state")).user.nick, "Test");
await u("message", { body: "Qeyd" });
assert.equal((await u("state")).messages[0].body, "Qeyd");
await u("order", {
  amount: 2,
  term: 30,
  direction: "sell",
  delay: 1,
  id: assets[0].id,
});
await new Promise((r) => setTimeout(r, 1100));
await tick();
const ordered = await u("state");
assert(!ordered.orders.length);
await u("extend", { id: ordered.trades.find((x) => x.status === "active").id });
assert((await u("state")).trades.some((x) => x.durationSec === 60));
await u("express");
assert.equal(
  (await u("state")).trades.filter((x) => x.status === "active").length,
  3,
);
assert((await a("details", { id: 102848058 })).entries.length);
console.log(
  "OK profile, notes, timed order, extension, express, account details",
);
const browser = await chromium.launch({
  executablePath: env.CHROMIUM,
  args: ["--no-sandbox", "--disable-gpu", "--disable-dev-shm-usage"],
});
try {
  for (const width of [1366, 390]) {
    const page = await browser.newPage({ viewport: { width, height: 844 } });
    page.setDefaultTimeout(6500);
    const errors: string[] = [];
    page.on("pageerror", (e) => {
      errors.push(e.message);
      console.log(e.message);
    });
    await page.goto(origin + "/giris.html");
    await page.locator("[name=email]").fill(email);
    await page.locator("[name=password]").fill(password);
    await page.locator("form button").click();
    await page.getByTestId("buy-btn").waitFor();
    await page.getByTestId("buy-btn").click();
    await page.waitForTimeout(500);
    assert((await u("state")).trades.some((x) => x.status === "active"));
    for (const path of [
      "depozit",
      "cixaris",
      "tarixce",
      "kassam",
      "kesbek",
      "promokodlar",
      "profil",
      "tehlukesizlik",
      "siqnallar",
    ]) {
      await page.goto(origin + "/" + path + ".html");
      await page.waitForTimeout(400);
      assert(await page.locator("#root").innerText(), path);
      if (path === "depozit") {
        await page.locator(".fm-tile").first().click();
        await page.locator(".fm-detail input[type=number]").fill("9999");
        await page.locator(".fm-detail .fm-primary").click();
        await page.getByText("Sorğu gözləyir", { exact: false }).waitFor();
      }
      if (path === "cixaris") {
        await page.locator(".fm-out input[type=number]").fill("25");
        await page.locator(".fm-out .fm-primary").click();
        await page.getByText("Sorğu gözləyir", { exact: false }).waitFor();
      }
    }
    await page.goto(origin + "/admin.html");
    await page.locator("[name=email]").fill(env.ADMIN_EMAIL!);
    await page.locator("[name=password]").fill(env.ADMIN_PASSWORD!);
    await page.locator("form button").click();
    await page.locator(".qtmetrics div").first().waitFor();
    assert.deepEqual(errors, []);
    console.log("OK Chromium", width);
    await page.close();
  }
} finally {
  await browser.close();
}
const next = randomUUID();
await u("password", { old: password, password: next, confirm: next });
await u("login", { email, password: next });
await a("toggle", { id: 102848058 });
await u("state", {}, 401);
console.log("OK password, disable and revoke");
await pool.end();
