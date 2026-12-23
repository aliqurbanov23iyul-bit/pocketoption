import { check, hash, migrate } from "./db.mjs";
import { auth } from "./auth.mjs";
import { operate } from "./operations.mjs";
let ready;
export function endpoint(route) {
  return async (req, res) => {
    res.setHeader("Cache-Control", "private, no-store");
    res.setHeader("Content-Type", "application/json");
    let stage = "migration";
    try {
      const admin = route.startsWith("admin");
      const key = admin ? "__Host-qt-admin" : "__Host-qt";
      if (req.method === "GET" && route.endsWith("auth") && !req.cookies?.[key]) {
        res.end(JSON.stringify({ user: null }));
        return;
      }
      await (ready ??= migrate().catch((e) => {
        ready = null;
        throw e;
      }));
      stage = "request";
      const r = {
        admin,
        key,
        secure: true,
        ip: String(
          req.headers["x-vercel-forwarded-for"] ||
            req.headers["x-real-ip"] ||
            req.socket.remoteAddress,
        ).split(",")[0],
        device: (req.headers["user-agent"] || "").slice(0, 120),
        wallet:req.headers["x-qt-wallet"]==="demo"?"demo":"virtual", method: req.method,
        body: {},
        token: hash(req.cookies?.[key] || ""),
      };
      if (req.method === "POST") {
        check(
          req.headers.origin === "https://" + req.headers.host &&
            req.headers["content-type"]?.split(";")[0] === "application/json",
          "Origin",
          403,
        );
        check(JSON.stringify(req.body || {}).length < 16384, "Size", 413);
        r.body = req.body || {};
      } else check(req.method === "GET", "Method", 405);
      res.end(
        JSON.stringify(
          await (route.endsWith("auth") ? auth(r, res) : operate(r)),
        ),
      );
    } catch (e) {
      if (!e.status) {
        const message = String(e.message);
        const reason = [
          "data transfer", "network transfer", "egress", "compute time", "compute hours",
          "compute quota", "compute", "storage", "disk space", "quota", "limit exceeded", "disabled", "suspended",
          "password authentication failed", "timeout", "does not exist",
          "too many connections", "certificate", "read only", "not active",
          "endpoint is not found", "connection terminated", "cannot read properties",
        ].find(part => message.toLowerCase().includes(part)) || "unknown";
        const code = /^[A-Z0-9_]{3,40}$/.test(e.code) ? e.code : e.name;
        console.error("QT request failed", route, stage, code, reason);
      }
      if (e.code === "53000") {
        res.statusCode = 503;
        res.setHeader("Retry-After", "60");
        res.end(JSON.stringify({ error: "Hesab xidməti müvəqqəti əlçatan deyil. Bir qədər sonra yenidən cəhd edin." }));
        return;
      }
      res.statusCode = e.status || 500;
      res.end(
        JSON.stringify({ error: e.status ? e.message : "Sorğu alınmadı" }),
      );
    }
  };
}
