import { chromium } from "playwright";
import fs from "node:fs";
import assert from "node:assert/strict";
const url = "http://127.0.0.1:" + process.env.QT_PORT;
const b = await chromium.launch({
  executablePath: "C:/Program Files/Google/Chrome/Application/chrome.exe",
  headless: true,
});
const p = await b.newPage({ viewport: { width: 1460, height: 900 } }),
  t = await b.newPage({ viewport: { width: 1380, height: 920 } });
try {
  for (const x of [p, t]) {
    x.setDefaultTimeout(10500);
    x.on("pageerror", (e) => console.log(e.message));
  }
  await p.goto(url + "/admin");
  await p.fill("#admin-username", "admin");
  await p.fill("#admin-password", process.env.QT_TEST_PASS);
  await p.click("button[type=submit]");
  const nav = async (n) => p.locator("aside button").nth(n).click();
  await nav(2);
  const name = "flow" + Date.now();
  await t.goto(url + "/depozit.html");
  await t.click("button.alt");
  await t.fill("[name=username]", name);
  await t.fill("[name=email]", name + "@gmail.com");
  await t.fill("[name=password]", crypto.randomUUID());
  await t.click("form button");
  await t.locator(".fm-tile:visible").first().click();
  await t.fill('input[aria-label="Məbləğ"]', "300");
  await t.locator("button.fm-primary:visible").first().click();
  await t
    .getByText(/Sorğu göndərildi/)
    .first()
    .waitFor();
  console.log("terminal register/deposit");
  await p
    .locator("main input[type=text],main input[placeholder]")
    .first()
    .fill(name);
  await p
    .locator("main tbody tr")
    .filter({ hasText: name })
    .getByText("Detallar")
    .click();
  await p.keyboard.press("Escape");
  await nav(3);
  const row = () =>
    p.locator("main tbody tr").filter({ hasText: name }).first();
  await row().getByText("Təsdiqlə", { exact: true }).click();
  await p.getByText("Təsdiq et və balansa əlavə et").click();
  await row().getByText("Təsdiqləndi", { exact: true }).waitFor();
  console.log("panel filter/details/approval");
  await t.goto(url + "/cixaris.html");
  await t.fill('input[aria-label="Məbləğ"]', "100");
  await t.locator("button.fm-primary:visible").first().click();
  await t
    .getByText(/Sorğu göndərildi/)
    .first()
    .waitFor();
  await nav(4);
  await row().getByText("Təsdiqlə", { exact: true }).click();
  await p.getByText("Çıxarışı təsdiqlə", { exact: true }).click();
  await row().getByText("Təsdiqləndi", { exact: true }).waitFor();
  await t.reload();
  await t.locator(".fm-out").waitFor();
  assert.equal(
    await t.evaluate(() =>
      fetch("/api/terminal")
        .then((r) => r.json())
        .then((x) => x.balance),
    ),
    50200,
  );
  await t.goto(url+'/')
 await t.getByTestId('account-selector-btn').click()
 await t.locator('[data-wallet-choice=demo]').click()
 await t.locator('[data-qt-wallet=demo]').waitFor()
 await t.reload()
 await t.locator('[data-qt-wallet=demo]').click()
 await t.locator('[data-wallet-choice=virtual]').click()
 await t.locator('[data-qt-wallet=virtual]').waitFor()
 console.log('PASS selector and wallet persistence')
  console.log("PASS withdrawal, F5 and synced balance");
} catch (e) {
  console.log(e.message.slice(0, 390));
  for (const page of [p, t])
    console.log((await page.locator("body").innerText()).slice(-380));
  process.exitCode = 1;
} finally {
  await b.close();
}
