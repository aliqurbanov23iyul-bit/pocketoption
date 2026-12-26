import { botAssets } from "./pairs.mjs";
import { SAMPLE_ASSETS } from "../src/data/sampleAssets.ts";
import { screen, signalScreen, label } from "./menu.mjs";
import { duration, plan, times } from "./scenario.mjs";

const assets = botAssets(SAMPLE_ASSETS);
const button = (text, callback_data) => ({ text, callback_data });
const home = button("⌂ Əsas menyu", "home");
const catalog = button("⚡ Aktiv seç", "list");
const note = "Baza müvəqqəti əlçatmazdır. Məşqlər tarixçəyə yazılmır.";
const rows = (items, n) =>
  Array.from({ length: Math.ceil(items.length / n) }, (_, i) =>
    items.slice(i * n, i * n + n),
  );

// Only public exercises, with all selections carried by the buttons.
// No subscriptions, private records or persistent jobs during a database outage.
export function practice(input) {
  const action =
    input.callback || input.text?.split(/[@\s]/)[0]?.toLowerCase() || "";
  const [, key, seconds] = /^p:(\d{1,3})(?::(\d{1,3}))?$/.exec(action) || [];
  const asset = assets.find((a) => SAMPLE_ASSETS.indexOf(a) === Number(key));
  if (asset && times.includes(Number(seconds))) {
    const s = plan(asset, Number(seconds), ["AL", "SAT"], Date.now());
    if (s) {
      const card = signalScreen({ ...s, number: input.id });
      return {
        signal: s,
        view: screen(
          card.text + "\nTarixçəyə yazılmır.",
          [button("↻ Yeni məşq", action)],
          [catalog, button("⏱ Müddət", "p:" + key)],
          [home],
        ),
      };
    }
  }
  if (asset)
    return screen(
      "<b>②  Müddəti seçin</b>\n\n" + label(asset),
      ...rows(
        times.map((t) => button(duration(t), "p:" + key + ":" + t)),
        3,
      ),
      [button("‹ Aktivlər", "l:" + Math.floor(Number(key) / 10)), home],
    );
  if (["list", "/signals"].includes(action) || /^l:\d+$/.test(action)) {
    return screen(
      "<b>01   /   Məşq aktivləri</b>",
      ...assets.map((a) => [button(label(a), "p:" + SAMPLE_ASSETS.indexOf(a))]),
      [home],
    );
  }
  const info = ["info", "/help"].includes(action);
  return screen(
    "<b>⚡ OTC  ·  Məşq mərkəzi</b>\n\n" +
      (info
        ? "Aktiv və müddət seçin. İstiqamət model üzrə əvvəlcədən hesablanır. Vaxt Bakı vaxtıdır."
        : ["home", "/start", "/ping"].includes(action)
          ? "Aktiv və müddət seçərək məşqə başlayın."
          : "Bu seçim hazırda yerinə yetirilmədi. Daha sonra yenidən yoxlayın.") +
      "\n\n<i>" +
      note +
      "</i>",
    [catalog],
    [info ? home : button("ⓘ Necə işləyir?", "info")],
    [button("↻ Bağlantını yoxla", "home")],
  );
}
