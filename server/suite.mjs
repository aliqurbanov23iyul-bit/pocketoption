import { execFileSync, spawn } from "node:child_process";
import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { once } from "node:events";
const env = {
  ...process.env,
  QT_PORT: "3327",
  QT_DB: join(mkdtempSync(join(tmpdir(), "qt-panel-")), "pg"),
};
const run = (f) =>
  execFileSync(process.execPath, ["server/" + f + ".mjs"], {
    env,
    encoding: "utf8",
    timeout: 120000,
    stdio: "pipe",
  });
env.QT_TEST_PASS = run("create").trim().split(/\s+/).at(-1);
let refused = false;
try {
  run("create");
} catch (e) {
  refused = String(e.stderr).includes("İlk admin artıq yaradılıb");
}
if (!refused) throw Error("Duplicate admin bootstrap");
console.log("PASS one-time admin creation");
const child = spawn(process.execPath, ["server/local.mjs"], {
  env,
  stdio: ["ignore", "pipe", "inherit"],
});
try {
  await new Promise((ok, fail) => {
    child.once("exit", () => fail(Error("test server stopped")));
    child.stdout.on("data", (s) => {
      if (s.toString().includes("http://localhost:")) ok();
    });
  });
  for (const f of ["check", "browser", "flow"]) console.log(run(f));
} finally {
  child.kill();
}
