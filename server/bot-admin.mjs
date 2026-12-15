import { check } from "./db.mjs";
import { times } from "./scenario.mjs";
export async function saveOptions(q, s) {
  const durations = times.filter((x) => s.durations?.includes(x)),
    directions = ["AL", "SAT"].filter((x) => s.directions?.includes(x));
  check(
    durations.length &&
      directions.length &&
      ["welcome", "info", "ready"].every(
        (k) => typeof s[k] === "string" && s[k].trim() && s[k].length <= 900,
      ),
    "Müddət, istiqamət və mətnləri yoxlayın.",
  );
  await q(
    "update qt_bot.telegram_settings set settings=$1 where id=1",
    JSON.stringify({
      durations,
      directions,
      welcome: s.welcome,
      info: s.info,
      ready: s.ready,
    }),
  );
}
export async function report(q) {
  return (
    await q(`select settings,
 (select count(*)::int from qt_bot.telegram_users) as people,
 (select count(*)::int from qt_bot.signals) as total,
 (select count(*)::int from qt_bot.signal_results where outcome='ok') as passed,
 (select count(*)::int from qt_bot.signal_results where outcome='miss') as missed,
 (select count(*)::int from qt_bot.signal_results where outcome='error') as errors,
 (select coalesce(json_agg(u),'[]') from (select chat::text,username,seen,results from qt_bot.telegram_users order by seen desc limit 500) u) as users,
 (select coalesce(json_agg(x),'[]') from (select s.id,s.chat::text,t.instrument->>'symbol' as symbol,t.starts,t.duration,t.direction,r.outcome from qt_bot.signals s join qt_bot.test_scenarios t on t.id=s.scenario left join qt_bot.signal_results r on r.signal=s.id order by s.id desc limit 500) x) as history,
 (select coalesce(json_agg(l),'[]') from (select * from qt_bot.bot_logs order by id desc limit 100) l) as logs
 from qt_bot.telegram_settings where id=1`)
  )[0];
}
