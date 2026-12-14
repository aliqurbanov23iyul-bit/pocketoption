import { spawn } from "node:child_process";
import { pool, env } from "./db.js";
import assert from "node:assert/strict";
assert.equal(env.APP_URL, "http://localhost:3228");
assert.equal(new URL(env.DATABASE_URL!).hostname, "127.0.0.1");
assert(!env.PGOPTIONS);
assert(
  await fetch(env.APP_URL!).then(
    () => false,
    () => true,
  ),
  "Stop localhost first",
);
const child = (name: string) =>
  spawn(process.execPath, ["--import", "tsx", "server/" + name + ".ts"], {
    env: { ...env, PGOPTIONS: "-c search_path=qt_test" },
    stdio: "inherit",
  });
function run(name: string) {
  return new Promise<void>((ok, fail) =>
    child(name).on("exit", (code) => (code ? fail(Error(name)) : ok())),
  );
}
await pool.query("create schema qt_test");
try {
  await run("migrate");
  const app = child("local");
  try {
    for (let i = 0; i < 50; i++) {
      await new Promise((r) => setTimeout(r, 200));
      if (
        await fetch(env.APP_URL!).then(
          (r) => r.ok,
          () => false,
        )
      )
        break;
    }
    await run("integration");
  } finally {
    app.kill();
  }
} finally {
  await pool.query("drop schema qt_test cascade");
  await pool.end();
}
