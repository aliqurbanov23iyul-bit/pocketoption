import { chromium } from "playwright";
import fs from "node:fs";
const b = await chromium.launch({
  executablePath: "C:/Program Files/Google/Chrome/Application/chrome.exe",
  headless: true,
});
try {
  const p = await b.newPage({ viewport: { width: 1450, height: 900 } });
  p.setDefaultTimeout(6000);
  p.on("pageerror", (e) => console.log("ERROR", e.message));
  await p.goto(
    "http://127.0.0.1:" + process.env.QT_PORT + "/admin?autostart=1",
  );
  await p.fill("#admin-username", "admin");
  await p.fill("#admin-password", process.env.QT_TEST_PASS);
  await p.click("button[type=submit]");
  await p.waitForSelector("aside");
  await p.reload();
  await p.waitForSelector("aside");
  if ((await p.locator("aside nav button").count()) < 14)
    throw Error("Missing menu items");
  for (const btn of await p.locator("aside button").all()) {
    if (
      !(await btn.isVisible()) ||
      !(await btn.textContent()).trim() ||
      /Çıxış/.test(await btn.textContent())
    )
      continue;
    await btn.click();
    await p.waitForTimeout(130);
    console.log((await p.locator("main").innerText()).slice(0, 38));
  }

  const nav = async (n) => p.locator("aside button").nth(n).click();
  const hit = async (text) =>
    p.getByText(text, { exact: true }).first().click();
  await nav(2);
  for (const text of ["Bloklanıb", "Məhdudlaşdırılıb", "Aktiv", "Hamısı"])
    await p.getByRole("button", { name: text, exact: true }).first().click();
  await hit("Detallar");
  const dialog = p.getByRole("dialog");
  for (const name of [
    /Əməliyyat tarixçəsi/,
    /Aktiv sessiyalar/,
    /Maliyyə tarixçəsi/,
  ])
    await dialog.getByRole("button", { name }).click();
  await hit("Blokla");
  await hit("Aktivləşdir");
  await dialog.getByText("Blokla", { exact: true }).waitFor();
  await p.keyboard.press("Escape");
  await nav(5);
  await p.getByPlaceholder("0.00").fill("7");
  await p.locator("main textarea").fill("Audit UI");
  await hit("Dəyişikliyi təsdiqlə");
  await hit("Təsdiq et və tətbiq et");
  await dialog.waitFor({ state: "hidden" });
  await p
    .getByText(/Virtual · Audit UI/)
    .first()
    .waitFor();
  await nav(7);
  await hit("Yeni varlıq əlavə et");
  await dialog.locator("input[type=text]").first().fill("QTX/USD");
  await dialog.getByPlaceholder(/Avro/).fill("QTX");
  await hit("Yadda saxla");
  await p.getByLabel("OTC aktiv axtarışı").fill("QTX");
  await hit("Passiv et");
  await hit("Aktiv et");
  await hit("Redaktə");
  await dialog.locator("input[type=number]").fill("81");
  await hit("Yadda saxla");
  await dialog.waitFor({ state: "hidden" });
  await nav(8);

  await hit("Müddətlər, istiqamətlər və bot mətnləri");
  const panel = p
    .locator("details")
    .filter({ hasText: "Ssenariləri yadda saxla" });
  await panel.locator("textarea").first().fill("Sınaq salamlama");
  await panel.getByRole("button", { name: "5 saniyə", exact: true }).click();
  await panel.getByRole("button", { name: "SAT", exact: true }).click();
  await hit("Ssenariləri yadda saxla");
  await p.getByText("Ssenarilər yeniləndi").waitFor();
  const saved = await p.evaluate(() =>
    fetch("/api/admin")
      .then((r) => r.json())
      .then((r) => r.telegram.report.settings),
  );
  if (
    saved.durations.includes(5) ||
    saved.directions.includes("SAT") ||
    saved.welcome !== "Sınaq salamlama"
  )
    throw Error("settings not saved");
  await hit("İstifadəçilər");
  await hit("Xəta qeydləri");
  console.log("PASS Telegram session settings UI");

  await p.getByPlaceholder("Telegram ID").fill("1234567");
  await p.getByPlaceholder("@istifadeci").fill("@test");
  await hit("Əlavə et");
  await p.getByLabel("@test hesabını sil").click();
  await nav(14);
  await hit("Dəyişiklikləri saxla");
  await p.getByText("Tənzimləmələr yadda saxlanıldı.").waitFor();
  await p.setViewportSize({ width: 390, height: 844 });
  await p.getByLabel("Naviqasiya menyusunu aç").click();
  await p.getByLabel("Menyunu bağla").click();
  console.log(
    "PASS filters, account tabs, block/unblock, adjustments, OTC modal, Telegram access, settings, mobile menu",
  );
} finally {
  await b.close();
}
