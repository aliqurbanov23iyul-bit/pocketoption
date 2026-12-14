import React, { useEffect, useMemo, useState } from 'react';
import { Minus, Plus, Search, Wallet } from 'lucide-react';
import type { Account } from '../../types/admin';
import { formatCurrency, validateAndComputeBalanceAdjustment } from '../../utils/adminLogic';
import { Modal } from '../ui/Modal';
import { StatusText } from '../ui/StatusText';

interface BalancesViewProps {
  accounts: Account[];
  preselectedAccountId?: string | null;
  onAdjustBalance: (params: {
    accountId: string;
    balanceType: 'virtual' | 'demo';
    operation: 'add' | 'subtract';
    amount: number;
    reason: string;
  }) => Promise<{ ok: boolean; error?: string }>;
}

export const BalancesView: React.FC<BalancesViewProps> = ({
  accounts,
  preselectedAccountId,
  onAdjustBalance,
}) => {
  const [searchId, setSearchId] = useState(preselectedAccountId || accounts[0]?.id || '');
  const [selectedAccountId, setSelectedAccountId] = useState<string>(
    preselectedAccountId || accounts[0]?.id || ''
  );
  const [balanceType, setBalanceType] = useState<'virtual' | 'demo'>('virtual');
  const [operation, setOperation] = useState<'add' | 'subtract'>('add');
  const [amountInput, setAmountInput] = useState('100');
  const [reason, setReason] = useState('');
  const [formError, setFormError] = useState<string | null>(null);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (preselectedAccountId) {
      setSearchId(preselectedAccountId);
      setSelectedAccountId(preselectedAccountId);
    }
  }, [preselectedAccountId]);

  const matchingAccounts = useMemo(() => {
    const q = searchId.trim().toLowerCase();
    if (!q) return accounts;
    return accounts.filter(
      (a) => a.id.toLowerCase().includes(q) || a.email.toLowerCase().includes(q)
    );
  }, [accounts, searchId]);

  const activeAccount = useMemo(
    () => matchingAccounts.find((a) => a.id === selectedAccountId) || matchingAccounts[0] || null,
    [accounts, selectedAccountId, matchingAccounts]
  );

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (matchingAccounts.length > 0) {
      setSelectedAccountId(matchingAccounts[0].id);
      setFormError(null);
    } else {
      setFormError('Bu Hesab ID-si ilə istifadəçi tapılmadı.');
    }
  };

  const handleOpenConfirm = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeAccount) {
      setFormError('Zəhmət olmasa əvvəlcə hesab seçin.');
      return;
    }
    const parsedAmount = Number(amountInput);
    const check = validateAndComputeBalanceAdjustment({
      account: activeAccount,
      balanceType,
      operation,
      amount: parsedAmount,
      reason,
    });

    if (!check.ok) {
      setFormError(check.error || 'Düzəliş məlumatları yanlışdır.');
      return;
    }

    setFormError(null);
    setConfirmOpen(true);
  };

  const handleApply = async () => {
    if (!activeAccount) return;
    setSubmitting(true);
    try {
      const res = await onAdjustBalance({
        accountId: activeAccount.id,
        balanceType,
        operation,
        amount: Number(amountInput),
        reason,
      });
      if (!res.ok) {
        setFormError(res.error || 'Balans yenilənmədi.');
        setConfirmOpen(false);
        return;
      }
      setConfirmOpen(false);
      setReason('');
    } finally {
      setSubmitting(false);
    }
  };

  const parsedPreviewAmount = Number(amountInput) || 0;
  const currentVal = activeAccount
    ? balanceType === 'virtual'
      ? activeAccount.virtualBalance
      : activeAccount.demoBalance
    : 0;
  const nextPreviewVal =
    operation === 'add' ? currentVal + parsedPreviewAmount : currentVal - parsedPreviewAmount;

  return (
    <div className="space-y-6">
      {/* Search Bar */}
      <div className="bg-[#0B1221] border border-slate-800/80 rounded-xl p-5">
        <form onSubmit={handleSearchSubmit} className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchId}
              onChange={(e) => setSearchId(e.target.value)}
              placeholder="Hesab ID-si daxil edin (məs: QT-10482)..."
              aria-label="Hesab ID-si ilə axtarış"
              className="w-full pl-10 pr-4 py-2.5 rounded-lg bg-[#070B14] border border-slate-800 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-blue-500"
            />
          </div>
          <button
            type="submit"
            className="px-5 py-2.5 rounded-lg bg-blue-600 hover:bg-blue-500 text-xs font-semibold text-white transition-colors whitespace-nowrap cursor-pointer"
          >
            Hesabı tap
          </button>
        </form>

        <div className="mt-3 flex flex-wrap items-center gap-2">
          <span className="text-xs text-slate-400">Sürətli seçim:</span>
          {accounts.slice(0, 5).map((acc) => (
            <button
              key={acc.id}
              type="button"
              onClick={() => {
                setSearchId(acc.id);
                setSelectedAccountId(acc.id);
                setFormError(null);
              }}
              className={`px-2.5 py-1 rounded-md text-xs font-mono transition-colors cursor-pointer ${
                activeAccount?.id === acc.id
                  ? 'bg-blue-600/20 border border-blue-500/40 text-blue-300'
                  : 'bg-[#070B14] border border-slate-800 text-slate-300 hover:border-slate-700'
              }`}
            >
              {acc.id}
            </button>
          ))}
        </div>
      </div>

      {activeAccount ? (
        <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
          {/* Account Current Balances */}
          <div className="lg:col-span-2 bg-[#0B1221] border border-slate-800/80 rounded-xl p-5 space-y-5">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-xs font-mono text-blue-400">{activeAccount.id}</p>
                <h2 className="text-base font-semibold text-white mt-0.5">
                  {activeAccount.fullName}
                </h2>
                <p className="text-xs text-slate-400">{activeAccount.email}</p>
              </div>
              <StatusText status={activeAccount.status} />
            </div>

            <div className="space-y-3">
              <div className="p-4 rounded-lg bg-[#070B14] border border-slate-800/80">
                <div className="flex items-center justify-between text-xs text-slate-400">
                  <span>Mövcud virtual balans (Test)</span>
                  <Wallet className="w-4 h-4 text-blue-400" />
                </div>
                <p className="text-2xl font-semibold font-mono tabular-nums text-white mt-1.5">
                  {formatCurrency(activeAccount.virtualBalance, 'AZN')}
                </p>
              </div>

              <div className="p-4 rounded-lg bg-[#070B14] border border-slate-800/80">
                <span className="text-xs text-slate-400 block">Mövcud demo balans</span>
                <p className="text-xl font-semibold font-mono tabular-nums text-slate-200 mt-1">
                  {formatCurrency(activeAccount.demoBalance, 'AZN')}
                </p>
              </div>
            </div>

            <div className="text-xs text-slate-400 leading-relaxed pt-2 border-t border-slate-800/80">
              Burada edilən bütün dəyişikliklər yalnız test simulyasiya balansına tətbiq olunur və
              sistem tarixçəsində qeyd edilir.</div><div className="max-h-56 overflow-auto text-xs"><strong>Balans tarixçəsi</strong>{activeAccount.financeHistory.filter(x=>x.status==="Tamamlandı").map(x=><div key={x.id} className="border-t border-slate-800 py-2 break-all">{x.timestamp} · {formatCurrency(x.amount)}<br/>{x.description}</div>)}
            </div>
          </div>

          {/* Adjustment Form */}
          <div className="lg:col-span-3 bg-[#0B1221] border border-slate-800/80 rounded-xl p-5 sm:p-6">
            <h3 className="text-base font-semibold text-white mb-1">Test balansı düzəlişi</h3>
            <p className="text-xs text-slate-400 mb-5">
              Balans növünü, əməliyyat istiqamətini və məcburi açıqlamanı daxil edin.
            </p>

            {formError && (
              <div
                role="alert"
                className="mb-4 p-3 rounded-lg bg-rose-950/50 border border-rose-500/30 text-xs text-rose-200"
              >
                {formError}
              </div>
            )}

            <form onSubmit={handleOpenConfirm} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1.5">
                    Balans növü
                  </label>
                  <div className="grid grid-cols-2 gap-1 p-1 bg-[#070B14] border border-slate-800 rounded-lg">
                    <button
                      type="button"
                      onClick={() => setBalanceType('virtual')}
                      className={`py-2 rounded-md text-xs font-medium transition-colors cursor-pointer ${
                        balanceType === 'virtual'
                          ? 'bg-blue-600 text-white'
                          : 'text-slate-400 hover:text-white'
                      }`}
                    >
                      Virtual balans
                    </button>
                    <button
                      type="button"
                      onClick={() => setBalanceType('demo')}
                      className={`py-2 rounded-md text-xs font-medium transition-colors cursor-pointer ${
                        balanceType === 'demo'
                          ? 'bg-blue-600 text-white'
                          : 'text-slate-400 hover:text-white'
                      }`}
                    >
                      Demo balans
                    </button>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1.5">
                    Əməliyyat növü
                  </label>
                  <div className="grid grid-cols-2 gap-1 p-1 bg-[#070B14] border border-slate-800 rounded-lg">
                    <button
                      type="button"
                      onClick={() => setOperation('add')}
                      className={`py-2 rounded-md text-xs font-medium inline-flex items-center justify-center gap-1 transition-colors cursor-pointer ${
                        operation === 'add'
                          ? 'bg-emerald-600 text-white'
                          : 'text-slate-400 hover:text-white'
                      }`}
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>Artır</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setOperation('subtract')}
                      className={`py-2 rounded-md text-xs font-medium inline-flex items-center justify-center gap-1 transition-colors cursor-pointer ${
                        operation === 'subtract'
                          ? 'bg-rose-600 text-white'
                          : 'text-slate-400 hover:text-white'
                      }`}
                    >
                      <Minus className="w-3.5 h-3.5" />
                      <span>Azalt</span>
                    </button>
                  </div>
                </div>
              </div>

              <div>
                <label
                  htmlFor="balance-amount"
                  className="block text-xs font-medium text-slate-300 mb-1.5"
                >
                  Məbləğ (AZN)
                </label>
                <input
                  id="balance-amount"
                  type="number"
                  step="0.01"
                  min="0.01"
                  value={amountInput}
                  onChange={(e) => setAmountInput(e.target.value)}
                  placeholder="0.00"
                  className="w-full px-3.5 py-2.5 rounded-lg bg-[#070B14] border border-slate-800 text-sm font-mono tabular-nums text-white focus:outline-none focus:border-blue-500"
                />
              </div>

              <div>
                <label
                  htmlFor="balance-reason"
                  className="block text-xs font-medium text-slate-300 mb-1.5"
                >
                  Açıqlama (məcburi)
                </label>
                <textarea
                  id="balance-reason"
                  rows={3}
                  value={reason}
                  onChange={(e) => setReason(e.target.value)}
                  placeholder="Məs: Turnir qalibi üçün test balansı əlavəsi..."
                  className="w-full px-3.5 py-2.5 rounded-lg bg-[#070B14] border border-slate-800 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-blue-500"
                />
              </div>

              <div className="pt-2 flex justify-end">
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-lg bg-blue-600 hover:bg-blue-500 text-xs font-semibold text-white transition-colors cursor-pointer"
                >
                  Dəyişikliyi təsdiqlə
                </button>
              </div>
            </form>
          </div>
        </div>
      ) : (
        <div className="bg-[#0B1221] border border-slate-800/80 rounded-xl p-10 text-center">
          <p className="text-sm font-medium text-slate-300">Hesab seçilməyib</p>
          <p className="text-xs text-slate-500 mt-1">
            Yuxarıdakı axtarış sahəsindən etibarlı bir Hesab ID-si seçin.
          </p>
        </div>
      )}

      {/* Confirmation Modal */}
      <Modal
        open={confirmOpen}
        onClose={() => setConfirmOpen(false)}
        title="Balans dəyişikliyini təsdiqlə"
        subtitle={activeAccount ? `Hesab: ${activeAccount.id} · ${activeAccount.email}` : undefined}
      >
        {activeAccount && (
          <div className="space-y-4">
            <div className="p-4 rounded-lg bg-[#070B14] border border-slate-800 space-y-2 text-xs">
              <div className="flex justify-between">
                <span className="text-slate-400">Balans növü:</span>
                <span className="text-white font-medium">
                  {balanceType === 'virtual' ? 'Virtual balans' : 'Demo balans'}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Əməliyyat:</span>
                <span
                  className={`font-mono font-semibold ${
                    operation === 'add' ? 'text-emerald-400' : 'text-rose-400'
                  }`}
                >
                  {operation === 'add' ? '+' : '-'}
                  {formatCurrency(parsedPreviewAmount)}
                </span>
              </div>
              <div className="flex justify-between pt-2 border-t border-slate-800">
                <span className="text-slate-400">Cari dəyər:</span>
                <span className="font-mono tabular-nums text-slate-300">
                  {formatCurrency(currentVal)}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Yeni balans:</span>
                <span className="font-mono tabular-nums text-white font-semibold">
                  {formatCurrency(nextPreviewVal)}
                </span>
              </div>
              <div className="pt-2 border-t border-slate-800">
                <span className="text-slate-400 block mb-1">Açıqlama:</span>
                <span className="text-slate-200">{reason}</span>
              </div>
            </div>

            <div className="flex justify-end gap-2.5">
              <button
                type="button"
                onClick={() => setConfirmOpen(false)}
                className="px-4 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs font-medium text-slate-200 cursor-pointer"
              >
                Ləğv et
              </button>
              <button
                type="button"
                disabled={submitting}
                onClick={handleApply}
                className="px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-500 disabled:opacity-60 text-xs font-semibold text-white cursor-pointer"
              >
                {submitting ? 'Tətbiq edilir...' : 'Təsdiq et və tətbiq et'}
              </button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
};
