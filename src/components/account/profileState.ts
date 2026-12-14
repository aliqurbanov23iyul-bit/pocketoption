import {current} from '../../session'
import { useState, useEffect } from "react";
import type { SimulatedTrade as Trade } from "../../types/trading";
export const names = ["Demo istifadəçisi", "Xəzər", "Şimal", "Üfüq", "Səma"];
export const languages =
  "English|Русский|Português|Español|Italiano|Polski|Indonesian|Français|Thai|Tiếng Việt|العربية|Malay|中文|Türkçe|日本語|한국어|فارسی|Српски|Română|Hrvatski|हिन्दी|ελληνικά|বাংলা|Українська|Pilipinas|Kiswahili|Кыргызча|Қазақша|Nederlands|Yorùbá|Igbo|Hausa|Afrikaans|Тоҷикӣ|Azərbaycan|Ўзбекча|Հայերեն".split(
    "|",
  );
const defaults = {
  nick: names[0],
  avatar: 0,
  lang: "Azərbaycan",
  zone: 4,
  light: false,
  mode: "AI Trader",
  color: "Standart",
  masked: false,
  muted: true,
  prefs: {
    "Avtomatik aşkarlama": true,
    "Arxa fon şəklini aktivləşdirin": true,
    Analitika: true,
    "Qapalı ticarətin nəticəsi göstərilir": true,
    Balans: true,
  } as Record<string, boolean>,
};
type Settings = typeof defaults;
const key=()=>"qt.profile."+current.user.id;
function read(): Settings {
  try {
    const d = JSON.parse(localStorage.getItem(key()) || "null");
    if (
      !d ||
      typeof d.nick !== "string" ||
      !languages.includes(d.lang) ||
      ![0, 1, 2, 3].includes(d.avatar) ||
      !Number.isInteger(d.zone) ||
      d.zone < -12 ||
      d.zone > 14 ||
      !["Standart", "AI Trader"].includes(d.mode) ||
      !["Standart", "Kontrast"].includes(d.color) ||
      [d.light, d.masked, d.muted].some((x) => typeof x !== "boolean") ||
      !d.prefs ||
      d.prefs.constructor !== Object ||
      Object.values(d.prefs).some((x) => typeof x !== "boolean")
    )
      return defaults;
    return Object.fromEntries(
      Object.keys(defaults).map((k) => [k, d[k]]),
    ) as Settings;
  } catch {
    return defaults;
  }
}
export function useProfile() {
  const [data, set] = useState(()=>({...read(),nick:current.user.nick,avatar:current.user.avatar}));
  useEffect(() => {
    try {
      localStorage.setItem(key(), JSON.stringify(data));
    } catch {}
  }, [data]);
  return {
    ...data,
    patch: (change: Partial<Settings>) =>
      set((prev) => ({ ...prev, ...change })),
    reset: () => set({...defaults,nick:current.user.nick,avatar:current.user.avatar}),
    offset: data.prefs["Avtomatik aşkarlama"]
      ? -new Date().getTimezoneOffset() / 60
      : data.zone,
  };
}
export type ProfileData = ReturnType<typeof useProfile>;
export const localTime = (zone: number, t?: Trade, now = Date.now()) =>
  new Date((t ? performance.timeOrigin + t.deadlineAt : now) + zone * 3600000)
    .toISOString()
    .slice(0, 19)
    .replace("T", " ");
export const net = (t: Trade) =>
  t.outcome === "loss"
    ? -t.amount
    : t.outcome === "win"
      ? (t.profitAmount ?? 0)
      : 0;
export function totals(rows: Trade[]) {
  const count = rows.length,
    wins = rows.filter((t) => t.outcome === "win").length,
    draw = rows.filter((t) => t.outcome === "neutral").length;
  return {
    count,
    wins,
    draw,
    rate: count ? Math.round((wins * 1000) / count) / 10 : 0,
    volume: rows.reduce((a, t) => a + Math.round(t.amount * 100), 0) / 100,
    profit: rows.reduce((a, t) => a + Math.round(net(t) * 100), 0) / 100,
  };
}
export function loyalty(rows: Trade[]) {
  const xp = rows.length * 10,
    level = xp >= 300 ? "Usta" : xp >= 100 ? "Təcrübəli" : "Başlanğıc";
  return {
    xp,
    level,
    next: xp >= 300 ? "Ən yüksək səviyyə" : xp >= 100 ? "Usta" : "Təcrübəli",
    max: xp >= 100 ? 300 : 100,
    awards: [
      rows.length > 0,
      rows.some((t) => t.outcome === "win"),
      rows.length >= 10,
    ],
  };
}
