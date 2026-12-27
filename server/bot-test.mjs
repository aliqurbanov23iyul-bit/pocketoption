import assert from "node:assert/strict";
process.env.QT_DB = "memory://";
process.env.TELEGRAM_WEBHOOK_SECRET = crypto.randomUUID();
const { db, migrate, transaction, put } = await import("./db.mjs");
const { route } = await import("./menu.mjs");
const { runJob, progress } = await import("./bot-jobs.mjs");
const { plan, evaluate, times, details } = await import("./scenario.mjs");
const { market } = await import("./instruments.mjs");
const { at } = await import("../src/data/sampleMarketData.ts");
const { webhook } = await import("../api/telegram.js");
const { report, saveOptions } = await import("./bot-admin.mjs");
const sql = (s, ...a) => transaction((q) => q(s, ...a));
const expect = (x, part) => assert(x.includes(part), x + " missing " + part);
let id = 1000;
const call = (callback, text, chat = 11, message = 32, n = ++id) =>
  transaction((q) =>
    route(q, { id: n, callback, text, chat, name: "test", message }),
  );
const keys = (v) => v.view.reply_markup.inline_keyboard.flat();
try {
  await migrate();
  await migrate();
  await sql(
    "update qt_events set data=jsonb_set(data,'{connected}','true') where kind='telegram'",
  );
  process.env.TELEGRAM_ACTIVATION_ADMIN_ID = "99999";
  expect((await call(null, "/start")).view.text, "8 rəqəmli");
  expect((await call("keys:new")).view.text, "8 rəqəmli");
  expect((await call("chart")).view.text, "8 rəqəmli");
  expect((await call(null, "/admin", 99999)).view.text, "Admin ayarları");
  for (const chat of [11, 55, 85, 88, ...Array.from({ length: 12 }, (_, i) => 100 + i)]) {
    const panel = await call("keys:new", null, 99999);
    const code = panel.view.text.match(/<code>([0-9]{8})<\/code>/)[1];
    expect((await call(null, code, chat)).view.text, "daimi");
    if (chat === 11) expect((await call(null, code, 55)).view.text, "yanlışdır");
  }
  const start = await call(null, "/start");
  assert.equal(keys(start).length, 5);
  expect(start.view.text, "Məşq mərkəzi");
  assert(
    !/sintetik/i.test(JSON.stringify([start.view, (await call("info")).view])),
  );
  const list = await call("list");
  assert.deepEqual(
    keys(list)
      .filter((x) => x.callback_data.startsWith("a:"))
      .map((k) => k.text.split(" ")[1]),
    ["EUR/USD", "GBP/USD", "USD/JPY", "AUD/CAD", "AUD/CHF"],
  );
  assert.equal(list.view.reply_markup.inline_keyboard.length, 7);
  expect(keys(list)[0].text, "🇪🇺🇺🇸");
  const next = await call("l:1");
  assert.equal(keys(next)[0].text, keys(list)[0].text);
  assert.equal(keys(await call("l:0"))[0].text, keys(list)[0].text);
  await call("search");
  const match = await call(null, "audchf");
  expect(keys(match)[0].text, "AUD/CHF");
  const duration = await call(keys(match)[0].callback_data);
  assert.equal(keys(duration).length, 10);
  expect((await call("back")).view.text, "OTC");
  await call(keys(match)[0].callback_data);
  const choose = keys(duration)[0].callback_data;
  const first = ++id;
  const [j, dup, rapid] = await Promise.all([
    call(choose, null, 11, 32, first),
    call(choose, null, 11, 32, first),
    call(choose, null, 11, 32, ++id),
  ]);
  assert(j.job && dup.duplicate && !rapid.job);
  const calls = [],
    scheduled = [];
  const deps = {
    send: async (m, b) => {
      calls.push([m, b]);
      return { message_id: 777 };
    },
    enqueue: async (k) => scheduled.push(k),
    wait: async () => {},
  };
  await runJob(j.job, deps);
  await runJob(j.job, deps);
  assert.equal(scheduled.length, 1);
  assert.equal(calls.length, 5);
  assert(
    calls
      .slice(0, 4)
      .every(([m, b]) => m === "editMessageText" && b.message_id === 32),
  );
  [10, 40, 70, 100].forEach((x, i) => expect(calls[i][1].text, x + "%"));
  assert.equal(calls[4][0], "editMessageMedia");
  const media = calls[4][1];
  assert.equal(media.media.type, "animation");
  assert.equal(media.media.media, "attach://clip");
  assert.equal(media.clip.toString("ascii", 4, 8), "ftyp");
  expect(media.media.caption, "OTC siqnalı");
  const [sig] = await sql(details);
  expect(media.media.caption, sig.direction === "AL" ? "ALIŞ" : "SATIŞ");
  const photoKey = media.reply_markup.inline_keyboard
    .flat()
    .find((k) => k.callback_data.startsWith("photo:")).callback_data;
  assert.equal((await call(photoKey)).photo.number, sig.number);
  const { operate } = await import("./operations.mjs");
  await sql(
    "insert into qt_users(name,salt,digest) values('simulator','local','test')",
  );
  await sql(
    "insert into qt_sessions(token,name,admin,expires) values('local','simulator',false,now()+interval '1 hour')",
  );
  const terminal = await operate({
    token: "local",
    admin: false,
    method: "GET",
    ip: "127.0.0.1",
  });
  const current = terminal.training.scenarios.find(
    (x) => String(x.id) === String(sig.id),
  );
  assert(current);
  const instrument = terminal.assets.find((a) => a.id === current.asset);
  assert.equal(current.direction, sig.direction);
  assert.equal(at(instrument, Number(current.starts) / 1000), sig.opening);
  assert.equal(at(instrument, Number(current.ends) / 1000), sig.expected);
  assert.equal(terminal.balance, 50000);
  console.log("PASS terminal clock, shared path and unchanged wallet");
  await assert.rejects(runJob(scheduled[0], deps), /early/);
  const done = { ...deps, now: () => +sig.ends + 50 };
  await runJob(scheduled[0], done);
  await runJob(scheduled[0], done);
  assert.equal(calls.length, 6);
  assert.equal(calls[5][0], "sendPhoto");
  expect(calls[5][1].caption, "Modelə uyğun gəldi");
  assert.equal(calls[5][1].photo.readUInt32BE(16), 960);
  assert.equal(calls[5][1].photo.readUInt32BE(20), 540);
  const snapshot = await call(null, "/chart");
  assert.equal(snapshot.chart.symbol, sig.instrument.symbol);
  assert.deepEqual(await call("chart"), {});
  const again = await call("again");
  assert(again.job);
  await runJob(again.job, deps);
  assert.equal(calls[6][0], "sendMessage");
  assert.equal(calls.length, 11);
  assert(
    calls
      .slice(7, 10)
      .every(([m, b]) => m === "editMessageText" && b.message_id === 777),
  );
  assert.equal(calls[10][0], "editMessageMedia");
  assert.equal((await sql(details + "where s.chat=11")).length, 2);
  expect((await call("h:0")).view.text, "AUD/CHF");
  expect((await call("duration")).view.text, "AUD/CHF");
  expect((await call("home")).view.text, "Xoş");
  await call("settings");
  await call("results:0");
  assert.equal(
    (await sql("select results from qt_bot.telegram_users where chat=11"))[0]
      .results,
    false,
  );
  await call("sub");
  await call("stop");
  const users = Array.from({ length: 12 }, (_, i) => i + 100);
  await Promise.all(
    users.map(async (chat, i) => {
      const list = await call("l:" + Math.floor(i / 10), null, chat);
      const dur = await call(keys(list)[i % 5].callback_data, null, chat);
      const j = await call(keys(dur)[i % 8].callback_data, null, chat);
      await runJob(j.job, deps);
    }),
  );
  const sessions = await sql(
    "select state from qt_bot.telegram_sessions where chat>=100",
  );
  assert.equal(new Set(sessions.map((x) => x.state.asset)).size, 5);
  const assets = (await sql("select data from qt_bot.assets")).map((x) =>
    market(x.data),
  );
  let tests = 0;
  for (const a of assets)
    for (const seconds of times)
      for (const side of ["AL", "SAT"]) {
        const p = plan(a, seconds, [side], Date.now());
        assert(p, a.symbol + " " + seconds + " " + side);
        assert.equal(p.direction, side);
        assert.equal(at(a, p.starts / 1000), p.opening);
        assert.equal(at(a, p.ends / 1000), p.expected);
        assert.equal(evaluate(p, p.ends).outcome, "ok");
        tests++;
      }
  console.log("PASS deterministic", tests);
  assert.equal(
    evaluate({ ...sig, direction: "wrong" }, +sig.ends).outcome,
    "miss",
  );
  assert.equal(evaluate({ ...sig, version: 5 }, +sig.ends).outcome, "error");
  const original = await transaction(report);
  assert.equal(original.people, 17);
  assert.equal(original.total, 14);
  await transaction((q) =>
    saveOptions(q, {
      ...original.settings,
      durations: [15],
      directions: ["SAT"],
      welcome: "Yeni mətn",
    }),
  );
  expect((await call(null, "/start")).view.text, "Yeni mətn");
  assert.equal(keys(await call(keys(list)[0].callback_data)).length, 3);
  await sql(
    "update qt_events set data=jsonb_set(data,'{active}','false') where id=$1",
    assets[0].id,
  );
  expect((await call(keys(list)[0].callback_data)).view.text, "əlçatan deyil");
  await transaction((q) =>
    put(q, "otcAssets", {
      id: "new",
      symbol: "AZN/USD OTC",
      name: "Manat",
      active: true,
      category: "Valyuta",
    }),
  );
  await call("search");
  expect((await call(null, "AZN")).view.text, "Aktiv tapılmadı");
  for (let i = 0; i < 6; i++) {
    const screen = await call(
      keys(await call("list", null, 85))[0].callback_data,
      null,
      85,
    );
    const job = await call(keys(screen)[0].callback_data, null, 85, 300 + i);
    await runJob(job.job, deps);
  }
  const firstPage = await call("h:0", null, 85);
  const secondPage = await call("h:1", null, 85);
  assert.equal(firstPage.view.text.match(/#/g).length, 5);
  assert.equal(secondPage.view.text.match(/#/g).length, 1);
  assert.notEqual(firstPage.view.text, secondPage.view.text);
  console.log("PASS signal history pagination 5+1");
  const req = {
    method: "POST",
    headers: {},
    body: {
      update_id: ++id,
      message: {
        message_id: 12,
        from: { id: 55 },
        chat: { id: 55, type: "private" },
        text: "/start",
      },
    },
  };
  const res = {
    setHeader() {},
    status(n) {
      this.code = n;
      return this;
    },
    end() {},
  };
  await webhook(req, res, deps);
  assert.equal(res.code, 403);
  req.headers["x-telegram-bot-api-secret-token"] =
    process.env.TELEGRAM_WEBHOOK_SECRET;
  const offline = [];
  const fail = async () => {
    throw Object.assign(Error("quota"), { code: "53000" });
  };
  for (const data of [
    null,
    "list",
    "l:1",
    "p:1",
    "p:1:60",
    "h:0",
    "p:999:30",
  ]) {
    const body = data
      ? {
          update_id: id,
          callback_query: { message: req.body.message, from: { id: 55 }, data },
        }
      : req.body;
    await webhook({ ...req, body }, res, {
      transact: fail,
      send: async (method, payload) => {
        if (payload.text || payload.caption)
          offline.push({ method, ...payload });
      },
    });
    assert.equal(res.code, 200);
  }
  assert.equal(offline.length, 7);
  for (const item of offline) expect(item.text, "Girişi hazırda yoxlamaq olmur");
  await webhook(req, res, deps);
  assert.equal(res.code, 200);
  const count = calls.length;
  await webhook(req, res, deps);
  assert.equal(calls.length, count);
  req.body = {
    update_id: ++id,
    callback_query: {
      id: "cb",
      message: req.body.message,
      from: { id: 55 },
      data: "list",
    },
  };
  await webhook(req, res, deps);
  assert.equal(calls.at(-1)[0], "editMessageText");
  req.body.update_id = ++id;
  req.body.callback_query.data = "chart";
  await webhook(req, res, deps);
  assert.equal(calls.at(-1)[0], "sendPhoto");
  expect(calls.at(-1)[1].caption, "Məşq");
  req.body.update_id = ++id;
  req.body.callback_query.message.photo = [{}];
  req.body.callback_query.data = "home";
  await webhook(req, res, deps);
  assert.equal(calls.at(-1)[0], "sendMessage");
  req.body.update_id = ++id;
  delete req.body.callback_query.message.photo;
  req.body.callback_query.message.animation = {};
  req.body.callback_query.data = photoKey;
  await webhook(req, res, deps);
  assert.equal(calls.at(-1)[0], "sendMessage");
  expect(calls.at(-1)[1].text, "əlçatan deyil");
  req.body.update_id = ++id;
  req.body.callback_query.message.chat.id = 11;
  req.body.callback_query.from.id = 11;
  await sql(
    "update qt_bot.telegram_sessions set state=state-'lastPhoto' where chat=11",
  );
  await webhook(req, res, deps);
  assert.equal(calls.at(-1)[0], "sendPhoto");
  expect(calls.at(-1)[1].caption, "AUD/CHF");
  const wrong = await call("d:" + keys(list)[0].callback_data.slice(2) + ":10");
  assert(wrong.view);
  const target = await call("list", null, 88);
  const dur2 = await call(keys(target)[0].callback_data, null, 88);
  const faulty = await call(keys(dur2)[0].callback_data, null, 88);
  await runJob(faulty.job, {
    ...deps,
    send: async () => {
      throw Object.assign(Error("Telegram test"), { permanent: true });
    },
  });
  assert.equal(
    (await sql("select state from qt_bot.jobs where id=$1", faulty.job))[0]
      .state,
    "failed",
  );
  assert.equal((await transaction(report)).logs.length, 1);
  const t = Date.now();
  await progress(
    { symbol: "AZN/USD", seconds: 60, ready: "ready" },
    async () => {},
  );
  assert(Date.now() - t >= 4000 && Date.now() - t < 6000);
  console.log(
    "PASS animation ms",
    Date.now() - t,
    "menu search history repeat callbacks 12 parallel users DB settings webhook",
  );
} finally {
  await db.close();
}
