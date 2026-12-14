import React, { useMemo, useState } from 'react';
import { Eye, Search, ShieldBan, ShieldCheck, Trash2, Wallet } from 'lucide-react';
import type { Account, AccountStatus, TradeOperation } from '../../types/admin';
import { filterAccounts, formatCurrency } from '../../utils/adminLogic';
import { SingleFlagIcon } from '../ui/FlagBadge';
import { Modal } from '../ui/Modal';
import { StatusText } from '../ui/StatusText';

interface AccountsViewProps {
  accounts: Account[];
  trades: TradeOperation[];
  onUpdateStatus: (accountId: string, status: AccountStatus) => Promise<void>;
  onTerminateSession: (accountId: string, sessionId: string) => Promise<void>;
  onOpenBalanceForAccount: (accountId: string) => void;
}

export const AccountsView: React.FC<AccountsViewProps> = ({
  accounts,
  trades,
  onUpdateStatus,
  onTerminateSession,
  onOpenBalanceForAccount,
}) => {
  const [query, setQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('Hamısı');
  const [selectedAccountId, setSelectedAccountId] = useState<string | null>(null);
  const [detailTab, setDetailTab] = useState<'finance' | 'trades' | 'sessions'>('finance');

  const filtered = useMemo(
    () => filterAccounts(accounts, query, statusFilter),
    [accounts, query, statusFilter]
  );

  const selectedAccount = useMemo(
    () => accounts.find((a) => a.id === selectedAccountId) || null,
    [accounts, selectedAccountId]
  );

  const selectedAccountTrades = useMemo(
    () => (selectedAccount ? trades.filter((t) => t.accountId === selectedAccount.id) : []),
    [trades, selectedAccount]
  );

  return (
    <div className="space-y-5">
      {/* Search & Status Filter */}
      <div className="bg-[#0B1221] border border-slate-800/80 rounded-xl p-4 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Hesab ID-si və ya e-poçt ilə axtar..."
            aria-label="Hesab axtarışı"
            className="w-full pl-10 pr-4 py-2 rounded-lg bg-[#070B14] border border-slate-800 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-blue-500"
          />
        </div>

        <div className="flex flex-wrap items-center gap-1 p-1 bg-[#070B14] border border-slate-800 rounded-lg">
          {['Hamısı', 'Aktiv', 'Məhdudlaşdırılıb', 'Bloklanıb'].map((st) => (
            <button
              key={st}
              type="button"
              onClick={() => setStatusFilter(st)}
              className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
                statusFilter === st
                  ? 'bg-blue-600 text-white'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              {st}
            </button>
          ))}
        </div>
      </div>

      {/* Accounts Table */}
      <div className="bg-[#0B1221] border border-slate-800/80 rounded-xl overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-800/80 flex items-center justify-between">
          <div>
            <h2 className="text-sm font-semibold text-white">Simulyasiya hesabları</h2>
            <p className="text-xs text-slate-400 mt-0.5">
              Cəmi {filtered.length} test hesabı göstərilir
            </p>
          </div>
        </div>

        {filtered.length === 0 ? (
          <div className="p-10 text-center">
            <p className="text-sm text-slate-300 font-medium">Axtarışa uyğun hesab tapılmadı</p>
            <p className="text-xs text-slate-500 mt-1">
              Hesab ID-si və ya e-poçt filtrini sıfırlayıb yenidən yoxlayın.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-800/80 text-xs text-slate-400 bg-[#080D1A]">
                  <th className="py-3 px-4 font-medium whitespace-nowrap">Hesab ID-si</th>
                  <th className="py-3 px-4 font-medium whitespace-nowrap">E-poçt</th>
                  <th className="py-3 px-4 font-medium whitespace-nowrap">Qeydiyyat tarixi</th>
                  <th className="py-3 px-4 font-medium whitespace-nowrap text-right">Virtual balans</th>
                  <th className="py-3 px-4 font-medium whitespace-nowrap text-right">Demo balans</th>
                  <th className="py-3 px-4 font-medium whitespace-nowrap">Son giriş</th>
                  <th className="py-3 px-4 font-medium whitespace-nowrap">Hesab statusu</th>
                  <th className="py-3 px-4 font-medium whitespace-nowrap text-right">Əməliyyatlar</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60 text-sm">
                {filtered.map((acc) => (
                  <tr key={acc.id} className="hover:bg-slate-800/30 transition-colors">
                    <td className="py-3 px-4 font-mono text-xs text-blue-400 font-medium whitespace-nowrap">
                      <div className="inline-flex items-center gap-2">
                        <SingleFlagIcon code={acc.countryCode} size={16} />
                        <span>{acc.id}</span>
                      </div>
                    </td>
                    <td className="py-3 px-4 text-slate-200 whitespace-nowrap">
                      <div>{acc.email}</div>
                      <div className="text-xs text-slate-500">{acc.fullName}</div>
                    </td>
                    <td className="py-3 px-4 font-mono tabular-nums text-xs text-slate-400 whitespace-nowrap">
                      {acc.registeredAt}
                    </td>
                    <td className="py-3 px-4 font-mono tabular-nums text-right font-medium text-white whitespace-nowrap">
                      {formatCurrency(acc.virtualBalance, 'AZN')}
                    </td>
                    <td className="py-3 px-4 font-mono tabular-nums text-right text-slate-300 whitespace-nowrap">
                      {formatCurrency(acc.demoBalance, 'AZN')}
                    </td>
                    <td className="py-3 px-4 font-mono tabular-nums text-xs text-slate-400 whitespace-nowrap">
                      {acc.lastLogin}
                    </td>
                    <td className="py-3 px-4 whitespace-nowrap">
                      <StatusText status={acc.status} />
                    </td>
                    <td className="py-3 px-4 text-right whitespace-nowrap">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => {
                            setSelectedAccountId(acc.id);
                            setDetailTab('finance');
                          }}
                          className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs font-medium text-slate-200 transition-colors cursor-pointer"
                        >
                          <Eye className="w-3.5 h-3.5" />
                          <span>Detallar</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => onOpenBalanceForAccount(acc.id)}
                          aria-label={`${acc.id} balansını idarə et`}
                          className="p-1.5 rounded-lg bg-blue-600/15 hover:bg-blue-600/30 text-blue-400 transition-colors cursor-pointer"
                        >
                          <Wallet className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Account Detail Modal */}
      <Modal
        open={Boolean(selectedAccount)}
        onClose={() => setSelectedAccountId(null)}
        title={selectedAccount ? `${selectedAccount.id} — Hesab detalları` : ''}
        subtitle={selectedAccount ? `${selectedAccount.fullName} · ${selectedAccount.email}` : undefined}
        maxWidthClass="max-w-3xl"
      >
        {selectedAccount && (
          <div className="space-y-5">
            {/* Balance & Status Summary */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="p-4 rounded-lg bg-[#070B14] border border-slate-800/80">
                <p className="text-xs text-slate-400">Virtual balans (Test)</p>
                <p className="text-lg font-semibold font-mono tabular-nums text-white mt-1">
                  {formatCurrency(selectedAccount.virtualBalance, 'AZN')}
                </p>
              </div>
              <div className="p-4 rounded-lg bg-[#070B14] border border-slate-800/80">
                <p className="text-xs text-slate-400">Demo balans</p>
                <p className="text-lg font-semibold font-mono tabular-nums text-slate-200 mt-1">
                  {formatCurrency(selectedAccount.demoBalance, 'AZN')}
                </p>
              </div>
              <div className="p-4 rounded-lg bg-[#070B14] border border-slate-800/80">
                <p className="text-xs text-slate-400">Hesab statusu</p>
                <div className="mt-1.5 flex items-center justify-between gap-2">
                  <StatusText status={selectedAccount.status} />
                  {selectedAccount.status === 'Aktiv' ? (
                    <button
                      type="button"
                      onClick={() => onUpdateStatus(selectedAccount.id, 'Bloklanıb')}
                      className="inline-flex items-center gap-1 text-xs text-rose-400 hover:text-rose-300 font-medium cursor-pointer"
                    >
                      <ShieldBan className="w-3.5 h-3.5" />
                      Blokla
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => onUpdateStatus(selectedAccount.id, 'Aktiv')}
                      className="inline-flex items-center gap-1 text-xs text-emerald-400 hover:text-emerald-300 font-medium cursor-pointer"
                    >
                      <ShieldCheck className="w-3.5 h-3.5" />
                      Aktivləşdir
                    </button>
                  )}
                </div>
              </div>
            </div>

            {/* Detail Tabs */}
            <div className="flex items-center gap-1 p-1 bg-[#070B14] border border-slate-800 rounded-lg w-fit">
              <button
                type="button"
                onClick={() => setDetailTab('finance')}
                className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors cursor-pointer ${
                  detailTab === 'finance' ? 'bg-blue-600 text-white' : 'text-slate-400 hover:text-white'
                }`}
              >
                Maliyyə tarixçəsi ({selectedAccount.financeHistory.length})
              </button>
              <button
                type="button"
                onClick={() => setDetailTab('trades')}
                className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors cursor-pointer ${
                  detailTab === 'trades' ? 'bg-blue-600 text-white' : 'text-slate-400 hover:text-white'
                }`}
              >
                Əməliyyat tarixçəsi ({selectedAccountTrades.length})
              </button>
              <button
                type="button"
                onClick={() => setDetailTab('sessions')}
                className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors cursor-pointer ${
                  detailTab === 'sessions' ? 'bg-blue-600 text-white' : 'text-slate-400 hover:text-white'
                }`}
              >
                Aktiv sessiyalar ({selectedAccount.sessions.length})
              </button>
            </div>

            {detailTab === 'finance' && (
              <div className="border border-slate-800/80 rounded-lg divide-y divide-slate-800/60">
                {selectedAccount.financeHistory.length === 0 ? (
                  <p className="p-6 text-xs text-slate-400 text-center">
                    Bu test hesabı üçün maliyyə qeydi yoxdur.
                  </p>
                ) : (
                  selectedAccount.financeHistory.map((item) => (
                    <div key={item.id} className="p-3.5 flex items-center justify-between gap-4">
                      <div>
                        <p className="text-xs font-medium text-white">
                          {item.type} · <span className="font-mono text-slate-400">{item.id}</span>
                        </p>
                        <p className="text-xs text-slate-400 mt-0.5">{item.description}</p>
                        <p className="text-[11px] font-mono text-slate-500 mt-0.5">{item.timestamp}</p>
                      </div>
                      <div className="text-right shrink-0">
                        <p
                          className={`text-sm font-semibold font-mono tabular-nums ${
                            item.amount >= 0 ? 'text-emerald-400' : 'text-rose-400'
                          }`}
                        >
                          {item.amount >= 0 ? '+' : ''}
                          {formatCurrency(item.amount, item.currency)}
                        </p>
                        <div className="mt-0.5 flex justify-end">
                          <StatusText status={item.status} />
                        </div>
                      </div>
                    </div>
                  ))
                )}
              </div>
            )}

            {detailTab === 'trades' && (
              <div className="border border-slate-800/80 rounded-lg divide-y divide-slate-800/60">
                {selectedAccountTrades.length === 0 ? (
                  <p className="p-6 text-xs text-slate-400 text-center">
                    Bu hesab üzrə ticarət əməliyyatı tapılmadı.
                  </p>
                ) : (
                  selectedAccountTrades.map((tr) => (
                    <div key={tr.id} className="p-3.5 flex items-center justify-between gap-4">
                      <div>
                        <p className="text-xs font-medium text-white">
                          {tr.asset} · <span className="font-mono text-slate-400">{tr.id}</span>
                        </p>
                        <p className="text-xs text-slate-400 mt-0.5">
                          Müddət: {tr.durationLabel} · Məbləğ: {formatCurrency(tr.amount)}
                        </p>
                        <p className="text-[11px] font-mono text-slate-500 mt-0.5">{tr.openedAt}</p>
                      </div>
                      <div className="text-right">
                        <StatusText status={tr.status} />
                        <p
                          className={`text-xs font-mono tabular-nums mt-1 ${
                            tr.pnl >= 0 ? 'text-emerald-400' : 'text-rose-400'
                          }`}
                        >
                          {tr.pnl >= 0 ? '+' : ''}
                          {formatCurrency(tr.pnl)}
                        </p>
                      </div>
                    </div>
                  ))
                )}
              </div>
            )}

            {detailTab === 'sessions' && (
              <div className="border border-slate-800/80 rounded-lg divide-y divide-slate-800/60">
                {selectedAccount.sessions.length === 0 ? (
                  <p className="p-6 text-xs text-slate-400 text-center">
                    Aktiv sessiya mövcud deyil.
                  </p>
                ) : (
                  selectedAccount.sessions.map((ses) => (
                    <div key={ses.id} className="p-3.5 flex items-center justify-between gap-4">
                      <div>
                        <p className="text-xs font-medium text-white">
                          {ses.device}{' '}
                          {ses.current && <span className="text-blue-400">(Cari sessiya)</span>}
                        </p>
                        <p className="text-xs text-slate-400 font-mono mt-0.5">
                          {ses.ip} · {ses.location}
                        </p>
                        <p className="text-[11px] text-slate-500 font-mono mt-0.5">
                          Başlama: {ses.startedAt}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => onTerminateSession(selectedAccount.id, ses.id)}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-rose-950/40 hover:bg-rose-900/50 border border-rose-500/30 text-xs text-rose-300 font-medium transition-colors cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        <span>Sessiyanı bitir</span>
                      </button>
                    </div>
                  ))
                )}
              </div>
            )}
          </div>
        )}
      </Modal>
    </div>
  );
};
