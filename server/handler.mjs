import { check, hash, migrate } from "./db.mjs";
import { auth } from "./auth.mjs";
import { operate } from "./operations.mjs";
let ready;
export function endpoint(route) {
  return async (req, res) => {
    res.setHeader("Cache-Control", "private, no-store");
    res.setHeader("Content-Type", "application/json");
    try {
      await (ready ??= migrate().catch((e) => {
        ready = null;
        throw e;
      }));
      const admin = route.startsWith("admin");
      const key = admin ? "__Host-qt-admin" : "__Host-qt";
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
      res.statusCode = e.status || 500;
      res.end(
        JSON.stringify({ error: e.status ? e.message : "Sorğu alınmadı" }),
      );
    }
  };
}
