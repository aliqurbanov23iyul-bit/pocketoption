import { chromium } from "playwright";
import assert from "node:assert/strict";
const b = await chromium.launch({ channel: "chrome" });
try {
  const p = await b.newPage({ viewport: { width: 1862, height: 889 } }),
    errors = [];
  p.setDefaultTimeout(5000);
  p.on("pageerror", (e) => errors.push(e.message));
  await p.goto("http://127.0.0.1:3228/");
  const id = (s) => p.getByTestId(s);
  await id("buy-btn").waitFor();
  await p.waitForTimeout(500);
  await p.screenshot({ path: "zoom.png" });
  await p.mouse.move(640, 450);
  await p.mouse.wheel(0, -100);
  await p.waitForTimeout(350);
  console.log(await p.locator("body").innerText());
  await id("duration-trigger").click();
  await p.getByRole("button", { name: "S3", exact: true }).click();
  await id("amount-input").fill("10");
  await id("amount-input").press("Tab");
  const amount = async () =>
    Number((await id("virtual-balance").innerText()).replaceAll(",", ""));
  let initial = await amount();
  await id("buy-btn").evaluate((btn) => {
    for (let i = 0; i < 10; i++) btn.click();
  });
  await p.waitForTimeout(850);
  const marker = p.locator("[data-testid^=trade-marker-]");
  console.log(
    initial,
    await amount(),
    await marker.allInnerTexts(),
    await id("trade-toast").innerText(),
    errors,
  );
  assert.equal(await marker.count(), 1);
  assert.equal(await amount(), initial - 100);
  const pill = p.locator("[data-testid^=trade-result-pill-]");
  await pill.waitFor();
  assert.equal(await pill.count(), 1);
  const paid = parseFloat((await pill.innerText()).replaceAll(",", ""));
  await p.waitForTimeout(700);
  console.log(
    paid,
    await amount(),
    await id("trade-toast").innerText(),
    errors,
  );
  assert.equal(await amount(), initial - 100 + paid);
  assert.deepEqual(errors, []);
} finally {
  await b.close();
}
