import React, { useMemo, useState } from 'react';
import { Edit3, Plus, Power, Search } from 'lucide-react';
import type { AssetCategory, OtcAsset } from '../../types/admin';
import { filterOtcAssets } from '../../utils/adminLogic';
import { FlagPair } from '../ui/FlagBadge';
import { Modal } from '../ui/Modal';
import { StatusText } from '../ui/StatusText';

interface OtcAssetsViewProps {
  assets: OtcAsset[];
  onSaveAsset: (asset: Omit<OtcAsset, 'updatedAt'>) => Promise<void>;
  onToggleActive: (assetId: string) => Promise<void>;
}

const CATEGORIES: Array<'Hamısı' | AssetCategory> = ['Hamısı', 'Valyuta', 'Kripto', 'Əmtəə', 'İndeks', 'Səhm'];
const COUNTRY_CODES = ['EUR','USD','GBP','AUD','CAD','CNY','HUF','JPY','CHF','AED','EU', 'US', 'GB', 'JP', 'CH', 'AU', 'CA', 'AZ', 'TR', 'DE', 'CRYPTO', 'GOLD'];

export const OtcAssetsView: React.FC<OtcAssetsViewProps> = ({
  assets,
  onSaveAsset,
  onToggleActive,
}) => {
  const [query, setQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<'Hamısı' | AssetCategory>('Hamısı');
  const [activeFilter, setActiveFilter] = useState<'Hamısı' | 'Aktiv' | 'Passiv'>('Hamısı');
  const [editing, setEditing] = useState<Omit<OtcAsset, 'updatedAt'> | null>(null);
  const [saving, setSaving] = useState(false);

  const filtered = useMemo(
    () => filterOtcAssets(assets, query, categoryFilter, activeFilter),
    [assets, query, categoryFilter, activeFilter]
  );

  const openNewModal = () => {
    setEditing({
      id: `OTC-${crypto.randomUUID()}`,
      symbol: '',
      name: '',
      baseCountry: 'EU',
      quoteCountry: 'US',
      category: 'Valyuta',
      payoutPercent: 90,
      active: true,
      volatilityLabel: 'Orta',
    });
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing || !editing.symbol.trim() || !editing.name.trim()) return;
    setSaving(true);
    try {
      await onSaveAsset({
        ...editing,
        symbol: editing.symbol.trim().toUpperCase(),
        name: editing.name.trim(),
      });
      setEditing(null);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-5">
      {/* Toolbar */}
      <div className="bg-[#0B1221] border border-slate-800/80 rounded-xl p-4 flex flex-col xl:flex-row xl:items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-3">
          <div className="relative w-full sm:w-64">
            <Search className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Aktiv axtar..."
              aria-label="OTC aktiv axtarışı"
              className="w-full pl-10 pr-4 py-2 rounded-lg bg-[#070B14] border border-slate-800 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-blue-500"
            />
          </div>

          <div className="flex flex-wrap items-center gap-1 p-1 bg-[#070B14] border border-slate-800 rounded-lg">
            {CATEGORIES.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setCategoryFilter(cat)}
                className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
                  categoryFilter === cat ? 'bg-blue-600 text-white' : 'text-slate-400 hover:text-white'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-1 p-1 bg-[#070B14] border border-slate-800 rounded-lg">
            {(['Hamısı', 'Aktiv', 'Passiv'] as const).map((st) => (
              <button
                key={st}
                type="button"
                onClick={() => setActiveFilter(st)}
                className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
                  activeFilter === st ? 'bg-slate-700 text-white' : 'text-slate-400 hover:text-white'
                }`}
              >
                {st}
              </button>
            ))}
          </div>
        </div>

        <button
          type="button"
          onClick={openNewModal}
          className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-500 text-xs font-semibold text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>Yeni varlıq əlavə et</span>
        </button>
      </div>

      {/* Assets Table */}
      <div className="bg-[#0B1221] border border-slate-800/80 rounded-xl overflow-hidden">
        {filtered.length === 0 ? (
          <div className="p-10 text-center">
            <p className="text-sm font-medium text-slate-300">OTC aktivi tapılmadı</p>
            <p className="text-xs text-slate-500 mt-1">
              Axtarış və ya kateqoriya filtrlərini dəyişin.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-800/80 text-xs text-slate-400 bg-[#080D1A]">
                  <th className="py-3 px-4 font-medium whitespace-nowrap">Varlıq</th>
                  <th className="py-3 px-4 font-medium whitespace-nowrap">Kateqoriya</th>
                  <th className="py-3 px-4 font-medium whitespace-nowrap text-right">
                    Simulyasiya gəliri (%)
                  </th>
                  <th className="py-3 px-4 font-medium whitespace-nowrap">Volatillik</th>
                  <th className="py-3 px-4 font-medium whitespace-nowrap">Vəziyyət</th>
                  <th className="py-3 px-4 font-medium whitespace-nowrap">Son yenilənmə</th>
                  <th className="py-3 px-4 font-medium whitespace-nowrap text-right">Əməliyyatlar</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60 text-sm">
                {filtered.map((asset) => (
                  <tr key={asset.id} className="hover:bg-slate-800/30 transition-colors">
                    <td className="py-3 px-4 whitespace-nowrap">
                      <div className="flex items-center gap-3">
                        <FlagPair base={asset.baseCountry} quote={asset.quoteCountry} />
                        <div>
                          <div className="text-sm font-semibold text-white">{asset.symbol}</div>
                          <div className="text-xs text-slate-400">{asset.name}</div>
                        </div>
                      </div>
                    </td>
                    <td className="py-3 px-4 text-xs text-slate-300 whitespace-nowrap">
                      {asset.category}
                    </td>
                    <td className="py-3 px-4 font-mono tabular-nums text-right font-semibold text-blue-400 whitespace-nowrap">
                      {asset.payoutPercent}%
                    </td>
                    <td className="py-3 px-4 text-xs text-slate-300 whitespace-nowrap">
                      {asset.volatilityLabel}
                    </td>
                    <td className="py-3 px-4 whitespace-nowrap">
                      <StatusText status={asset.active ? 'Aktiv' : 'Passiv'} />
                    </td>
                    <td className="py-3 px-4 font-mono tabular-nums text-xs text-slate-400 whitespace-nowrap">
                      {asset.updatedAt}
                    </td>
                    <td className="py-3 px-4 text-right whitespace-nowrap">
                      <div className="inline-flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => onToggleActive(asset.id)}
                          aria-label={`${asset.symbol} statusunu dəyiş`}
                          className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
                            asset.active
                              ? 'bg-slate-800 hover:bg-slate-700 text-slate-200'
                              : 'bg-emerald-600/20 hover:bg-emerald-600/35 text-emerald-400'
                          }`}
                        >
                          <Power className="w-3.5 h-3.5" />
                          <span>{asset.active ? 'Passiv et' : 'Aktiv et'}</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => setEditing({ ...asset })}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-blue-600/15 hover:bg-blue-600/30 text-xs font-medium text-blue-400 transition-colors cursor-pointer"
                        >
                          <Edit3 className="w-3.5 h-3.5" />
                          <span>Redaktə</span>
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

      {/* Add / Edit OTC Asset Modal */}
      <Modal
        open={Boolean(editing)}
        onClose={() => setEditing(null)}
        title={
          editing && assets.some((a) => a.id === editing.id)
            ? `${editing.symbol} — Aktivi redaktə et`
            : 'Yeni OTC aktivi əlavə et'
        }
      >
        {editing && (
          <form onSubmit={handleSave} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1.5">
                  Simvol (məs: EUR/GBP OTC)
                </label>
                <input
                  type="text"
                  required
                  value={editing.symbol}
                  onChange={(e) => setEditing({ ...editing, symbol: e.target.value })}
                  className="w-full px-3.5 py-2 rounded-lg bg-[#070B14] border border-slate-800 text-sm text-white focus:outline-none focus:border-blue-500"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1.5">
                  Kateqoriya
                </label>
                <select
                  value={editing.category}
                  onChange={(e) =>
                    setEditing({ ...editing, category: e.target.value as AssetCategory })
                  }
                  className="w-full px-3.5 py-2 rounded-lg bg-[#070B14] border border-slate-800 text-sm text-white focus:outline-none focus:border-blue-500"
                >
                  <option value="Valyuta">Valyuta</option>
                  <option value="Kripto">Kripto</option>
                  <option value="Əmtəə">Əmtəə</option>
                  <option value="Səhm">Səhm</option><option value="İndeks">İndeks</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1.5">
                Varlıq adı
              </label>
              <input
                type="text"
                required
                value={editing.name}
                onChange={(e) => setEditing({ ...editing, name: e.target.value })}
                placeholder="Məs: Avro / Funt Sterlinq OTC"
                className="w-full px-3.5 py-2 rounded-lg bg-[#070B14] border border-slate-800 text-sm text-white focus:outline-none focus:border-blue-500"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1.5">
                  Əsas bayraq
                </label>
                <select
                  value={editing.baseCountry}
                  onChange={(e) => setEditing({ ...editing, baseCountry: e.target.value })}
                  className="w-full px-3.5 py-2 rounded-lg bg-[#070B14] border border-slate-800 text-sm text-white focus:outline-none focus:border-blue-500"
                >
                  {COUNTRY_CODES.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1.5">
                  İkinci bayraq
                </label>
                <select
                  value={editing.quoteCountry || ''}
                  onChange={(e) =>
                    setEditing({ ...editing, quoteCountry: e.target.value || undefined })
                  }
                  className="w-full px-3.5 py-2 rounded-lg bg-[#070B14] border border-slate-800 text-sm text-white focus:outline-none focus:border-blue-500"
                >
                  <option value="">Yoxdur</option>
                  {COUNTRY_CODES.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1.5">
                  Gəlir faizi (%)
                </label>
                <input
                  type="number"
                  min={50}
                  max={99}
                  value={editing.payoutPercent}
                  onChange={(e) =>
                    setEditing({ ...editing, payoutPercent: Number(e.target.value) || 80 })
                  }
                  className="w-full px-3.5 py-2 rounded-lg bg-[#070B14] border border-slate-800 text-sm font-mono text-white focus:outline-none focus:border-blue-500"
                />
              </div>
            </div>

            <div className="flex items-center justify-between pt-2">
              <label className="inline-flex items-center gap-2 text-xs text-slate-300 cursor-pointer">
                <input
                  type="checkbox"
                  checked={editing.active}
                  onChange={(e) => setEditing({ ...editing, active: e.target.checked })}
                  className="w-4 h-4 rounded border-slate-700 bg-[#070B14] text-blue-600"
                />
                <span>Platformada aktiv göstər</span>
              </label>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setEditing(null)}
                  className="px-4 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs font-medium text-slate-200 cursor-pointer"
                >
                  Ləğv et
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-500 text-xs font-semibold text-white cursor-pointer"
                >
                  {saving ? 'Saxlanılır...' : 'Yadda saxla'}
                </button>
              </div>
            </div>
          </form>
        )}
      </Modal>
    </div>
  );
};
