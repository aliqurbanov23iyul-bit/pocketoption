import { botAssets } from "./pairs.mjs";
import { at } from "../src/data/sampleMarketData.ts";
import { market } from "./instruments.mjs";
export const times = [5, 15, 30, 60, 120, 180, 300, 600];
export const duration = (n) => (n < 60 ? n + " saniyə" : n / 60 + " dəqiqə");
export const clock = (ms, date = false) =>
  new Intl.DateTimeFormat("az-AZ", {
    timeZone: "Asia/Baku",
    hourCycle: "h23",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    ...(date ? { day: "2-digit", month: "2-digit", year: "numeric" } : {}),
  }).format(Number(ms));
export const direction = (a, b) => (a === b ? "" : a < b ? "AL" : "SAT");
export const outcomeLabel = {
  ok: "✅ Təsdiqləndi",
  miss: "❌ Təsdiqlənmədi",
  error: "⚠️ Texniki xəta",
  pending: "⏳ Gözləyir",
};
export function plan(instrument, seconds, allowed, now) {
  if (!times.includes(seconds)) throw Error("duration");
  // Fixed UTC grid, only the existing synthetic path is sampled. No trade or wallet inputs.
  const first = Math.ceil((now + 3000) / 1000) * 1000;
  for (
    let starts = first;
    starts < first + 86400000;
    starts += starts - first < 120000 ? 1000 : 30000
  ) {
    const ends = starts + seconds * 1000;
    const opening = at(instrument, starts / 1000, 0.25),
      expected = at(instrument, ends / 1000, 0.25);
    const side = direction(opening, expected);
    if (
      Number.isFinite(opening) &&
      Number.isFinite(expected) &&
      side &&
      allowed.includes(side)
    )
      return {
        instrument,
        duration: seconds,
        starts,
        ends,
        opening,
        expected,
        direction: side,
        version: 1,
      };
  }
  return null;
}
export function evaluate(s, now) {
  if (now < Number(s.ends)) throw Error("early");
  try {
    const actual = at(s.instrument, Number(s.ends) / 1000, 0.25);
    const open = at(s.instrument, Number(s.starts) / 1000, 0.25);
    if (
      s.version !== 1 ||
      !Number.isFinite(actual) ||
      !Number.isFinite(open) ||
      open !== s.opening
    )
      throw Error("engine");
    return {
      actual,
      outcome:
        direction(open, actual) === s.direction && s.expected === actual
          ? "ok"
          : "miss",
    };
  } catch {
    return { actual: null, outcome: "error" };
  }
}
export const details =
  "select t.*,s.id as number,s.chat,r.outcome,r.actual from qt_bot.signals s join qt_bot.test_scenarios t on t.id=s.scenario left join qt_bot.signal_results r on r.signal=s.id ";
export async function createSignal(q, job, now) {
  const { asset, seconds, source } = job.payload;
  const [existing] = await q(details + "where s.source=$1", source);
  if (existing) return existing;
  const [row] = await q("select data from qt_bot.assets where id=$1", asset);
  const [{ settings }] = await q(
    "select settings from qt_bot.telegram_settings where id=1",
  );
  if (
    !row ||
    !botAssets([row.data]).length ||
    !settings.durations.includes(seconds)
  )
    return null;
  const p = plan(market(row.data), seconds, settings.directions, now);
  if (!p) return null;
  const [t] = await q(
    "insert into qt_bot.test_scenarios(asset,instrument,duration,direction,starts,ends,opening,expected) values($1,$2,$3,$4,$5,$6,$7,$8) on conflict(asset,duration,starts,version) do update set asset=excluded.asset returning id",
    asset,
    JSON.stringify(p.instrument),
    seconds,
    p.direction,
    p.starts,
    p.ends,
    p.opening,
    p.expected,
  );
  await q(
    "insert into qt_bot.signals(chat,scenario,source) values($1,$2,$3)",
    job.chat,
    t.id,
    source,
  );
  return (await q(details + "where s.source=$1", source))[0];
}
