import { chromium } from "playwright";
import { strict as assert } from "node:assert";
import { pathToFileURL } from "node:url";
const b = await chromium.launch({ executablePath: process.env.CHROME_PATH });
try {
  const p = await b.newPage({
    offline: true,
    viewport: { width: 1363, height: 936 },
    reducedMotion: "reduce",
  });
  p.setDefaultTimeout(4000);
  const q = (s) => p.locator(s),
    tap = (s) => q(s).first().click(),
    name = (n) =>
      p.getByRole("button", { name: n, exact: true }).first().click(),
    open = () => tap("[data-photo]"),
    esc = () => p.keyboard.press("Escape");
  const errors = [];
  p.on("pageerror", (e) => errors.push(e.message));
  p.on("console", (m) => {
    if (m.type() === "error") errors.push(m.text());
  });
  await p.goto(pathToFileURL("QT-Demo.html").href);
  await p.evaluate(() => localStorage.setItem("qt.profile.v1", "broken"));
  await p.reload();
  await open();
  const positions = await q(
    ".pm-alert,.pm-home .pm-card,.pm-home .pm-two button:first-child,.pm-home .pm-row",
  ).evaluateAll((a) =>
    a.map((e) => [e.className, e.offsetTop, e.offsetWidth, e.offsetHeight]),
  );
  console.log(positions);
  await name("Azərbaycan");
  await tap(".pm-home .pm-langs button");
  await esc();
  await name("Parametrlər");
  assert.match(await q(".pm-setting").first().innerText(), /English/);
  await tap(".pm-sub>.pm-row");
  assert.match(await q(".pm-setting").first().innerText(), /Azərbaycan/);
  await esc();
  await name("Çıxarış");
  await q(".fm-page").waitFor();
  assert.equal(
    await q(".fm-page .fm-tabs button").nth(2).getAttribute("aria-pressed"),
    "true",
  );
  await tap(".fm-top>button:last-child");
  await open();
  await tap(".pm-home .pm-card:nth-child(7) button");
  await q(".pm-sub summary").nth(2).click();
  await q(".pm-sub details").nth(2).locator("button").click();
  await q(".fm-page").waitFor();
  assert.equal(
    await q(".fm-page .fm-tabs button").nth(3).getAttribute("aria-pressed"),
    "true",
  );
  await tap(".fm-top>button:last-child");
  await open();
  await p.mouse.click(220, 210);
  await q("dialog.pm").waitFor({ state: "hidden" });
  await open();
  await name("Doğrulama");
  await tap(".pm-sub button");
  await q(".pr-flow").waitFor();
  assert.match(await q(".pr-flow").innerText(), /İdentifikasiya/);
  await tap(".pr-flow section:last-child button");
  await q(".pm-setting").first().waitFor();
  await esc();
  await esc();
  await q("dialog.pm").waitFor({ state: "hidden" });
  await p.addInitScript(() =>
    Object.defineProperty(window, "localStorage", {
      get() {
        throw Error("blocked");
      },
    }),
  );
  await p.reload();
  await open();
  await name("Parametrlər");
  await q(".pm-setting").first().waitFor();
  assert.deepEqual(errors, []);
  console.log("OK");
} finally {
  await b.close();
}
