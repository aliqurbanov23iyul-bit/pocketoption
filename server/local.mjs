import http from "node:http";
import { readFile } from "node:fs/promises";
import path from "node:path";
import { auth } from "./auth.mjs";
import { operate } from "./operations.mjs";
import { migrate, check, hash } from "./db.mjs";
const port = Number(process.env.QT_PORT || 3298);
const mime = {
  html: "text/html; charset=utf-8",
  css: "text/css",
  js: "application/javascript",
  webp: "image/webp",
  svg: "image/svg+xml",
  png: "image/png",
  jpg: "image/jpeg",
  woff2: "font/woff2",
  json: "application/json",
  mp3: "audio/mpeg",
};
await migrate();
if (process.env.QT_DB && port === 3298) throw Error("Specify a test port");
http
  .createServer(async (req, res) => {
    res.setHeader("X-Content-Type-Options", "nosniff");
    res.setHeader("X-Frame-Options", "DENY");
    res.setHeader("Cache-Control", "no-store");
    try {
      check(
        ["127.0.0.1:" + port, "localhost:" + port].includes(req.headers.host),
        "Host",
        403,
      );
      const url = new URL(req.url, "http://localhost").pathname;
      if (url.startsWith("/api/")) {
        res.setHeader("Content-Type", "application/json");
        check(
          [
            "/api/auth",
            "/api/admin/auth",
            "/api/admin",
            "/api/terminal",
          ].includes(url),
          "API",
          404,
        );
        const admin = url.startsWith("/api/admin"),
          key = "qt_" + (admin ? "admin" : "user") + "_" + port;
        const cookie = req.headers.cookie
          ?.split(/; */)
          .find((c) => c.startsWith(key + "="))
          ?.slice(key.length + 1);
        const r = {
          admin,
          key,
          token: hash(cookie || ""),
          ip: req.socket.remoteAddress,
          device: (req.headers["user-agent"] || "").slice(0, 120),
          wallet:req.headers["x-qt-wallet"]==="demo"?"demo":"virtual", method: req.method,
          body: {},
        };
        if (req.method === "POST") {
          check(
            req.headers.origin === "http://" + req.headers.host &&
              req.headers["content-type"]?.split(";")[0] === "application/json",
            "Origin",
            403,
          );
          const chunks = [];
          let length = 0;
          for await (const chunk of req) {
            length += chunk.length;
            check(length < 16384, "Size", 413);
            chunks.push(chunk);
          }
          try {
            r.body = JSON.parse(Buffer.concat(chunks));
          } catch {
            check(false, "JSON", 400);
          }
        } else check(req.method === "GET", "Method", 405);
        const result = await (url.endsWith("/auth")
          ? auth(r, res)
          : operate(r));
        return res.end(JSON.stringify(result));
      }
      const name =
        url === "/"
          ? "index.html"
          : /^\/admin\/?$/.test(url)
            ? "admin.html"
            : decodeURIComponent(url.slice(1));
      const file = path.resolve("dist", name);
      check(
        file.startsWith(path.resolve("dist") + path.sep) &&
          !name.includes(".."),
        "Path",
        404,
      );
      const content = await readFile(file);
      res.setHeader(
        "Content-Type",
        mime[name.split(".").at(-1)] || "application/octet-stream",
      );
      res.end(content);
    } catch (e) {
      res.statusCode = e.status || (e.code === "ENOENT" ? 404 : 500);
      if (res.statusCode === 500)
        console.error(e.code || e.name, e.stack?.split("\n")[1]);
      res.end(
        JSON.stringify({ error: e.status ? e.message : "Sorğu alınmadı" }),
      );
    }
  })
  .listen(port, "127.0.0.1", () =>
    console.log("http://localhost:" + port + "/admin"),
  );
