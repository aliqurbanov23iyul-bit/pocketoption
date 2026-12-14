export let current: any = {};
export let skew = 0;
export async function api(op: string, body: any = {}) {
  const r = await fetch("/api/qt", {
    method: "POST",
    headers: { "Content-Type": "application/json", "X-QT": "1" },
    body: JSON.stringify({ key: crypto.randomUUID(), ...body, op }),
  });
  const data = await r.json();
  if (!r.ok) {
    if (r.status === 401 && current.user) location.reload();
    throw Error(data.error);
  }
  return data;
}
let seq = 0;
export async function refresh() {
  const i = ++seq,
    t = performance.now(),
    d = await api("state");
  if (i !== seq) return;
  if (current.user && current.user.id !== d.user?.id) {
    location.reload();
    return;
  }
  current = d;
  if (d.now)
    skew = d.now - performance.timeOrigin - (performance.now() + t) / 2;
  window.dispatchEvent(new Event("qt-state"));
}
export async function act(op: string, body: any = {}) {
  try {
    const d = await api(op, body);
    if (["logout", "password"].includes(op)) {
      location.assign("/giris.html");
      return;
    }
    await refresh();
    window.dispatchEvent(new Event("qt-finance"));
    return d;
  } catch (e) {
    alert((e as Error).message);
  }
}
export const status: any = {
  approved: "Təsdiqləndi",
  pending: "Gözləyir",
  cancelled: "Ləğv edildi",
  rejected: "Rədd edildi",
  buy: "Yuxarı",
  sell: "Aşağı",
  win: "Qələbə",
  loss: "Məğlubiyyət",
  neutral: "Bərabər",
};
