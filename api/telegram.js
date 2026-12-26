import { timingSafeEqual } from "node:crypto";
import { transaction } from "../server/db.mjs";
import { practice } from "../server/practice.mjs";
import {
  route,
  screen,
  escapeText,
  signalScreen,
  signalButtons,
} from "../server/menu.mjs";
import {
  telegram,
  publish,
  log,
  sendChart,
  sendCard,
} from "../server/bot-jobs.mjs";
export async function webhook(
  req,
  res,
  { send = telegram, enqueue = publish, transact = transaction } = {},
) {
  res.setHeader("Cache-Control", "no-store");
  if (process.env.TELEGRAM_PAUSED === "1") return res.status(200).end();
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
    const input = {
      id,
      chat,
      name: String(from.username || from.first_name || "").slice(0, 80),
      message: m.message_id,
      callback: cb?.data,
      text: message?.text,
    };
    const { job, view, limited, chart, photo, signal } = await transact((q) =>
      route(q, input),
    ).catch((error) => {
      if (error.code !== "53000") throw error;
      console.warn("Telegram: database quota exceeded, practice menu only");
      const fallback = practice(input);
      return fallback.signal
        ? { ...fallback, limited: true }
        : { view: fallback, limited: true };
    });
    if (job) await enqueue(job);
    if (photo) {
      const caption = screen(signalScreen(photo).text, ...signalButtons());
      await sendCard(send, chat, photo, caption);
    }
    if (chart) {
      const caption = screen(
        "<b>📊 " +
          escapeText(chart.symbol) +
          " · 5 dəqiqə</b>\nMəşq · Son 5 dəqiqənin model qiymətləri.",
        [
          { text: "⚡ Siqnal seç", callback_data: "list" },
          { text: "↻ Yenilə", callback_data: "chart" },
        ],
        [{ text: "⌂ Əsas menyu", callback_data: "home" }],
      );
      await sendChart(send, chat, chart, Date.now(), 300, caption);
    }
    if (signal) await sendCard(send, chat, signal, view);
    else if (view) {
      try {
        const edit =
          cb &&
          !m.photo &&
          !m.animation &&
          !m.video &&
          !m.document &&
          !(limited && /^p:\d+:\d+$/.test(cb.data));
        await send(edit ? "editMessageText" : "sendMessage", {
          chat_id: chat,
          ...(edit ? { message_id: m.message_id } : {}),
          ...view,
        });
      } catch (e) {
        if (limited && !e.permanent) return res.status(503).end();
        if (!limited) await log("Menyu", e.message);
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
