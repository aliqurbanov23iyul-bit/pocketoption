// Offline generator. Run from the repository root with ffmpeg available.
import { spawn } from "node:child_process";
import { once } from "node:events";
import { mkdir } from "node:fs/promises";
import { signalFrame } from "./chart-photo.mjs";
import { pairs, clipName } from "./pairs.mjs";
await mkdir("server/clips", { recursive: true });
for (const pair of pairs)
  for (const side of ["AL", "SAT"]) {
    const asset = { symbol: pair + " OTC" };
    const file = "server/clips/" + clipName(asset, side);
    const ff = spawn(
      "ffmpeg",
      [
        "-loglevel",
        "error",
        "-y",
        "-f",
        "rawvideo",
        "-pixel_format",
        "rgba",
        "-video_size",
        "960x540",
        "-framerate",
        "24",
        "-i",
        "-",
        "-an",
        "-c:v",
        "libx264",
        "-threads",
        "3",
        "-preset",
        "fast",
        "-crf",
        "21",
        "-pix_fmt",
        "yuv420p",
        "-movflags",
        "+faststart",
        file,
      ],
      { stdio: ["pipe", "ignore", "inherit"] },
    );
    const done = once(ff, "exit");
    for (let i = 0; i < 60; i++) {
      const canvas = signalFrame(asset, side, i / 60);
      if (!ff.stdin.write(canvas.data())) await once(ff.stdin, "drain");
    }
    ff.stdin.end();
    if ((await done)[0] !== 0) throw Error(file);
    console.log(file);
  }
