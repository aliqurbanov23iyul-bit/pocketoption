import "./offline-build.mjs";
import { readFileSync, writeFileSync, readdirSync } from "node:fs";
import { extname } from "node:path";
const read = (file) => readFileSync(file, "utf8");
const types = {
  ".webp": "image/webp",
  ".svg": "image/svg+xml",
  ".wav": "audio/wav",
  ".woff": "font/woff",
  ".woff2": "font/woff2",
  ".png": "image/png",
};
const uri = (path) =>
  "data:" +
  types[extname(path)] +
  ";base64," +
  readFileSync(path).toString("base64");
const css = read("dist/offline.css").replace(
  /url\((\.\/(assets|account)\/[^)]+)\)/g,
  (_, path) => "url(" + uri("dist/" + path.slice(2)) + ")",
);
const assets = {};
for (const dir of ["account", "assets/icons/flags", "assets/sounds"]) {
  for (const file of readdirSync("dist/" + dir)) {
    if (types[extname(file)])
      assets["./dist/" + dir + "/" + file] = uri("dist/" + dir + "/" + file);
  }
}
let js = read("dist/offline.js")
  .replace(
    /`\.\/dist\/(?:account|assets\/icons\/flags|assets\/sounds)\/`\+[^+]+\+`\.(?:svg|wav)`/g,
    (path) => "qtMedia[" + path + "]",
  )
  .replace(/`(\.\/dist\/assets\/images\/[^`]+)`/g, (_, file) =>
    JSON.stringify(uri(file)),
  );
if (js.replace(/qtMedia\[[^\]]+\]/g, "").includes("./dist/"))
  throw Error("Unresolved resource");
js =
  "const qtMedia=" +
  JSON.stringify(assets) +
  ";\n" +
  js.replace(/<\/script/gi, "<\\/script");
writeFileSync(
  "QT-Demo.html",
  read("AC.html")
    .replace(/<script .*<\/script>/, "")
    .replace(/<link rel="stylesheet"[^>]+>/, () => "<style>" + css + "</style>")
    .replace(
      "</body>",
      () => '<script>"use strict";' + js + "</script></body>",
    ),
);
