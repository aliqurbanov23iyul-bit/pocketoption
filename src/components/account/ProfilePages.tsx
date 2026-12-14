import { useState, useRef, useLayoutEffect, useEffect } from "react";
import {
  ChartColumnBig,
  CircleUserRound,
  ShieldCheck,
  UsersRound,
  ChevronRight,
  ChevronLeft,
  X,
  Check,
  Mountain,
  Compass,
  Orbit,
  Award,
  Settings,
  Lock,
} from "lucide-react";
import {
  loyalty,
  localTime,
  names,
  net,
  totals,
  type ProfileData,
} from "./profileState";
import type { SimulatedTrade as Trade } from "../../types/trading";
import "./profile.css";
const titles = [
  "Ticarət profili",
  "Profil",
  "Loyallıq Proqramı",
  "Təhlükəsizlik",
  "Ticarət tarixçəsi",
  "Pocket Friends",
];
function BadgeIcon({ history = false }: { history?: boolean }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {history ? (
        <>
          <path d="M13 22H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v8M7 16v-5m5 2V6m5 4V8" />
          <circle cx="17.7" cy="17.7" r="3.3" />
          <path d="m20 20 3 3" />
        </>
      ) : (
        <>
          <rect x="2" y="2" width="20" height="20" rx="3" />
          <path d="M12 17.5 6.8 12C3.5 8 8.6 4.5 12 8c3.4-3.5 8.5 0 5.2 4Z" />
        </>
      )}
    </svg>
  );
}
function FriendsIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      aria-hidden="true"
      fill="none"
      stroke="currentColor"
      strokeLinejoin="round"
    >
      <path d="M3 22V11a9 9 0 0 1 18 0M7 20a9 9 0 0 0 7-3M3 22l4-2v-9a5 5 0 0 1 9-3" />
      <path d="M8 14h5M17 17a5 5 0 1 1 5-5v5Z" />
    </svg>
  );
}
const icons = [
  ChartColumnBig,
  CircleUserRound,
  BadgeIcon,
  ShieldCheck,
  () => <BadgeIcon history />,
  FriendsIcon,
];
export const avatars = [CircleUserRound, Mountain, Compass, Orbit];
const results = { win: "Uğurlu", loss: "Zərər", neutral: "Bərabər" };
const friends = ["Atlas", "Luna", "Zirvə", "Dəniz", "Qartal", "Ayla"];
type Props = {
  d: ProfileData;
  rows: Trade[];
  currency: string;
  compact: boolean;
  page: number;
  go: (i: number) => void;
  close: () => void;
  settings: () => void;
  covered: boolean;
};
export function ProfilePages({
  d,
  rows,
  currency,
  compact,
  page,
  go,
  close,
  settings,
  covered,
}: Props) {
  const ref = useRef<HTMLDivElement>(null);
  const [nick, setNick] = useState(d.nick),
    [avatar, setAvatar] = useState(d.avatar),
    [period, setPeriod] = useState(0),
    [search, find] = useState(""),
    [date, setDate] = useState(""),
    [asset, setAsset] = useState(""),
    [result, setResult] = useState(""),
    [sort, order] = useState("Yeni əvvəl");
  const Avatar = avatars[d.avatar],
    club = loyalty(rows);
  const money = (n: number) =>
    d.masked
      ? "••••••"
      : n.toLocaleString("az-AZ", { maximumFractionDigits: 2 }) +
        " " +
        currency;
  const day = localTime(d.offset).slice(0, 10);
  const filtered = rows.filter(
    (t) =>
      !period ||
      Date.parse(localTime(d.offset, t).slice(0, 10)) >
        Date.parse(day) - period * 86400000,
  );
  const s = totals(filtered);
  const list = rows
    .filter(
      (t) =>
        (!date || localTime(d.offset, t).startsWith(date)) &&
        (!asset || asset === t.assetSymbol) &&
        (!result || t.outcome === result),
    )
    .sort((a, b) =>
      sort === "Xalis nəticə"
        ? net(b) - net(a)
        : (sort === "Yeni əvvəl" ? 1 : -1) * (b.deadlineAt - a.deadlineAt),
    );
  const matches = friends.filter((n) =>
    n.toLocaleLowerCase("az").includes(search.trim().toLocaleLowerCase("az")),
  );
  useEffect(() => {
    setNick(d.nick);
    setAvatar(d.avatar);
  }, [d.nick, d.avatar, page]);
  const back = () => (page < 0 ? close() : go(-1));
  useLayoutEffect(() => {
    if (covered) return;
    const el = ref.current!;
    el.scrollTop = 0;
    const active = el.querySelector<HTMLElement>(
      "[aria-current=page],.fm-menu button",
    );
    active?.focus({ preventScroll: true });
    if (active && page >= 0) {
      const nav = active.parentElement!;
      nav.scrollLeft = Math.max(
        0,
        active.offsetLeft -
          (nav.clientWidth - active.offsetWidth) / 2,
      );
    }
  }, [page, covered]);
  useEffect(() => {
    if (covered) return;
    const key = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        back();
      }
    };
    document.addEventListener("keydown", key, true);
    return () => document.removeEventListener("keydown", key, true);
  });
  const identity = (
    <div className="pr-person">
      <Avatar />
      <div>
        <strong>{d.nick}</strong>
        <small>
          {document.documentElement.dataset.uid} · {club.level} · {club.xp} XP
        </small>
      </div>
    </div>
  );
  const empty = <p>Bu seçimə uyğun bağlanmış ticarət yoxdur.</p>;
  return (
    <div
      inert={covered}
      className={
        "fm on pr " + (compact ? "compact " : "") + (d.light ? "pr-light" : "")
      }
    >
      <button className="fm-shade" aria-label="Profili bağla" onClick={close} />
      <div ref={ref} className={page < 0 ? "fm-menu" : "pr-page"}>
        {page < 0 ? (
          <>
            {titles.map((t, i) => {
              const Icon = icons[i];
              return (
                <button key={t} onClick={() => go(i)}>
                  <Icon />
                  {t}
                  <ChevronRight className="tip" />
                </button>
              );
            })}
            
            <button onClick={close}>
              <X />
              Bağla
            </button>
          </>
        ) : (
          <>
            <div className="fm-top">
              <nav className="fm-tabs" aria-label="Profil bölmələri">
                {titles.map((t, i) => (
                  <button
                    key={t}
                    aria-label={t}
                    aria-pressed={page === i}
                    aria-current={page === i ? "page" : undefined}
                    onClick={() => go(i)}
                  >
                    {t}
                  </button>
                ))}
              </nav>
              
              <button aria-label="Geri" onClick={back}>
                <ChevronLeft />
              </button>
              <button aria-label="Bağla" onClick={close}>
                <X />
              </button>
            </div>
            <div className="pr-flow" key={page}>
              {page === 0 && (
                <section>
                  {identity}
                  <div className="pr-line">
                    <h2>Ticarət profili</h2>
                    <select
                      aria-label="Dövr"
                      value={period}
                      onChange={(e) => setPeriod(+e.target.value)}
                    >
                      {[0, 1, 7, 30].map((v, i) => (
                        <option key={v} value={v}>
                          {
                            ["Bütün dövr", "Bu gün", "Son 7 gün", "Son 30 gün"][
                              i
                            ]
                          }
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="pr-grid">
                    {Object.entries({
                      "Bağlanmış ticarətlər": s.count,
                      "Uğur faizi": s.rate + "%",
                      Bərabər: s.draw,
                      Uğurlu: s.wins,
                      Dövriyyə: money(s.volume),
                      "Xalis nəticə": money(s.profit),
                    }).map(([k, v]) => (
                      <div key={k}>
                        {k}
                        <strong>{v}</strong>
                      </div>
                    ))}
                  </div>
                  <h3>Aktivlər üzrə bölgü</h3>
                  {!s.count && empty}
                  {[...new Set(filtered.map((t) => t.assetSymbol))].map((a) => {
                    const v = totals(
                      filtered.filter((t) => t.assetSymbol === a),
                    );
                    return (
                      <div key={a}>
                        {a} · {v.count} ticarət · {money(v.profit)}
                        <progress value={v.count} max={s.count} />
                      </div>
                    );
                  })}
                  <button onClick={() => go(4)}>
                    Ticarət tarixçəsi <ChevronRight />
                  </button>
                </section>
              )}
              {page === 1 && (
                <>
                  <section>
                    <h2>Şəxsi məlumatlar</h2>
                    {identity}
                    <div className="pr-line">
                      {avatars.map((I, i) => (
                        <button
                          aria-label={"Avatar " + (i + 1)}
                          key={i}
                          aria-pressed={avatar === i}
                          onClick={() => setAvatar(i)}
                        >
                          <I />
                        </button>
                      ))}
                      <select
                        aria-label="Ləqəb"
                        value={nick}
                        onChange={(e) => setNick(e.target.value)}
                      >
                        {names.map((n) => (
                          <option key={n}>{n}</option>
                        ))}
                      </select>
                    </div>
                    <div className="pr-line">
                      <button
                        className="pr-primary"
                        onClick={() => d.patch({ nick, avatar })}
                      >
                        <Check />
                        Saxla
                      </button>
                      <button
                        onClick={() => {
                          setNick(d.nick);
                          setAvatar(d.avatar);
                        }}
                      >
                        Ləğv et
                      </button>
                    </div>
                  </section>
                  <section>
                    <h2>
                      <ShieldCheck />
                      İdentifikasiya statusu
                    </h2>
                    <strong>{document.documentElement.dataset.uid} · Təsdiq tələb edilmir</strong>
                    <p>Yerli simulyasiyada sənəd və şəxsi məlumat toplanmır.</p>
                    <button onClick={() => go(3)}>
                      Təhlükəsizlik <ChevronRight />
                    </button>
                  </section>
                  <section>
                    <h2>
                      <UsersRound />
                      Sosial ticarət
                    </h2>
                    <p>
                      {d.prefs[
                        "Profilimin kopyalanmasını və statistikasını gizlətmək"
                      ]
                        ? "Statistika gizlidir"
                        : "Statistika görünür"}{" "}
                      ·{" "}
                      {d.prefs["Onlayn statusun əks olunmasını məhdudlaşdırın"]
                        ? "Status gizlidir"
                        : "Onlayn"}
                    </p>
                    <p>
                      Yalnız uydurma profillərə baxa bilərsiniz. Ticarətlər
                      paylaşılmır.
                    </p>
                    <button onClick={() => go(5)}>
                      Pocket Friends <ChevronRight />
                    </button>
                  </section>
                  <section>
                    <h2>
                      <Settings />
                      Parametrlər
                    </h2>
                    <p>
                      {d.lang} · UTC {d.offset >= 0 ? "+" : ""}
                      {d.offset} · {d.light ? "Açıq" : "Qaranlıq"}
                    </p>
                    <button onClick={settings}>
                      Parametrləri aç <ChevronRight />
                    </button>
                  </section>
                </>
              )}
              {page === 2 && (
                <section>
                  <h2>
                    <Award />
                    Loyallıq Proqramı
                  </h2>
                  {identity}
                  <p>Demo hədləri · Hər bağlanış üçün 10 XP</p>
                  <strong>
                    {club.next} · {club.xp} / {club.max} XP
                  </strong>
                  <progress
                    value={Math.min(club.xp, club.max)}
                    max={club.max}
                  />
                  <h3>Nailiyyətlər</h3>
                  {["İlk bağlanış", "İlk uğur", "10 ticarət"].map((a, i) => (
                    <div key={a}>
                      <div className="pr-line">
                        {club.awards[i] ? <Check /> : <Lock />}
                        {a}
                      </div>
                      <progress
                        max={i === 2 ? 10 : 1}
                        value={
                          i === 2 ? Math.min(10, rows.length) : +club.awards[i]
                        }
                      />
                    </div>
                  ))}
                </section>
              )}
              {page === 3 && (
                <section>
                  <h2>
                    <ShieldCheck />
                    Təhlükəsizlik
                  </h2>
                  <p>Nümunə statusları · Yalnız oxumaq üçün</p>
                  {[
                    ["Hesab · " + document.documentElement.dataset.uid, "Real hesaba giriş yoxdur."],
                    [
                      "İki mərhələli doğrulama · Deaktiv",
                      "Təlim rejimində təhlükəsizlik kodu tələb edilmir.",
                    ],
                    [
                      "Məlumatların saxlanması · Yerli",
                      "Demo seçimləri brauzerdə saxlanılır.",
                    ],
                    ["İdentifikasiya · Tələb edilmir", "Sənəd qəbul edilmir."],
                  ].map(([a, b]) => (
                    <details key={a}>
                      <summary>{a}</summary>
                      {b}
                    </details>
                  ))}
                </section>
              )}
              {page === 4 && (
                <section>
                  <h2>Ticarət tarixçəsi</h2>
                  <div className="pr-line">
                    <input
                      aria-label="Tarix"
                      type="date"
                      value={date}
                      onChange={(e) => setDate(e.target.value)}
                    />
                    <select
                      aria-label="Aktiv"
                      value={asset}
                      onChange={(e) => setAsset(e.target.value)}
                    >
                      <option value="">Bütün aktivlər</option>
                      {[...new Set(rows.map((t) => t.assetSymbol))].map((a) => (
                        <option key={a}>{a}</option>
                      ))}
                    </select>
                    <select
                      aria-label="Nəticə"
                      value={result}
                      onChange={(e) => setResult(e.target.value)}
                    >
                      <option value="">Bütün nəticələr</option>
                      {Object.entries(results).map(([k, v]) => (
                        <option key={k} value={k}>
                          {v}
                        </option>
                      ))}
                    </select>
                    <select
                      aria-label="Sıralama"
                      value={sort}
                      onChange={(e) => order(e.target.value)}
                    >
                      {["Yeni əvvəl", "Köhnə əvvəl", "Xalis nəticə"].map(
                        (v) => (
                          <option key={v}>{v}</option>
                        ),
                      )}
                    </select>
                    <button
                      onClick={() => {
                        setDate("");
                        setAsset("");
                        setResult("");
                        order("Yeni əvvəl");
                      }}
                    >
                      Sıfırla
                    </button>
                  </div>
                  {!list.length && empty}
                  {list.map((t) => (
                    <details key={t.id}>
                      <summary>
                        {localTime(d.offset, t)} · {t.assetSymbol} ·{" "}
                        {results[t.outcome!]} · {money(net(t))}
                      </summary>
                      Məbləğ {money(t.amount)} · {t.durationSec} san. ·{" "}
                      {t.entryPrice} → {t.closePrice} · Ödəniş{" "}
                      {money(t.payoutAmount ?? 0)}
                    </details>
                  ))}
                </section>
              )}
              {page === 5 && (
                <section>
                  <h2>Pocket Friends</h2>
                  <p>Uydurma profillər</p>
                  <input
                    type="search"
                    aria-label="Dost axtar"
                    placeholder="Ləqəb üzrə axtar"
                    value={search}
                    onChange={(e) => find(e.target.value)}
                  />
                  {!matches.length && <p>Profil tapılmadı.</p>}
                  {matches.map((n) => {
                    const i = friends.indexOf(n),
                      I = avatars[i % 4];
                    return (
                      <details key={n}>
                        <summary>
                          <I />
                          {n}
                        </summary>
                        SIM-0{i + 2} · {i % 2 ? "Başlanğıc" : "Təcrübəli"} ·{" "}
                        {i % 2 ? 60 : 140} XP
                      </details>
                    );
                  })}
                </section>
              )}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
