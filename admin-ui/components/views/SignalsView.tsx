import { durationLabel } from "../ScenarioPanel";
import React, { useMemo, useState } from "react";
import { Radio, Send } from "lucide-react";
import type {
  OtcAsset,
  SignalHistoryItem,
  TradeDirection,
} from "../../types/admin";
import { StatusText } from "../ui/StatusText";

interface SignalsViewProps {
  durations: number[];
  history: SignalHistoryItem[];
  otcAssets: OtcAsset[];
  onSendTestSignal: (params: {
    asset: string;
    direction: TradeDirection;
    duration: string;
    note: string;
    simulateFailure?: boolean;
  }) => Promise<{ ok: boolean }>;
}

export const SignalsView: React.FC<SignalsViewProps> = ({
  durations,
  history,
  otcAssets,
  onSendTestSignal,
}) => {
  const [filter, setFilter] = useState<"Hamısı" | "Uğurlu" | "Uğursuz">(
    "Hamısı",
  );
  const [asset, setAsset] = useState(otcAssets[0]?.symbol || "EUR/USD OTC");
  const [direction, setDirection] = useState<TradeDirection>("Yuxarı");
  const [duration, setDuration] = useState(durationLabel(durations[0]));
  const [simulateFailure, setSimulateFailure] = useState(false);

  const filtered = useMemo(
    () =>
      history.filter((h) => filter === "Hamısı" || h.deliveryStatus === filter),
    [history, filter],
  );

  const handleDispatch = async (e: React.FormEvent) => {
    e.preventDefault();
    await onSendTestSignal({
      asset,
      direction,
      duration,
      note: simulateFailure
        ? "Simulyasiya edilmiş xəta testi"
        : "Test siqnalları panelindən göndərildi",
      simulateFailure,
    });
  };

  return (
    <div className="space-y-6">
      {/* Quick Signal Builder */}
      <div className="bg-[#0B1221] border border-slate-800/80 rounded-xl p-5 sm:p-6">
        <div className="flex items-center gap-2 mb-4">
          <Radio className="w-4 h-4 text-blue-400" />
          <h2 className="text-base font-semibold text-white">
            Telegram test siqnalı · mesaj kanala göndərilir
          </h2>
        </div>

        <form
          onSubmit={handleDispatch}
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 items-end"
        >
          <div>
            <label className="block text-xs text-slate-400 mb-1.5">
              OTC Aktiv
            </label>
            <select
              value={asset}
              onChange={(e) => setAsset(e.target.value)}
              className="w-full px-3 py-2 rounded-lg bg-[#070B14] border border-slate-800 text-sm text-white"
            >
              {otcAssets.map((a) => (
                <option key={a.id} value={a.symbol}>
                  {a.symbol}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs text-slate-400 mb-1.5">
              İstiqamət
            </label>
            <select
              value={direction}
              onChange={(e) => setDirection(e.target.value as TradeDirection)}
              className="w-full px-3 py-2 rounded-lg bg-[#070B14] border border-slate-800 text-sm text-white"
            >
              <option value="Yuxarı">Yuxarı (CALL)</option>
              <option value="Aşağı">Aşağı (PUT)</option>
            </select>
          </div>

          <div>
            <label className="block text-xs text-slate-400 mb-1.5">
              Müddət
            </label>
            <select
              value={duration}
              onChange={(e) => setDuration(e.target.value)}
              className="w-full px-3 py-2 rounded-lg bg-[#070B14] border border-slate-800 text-sm text-white"
            >
              {durations.map((x) => (
                <option key={x}>{durationLabel(x)}</option>
              ))}
            </select>
          </div>

          <label className="flex items-center gap-2 text-xs text-slate-300 py-2.5 cursor-pointer">
            <input
              type="checkbox"
              checked={simulateFailure}
              onChange={(e) => setSimulateFailure(e.target.checked)}
              className="w-4 h-4 rounded border-slate-700 bg-[#070B14] text-blue-600"
            />
            <span>Xəta ssenarisi test et</span>
          </label>

          <button
            type="submit"
            className="inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-lg bg-blue-600 hover:bg-blue-500 text-xs font-semibold text-white transition-colors cursor-pointer"
          >
            <Send className="w-3.5 h-3.5" />
            <span>Siqnalı yayımla</span>
          </button>
        </form>
      </div>

      {/* Signal Delivery Log */}
      <div className="bg-[#0B1221] border border-slate-800/80 rounded-xl overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-800/80 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <h3 className="text-sm font-semibold text-white">
            Göndərilmiş test siqnalları ({filtered.length})
          </h3>
          <div className="flex items-center gap-1 p-1 bg-[#070B14] border border-slate-800 rounded-lg self-start">
            {(["Hamısı", "Uğurlu", "Uğursuz"] as const).map((f) => (
              <button
                key={f}
                type="button"
                onClick={() => setFilter(f)}
                className={`px-3 py-1 rounded-md text-xs font-medium cursor-pointer ${
                  filter === f
                    ? "bg-blue-600 text-white"
                    : "text-slate-400 hover:text-white"
                }`}
              >
                {f}
              </button>
            ))}
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-800/80 text-xs text-slate-400 bg-[#080D1A]">
                <th className="py-3 px-4 font-medium">Siqnal ID</th>
                <th className="py-3 px-4 font-medium">Aktiv</th>
                <th className="py-3 px-4 font-medium">İstiqamət</th>
                <th className="py-3 px-4 font-medium">Müddət</th>
                <th className="py-3 px-4 font-medium">Kanal</th>
                <th className="py-3 px-4 font-medium">Qeyd</th>
                <th className="py-3 px-4 font-medium">Çatdırılma</th>
                <th className="py-3 px-4 font-medium">Tarix</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60 text-xs">
              {filtered.map((sig) => (
                <tr key={sig.id} className="hover:bg-slate-800/30">
                  <td className="py-3 px-4 font-mono text-white">{sig.id}</td>
                  <td className="py-3 px-4 font-medium text-white">
                    {sig.asset}
                  </td>
                  <td className="py-3 px-4">
                    <StatusText status={sig.direction} />
                  </td>
                  <td className="py-3 px-4 text-slate-300">{sig.duration}</td>
                  <td className="py-3 px-4 font-mono text-slate-400">
                    {sig.channel}
                  </td>
                  <td className="py-3 px-4 text-slate-300">
                    {sig.note || "-"}
                  </td>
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
  );
};
