import { ScenarioPanel, durationLabel, type Options } from "../ScenarioPanel";
import { Broadcast } from "../Broadcast";
import React, { useState } from "react";
import { Bot, Plus, Power, Send, Trash2 } from "lucide-react";
import type {
  OtcAsset,
  TelegramBotState,
  TradeDirection,
} from "../../types/admin";
import { StatusText } from "../ui/StatusText";

interface TelegramBotViewProps {
  telegram: TelegramBotState;
  otcAssets: OtcAsset[];
  onHealth: () => Promise<void>;
  onOptions: (s: Options) => Promise<void>;
  onToggleConnection: () => Promise<void>;
  onUpdateSettings: (patch: {
    channelId: string;
    autoDispatch: boolean;
    defaultAsset: string;
    defaultDuration: string;
  }) => Promise<void>;
  onAddAuthorized: (
    telegramId: string,
    username: string,
    role: "Baş Admin" | "Siqnal Operatoru",
  ) => Promise<void>;
  onRemoveAuthorized: (id: string) => Promise<void>;
  onSendTestSignal: (params: {
    asset: string;
    direction: TradeDirection;
    duration: string;
    note: string;
  }) => Promise<{ ok: boolean }>;
}

export const TelegramBotView: React.FC<TelegramBotViewProps> = ({
  telegram,
  otcAssets,
  onHealth,
  onOptions,
  onToggleConnection,
  onUpdateSettings,
  onAddAuthorized,
  onRemoveAuthorized,
  onSendTestSignal,
}) => {
  const [channelId, setChannelId] = useState(telegram.channelId);
  const [autoDispatch, setAutoDispatch] = useState(telegram.autoDispatch);
  const [defaultAsset, setDefaultAsset] = useState(telegram.defaultAsset);
  const [defaultDuration, setDefaultDuration] = useState(
    telegram.report?.settings.durations
      .map(durationLabel)
      .find((x) => x === telegram.defaultDuration) ||
      durationLabel(telegram.report?.settings.durations[0] || 60),
  );

  const [signalAsset, setSignalAsset] = useState(telegram.defaultAsset);
  const [signalDirection, setSignalDirection] =
    useState<TradeDirection>("Yuxarı");
  const [signalDuration, setSignalDuration] = useState(
    telegram.report?.settings.durations
      .map(durationLabel)
      .find((x) => x === telegram.defaultDuration) ||
      durationLabel(telegram.report?.settings.durations[0] || 60),
  );
  React.useEffect(() => {
    const options =
      telegram.report?.settings.durations.map(durationLabel) || [];
    if (options.length) {
      if (!options.includes(signalDuration)) setSignalDuration(options[0]);
      if (!options.includes(defaultDuration)) setDefaultDuration(options[0]);
    }
  }, [telegram.report?.settings.durations.join()]);
  const [signalNote, setSignalNote] = useState("");
  const [sendingSignal, setSendingSignal] = useState(false);

  const [newTgId, setNewTgId] = useState("");
  const [newTgUser, setNewTgUser] = useState("");
  const [newTgRole, setNewTgRole] = useState<"Baş Admin" | "Siqnal Operatoru">(
    "Siqnal Operatoru",
  );

  const handleSendSignal = async (e: React.FormEvent) => {
    e.preventDefault();
    setSendingSignal(true);
    try {
      await onSendTestSignal({
        asset: signalAsset,
        direction: signalDirection,
        duration: signalDuration,
        note: signalNote,
      });
      setSignalNote("");
    } finally {
      setSendingSignal(false);
    }
  };

  const handleAddAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTgId.trim() || !newTgUser.trim()) return;
    await onAddAuthorized(newTgId, newTgUser, newTgRole);
    setNewTgId("");
    setNewTgUser("");
  };

  return (
    <div className="space-y-6">
      {/* Top Status & KPIs */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <div className="bg-[#0B1221] border border-slate-800/80 rounded-xl p-5 flex items-center justify-between gap-3">
          <div>
            <span className="text-xs text-slate-400 block">
              Bot bağlantı vəziyyəti
            </span>
            <div className="mt-1.5">
              <StatusText
                status={telegram.connected ? "Qoşulub" : "Dayandırılıb"}
              />
            </div>
            <span className="text-xs font-mono text-slate-500 mt-1 block">
              {telegram.botUsername}
            </span>
          </div>
          <button
            type="button"
            onClick={onToggleConnection}
            className={`p-2.5 rounded-lg transition-colors cursor-pointer ${
              telegram.connected
                ? "bg-emerald-600/20 text-emerald-400 hover:bg-emerald-600/30"
                : "bg-rose-600/20 text-rose-400 hover:bg-rose-600/30"
            }`}
            aria-label="Bot bağlantısını dəyiş"
          >
            <Power className="w-4 h-4" />
          </button>
        </div>

        <div className="bg-[#0B1221] border border-slate-800/80 rounded-xl p-5">
          <span className="text-xs text-slate-400 block">
            Göndərilən test siqnalları
          </span>
          <span className="text-2xl font-semibold font-mono tabular-nums text-white mt-1.5 block">
            {telegram.totalSent}
          </span>
          <span className="text-xs text-slate-500 mt-1 block">
            Ümumi simulyasiya göndərişi
          </span>
        </div>

        <div className="bg-[#0B1221] border border-slate-800/80 rounded-xl p-5">
          <span className="text-xs text-slate-400 block">Uğurlu testlər</span>
          <span className="text-2xl font-semibold font-mono tabular-nums text-emerald-400 mt-1.5 block">
            {telegram.successfulSent}
          </span>
          <span className="text-xs text-slate-500 mt-1 block">
            Telegram API təsdiqli
          </span>
        </div>

        <div className="bg-[#0B1221] border border-slate-800/80 rounded-xl p-5">
          <span className="text-xs text-slate-400 block">Uğursuz testlər</span>
          <span className="text-2xl font-semibold font-mono tabular-nums text-rose-400 mt-1.5 block">
            {telegram.failedSent}
          </span>
          <span className="text-xs text-slate-500 mt-1 block">
            Limit / bağlantı xətaları
          </span>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-3 text-sm text-slate-400">
        <button
          onClick={onHealth}
          className="bg-blue-600 rounded-lg text-white px-3 py-2"
        >
          Bağlantını yoxla
        </button>
        {telegram.health && (
          <span>
            {telegram.health.checked} ·{" "}
            {telegram.health.ok
              ? "Telegram aktiv · Webhook " +
                (telegram.health.hook ? "aktiv" : "yoxdur") +
                " · Düymələr " +
                (telegram.health.buttons ? "aktiv" : "bağlı") +
                " · Növbə " +
                telegram.health.pending
              : "Bağlantı alınmadı"}
          </span>
        )}
      </div>
      {telegram.report && (
        <ScenarioPanel data={telegram.report} save={onOptions} />
      )}
      <Broadcast
        count={telegram.subscribers || 0}
        connected={telegram.connected}
      />
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Test Signal Sender */}
        <div className="bg-[#0B1221] border border-slate-800/80 rounded-xl p-5 sm:p-6">
          <div className="flex items-center gap-2 mb-4">
            <Send className="w-4 h-4 text-blue-400" />
            <h2 className="text-base font-semibold text-white">
              Test mesajı və siqnal göndər
            </h2>
          </div>

          <form onSubmit={handleSendSignal} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1.5">
                  Aktiv seçimi
                </label>
                <select
                  value={signalAsset}
                  onChange={(e) => setSignalAsset(e.target.value)}
                  className="w-full px-3.5 py-2 rounded-lg bg-[#070B14] border border-slate-800 text-sm text-white focus:outline-none focus:border-blue-500"
                >
                  {otcAssets.map((a) => (
                    <option key={a.id} value={a.symbol}>
                      {a.symbol} ({a.payoutPercent}%)
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1.5">
                  Əməliyyat müddəti
                </label>
                <select
                  value={signalDuration}
                  onChange={(e) => setSignalDuration(e.target.value)}
                  className="w-full px-3.5 py-2 rounded-lg bg-[#070B14] border border-slate-800 text-sm text-white focus:outline-none focus:border-blue-500"
                >
                  {(telegram.report?.settings.durations || [60]).map((x) => (
                    <option key={x} value={durationLabel(x)}>
                      {durationLabel(x)}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1.5">
                Siqnal istiqaməti
              </label>
              <div className="grid grid-cols-2 gap-1 p-1 bg-[#070B14] border border-slate-800 rounded-lg">
                <button
                  type="button"
                  onClick={() => setSignalDirection("Yuxarı")}
                  className={`py-2 rounded-md text-xs font-medium transition-colors cursor-pointer ${
                    signalDirection === "Yuxarı"
                      ? "bg-emerald-600 text-white"
                      : "text-slate-400 hover:text-white"
                  }`}
                >
                  Yuxarı (CALL)
                </button>
                <button
                  type="button"
                  onClick={() => setSignalDirection("Aşağı")}
                  className={`py-2 rounded-md text-xs font-medium transition-colors cursor-pointer ${
                    signalDirection === "Aşağı"
                      ? "bg-rose-600 text-white"
                      : "text-slate-400 hover:text-white"
                  }`}
                >
                  Aşağı (PUT)
                </button>
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1.5">
                Test mesaj qeydi
              </label>
              <input
                type="text"
                value={signalNote}
                onChange={(e) => setSignalNote(e.target.value)}
                placeholder="Məs: Axşam sessiyası test siqnalı..."
                className="w-full px-3.5 py-2 rounded-lg bg-[#070B14] border border-slate-800 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-blue-500"
              />
            </div>

            <div className="p-3 rounded-lg bg-[#070B14] border border-slate-800 text-xs font-mono text-slate-300">
              Önizləmə: [QT TEST] {signalAsset} ·{" "}
              {signalDirection.toUpperCase()} · {signalDuration}
            </div>

            <button
              type="submit"
              disabled={sendingSignal}
              className="w-full py-2.5 px-4 rounded-lg bg-blue-600 hover:bg-blue-500 disabled:opacity-60 text-xs font-semibold text-white transition-colors cursor-pointer"
            >
              {sendingSignal ? "Göndərilir..." : "Test siqnalı göndər"}
            </button>
          </form>
        </div>

        {/* Bot Settings */}
        <div className="bg-[#0B1221] border border-slate-800/80 rounded-xl p-5 sm:p-6">
          <div className="flex items-center gap-2 mb-4">
            <Bot className="w-4 h-4 text-blue-400" />
            <h2 className="text-base font-semibold text-white">
              Bot tənzimləmələri
            </h2>
          </div>

          <div className="space-y-4">
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1.5">
                Bot Token (maskalanmış)
              </label>
              <input
                type="text"
                readOnly
                value={telegram.maskedToken}
                className="w-full px-3.5 py-2 rounded-lg bg-[#070B14] border border-slate-800 text-sm font-mono text-slate-400"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1.5">
                Hədəf kanal / qrup ID · göndəriş Telegram-a çatır
              </label>
              <input
                type="text"
                value={channelId}
                onChange={(e) => setChannelId(e.target.value)}
                className="w-full px-3.5 py-2 rounded-lg bg-[#070B14] border border-slate-800 text-sm font-mono text-white focus:outline-none focus:border-blue-500"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1.5">
                  Standart aktiv
                </label>
                <select
                  value={defaultAsset}
                  onChange={(e) => setDefaultAsset(e.target.value)}
                  className="w-full px-3.5 py-2 rounded-lg bg-[#070B14] border border-slate-800 text-sm text-white focus:outline-none focus:border-blue-500"
                >
                  {otcAssets.map((a) => (
                    <option key={a.id} value={a.symbol}>
                      {a.symbol}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1.5">
                  Standart müddət
                </label>
                <select
                  value={defaultDuration}
                  onChange={(e) => setDefaultDuration(e.target.value)}
                  className="w-full px-3.5 py-2 rounded-lg bg-[#070B14] border border-slate-800 text-sm text-white focus:outline-none focus:border-blue-500"
                >
                  {(telegram.report?.settings.durations || [60]).map((x) => (
                    <option key={x} value={durationLabel(x)}>
                      {durationLabel(x)}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <label className="inline-flex items-center gap-2.5 text-xs text-slate-300 cursor-pointer pt-1">
              <input
                type="checkbox"
                disabled
                checked={autoDispatch}
                onChange={(e) => setAutoDispatch(e.target.checked)}
                className="w-4 h-4 rounded border-slate-700 bg-[#070B14] text-blue-600"
              />
              <span>Avtomatik yayım bağlıdır · yalnız əl ilə test</span>
            </label>

            <button
              type="button"
              onClick={() =>
                onUpdateSettings({
                  channelId,
                  autoDispatch,
                  defaultAsset,
                  defaultDuration,
                })
              }
              className="w-full py-2.5 px-4 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-white transition-colors cursor-pointer"
            >
              Bot tənzimləmələrini yadda saxla
            </button>
          </div>
        </div>
      </div>

      {/* Authorized Accounts & Signal History */}
      <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
        <div className="lg:col-span-2 bg-[#0B1221] border border-slate-800/80 rounded-xl p-5 space-y-4">
          <h3 className="text-sm font-semibold text-white">
            Səlahiyyətli Telegram hesabları
          </h3>

          <form onSubmit={handleAddAuth} className="space-y-2.5">
            <div className="grid grid-cols-2 gap-2">
              <input
                type="text"
                value={newTgId}
                onChange={(e) => setNewTgId(e.target.value)}
                placeholder="Telegram ID"
                className="px-3 py-2 rounded-lg bg-[#070B14] border border-slate-800 text-xs font-mono text-white placeholder:text-slate-500 focus:outline-none focus:border-blue-500"
              />
              <input
                type="text"
                value={newTgUser}
                onChange={(e) => setNewTgUser(e.target.value)}
                placeholder="@istifadeci"
                className="px-3 py-2 rounded-lg bg-[#070B14] border border-slate-800 text-xs text-white placeholder:text-slate-500 focus:outline-none focus:border-blue-500"
              />
            </div>
            <div className="flex gap-2">
              <select
                value={newTgRole}
                onChange={(e) =>
                  setNewTgRole(
                    e.target.value as "Baş Admin" | "Siqnal Operatoru",
                  )
                }
                className="flex-1 px-3 py-2 rounded-lg bg-[#070B14] border border-slate-800 text-xs text-white"
              >
                <option value="Siqnal Operatoru">Siqnal Operatoru</option>
                <option value="Baş Admin">Baş Admin</option>
              </select>
              <button
                type="submit"
                className="inline-flex items-center gap-1 px-3.5 py-2 rounded-lg bg-blue-600 hover:bg-blue-500 text-xs font-medium text-white cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Əlavə et</span>
              </button>
            </div>
          </form>

          <div className="divide-y divide-slate-800/60 border-t border-slate-800/80 pt-2">
            {telegram.authorizedAccounts.map((acc) => (
              <div
                key={acc.id}
                className="py-3 flex items-center justify-between gap-2"
              >
                <div>
                  <p className="text-xs font-medium text-white">
                    {acc.username}
                  </p>
                  <p className="text-[11px] font-mono text-slate-400">
                    ID: {acc.telegramId} · {acc.role}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => onRemoveAuthorized(acc.id)}
                  aria-label={`${acc.username} hesabını sil`}
                  className="p-1.5 rounded-lg text-slate-400 hover:text-rose-400 hover:bg-rose-950/30 transition-colors cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
          </div>
        </div>

        <div className="lg:col-span-3 bg-[#0B1221] border border-slate-800/80 rounded-xl overflow-hidden">
          <div className="px-5 py-4 border-b border-slate-800/80">
            <h3 className="text-sm font-semibold text-white">
              Siqnal tarixçəsi
            </h3>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-800/80 text-xs text-slate-400 bg-[#080D1A]">
                  <th className="py-2.5 px-4 font-medium">ID</th>
                  <th className="py-2.5 px-4 font-medium">Aktiv</th>
                  <th className="py-2.5 px-4 font-medium">İstiqamət</th>
                  <th className="py-2.5 px-4 font-medium">Müddət</th>
                  <th className="py-2.5 px-4 font-medium">Status</th>
                  <th className="py-2.5 px-4 font-medium">Tarix</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60 text-xs">
                {telegram.signalHistory.map((sig) => (
                  <tr key={sig.id} className="hover:bg-slate-800/30">
                    <td className="py-3 px-4 font-mono text-slate-300">
                      {sig.id}
                    </td>
                    <td className="py-3 px-4 font-medium text-white">
                      {sig.asset}
                    </td>
                    <td className="py-3 px-4">
                      <StatusText status={sig.direction} />
                    </td>
                    <td className="py-3 px-4 text-slate-300">{sig.duration}</td>
                    <td className="py-3 px-4">
                      <StatusText status={sig.deliveryStatus} />
                    </td>
                    <td className="py-3 px-4 font-mono tabular-nums text-slate-400">
                      {sig.sentAt}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
};
