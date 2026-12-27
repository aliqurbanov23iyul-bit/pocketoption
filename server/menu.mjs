import { botAssets } from "./pairs.mjs";
import { market } from "./instruments.mjs";
import { clock, details, duration, outcomeLabel } from "./scenario.mjs";
import { access, isAdmin } from "./activation.mjs";
const codes = {
  EUR: "EU",
  USD: "US",
  JPY: "JP",
  CHF: "CH",
  AUD: "AU",
  CAD: "CA",
  GBP: "GB",
  HUF: "HU",
  CNY: "CN",
  AED: "AE",
  NZD: "NZ",
  TRY: "TR",
  AZN: "AZ",
  INR: "IN",
  BRL: "BR",
};
function flag(s) {
  const country = codes[s] || s;
  return /^[A-Z]{2}$/.test(country)
    ? [...country]
        .map((c) => String.fromCodePoint(127397 + c.charCodeAt(0)))
        .join("")
    : "";
}
export const label = (a) => {
  const [left, right] = a.symbol.replace(/ OTC$/i, "").split("/");
  const icon = ["Valyuta", "currencies"].includes(a.category)
    ? flag(left) || flag(a.baseCountry)
    : ["Kripto", "crypto"].includes(a.category)
      ? "🪙"
      : "📊";
  return (icon + flag(right || a.quoteCountry) + " " + a.symbol).trim();
};
const b = (text, callback_data) => ({ text, callback_data });
const home = b("⌂ Əsas menyu", "home"),
  back = b("‹ Geri", "back"),
  history = b("🗂 Tarixçə", "h:0");
export const escapeText = (value) =>
  String(value ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;");
export const copy = (text) =>
  escapeText(text)
    .replace(/sintetik qiymətlər/gi, "model qiymətləri")
    .replace(/sintetik/gi, "məşq");
export const screen = (text, ...rows) => ({
  text,
  parse_mode: "HTML",
  reply_markup: { inline_keyboard: rows.filter((row) => row.length) },
});
const pager = (key, page, total) =>
  total < 2
    ? []
    : [
        b("◀️", key + ":" + ((page + total - 1) % total)),
        b(page + 1 + "/" + total, "noop"),
        b("▶️", key + ":" + ((page + 1) % total)),
      ];
export function signalButtons(number) {
  return [
    [b("↻ Yeni siqnal", "again"), b("📊 Qrafik", "chart")],
    ...(number ? [[b("📷 Siqnalın fotosu", "photo:" + number)]] : []),
    [b("💱 Aktiv", "list"), b("⏱ Müddət", "duration")],
    [history, home],
  ];
}
function card(s, title) {
  const side = s.direction === "AL" ? "🟢 ↗ ALIŞ" : "🔴 ↘ SATIŞ";
  return screen(
    [
      "<b>" + escapeText(label(s.instrument)) + "   ·   " + side + "</b>",
      "<blockquote><b>" +
        title +
        "</b>   ·   <code>#" +
        escapeText(s.number) +
        "</code>\n" +
        "⏱ " +
        duration(s.duration) +
        "   ·   Bakı vaxtı\n<code>" +
        clock(s.starts) +
        "  →  " +
        clock(s.ends) +
        "</code></blockquote>",
      "<i>Məşq · İstiqamət modeldə əvvəlcədən hesablanır.</i>",
    ].join("\n"),
    ...signalButtons(s.outcome ? null : s.number),
  );
}
export function signalScreen(s) {
  return card(s, "OTC siqnalı");
}
export function resultScreen(s) {
  return card(
    s,
    s.outcome === "ok"
      ? "✓ Modelə uyğun gəldi"
      : s.outcome === "miss"
        ? "Modelə uyğun gəlmədi"
        : "Nəticə hesablanmadı",
  );
}
export async function route(q, input) {
  const { id, chat, name, message, callback, text = "" } = input;
  const [fresh] = await q(
    "insert into qt_tg_updates(id) values($1) on conflict do nothing returning id",
    id,
  );
  if (!fresh) return { duplicate: true, job: "prepare:" + id };
  const [user] = await q(
    "insert into qt_bot.telegram_users(chat,username) values($1,$2) on conflict(chat) do update set username=excluded.username,seen=now() returning results",
    chat,
    name,
  );
  const [{ state: s }] = await q(
    "insert into qt_bot.telegram_sessions(chat) values($1) on conflict(chat) do update set chat=excluded.chat returning state",
    chat,
  );
  const [{ settings: cfg, connected }] = await q(
    "select settings,(select (data->>'connected')::boolean from qt_events where kind='telegram') connected from qt_bot.telegram_settings where id=1",
  );
  const cmd = (text || "").trim().split(/[@\s]/)[0].toLowerCase();
  let action =
    callback ||
    (cmd.startsWith("/") &&
      {
        "/admin": "admin",
        "/start": "home",
        "/help": "info",
        "/test": "test",
        "/ping": "test",
        "/subscribe": "sub",
        "/stop": "stop",
        "/status": "settings",
        "/signals": "list",
        "/chart": "chart",
        "/history": "h:0",
      }[cmd]) ||
    (s.menu === "search" ? "query" : "home");
  if (action === "noop") return {};
  if (action === "stop")
    await q("delete from qt_tg_subscribers where chat_id=$1", chat);
  if (!connected && action !== "stop")
    return { view: screen("Bot müvəqqəti dayandırılıb.", [home]) };
  const gate = await access(q, input, s, action);
  if (gate) return gate;
  if (/^photo:\d{1,18}$/.test(action)) {
    if (Number(s.lastPhoto) > Date.now() - 3000) return {};
    const [photo] = await q(
      details + "where s.chat=$1 and s.id=$2",
      chat,
      action.slice(6),
    );
    if (!photo || !botAssets([photo.instrument]).length)
      return { view: screen("Bu məşq kartı əlçatan deyil.", [home]) };
    await q(
      "update qt_bot.telegram_sessions set state=state||$2::jsonb where chat=$1",
      chat,
      JSON.stringify({ lastPhoto: Date.now() }),
    );
    return { photo };
  }
  const catalog = async () =>
    botAssets(
      (await q("select seq,data from qt_bot.assets order by seq")).map((x) => ({
        ...x.data,
        key: String(x.seq),
      })),
    );
  if (action === "chart") {
    if (Number(s.lastChart) > Date.now() - 4000) return {};
    const available = await catalog();
    const row = available.find((a) => a.id === s.asset) || available[0];
    if (!row) return { view: screen("Məşq aktivi tapılmadı.", [home]) };
    await q(
      "update qt_bot.telegram_sessions set state=state||$2::jsonb where chat=$1",
      chat,
      JSON.stringify({ lastChart: Date.now() }),
    );
    return { chart: market(row) };
  }
  if (action === "back")
    action =
      s.menu === "duration"
        ? "l:" + (s.page || 0)
        : s.menu === "search"
          ? "l:" + (s.page || 0)
          : "home";
  let view, job;
  if (action === "home") {
    if (s.asset && !(await catalog()).some((a) => a.id === s.asset)) {
      delete s.asset;
      delete s.seconds;
    }
    Object.assign(s, { menu: "home", query: "", page: 0 });
    view = screen(
      "<b>◈  OXION   /   OTC</b>\n<i>Məşq mərkəzi · Model məlumatları</i>\n\n" +
        (/^👋 Xoş gəlmisiniz!\s+📊 OTC aktivləri üzrə (?:test siqnalları|sintetik siqnallar) əldə edə bilərsiniz\.\s+🟢 Sistem aktivdir\.$/u.test(
          cfg.welcome,
        )
          ? "Xoş gəlmisiniz! Aktiv və müddət seçin.\n\n<blockquote>🟢 ↗ <b>ALIŞ</b>   ·   Yuxarı istiqamət\n🔴 ↘ <b>SATIŞ</b>   ·   Aşağı istiqamət</blockquote>\nSiqnal kartını foto kimi də aça bilərsiniz."
          : copy(cfg.welcome)),
      [b("⚡ Siqnal seç", "list"), b("📊 Qrafik", "chart")],
      ...(s.asset && s.seconds && cfg.durations.includes(s.seconds)
        ? [[b("↻ Son seçimi təkrarla", "again")]]
        : []),
      [history, b("⚙ Ayarlar", "settings")],
      [b("ⓘ Necə işləyir?", "info")],
      isAdmin(chat) ? [b("🔐 Admin ayarları", "keys:0")] : [],
    );
  } else if (action === "info" || action === "test") {
    s.menu = "info";
    view = screen(
      action === "test"
        ? "✅ Bot aktivdir."
        : "<b>OTC məşqi necə işləyir?</b>\n\n" + copy(cfg.info),
      [home],
    );
  } else if (
    ["sub", "stop", "settings", "results:0", "results:1"].includes(action)
  ) {
    s.menu = "settings";
    if (action === "sub")
      await q(
        "insert into qt_tg_subscribers(chat_id) values($1) on conflict do nothing",
        chat,
      );
    if (action.startsWith("results:")) {
      user.results = action === "results:1";
      await q(
        "update qt_bot.telegram_users set results=$2 where chat=$1",
        chat,
        user.results,
      );
    }
    const sub = (
      await q("select 1 from qt_tg_subscribers where chat_id=$1", chat)
    ).length;
    view = screen(
      "<b>⚙ Bildiriş ayarları</b>\n\nBildirişlər: " +
        (sub ? "aktiv" : "bağlı") +
        "\nSiqnal nəticələri: " +
        (user.results ? "aktiv" : "bağlı"),
      [sub ? b("Abunəlikdən çıx", "stop") : b("Bildirişlərə abunə ol", "sub")],
      isAdmin(chat) ? [b("🔐 Admin ayarları", "keys:0")] : [],
      [
        user.results
          ? b("Nəticələri söndür", "results:0")
          : b("Nəticələri aktiv et", "results:1"),
      ],
      [home],
    );
  } else if (action === "search") {
    s.menu = "search";
    view = screen("🔎 Aktivin adını yazın. Məsələn, EUR/USD.", [back, home]);
  } else if (action.startsWith("h:")) {
    s.menu = "history";
    const total = Math.max(
      1,
      Math.ceil(
        Number(
          (
            await q(
              "select count(*) as n from qt_bot.signals where chat=$1",
              chat,
            )
          )[0].n,
        ) / 5,
      ),
    );
    const page = Math.min(
      total - 1,
      Math.max(0, parseInt(action.slice(2)) || 0),
    );
    const rows = await q(
      details + "where s.chat=$1 order by s.id desc limit 5 offset $2",
      chat,
      page * 5,
    );
    view = screen(
      "<b>🗂 Məşq tarixçəsi</b>\n\n" +
        (rows
          .map(
            (x) =>
              "#" +
              escapeText(x.number) +
              " · " +
              escapeText(x.instrument.symbol) +
              " · " +
              (x.direction === "AL" ? "↗ ALIŞ" : "↘ SATIŞ") +
              " · " +
              duration(x.duration) +
              "\n" +
              clock(x.starts, true) +
              " · " +
              outcomeLabel[x.outcome || "pending"],
          )
          .join("\n\n") || "Hələ siqnal yoxdur."),
      pager("h", page, total),
      [home],
    );
  } else {
    const assets = await catalog();
    const pick = action.startsWith("a:");
    const asset = assets.find((a) =>
      pick ? a.key === action.slice(2) : a.id === s.asset,
    );
    if (pick || action === "duration") {
      if (!asset)
        view = screen("Bu aktiv artıq əlçatan deyil.", [
          b("Aktiv seç", "list"),
          home,
        ]);
      else {
        if (s.asset !== asset.id) delete s.seconds;
        Object.assign(s, { menu: "duration", asset: asset.id });
        const rows = [];
        for (let i = 0; i < cfg.durations.length; i += 3)
          rows.push(
            cfg.durations
              .slice(i, i + 3)
              .map((n) =>
                b(
                  (s.seconds === n ? "↻ " : "") + duration(n),
                  "d:" + asset.key + ":" + n,
                ),
              ),
          );
        view = screen(
          "<b>02   /   Müddəti seçin</b>\n\n<blockquote>" +
            escapeText(label(asset)) +
            "</blockquote>\n<i>Məşq  ·  Bakı vaxtı</i>",
          ...rows,
          [back, home],
        );
      }
    } else if (action === "again" || action.startsWith("d:")) {
      const [, key, sec] = action.split(":");
      const seconds = action === "again" ? s.seconds : Number(sec);
      if (
        !asset ||
        (key && asset.key !== key) ||
        !cfg.durations.includes(seconds)
      )
        view = screen("Aktivi və müddəti yenidən seçin.", [
          b("Aktiv seç", "list"),
          home,
        ]);
      else if (
        s.busy > Date.now() ||
        (s.lastButton === message + ":" + action &&
          Date.now() - s.lastAt < 4500)
      )
        return {};
      else {
        job = "prepare:" + id;
        Object.assign(s, {
          seconds,
          menu: "progress",
          job,
          busy: Date.now() + 30000,
          lastAt: Date.now(),
          lastButton: message + ":" + action,
        });
        await q(
          "insert into qt_bot.jobs(id,chat,payload,due) values($1,$2,$3,$4)",
          job,
          chat,
          JSON.stringify({
            asset: asset.id,
            symbol: asset.symbol,
            seconds,
            message: action === "again" ? null : message,
            source: id,
            ready: cfg.ready,
          }),
          Date.now(),
        );
      }
    } else {
      if (action === "list") s.query = "";
      if (action === "query") s.query = text.slice(0, 48).trim().toLowerCase();
      const matches = assets.filter((a) =>
        (a.symbol + " " + a.name)
          .toLowerCase()
          .replace(/[^a-z0-9əğıöşüç]/g, "")
          .includes((s.query || "").replace(/[^a-z0-9əğıöşüç]/g, "")),
      );
      Object.assign(s, { menu: "list", page: 0 });
      view = screen(
        matches.length
          ? "<b>01   /   OTC cütünü seçin</b>\n" +
              (s.query ? "Axtarış · " + escapeText(s.query) : "Məşq kataloqu") +
              "  ·  " +
              matches.length +
              " aktiv"
          : "Aktiv tapılmadı. Başqa adla axtarın.",
        ...matches.map((a) => [
          b(label(a) + (s.asset === a.id ? "  ✓" : ""), "a:" + a.key),
        ]),
        [b("🔎 Aktiv axtar", "search")],
        ...(s.query ? [[b("Bütün aktivlər", "list")]] : []),
        [home],
      );
    }
  }
  if (view) {
    s.busy = 0;
    s.job = null;
  }
  await q(
    "update qt_bot.telegram_sessions set state=$2 where chat=$1",
    chat,
    JSON.stringify(s),
  );
  return { job, view };
}
