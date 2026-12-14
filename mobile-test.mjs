import { chromium } from "playwright";
import assert from "node:assert/strict";
const b = await chromium.launch({ channel: "chrome" });
try {
  const p = await b.newPage({
    viewport: { width: 375, height: 812 },
    hasTouch: true,
  });
  p.setDefaultTimeout(3500);
  const errors = [];
  p.on("pageerror", (e) => errors.push(e.message));
  await p.goto("http://127.0.0.1:3228");
  const btn = (name) => p.getByRole("button", { name }).first().click();
  const id = (n) => p.getByTestId(n);
  for (const n of [
    "account-selector-btn",
    "duration-trigger",
    "asset-switcher-btn",
    "chart-type-btn",
    "indicators-btn",
    "drawing-tools-btn",
    "pad",
  ]) {
    if (n === "pad") await btn(/Rəqəm klaviaturasını aç/);
    else await id(n).click();
    await p.waitForTimeout(230);
    console.log(
      n,
      await p.evaluate(() =>
        [...document.querySelectorAll("button,input")]
          .filter((e) => {
            let r = e.getBoundingClientRect();
            return r.width && (r.right > innerWidth + 1 || r.x < -1);
          })
          .map((e) => e.innerText)
          .slice(0, 4),
      ),
    );
    if (n === "pad") {
      await btn("+1");
      assert.equal(await id("amount-input").inputValue(), "3");
    }
    await p.keyboard.press("Escape");
  }
  await btn("Digər");
  await btn("Gözləyənlər");
  await btn("Alış planla");
  await btn("Paneli bağla");
  await btn("Maliyyə");
  await btn("Bölməni bağla");
  await btn(/Hesab menyusu/);
  await p.locator("input[type=range]").press("ArrowRight");
  await p.keyboard.press("Escape");
  await id("buy-btn").click();
  await p.locator('[data-testid^="trade-marker"]').first().waitFor();
  console.log("mobile ok", errors);
  assert.equal(errors.length, 0);
} finally {
  await b.close();
}
