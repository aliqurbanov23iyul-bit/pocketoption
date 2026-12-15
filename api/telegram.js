import { timingSafeEqual } from "node:crypto";
import { transaction } from "../server/db.mjs";
import { route } from "../server/menu.mjs";
import { telegram, publish, log } from "../server/bot-jobs.mjs";
export async function webhook(
  req,
  res,
  { send = telegram, enqueue = publish } = {},
) {
  res.setHeader("Cache-Control", "no-store");
  const key = Buffer.from(req.headers["x-telegram-bot-api-secret-token"] || "");
  const expected = Buffer.from(process.env.TELEGRAM_WEBHOOK_SECRET || "");
  if (
    req.method !== "POST" ||
    !expected.length ||
    key.length !== expected.length ||
    !timingSafeEqual(key, expected)
  )
    return res.status(403).end();
  const { update_id: id, message, callback_query: cb } = req.body || {};
  const m = cb?.message || message,
    from = cb?.from || m?.from;
  if (
    !Number.isSafeInteger(id) ||
    m?.chat?.type !== "private" ||
    !Number.isSafeInteger(m.chat.id) ||
    from?.id !== m.chat.id ||
    from.is_bot ||
    !(cb?.data || message?.text)
  )
    return res.status(200).end();
  const chat = m.chat.id;
  if (cb)
    await send("answerCallbackQuery", { callback_query_id: cb.id }).catch(
      () => {},
    );
  try {
    const { job, view } = await transaction((q) =>
      route(q, {
        id,
        chat,
        name: String(from.username || from.first_name || "").slice(0, 80),
        message: m.message_id,
        callback: cb?.data,
        text: message?.text,
      }),
    );
    if (job) await enqueue(job);
    if (view) {
      try {
        await send(cb ? "editMessageText" : "sendMessage", {
          chat_id: chat,
          ...(cb ? { message_id: m.message_id } : {}),
          ...view,
        });
      } catch (e) {
        await log("Menyu", e.message);
        if (cb && e.permanent)
          await send("sendMessage", { chat_id: chat, ...view });
      }
    }
    res.status(200).end();
  } catch (e) {
    await log("Webhook", "Yeniləmə " + id).catch(() => {});
    res.status(503).end();
  }
}
export default async function handler(req, res) {
  return webhook(req, res);
}
