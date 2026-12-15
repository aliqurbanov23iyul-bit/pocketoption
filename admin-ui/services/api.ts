import type {
  AdminSession,
  AdminStore,
  ChartSeriesPoint,
} from "../types/admin";
let latest: AdminStore;
let queue = Promise.resolve();
async function request(path: string, body?: object) {
  const response = await fetch(
    "/api/admin" + path,
    body
      ? {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(body),
        }
      : { cache: "no-store" },
  );
  const result = await response.json();
  if (!response.ok) {
    if (response.status === 401 && path === "") location.reload();
    throw Error(result.error || "Bağlantı xətası");
  }
  return result;
}
function fetchStore(body?: object): Promise<AdminStore> {
  const task = queue.then(async () => {
    const result = await request("", body).catch((err) => {
      if (
        err instanceof TypeError &&
        !(body as any)?.op?.startsWith("telegram.")
      )
        return request("", body);
      throw err;
    });
    if (latest)
      for (const k of Object.keys(result))
        if (JSON.stringify(result[k]) === JSON.stringify((latest as any)[k]))
          result[k] = (latest as any)[k];
    latest = result;
    return latest;
  });
  queue = task.then(
    () => {},
    () => {},
  );
  return task;
}
function methods(
  group: string,
  names: string[],
): Record<string, (...args: any[]) => Promise<any>> {
  return Object.fromEntries(
    names.map((name) => [
      name,
      async (...args: any[]) => {
        const op = group + "." + name;
        const wrapped =
          ["deposits", "withdrawals", "balances"].includes(group) ||
          name === "sendTestSignal";
        try {
          const store = await fetchStore({
            op,
            args,
            key: crypto.randomUUID(),
          });
          return wrapped
            ? {
                store,
                ok:
                  name !== "sendTestSignal" ||
                  store.telegram.signalHistory[0]?.deliveryStatus === "Uğurlu",
              }
            : store;
        } catch (e) {
          const error = (e as Error).message;
          if (wrapped) return { store: latest, ok: false, error };
          window.dispatchEvent(new CustomEvent("qt-error", { detail: error }));
          throw e;
        }
      },
    ]),
  );
}
function session(username: string): AdminSession {
  return {
    username,
    roleLabel: "Administrator",
    loggedInAt: new Date().toISOString(),
    tokenPreview: "HttpOnly",
  };
}
export const adminApi = {
  auth: {
    getRememberedUsername: () => localStorage.getItem("qt-admin-name") || "",
    async current() {
      const { user } = await request("/auth");
      return user?.admin ? session(user.name) : null;
    },
    async login(p: {
      username: string;
      password: string;
      rememberMe: boolean;
    }) {
      try {
        await request("/auth", {
          action: "admin",
          username: p.username,
          password: p.password,
        });
        localStorage.setItem("qt-admin-name", p.rememberMe ? p.username : "");
        return { ok: true, session: session(p.username), error: "" };
      } catch (e) {
        return { ok: false, session: null, error: (e as Error).message };
      }
    },
    async logout(username: string) {
      await request("/auth", { action: "logout" });
    },
  },
  store: {
    getAll: () => fetchStore(),
    getChartSeries(period: string, store: AdminStore): ChartSeriesPoint[] {
      const size = period === "monthly" ? 30 : period === "weekly" ? 7 : 1;
      const end = Math.floor((Date.now() + 14400000) / 86400000) + 1;
      return Array.from({ length: 7 }, (_, i) => {
        const start = (end - (7 - i) * size) * 86400000;
        const inside = (ts: string) => {
          const t = Date.parse(ts.replace(" ", "T") + "Z");
          return t >= start && t < start + size * 86400000;
        };
        const sum = (xs: AdminStore["deposits"] | AdminStore["withdrawals"]) =>
          xs
            .filter(
              (x) =>
                x.status === "Təsdiqləndi" &&
                inside(x.processedAt || x.createdAt),
            )
            .reduce((n, x) => n + x.amount, 0);
        return {
          label: new Date(start).toISOString().slice(5, 10),
          deposits: sum(store.deposits),
          withdrawals: sum(store.withdrawals),
          tradesCount: store.trades.filter((x) => inside(x.openedAt)).length,
        };
      });
    },
  },
  accounts: methods("accounts", ["updateStatus", "terminateSession"]),
  deposits: methods("deposits", ["approve", "reject"]),
  withdrawals: methods("withdrawals", ["approve", "reject"]),
  balances: methods("balances", ["adjust"]),
  otcAssets: methods("otcAssets", ["save", "toggleActive"]),
  telegram: methods("telegram", [
    "health",
    "options",
    "toggleConnection",
    "updateSettings",
    "addAuthorizedAccount",
    "removeAuthorizedAccount",
    "sendTestSignal",
  ]),
  promocodes: methods("promocodes", ["create", "toggle"]),
  cashback: methods("cashback", ["approve"]),
  notifications: methods("notifications", ["markAsRead", "markAllAsRead"]),
  settings: methods("settings", ["update"]),
};
