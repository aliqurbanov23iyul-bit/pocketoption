import { snapshot, tick } from "./bot.js";
let minute = -1;
for (;;) {
  try {
    await tick();
    const m = Math.floor(Date.now() / 60000);
    if (m !== minute) {
      await snapshot();
      minute = m;
    }
  } catch (e: any) {
    console.error("Worker", e.code || e.name);
  }
  await new Promise((r) => setTimeout(r, 750));
}
