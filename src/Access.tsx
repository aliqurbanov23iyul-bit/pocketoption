import { useEffect, useState } from "react";
import { api, current, act, status } from "./session";
import "./access.css";
const tabs = {
  dashboard: "İcmal",
  users: "Hesablar",
  deposits: "Depozit sorğuları",
  withdrawals: "Çıxarış sorğuları",
  wallets: "Balans idarəsi",
  trades: "Əməliyyat tarixçəsi",
  sessions: "Aktiv sessiyalar",
  notifications: "Bildirişlər",
  promo_codes: "Promokodlar",
  cashback: "Keşbek",
  telegram_users: "Telegram botu",
  test_scenarios: "Test ssenariləri",
  settings: "Sistem ayarları",
  audit_logs: "Sistem jurnalı",
};
const labels: any = {
  nick: "Ləqəb",
  accounts: "Hesablar",
  balance: "Balans",
  active: "Açıq ticarət",
  email: "E-poçt",
  enabled: "Aktiv",
  created: "Tarix",
  uid: "Hesab",
  amount: "Məbləğ",
  method: "Üsul №",
  status: "Status",
  delta: "Dəyişiklik",
  kind: "Növ",
  asset: "Aktiv",
  direction: "İstiqamət",
  stake: "Məbləğ ₼",
  result: "Nəticə",
  deadline: "Bitmə",
  expires: "Son vaxt",
  body: "Mətn",
  code: "Kod",
  trade: "Ticarət",
  claimed: "Alınıb",
  alerts: "Bildirişlər",
  t: "Başlama",
  duration: "Saniyə",
  expected: "Gözlənilən",
  ok: "Uyğundur",
  key: "Ayar",
  value: "Dəyər",
  actor: "İstifadəçi",
  action: "Əməl",
  target: "Hədəf",
  ...tabs,
};
function show(k: string, v: any) {
  if (v == null) return "—";
  if (typeof v === "boolean") return v ? "Bəli" : "Xeyr";
  if (["balance", "amount", "delta"].includes(k))
    return (v / 100).toFixed(2) + " ₼";
  if (["t", "deadline", "created", "expires"].includes(k))
    return new Date(["t", "deadline"].includes(k) ? +v : v).toLocaleString(
      "az-AZ",
    );
  return Object.hasOwn(status, v) ? status[v] : String(v);
}
const fields = (form: HTMLFormElement) =>
  Object.fromEntries(new FormData(form));
function passwords(register: boolean) {
  return (
    <>
      <input
        required
        name="password"
        type="password"
        placeholder={register ? "Yeni şifrə · ən azı 10 simvol" : "Şifrə"}
        minLength={register ? 10 : 1}
      />
      {register && (
        <input
          name="confirm"
          type="password"
          required
          placeholder="Şifrəni təkrarlayın"
        />
      )}
    </>
  );
}
export function Security() {
  return (
    <form
      className="qtform"
      onSubmit={(e) => {
        e.preventDefault();
        act("password", fields(e.currentTarget));
      }}
    >
      <p>
        {current.user.email} · ID {current.user.id}
      </p>
      <p>Qeydiyyat · {show("created", current.user.created)}</p>
      <input type="password" name="old" required placeholder="Cari şifrə" />
      {passwords(true)}
      <button>Şifrəni dəyiş və çıx</button>
      <button type="button" onClick={() => act("logout")}>
        Çıxış
      </button>
    </form>
  );
}
export function Access({
  admin,
  initial = "",
}: {
  admin: boolean;
  initial?: string;
}) {
  const register = location.pathname === "/qeydiyyat.html",
    [error, set] = useState(initial),
    [busy, lock] = useState(false);
  return (
    <main className="qtlogin">
      <form
        className="qtform"
        onSubmit={async (e) => {
          e.preventDefault();
          lock(true);
          try {
            await api(
              admin ? "admin" : register ? "register" : "login",
              fields(e.currentTarget),
            );
            location.assign(admin ? "/admin.html" : "/terminal.html");
          } catch (e) {
            set((e as Error).message);
            lock(false);
          }
        }}
      >
        <strong>QT　/　{admin ? "İDARƏETMƏ" : "SİMULYASİYA"}</strong>
        <h1>
          {admin
            ? "İdarəçi girişi"
            : register
              ? "Hesab yaradın"
              : "Terminala giriş"}
        </h1>
        <input name="email" required type="email" placeholder="E-poçt" />
        {passwords(register)}
        {error && <p role="alert">{error}</p>}
        <button disabled={busy}>
          {register ? "Qeydiyyatdan keç" : "Daxil ol"}
        </button>
        <a href={admin || register ? "/giris.html" : "/qeydiyyat.html"}>
          {admin || register ? "Girişə qayıt" : "Yeni hesab yarat"}
        </a>
      </form>
    </main>
  );
}
export function Admin() {
  const [detail, inspect] = useState<any>(null);
  const [tab, set] = useState("dashboard"),
    [rows, save] = useState<any[]>([]),
    [search, find] = useState(""),
    [off, page] = useState(0),
    [rev, reload] = useState(0),
    [err, say] = useState(""),
    [busy, lock] = useState(false);
  useEffect(() => {
    let live = true;
    save([]);
    api("panel", { tab, search, offset: off })
      .then((d) => {
        if (live) save(d.rows);
      })
      .catch((e) => say(e.message));
    return () => {
      live = false;
    };
  }, [tab, search, off, rev]);
  async function change(op: string, data: any) {
    if (busy) return;
    lock(true);
    say("");
    try {
      await api(op, { tab, ...data });
      reload((x) => x + 1);
    } catch (e) {
      say((e as Error).message);
    } finally {
      lock(false);
    }
  }
  const inputs: any = {
    wallets: ["adjust", "id", "amount"],
    notifications: ["notify", "body"],
    promo_codes: ["promo", "code", "amount"],
    cashback: ["setting", "amount"],
    telegram_users: ["setting", "amount"],
  };
  const config = inputs[tab];
  return (
    <main className="qtadmin">
      <aside>
        <strong>QT　/　SİM</strong>
        {Object.entries(tabs).map(([k, t]) => (
          <button
            key={k}
            aria-pressed={tab === k}
            onClick={() => {
              inspect(null);
              set(k);
              page(0);
              say("");
            }}
          >
            {t}
          </button>
        ))}
        <button onClick={() => act("logout")}>Çıxış</button>
      </aside>
      <section>
        <button style={{ float: "right" }} onClick={() => reload((x) => x + 1)}>
          Yenilə
        </button>
        <h1>{tabs[tab]}</h1>
        {tab === "users" && (
          <input
            placeholder="ID və ya e-poçt"
            value={search}
            onChange={(e) => {
              find(e.target.value);
              page(0);
            }}
          />
        )}
        {config && (
          <form
            key={tab}
            onSubmit={(e) => {
              e.preventDefault();
              change(config[0], {
                id: tab === "cashback" ? "cashback" : "telegram",
                ...fields(e.currentTarget),
              });
            }}
          >
            {config.slice(1).map((k: string) => (
              <input
                required
                name={k}
                key={k}
                placeholder={
                  tab === "cashback"
                    ? "Keşbek faizi (0–100)"
                    : tab === "telegram_users"
                      ? "Bot · 1 açıq, 0 bağlı"
                      : k === "id"
                        ? "Hesab ID"
                        : k === "code"
                          ? "Kod (A–Z, 0–9)"
                          : labels[k]
                }
              />
            ))}
            {tab === "wallets" && (
              <label>
                <input name="subtract" type="checkbox" /> Çıx
              </label>
            )}
            <button disabled={busy}>Yadda saxla</button>
          </form>
        )}
        {tab === "users" && detail && (
          <div className="qttable">
            <button onClick={() => inspect(null)}>Bağla</button> {detail.email}{" "}
            · ID {detail.id} · {detail.summary.trades} ticarət ·{" "}
            {detail.summary.sessions} sessiya
            <table>
              <thead>
                <tr>
                  <th>Tarix</th>
                  <th>Növ</th>
                  <th>Dəyişiklik</th>
                  <th>Balans</th>
                </tr>
              </thead>
              <tbody>
                {detail.entries.map((x, i) => (
                  <tr key={i}>
                    <td>{show("created", x.created)}</td>
                    <td>{x.kind}</td>
                    <td>{show("delta", x.delta)}</td>
                    <td>{show("balance", x.balance)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        {err && <p role="alert">{err}</p>}
        {tab === "dashboard" ? (
          <div className="qtmetrics">
            {Object.entries(rows[0] || {}).map(([k, v]) => (
              <div key={k}>
                {labels[k]}
                <h1>{show(k, v)}</h1>
              </div>
            ))}
          </div>
        ) : (
          <div className="qttable">
            <table>
              <thead>
                <tr>
                  {Object.keys(rows[0] || {}).map((k) => (
                    <th key={k}>{labels[k] || k}</th>
                  ))}
                  <th />
                </tr>
              </thead>
              <tbody>
                {rows.map((r, i) => (
                  <tr key={i}>
                    {Object.entries(r).map(([k, v]) => (
                      <td key={k}>{show(k, v)}</td>
                    ))}
                    <td>
                      {tab === "users" && (
                        <button
                          onClick={() =>
                            api("details", { id: r.id })
                              .then((d) => inspect({ ...r, ...d }))
                              .catch((e) => say(e.message))
                          }
                        >
                          Ətraflı
                        </button>
                      )}
                      {r.status === "pending" &&
                        ["approved", "rejected", "cancelled"].map((s) => (
                          <button
                            disabled={busy}
                            key={s}
                            onClick={() =>
                              change("decide", { id: r.id, status: s })
                            }
                          >
                            {
                              {
                                approved: "Təsdiqlə",
                                rejected: "Rədd et",
                                cancelled: "Ləğv et",
                              }[s]
                            }
                          </button>
                        ))}
                      {["users", "telegram_users", "sessions"].includes(
                        tab,
                      ) && (
                        <button
                          onClick={() =>
                            change(
                              tab === "users"
                                ? "toggle"
                                : tab === "sessions"
                                  ? "revoke"
                                  : "bot",
                              { id: r.id },
                            )
                          }
                        >
                          {tab === "sessions"
                            ? "Sonlandır"
                            : r.enabled
                              ? "Deaktiv et"
                              : "Aktiv et"}
                        </button>
                      )}
                      {tab === "settings" && (
                        <form
                          onSubmit={(e) => {
                            e.preventDefault();
                            change("setting", {
                              id: r.key,
                              ...fields(e.currentTarget),
                            });
                          }}
                        >
                          <input
                            type="number"
                            required
                            min="0"
                            max={r.key === "telegram" ? 1 : 100}
                            name="amount"
                            defaultValue={r.value}
                          />
                          <button>Dəyiş</button>
                        </form>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {!rows.length && <p>Məlumat yoxdur</p>}
          </div>
        )}
        {off > 0 && <button onClick={() => page(off - 100)}>Əvvəlki</button>}
        {rows.length === 100 && (
          <button onClick={() => page(off + 100)}>Növbəti</button>
        )}
      </section>
    </main>
  );
}
