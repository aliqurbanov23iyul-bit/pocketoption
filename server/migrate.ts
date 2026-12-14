import { pool, env, assets, direction } from "./db.js";
import fs from "node:fs";
const c = await pool.connect();
try {
  await c.query("begin");
  await c.query(fs.readFileSync("server/001.sql", "utf8"));
  await c.query(
    "insert into assets select id,symbol from jsonb_to_recordset($1) as x(id text,symbol text) on conflict do nothing",
    [JSON.stringify(assets)],
  );
  if (env.ADMIN_EMAIL)
    await c.query(
      "insert into admin_users(email) values($1) on conflict do nothing",
      [env.ADMIN_EMAIL.toLowerCase()],
    );
  for (const [i, d] of [5, 15, 30, 60, 120, 300].entries()) {
    const a = assets[i].id,
      t = 1767225600000 + i * 83000;
    await c.query(
      "insert into test_scenarios values($1,$2,$3,$4,$5) on conflict do nothing",
      ["QT-" + d, a, t, d, ["buy", "sell", "sell", "buy", "sell", "sell"][i]],
    );
  }
  await c.query("commit");
} finally {
  c.release();
  await pool.end();
}
