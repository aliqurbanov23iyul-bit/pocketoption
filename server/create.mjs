import { db, derive, salt, migrate, transaction, check, audit } from "./db.mjs";
import { randomBytes } from "node:crypto";
const name = (process.argv[2] || "admin").toLowerCase();
check(/^[a-z0-9_.-]{3,32}$/.test(name));
await migrate();
const password = randomBytes(18).toString("base64url"),
  s = salt(),
  digest = await derive(password, s);
await transaction(async (q) => {
  check(
    !(await q("select name from qt_admins limit 1")).length,
    "İlk admin artıq yaradılıb",
  );
  await q("insert into qt_admins values($1,$2,$3)", name, s, digest);
  await audit(
    q,
    { name, ip: "localhost" },
    "Giriş",
    name,
    "İlk admin yaradıldı",
    "CLI",
  );
});
console.log(name, password);
await (db.close?.() || db.end());
