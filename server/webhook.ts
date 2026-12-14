import { call } from "./bot.js";
import { check, env } from "./db.js";
check(
  env.APP_URL?.startsWith("https://") &&
    /^[a-zA-Z0-9_-]{32,256}$/.test(env.TELEGRAM_WEBHOOK_SECRET || ""),
);
await call("setWebhook", {
  url: new URL("/api/qt?telegram", env.APP_URL).href,
  secret_token: env.TELEGRAM_WEBHOOK_SECRET,
  allowed_updates: ["message", "callback_query"],
});
