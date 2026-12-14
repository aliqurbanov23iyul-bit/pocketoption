import { createRoot } from "react-dom/client";
import { useState, useEffect } from "react";
import "./index.css";
import "./reference.css";
import "./gate.css";
const root = createRoot(document.getElementById("root")!);
const admin = /^\/admin(?:\.html)?\/?$/.test(location.pathname);
async function request(body?: object) {
  const r = await fetch(
    "/api/auth",
    body
      ? {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(body),
        }
      : { cache: "no-store" },
  );
  const data = await r.json();
  if (!r.ok) throw Error(data.error);
  return data;
}
export async function logout() {
  try {
    await request({ action: "logout" });
    location.reload();
  } catch {
    alert("Çıxış alınmadı. Yenidən yoxlayın.");
  }
}
function Gate() {
  const [register, toggle] = useState(false),
    [busy, wait] = useState(false),
    [error, msg] = useState("");
  return (
    <main className="qtgate">
      <section>
        <small>QT &nbsp; / &nbsp; SİMULYATOR</small>
        <h1>
          {admin ? "Admin girişi" : register ? "Hesab yarat" : "Hesaba giriş"}
        </h1>
        <p>
          Müstəqil təlim simulyatoru. Real pul istifadə edilmir. Yalnız bu sayt
          üçün ayrıca şifrə seçin.
        </p>
        <form
          onSubmit={async (e) => {
            e.preventDefault();
            const fields = new FormData(e.currentTarget);
            wait(true);
            msg("");
            try {
              await request({
                action: admin ? "admin" : register ? "register" : "login",
                ...Object.fromEntries(fields),
              });
              location.reload();
            } catch (err) {
              msg((err as Error).message);
              wait(false);
            }
          }}
        >
          <label>
            İstifadəçi adı
            <input
              name="username"
              autoComplete="username"
              required
              pattern="[a-zA-Z0-9_.\-]{3,32}"
              placeholder="3–32 simvol"
            />
          </label>
          {register && !admin && (
            <label>
              Gmail ünvanı
              <input
                name="email"
                type="email"
                required
                autoComplete="email"
                placeholder="adınız@gmail.com"
                maxLength={74}
              />
            </label>
          )}
          <label>
            {register ? "Yeni QT şifrəsi (Gmail şifrənizi yazmayın)" : "Şifrə"}
            <input
              type="password"
              name="password"
              required
              minLength={8}
              maxLength={128}
              autoComplete={register ? "new-password" : "current-password"}
              placeholder="Ən az 8 simvol"
            />
          </label>
          {error && <p role="alert">{error}</p>}
          <button disabled={busy}>
            {busy ? "Gözləyin…" : register ? "Qeydiyyatdan keç" : "Daxil ol"}
          </button>
        </form>
        {!admin && (
          <button
            className="alt"
            onClick={() => {
              toggle(!register);
              msg("");
            }}
          >
            {register ? "Artıq hesabım var" : "Yeni hesab yarat"}
          </button>
        )}
      </section>
    </main>
  );
}
function Terminal({ App }: { App: React.ComponentType }) {
  useEffect(() => {
    const check = async () => {
      if (!document.hidden) {
        try {
          const { user } = await request();
          if (
            user?.name !== document.documentElement.dataset.account ||
            user?.admin
          )
            location.reload();
        } catch {}
      }
    };
    document.addEventListener("visibilitychange", check);
    const t = setInterval(check, 60000);
    return () => {
      clearInterval(t);
      document.removeEventListener("visibilitychange", check);
    };
  }, []);
  return <App />;
}
async function boot() {
  document.title = admin ? "QT · İdarəetmə" : "QT · Təlim simulyatoru";
  const { user, users, telegram } = await request();
  if (!user || (admin && !user.admin)) return root.render(<Gate />);
  if (user.admin)
    return root.render(
      <main className="qtgate">
        <section>
          <small>QT / ADMIN</small>
          <h1>İstifadəçilər</h1>
          <p>
            Neon qoşulub · Telegram tokeni{" "}
            {telegram ? "əlavə olunub" : "yoxdur"}
          </p>
          <button onClick={logout}>Çıxış</button>
          <p>Son 500 qeydiyyat</p>
          {users.length === 0 && <p>Hələ qeydiyyat yoxdur.</p>}
          {users.map((u: { name: string; created: string }) => (
            <article key={u.name}>
              {u.name}
              <span>{new Date(u.created).toLocaleDateString("az-AZ")}</span>
            </article>
          ))}
        </section>
      </main>,
    );
  Object.assign(document.documentElement.dataset, {
    account: user.name,
    display: user.display || user.name,
    uid: user.id,
    email: user.email || "",
    ip: user.ip || "",
  });
  const { default: App } = await import("./App");
  root.render(<Terminal App={App} />);
}
boot().catch(() =>
  root.render(
    <main className="qtgate">
      <section>
        Bağlantı alınmadı.
        <button onClick={() => location.reload()}>Yenidən yoxla</button>
      </section>
    </main>,
  ),
);
