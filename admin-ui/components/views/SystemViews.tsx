import React, { useMemo, useState } from 'react';
import { Bell, CheckCheck, Database, RotateCcw, Search, Volume2, VolumeX } from 'lucide-react';
import type {
  AdminNotification,
  AuditLogItem,
  NotificationCategory,
  PlatformSettings,
} from '../../types/admin';

interface NotificationsViewProps {
  notifications: AdminNotification[];
  soundEnabled: boolean;
  onToggleSound: () => void;
  onMarkRead: (id: string) => Promise<void>;
  onMarkAllRead: () => Promise<void>;

}

export const NotificationsView: React.FC<NotificationsViewProps> = ({
  notifications,
  soundEnabled,
  onToggleSound,
  onMarkRead,
  onMarkAllRead,

}) => {
  const [catFilter, setCatFilter] = useState<'Hamısı' | NotificationCategory>('Hamısı');
  const unreadCount = notifications.filter((n) => !n.read).length;

  const filtered = useMemo(
    () => notifications.filter((n) => catFilter === 'Hamısı' || n.category === catFilter),
    [notifications, catFilter]
  );

  return (
    <div className="space-y-5">
      <div className="bg-[#0B1221] border border-slate-800/80 rounded-xl p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-2 text-sm font-semibold text-white">
            <Bell className="w-4 h-4 text-blue-400" />
            <span>Oxunmamış: {unreadCount}</span>
          </div>

          <div className="flex flex-wrap items-center gap-1 p-1 bg-[#070B14] border border-slate-800 rounded-lg">
            {(['Hamısı', 'Depozit', 'Çıxarış', 'Telegram', 'Sistem'] as const).map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setCatFilter(cat)}
                className={`px-3 py-1 rounded-md text-xs font-medium cursor-pointer ${
                  catFilter === cat ? 'bg-blue-600 text-white' : 'text-slate-400 hover:text-white'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={onToggleSound}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-[#070B14] border border-slate-800 text-xs font-medium text-slate-200 hover:border-slate-700 cursor-pointer"
          >
            {soundEnabled ? (
              <Volume2 className="w-3.5 h-3.5 text-blue-400" />
            ) : (
              <VolumeX className="w-3.5 h-3.5 text-slate-500" />
            )}
            <span>{soundEnabled ? 'Səs: Aktiv' : 'Səs: Söndürülüb'}</span>
          </button>

          

          

          {unreadCount > 0 && (
            <button
              type="button"
              onClick={onMarkAllRead}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-blue-600 hover:bg-blue-500 text-xs font-semibold text-white cursor-pointer"
            >
              <CheckCheck className="w-3.5 h-3.5" />
              <span>Hamısını oxunmuş et</span>
            </button>
          )}
        </div>
      </div>

      <div className="bg-[#0B1221] border border-slate-800/80 rounded-xl divide-y divide-slate-800/60">
        {filtered.length === 0 ? (
          <p className="p-10 text-center text-xs text-slate-400">
            Bu kateqoriyada bildiriş mövcud deyil.
          </p>
        ) : (
          filtered.map((n) => (
            <div
              key={n.id}
              className={`p-4 sm:px-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 transition-colors ${
                n.read ? 'hover:bg-slate-800/25' : 'bg-blue-950/15 hover:bg-blue-950/25'
              }`}
            >
              <div>
                <div className="flex items-center gap-2 text-xs text-slate-400">
                  <span className="font-medium text-blue-400">{n.category}</span>
                  <span aria-hidden="true">·</span>
                  <span className="font-mono tabular-nums">{n.createdAt}</span>
                  {!n.read && (
                    <>
                      <span aria-hidden="true">·</span>
                      <span className="text-amber-400 font-medium">Oxunmayıb</span>
                    </>
                  )}
                </div>
                <p className="text-sm font-semibold text-white mt-1">{n.title}</p>
                <p className="text-xs text-slate-400 mt-0.5">{n.message}</p>
              </div>
              {!n.read && (
                <button
                  type="button"
                  onClick={() => onMarkRead(n.id)}
                  className="self-start sm:self-center px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs font-medium text-slate-200 whitespace-nowrap cursor-pointer"
                >
                  Oxunmuş et
                </button>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  );
};

interface HistoryViewProps {
  logs: AuditLogItem[];
}

export const HistoryView: React.FC<HistoryViewProps> = ({ logs }) => {
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('Hamısı');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return logs.filter((l) => {
      const matchesCat = category === 'Hamısı' || l.category === category;
      const matchesQ =
        !q ||
        l.action.toLowerCase().includes(q) ||
        l.targetId.toLowerCase().includes(q) ||
        l.details.toLowerCase().includes(q);
      return matchesCat && matchesQ;
    });
  }, [logs, query, category]);

  return (
    <div className="space-y-5">
      <div className="bg-[#0B1221] border border-slate-800/80 rounded-xl p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-1 p-1 bg-[#070B14] border border-slate-800 rounded-lg">
          {['Hamısı', 'Giriş', 'Depozit', 'Çıxarış', 'Balans', 'OTC', 'Telegram', 'Hesab'].map(
            (cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setCategory(cat)}
                className={`px-3 py-1.5 rounded-md text-xs font-medium cursor-pointer ${
                  category === cat ? 'bg-blue-600 text-white' : 'text-slate-400 hover:text-white'
                }`}
              >
                {cat}
              </button>
            )
          )}
        </div>

        <div className="relative w-full lg:w-72">
          <Search className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Tarixçədə axtar..."
            className="w-full pl-10 pr-4 py-2 rounded-lg bg-[#070B14] border border-slate-800 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-blue-500"
          />
        </div>
      </div>

      <div className="bg-[#0B1221] border border-slate-800/80 rounded-xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-800/80 text-xs text-slate-400 bg-[#080D1A]">
                <th className="py-3 px-4 font-medium whitespace-nowrap">Tarix və saat</th>
                <th className="py-3 px-4 font-medium whitespace-nowrap">Admin</th>
                <th className="py-3 px-4 font-medium whitespace-nowrap">Kateqoriya</th>
                <th className="py-3 px-4 font-medium whitespace-nowrap">Hədəf ID</th>
                <th className="py-3 px-4 font-medium whitespace-nowrap">Əməliyyat</th>
                <th className="py-3 px-4 font-medium whitespace-nowrap">Təfərrüat</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60 text-xs">
              {filtered.map((log) => (
                <tr key={log.id} className="hover:bg-slate-800/30">
                  <td className="py-3 px-4 font-mono tabular-nums text-slate-400 whitespace-nowrap">
                    {log.timestamp}
                  </td>
                  <td className="py-3 px-4 font-medium text-white whitespace-nowrap">
                    {log.adminUser}
                  </td>
                  <td className="py-3 px-4 text-blue-400 whitespace-nowrap">{log.category}</td>
                  <td className="py-3 px-4 font-mono text-slate-300 whitespace-nowrap">
                    {log.targetId}
                  </td>
                  <td className="py-3 px-4 text-white font-medium whitespace-nowrap">
                    {log.action}
                  </td>
                  <td className="py-3 px-4 text-slate-400 whitespace-nowrap">{log.details}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

interface SettingsViewProps {
  settings: PlatformSettings;
  onUpdateSettings: (patch: Partial<PlatformSettings>) => Promise<void>;

}

export const SettingsView: React.FC<SettingsViewProps> = ({
  settings,
  onUpdateSettings,

}) => {
  const [apiBaseUrl, setApiBaseUrl] = useState(settings.apiBaseUrl);
  const [sessionTimeout, setSessionTimeout] = useState(settings.sessionTimeoutMinutes);
  const [maxDeposit, setMaxDeposit] = useState(settings.maxTestDepositLimit);
  const [soundEnabled, setSoundEnabled] = useState(settings.soundNotificationsEnabled);
  const [confirmModals, setConfirmModals] = useState(settings.requireConfirmationModals);
  const [savedNotice, setSavedNotice] = useState(false);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    await onUpdateSettings({
      apiBaseUrl,
      sessionTimeoutMinutes: sessionTimeout,
      maxTestDepositLimit: maxDeposit,
      soundNotificationsEnabled: soundEnabled,
      requireConfirmationModals: confirmModals,
    });
    setSavedNotice(true);
    setTimeout(() => setSavedNotice(false), 2500);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      <form
        onSubmit={handleSave}
        className="lg:col-span-2 bg-[#0B1221] border border-slate-800/80 rounded-xl p-6 space-y-5"
      >
        <div>
          <h2 className="text-base font-semibold text-white">Platforma və API tənzimləmələri</h2>
          <p className="text-xs text-slate-400 mt-0.5">
            QT Terminal backend və Neon PostgreSQL inteqrasiya parametrləri
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1.5">
              Mərkəzi API Base URL
            </label>
            <input
              type="text"
              readOnly value={apiBaseUrl}
              onChange={(e) => setApiBaseUrl(e.target.value)}
              className="w-full px-3.5 py-2 rounded-lg bg-[#070B14] border border-slate-800 text-sm font-mono text-white"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1.5">
              Verilənlər bazası hədəfi
            </label>
            <input
              type="text"
              readOnly
              value={settings.neonDatabaseTarget}
              className="w-full px-3.5 py-2 rounded-lg bg-[#070B14] border border-slate-800 text-sm text-slate-400"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1.5">
              Sessiya müddəti (dəqiqə)
            </label>
            <input
              type="number"
              min={15}
              max={480}
              value={sessionTimeout}
              onChange={(e) => setSessionTimeout(Number(e.target.value))}
              className="w-full px-3.5 py-2 rounded-lg bg-[#070B14] border border-slate-800 text-sm font-mono text-white"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1.5">
              Maks. test depozit limiti (AZN)
            </label>
            <input
              type="number"
              min={100} max={10000}
              value={maxDeposit}
              onChange={(e) => setMaxDeposit(Number(e.target.value))}
              className="w-full px-3.5 py-2 rounded-lg bg-[#070B14] border border-slate-800 text-sm font-mono text-white"
            />
          </div>
        </div>

        <div className="space-y-3 pt-2">
          <label className="flex items-center gap-2.5 text-sm text-slate-300 cursor-pointer">
            <input
              type="checkbox"
              checked={soundEnabled}
              onChange={(e) => setSoundEnabled(e.target.checked)}
              className="w-4 h-4 rounded border-slate-700 bg-[#070B14] text-blue-600"
            />
            <span>Yeni sorğu gəldikdə bildiriş səsini çal</span>
          </label>
          <label className="flex items-center gap-2.5 text-sm text-slate-300 cursor-pointer">
            <input
              type="checkbox"
              disabled checked={confirmModals}
              onChange={(e) => setConfirmModals(e.target.checked)}
              className="w-4 h-4 rounded border-slate-700 bg-[#070B14] text-blue-600"
            />
            <span>Depozit və balans əməliyyatlarında təsdiq pəncərəsi tələb et</span>
          </label>
        </div>

        <div className="flex items-center justify-between pt-2">
          {savedNotice ? (
            <span className="text-xs text-emerald-400">Tənzimləmələr yadda saxlanıldı.</span>
          ) : (
            <span />
          )}
          <button
            type="submit"
            className="px-5 py-2.5 rounded-lg bg-blue-600 hover:bg-blue-500 text-xs font-semibold text-white cursor-pointer"
          >
            Dəyişiklikləri saxla
          </button>
        </div>
      </form>

      <div className="bg-[#0B1221] border border-slate-800/80 rounded-xl p-6 space-y-4 h-fit">
        <div className="flex items-center gap-2 text-white">
          <Database className="w-4 h-4 text-blue-400" />
          <h3 className="text-sm font-semibold">Simulyasiya məlumat bazası</h3>
        </div>
        <p className="text-xs text-slate-400 leading-relaxed">
          Məlumatlar PostgreSQL bazasında saxlanılır. Real ödənişlər aparılmır.</p>
      </div>
    </div>
  );
};
