import { chromium } from "playwright";
import assert from "node:assert/strict";
import { mkdtempSync, copyFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { pathToFileURL } from "node:url";
const dir = mkdtempSync(tmpdir() + "/qt-demo-"),
  file = dir + "/QT-Demo.html";
copyFileSync("QT-Demo.html", file);
const b = await chromium.launch({ executablePath: process.env.CHROME_PATH });
const errors = [];
try {
  for (const [width, height] of [
    [1363, 936],
    [390, 844],
    [768, 883],
    [1861, 883],
  ]) {
    const p = await b.newPage({ viewport: { width, height }, offline: true });
    p.setDefaultTimeout(4800);
    const q = (s) => p.locator(s),
      tap = (s) => q(s).first().click(),
      esc = () => p.keyboard.press("Escape"),
      wait = () => p.waitForTimeout(360);
    p.on("pageerror", (e) => errors.push(e.message));
    p.on("request", (r) => {
      if (!r.url().startsWith("data:") && r.url() !== pathToFileURL(file).href)
        errors.push(r.url().slice(0, 120));
    });
    p.on("console", (m) => {
      if (m.type() === "error") errors.push(m.text().slice(0, 200));
    });
    await p.goto(pathToFileURL(file).href);
    const open = () =>
      p.getByRole("button", { name: "Profil", exact: true }).first().click();
    if (width >= 1024) {
      await tap('[title="Genişləndir"]');
      await wait();
    }
    await open();
    const menu = q(".pr .fm-menu button");
    await menu.nth(1).hover();
    await wait();
    console.log(width, await menu.first().boundingBox());
    if (width === 1363)
      assert.equal((await menu.first().boundingBox()).width, 340);
    await menu.first().click();
    assert.match(await q(".pr-flow").innerText(), /yoxdur/);
    for (let i = 0; i < 6; i++) {
      await q(".pr .fm-tabs button").nth(i).click();
      assert.equal(
        await q(".pr [aria-current]").innerText(),
        await q(".pr .fm-tabs button").nth(i).innerText(),
      );
      if (i === 1) {
        await wait();
        console.log(await q(".pr-flow section").first().boundingBox());
        if (width === 1363)
          assert.deepEqual(
            await q(".pr-flow section").evaluateAll((a) =>
              a.map((e) => Math.round(e.getBoundingClientRect().y)),
            ),
            [136, 498, 730, 1027],
          );
        await q(".pr-flow select").selectOption("Xəzər");
        await tap(".pr-primary");
        if (process.env.SHOTS)
          await p.screenshot({
            path: process.env.SHOTS + "/left" + width + ".jpg",
          });
      }
      if (i === 5) {
        await q(".pr-flow input").fill("xxxx");
        assert.match(await q(".pr-flow").innerText(), /tapılmadı/);
      }
    }
    await esc();
    await menu.first().waitFor();
    await esc();
    await tap("[data-photo]");
    await wait();
    console.log("panel", await q("dialog.pm").boundingBox());
    assert.match(await q(".pm-id").innerText(), /Xəzər/);
    await tap(".pm-head button:nth-child(2)");
    await tap(".pm-home .pm-card:nth-child(6)>button");
    for (let i = 0; i < 7; i++) {
      await q(".pm-setting").nth(i).click();
      if (i === 1) {
        await tap(".pm-switch");
        await q(".pm select").selectOption("-5");
      }
      if (i === 2) {
        await tap(".pm-sub .pm-two button");
      }
      if (i === 6) {
        await tap(".pm-switch");
        await tap(".pm-switch");
      }
      await esc();
    }
    await esc();
    await esc();
    await wait();
    assert(
      await q("[data-photo]").evaluate((e) => e === document.activeElement),
    );
    await p.reload();
    await tap("[data-photo]");
    await wait();
    assert.match(await q(".pm-balance").innerText(), /••/);
    assert(await q(".pm-light").count());
    await tap(".pm-head button:nth-child(2)");
    await tap(".pm-balance button");
    await wait();
    await q(".fm-page").first().waitFor();
    await tap(".fm-top>button:last-child");
    if (width === 1363) {
      await p.getByTestId("duration-trigger").click();
      await p.getByRole("button", { name: "S3", exact: true }).first().click();
      await p.getByTestId("buy-btn").click();
      await open();
      await menu.first().click();
      await q(".pr-grid strong")
        .first()
        .getByText("1", { exact: true })
        .or(q(".pr-grid strong").first().filter({ hasText: /^1$/ }))
        .first()
        .waitFor({ timeout: 8000 });
      await q(".pr .fm-tabs button").nth(4).click();
      await tap(".pr-flow summary");
      assert.match(await q(".pr-flow").innerText(), /Ödəniş/);
    }
    await p.close();
  }
  assert.deepEqual(errors, []);
} finally {
  console.log("errors", errors.slice(0, 5));
  await b.close();
  rmSync(dir, { recursive: true });
}
