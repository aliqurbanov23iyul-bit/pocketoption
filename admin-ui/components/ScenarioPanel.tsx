import { useState } from "react";
export type Options = {
  welcome: string;
  info: string;
  ready: string;
  durations: number[];
  directions: string[];
};
export type Report = {
  settings: Options;
  people: number;
  total: number;
  passed: number;
  missed: number;
  errors: number;
  users: { chat: string; username: string; seen: string; results: boolean }[];
  history: {
    id: number;
    chat: string;
    symbol: string;
    starts: number;
    duration: number;
    direction: string;
    outcome: string;
  }[];
  logs: { id: number; created: string; event: string; details: string }[];
};
export const durationLabel = (n: number) =>
  n < 60 ? n + " saniyə" : n / 60 + " dəqiqə";
const time = (x: number | string) =>
  new Date(x).toLocaleString("az-AZ", { timeZone: "Asia/Baku" });
export function ScenarioPanel({
  data,
  save,
}: {
  data: Report;
  save: (s: Options) => Promise<void>;
}) {
  const [draft, edit] = useState(data.settings),
    [tab, choose] = useState(0),
    [query, search] = useState(""),
    [pending, set] = useState(false);
  function chip(key: "durations" | "directions", x: string | number) {
    const options: (number | string)[] = draft[key],
      on = options.includes(x);
    return (
      <button
        key={x}
        aria-pressed={on}
        className={
          "rounded-lg py-2 px-3 " +
          (on ? "bg-blue-600 text-white" : "bg-slate-800 text-slate-400")
        }
        onClick={() =>
          edit({
            ...draft,
            [key]: on ? options.filter((a) => a !== x) : [...options, x],
          })
        }
      >
        {typeof x === "number" ? durationLabel(x) : x}
      </button>
    );
  }
  const lines =
    tab === 0
      ? data.history.map((x) =>
          [
            "#" + x.id,
            x.chat,
            x.symbol,
            x.direction,
            durationLabel(x.duration),
            time(Number(x.starts)),
            (
              {
                ok: "✅ Təsdiqləndi",
                miss: "❌ Uyğun gəlmədi",
                error: "⚠️ Xəta",
              } as Record<string, string>
            )[x.outcome] || "Gözləyir",
          ].join(" · "),
        )
      : tab === 1
        ? data.users.map((x) =>
            [
              x.username,
              x.chat,
              time(x.seen),
              x.results ? "Nəticələr aktiv" : "Nəticələr bağlı",
            ].join(" · "),
          )
        : data.logs.map((x) =>
            [time(x.created), x.event, x.details].join(" · "),
          );
  return (
    <section className="rounded-xl border border-slate-800 bg-[#0B1221] p-5 space-y-4 text-sm">
      <h2 className="text-base font-semibold">Sintetik test ssenariləri</h2>
      <div className="grid gap-3 sm:grid-cols-3 lg:grid-cols-6">
        {[
          "İstifadəçi",
          "Siqnal",
          "Uğurlu",
          "Uyğunsuz",
          "Texniki xəta",
          "Gözləyir",
        ].map((x, i) => (
          <div className="rounded-lg bg-slate-900 p-3 text-slate-400" key={x}>
            {x}
            <strong className="block text-white text-xl">
              {
                [
                  data.people,
                  data.total,
                  data.passed,
                  data.missed,
                  data.errors,
                  data.total - data.passed - data.missed - data.errors,
                ][i]
              }
            </strong>
          </div>
        ))}
      </div>
      <div className="flex flex-wrap gap-2">
        {["Siqnallar", "İstifadəçilər", "Xəta qeydləri"].map((x, i) => (
          <button
            key={x}
            className={i === tab ? "text-blue-400" : "text-slate-400"}
            onClick={() => {
              choose(i);
              search("");
            }}
          >
            {x}
          </button>
        ))}
      </div>
      <input
        value={query}
        onChange={(e) => search(e.target.value)}
        placeholder="Son qeydlərdə axtar"
        className="bg-slate-950 rounded-lg px-3 py-2 w-full"
      />
      <div className="max-h-56 overflow-auto text-xs text-slate-300">
        {!lines.length && "Hələ qeyd yoxdur."}
        {lines
          .filter((x) => x.toLowerCase().includes(query.toLowerCase()))
          .map((x, i) => (
            <div className="py-2 border-b border-slate-800" key={i}>
              {x}
            </div>
          ))}
      </div>
      <details>
        <summary className="cursor-pointer font-semibold">
          Müddətlər, istiqamətlər və bot mətnləri
        </summary>
        <p className="text-xs my-3 text-slate-400">
          Bu seçimlər yalnız təlim ssenarilərinə aiddir. Qiymət axını dəyişmir.
        </p>
        <div className="flex flex-wrap gap-2">
          {[5, 15, 30, 60, 120, 180, 300, 600].map((x) => chip("durations", x))}
        </div>
        <div className="flex gap-2 my-3">
          {["AL", "SAT"].map((x) => chip("directions", x))}
        </div>
        {(["welcome", "info", "ready"] as const).map((key, i) => (
          <label key={key}>
            {["Salamlama", "Məlumat", "Hazır mesajı"][i]}
            <textarea
              className="bg-slate-950 w-full rounded-lg p-3 my-2"
              maxLength={900}
              rows={i === 0 ? 5 : 2}
              value={draft[key]}
              onChange={(e) => edit({ ...draft, [key]: e.target.value })}
            />
          </label>
        ))}
        <button
          disabled={
            pending || !draft.durations.length || !draft.directions.length
          }
          className="rounded-lg bg-blue-600 px-4 py-2 disabled:opacity-40"
          onClick={async () => {
            set(true);
            try {
              await save(draft);
            } catch {
            } finally {
              set(false);
            }
          }}
        >
          Ssenariləri yadda saxla
        </button>
      </details>
    </section>
  );
}
