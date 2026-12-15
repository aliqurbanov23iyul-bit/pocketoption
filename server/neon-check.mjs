import { db } from "./db.mjs";
import { route } from "./menu.mjs";
import { createSignal, details, evaluate } from "./scenario.mjs";
import { report } from "./bot-admin.mjs";
import assert from "node:assert/strict";
const c = await db.connect();
const q = async (sql, ...args) => (await c.query(sql, args)).rows;
try {
  await c.query("begin");
  const chat = -Date.now();
  let id = chat;
  async function run(callback, text) {
    return route(q, {
      id: --id,
      chat,
      name: "integration-check",
      message: 1,
      callback,
      text,
    });
  }
  const current = await report(q);
  await run(null, "/start");
  const list = await run("list");
  const screen = await run(
    list.view.reply_markup.inline_keyboard[0][0].callback_data,
  );
  const { job } = await run(
    screen.view.reply_markup.inline_keyboard[0][0].callback_data,
  );
  const [x] = await q("select * from qt_bot.jobs where id=$1", job);
  const signal = await createSignal(q, x, Date.now() - 10000);
  const evaluated = evaluate(signal, Number(signal.ends));
  assert.equal(evaluated.outcome, "ok");
  await q(
    "insert into qt_bot.signal_results(signal,actual,outcome) values($1,$2,$3)",
    signal.number,
    evaluated.actual,
    evaluated.outcome,
  );
  const after = await report(q);
  assert.equal(after.total, current.total + 1);
  assert.equal(after.passed, current.passed + 1);
  assert.equal((await q(details + "where s.chat=$1", chat)).length, 1);
  console.log("PASS Neon menu, scenario, result, admin report");
} finally {
  await c.query("rollback");
  c.release();
  await db.end();
}
