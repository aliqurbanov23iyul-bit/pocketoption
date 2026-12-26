// Explicit opt-in for one production release only. Normal builds do not contact Telegram.
if (
  process.env.VERCEL_ENV === "production" &&
  process.env.TELEGRAM_PAUSED === "activate"
) {
  let stage = "configuration";
  let db;
  try {
    const url = new URL("/api/telegram", process.env.APP_URL).href;
    if (
      url !== "https://pocketoptionaz.vercel.app/api/telegram" ||
      !/^[-_A-Za-z0-9]{32,256}$/.test(process.env.TELEGRAM_WEBHOOK_SECRET || "")
    )
      throw Error();
    const { telegram } = await import("./bot-jobs.mjs");
    const database = await import("./db.mjs");
    db = database.db;
    stage = "getMe";
    const me = await telegram("getMe", {});
    if (!me.is_bot || !/^\w+$/.test(me.username)) throw Error();
    stage = "webhook check";
    const current = await telegram("getWebhookInfo", {});
    if (current.url && new URL(current.url).origin !== new URL(url).origin) {
      stage = "another origin";
      throw Error();
    }
    stage = "database check";
    const check = await database.transaction((q) =>
      q(
        "select 1 from qt_events where kind='telegram' and id='main' and exists(select 1 from qt_bot.assets) and exists(select 1 from qt_bot.telegram_settings where id=1)",
      ),
    );
    if (!check.length) throw Error();
    stage = "webhook registration";
    await import("./connect-bot.mjs");
    stage = "verification";
    const hook = await telegram("getWebhookInfo", {});
    const commands = await telegram("getMyCommands", {});
    if (
      hook.url !== url ||
      !hook.allowed_updates?.includes("callback_query") ||
      !commands.some((c) => c.command === "chart")
    )
      throw Error();
    stage = "activation";
    const rows = await database.transaction((q) =>
      q(
        "update qt_events set data=data||$1::jsonb where kind='telegram' and id='main' returning data->>'connected' as active",
        JSON.stringify({ connected: true, botUsername: "@" + me.username }),
      ),
    );
    if (rows[0]?.active !== "true") throw Error();
    console.log(
      "ACTIVATE OK @" +
        me.username +
        " webhook verified, /chart registered, database enabled",
    );
  } catch (e) {
    console.error(
      "ACTIVATE failed at " +
        stage +
        " " +
        (/^[A-Z0-9_]{3,25}$/.test(e.code) ? e.code : ""),
    );
    process.exitCode = 1;
  } finally {
    await db?.end();
  }
}
