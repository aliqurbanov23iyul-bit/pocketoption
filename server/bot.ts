import {
  assets,
  asset,
  check,
  clock,
  direction,
  env,
  tx,
  settle,
  processOrders,
  pool,
} from "./db.js";
import { bar } from "../src/data/sampleMarketData.js";
const allowed = (id: any) =>
  env.TELEGRAM_ALLOWED_USER_IDS?.split(",")
    .map((x) => x.trim())
    .includes(String(id));
export async function call(method: string, data: any) {
  check(env.TELEGRAM_BOT_TOKEN);
  const r = await fetch(
    "https://api.telegram.org/bot" + env.TELEGRAM_BOT_TOKEN + "/" + method,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
      signal: AbortSignal.timeout(6000),
    },
  );
  if (!r.ok || !((await r.json()) as any).ok) throw Error("Telegram xətası");
}
const btn = (text: string, callback_data: string) => ({ text, callback_data });
const home = btn("🏠 Əsas menyu", "start"),
  back = btn("← Geri", "assets");
const menu = [
  [btn("📊 Siqnal al", "signal"), btn("📈 Aktivlər", "assets")],
  [btn("📜 Siqnal tarixçəsi", "history")],
  [btn("⚙️ Tənzimləmələr", "settings"), btn("🟢 Sistem vəziyyəti", "status")],
];
const times = [5, 15, 30, 60, 120, 300],
  duration = (d: number) => (d < 60 ? d + " saniyə" : d / 60 + " dəqiqə");
const label = (s: string) =>
  s === "buy" ? "YUXARI ⬆️" : s === "sell" ? "AŞAĞI ⬇️" : "DƏYİŞMƏZ";
const summary = (s: any) =>
  "💱 Aktiv: " +
  asset(s.asset).symbol +
  "\n⏱ Müddət: " +
  duration(s.duration) +
  "\n" +
  (s.expected === "buy" ? "🟢" : "🔴") +
  " İstiqamət: " +
  label(s.expected) +
  "\n🕐 Başlama vaxtı: " +
  clock(s.t) +
  "\n🏁 Bitmə vaxtı: " +
  clock(+s.t + s.duration * 1000) +
  " (Bakı)";
const send = (chat_id: any, text: string, inline_keyboard = [[home]]) =>
  call("sendMessage", { chat_id, text, reply_markup: { inline_keyboard } });
export async function telegram(b: any) {
  const cb = b.callback_query,
    m = cb?.message || b.message,
    id = (cb || m)?.from?.id;
  if (!allowed(id) || m?.chat?.type !== "private" || id !== m.chat.id) return;
  const [cmd, arg, val] = String(cb?.data || m.text)
    .replace(/^\//, "")
    .split(/[ :@]/);
  if (cb)
    await call("answerCallbackQuery", { callback_query_id: cb.id }).catch(
      () => {},
    );
  await tx(async (q) => {
    if (
      !(await q("select 1 from settings where key='telegram' and value=1"))
        .length
    )
      return;
    if (
      !(
        await q(
          "insert into requests(actor,k) values('telegram',$1) on conflict do nothing returning k",
          String(b.update_id),
        )
      ).length
    )
      return;
    await q(
      "insert into telegram_users(id) values($1) on conflict do nothing",
      id,
    );
    const [user] = await q(
      "select * from telegram_users where id=$1 and enabled",
      id,
    );
    if (!user) return;
    if (["signal", "assets"].includes(cmd)) {
      const offset = Math.max(0, Number(arg) || 0),
        list = await q(
          "select id,symbol from assets order by (symbol like '%/%') desc,symbol limit 11 offset $1",
          offset,
        );
      const keys = list
        .slice(0, 10)
        .map((a) => [btn(a.symbol, "pick:" + a.id)]);
      const nav = [home];
      if (offset) nav.unshift(btn("← Geri", "assets:" + (offset - 10)));
      if (list.length > 10) nav.push(btn("Davam →", "assets:" + (offset + 10)));
      return send(id, "📈 Sintetik aktiv seçin", keys.concat([nav]));
    }
    if (cmd === "pick")
      return send(id, asset(arg).symbol + " · Müddəti seçin", [
        ...times.map((d) => [btn(duration(d), "go:" + arg + ":" + d)]),
        [back, home],
      ]);
    if (cmd === "go" && times.includes(+val)) {
      const a = asset(arg),
        d = +val;
      await send(
        id,
        "🔎 Məlumatlar yoxlanılır...\n\n📊 Aktiv: " +
          a.symbol +
          "\n⏱ Müddət: " +
          duration(d) +
          "\n\nTest siqnalı hazırlanır...",
      );
      let t = Math.ceil(Date.now() / 1000) * 1000 + 3000;
      for (let n = 0; n < 20 && direction(arg, t, d) === "flat"; n++) t += 1000;
      const [s] = await q(
        "insert into signals(chat,asset,t,duration,expected) values($1,$2,$3,$4,$5) returning *",
        id,
        arg,
        t,
        d,
        direction(arg, t, d),
      );
      return send(
        id,
        "📡 YENİ TEST SİQNALI\n\n" +
          summary(s) +
          "\n📋 Rejim: Sintetik test ssenarisi\nReal bazar proqnozu deyil.",
        [[back, home]],
      );
    }
    if (cmd === "history") {
      const rows = await q(
        "select * from signals where chat=$1 order by id desc limit 8",
        id,
      );
      return send(
        id,
        "📜 Siqnal tarixçəsi\n" +
          (rows
            .map((s) => summary(s) + " · " + (s.result || "Gözləyir"))
            .join("\n\n") || "Hələ siqnal yoxdur"),
      );
    }
    if (cmd === "settings" || cmd === "alerts") {
      if (cmd === "alerts")
        await q("update telegram_users set alerts=not alerts where id=$1", id);
      return send(id, "⚙️ Nəticə bildirişləri", [
        [
          btn(
            (cmd === "alerts" ? !user.alerts : user.alerts)
              ? "Söndür"
              : "Aktiv et",
            "alerts",
          ),
        ],
        [home],
      ]);
    }
    return send(
      id,
      cmd === "status"
        ? "🟢 Sistem işləyir · Bakı " + clock(Date.now())
        : cmd === "help"
          ? "/start · Menyu\n/signal · Aktiv və müddət seçin\n/history · Tarixçə\n/settings · Bildirişlər\n/status · Sistem\n/help · Kömək"
          : "QT · Sintetik test terminalı\nReal bazar proqnozu deyil.",
      menu,
    );
  });
}
export function outcome(s: any, now: number) {
  return now > +s.t + s.duration * 1000 + 60000
    ? "Vaxtı keçib"
    : direction(s.asset, s.t, s.duration) === s.expected
      ? "Uyğundur"
      : "Uyğun deyil";
}
export async function tick() {
  const now = Date.now();
  for (const { uid } of (
    await pool.query(
      "select distinct uid from trades where not closed and deadline<=$1 limit 100",
      [now],
    )
  ).rows)
    await tx((q) => settle(q, uid));
  for (const { uid } of (
    await pool.query(
      "select distinct uid from orders join users on users.id=orders.uid where enabled",
    )
  ).rows)
    await tx(async (q) => {
      await q("select id from users where id=$1 for update", uid);
      await processOrders(q, uid);
    });
  await tx(async (q) => {
    const rows = await q(
      "select s.*,u.alerts,u.enabled from signals s join telegram_users u on s.chat=u.id where not sent and t+duration*1000<=$1 and (select value from settings where key='telegram')=1 order by s.id limit 10 for update of s skip locked",
      now,
    );
    for (const s of rows) {
      const r = outcome(s, now);
      if (s.alerts && s.enabled && allowed(s.chat)) {
        try {
          await send(
            s.chat,
            (r === "Uyğundur"
              ? "✅ TEST UĞURLA TAMAMLANDI"
              : r === "Uyğun deyil"
                ? "❌ TEST UĞURSUZDUR"
                : "⌛ TESTİN VAXTI KEÇİB") +
              "\n\n" +
              summary(s) +
              "\nNəticə: " +
              (r === "Uyğundur" ? "Gözlənilən nəticəyə uyğundur." : r),
          );
        } catch {
          console.error("Telegram", s.id);
          continue;
        }
      }
      await q("update signals set result=$1,sent=true where id=$2", r, s.id);
    }
  });
}
export async function snapshot() {
  const t = Math.floor(Date.now() / 60000) * 60 - 60;
  const data = assets.map((a) => {
    const b = bar(a, t, t + 60);
    return { asset: a.id, t, o: b.open, h: b.high, l: b.low, c: b.close };
  });
  await pool.query(
    "insert into candles select * from jsonb_to_recordset($1) as x(asset text,t bigint,o float8,h float8,l float8,c float8) on conflict do nothing",
    [JSON.stringify(data)],
  );
  await pool.query(
    "delete from limits where created<now()-interval '2 hours';delete from sessions where expires<now();delete from candles where t<extract(epoch from now())-604800;delete from requests where actor='telegram' and created<now()-interval '7 days'",
  );
}
