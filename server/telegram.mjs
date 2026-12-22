import { check, uuid, stamp } from "./db.mjs";
async function telegram(method, body) {
  const token = process.env.TELEGRAM_BOT_TOKEN;
  check(token, "Telegram tokeni yoxdur");
  try {
    const res = await fetch(
      "https://api.telegram.org/bot" + token + "/" + method,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
        signal: AbortSignal.timeout(6000),
      },
    );
    const data = await res.json();
    if (data.ok) return data.result;
  } catch {}
  check(false, "Telegram API bağlantısı alınmadı", 502);
}
export async function bot(t, action, a, b, c) {
  switch (action) {
    case "health": {
      try {
        const me = await telegram("getMe", {});
        const info = await telegram("getWebhookInfo", {});
        t.botUsername = "@" + me.username;
        t.health = {
          checked: stamp(),
          ok: true,
          hook:
            !!process.env.APP_URL &&
            info.url === new URL("/api/telegram", process.env.APP_URL).href,
          buttons: !!info.allowed_updates?.includes("callback_query"),
          pending: info.pending_update_count,
        };
      } catch {
        t.health = { checked: stamp(), ok: false };
      }
      break;
    }
    case "toggleConnection":
      if (!t.connected)
        t.botUsername = "@" + (await telegram("getMe", {})).username;
      t.connected = !t.connected;
      break;
    case "updateSettings":
      check(
        typeof a.channelId === "string" &&
          /^(@[a-zA-Z0-9_]{5,32}|-?\d{4,20})?$/.test(a.channelId),
      );
      for (const k of ["channelId", "defaultAsset", "defaultDuration"])
        t[k] = a[k];
      break;
    case "addAuthorizedAccount":
      check(
        /^\d{4,20}$/.test(a) &&
          typeof b === "string" &&
          !t.authorizedAccounts.some((x) => x.telegramId === a),
      );
      t.authorizedAccounts.unshift({
        id: uuid(),
        telegramId: a,
        username: b,
        role: c,
        addedAt: stamp(),
      });
      break;
    case "removeAuthorizedAccount":
      t.authorizedAccounts = t.authorizedAccounts.filter((x) => x.id !== a);
      break;
    case "sendTestSignal": {
      check(process.env.TELEGRAM_PAUSED !== "1", "Bot müvəqqəti dayandırılıb", 503);
      check(
        t.connected && t.channelId,
        "Telegram bağlantısını və kanal ID-sini yoxlayın",
      );
      const start = Date.now();
      let success = false;
      try {
        if (!a.simulateFailure)
          success = !!(await telegram("sendMessage", {
            chat_id: t.channelId,
            text: [
              "QT · Məşq siqnalı",
              a.asset,
              a.direction,
              a.duration,
              a.note,
            ]
              .join(" · ")
              .slice(0, 800),
          }));
      } catch {}
      t.totalSent++;
      t[success ? "successfulSent" : "failedSent"]++;
      t.signalHistory.unshift({
        id: uuid(),
        asset: a.asset,
        direction: a.direction,
        duration: a.duration,
        channel: t.channelId,
        sentAt: stamp(),
        deliveryStatus: success ? "Uğurlu" : "Uğursuz",
        latencyMs: Date.now() - start,
        note: a.note,
      });
      break;
    }
    default:
      check(false);
  }
}
