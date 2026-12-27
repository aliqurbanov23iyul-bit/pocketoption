import { randomInt } from "node:crypto";

export const isAdmin = chat =>
  Number.isSafeInteger(chat) && chat > 0 &&
  String(chat) === process.env.TELEGRAM_ACTIVATION_ADMIN_ID;

const button = (text, callback_data) => ({ text, callback_data });
const reply = (text, ...rows) => ({
  view: { text, parse_mode: "HTML", reply_markup: { inline_keyboard: rows } },
});
const prompt = "🔐 Botu işə salmaq üçün adminin verdiyi 8 rəqəmli aktivasiya kodunu yazın.\n\nTelegram giriş kodunuzu göndərməyin.";

async function panel(q, action) {
  let note = "";
  if (action === "keys:new") {
    for (let i = 0; i < 10; i++) {
      const [created] = await q(
        "insert into qt_bot.activation_codes(code) values($1) on conflict do nothing returning code",
        String(randomInt(10000000, 100000000)),
      );
      if (created) {
        note = "Yeni kod · <code>" + created.code + "</code>";
        break;
      }
    }
    if (!note) note = "Kod yaradılmadı. Yenidən cəhd edin.";
  }
  const revoke = /^keys:cancel:([0-9]{8})$/.exec(action);
  if (revoke) {
    const [changed] = await q(
      "update qt_bot.activation_codes set cancelled=true where code=$1 and chat is null and not cancelled returning code",
      revoke[1],
    );
    note = changed ? "Kod ləğv edildi." : "Bu kod artıq istifadə edilib və ya ləğv olunub.";
  }
  const page = Number(/^keys:(\d{1,6})$/.exec(action)?.[1] || 0);
  const records = await q(
    "select code,chat,cancelled from qt_bot.activation_codes order by created desc,code limit 7 offset $1",
    page * 6,
  );
  const lines = ["<b>⚙ Admin ayarları · Aktivasiya kodları</b>", note];
  const rows = [[button("➕ Yeni kod yarat", "keys:new")]];
  if (!records.length) lines.push("Hələ kod yoxdur.");
  for (const {code, chat, cancelled} of records.slice(0, 6)) {
    const status = chat ? "✅ İstifadə edilib · ID " + chat : cancelled ? "🚫 Ləğv edilib" : "🟢 Boş";
    lines.push("<code>" + code + "</code>  " + status);
    if (!chat && !cancelled)
      rows.push([button("Ləğv et · " + code, "keys:cancel:" + code)]);
  }
  const nav = [];
  if (page) nav.push(button("‹ Əvvəlki", "keys:" + (page - 1)));
  if (records.length > 6) nav.push(button("Növbəti ›", "keys:" + (page + 1)));
  if (nav.length) rows.push(nav);
  rows.push([button("⌂ Əsas menyu", "home")]);
  return reply(lines.join("\n"), ...rows);
}

// Called inside the webhook transaction, after update deduplication.
// Existing deployments don't necessarily run migrations before webhook traffic.
export async function access(q, { chat, callback, text }, state, action) {
  const admin = isAdmin(chat);
  const management = action === "admin" || action.startsWith("keys:");
  if (admin && !management) return null;
  if (!(await q("select to_regclass('qt_bot.activation_codes') as present"))[0].present)
    await q(`create table if not exists qt_bot.activation_codes(
      code text primary key check(code ~ '^[0-9]{8}$'),
      created timestamptz not null default now(),
      chat bigint unique,
      cancelled boolean not null default false,
      check(chat is null or not cancelled)
    )`);
  if (admin) return panel(q, action);
  if ((await q("select 1 from qt_bot.activation_codes where chat=$1", chat)).length)
    return management ? reply("Bu bölmə yalnız admin üçündür.") : null;
  if (action === "stop") return reply("Bildirişlər dayandırıldı.");
  const value = (text || "").trim();
  if (callback || !value || value.startsWith("/")) return reply(prompt);
  const now = Date.now();
  const attempts = (state.activationAttempts || []).filter(t => t > now - 600000);
  if (attempts.length >= 5)
    return reply("Çox sayda səhv cəhd. " + Math.ceil((attempts[0] + 600000 - now) / 60000) + " dəqiqə sonra yenidən yoxlayın.");
  if (/^[0-9]{8}$/.test(value)) {
    const [claimed] = await q(
      "update qt_bot.activation_codes set chat=$1 where code=$2 and chat is null and not cancelled returning code",
      chat, value,
    );
    if (claimed) {
      await q("update qt_bot.telegram_sessions set state=state-'activationAttempts' where chat=$1", chat);
      return reply("✅ Hesabınız daimi aktivləşdirildi.", [button("⌂ Əsas menyu", "home")]);
    }
  }
  await q("update qt_bot.telegram_sessions set state=state||$2::jsonb where chat=$1",
    chat, JSON.stringify({activationAttempts: [...attempts, now]}));
  return reply("Kod yanlışdır və ya artıq qüvvədə deyil.\n\n" + prompt);
}
