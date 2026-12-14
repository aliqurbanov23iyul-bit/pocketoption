import { neon } from "@neondatabase/serverless";
import { randomBytes, createHash, timingSafeEqual, scrypt } from "node:crypto";
import { promisify } from "node:util";
const derive = promisify(scrypt);
const hash = (s) => createHash("sha256").update(s).digest("hex");
const equal = (a, b) =>
  timingSafeEqual(Buffer.from(hash(a)), Buffer.from(hash(b)));
const env = process.env;
let ready;
async function init(q) {
  await q`CREATE TABLE IF NOT EXISTS qt_users(name text primary key, salt text not null, digest text not null, created timestamptz default now())`;
  await q`CREATE TABLE IF NOT EXISTS qt_sessions(token text primary key, name text not null, admin boolean not null, expires timestamptz not null)`;
  await q`CREATE TABLE IF NOT EXISTS qt_limits(k text primary key, n int, expires timestamptz)`;
}
export default async function handler(req, res) {
  res.setHeader("Cache-Control", "private, no-store");
  const fail = (status, error) => res.status(status).json({ error });
  try {
    const q = neon(
      env.DATABASE_URL_DATABASE_URL || env.DATABASE_URL || env.POSTGRES_URL,
    );
    await (ready ??= init(q).catch((e) => {
      ready = null;
      throw e;
    }));
    const token = hash(req.cookies?.["__Host-qt"] || "");
    const cookie = (value, age) =>
      res.setHeader(
        "Set-Cookie",
        "__Host-qt=" +
          value +
          "; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=" +
          age,
      );
    const adminName = env.ADMIN_USERNAME?.toLowerCase();
    if (req.method === "GET") {
      const [user] =
        await q`select name,admin from qt_sessions where token=${token} and expires>now()`;
      if (user?.admin) {
        const users =
          await q`select name,created from qt_users order by created desc limit 500`;
        return res.json({ user, users, telegram: !!env.TELEGRAM_BOT_TOKEN });
      }
      return res.json({ user: user || null });
    }
    if (
      req.method !== "POST" ||
      req.headers.origin !== "https://" + req.headers.host ||
      !/^application\/json(;|$)/i.test(req.headers["content-type"] || "")
    )
      return fail(403, "Sorğu qəbul edilmədi");
    const { action, username, password } = req.body || {};
    if (action === "logout") {
      await q`delete from qt_sessions where token=${token}`;
      cookie("", 0);
      return res.json({ ok: true });
    }
    if (
      !["register", "login", "admin", "delete"].includes(action) ||
      typeof username !== "string" ||
      !/^[a-zA-Z0-9_.-]{3,32}$/.test(username) ||
      typeof password !== "string" ||
      password.length < 8 ||
      password.length > 128
    )
      return fail(
        400,
        "İstifadəçi adı 3–32 simvol, şifrə 8–128 simvol olmalıdır.",
      );
    const name = username.toLowerCase(),
      admin = action === "admin";
    const ip = hash(
      req.headers["x-vercel-forwarded-for"] ||
        req.headers["x-real-ip"] ||
        "unknown",
    );
    const [limit] =
      await q`insert into qt_limits values(${ip},1,now()+interval '10 minutes') on conflict(k) do update set n=case when qt_limits.expires<now() then 1 else qt_limits.n+1 end, expires=case when qt_limits.expires<now() then excluded.expires else qt_limits.expires end returning n`;
    if (limit.n > 20) return fail(429, "10 dəqiqə sonra yenidən yoxlayın.");
    const denied = () => fail(401, "Ad və ya şifrə yanlışdır.");
    if (admin) {
      if (
        !env.ADMIN_PASSWORD ||
        name !== adminName ||
        !equal(password, env.ADMIN_PASSWORD)
      )
        return denied();
    } else {
      const register = action === "register";
      const [row] = register
        ? []
        : await q`select salt,digest from qt_users where name=${name}`;
      const salt = row?.salt || randomBytes(16).toString("hex");
      const digest = (
        await derive(password, salt, 64, {
          N: 32768,
          r: 8,
          p: 3,
          maxmem: 67108864,
        })
      ).toString("hex");
      if (register) {
        const added =
          name === adminName
            ? []
            : await q`insert into qt_users(name,salt,digest) values(${name},${salt},${digest}) on conflict do nothing returning name`;
        if (!added.length) return fail(409, "Bu ad artıq istifadə olunur.");
      } else if (!row || !equal(digest, row.digest)) return denied();
      if (action === "delete") {
        const [own] =
          await q`select name from qt_sessions where token=${token} and name=${name} and not admin and expires>now()`;
        if (!own) return denied();
        await q.transaction([
          q`delete from qt_sessions where name=${name} and not admin`,
          q`delete from qt_users where name=${name} and digest=${digest}`,
        ]);
        cookie("", 0);
        return res.json({ ok: true });
      }
    }
    const raw = randomBytes(32).toString("hex"),
      age = admin ? 28800 : 2592000;
    await q.transaction([
      q`delete from qt_limits where expires<now()`,
      q`delete from qt_sessions where expires<now() or token=${token}`,
      q`insert into qt_sessions values(${hash(raw)},${name},${admin},now()+${age}::int*interval '1 second')`,
    ]);
    cookie(raw, age);
    return res.json({ ok: true });
  } catch (e) {
    console.error("auth", e.code || e.name);
    return fail(503, "Hesab xidmətinə qoşulmaq mümkün olmadı.");
  }
}
