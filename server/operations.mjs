import { report, saveOptions } from "./bot-admin.mjs";
import {
  transaction,
  check,
  notify,
  audit,
  uuid,
  put,
  stamp,
  hash,
} from "./db.mjs";
import { session } from "./auth.mjs";
import { methods } from "../src/components/account/catalog.ts";
import { market, types } from "./instruments.mjs";
import { at } from "../src/data/sampleMarketData.ts";
import { bot } from "./telegram.mjs";
const pending = "Gözləyir";
const valid = (n) =>
  Number.isFinite(n) &&
  n > 0 &&
  n <= 1000000 &&
  Math.abs(Math.round(n * 100) - n * 100) < 1e-6;
async function change(q, actor, id, delta, reason, demo = false) {
  const column = demo ? "demo" : "cents";
  const [w] = await q(
    "update qt_wallets set " +
      column +
      "=" +
      column +
      "+$1 where id=$2 and " +
      column +
      "+$1>=0 returning " +
      column +
      " as amount",
    Math.round(delta * 100),
    id,
  );
  check(w, "Kifayət qədər balans yoxdur", 409);
  await put(q, "ledger", {
    id: uuid(),
    accountId: id,
    amount: delta,
    description: (demo ? "Demo" : "Virtual") + " · " + reason,
    currency: demo ? "USD" : "AZN",
    type: "Balans Düzəlişi",
    timestamp: stamp(),
    status: "Tamamlandı",
    after: Number(w.amount) / 100,
  });
  await audit(
    q,
    actor,
    "Balans",
    id,
    reason,
    delta + (demo ? " USD → " : " AZN → ") + Number(w.amount) / 100,
  );
}
async function settle(q) {
  for (const { data: t } of await q(
    "select data from qt_events where kind='trades' and data->>'status'='Açıq' and (data->>'deadline')::bigint<=$1",
    Date.now(),
  )) {
    const price = at(t.instrument, t.deadline / 1000);
    const win = t.side === "buy" ? price > t.entryPrice : price < t.entryPrice;
    const credit =
      price === t.entryPrice
        ? t.amount
        : win
          ? Math.round(t.amount * (100 + t.payoutPercent)) / 100
          : 0;
    Object.assign(t, {
      currentOrExitPrice: price,
      status:
        price === t.entryPrice ? "Bərabər" : win ? "Qazanıldı" : "İtirildi",
      pnl: +(credit - t.amount).toFixed(2),
    });
    const actor = { name: "QT", ip: "server" };
    if (credit) await change(q, actor, t.accountId, credit, "Bağlanış " + t.id,t.wallet==="demo");
    await put(q, "trades", t);
    await audit(q, actor, "Balans", t.accountId, t.status, t.id);
  }
}
async function view(q,u,wallet) {
  const data = {
    accounts: [],
    deposits: [],
    withdrawals: [],
    auditLogs: [],
    notifications: [],
    trades: [],
    otcAssets: [],
    promocodes: [],
    cashback: [],
    ledger: [],
  };
  const events = await q(
    "select kind,data from qt_events where $1::boolean or kind='otcAssets' or owner_id=$2 order by seq desc",
    u.admin,
    u.id || "",
  );
  for (const { kind, data: item } of events) {
    if (kind === "telegram" || kind === "settings") data[kind] = item;
    else data[kind].push(item);
  }
  if (!u.admin) {
    const [w] = await q("select cents,demo from qt_wallets where id=$1", u.id);
    return {
      serverTime: Date.now(),
      training: (
        await q(
          "select settings->'durations' as durations,(select coalesce(json_agg(v),'[]') from (select id,asset,duration,direction,starts,ends from qt_bot.test_scenarios where ends>=$1 order by starts limit 100) v) as scenarios from qt_bot.telegram_settings where id=1",
          Date.now(),
        )
      )[0],
      balances:{virtual:Number(w.cents)/100,demo:Number(w.demo)/100},wallet,balance:Number(wallet==="demo"?w.demo:w.cents)/100,
      maxDeposit: Number(
        (await q("select data from qt_events where kind='settings'"))[0].data
          .maxTestDepositLimit,
      ),
      assets: data.otcAssets.reverse().map(market),
      trades: data.trades.filter(t=>(t.wallet||"virtual")===wallet).slice(0, 500),
      rows: [...data.deposits, ...data.withdrawals].filter(t=>(t.wallet||"virtual")===wallet)
        .sort((a, b) => b.time - a.time)
        .map((x) => ({
          id: x.id,
          method: methods[x.method],
          time: x.time,
          status: x.status,
          amount: x.amount * (x.withdrawalMethod ? -1 : 1),
        })),
    };
  }
  const sessions = await q(
    "select name,sid as id,address as ip,device,started from qt_sessions where not admin and expires>now()",
  );
  const users = await q(
    "select u.name,display_name,public_id::text as id,email,created,last_login,status,cents,demo from qt_users u join qt_wallets w on w.id=u.public_id order by created desc",
  );
  data.accounts = users.map((x) => ({
    id: x.id,
    email: x.email || "—",
    fullName: x.display_name || x.name,
    status: x.status,
    virtualBalance: Number(x.cents) / 100,
    demoBalance: Number(x.demo) / 100,
    registeredAt: stamp(+new Date(x.created)),
    lastLogin: x.last_login ? stamp(+new Date(x.last_login)) : "—",
    countryCode: "AZ",
    sessions: sessions
      .filter((s) => s.name === x.name)
      .map((s) => ({
        ...s,
        startedAt: stamp(+new Date(s.started)),
        location: "—",
        current: false,
      })),
    financeHistory: [
      ...data.ledger.filter((a) => a.accountId === x.id),
      ...[...data.deposits, ...data.withdrawals]
        .filter((a) => a.accountId === x.id && a.status !== "Təsdiqləndi")
        .map((a) => ({
          ...a,
          type: a.deposit ? "Test Depozit" : "Test Çıxarış",
          timestamp: a.createdAt,
          description: a.adminNote || a.status,
        })),
    ].sort((a, b) => b.timestamp.localeCompare(a.timestamp)),
  }));
  delete data.ledger;
  data.telegram.report = await report(q);
  data.telegram.subscribers = (
    await q("select count(*)::int as n from qt_tg_subscribers")
  )[0].n;
  data.telegram.maskedToken = process.env.TELEGRAM_BOT_TOKEN ? "••••••••" : "—";
  return data;
}
async function terminal(q,u,op,p,wallet){
 const demo=wallet==="demo";
  if (op === "request") {
    const { method, amount } = p,
      deposit = amount > 0,
      n = Math.abs(amount);
    const [cfg] = await q("select data from qt_events where kind='settings'");
    check(
      Number.isInteger(method) &&
        methods[method] &&
        Number.isInteger(amount) &&
        n >= (deposit ? methods[method].min : 17) &&
        n <= (deposit ? cfg.data.maxTestDepositLimit : 10000),
    );
    if (!deposit) {
      const [w] = await q(
        "select (case when $3='demo' then demo else cents end)-(select coalesce(sum((data->>'amount')::numeric*100),0) from qt_events where kind='withdrawals' and owner_id=$1 and coalesce(data->>'wallet','virtual')=$3 and data->>'status'='Gözləyir') as available from qt_wallets where id=$2",
        u.id,
        u.id,wallet,
      );
      check(
        Number(w.available) >= n * 100,
        "Sərbəst balans kifayət etmir",
        409,
      );
    }
    const kind = deposit ? "deposits" : "withdrawals",
      category = deposit ? "Depozit" : "Çıxarış",
      id = uuid();
    const d = {
      id,
      accountId: u.id,
      email: u.email || "—",
      deposit,wallet,
      method,
      amount: n,
      currency: demo ? "USD" : "AZN",
      createdAt: stamp(),
      time: Date.now(),
      status: pending,
      isTestSimulation: true,
      ...(deposit
        ? { paymentMethod: (demo?"QT Demo · ":"QT Real (test) · ")+methods[method].name }
        : {
            withdrawalMethod: (demo?"QT Demo · ":"QT Real (test) · ")+methods[method].name,
            destinationMasked: "Simulyasiya",
          }),
    };
    await put(q, kind, d);
    await notify(
      q,
      category,
      "Yeni test sorğusu",
      category + " · " + u.id + " · " + n + " " + d.currency,
      id,
    );
    await audit(q, u, category, id, pending, u.id + " · " + n + " " + d.currency);
  } else if (op === "trade") {
    const { asset, side, amount, duration } = p;
    const [x] = await q(
      "select data from qt_events where kind='otcAssets' and id=$1",
      asset,
    );
    check(
      x?.data.active &&
        ["buy", "sell"].includes(side) &&
        valid(amount) &&
        amount >= 1 &&
        amount <= 50000 &&
        Number.isInteger(duration) &&
        duration >= 3 &&
        duration <= 14400,
    );
    const instrument = market(x.data),
      id = uuid();
    await change(q, u, u.id, -amount, "Əməliyyat " + id,demo);
    const time = Date.now(),
      price = at(instrument, time / 1000);
    await put(q, "trades", {
      id,
      accountId: u.id,
      wallet,asset: instrument.symbol,
      instrument,
      side,
      direction: side === "buy" ? "Yuxarı" : "Aşağı",
      amount,
      payoutPercent: instrument.payoutPercent,
      durationLabel: duration + "s",
      entryPrice: price,
      currentOrExitPrice: price,
      pnl: 0,
      status: "Açıq",
      openedAt: stamp(time),
      time,
      deadline: time + duration * 1000,
    });
  } else check(false, "İcazə yoxdur", 403);
}
async function manage(q, u, op, args) {
  const [a, b, c] = args;
  const [kind, action] = op.split(".");
  const get = async (k, id) =>
    (await q("select data from qt_events where kind=$1 and id=$2", k, id))[0]
      ?.data;
  const who = async (id) =>
    (await q("select name,status from qt_users where public_id=$1", id))[0];
  let target = String(a?.id || a?.accountId || a || "—"),
    category = "Sistem",
    details = "";
  if (
    ["deposits", "withdrawals"].includes(kind) &&
    ["approve", "reject"].includes(action)
  ) {
    const d = await get(kind, a);
    check(d?.status === pending, "Sorğu artıq işlənib", 409);
    category = d.deposit ? "Depozit" : "Çıxarış";
    if (action === "approve") {
      check(
        (await who(d.accountId))?.status === "Aktiv",
        "Hesab aktiv deyil",
        409,
      );
      await change(
        q,
        u,
        d.accountId,
        d.deposit ? d.amount : -d.amount,
        category + " " + d.id + " " + String(b || ""),d.wallet==="demo",
      );
    }
    d.status = action === "approve" ? "Təsdiqləndi" : "Rədd edildi";
    d.adminNote = String(b || "");
    d.processedAt = stamp();
    details = d.status + " · " + d.amount + " " + d.currency + " · " + d.adminNote;
    await put(q, kind, d);
  } else if (op === "balances.adjust") {
    check(
      valid(a.amount) &&
        ["virtual", "demo"].includes(a.balanceType) &&
        ["add", "subtract"].includes(a.operation) &&
        typeof a.reason === "string" &&
        a.reason.trim().length >= 3,
    );
    await change(
      q,
      u,
      a.accountId,
      a.operation === "add" ? a.amount : -a.amount,
      a.reason,
      a.balanceType === "demo",
    );
    category = "Balans";
    details = a.reason;
  } else if (kind === "accounts") {
    const user = await who(a);
    check(user);
    category = "Hesab";
    if (action === "updateStatus") {
      check(["Aktiv", "Bloklanıb", "Məhdudlaşdırılıb"].includes(b));
      await q("update qt_users set status=$1 where name=$2", b, user.name);
      if (b !== "Aktiv")
        await q(
          "delete from qt_sessions where name=$1 and not admin",
          user.name,
        );
      details = b;
    } else {
      check(action === "terminateSession");
      await q(
        "delete from qt_sessions where name=$1 and sid=$2 and not admin",
        user.name,
        b,
      );
    }
  } else if (kind === "otcAssets") {
    category = "OTC";
    const x = action === "save" ? a : await get(kind, a);
    check(
      x &&
        ["save", "toggleActive"].includes(action) &&
        typeof x.id === "string" &&
        typeof x.symbol === "string" &&
        x.symbol.length <= 48 &&
        x.name?.trim() &&
        Object.hasOwn(types, x.category) &&
        Number.isFinite(x.payoutPercent) &&
        x.payoutPercent >= 0 &&
        x.payoutPercent <= 100 &&
        typeof x.active === "boolean",
    );
    if (action === "toggleActive") x.active = !x.active;
    if (!/ OTC$/i.test(x.symbol)) x.symbol += " OTC";
    check(
      !(
        await q(
          "select id from qt_events where kind='otcAssets' and id<>$1 and lower(data->>'symbol')=lower($2)",
          x.id,
          x.symbol,
        )
      ).length,
      "Simvol artıq mövcuddur",
    );
    if (!x.active)
      check(
        (
          await q(
            "select id from qt_events where kind='otcAssets' and id<>$1 and data->>'active'='true'",
            x.id,
          )
        ).length,
        "Bir aktiv açıq qalmalıdır",
      );
    await put(q, kind, { ...x, updatedAt: stamp() });
    details = x.symbol + " " + x.payoutPercent + "% " + x.active;
  } else if (kind === "notifications") {
    check(["markAllAsRead", "markAsRead"].includes(action));
    await q(
      "update qt_events set data=jsonb_set(data,'{read}','true') where kind='notifications' and ($1::boolean or id=$2)",
      action === "markAllAsRead",
      a || "",
    );
    return;
  } else if (op === "settings.update") {
    const s = await get("settings", "main");
    for (const k of [
      "soundNotificationsEnabled",
      "sessionTimeoutMinutes",
      "maxTestDepositLimit",
      "requireConfirmationModals",
      "autoCloseExpiredSignals",
    ])
      if (k in a) s[k] = a[k];
    check(
      Number.isInteger(s.sessionTimeoutMinutes) &&
        s.sessionTimeoutMinutes >= 15 &&
        s.sessionTimeoutMinutes <= 480 &&
        valid(s.maxTestDepositLimit) &&
        s.maxTestDepositLimit >= 100 &&
        s.maxTestDepositLimit <= 10000,
    );
    s.requireConfirmationModals = true;
    await put(q, kind, s);
    category = "Tənzimləmə";
    target = "QT";
  } else if (kind === "telegram") {
    const tg = await get(kind, "main");
    if (action === "options") await saveOptions(q, a);
    else await bot(tg, action, a, b, c);
    if (
      (action === "health" && !tg.health.ok) ||
      (action === "sendTestSignal" &&
        tg.signalHistory[0]?.deliveryStatus === "Uğursuz")
    )
      await q(
        "insert into qt_bot.bot_logs(event,details) values($1,$2)",
        action,
        "Telegram API bağlantısını və parametrləri yoxlayın",
      );
    await put(q, kind, tg);
    category = "Telegram";
    target = "QT";
    details = tg.signalHistory[0]?.deliveryStatus || action;
  } else if (op === "cashback.approve") {
    const x = await get("cashback", a);
    check(
      x?.status === pending && valid(x.calculatedAmount),
      "Keşbek əlçatan deyil",
      409,
    );
    await change(q, u, x.accountId, x.calculatedAmount, "Test keşbek " + x.id);
    await put(q, "cashback", { ...x, status: "Təsdiqləndi" });
  } else if (kind === "promocodes") {
    if (action === "create") {
      check(a.code?.trim() && valid(a.bonusPercent) && a.bonusPercent <= 100);
      await put(q, kind, { ...a, id: uuid(), usedCount: 0 });
    } else {
      const x = await get(kind, a);
      check(x && action === "toggle");
      await put(q, kind, { ...x, active: !x.active });
    }
  } else check(false, "Əməliyyat əlçatan deyil", 403);
  await audit(q, u, category, target, op, details);
  await notify(
    q,
    category === "Telegram" ? "Telegram" : "Sistem",
    op,
    details || target,
    target,
  );
}
export async function operate(r) {
  return transaction(async (q) => {
    const wallet=r.wallet==="demo"?"demo":"virtual";const u = await session(q, r, r.admin);
    check(u, "Giriş tələb olunur", 401);
    for (const x of await q(
      "insert into qt_wallets(id) select public_id from qt_users where not exists(select 1 from qt_wallets where id=public_id) on conflict do nothing returning id",
    ))
      await notify(q, "Sistem", "Yeni hesab", String(x.id), String(x.id));
    await settle(q);
    if (r.method === "POST") {
      const { op, args, key } = r.body;
      check(
        typeof op === "string" &&
          Array.isArray(args) &&
          typeof key === "string" &&
          /^[a-f0-9-]{36}$/.test(key),
      );
      const actor = (r.admin ? "admin:" : "user:") + (u.id || u.name),
        payload = hash(JSON.stringify([op,args,wallet]));
      const added = await q(
        "insert into qt_once values($1,$2,$3) on conflict do nothing returning key",
        actor,
        key,
        payload,
      );
      if (added.length) {
        if (r.admin) await manage(q, u, op, args);
        else await terminal(q,u,op,args[0],wallet);
      } else
        check(
          (
            await q(
              "select payload from qt_once where actor=$1 and key=$2",
              actor,
              key,
            )
          )[0].payload === payload,
          "Təkrar sorğu",
          409,
        );
    }
    return view(q,u,wallet);
  });
}
