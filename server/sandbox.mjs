// Local-only PostgreSQL. Never reads or changes the Neon configuration.
import { spawn, execFileSync } from "node:child_process";
import fs from "node:fs";
import { resolve, join } from "node:path";
import { randomBytes } from "node:crypto";
import { parseEnv } from "node:util";
import pg from "pg";
const dir = resolve(".qt-local"),
  data = join(dir, "data"),
  file = join(dir, "local.env");
const windows = process.platform === "win32",
  platform = windows ? "windows" : process.platform;
const pkg = "@embedded-postgres/" + platform + "-" + process.arch;
const home = join(dir, "node_modules", pkg),
  bin = (name) => join(home, "native", "bin", name + (windows ? ".exe" : ""));
const run = (file, args, env = process.env) =>
  execFileSync(file, args, { stdio: "inherit", env });
fs.mkdirSync(dir, { recursive: true, mode: 0o700 });
if (!fs.existsSync(bin("postgres"))) {
  run(process.execPath, [
    process.env.npm_execpath,
    "install",
    "--prefix",
    dir,
    "--ignore-scripts",
    "--no-audit",
    "--no-fund",
    pkg + "@19.0.0-beta.20",
  ]);
  const hydrate = join(home, "scripts/hydrate-symlinks.js");
  if (fs.existsSync(hydrate)) run(process.execPath, [hydrate]);
}
const random = () => randomBytes(32).toString("hex");
if (!fs.existsSync(file))
  fs.writeFileSync(
    file,
    [
      "DATABASE_URL=postgres://postgres:" +
        random() +
        "@127.0.0.1:55488/postgres",
      "APP_URL=http://localhost:3228",
      "SESSION_SECRET=" + random(),
      "ADMIN_EMAIL=admin@qt.local",
      "ADMIN_PASSWORD=" + random(),
      "TELEGRAM_BOT_TOKEN=",
      "TELEGRAM_WEBHOOK_SECRET=",
      "TELEGRAM_ALLOWED_USER_IDS=",
    ].join("\n"),
    { mode: 0o600, flag: "wx" },
  );
const config = parseEnv(fs.readFileSync(file, "utf8"));
const env = { ...process.env, ...config, PGOPTIONS: "", VERCEL: "" };
const url = new URL(config.DATABASE_URL);
if (url.hostname !== "127.0.0.1" || url.port !== "55488")
  throw Error("Yalnız yerli baza");
if (!fs.existsSync(join(data, "PG_VERSION"))) {
  const pw = join(dir, "init.pw");
  fs.writeFileSync(pw, url.password + "\n", { mode: 0o600 });
  try {
    run(bin("initdb"), [
      "-D",
      data,
      "-U",
      "postgres",
      "--auth=scram-sha-256",
      "--pwfile=" + pw,
      "--encoding=UTF8",
      "--locale=C",
    ]);
  } finally {
    fs.unlinkSync(pw);
  }
}
const db = spawn(
  bin("postgres"),
  [
    "-D",
    data,
    "-h",
    "127.0.0.1",
    "-p",
    url.port,
    "-c",
    "unix_socket_directories=",
  ],
  { stdio: "inherit", env },
);
const children = [];
let stopped = false;
function stop() {
  if (stopped) return;
  stopped = true;
  for (const c of children) c.kill();
  if (db.exitCode === null) db.kill("SIGINT");
}
process.on("SIGINT", stop);
process.on("SIGTERM", stop);
db.on("exit", stop);
try {
  for (let n = 0; n < 80; n++) {
    await new Promise((r) => setTimeout(r, 150));
    if (stopped) throw Error("PostgreSQL başlamadı");
    const client = new pg.Client({
      connectionString: config.DATABASE_URL,
      connectionTimeoutMillis: 750,
    });
    try {
      await client.connect();
      break;
    } catch (e) {
      if (n === 79) throw e;
    } finally {
      await client.end();
    }
  }
  const args = (name) => ["--import", "tsx", "server/" + name + ".ts"];
  run(process.execPath, args("migrate"), env);
  console.log("İdarəçi məlumatları: .qt-local/local.env");
  for (const name of ["worker", "local"]) {
    const child = spawn(process.execPath, args(name), {
      env,
      stdio: "inherit",
    });
    children.push(child);
    child.on("exit", stop);
  }
} catch (e) {
  stop();
  throw e;
}
