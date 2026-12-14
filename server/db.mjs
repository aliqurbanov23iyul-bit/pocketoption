import pg from "pg";
import fs from "node:fs";
import { randomBytes, scrypt, createHash, randomUUID } from "node:crypto";
import { promisify } from "node:util";
import { SAMPLE_ASSETS } from "../src/data/sampleAssets.ts";
if (fs.existsSync(".env.local")) process.loadEnvFile(".env.local");
const url = process.env.QT_DB
  ? null
  : (
      process.env.DATABASE_URL || process.env.DATABASE_URL_DATABASE_URL
    )?.replace("sslmode=require", "sslmode=verify-full");
const local = !url;
if (local) delete process.env.TELEGRAM_BOT_TOKEN;
if (local && !process.env.QT_DB) throw Error("DATABASE_URL required");
const embedded = local ? import('@electric-sql/pglite').then(({PGlite})=>new PGlite(process.env.QT_DB)) : null;
export const db = local ? {
 transaction: async fn=>(await embedded).transaction(fn),
 close: async ()=>(await embedded).close()
} : new pg.Pool({
      connectionString: url,
      enableChannelBinding: true,
      connectionTimeoutMillis: 10000,
    });
export const hash = (s) => createHash("sha256").update(s).digest("hex");
export const derive = async (p, s) =>
  (
    await promisify(scrypt)(p, s, 64, {
      N: 32768,
      r: 8,
      p: 3,
      maxmem: 67108864,
    })
  ).toString("hex");
export const salt = () => randomBytes(16).toString("hex");
export const uuid = randomUUID;
export const stamp = (ms = Date.now()) =>
  new Date(ms + 14400000).toISOString().slice(0, 19).replace("T", " ");
export const check = (ok, message = "Yanlış məlumat", status = 422) => {
  if (!ok) throw Object.assign(Error(message), { status });
};
export async function transaction(fn) {
  async function wrap(c) {
    const q = async (sql, ...args) => (await c.query(sql, args)).rows;
    await q("select pg_advisory_xact_lock(548401)");
    return fn(q);
  }
  if (local) return db.transaction(wrap);
  const c = await db.connect();
  try {
    await c.query("BEGIN");
    const result = await wrap(c);
    await c.query("COMMIT");
    return result;
  } catch (e) {
    await c.query("ROLLBACK");
    throw e;
  } finally {
    c.release();
  }
}
export const put = (q, kind, data, owner = data.accountId || null) =>
  q(
    "insert into qt_events(kind,id,data,owner_id) values($1,$2,$3::jsonb,$4) on conflict(kind,id) do update set data=excluded.data",
    kind,
    data.id,
    JSON.stringify(data),
    owner,
  );
export const notify = (q, category, title, message, relatedId) =>
  put(q, "notifications", {
    id: uuid(),
    category,
    title,
    message,
    relatedId,
    createdAt: stamp(),
    read: false,
  });
export const audit = (q, actor, category, targetId, action, details) =>
  put(q, "auditLogs", {
    id: uuid(),
    timestamp: stamp(),
    adminUser: actor.name,
    category,
    targetId,
    action,
    details,
    ipAddress: actor.ip,
  });
export async function migrate() {
  await transaction(async (q) => {
    await q(
      "create table if not exists qt_migrations(version text primary key, applied timestamptz default now())",
    );
    for (const file of fs.readdirSync("server/migrations").sort()) {
      if (
        (await q("select version from qt_migrations where version=$1", file))
          .length
      )
        continue;
      for (const sql of fs
        .readFileSync("server/migrations/" + file, "utf8")
        .split(";"))
        if (sql.trim()) await q(sql);
      if (file === "001.sql") {
        const catalog = SAMPLE_ASSETS.map((a) => ({
          id: a.id,
          name: a.displayName,
          symbol: a.symbol,
          baseCountry: a.baseCode,
          quoteCountry: a.quoteCode,
          category: {
            currencies: "Valyuta",
            crypto: "Kripto",
            stocks: "Səhm",
            commodities: "Əmtəə",
            indices: "İndeks",
          }[a.category],
          payoutPercent: a.payoutPercent,
          active: true,
          volatilityLabel: "Orta",
          updatedAt: stamp(),
        }));
        await q(
          "insert into qt_events(kind,id,data) select 'otcAssets',x->>'id',x from jsonb_array_elements($1::jsonb) x on conflict do nothing",
          JSON.stringify(catalog),
        );
        await put(q, "settings", {
          id: "main",
          simulationModeLabel: "QT · Simulyasiya",
          apiBaseUrl: "/api",
          neonDatabaseTarget: local ? "PostgreSQL · Lokal" : "Neon PostgreSQL",
          soundNotificationsEnabled: true,
          requireConfirmationModals: true,
          sessionTimeoutMinutes: 480,
          autoCloseExpiredSignals: false,
          maxTestDepositLimit: 10000,
        });
        await put(q, "telegram", {
          id: "main",
          connected: false,
          botUsername: "—",
          channelId: "",
          maskedToken: "—",
          autoDispatch: false,
          defaultAsset: "EUR/USD OTC",
          defaultDuration: "1m",
          totalSent: 0,
          successfulSent: 0,
          failedSent: 0,
          signalHistory: [],
          authorizedAccounts: [],
        });
      }
      await q("insert into qt_migrations(version) values($1)", file);
    }
    if ((await q("select count(*) as n from qt_wallets"))[0].n == 0)
      await q(
        "insert into qt_wallets(id) select public_id from qt_users on conflict do nothing",
      );
  });
  console.log(local ? "PostgreSQL local" : "Neon PostgreSQL");
}
