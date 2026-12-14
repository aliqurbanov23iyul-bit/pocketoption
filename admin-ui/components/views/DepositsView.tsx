import React, { useMemo, useState } from 'react';
import { Check, Info, Search, X } from 'lucide-react';
import type { Account, DepositRequest, RequestStatus } from '../../types/admin';
import { filterRequestsByStatusAndQuery, formatCurrency } from '../../utils/adminLogic';
import { Modal } from '../ui/Modal';
import { StatusText } from '../ui/StatusText';

interface DepositsViewProps {
  deposits: DepositRequest[];
  accounts: Account[];
  onApprove: (depositId: string, adminNote: string) => Promise<{ ok: boolean; error?: string }>;
  onReject: (depositId: string, reason: string) => Promise<{ ok: boolean; error?: string }>;
}

const FILTER_OPTIONS: Array<'Hamısı' | RequestStatus> = [
  'Hamısı',
  'Gözləyir',
  'Təsdiqləndi',
  'Rədd edildi',
  'Ləğv edildi',
];

export const DepositsView: React.FC<DepositsViewProps> = ({
  deposits,
  accounts,
  onApprove,
  onReject,
}) => {
  const [statusFilter, setStatusFilter] = useState<'Hamısı' | RequestStatus>('Hamısı');
  const [query, setQuery] = useState('');
  const [confirmModal, setConfirmModal] = useState<{
    mode: 'approve' | 'reject' | 'inspect';
    deposit: DepositRequest;
  } | null>(null);
  const [noteInput, setNoteInput] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);

  const filtered = useMemo(
    () => filterRequestsByStatusAndQuery(deposits, statusFilter, query),
    [deposits, statusFilter, query]
  );

  const counts = useMemo(() => {
    return {
      all: deposits.length,
      pending: deposits.filter((d) => d.status === 'Gözləyir').length,
      approved: deposits.filter((d) => d.status === 'Təsdiqləndi').length,
      rejected: deposits.filter((d) => d.status === 'Rədd edildi').length,
      cancelled: deposits.filter((d) => d.status === 'Ləğv edildi').length,
    };
  }, [deposits]);

  const targetAccount = useMemo(() => {
    if (!confirmModal) return null;
    return accounts.find((a) => a.id === confirmModal.deposit.accountId) || null;
  }, [accounts, confirmModal]);

  const handleConfirmAction = async () => {
    if (!confirmModal) return;
    setActionError(null);
    setSubmitting(true);
    try {
      const res =
        confirmModal.mode === 'approve'
          ? await onApprove(confirmModal.deposit.id, noteInput)
          : await onReject(confirmModal.deposit.id, noteInput);

      if (!res.ok) {
        setActionError(res.error || 'Əməliyyat icra olunmadı.');
        return;
      }
      setConfirmModal(null);
      setNoteInput('');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-5">
      {/* Info Notice */}
      <div className="bg-[#0B1221] border border-slate-800/80 rounded-xl px-5 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-start gap-2.5 text-xs text-slate-300">
          <Info className="w-4 h-4 text-blue-400 shrink-0 mt-0.5" />
          <span>
            Depozit təsdiqi yalnız simulyasiya hesabının virtual balansını artırır. Backend
            inteqrasiyasında <code className="font-mono text-blue-300">POST /api/v1/admin/deposits/:id/approve</code> və Neon PostgreSQL əməliyyatından istifadə olunacaq.
          </span>
        </div>
        <span className="text-xs font-mono text-slate-400 shrink-0">
          Gözləyən: {counts.pending}
        </span>
      </div>

      {/* Filters & Search */}
      <div className="bg-[#0B1221] border border-slate-800/80 rounded-xl p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-1 p-1 bg-[#070B14] border border-slate-800 rounded-lg">
          {FILTER_OPTIONS.map((opt) => (
            <button
              key={opt}
              type="button"
              onClick={() => setStatusFilter(opt)}
              className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
                statusFilter === opt
                  ? 'bg-blue-600 text-white'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              {opt}
            </button>
          ))}
        </div>

        <div className="relative w-full lg:w-80">
          <Search className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Sorğu ID, Hesab ID və ya e-poçt..."
            aria-label="Depozit axtarışı"
            className="w-full pl-10 pr-4 py-2 rounded-lg bg-[#070B14] border border-slate-800 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-blue-500"
          />
        </div>
      </div>

      {/* Deposits Table */}
      <div className="bg-[#0B1221] border border-slate-800/80 rounded-xl overflow-hidden">
        {filtered.length === 0 ? (
          <div className="p-10 text-center">
            <p className="text-sm font-medium text-slate-300">Depozit sorğusu tapılmadı</p>
            <p className="text-xs text-slate-500 mt-1">
              Seçilmiş status filtrinə uyğun test sorğusu mövcud deyil.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-800/80 text-xs text-slate-400 bg-[#080D1A]">
                  <th className="py-3 px-4 font-medium whitespace-nowrap">Sorğu ID-si</th>
                  <th className="py-3 px-4 font-medium whitespace-nowrap">Hesab ID-si</th>
                  <th className="py-3 px-4 font-medium whitespace-nowrap">E-poçt</th>
                  <th className="py-3 px-4 font-medium whitespace-nowrap text-right">Məbləğ</th>
                  <th className="py-3 px-4 font-medium whitespace-nowrap">Valyuta</th>
                  <th className="py-3 px-4 font-medium whitespace-nowrap">Test ödəniş üsulu</th>
                  <th className="py-3 px-4 font-medium whitespace-nowrap">Tarix və saat</th>
                  <th className="py-3 px-4 font-medium whitespace-nowrap">Status</th>
                  <th className="py-3 px-4 font-medium whitespace-nowrap text-right">Əməliyyatlar</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60 text-sm">
                {filtered.map((dep) => (
                  <tr key={dep.id} className="hover:bg-slate-800/30 transition-colors">
                    <td className="py-3 px-4 font-mono text-xs text-white font-medium whitespace-nowrap">
                      {dep.id}
                    </td>
                    <td className="py-3 px-4 font-mono text-xs text-blue-400 whitespace-nowrap">
                      {dep.accountId}
                    </td>
                    <td className="py-3 px-4 text-xs text-slate-300 whitespace-nowrap">
                      {dep.email}
                    </td>
                    <td className="py-3 px-4 font-mono tabular-nums text-right font-semibold text-white whitespace-nowrap">
                      {formatCurrency(dep.amount, dep.currency)}
                    </td>
                    <td className="py-3 px-4 font-mono text-xs text-slate-300 whitespace-nowrap">
                      {dep.currency}
                    </td>
                    <td className="py-3 px-4 text-xs text-slate-300 whitespace-nowrap">
                      {dep.paymentMethod}
                    </td>
                    <td className="py-3 px-4 font-mono tabular-nums text-xs text-slate-400 whitespace-nowrap">
                      {dep.createdAt}
                    </td>
                    <td className="py-3 px-4 whitespace-nowrap">
                      <StatusText status={dep.status} />
                    </td>
                    <td className="py-3 px-4 text-right whitespace-nowrap">
                      {dep.status === 'Gözləyir' ? (
                        <div className="inline-flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => {
                              setActionError(null);
                              setNoteInput('');
                              setConfirmModal({ mode: 'approve', deposit: dep });
                            }}
                            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-xs font-medium text-white transition-colors cursor-pointer"
                          >
                            <Check className="w-3.5 h-3.5" />
                            <span>Təsdiqlə</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setActionError(null);
                              setNoteInput('');
                              setConfirmModal({ mode: 'reject', deposit: dep });
                            }}
                            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-rose-600 hover:bg-rose-500 text-xs font-medium text-white transition-colors cursor-pointer"
                          >
                            <X className="w-3.5 h-3.5" />
                            <span>Rədd et</span>
                          </button>
                        </div>
                      ) : (
                        <button
                          type="button"
                          onClick={() => {
                            setActionError(null);
                            setConfirmModal({ mode: 'inspect', deposit: dep });
                          }}
                          className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs font-medium text-slate-300 transition-colors cursor-pointer"
                        >
                          Baxış
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Verification / Inspection Modal */}
      <Modal
        open={Boolean(confirmModal)}
        onClose={() => setConfirmModal(null)}
        title={
          confirmModal?.mode === 'approve'
            ? 'Test depozit sorğusunu təsdiqlə'
            : confirmModal?.mode === 'reject'
            ? 'Test depozit sorğusunu rədd et'
            : 'Depozit sorğusunun detalları'
        }
        subtitle={
          confirmModal
            ? `${confirmModal.deposit.id} · Hesab: ${confirmModal.deposit.accountId}`
            : undefined
        }
      >
        {confirmModal && (
          <div className="space-y-4">
            <div className="p-4 rounded-lg bg-[#070B14] border border-slate-800 space-y-2.5 text-xs">
              <div className="flex justify-between">
                <span className="text-slate-400">E-poçt:</span>
                <span className="text-white">{confirmModal.deposit.email}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Test ödəniş üsulu:</span>
                <span className="text-slate-200">{confirmModal.deposit.paymentMethod}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Test məbləği:</span>
                <span className="text-white font-mono tabular-nums font-semibold">
                  {formatCurrency(confirmModal.deposit.amount, confirmModal.deposit.currency)}
                </span>
              </div>
              {targetAccount && confirmModal.mode === 'approve' && (
                <>
                  <div className="pt-2 border-t border-slate-800 flex justify-between">
                    <span className="text-slate-400">Cari virtual balans:</span>
                    <span className="font-mono tabular-nums text-slate-300">
                      {formatCurrency(targetAccount.virtualBalance, 'AZN')}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-400">Təsdiqdən sonrakı balans:</span>
                    <span className="font-mono tabular-nums text-emerald-400 font-semibold">
                      {formatCurrency(
                        targetAccount.virtualBalance + confirmModal.deposit.amount,
                        'AZN'
                      )}
                    </span>
                  </div>
                </>
              )}
              {confirmModal.mode === 'inspect' && confirmModal.deposit.adminNote && (
                <div className="pt-2 border-t border-slate-800">
                  <span className="text-slate-400 block mb-1">Admin qeydi:</span>
                  <span className="text-slate-200">{confirmModal.deposit.adminNote}</span>
                </div>
              )}
            </div>

            {confirmModal.mode === 'approve' && (
              <div className="p-3 rounded-lg bg-blue-950/25 border border-blue-500/20 text-xs text-blue-200 font-mono">
                API: POST /api/v1/admin/deposits/{confirmModal.deposit.id}/approve · Neon PostgreSQL
                virtual balans köçürmə hazırdır
              </div>
            )}

            {actionError && (
              <p className="text-xs text-rose-400 bg-rose-950/40 border border-rose-500/30 rounded-lg p-3">
                {actionError}
              </p>
            )}

            {confirmModal.mode !== 'inspect' && (
              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1.5">
                  {confirmModal.mode === 'approve'
                    ? 'Admin qeydi (istəyə bağlı)'
                    : 'Rədd etmə səbəbi'}
                </label>
                <textarea
                  rows={2}
                  value={noteInput}
                  onChange={(e) => setNoteInput(e.target.value)}
                  placeholder={
                    confirmModal.mode === 'approve'
                      ? 'Məs: Test sorğusu yoxlanıldı...'
                      : 'Rədd səbəbini qeyd edin...'
                  }
                  className="w-full px-3.5 py-2 rounded-lg bg-[#070B14] border border-slate-800 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-blue-500"
                />
              </div>
            )}

            <div className="flex items-center justify-end gap-2.5 pt-2">
              <button
                type="button"
                onClick={() => setConfirmModal(null)}
                className="px-4 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs font-medium text-slate-200 transition-colors cursor-pointer"
              >
                {confirmModal.mode === 'inspect' ? 'Bağla' : 'Ləğv et'}
              </button>
              {confirmModal.mode === 'approve' && (
                <button
                  type="button"
                  disabled={submitting}
                  onClick={handleConfirmAction}
                  className="px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 disabled:opacity-60 text-xs font-semibold text-white transition-colors cursor-pointer"
                >
                  {submitting ? 'İcra olunur...' : 'Təsdiq et və balansa əlavə et'}
                </button>
              )}
              {confirmModal.mode === 'reject' && (
                <button
                  type="button"
                  disabled={submitting}
                  onClick={handleConfirmAction}
                  className="px-4 py-2 rounded-lg bg-rose-600 hover:bg-rose-500 disabled:opacity-60 text-xs font-semibold text-white transition-colors cursor-pointer"
                >
                  {submitting ? 'İcra olunur...' : 'Sorğunu rədd et'}
                </button>
              )}
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
};
