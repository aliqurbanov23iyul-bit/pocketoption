// Run only after a deployment, using the same webhook secret as the deployment.
import { existsSync } from "node:fs";
if (existsSync(".env.local")) process.loadEnvFile(".env.local");
const {
  APP_URL,
  TELEGRAM_WEBHOOK_SECRET: secret_token,
  TELEGRAM_BOT_TOKEN: token,
} = process.env;
if (
  !token ||
  !/^[-_A-Za-z0-9]{32,256}$/.test(secret_token || "") ||
  !APP_URL?.startsWith("https://")
)
  throw Error("Bot mühit dəyişənləri tamamlanmayıb");
const url = new URL("/api/telegram", APP_URL).href;
const test = await fetch(url, {
  method: "POST",
  redirect: "error",
  headers: {
    "Content-Type": "application/json",
    "X-Telegram-Bot-Api-Secret-Token": secret_token,
  },
  body: "{}",
});
if (!test.ok) throw Error("Webhook doğrulaması alınmadı");
async function post(method, data) {
  const r = await fetch("https://api.telegram.org/bot" + token + "/" + method, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  }).catch(() => null);
  if (!r?.ok || !(await r.json()).ok)
    throw Error("Telegram bağlantı xətası: " + method);
}
await post("setWebhook", {
  url,
  secret_token,
  allowed_updates: ["message", "callback_query"],
  max_connections: 10,
});
const commands = [
  ["start", "Ana səhifə"],
  ["signals", "Siqnal al"],
  ["chart", "Məşq qrafikini şəkil kimi al"],
  ["history", "Siqnal tarixçəsi"],
  ["status", "Tənzimləmələr"],
  ["help", "Məlumat"],
  ["ping", "Bağlantını yoxla"],
  ["subscribe", "Bildirişlərə abunə ol"],
  ["stop", "Abunəlikdən çıx"],
];
await post("setMyCommands", {
  commands: commands.map(([command, description]) => ({
    command,
    description,
  })),
});
console.log("Webhook və menyu aktivləşdirildi");
