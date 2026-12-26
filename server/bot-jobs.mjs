import { chartPhoto } from "./chart-photo.mjs";
import { scheduler } from "node:timers/promises";
import { createHmac } from "node:crypto";
import { transaction } from "./db.mjs";
import { createSignal, details, evaluate, duration } from "./scenario.mjs";
import {
  copy,
  escapeText,
  signalScreen,
  resultScreen,
  screen,
} from "./menu.mjs";
export const signature = (id) =>
  createHmac("sha256", process.env.TELEGRAM_WEBHOOK_SECRET)
    .update("job:" + id)
    .digest("hex");
export const log = (event, details) =>
  transaction((q) =>
    q(
      "insert into qt_bot.bot_logs(event,details) values($1,$2)",
      event,
      String(details).slice(0, 200),
    ),
  );
export async function telegram(method, body) {
  const token = process.env.TELEGRAM_BOT_TOKEN;
  if (!token || process.env.QT_DB) throw Error("Telegram bağlıdır");
  const upload = method === "sendPhoto";
  const payload = upload ? new FormData() : JSON.stringify(body);
  if (upload) {
    for (const [key, value] of Object.entries(body)) {
      if (key === "photo")
        payload.append(
          key,
          new Blob([value], { type: "image/png" }),
          "qt-chart.png",
        );
      else
        payload.append(
          key,
          typeof value === "object" ? JSON.stringify(value) : String(value),
        );
    }
  }
  for (let k = 0; k < 2; k++) {
    let data;
    try {
      data = await (
        await fetch("https://api.telegram.org/bot" + token + "/" + method, {
          method: "POST",
          body: payload,
          headers: upload ? {} : { "Content-Type": "application/json" },
          signal: AbortSignal.timeout(7500),
        })
      ).json();
    } catch {
      throw Error("Telegram şəbəkə xətası");
    }
    if (data.ok || data.description?.includes("message is not modified"))
      return data.result;
    const retry = data.parameters?.retry_after;
    if (k === 0 && retry && retry <= 3) {
      await scheduler.wait(retry * 1000);
      continue;
    }
    throw Object.assign(Error("Telegram " + method + " · " + data.error_code), {
      retry,
      permanent: [400, 403].includes(data.error_code),
    });
  }
}
export async function sendChart(send, chat, asset, end, seconds, view) {
  const { text, ...options } = view;
  try {
    const photo = chartPhoto(asset, end, seconds);
    return await send("sendPhoto", {
      chat_id: chat,
      photo,
      caption: text,
      ...options,
    });
  } catch (err) {
    if (err.retry || err.message === "Telegram sendPhoto · 403") throw err;
    return send("sendMessage", { chat_id: chat, ...view });
  }
}
export async function publish(id) {
  const [job] = await transaction((q) =>
    q("select due from qt_bot.jobs where id=$1 and state='pending'", id),
  );
  if (!job) return;
  const { QueueClient } = await import("@vercel/queue");
  const broker = new QueueClient({ region: "fra1" });
  try {
    await broker.send(
      "qt-test-signals",
      { id, proof: signature(id) },
      {
        delaySeconds: Math.max(0, Math.ceil((job.due - Date.now()) / 1000)),
        idempotencyKey: "qt-" + id.replace(":", "-"),
      },
    );
  } catch (e) {
    if (e.name !== "DuplicateMessageError") throw e;
  }
}
export async function progress(p, edit, wait = (ms) => scheduler.wait(ms)) {
  for (const n of [1, 4, 7, 10]) {
    const start = Date.now();
    await edit(
      screen(
        "<b>③  Məşq hazırlanır</b>\n\n" +
          escapeText(p.symbol) +
          "  ·  " +
          duration(p.seconds) +
          "\n\n" +
          "█".repeat(n) +
          "░".repeat(10 - n) +
          " " +
          n * 10 +
          "%" +
          (n === 10 ? "\n\n" + copy(p.ready) : ""),
      ),
    );
    await wait(Math.max(0, 1100 - (Date.now() - start)));
  }
}
const fallback = screen(
  "Bu aktiv və müddət üçün ssenari hazır deyil. Başqa seçim edin.",
  [{ text: "🏠 Ana səhifə", callback_data: "home" }],
);
async function current(job) {
  const [x] = await transaction((q) =>
    q(
      "select state->>'job' as job, (select data->>'connected' from qt_events where kind='telegram') as enabled from qt_bot.telegram_sessions where chat=$1",
      job.chat,
    ),
  );
  return x?.job === job.id && x.enabled === "true";
}
async function prepare(job, send, enqueue, wait, now) {
  const p = job.payload;
  const edit = async (view) => {
    if (p.message == null) {
      const sent = await send("sendMessage", { chat_id: job.chat, ...view });
      if (!sent?.message_id) throw Error("Mesaj ID-si alınmadı");
      p.message = sent.message_id;
      await transaction((q) =>
        q(
          "update qt_bot.jobs set payload=$2::jsonb where id=$1",
          job.id,
          JSON.stringify(p),
        ),
      );
      return;
    }
    return send("editMessageText", {
      chat_id: job.chat,
      message_id: p.message,
      ...view,
    });
  };
  let [s] = await transaction((q) =>
    q(details + "where s.source=$1", p.source),
  );
  if (!s) {
    if (!(await current(job))) return;
    await progress(
      p,
      async (frame) => {
        if (await current(job)) await edit(frame);
      },
      wait,
    );
    if (!(await current(job))) return;
    s = await transaction(async (q) => {
      const signal = await createSignal(q, job, now());
      if (signal)
        await q(
          "insert into qt_bot.jobs(id,chat,payload,due) values($1,$2,$3,$4) on conflict do nothing",
          "finish:" + signal.number,
          job.chat,
          JSON.stringify({ signal: signal.number }),
          signal.ends,
        );
      return signal;
    });
  }
  if (s) await enqueue("finish:" + s.number);
  if (await current(job)) {
    await edit(s ? signalScreen(s) : fallback);
    await transaction((q) =>
      q(
        "update qt_bot.telegram_sessions set state=state||$2::jsonb where chat=$1 and state->>'job'=$3",
        job.chat,
        JSON.stringify({ menu: s ? "signal" : "duration", busy: 0, job: null }),
        job.id,
      ),
    );
  }
}
async function finish(job, send, now) {
  const delivery = await transaction(async (q) => {
    const [s] = await q(
      details + "where s.id=$1 and s.chat=$2",
      job.payload.signal,
      job.chat,
    );
    if (!s) throw Error("Siqnal tapılmadı");
    if (!s.outcome) {
      const result = evaluate(s, now());
      await q(
        "insert into qt_bot.signal_results(signal,outcome,actual) values($1,$2,$3) on conflict do nothing",
        s.number,
        result.outcome,
        result.actual,
      );
      Object.assign(s, result);
      if (s.outcome === "error")
        await q(
          "insert into qt_bot.bot_logs(event,details) values('Qiymət xətası',$1)",
          "#" + s.number,
        );
    }
    const [enabled] = await q(
      "select results from qt_bot.telegram_users where chat=$1 and (select data->>'connected' from qt_events where kind='telegram')='true'",
      job.chat,
    );
    return enabled?.results ? s : null;
  });
  if (delivery) {
    const view = resultScreen(delivery);
    if (delivery.outcome === "error")
      await send("sendMessage", { chat_id: job.chat, ...view });
    else
      await sendChart(
        send,
        job.chat,
        delivery.instrument,
        delivery.ends,
        delivery.duration,
        view,
      );
  }
}
export async function runJob(
  id,
  { send = telegram, enqueue = publish, wait, now = Date.now } = {},
) {
  const job = await transaction(async (q) => {
    const [x] = await q("select * from qt_bot.jobs where id=$1 for update", id);
    if (!x || ["done", "failed"].includes(x.state)) return;
    if (x.due > now())
      throw Object.assign(Error("early"), {
        retry: Math.ceil((x.due - now()) / 1000),
      });
    if (x.state === "running" && +new Date(x.lease) > now())
      throw Object.assign(Error("busy"), { retry: 10 });
    return (
      await q(
        "update qt_bot.jobs set state='running',lease=now()+interval '65 seconds',attempts=attempts+1 where id=$1 returning *",
        id,
      )
    )[0];
  });
  if (!job) return;
  try {
    if (id.startsWith("prepare:")) await prepare(job, send, enqueue, wait, now);
    else await finish(job, send, now);
    await transaction((q) =>
      q("update qt_bot.jobs set state='done' where id=$1", id),
    );
  } catch (e) {
    const final = e.permanent || job.attempts >= 5;
    await transaction(async (q) => {
      await q(
        "update qt_bot.jobs set state=$2 where id=$1",
        id,
        final ? "failed" : "pending",
      );
      await q(
        "insert into qt_bot.bot_logs(event,details) values($1,$2)",
        id,
        e.message.startsWith("Telegram") ? e.message : "Tapşırıq xətası",
      );
      if (final)
        await q(
          "insert into qt_bot.signal_results(signal,outcome) select id,'error' from qt_bot.signals where id=$1 or source=$2 on conflict do nothing",
          job.payload.signal || null,
          job.payload.source || null,
        );
    });
    if (!final) throw e;
  }
}
