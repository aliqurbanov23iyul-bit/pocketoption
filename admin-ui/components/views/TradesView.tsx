import React, { useMemo, useState } from 'react';
import { Check, Search, X } from 'lucide-react';
import type { TradeOperation, TradeStatus } from '../../types/admin';
import { formatCurrency } from '../../utils/adminLogic';
import { StatusText } from '../ui/StatusText';

interface TradesViewProps {
  trades: TradeOperation[];

}

export const TradesView: React.FC<TradesViewProps> = ({ trades }) => {
  const [statusFilter, setStatusFilter] = useState<'Hamısı' | TradeStatus>('Hamısı');
  const [query, setQuery] = useState('');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return trades.filter((t) => {
      const matchesStatus = statusFilter === 'Hamısı' || t.status === statusFilter;
      const matchesQuery =
        !q ||
        t.id.toLowerCase().includes(q) ||
        t.accountId.toLowerCase().includes(q) ||
        t.asset.toLowerCase().includes(q);
      return matchesStatus && matchesQuery;
    });
  }, [trades, statusFilter, query]);

  return (
    <div className="space-y-5">
      <div className="bg-[#0B1221] border border-slate-800/80 rounded-xl p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-1 p-1 bg-[#070B14] border border-slate-800 rounded-lg">
          {(['Hamısı', 'Açıq', 'Qazanıldı', 'İtirildi'] as const).map((st) => (
            <button
              key={st}
              type="button"
              onClick={() => setStatusFilter(st)}
              className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
                statusFilter === st ? 'bg-blue-600 text-white' : 'text-slate-400 hover:text-white'
              }`}
            >
              {st}
            </button>
          ))}
        </div>

        <div className="relative w-full lg:w-80">
          <Search className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Əməliyyat ID, Hesab ID və ya aktiv..."
            aria-label="Ticarət əməliyyatı axtarışı"
            className="w-full pl-10 pr-4 py-2 rounded-lg bg-[#070B14] border border-slate-800 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-blue-500"
          />
        </div>
      </div>

      <div className="bg-[#0B1221] border border-slate-800/80 rounded-xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-800/80 text-xs text-slate-400 bg-[#080D1A]">
                <th className="py-3 px-4 font-medium whitespace-nowrap">Əməliyyat ID</th>
                <th className="py-3 px-4 font-medium whitespace-nowrap">Hesab ID</th>
                <th className="py-3 px-4 font-medium whitespace-nowrap">Aktiv</th>
                <th className="py-3 px-4 font-medium whitespace-nowrap">İstiqamət</th>
                <th className="py-3 px-4 font-medium whitespace-nowrap text-right">Məbləğ</th>
                <th className="py-3 px-4 font-medium whitespace-nowrap">Müddət</th>
                <th className="py-3 px-4 font-medium whitespace-nowrap text-right">Açılış / Cari</th>
                <th className="py-3 px-4 font-medium whitespace-nowrap text-right">Sim. P&amp;L</th>
                <th className="py-3 px-4 font-medium whitespace-nowrap">Status</th>
                <th className="py-3 px-4 font-medium whitespace-nowrap text-right">Nəzarət</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60 text-sm">
              {filtered.map((tr) => (
                <tr key={tr.id} className="hover:bg-slate-800/30 transition-colors">
                  <td className="py-3 px-4 font-mono text-xs text-white whitespace-nowrap">{tr.id}</td>
                  <td className="py-3 px-4 font-mono text-xs text-blue-400 whitespace-nowrap">
                    {tr.accountId}
                  </td>
                  <td className="py-3 px-4 text-xs font-medium text-white whitespace-nowrap">
                    {tr.asset}
                  </td>
                  <td className="py-3 px-4 whitespace-nowrap">
                    <StatusText status={tr.direction} />
                  </td>
                  <td className="py-3 px-4 font-mono tabular-nums text-right text-white whitespace-nowrap">
                    {formatCurrency(tr.amount)}
                  </td>
                  <td className="py-3 px-4 text-xs text-slate-300 whitespace-nowrap">
                    {tr.durationLabel} · {tr.payoutPercent}%
                  </td>
                  <td className="py-3 px-4 font-mono tabular-nums text-right text-xs text-slate-300 whitespace-nowrap">
                    {tr.entryPrice} / {tr.currentOrExitPrice}
                  </td>
                  <td
                    className={`py-3 px-4 font-mono tabular-nums text-right font-semibold whitespace-nowrap ${
                      tr.pnl >= 0 ? 'text-emerald-400' : 'text-rose-400'
                    }`}
                  >
                    {tr.pnl >= 0 ? '+' : ''}
                    {formatCurrency(tr.pnl)}
                  </td>
                  <td className="py-3 px-4 whitespace-nowrap">
                    <StatusText status={tr.status} />
                  </td>
                  <td className="py-3 px-4 text-right whitespace-nowrap">
                    <span>{tr.openedAt}</span>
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
