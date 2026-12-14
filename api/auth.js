import { isIP } from "node:net";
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
  await q`CREATE SEQUENCE IF NOT EXISTS qt_public_id START 10000000`;
  await q`ALTER TABLE qt_users ADD COLUMN IF NOT EXISTS public_id bigint NOT NULL DEFAULT nextval('qt_public_id'), ADD COLUMN IF NOT EXISTS email text, ADD COLUMN IF NOT EXISTS display_name text`;
  await q`CREATE UNIQUE INDEX IF NOT EXISTS qt_unique_id ON qt_users(public_id)`;
  await q`CREATE UNIQUE INDEX IF NOT EXISTS qt_unique_email ON qt_users(lower(email))`;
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
        await q`select s.name,s.admin,u.public_id::text as id,u.email,u.display_name as display from qt_sessions s left join qt_users u on u.name=s.name and not s.admin where s.token=${token} and expires>now()`;
      if (user?.admin) {
        const users =
          await q`select name,created from qt_users order by created desc limit 500`;
        return res.json({ user, users, telegram: !!env.TELEGRAM_BOT_TOKEN });
      }
      if (user) {
        const address = String(
          req.headers["x-vercel-forwarded-for"] ||
            req.headers["x-real-ip"] ||
            req.headers["x-forwarded-for"] ||
            "",
        )
          .split(",")[0]
          .trim();
        user.ip = isIP(address) ? address : null;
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
        const email =
          typeof req.body.email === "string"
            ? req.body.email.trim().toLowerCase()
            : "";
        if (
          !/^[a-z0-9](?:[a-z0-9.]{0,62}[a-z0-9])?@gmail[.]com$/.test(email) ||
          email.includes("..")
        )
          return fail(400, "Düzgün Gmail ünvanı daxil edin.");
        const added =
          name === adminName
            ? []
            : await q`insert into qt_users(name,salt,digest,email,display_name) values(${name},${salt},${digest},${email},${username}) on conflict do nothing returning name`;
        if (!added.length)
          return fail(409, "Bu ad və ya Gmail ünvanı artıq istifadə olunur.");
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
