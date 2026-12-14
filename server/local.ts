import { preview } from "vite";
import handler from "../api/qt.js";
import { createServer } from "node:http";
const vite = await preview({
  preview: { host: "127.0.0.1", port: 3229, strictPort: true },
});
createServer((req, res) => {
  if (req.url?.split("?")[0] === "/api/qt") return void handler(req, res);
  res.setHeader(
    "Content-Security-Policy",
    "default-src 'self'; img-src 'self' data: blob:; style-src 'self' 'unsafe-inline'; frame-ancestors 'none'; object-src 'none'; base-uri 'self'",
  );
  vite.middlewares(req, res);
}).listen(3228, "127.0.0.1", () => console.log("http://localhost:3228"));
