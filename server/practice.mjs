import { SAMPLE_ASSETS as assets } from "../src/data/sampleAssets.ts";
import { screen, signalScreen, label } from "./menu.mjs";
import { duration, plan, times } from "./scenario.mjs";

const button = (text, callback_data) => ({text, callback_data});
const home = button("⌂ Əsas menyu", "home");
const catalog = button("⚡ Aktiv seç", "list");
const note = "Baza müvəqqəti əlçatmazdır. Məşqlər tarixçəyə yazılmır.";
const rows = (items, n) => Array.from({length: Math.ceil(items.length/n)},
  (_, i) => items.slice(i*n, i*n+n));

// Only public exercises, with all selections carried by the buttons.
// No subscriptions, private records or persistent jobs during a database outage.
export function practice(input) {
  const action = input.callback || input.text?.split(/[@\s]/)[0]?.toLowerCase() || "";
  const [,key,seconds] = /^p:(\d{1,3})(?::(\d{1,3}))?$/.exec(action) || [];
  const asset = assets[Number(key)];
  if (asset && times.includes(Number(seconds))) {
    const s = plan(asset, Number(seconds), ["AL","SAT"], Date.now());
    if (s) {
      const card = signalScreen({...s, number:input.id});
      return screen(card.text + "\nTarixçəyə yazılmır.",
        [button("↻ Yeni məşq", action)],
        [catalog,button("⏱ Müddət","p:"+key)], [home]);
    }
  }
  if (asset) return screen("<b>②  Müddəti seçin</b>\n\n"+label(asset),
    ...rows(times.map(t => button(duration(t),"p:"+key+":"+t)),3),
    [button("‹ Aktivlər","l:"+Math.floor(Number(key)/10)),home]);
  if (["list","/signals"].includes(action) || /^l:\d+$/.test(action)) {
    const total = Math.ceil(assets.length/10);
    const page = Math.min(Number(action.slice(2))||0,total-1);
    return screen("<b>①  Məşq aktivləri</b>  ·  "+(page+1)+" / "+total,
      ...rows(assets.slice(page*10,page*10+10).map((a,i)=>button(label(a),"p:"+(page*10+i))),2),
      [button("‹ Geri","l:"+((page+total-1)%total)),button("İrəli ›","l:"+((page+1)%total))],[home]);
  }
  const info = ["info","/help"].includes(action);
  return screen("<b>⚡ OTC  ·  Məşq mərkəzi</b>\n\n"+
    (info ? "Aktiv və müddət seçin. İstiqamət model üzrə əvvəlcədən hesablanır. Vaxt Bakı vaxtıdır." :
      ["home","/start","/ping"].includes(action) ? "Aktiv və müddət seçərək məşqə başlayın." :
      "Bu seçim hazırda yerinə yetirilmədi. Daha sonra yenidən yoxlayın.")+
    "\n\n<i>"+note+"</i>",[catalog],[info ? home : button("ⓘ Necə işləyir?", "info")],
    [button("↻ Bağlantını yoxla","home")]);
}
