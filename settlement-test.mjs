import { chromium } from "playwright";
import assert from "node:assert/strict";
const browser = await chromium.launch({ channel: "chrome" });
try {
  const page = await browser.newPage({
    viewport: { width: 1275, height: 686 },
  });
  page.setDefaultTimeout(7000);
  const errors = [],
    sounds = [];
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("response", (r) => {
    if (r.url().endsWith(".wav")) sounds.push(r.status());
  });
  await page.goto("http://127.0.0.1:3228/");
  const button = (name) => page.getByRole("button", { name }).first().click();
  const test = (key) => page.getByTestId(key);
  await button(/Hesab menyusu/);
  await button("Səssiz");
  await page.keyboard.press("Escape");
  await test("duration-trigger").click();
  await button(/^S3$/);
  await button(/Gözləyən/);
  await page.locator("input[type=number]").first().fill("1");
  await button("Alış planla");
  await page.locator("[data-testid^=trade-marker-]").first().waitFor();
  await button("Paneli bağla");
  await test("asset-switcher-btn").click();
  await page.getByText("EUR/USD OTC", { exact: true }).first().click();
  await button(/Ticarətlər/);
  await button(/Bağlı \(1\)/);
  const history = await test("right-drawer-trades").innerText();
  assert.match(history, /AUD\/CHF OTC/);
  console.log(sounds);
  assert.ok(sounds.length >= 2 && sounds.every((x) => x < 400));
  assert.deepEqual(errors, []);
  console.log("Pending, switch, settlement, WAV", sounds, history);
} finally {
  await browser.close();
}
