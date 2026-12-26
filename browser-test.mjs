import { chromium } from "playwright";
import assert from "node:assert/strict";
const b = await chromium.launch({ channel: "chrome", headless: true });
try {
  const p = await b.newPage({ viewport: { width: 1366, height: 768 } });
  p.setDefaultTimeout(3200);
  const errors = [];
  p.on("pageerror", (e) => errors.push(e.message));
  p.on("response", (r) => {
    if (r.status() >= 400) errors.push(r.url());
  });
  const id = (s) => p.getByTestId(s),
    click = (s) => id(s).click(),
    text = (s) => p.getByText(s, { exact: true }).first().click(),
    esc = () => p.keyboard.press("Escape");
  await p.goto("http://127.0.0.1:3228/");
  await id("buy-btn").waitFor();
  await p.evaluate(() => document.fonts.ready);
  for (let [width, height] of [
    [375, 812],
    [390, 844],
    [768, 1024],
    [1024, 768],
    [1275, 686],
    [1680, 830],
    [1911, 944],
    [1920, 1080],
    [1366, 768],
  ]) {
    await p.setViewportSize({ width, height });
    await p.waitForTimeout(230);
    console.log(
      width,
      await p.evaluate(() => [
        document.documentElement.scrollWidth,
        document.body.scrollHeight,
        document.querySelector("canvas").clientHeight,
        ...[...document.querySelectorAll("button")]
          .filter(
            (e) =>
              e.offsetWidth && e.getBoundingClientRect().right > innerWidth + 1,
          )
          .map((e) => e.innerText),
      ]),
    );
    if (width >= 1024) {
      const header = await p.locator("header").boundingBox();
      assert.equal(header.height, 58);
      for (const name of ["buy-btn", "sell-btn"]) {
        const box = await id(name).boundingBox();
        assert.equal(box.width, 140);
        assert.equal(box.height, 48);
      }
      assert.equal(await p.locator(".po-cards button").count(), 4);
      assert.equal((await id("chart-workspace").boundingBox()).width, width - 362);
    }
    if ([375, 1366].includes(width))
      await p.screenshot({ path: "view" + width + ".png" });
  }
  console.log("nav", await p.locator("nav").allInnerTexts());
  const btn = (name) => p.getByRole("button", { name }).first().click();
  for (let i = 0; i < 7; i++) {
    await p.locator('[aria-label="Əsas naviqasiya"] button').nth(i).click();
    await btn("Bölməni bağla");
  }
  console.log("7 left menus");
  for (let i = 0; i < 5; i++) {
    await p
      .locator('[aria-label="Sağ panel naviqasiyası"] button[aria-expanded]')
      .nth(i)
      .click();
    if (i === 4) {
      await text("Alış planla");
      await text("Ləğv et");
    }
    await btn("Paneli bağla");
  }
  console.log("5 right menus");
  await text("Qısayollar");
  await esc();
  for (const label of [
    "Hesab menyusu",
    "Bildirişlər",
    "Qrafik düzülüşü",
    "Əlavə qrafik",
    "Rəqəm klaviaturasını aç",
  ]) {
    await btn(new RegExp(label));
    if (label === "Hesab menyusu") {
      await p.locator("input[type=range]").press("ArrowRight");
    }
    await esc();
  }
  console.log("sound, dropdowns");
  await click("drawing-tools-btn");
  await text("Üfüqi xətt");
  await id("trading-chart-canvas").click({ position: { x: 230, y: 190 } });
  await click("indicators-btn");
  await p
    .getByText(/Eksponensial/)
    .first()
    .click();
  await esc();
  const canvas = id("trading-chart-canvas");
  await canvas.hover();
  await p.mouse.wheel(0, 200);
  await p.mouse.down();
  await p.mouse.move(850, 350, { steps: 5 });
  await p.mouse.up();
  await p.getByText(/Son qiymət/).click();
  console.log("canvas OK");

  await click("chart-type-btn");
  for (let s of [
    "Xətt",
    "Barlar",
    "Heikin Ashi",
    "Şamlar",
    "S5",
    "S10",
    "S15",
    "S30",
    "M1",
    "M2",
    "M3",
    "M5",
    "M10",
    "M15",
    "M30",
    "H1",
    "H4",
    "D1",
    "M1",
  ]) {
    await p
      .locator("button:visible")
      .filter({ hasText: new RegExp("^" + s + "$") })
      .last()
      .click();
  }
  await esc();
  console.log("charts OK");
  for (const btn of [
    "indicators-btn",
    "drawing-tools-btn",
    "account-selector-btn",
  ]) {
    await click(btn);
    await esc();
    console.log(btn);
  }
  await click("asset-switcher-btn");
  const modal = id("asset-selector-modal");
  for (const cat of [
    "Kriptovalyutalar",
    "Səhmlər",
    "İndekslər",
    "Əmtəələr",
    "Cədvəl",
    "Sevimlilər",
    "Valyutalar",
  ])
    await modal.getByText(cat, { exact: true }).first().click();
  await modal.locator("input").fill("EUR/USD");
  console.log(await modal.innerText().then((s) => s.slice(-280)));
  await modal.locator("button[aria-label*=sevimli]").first().click();
  await modal.getByText("EUR/USD OTC", { exact: true }).first().click();
  await click("duration-trigger");
  console.log(
    "duration",
    await p
      .locator("body")
      .innerText()
      .then((s) => s.slice(-420)),
  );
  await text("S3");
  await id("amount-input").fill("12");
  await id("amount-input").press("Tab");
  await click("buy-btn");
  await click("sell-btn");
  console.log(
    "trades",
    await p.locator('[data-testid^="trade-marker-"]').count(),
  );
  await p.waitForTimeout(3700);
  console.log(
    "balance",
    await id("virtual-balance").innerText(),
    "errors",
    errors,
  );
  await text("Ticarətlər");
  await text("Bağlı (2)");
  console.log(await id("right-drawer-trades").innerText());
  assert.equal(errors.length, 0);
} finally {
  await b.close();
}
