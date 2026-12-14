import {
  check,
  transaction,
  derive,
  salt,
  hash,
  notify,
  audit,
} from "./db.mjs";
import { timingSafeEqual } from "node:crypto";
export async function session(q, r, admin) {
  const [u] = await q(
    "select s.name,s.admin,s.started,u.public_id::text as id,u.email,u.display_name as display,u.status from qt_sessions s left join qt_users u on s.name=u.name and not s.admin where s.token=$1 and s.admin=$2 and expires>now()",
    r.token,
    admin,
  );
  if (!u || (!admin && u.status !== "Aktiv")) return null;
  return { ...u, ip: r.ip };
}
export async function auth(r, res) {
  const admin = r.admin;
  const { username, password, action, email } = r.body;
  if (r.method === "GET")
    return transaction(async (q) => ({ user: await session(q, r, admin) }));
  function cookie(raw, seconds) {
    res.setHeader(
      "Set-Cookie",
      r.key +
        "=" +
        raw +
        "; Path=/; HttpOnly; SameSite=Strict; Max-Age=" +
        seconds +
        (r.secure ? "; Secure" : ""),
    );
  }
  if (action === "logout") {
    await transaction(async (q) => {
      await q(
        "delete from qt_sessions where token=$1 and admin=$2",
        r.token,
        admin,
      );
    });
    cookie("", 0);
    return { ok: true };
  }
  check(
    (admin ? action === "admin" : ["login", "register"].includes(action)) &&
      typeof username === "string" &&
      /^[a-zA-Z0-9_.-]{3,32}$/.test(username) &&
      typeof password === "string" &&
      password.length >= 8 &&
      password.length <= 128,
    "Ad 3–32, şifrə 8–128 simvol olmalıdır.",
  );
  const name = username.toLowerCase(),
    register = action === "register",
    mail = String(email || "")
      .trim()
      .toLowerCase();
  if (register)
    check(
      name !== "admin" &&
        /^[a-z0-9][a-z0-9.]{0,62}[a-z0-9]@gmail[.]com$/.test(mail) &&
        !mail.includes(".."),
      "Gmail ünvanını və adı yoxlayın.",
    );
  const n = await transaction(async (q) => {
    await q("delete from qt_limits where expires<now()");
    return (
      await q(
        "insert into qt_limits values($1,1,now()+interval '10 minutes') on conflict(k) do update set n=qt_limits.n+1 returning n",
        hash(r.ip + admin),
      )
    )[0].n;
  });
  check(n <= 20, "Daha sonra yenidən yoxlayın", 429);
  const [row] = await transaction((q) =>
    q(
      "select salt,digest from " +
        (admin ? "qt_admins" : "qt_users") +
        " where name=$1",
      name,
    ),
  );
  const s = register ? salt() : row?.salt || salt(),
    digest = await derive(password, s);
  check(
    register ||
      (row && timingSafeEqual(Buffer.from(row.digest), Buffer.from(digest))),
    "Ad və ya şifrə yanlışdır",
    401,
  );
  const raw = salt() + salt();
  const age = await transaction(async (q) => {
    const actor = { name, ip: r.ip };
    if (register) {
      const [created] = await q(
        "insert into qt_users(name,salt,digest,email,display_name) values($1,$2,$3,$4,$5) on conflict do nothing returning public_id",
        name,
        s,
        digest,
        mail,
        username,
      );
      check(created, "Ad və ya Gmail artıq istifadə olunur", 409);
      await q("insert into qt_wallets(id) values($1)", created.public_id);
      await notify(
        q,
        "Sistem",
        "Yeni hesab",
        username,
        String(created.public_id),
      );
      await audit(
        q,
        actor,
        "Hesab",
        String(created.public_id),
        "Qeydiyyat",
        "QT simulyatoru",
      );
    }
    if (!admin)
      check(
        (
          await q(
            "update qt_users set last_login=now() where name=$1 and status='Aktiv' and digest=$2 returning name",
            name,
            digest,
          )
        ).length,
        "Hesab aktiv deyil",
        403,
      );
    const seconds = admin
      ? Number(
          (await q("select data from qt_events where kind='settings'"))[0].data
            .sessionTimeoutMinutes,
        ) * 60
      : 2592000;
    await q("delete from qt_sessions where expires<now() or token=$1", r.token);
    await q(
      "insert into qt_sessions(token,name,admin,expires,address,device) values($1,$2,$3,now()+$4::int*interval '1 second',$5,$6)",
      hash(raw),
      name,
      admin,
      seconds,
      r.ip,
      r.device,
    );
    if (admin) {
      await audit(q, actor, "Giriş", name, "Admin girişi", "Sessiya açıldı");
      await notify(q, "Sistem", "Admin girişi", name, name);
    }
    return seconds;
  });
  cookie(raw, age);
  return { ok: true };
}
