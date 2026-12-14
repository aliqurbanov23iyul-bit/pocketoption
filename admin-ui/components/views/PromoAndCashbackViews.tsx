import React, { useState } from 'react';
import { Check, Copy, Plus, Power } from 'lucide-react';
import type { CashbackEntry, PromoCode } from '../../types/admin';
import { formatCurrency } from '../../utils/adminLogic';
import { Modal } from '../ui/Modal';
import { StatusText } from '../ui/StatusText';

interface PromocodesViewProps {
  promocodes: PromoCode[];
  onCreatePromo: (promo: Omit<PromoCode, 'id' | 'usedCount'>) => Promise<void>;
  onTogglePromo: (id: string) => Promise<void>;
}

export const PromocodesView: React.FC<PromocodesViewProps> = ({
  promocodes,
  onCreatePromo,
  onTogglePromo,
}) => {
  const [modalOpen, setModalOpen] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [code, setCode] = useState('');
  const [bonusPercent, setBonusPercent] = useState(40);
  const [minDeposit, setMinDeposit] = useState(100);
  const [maxUses, setMaxUses] = useState(200);
  const [expiresAt, setExpiresAt] = useState('2027-03-01');
  const [description, setDescription] = useState('');

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!code.trim()) return;
    await onCreatePromo({
      code: code.trim().toUpperCase(),
      bonusPercent,
      minDeposit,
      maxUses,
      expiresAt,
      active: true,
      description: description.trim() || 'Test depozit promokodu',
    });
    setModalOpen(false);
    setCode('');
    setDescription('');
  };

  const handleCopy = (id: string, value: string) => {
    navigator.clipboard?.writeText(value).catch(() => {});
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 1500);
  };

  return (
    <div className="space-y-5">
      <div className="bg-[#0B1221] border border-slate-800/80 rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-sm font-semibold text-white">Simulyasiya promokodları</h2>
          <p className="text-xs text-slate-400">
            Test depozitlərə əlavə virtual bonus faizi tətbiq edən kampaniya kodları
          </p>
        </div>
        <button
          type="button"
          onClick={() => setModalOpen(true)}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-500 text-xs font-semibold text-white transition-colors self-start sm:self-auto cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>Yeni promokod</span>
        </button>
      </div>

      <div className="bg-[#0B1221] border border-slate-800/80 rounded-xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-800/80 text-xs text-slate-400 bg-[#080D1A]">
                <th className="py-3 px-4 font-medium">Kod</th>
                <th className="py-3 px-4 font-medium text-right">Bonus</th>
                <th className="py-3 px-4 font-medium text-right">Min. depozit</th>
                <th className="py-3 px-4 font-medium text-right">İstifadə</th>
                <th className="py-3 px-4 font-medium">Bitmə tarixi</th>
                <th className="py-3 px-4 font-medium">Status</th>
                <th className="py-3 px-4 font-medium text-right">Əməliyyat</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60 text-sm">
              {promocodes.map((p) => (
                <tr key={p.id} className="hover:bg-slate-800/30">
                  <td className="py-3 px-4">
                    <div className="flex items-center gap-2">
                      <span className="font-mono font-semibold text-blue-400">{p.code}</span>
                      <button
                        type="button"
                        onClick={() => handleCopy(p.id, p.code)}
                        aria-label={`${p.code} kodunu kopyala`}
                        className="p-1 rounded text-slate-400 hover:text-white cursor-pointer"
                      >
                        {copiedId === p.id ? (
                          <Check className="w-3.5 h-3.5 text-emerald-400" />
                        ) : (
                          <Copy className="w-3.5 h-3.5" />
                        )}
                      </button>
                    </div>
                    <p className="text-xs text-slate-400 mt-0.5">{p.description}</p>
                  </td>
                  <td className="py-3 px-4 font-mono tabular-nums text-right text-emerald-400 font-semibold">
                    +{p.bonusPercent}%
                  </td>
                  <td className="py-3 px-4 font-mono tabular-nums text-right text-slate-200">
                    {formatCurrency(p.minDeposit)}
                  </td>
                  <td className="py-3 px-4 font-mono tabular-nums text-right text-slate-300">
                    {p.usedCount} / {p.maxUses}
                  </td>
                  <td className="py-3 px-4 font-mono text-xs text-slate-400">{p.expiresAt}</td>
                  <td className="py-3 px-4">
                    <StatusText status={p.active ? 'Aktiv' : 'Passiv'} />
                  </td>
                  <td className="py-3 px-4 text-right">
                    <button
                      type="button"
                      onClick={() => onTogglePromo(p.id)}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs font-medium text-slate-200 cursor-pointer"
                    >
                      <Power className="w-3.5 h-3.5" />
                      <span>{p.active ? 'Dayandır' : 'Aktiv et'}</span>
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title="Yeni test promokodu yarat">
        <form onSubmit={handleCreate} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1.5">Kod</label>
              <input
                type="text"
                required
                value={code}
                onChange={(e) => setCode(e.target.value)}
                placeholder="Məs: QTNEW50"
                className="w-full px-3.5 py-2 rounded-lg bg-[#070B14] border border-slate-800 text-sm font-mono uppercase text-white focus:outline-none focus:border-blue-500"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1.5">
                Bonus faizi (%)
              </label>
              <input
                type="number"
                min={5}
                max={100}
                value={bonusPercent}
                onChange={(e) => setBonusPercent(Number(e.target.value))}
                className="w-full px-3.5 py-2 rounded-lg bg-[#070B14] border border-slate-800 text-sm font-mono text-white"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1.5">
                Min. depozit ($)
              </label>
              <input
                type="number"
                min={10}
                value={minDeposit}
                onChange={(e) => setMinDeposit(Number(e.target.value))}
                className="w-full px-3.5 py-2 rounded-lg bg-[#070B14] border border-slate-800 text-sm font-mono text-white"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1.5">Maks. limit</label>
              <input
                type="number"
                min={1}
                value={maxUses}
                onChange={(e) => setMaxUses(Number(e.target.value))}
                className="w-full px-3.5 py-2 rounded-lg bg-[#070B14] border border-slate-800 text-sm font-mono text-white"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1.5">Bitmə tarixi</label>
              <input
                type="date"
                value={expiresAt}
                onChange={(e) => setExpiresAt(e.target.value)}
                className="w-full px-3.5 py-2 rounded-lg bg-[#070B14] border border-slate-800 text-sm font-mono text-white"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1.5">Təsvir</label>
            <input
              type="text"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Promokod açıqlaması..."
              className="w-full px-3.5 py-2 rounded-lg bg-[#070B14] border border-slate-800 text-sm text-white"
            />
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setModalOpen(false)}
              className="px-4 py-2 rounded-lg bg-slate-800 text-xs text-slate-200 cursor-pointer"
            >
              Ləğv et
            </button>
            <button
              type="submit"
              className="px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-500 text-xs font-semibold text-white cursor-pointer"
            >
              Yarat
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

interface CashbackViewProps {
  entries: CashbackEntry[];
  onApproveCashback: (id: string) => Promise<void>;
}

export const CashbackView: React.FC<CashbackViewProps> = ({ entries, onApproveCashback }) => {
  const tiers = [
    { name: 'Bürünc', range: '₼100 – ₼499 həftəlik zərər', rate: '5%' },
    { name: 'Gümüş', range: '₼500 – ₼999 həftəlik zərər', rate: '7%' },
    { name: 'Qızıl', range: '₼1,000 – ₼2,499 həftəlik zərər', rate: '10%' },
    { name: 'Platin', range: '₼2,500+ həftəlik zərər', rate: '15%' },
  ];

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {tiers.map((tier) => (
          <div key={tier.name} className="bg-[#0B1221] border border-slate-800/80 rounded-xl p-5">
            <div className="flex items-center justify-between">
              <span className="text-sm font-semibold text-white">{tier.name}</span>
              <span className="text-lg font-mono font-semibold text-blue-400">{tier.rate}</span>
            </div>
            <p className="text-xs text-slate-400 mt-2">{tier.range}</p>
          </div>
        ))}
      </div>

      <div className="bg-[#0B1221] border border-slate-800/80 rounded-xl overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-800/80">
          <h2 className="text-sm font-semibold text-white">Həftəlik test keşbek siyahısı</h2>
          <p className="text-xs text-slate-400 mt-0.5">
            Təsdiqlənən məbləğ müvafiq hesabın virtual simulyasiya balansına əlavə edilir
          </p>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-800/80 text-xs text-slate-400 bg-[#080D1A]">
                <th className="py-3 px-4 font-medium">ID</th>
                <th className="py-3 px-4 font-medium">Hesab</th>
                <th className="py-3 px-4 font-medium">Səviyyə</th>
                <th className="py-3 px-4 font-medium text-right">Sim. zərər</th>
                <th className="py-3 px-4 font-medium text-right">Keşbek</th>
                <th className="py-3 px-4 font-medium">Dövr</th>
                <th className="py-3 px-4 font-medium">Status</th>
                <th className="py-3 px-4 font-medium text-right">Əməliyyat</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60 text-sm">
              {entries.map((item) => (
                <tr key={item.id} className="hover:bg-slate-800/30">
                  <td className="py-3 px-4 font-mono text-xs text-slate-300">{item.id}</td>
                  <td className="py-3 px-4">
                    <div className="font-mono text-xs text-blue-400">{item.accountId}</div>
                    <div className="text-xs text-slate-400">{item.email}</div>
                  </td>
                  <td className="py-3 px-4 text-xs text-white font-medium">
                    {item.tierName} ({item.cashbackPercent}%)
                  </td>
                  <td className="py-3 px-4 font-mono tabular-nums text-right text-slate-300">
                    {formatCurrency(item.lossAmount)}
                  </td>
                  <td className="py-3 px-4 font-mono tabular-nums text-right font-semibold text-emerald-400">
                    +{formatCurrency(item.calculatedAmount)}
                  </td>
                  <td className="py-3 px-4 text-xs text-slate-400">{item.periodLabel}</td>
                  <td className="py-3 px-4">
                    <StatusText status={item.status} />
                  </td>
                  <td className="py-3 px-4 text-right">
                    {item.status === 'Gözləyir' ? (
                      <button
                        type="button"
                        onClick={() => onApproveCashback(item.id)}
                        className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-xs font-medium text-white cursor-pointer"
                      >
                        Balansa köçür
                      </button>
                    ) : (
                      <span className="text-xs text-slate-500">Tamamlanıb</span>
                    )}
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
