import { deflateSync, crc32 } from "node:zlib";
import { at } from "../src/data/sampleMarketData.ts";

// Compact bitmap alphabet keeps the serverless renderer independent of system fonts.
const alphabet = "0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ./:- ";
const patterns = [
  "699996",
  "262227",
  "69124f",
  "e1611e",
  "99f111",
  "f8e11e",
  "68e996",
  "f11244",
  "696996",
  "699716",
  "699f99",
  "e9e99e",
  "788887",
  "e9999e",
  "f8e88f",
  "f8e888",
  "788b97",
  "99f999",
  "722227",
  "311196",
  "9acaa9",
  "88888f",
  "9ff999",
  "9ddbb9",
  "699996",
  "e99e88",
  "6999b7",
  "e99ea9",
  "78611e",
  "f22222",
  "999996",
  "999962",
  "999ff9",
  "996699",
  "996222",
  "f1248f",
  "000002",
  "112488",
  "020020",
  "000f00",
  "000000",
];
function word(n) {
  const buf = Buffer.alloc(4);
  buf.writeUInt32BE(n);
  return buf;
}
function chunk(type, data) {
  const bytes = Buffer.concat([Buffer.from(type), data]);
  return Buffer.concat([word(data.length), bytes, word(crc32(bytes))]);
}
export function chartPhoto(asset, endMs, seconds = 300) {
  const width = 960,
    height = 540,
    stride = width * 3 + 1;
  const data = Buffer.alloc(height * stride);
  const ink = 0xeaf2ff,
    muted = 0x98abc7,
    blue = 0x51caff;
  function rect(x, y, w, h, c) {
    for (
      let j = Math.max(0, Math.round(y));
      j < Math.min(height, Math.round(y + h));
      j++
    ) {
      for (
        let i = Math.max(0, Math.round(x));
        i < Math.min(width, Math.round(x + w));
        i++
      ) {
        const k = j * stride + 1 + i * 3;
        data[k] = c >> 16;
        data[k + 1] = c >> 8;
        data[k + 2] = c;
      }
    }
  }
  function text(value, x, y, size, c) {
    for (const letter of String(value).toUpperCase()) {
      const glyph = patterns[alphabet.indexOf(letter)] || "000000";
      for (let j = 0; j < 6; j++)
        for (let i = 0; i < 4; i++)
          if (parseInt(glyph[j], 16) & (8 >> i))
            rect(x + i * size, y + j * size, size, size, c);
      x += size * 5;
    }
  }
  const end = Number(endMs) / 1000;
  const values = Array.from({ length: 161 }, (_, i) =>
    at(asset, end - (seconds * (160 - i)) / 160, 0.25),
  );
  if (!values.every(Number.isFinite)) throw Error("Invalid chart data");
  const lo = Math.min(...values),
    hi = Math.max(...values),
    span = hi - lo || asset.pipStep || 1;
  const y = (v) => Math.round(422 - (268 * (v - lo)) / span);
  const format = (v) => v.toFixed(Math.min(6, asset.decimals ?? 5));
  const time = (t) => new Date((t + 14400) * 1000).toISOString().slice(11, 19);
  rect(0, 0, width, height, 0x101827);
  rect(0, 0, width, 6, blue);
  text(asset.symbol.slice(0, 19), 36, 36, 6, ink);
  rect(688, 24, 236, 56, 0x193956);
  text("SIMULYASIYA", 698, 39, 4, blue);
  text("QT  /  OTC", 36, 91, 3, muted);
  text(seconds + " S", 685, 91, 3, muted);
  for (let i = 0; i <= 8; i++) rect(36 + 90 * i, 134, 1, 310, 0x22324a);
  for (let i = 0; i < 5; i++) {
    const v = lo + (span * i) / 4;
    rect(36, y(v), 720, 1, 0x293953);
    text(format(v), 775, y(v) - 9, 3, muted);
  }
  for (let i = 0; i < 40; i++) {
    const group = values.slice(i * 4, i * 4 + 5),
      a = y(group[0]),
      b = y(group[4]),
      x = 45 + i * 18;
    const top = y(Math.max(...group)),
      bottom = y(Math.min(...group));
    const color = b <= a ? 0x31dcac : 0xff697b;
    rect(x - 1, top, 2, bottom - top + 1, color);
    rect(x - 6, Math.min(a, b), 12, Math.max(3, Math.abs(a - b)), color);
  }
  const last = y(values.at(-1));
  for (let i = 36; i < 758; i += 10) rect(i, last, 5, 1, blue);
  rect(765, last - 17, 184, 35, 0x145a89);
  text(format(values.at(-1)), 775, last - 9, 3, ink);
  text(time(end - seconds), 36, 466, 4, ink);
  text("BAKI  UTC 4", 308, 470, 3, muted);
  text(time(end), 596, 466, 4, ink);
  const ihdr = Buffer.concat([
    word(width),
    word(height),
    Buffer.from([8, 2, 0, 0, 0]),
  ]);
  return Buffer.concat([
    Buffer.from("89504e470d0a1a0a", "hex"),
    chunk("IHDR", ihdr),
    chunk("IDAT", deflateSync(data)),
    chunk("IEND", Buffer.alloc(0)),
  ]);
}
