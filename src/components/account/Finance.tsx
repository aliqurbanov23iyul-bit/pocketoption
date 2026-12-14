import { useState, useRef, useEffect, useCallback } from "react";
import {
  ArrowLeft, Flame, Tag,
  ArrowDownToLine,
  ArrowUpFromLine,
  Vault,
  History,
  Repeat,
  TicketPercent,
  X,
  CreditCard,
  Wallet,
  ChevronDown,
  Search,
  LayoutGrid,
  List,
  Coins,
  Star,
  Check,
  CircleHelp,
  Gift,
  LockKeyhole,
  ShieldCheck,
  Info,
  LoaderCircle,
  Shield,
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  Clock,
  Timer,
  Landmark,
  Receipt,
  BookOpen,
  CopyCheck,
  Percent,
} from "lucide-react";
import { methods, type Method } from "./catalog";
import "./account.css";
const tabs = [
  "Depozit",
  "Mənim Kassam",
  "Çıxarış",
  "Tarixçə",
  "Keşbek",
  "Promokodlar",
];
const menuPaths=[
"M5 19H4a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v11a2 2 0 0 1-2 2h-1M2 9h20M12 21V13m-4 4 4-4 4 4",
"M2 4h20v15H2zM5 19v2m14-2v2M17 8v7M14 11.5a4 4 0 1 1-8 0 4 4 0 1 1 8 0",
"M6 19H4a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v11a2 2 0 0 1-2 2h-2M2 10h20M12 13v9m-4-4 4 4 4-4",
"M10 18H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v6M2 9h20M20 16a4 4 0 1 1-8 0 4 4 0 1 1 8 0m-1 3 3 3",
"M7 19H4a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h9m-2-2 2 2-2 2M17 4h3a2 2 0 0 1 2 2v11a2 2 0 0 1-2 2h-9m2-2-2 2 2 2M2 10h20",
"M3 3h9l10 10-9 9L2 11V4zM8 7a1 1 0 1 1-2 0 1 1 0 1 1 2 0"
]
const formatManat = (n: number) =>
  n.toLocaleString("az-AZ", { maximumFractionDigits: 2 }) + " ₼";
type Entry = { method: Method; amount: number; time: number; id: string };
type Props = {
  active: boolean;
  covered: boolean;
  page: number;
  go: (n: number) => void;
  compact: boolean;
  close: () => void;
  masked: boolean;
};
function Logo({ m, group = false }: { m: Method; group?: boolean }) {
  return (
    <span className="fm-logo">
      {m.id===44 ? <span className="fm-cards-art"/> : m.icon==="usdt" ? <span className="fm-tether-art"/> : m.icon ? (
        <img src={"/account/" + m.icon + ".svg"} alt="" />
      ) : m.symbol ? (
        <b>{m.symbol}</b>
      ) : m.id >= 44 && m.id <= 51 ? (
        <CreditCard />
      ) : (
        <Wallet />
      )}
      {!group &&
        m.badge &&
        (m.network ? (
          <img
            className="fm-chain"
            alt=""
            src={"/account/" + m.network + ".svg"}
          />
        ) : (
          <i>{m.badge}</i>
        ))}
    </span>
  );
}
function Catalog({ pick }: { pick: (m: Method) => void }) {
  const [query, search] = useState(""),
    [list, setList] = useState(false),
    [expanded, toggle] = useState<number[]>([]);
  const match = (m: Method) =>
    [m.name, m.symbol, m.badge]
      .join(" ")
      .toLowerCase()
      .includes(query.toLowerCase().trim());
  function tile(m: Method) {
    return (
      <button
        className="fm-tile"
        key={m.id}
        data-method={m.id}
        onClick={() => pick(m)}
      >
        <span>
          <Logo m={m} />
          {m.name}
        </span>
        <small>
          <span>Min. {formatManat(m.min)}</span>
          <span>
            {m.eta === 0
              ? "Dərhal"
              : m.eta === 120
                ? "~2 saat"
                : m.eta === 3
                  ? "3–5 dəq."
                  : "~" + m.eta + " dəq."}
          </span>
        </small>
      </button>
    );
  }
  function group(id: number, end: number, label: string) {
    const show = expanded.includes(id);
    return (
      <div key={id} className="fm-network">
        <button
          aria-expanded={show}
          onClick={() =>
            toggle(show ? expanded.filter((x) => x !== id) : [...expanded, id])
          }
        >
          <Logo group m={methods[id]} />
          {label}
          <small>Şəbəkə seçin</small>
          <small>Mövcuddur: {end - id}</small>
          <ChevronDown />
        </button>
        <div className="fm-slide" inert={!show} data-expanded={show}>
          <div>
            <div className="fm-grid">{methods.slice(id, end).map(tile)}</div>
          </div>
        </div>
      </div>
    );
  }
  const groups = [
    [
      "Populyar",
      Star,
      query ? [] : [17, 44, 0, 1, 52, 45].map((i) => methods[i]),
    ],
    ["Kriptovalyuta", Coins, methods.slice(query ? 0 : 17, 44)],
    ["Kartlar", CreditCard, methods.slice(44, 52)],
    ["E-ödənişlər", Wallet, methods.slice(52)],
  ] as const;
  return (
    <div className="fm-columns">
      <div className={"fm-catalog" + (list ? " is-list" : "")}>
        <div className="moon"><strong><Tag/> MOONLIGHT</strong><p>₼51-dən başlayan demo məbləği üçün 100% virtual bonus və Ulduz nümunəsi</p><small><Info/>Simulyasiyada hər 1 USD üçün 5 Ulduz göstərilir (minimum 150 Ulduz). Real bonus verilmir.</small></div>
        <label>
          Sizin ölkəniz/Region
          <select disabled>
            <option>Azərbaycan</option>
          </select>
        </label>
        <div className="fm-tools">
          <label>
            <input
              aria-label="Axtarış"
              placeholder="Axtarış"
              type="search"
              value={query}
              onChange={(e) => search(e.target.value)}
            />
            <Search />
          </label>
          <button
            title="Kartlar şəklində"
            aria-pressed={!list}
            onClick={() => setList(false)}
          >
            <LayoutGrid />
          </button>
          <button
            title="Siyahı şəklində"
            aria-pressed={list}
            onClick={() => setList(true)}
          >
            <List />
          </button>
        </div>
        {!methods.some(match) && (
          <div className="fm-empty">Uyğun üsul tapılmadı.</div>
        )}
        {groups.map(([title, I, items], i) => {
          const found = items.filter(match);
          if (!found.length) return null;
          return (
            <div key={title}>
              <h3>
                {i===0?<Flame/>:<I/>}
                {title}
              </h3>
              {!query && i === 1 && (
                <>
                  {group(0, 9, "Tether (USDT)")}
                  {group(9, 17, "USD Coin (USDC)")}
                </>
              )}
              <div className="fm-grid">{found.map(tile)}</div>
            </div>
          );
        })}
      </div>
      <div className="fm-info">
        {[Coins, Gift, ArrowUpFromLine, Wallet, ShieldCheck].map((I, i) => (
          <div key={i}>
            <span className="benefit" style={{backgroundPosition:`-956px -${278+i*27.4}px`}}/>
            {
              [
                "Minimum depozit məbləği · 17 ₼",
                "Depozit üçün hədiyyələr",
                "Tez və asan çıxarış",
                "Minimum çıxarış məbləği · 17 ₼",
                "Komissiyasız",
              ][i]
            }
          </div>
        ))}
        <Help />
      </div>
    </div>
  );
}
function Help() {
  return (
    <div className="fm-help">
      Suallarınız var və ya hesabın artırılması ilə bağlı köməyə ehtiyacınız
      var?
      <details>
        <summary>İstifadəçi təlimatına baxın</summary>Üsul seçin, demo
        vahidlərinin sayını göstərin və nəticəni tarixçədə yoxlayın.
      </details>
      <details>
        <summary>Dəstək xidməti</summary>Bu yerli təlimdə ödəniş və şəxsi
        məlumat tələb edilmir. Yeniləmə zamanı sınaq tarixçəsi silinir.
      </details>
    </div>
  );
}
function Transfer({
  out,
  available,
  record,
  go,
  masked,
}: {
  out: boolean;
  available: number;
  record: (m: Method, v: number) => Promise<void>;
  go: Props["go"];
  masked: boolean;
}) {
  const [method, pick] = useState<Method | null>(out ? methods[44] : null),
    [value, set] = useState(out ? "" : "170"),
    [phase, step] = useState(0),
    [promo, code] = useState(""),
    [hint, say] = useState(""),
    [extra, add] = useState(false),
    [locked, lock] = useState(false);
  const min = out ? 17 : (method?.min ?? 17);
  const valid =
    /^[1-9]\d{0,4}$/.test(value) &&
    +value >= min &&
    +value <= (out ? available : 10000);
  useEffect(() => {
    if (phase !== 1 || !method) return;
    const id = setTimeout(() => {
      record(method, (out ? -1 : 1) * +value).then(() => step(2)).catch(() => {
        step(0);
        lock(false);
        say("Əməliyyat saxlanmadı. Məbləği və bağlantını yoxlayın.");
      });
    }, 950);
    return () => clearTimeout(id);
  }, [phase, method, record, out, value]);
  const amount = (
    <label>
      Məbləğ{" "}
      <div className="fm-input">
        <input
          aria-label="Məbləğ"
          type="number"
          placeholder="0"
          min={min}
          max={out ? available : 10000}
          step="1"
          value={value}
          onChange={(e) => set(e.target.value)}
        />
        <span>₼</span>
      </div>
      {value && !valid && (
        <small role="alert">
          Minimum {formatManat(min)}. Tam ədəd və kifayət qədər demo vəsaiti tələb
          olunur.
        </small>
      )}
    </label>
  );
  const submit = (
    <button
      className="fm-primary"
      disabled={!valid || !method}
      onClick={() => step(1)}
    >
      {out ? "Demo çıxarışını təsdiqlə" : "Demo depoziti təsdiqlə"}
      {valid && " · " + formatManat(+value)}
    </button>
  );
  const reset = () => {
    step(0);
    pick(out ? methods[44] : null);
    set(out ? "" : "170");
    say("");
    code("");
    add(false);
  };
  const current = phase ? phase + 1 : method ? 1 : 0;
  return (
    <>
      <h2>{out ? "Çıxarış" : "Hesabın artırılması"}</h2>
      {!out && (
        <div className="fm-steps">
          {[
            "Depozit üsulu",
            "Ödənişin təfərrüatları",
            "Ödəniş prosesi",
            "Ödənişin icrası",
          ].map((s, i) => (
            <div
              key={s}
              className={i < current ? "done" : ""}
              aria-current={current === i ? "step" : undefined}
            >
              <b>{i < current ? <Check /> : i + 1}</b>
              {s}
            </div>
          ))}
        </div>
      )}
      {phase ? (
        <div aria-live="polite" className="fm-empty">
          {phase === 1 ? (
            <>
              <LoaderCircle className="fm-spin" />
              Demo əməliyyatı aparılır
              <button onClick={() => step(0)}>Ləğv et</button>
            </>
          ) : (
            <>
              <CopyCheck />
              Simulyasiya tamamlandı · {formatManat(+value)}
              <small>Real vəsait köçürülməyib.</small>
              <button onClick={() => go(3)}>Tarixçəyə bax</button>
              <button onClick={reset}>Geri</button>
            </>
          )}
        </div>
      ) : out ? (
        <div className="fm-out">
          <div className="fm-summary">
            {["Sərbəst balans", "Minimum çıxarış məbləği", "Komissiya"].map(
              (l, i) => (
                <div key={l}>
                  {l}
                  <b>
                    {i === 0
                      ? masked
                        ? "••••"
                        : formatManat(available)
                      : i === 1
                        ? "17 ₼"
                        : "0 ₼"}
                  </b>
                </div>
              ),
            )}
          </div>
          <button className="fm-link" onClick={() => lock(!locked)}>
            {locked
              ? "Demo formasına qayıt"
              : "Doğrulama xəbərdarlığını göstər"}
          </button>
          {locked ? (
            <div className="fm-empty">
              <LockKeyhole />
              Çıxarış bağlıdır. Bu ssenaridə profil təsdiq olunmayıb.
              <small>Sənəd və ya şəxsi məlumat daxil etməyin.</small>
            </div>
          ) : (
            <div className="fm-form">
              <label>
                Ödəniş metodu
                <select
                  value={method?.id}
                  onChange={(e) => pick(methods[+e.target.value])}
                >
                  {[44, 37, 34, 0, 1, 17, 52].map((i) => (
                    <option key={i} value={i}>
                      {methods[i].name} · Demo
                    </option>
                  ))}
                </select>
              </label>
              {amount}
              <div className="fm-banner">
                <ShieldCheck />
                Yalnız virtual kassa · Kart və ünvan məlumatları tələb olunmur.
              </div>
              {submit}
              <Help />
            </div>
          )}
        </div>
      ) : !method ? (
        <Catalog
          pick={(m) => {
            pick(m);
            document.querySelector(".fm-page")?.scrollTo(0, 0);
          }}
        />
      ) : (
        <div className="fm-detail">
          <div className="fm-box">
            <button className="fm-back" onClick={reset}>
              <ArrowLeft />
              Geri
            </button>
            <div className="fm-method">
              <Logo m={method} />
              <div>
                {method.name}
                <small>Minimum məbləğ · {formatManat(min)}</small>
                <small>Komissiya · 0 ₼</small>
              </div>
            </div>
            {amount}
            <div className="fm-quick">
              {[20, 50, 100, 250].map((n) => (
                <button key={n} onClick={() => set(String(n))}>
                  {n} ₼
                </button>
              ))}
            </div>
            <p>Depozitinizə birdəfəlik alış əlavə edin</p>
            <button
              className="fm-addon"
              aria-pressed={extra}
              onClick={() => add(!extra)}
            >
              <Gift />
              Təlim paketi · 0 ₼ {extra && <Check />}
            </button>
            <label>
              Promokod
              <div className="fm-input">
                <input
                  placeholder="DEMO"
                  maxLength={12}
                  value={promo}
                  onChange={(e) => code(e.target.value)}
                />
                <button
                  disabled={!promo}
                  onClick={() =>
                    say(
                      promo.toUpperCase() === "DEMO"
                        ? "Demo kodu tanındı · Bonus verilmir"
                        : "Kod tapılmadı",
                    )
                  }
                >
                  Tətbiq edin
                </button>
              </div>
            </label>
            <small>{hint}</small>
          </div>
          <div>
            <div className="fm-box">
              Siz alırsınız<h2>{valid ? formatManat(+value) : "—"}</h2>
              {submit}
            </div>
            <Help />
          </div>
        </div>
      )}
    </>
  );
}
const dateKey = (d: Date) =>
  [
    d.getFullYear(),
    String(d.getMonth() + 1).padStart(2, "0"),
    String(d.getDate()).padStart(2, "0"),
  ].join("-");
const day = (offset: number) => {
  const d = new Date();
  d.setDate(d.getDate() + offset);
  return dateKey(d);
};
const first = (month: number, end = 1) => {
  const d = new Date();
  return dateKey(new Date(d.getFullYear(), d.getMonth() + month, end));
};
function Calendar({
  range,
  change,
}: {
  range: string[];
  change: (a: string[]) => void;
}) {
  const [month, shift] = useState(-1),
    [end, next] = useState(false);
  return (
    <div className="fm-calendar">
      {[0, 1].map((i) => {
        const start = new Date(first(month + i) + "T12:00:00"),
          gap = (start.getDay() + 6) % 7;
        return (
          <div key={i}>
            <input
              type="date"
              aria-label={i ? "Son tarix" : "İlk tarix"}
              value={range[i]}
              onChange={(e) =>
                change(
                  i ? [range[0], e.target.value] : [e.target.value, range[1]],
                )
              }
            />
            <div className="fm-month">
              <button title="Əvvəlki ay" onClick={() => shift(month - 1)}>
                <ChevronLeft />
              </button>
              {start.toLocaleDateString("az-AZ", {
                month: "long",
                year: "numeric",
              })}
              <button title="Növbəti ay" onClick={() => shift(month + 1)}>
                <ChevronRight />
              </button>
            </div>
            <div className="fm-days">
              {["BE", "ÇA", "Ç", "CA", "C", "Ş", "B"].map((t) => (
                <b key={t}>{t}</b>
              ))}
              {Array.from({ length: 42 }, (_, k) => {
                const date = first(month + i, k - gap + 1);
                return (
                  <button
                    key={date}
                    disabled={date.slice(5, 7) !== dateKey(start).slice(5, 7)}
                    aria-pressed={date >= range[0] && date <= range[1]}
                    onClick={() => {
                      change(end ? [range[0], date].sort() : [date, date]);
                      next(!end);
                    }}
                  >
                    {+date.slice(-2)}
                  </button>
                );
              })}
            </div>
          </div>
        );
      })}
      <div>
        {[
          "Bu gün",
          "Dünən",
          "Son 7 gün",
          "Son 30 gün",
          "Cari ay",
          "Əvvəlki ay",
          "Xüsusi diapazon",
        ].map((s, i) => (
          <button
            key={s}
            onClick={() => {
              change(
                [
                  [day(0), day(0)],
                  [day(-1), day(-1)],
                  [day(-6), day(0)],
                  [day(-29), day(0)],
                  [first(0), day(0)],
                  [first(-1), first(0, 0)],
                  range,
                ][i],
              );
              next(false);
            }}
          >
            {s}
          </button>
        ))}
      </div>
    </div>
  );
}
function Ledger({ rows, masked }: { rows: Entry[]; masked: boolean }) {
  const [type, filter] = useState(3),
    [dates, apply] = useState([day(-29), day(0)]),
    [range, change] = useState(dates),
    [open, show] = useState(false);
  const seen = rows.filter(
    (r) =>
      (type === 3 || type === (r.amount > 0 ? 0 : 1)) &&
      dateKey(new Date(r.time)) >= dates[0] &&
      dateKey(new Date(r.time)) <= dates[1],
  );
  return (
    <>
      <div className="fm-title">Balans tarixçəsi</div>
      <div className="fm-box">
        <div className="fm-filters">
          {[
            "Depozitlər",
            "Çıxarış",
            "Daxili pul köçürmələri",
            "Bütün Növlər",
          ].map((s, i) => (
            <button aria-pressed={type === i} key={s} onClick={() => filter(i)}>
              {s}
            </button>
          ))}
          <button aria-expanded={open} onClick={() => show(!open)}>
            <CalendarDays />
            {range.join(" – ")}
            <ChevronDown />
          </button>
          <button
            disabled={!range[0] || !range[1] || range[0] > range[1]}
            onClick={() => {
              apply(range);
              show(false);
            }}
          >
            Tətbiq edin
          </button>
          {open && <Calendar range={range} change={change} />}
        </div>
        <div className="fm-table">
          <table>
            <thead>
              <tr>
                {[
                  "ID",
                  "Tarix",
                  "Məbləğ",
                  "Metod",
                  "Növ",
                  "Status",
                  "Bonus məbləği",
                ].map((s) => (
                  <th key={s}>{s}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {seen.map((r) => (
                <tr key={r.id}>
                  <td>{r.id}</td>
                  <td>{new Date(r.time).toLocaleString("az-AZ")}</td>
                  <td>{masked ? "••••" : formatManat(r.amount)}</td>
                  <td>{r.method.name}</td>
                  <td>{r.amount > 0 ? "Depozit" : "Çıxarış"}</td>
                  <td>Demo · Bitdi</td>
                  <td>—</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {!seen.length && (
          <div className="fm-empty">
            <History />
            Bu dövr üçün əməliyyat yoxdur
          </div>
        )}
      </div>
    </>
  );
}
function Extras({ page }: { page: number }) {
  const [tab, set] = useState(0),
    [amount, setAmount] = useState(100),
    [days, duration] = useState(30),
    [promo, input] = useState(""),
    [message, say] = useState("");
  if (page === 1)
    return (
      <>
        <div className="fm-hero">
          <Vault />
          <h2>Mənim Kassam</h2>Yalnız nümunə hesablaması · Real gəlir yoxdur
        </div>
        <div className="fm-box">
          <h2>Gəlirinizi hesablayın</h2>
          <div className="fm-filters">
            {["USD Seyf", "Bitcoin Seyf", "Ethereum Seyf"].map((l, i) => (
              <button key={l} aria-pressed={i === tab} onClick={() => set(i)}>
                {l}
              </button>
            ))}
          </div>
          <div className="fm-summary">
            <label>
              İlkin məbləğ
              <input
                type="number"
                min={0}
                max={10000}
                value={amount}
                onChange={(e) =>
                  setAmount(Math.max(0, Math.min(10000, +e.target.value)))
                }
              />
            </label>
            <label>
              Müddət · {days} gün
              <input
                type="range"
                value={days}
                min={1}
                max={365}
                onChange={(e) => duration(+e.target.value)}
              />
            </label>
            <div>
              Son seyf balansı
              <b>{formatManat(amount * (1 + (days * (tab + 1)) / 36500))}</b>
            </div>
          </div>
          <details>
            <summary>İstifadə şərtləri</summary>Uydurma illik dərəcə · {tab + 1}
            %. Seyf açılmır, balans dəyişmir.
          </details>
        </div>
      </>
    );
  if (page === 4)
    return (
      <>
        <div className="fm-hero purple">
          <Percent />
          <h2>Keşbek</h2>Hal-hazırda aktiv keşbekiniz yoxdur.
          <details>
            <summary>Şərtlər</summary>Simulyasiyada keşbek və real ödəniş
            verilmir.
          </details>
        </div>
        <div className="fm-summary">
          {[
            "Son ödəniş",
            "Ümumi keşbek",
            "Növbəti ödəniş",
            "Bu tarixə qədər etibarlıdır",
          ].map((s) => (
            <div key={s}>
              {s}
              <b>–</b>
            </div>
          ))}
        </div>
        <div className="fm-box">
          <div className="fm-filters">
            {[
              "Keşbek ödənişləri",
              "Aktivləşdirmə tarixçəsi",
              "Mənim Keşbeklərim",
            ].map((s, i) => (
              <button key={s} aria-pressed={tab === i} onClick={() => set(i)}>
                {s}
              </button>
            ))}
          </div>
          <div className="fm-empty" key={tab}>
            <Receipt />
            {
              [
                "Hələ ki, keşbek ödənişi yoxdur",
                "Aktivləşdirmə yoxdur",
                "Aktiv keşbek yoxdur",
              ][tab]
            }
          </div>
        </div>
      </>
    );
  return (
    <div className="fm-promo">
      <div className="fm-box">
        <label>
          Promokodunuz var?
          <input
            maxLength={12}
            value={promo}
            onChange={(e) => input(e.target.value)}
            placeholder="DEMO"
          />
        </label>
        <button
          className="fm-primary"
          disabled={!promo}
          onClick={() =>
            say(
              promo.toUpperCase() === "DEMO"
                ? "Nümunə tanındı · Pul dəyəri yoxdur"
                : "Kod tapılmadı",
            )
          }
        >
          Yoxlayın
        </button>
        {message}
      </div>
      <div className="fm-box">
        <h2>Mövcud promokodlar</h2>
        <div className="fm-table">
          <table>
            <thead>
              <tr>
                {[
                  "Promokod",
                  "Faiz",
                  "Min. depozit",
                  "Maks. bonus",
                  "Etibarlıdır",
                  "Bu tarixə qədər etibarlıdır",
                ].map((t) => (
                  <th key={t}>{t}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>DEMO</td>
                <td>0%</td>
                <td>17 ₼</td>
                <td>0 ₼</td>
                <td>Yerli</td>
                <td>Bu sessiya</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
export function Finance({
  active,
  covered,
  page,
  go,
  compact,
  close,
  masked,
}: Props) {
  const [rows, save] = useState<Entry[]>([]);
  const server = location.port === "3281";
  const [loadError, setLoadError] = useState(false);
  useEffect(() => {
    if (!server || !active) return;
    const controller = new AbortController();
    fetch("/api/history", { signal: controller.signal })
      .then(response => {
        if (!response.ok) throw Error();
        return response.json();
      })
      .then(entries => {
        save(current => current.length > entries.length ? current : entries);
        setLoadError(false);
      })
      .catch(() => { if (!controller.signal.aborted) setLoadError(true); });
    return () => controller.abort();
  }, [server, active]);
  const record = useCallback(async (method: Method, amount: number) => {
    if (server) {
      const response = await fetch("/api/history", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({method: method.id, amount}),
      });
      if (!response.ok) throw Error();
      save(await response.json());
      setLoadError(false);
      return;
    }
    const time = Date.now();
    save((list) => [
      { method, amount, time, id: "SIM-" + (list.length + 1) },
      ...list,
    ]);
  }, [server]);
  const root = useRef<HTMLDivElement>(null),
    leave = useRef(close);
  leave.current = close;
  useEffect(() => {
    if (!active || covered) return;
    root.current?.querySelector(".fm-tabs [aria-pressed=true]")?.scrollIntoView({block:"nearest", inline:"nearest"});
    const el = root.current!,
      old = document.activeElement as HTMLElement;
    const siblings: HTMLElement[] = [];
    for (let n = el.nextElementSibling; n; n = n.nextElementSibling)
      if (n instanceof HTMLElement && !n.inert) {
        siblings.push(n);
        n.inert = true;
      }
    const escape = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      e.preventDefault();
      if (page === 3 && el.querySelector(".fm-calendar"))
        el.querySelector<HTMLButtonElement>(
          ".fm-filters [aria-expanded=true]",
        )?.click();
      else if (page >= 0) go(-1);
      else leave.current();
    };
    document.addEventListener("keydown", escape, true);
    el.querySelector<HTMLElement>(
      ".fm-tabs [aria-pressed=true],.fm-menu button",
    )?.focus({ preventScroll: true });
    return () => {
      siblings.forEach((s) => (s.inert = false));
      document.removeEventListener("keydown", escape, true);
      old?.focus({ preventScroll: true });
    };
  }, [active, covered, page, go]);
  return (
    <div
      ref={root}
      className={"fm " + (active ? "on " : "") + (compact ? "compact" : "")}
      inert={!active || covered}
    >
      <button
        className="fm-shade"
        aria-label="Menyunu bağla"
        tabIndex={-1}
        onClick={close}
      />
      {page < 0 ? (
        <div className="fm-menu">
          {tabs.map((t, i) => {
            
            return (
              <button key={t} onClick={() => go(i)}>
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round"><path d={menuPaths[i]}/></svg>
                {t}<ChevronRight className="tip"/>
              </button>
            );
          })}
        </div>
      ) : (
        <div className="fm-page" key={page}>
          <div className="fm-top">
            <div className="fm-tabs">
              {tabs.map((t, i) => (
                <button key={t} aria-pressed={page === i} onClick={() => go(i)}>
                  {t}
                </button>
              ))}
            </div>
            <small className="fm-notice">Simulyasiya · Real ödəniş yoxdur</small>
            <button aria-label="Bölməni bağla" onClick={close}>
              <X />
            </button>
          </div>
          <div className="fm-section" key={page}>
            {loadError && <p role="alert">Tarixçə yüklənmədi.</p>}
            {active &&
              (page === 0 || page === 2 ? (
                <Transfer
                  masked={masked}
                  out={page === 2}
                  record={record}
                  available={1000 + rows.reduce((s, r) => s + r.amount, 0)}
                  go={go}
                />
              ) : page === 3 ? (
                <Ledger rows={rows} masked={masked} />
              ) : (
                <Extras page={page} />
              ))}
          </div>
        </div>
      )}
    </div>
  );
}
