import { createCanvas, GlobalFonts } from "@napi-rs/canvas";
import { join } from "node:path";
import { at } from "../src/data/sampleMarketData.ts";
import { pairOf } from "./pairs.mjs";

for (const weight of [600, 800])
  for (const set of ["latin", "latin-ext"]) {
    const file = "noto-sans-" + set + "-" + weight + "-normal.woff";
    GlobalFonts.registerFromPath(
      join(process.cwd(), "node_modules/@fontsource/noto-sans/files", file),
      "Ox" + weight + set.replace("-", ""),
    );
  }
const light = "#f3f7ff",
  muted = "#a9bdd8",
  mint = "#42efbf",
  rose = "#ff6a84",
  sky = "#70c8ff";
const tau = Math.PI * 2;
function style(side) {
  return side === "AL"
    ? [mint, "ALIŞ", 1]
    : side === "SAT"
      ? [rose, "SATIŞ", -1]
      : [sky, "", 0];
}
function frame(asset, side) {
  const canvas = createCanvas(960, 540),
    c = canvas.getContext("2d"),
    [accent, title, sign] = style(side);
  const rect = (x, y, w, h, col, r = 0) => {
    c.fillStyle = col;
    c.beginPath();
    c.roundRect(x, y, w, h, r);
    c.fill();
  };
  function text(str, x, y, size, col = light, weight = 600, align = "left") {
    c.font =
      weight +
      " " +
      size +
      "px Ox" +
      weight +
      "latin, Ox" +
      weight +
      "latinext";
    c.fillStyle = col;
    c.textAlign = align;
    c.fillText(str, x, y);
  }
  function path(coords, color, width = 1, fill = false) {
    c.beginPath();
    coords.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y)));
    if (fill) {
      c.closePath();
      c.fillStyle = color;
      c.fill();
    } else {
      c.strokeStyle = color;
      c.lineWidth = width;
      c.stroke();
    }
  }
  function glow(x, y, r, color) {
    const gradient = c.createRadialGradient(x, y, 0, x, y, r);
    gradient.addColorStop(0, color);
    gradient.addColorStop(1, "#07102100");
    rect(0, 0, 960, 540, gradient);
  }
  rect(0, 0, 960, 540, "#091426");
  glow(120, -160, 710, "#193663");
  glow(810, 255, 490, accent + "20");
  for (let i = 0; i < 3; i++)
    path(
      [
        [44 + 12 * i, 57],
        [52 + 12 * i, 33],
        [60 + 12 * i, 33],
        [52 + 12 * i, 57],
      ],
      i === 0 ? light : accent,
      0,
      true,
    );
  text("OXION", 100, 55, 27, light, 800);
  rect(208, 34, 2, 24, "#526382");
  text("OTC", 228, 54, 23, muted, 800);
  text("Məşq  ·  Model məlumatları", 916, 54, 24, "#c0d0e7", 600, "right");
  rect(44, 84, 872, 1, "#ffffff21");
  return {
    canvas,
    c,
    rect,
    text,
    path,
    glow,
    title,
    accent,
    sign,
    pair: pairOf(asset),
  };
}
export function signalFrame(asset, side, t = 0, stamp = "") {
  const { canvas, c, rect, text, path, glow, title, accent, sign, pair } =
    frame(asset, side);
  const x = 724,
    y = 292,
    phase = t * tau;
  glow(x, y, 288, accent + "32");
  for (let i = 0; i < 20; i++)
    for (let j = 0; j < 15; j++) {
      const a = 482 + i * 24,
        b = 119 + j * 25;
      if (Math.hypot(a - x, b - y) > 172) rect(a, b, 2, 2, "#aec8eb38");
    }
  function ring(radius, start, end, col, w) {
    c.beginPath();
    c.arc(x, y, radius, start, end);
    c.lineWidth = w;
    c.strokeStyle = col;
    c.stroke();
  }
  ring(176, 0, tau, accent + "36", 2);
  ring(145, 0, tau, accent + "15", 24);
  ring(184, phase, phase + 0.65, accent, 4);
  ring(184, phase + Math.PI, phase + Math.PI + 0.65, accent, 4);
  for (let i = 0; i < 60; i++) {
    const a = (i * tau) / 60;
    ring(162, a, a + 0.009, i % 5 ? "#d3e6ff52" : light, i % 5 ? 5 : 13);
  }
  const pulse = Math.sin(phase);
  c.save();
  c.translate(x, y - sign * 9 * pulse);
  c.scale(1, sign);
  c.lineJoin = "round";
  c.lineCap = "round";
  const arrow = [
    [-72, 64],
    [61, -69],
    [61, 12],
    [99, -26],
    [99, -108],
    [-8, -108],
    [-46, -70],
    [25, -70],
    [-99, 39],
  ];
  c.scale(0.94, 0.94);
  c.translate(0, 16);
  c.shadowColor = accent;
  c.shadowBlur = 24;
  const grad = c.createLinearGradient(-80, 70, 95, -105);
  grad.addColorStop(0, sign > 0 ? "#079777" : "#dc274f");
  grad.addColorStop(0.52, accent);
  grad.addColorStop(1, "#edfffd");
  path(arrow, grad, 0, true);
  c.shadowBlur = 0;
  path(
    [
      [-51, 86],
      [11, 24],
    ],
    accent + "75",
    7,
  );
  path(
    [
      [-18, 94],
      [18, 58],
    ],
    accent + "49",
    5,
  );
  c.restore();
  text(pair, 40, 211, 86, light, 800);
  text(title, 39, 356, 114, accent, 800);
  rect(46, 410, 391, 2, "#ffffff24");
  rect(46, 410, 391 * (0.5 - 0.5 * Math.cos(phase)), 3, accent);
  text(
    stamp || (sign > 0 ? "Yuxarı istiqamət" : "Aşağı istiqamət"),
    44,
    467,
    stamp ? 26 : 32,
    "#d0def2",
  );
  return canvas;
}
export function chartPhoto(asset, endMs, seconds = 300, side, stage = "chart") {
  const { canvas, c, rect, text, path, title, accent, sign, pair } = frame(
    asset,
    side,
  );
  const end = Number(endMs) / 1000;
  const values = Array.from({ length: 161 }, (_, i) =>
    at(asset, end - (seconds * (160 - i)) / 160, 0.25),
  );
  if (!values.every(Number.isFinite)) throw Error("Invalid chart data");
  const lo = Math.min(...values),
    hi = Math.max(...values),
    span = hi - lo || asset.pipStep || 1;
  const y = (v) => Math.round(420 - (200 * (v - lo)) / span);
  const format = (v) => v.toFixed(Math.min(6, asset.decimals ?? 5));
  const time = (t) => new Date((t + 14400) * 1000).toISOString().slice(11, 19);
  text(pair, 41, 161, 64, light, 800);
  const period =
    seconds >= 60 && seconds % 60 === 0
      ? seconds / 60 + " dəq"
      : seconds + " san";
  text(
    (stage === "result" ? "Nəticə" : stage === "signal" ? "Siqnal" : "Qrafik") +
      "  ·  " +
      period,
    365,
    149,
    25,
    muted,
  );
  if (sign) {
    rect(687, 104, 229, 72, accent + "1a", 18);
    c.save();
    c.translate(725, 140);
    c.scale(1, sign);
    c.lineCap = "round";
    c.lineJoin = "round";
    path(
      [
        [-13, 13],
        [13, -13],
      ],
      accent,
      6,
    );
    path(
      [
        [-10, -13],
        [13, -13],
        [13, 10],
      ],
      accent,
      6,
    );
    c.restore();
    text(title, 759, 154, 41, accent, 800);
  }
  rect(42, 195, 876, 255, "#060f1c91", 16);
  for (let i = 0; i <= 8; i++) rect(60 + 87 * i, 216, 1, 212, "#283850");
  for (let i = 0; i < 4; i++) {
    const v = lo + (span * i) / 3;
    rect(60, y(v), 696, 1, "#2a3c58");
    if (Math.abs(y(v) - y(values.at(-1))) > 32)
      text(format(v), 900, y(v) + 8, 22, muted, 600, "right");
  }
  for (let i = 0; i < 40; i++) {
    const group = values.slice(i * 4, i * 4 + 5),
      a = y(group[0]),
      b = y(group[4]),
      x = 69 + i * 17.4;
    const top = y(Math.max(...group)),
      bottom = y(Math.min(...group)),
      color = b <= a ? mint : rose;
    rect(x - 1, top, 2, bottom - top + 1, color);
    rect(x - 5.5, Math.min(a, b), 11, Math.max(3, Math.abs(a - b)), color, 1);
  }
  const last = y(values.at(-1));
  for (let i = 60; i < 762; i += 12) rect(i, last, 6, 1, sky);
  rect(765, last - 19, 146, 38, "#20476b", 9);
  text(format(values.at(-1)), 900, last + 8, 23, light, 800, "right");
  text(time(end - seconds), 46, 502, 27);
  text("Bakı  ·  UTC+4", 480, 502, 23, muted, 600, "center");
  text(time(end), 914, 502, 27, light, 600, "right");
  return canvas.toBuffer("image/png");
}
