import {snapshot} from '../../live'
import { audioEngine } from "../../utils/audioEngine";
import {
  languages,
  localTime,
  loyalty,
  totals,
  type ProfileData,
} from "./profileState";
import { avatars } from "./ProfilePages";
import { useState, useRef, useEffect } from "react";
import {
  ChevronRight,
  ChevronLeft,
  ChevronDown,
  Eye,
  EyeOff,
  X,
  UserRound,
  CirclePlus,
  ArrowDownToLine,
  ArrowUpFromLine,
  Coins,
  Gem,
  ChartColumn,
  ChartPie,
  Settings,
  Languages,
  MessagesSquare,
  LogOut,
  Globe,
  Image,
  Lock,
  ChartCandlestick,
  ChartNoAxesCombined,
  Volume2,
  MoonStar,
  Check,
  RefreshCw,
  ShieldCheck,
  Clock,
  Info,
  Award,
  Sun,
  SlidersHorizontal,
  Palette,
  Monitor,
  Star,
} from "lucide-react";
import type { SimulatedTrade } from "../../types/trading";
type Props = {
  d: ProfileData;
  startSettings: boolean;
  openPage: (i: number) => void;
  open: boolean;
  close: () => void;
  finance: (n: number) => void;
  balance: number;
  currency: string;
  masked: boolean;
  mask: (v: boolean) => void;
  trades: SimulatedTrade[];
  muted: boolean;
  toggleSound: () => void;
};
const routes = [
  "Dillər",
  "Vaxt Zonası",
  "Mövzu",
  "Məxfilik",
  "Ticarət Ekranı",
  "İndikatorlar",
  "Səsə nəzarət",
];
const pictures = [
  Languages,
  Globe,
  Image,
  Lock,
  ChartCandlestick,
  ChartNoAxesCombined,
  Volume2,
];
const privacy = [
  "Çatlarda şəxsi mesajları məhdudlaşdırmaq",
  "Onlayn statusun əks olunmasını məhdudlaşdırın",
  "Kopyalanmış ticarətləri izləmək",
  "Profilimin kopyalanmasını və statistikasını gizlətmək",
  "Ticarət əməliyyatlarımın görüntüsünü gizlətmək",
  "Yalnız izlənilən treyderləri göstərin",
];
const explain = [
  "Yerli söhbətlərdə şəxsi mesajların qəbulunu məhdudlaşdırır.",
  "Profilin onlayn olduğunu gizlədir.",
  "Nümunə əməliyyatları izləmək üçün seçimdir.",
  "Statistika və profil görünüşünü məhdudlaşdırır.",
  "Əməliyyatların digər profillərdə görünməsinə nəzarət edir.",
  "Siyahıda yalnız izlənilən profilləri göstərir.",
];
const stats = [
  "Ticarətlər",
  "Uğurlu ticarətlər",
  "Ticarət dövriyyəsi",
  "Ticarət gəliri",
];
export function ProfilePanel(p: Props) {
  const info = document.documentElement.dataset;
  const [route, navigate] = useState(""),
    [fold, expand] = useState(""),
    [stamp, refresh] = useState("");
  const { prefs, lang, light, mode, color, offset: zone, patch } = p.d;
  const Avatar = avatars[p.d.avatar],
    club = loyalty(p.trades);
  const priorBalance = useRef(p.balance);
  useEffect(() => {
    if (
      priorBalance.current !== p.balance &&
      prefs.Balans &&
      !p.muted &&
      p.open
    )
      audioEngine.play("click");
    priorBalance.current = p.balance;
  }, [p.balance, prefs.Balans, p.muted, p.open]);
  const positions = useRef<Record<string, number>>({});
  const select = (lang: string) => {
    patch({ lang });
    if (!route) expand(lang);
  };
  const setZone = (zone: number) => patch({ zone }),
    setLight = (light: boolean) => patch({ light }),
    chooseMode = (mode: string) => patch({ mode }),
    chooseColor = (color: string) => patch({ color });
  const box = useRef<HTMLDialogElement>(null),
    scroll = useRef<HTMLDivElement>(null),
    exit = useRef(p.close);
  exit.current = p.close;
  const root = !route;
  const back = () => navigate(routes.includes(route) ? "Parametrlər" : "");
  useEffect(() => {
    const el = box.current!;
    if (!p.open) {
      const timer = setTimeout(
        () => {
          if (el.open) {
            el.close();
            document
              .querySelector<HTMLElement>("[data-photo]")
              ?.focus({ preventScroll: true });
          }
          navigate("");
          expand("");
        },
        matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : 300,
      );
      return () => clearTimeout(timer);
    }
    if (!el.open) {
      scroll.current?.scrollTo(0, 0);
      positions.current = {};
      navigate(p.startSettings ? "Parametrlər" : "");
      el.showModal();
    }
    const esc = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      e.preventDefault();
      if (route) back();
      else if (fold) expand("");
      else exit.current();
    };
    document.addEventListener("keydown", esc, true);
    return () => document.removeEventListener("keydown", esc, true);
  }, [p.open, route, fold]);
  useEffect(() => {
    scroll.current?.scrollTo(0, positions.current[route] || 0);
    if (box.current?.open)
      box.current
        .querySelector<HTMLElement>(".pm-head button")
        ?.focus({ preventScroll: true });
  }, [route]);
  const amount = (n: number) =>
    p.masked
      ? "••••••"
      : n.toLocaleString("az-AZ", { maximumFractionDigits: 2 }) +
        " " +
        p.currency;
  const today = totals(
    p.trades.filter(
      (t) => localTime(zone, t).slice(0, 10) === localTime(zone).slice(0, 10),
    ),
  );
  const values = [
    today.count,
    today.wins,
    amount(today.volume),
    amount(today.profit),
  ];
  const toggle = (name: string, desc = "", audio = false) => (
    <button
      key={name}
      className="pm-switch"
      role="switch"
      aria-checked={audio ? !p.muted : !!prefs[name]}
      onClick={() =>
        audio
          ? p.toggleSound()
          : patch({ prefs: { ...prefs, [name]: !prefs[name] } })
      }
    >
      <span>
        {name}
        {desc && <small>{desc}</small>}
      </span>
      <i />
    </button>
  );
  const langs = (
    <div className="pm-langs">
      {languages.map((t) => (
        <button key={t} aria-pressed={lang === t} onClick={() => select(t)}>
          {t}
          {lang === t && <Check />}
        </button>
      ))}
    </div>
  );
  const accordion = (name: string, I: typeof Globe, body: React.ReactNode) => (
    <>
      <button
        className="pm-row"
        aria-expanded={fold === name}
        onClick={() => expand(fold === name ? "" : name)}
      >
        <I />
        {name}
        <ChevronDown />
      </button>
      <div className="pm-fold" data-open={fold === name} inert={fold !== name}>
        <div>{body}</div>
      </div>
    </>
  );
  const progress = (
    <div className="pm-pad">
      {["Təcrübə", "Hesab səviyyəsi", "Sizin uğurunuz", "Nailiyyətlər"].map(
        (s, i) => (
          <div className="pm-meter" key={s}>
            <span>
              {s}
              <b>
                {
                  [
                    club.xp + " XP",
                    club.level,
                    totals(p.trades).rate + "%",
                    club.awards.filter(Boolean).length + " / 3",
                  ][i]
                }
              </b>
            </span>
            <progress
              max={[club.max, 3, 100, 3][i]}
              value={
                [
                  Math.min(club.xp, club.max),
                  club.xp >= 300 ? 3 : club.xp >= 100 ? 2 : 1,
                  totals(p.trades).rate,
                  club.awards.filter(Boolean).length,
                ][i]
              }
            />
          </div>
        ),
      )}
    </div>
  );
  function settings() {
    if (route === "Parametrlər")
      return (
        <>
          {routes.map((s, i) => {
            const I = pictures[i];
            return (
              <div key={s}>
                {(i === 0 || i === 4) && <h4>{i ? "TİCARƏT" : "ÜMUMİ"}</h4>}
                <button
                  className="pm-setting"
                  onClick={() => {
                    positions.current[route] = scroll.current?.scrollTop ?? 0;
                    navigate(s);
                  }}
                >
                  <I />
                  {s}
                  <small>
                    {
                      [
                        lang,
                        "UTC " + (zone >= 0 ? "+" : "") + zone,
                        light ? "Açıq" : "Qaranlıq",
                      ][i]
                    }
                  </small>
                  <ChevronRight />
                </button>
              </div>
            );
          })}
          {toggle(
            "İslami hesab",
            "Yerli simulyasiya seçimidir. Hesab növü dəyişmir.",
          )}
          <button
            className="pm-row"
            onClick={() => {
              p.d.reset();
              refresh("");
            }}
          >
            <RefreshCw />
            Demo seçimlərini sıfırla
          </button>
        </>
      );
    if (route === routes[0] || route === "Dil seçimi")
      return (
        <>
          <p>
            İnterfeys dilini seçmək · Seçim yalnız paneldə önizlənir. Tətbiq
            Azərbaycanca qalır.
          </p>
          {langs}
        </>
      );
    if (route === routes[1])
      return (
        <>
          <p>
            Yerli saat qurşağını bu paneldə önizləyin. Qrafikin vaxtı
            saxlanılır.
          </p>
          <div className="pm-note">
            <Clock />
            UTC {zone >= 0 ? "+" : ""}
            {zone} · {localTime(zone).slice(11)}
          </div>
          {toggle(
            "Avtomatik aşkarlama",
            "Brauzerin saat qurşağı istifadə olunur. Əl ilə seçmək üçün söndürün.",
          )}
          <select
            aria-label="Vaxt zonası"
            disabled={prefs["Avtomatik aşkarlama"]}
            value={prefs["Avtomatik aşkarlama"] ? zone : p.d.zone}
            onChange={(e) => setZone(+e.target.value)}
          >
            {!Number.isInteger(zone) && (
              <option value={zone}>UTC {zone}</option>
            )}
            {Array.from({ length: 27 }, (_, i) => i - 12).map((z) => (
              <option key={z} value={z}>
                UTC {z >= 0 ? "+" : ""}
                {z}:00
              </option>
            ))}
          </select>
        </>
      );
    if (route === routes[2])
      return (
        <>
          <p>Profil bölməsinin mövzusunu seçin.</p>
          <div className="pm-two">
            <button aria-pressed={light} onClick={() => setLight(true)}>
              <Sun />
              Açıq mövzu
            </button>
            <button aria-pressed={!light} onClick={() => setLight(false)}>
              <MoonStar />
              Qaranlıq mövzu
            </button>
          </div>
          {toggle(
            "Arxa fon şəklini aktivləşdirin",
            "Profil başlığında rəngli fonu göstərir.",
          )}
          <details>
            <summary>Fon əlavə etmək</summary>
            <p>Şəxsi fayl yüklənmir. Yerli fon seçimi istifadə olunur.</p>
          </details>
        </>
      );
    if (route === routes[3])
      return (
        <>
          <p>Yerli məxfilik seçimləri · Heç bir məlumat paylaşılmır.</p>
          {privacy.map((s, i) => toggle(s, explain[i]))}
        </>
      );
    if (route === routes[4])
      return (
        <>
          <p>Yalnız ayarların önizləməsi. Əsas ticarət ekranına təsir etmir.</p>
          <label>
            Ticarət rejimi
            <select value={mode} onChange={(e) => chooseMode(e.target.value)}>
              <option>AI Trader</option>
              <option>Standart</option>
            </select>
          </label>
          <label>
            Düymələrin rəngi
            <select value={color} onChange={(e) => chooseColor(e.target.value)}>
              <option>Standart</option>
              <option>Kontrast</option>
            </select>
          </label>
          {toggle("İpucları", "İdarəetmə elementləri üçün kömək mətnləri.")}
          {toggle(
            "Ticarət məbləği limiti",
            "Hər bir ticarət üçün maksimum məbləğ nümunəsi.",
          )}
          {toggle(
            "Qapalı ticarətin nəticəsi göstərilir",
            "Bağlanış məlumatının görünüşü.",
          )}
          {toggle(
            "Almaq və Satmaq düymələrini mübadilə etmək",
            "Yalnız aşağıdakı nümunədə yerləri dəyişir.",
          )}
          <div className="pm-note">
            <span>
              {mode}
              {prefs["İpucları"] && <small>İstiqaməti seçin</small>}
              {prefs["Ticarət məbləği limiti"] && <small>Limit · 100 ₼</small>}
              {prefs["Qapalı ticarətin nəticəsi göstərilir"] && (
                <small>Nəticə · +8 ₼</small>
              )}
            </span>
            <div
              className="pm-preview"
              style={{
                flexDirection: prefs[
                  "Almaq və Satmaq düymələrini mübadilə etmək"
                ]
                  ? "row-reverse"
                  : "row",
              }}
            >
              <span
                style={{
                  background: color === "Kontrast" ? "#075bc5" : "#07865e",
                }}
              >
                ALIŞ
              </span>
              <span
                style={{
                  background: color === "Kontrast" ? "#bd5300" : "#ce3f50",
                }}
              >
                SATIŞ
              </span>
            </div>
          </div>
        </>
      );
    if (route === routes[5])
      return (
        <>
          <p>İndikator seçimlərinin yerli önizləməsi</p>
          {["Siqnallar", "Analitika", "Bazarın Monitorinqi"].map((t) =>
            toggle(t, "Qrafikdə mövcud göstəricilər dəyişdirilmir."),
          )}
        </>
      );
    if (route === routes[6])
      return (
        <>
          <p>Simulyatorun səs effektlərini idarə edin.</p>
          {toggle(
            "Səsə nəzarət",
            "Ticarət səslərini açın və ya bağlayın.",
            true,
          )}
          {toggle(
            "Balans",
            "Panel açıq olduqda balans dəyişiklikləri üçün səs bildirişi.",
          )}
        </>
      );
    if (route === "Doğrulama")
      return (
        <>
          <div className="pm-note">
            <ShieldCheck />
            {info.uid} · Təsdiq tələb edilmir
          </div>
          <button className="pm-row" onClick={() => p.openPage(1)}>
            Profil <ChevronRight />
          </button>
          <p>E-poçt, şəxsiyyət vəsiqəsi və bank məlumatları toplanmır.</p>
        </>
      );
    if (route === "Dəstək")
      return (
        <>
          {[
            "Depozit necə işləyir?",
            "Çıxarış necə aparılır?",
            "Tarixçəni harada görə bilərəm?",
          ].map((s, i) => (
            <details key={s}>
              <summary>{s}</summary>
              <p>
                {
                  [
                    "Demo üsulu seçin və məbləği ₼ ilə daxil edin.",
                    "Yalnız təlim kassasındakı vahidləri istifadə edin.",
                    "Maliyyə bölməsində Tarixçə seçin.",
                  ][i]
                }
              </p>
              <button
                className="pm-row"
                onClick={() => p.finance([0, 2, 3][i])}
              >
                Bölməyə keç
                <ChevronRight />
              </button>
            </details>
          ))}
        </>
      );
    return (
      <>
        <div className="pm-note">
          <Award />
          Loyallıq proqramı · Demo hədləri
        </div>
        {progress}
        <button className="pm-row" onClick={() => p.openPage(2)}>
          {club.next} <ChevronRight />
        </button>
      </>
    );
  }
  return (
    <dialog
      ref={box}
      aria-label="PocketOption profil paneli"
      className={
        "pm " + (p.open ? "visible-pm " : "") + (light ? "pm-light" : "")
      }
      onCancel={(e) => {
        e.preventDefault();
        p.close();
      }}
      onClick={(e) => {
        if (
          e.target === e.currentTarget &&
          e.clientX < e.currentTarget.getBoundingClientRect().left
        )
          p.close();
      }}
    >
      <div
        className={
          "pm-frame " +
          (root && prefs["Arxa fon şəklini aktivləşdirin"] ? "pm-gradient" : "")
        }
      >
        <div className="pm-head">
          {root ? (
            <>
              <button
                className="pm-level"
                onClick={() => navigate("Başlanğıc")}
              >
                {club.level}
                <ChevronRight />
              </button>
              <button
                aria-label={p.masked ? "Balansı göstər" : "Balansı gizlət"}
                onClick={() => p.mask(!p.masked)}
              >
                {p.masked ? <EyeOff /> : <Eye />}
              </button>
            </>
          ) : (
            <>
              <button aria-label="Geri" onClick={back}>
                <ChevronLeft />
              </button>
              <strong>{route}</strong>
            </>
          )}
          <button aria-label="Profil panelini bağla" onClick={p.close}>
            <X />
          </button>
        </div>
        <div
          className="pm-scroll"
          onScroll={(e) =>
            (positions.current[route] = e.currentTarget.scrollTop)
          }
          ref={scroll}
        >
          <div key={route} className={root ? "pm-home" : "pm-sub"}>
            {root ? (
              <>
                <div className="pm-id">
                  <span className="pm-photo">{p.d.avatar ? <Avatar/> : <img src="/assets/icons/profile/avatar.svg" alt="" />}</span>
                  <div className="qt-name"><strong>{p.d.nick}</strong>
 <small>{p.masked ? "••••" : <button type="button" title="ID-ni kopyala" onClick={e=>{e.stopPropagation();void navigator.clipboard.writeText(info.uid||"")}}>ID {info.uid} ⧉</button>}</small></div>
 <div className="qt-contact"><small>{p.masked?"••••":info.email||"Gmail əlavə edilməyib"}</small><small>{p.masked?"••••":info.ip||"IP məlum deyil"} <svg aria-label="Azərbaycan" role="img" viewBox="0 0 24 24" width="16" height="16" style={{display:"inline",borderRadius:"50%"}}><path fill="#00a3dd" d="M0 0h24v8H0z"/><path fill="#ef3340" d="M0 8h24v8H0z"/><path fill="#00965e" d="M0 16h24v8H0z"/><circle cx="10" cy="12" r="3.4" fill="white"/><circle cx="11" cy="12" r="2.8" fill="#ef3340"/><path fill="white" d="m15 9 .6 1.6 1.5-.7-.7 1.5 1.6.6-1.6.6.7 1.5-1.5-.7L15 15l-.6-1.6-1.5.7.7-1.5L12 12l1.6-.6-.7-1.5 1.5.7z"/></svg></small></div>
                </div>
                <div className="pm-balance">
                  <span>
                    <small>{snapshot.wallet==="demo"?"QT Demo":"QT Real · Test"}</small>
                    {amount(p.balance)}
                  </span>
                  <button onClick={() => p.finance(0)}>
                    <CirclePlus /> Depozit
                  </button>
                  <button title="Çıxarış" onClick={() => p.finance(2)}>
                    <ArrowDownToLine />
                  </button>
                </div>
                <div className="pm-sections">
                <div className="pm-card">
                  <div className="pm-two">
                    <button onClick={() => navigate("Başlanğıc")}>
                      <Coins color="#ffce5c" />
                      {p.masked ? "•••" : "0.00"}
                    </button>
                    <button onClick={() => navigate("Başlanğıc")}>
                      <Gem color="#50ebce" />
                      {p.masked ? "•••" : "0"}
                    </button>
                  </div>
                  {accordion("Tərəqqiniz", ChartColumn, progress)}
                </div>
                <div className="pm-card">
                  {accordion(
                    "Bugünkü Statistika",
                    ChartPie,
                    <div className="pm-pad">
                      <div className="pm-stat">
                        Demo statistikası
                        <button
                          onClick={() => refresh(localTime(zone).slice(11))}
                        >
                          <RefreshCw />
                          {stamp || "Yeniləyin"}
                        </button>
                      </div>
                      {stats.map((s, i) => (
                        <div key={s} className="pm-stat">
                          {s}
                          <b>{values[i]}</b>
                        </div>
                      ))}
                      <button className="pm-row" onClick={() => p.openPage(0)}>
                        Ticarət profili
                        <ChevronRight />
                      </button>
                    </div>,
                  )}
                </div>
                <div className="pm-card">
                  <button
                    className="pm-row"
                    onClick={() => navigate("Parametrlər")}
                  >
                    <Settings />
                    Parametrlər
                    <ChevronRight />
                  </button>
                  {accordion(lang, Languages, langs)}
                </div>
                <div className="pm-card">
                  <button className="pm-row" onClick={() => navigate("Dəstək")}>
                    <MessagesSquare />
                    Dəstək<b>1</b>
                  </button>
                </div>
                <div className="pm-card">
                  <button className="pm-row" onClick={() => import("../../main").then(m=>m.logout())}><LogOut />Çıxış </button>
                </div>
                </div>
              </>
            ) : (
              settings()
            )}
          </div>
        </div>
      </div>
    </dialog>
  );
}
