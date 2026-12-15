import React, { useMemo, useState } from 'react';
import {
  Activity,
  ArrowDownToLine,
  ArrowRight,
  ArrowUpFromLine,
  Bell,
  Bot,
  CheckCircle2,
  Clock3,
  UserCheck,
  Users,
  Wallet,
} from 'lucide-react';
import { adminApi } from '../../services/api';
import type { AdminStore, NavSectionId } from '../../types/admin';
import { formatCurrency } from '../../utils/adminLogic';
import { StatusText } from '../ui/StatusText';

interface DashboardViewProps {
  store: AdminStore;
  onNavigate: (section: NavSectionId) => void;
}

type ChartPeriod = 'daily' | 'weekly' | 'monthly';

export const DashboardView: React.FC<DashboardViewProps> = ({ store, onNavigate }) => {
  const [period, setPeriod] = useState<ChartPeriod>('daily');
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);

  const metrics = useMemo(() => {
    const totalAccounts = store.accounts.length;
    const activeAccounts = store.accounts.filter((a) => a.status === 'Aktiv').length;
    const pendingDeposits = store.deposits.filter((d) => d.status === 'Gözləyir').length;
    const approvedDeposits = store.deposits.filter((d) => d.status === 'Təsdiqləndi').length;
    const pendingWithdrawals = store.withdrawals.filter((w) => w.status === 'Gözləyir').length;
    const totalVirtualBalance = store.accounts.reduce((sum, a) => sum + a.virtualBalance, 0);
    const openTrades = store.trades.filter((t) => t.status === 'Açıq').length;

    return {
      totalAccounts,
      activeAccounts,
      pendingDeposits,
      approvedDeposits,
      pendingWithdrawals,
      totalVirtualBalance,
      openTrades,
      telegramConnected: store.telegram.connected,
    };
  }, [store]);

  const chartData = useMemo(() => adminApi.store.getChartSeries(period,store), [period,store]);
  const maxDepositVal = Math.max(...chartData.map((d) => d.deposits), 1);

  const statCards = [
    {
      label: 'Ümumi hesab sayı',
      value: String(metrics.totalAccounts),
      subtext: 'Qeydiyyatlı test hesabları',
      icon: Users,
      onClick: () => onNavigate('accounts'),
    },
    {
      label: 'Aktiv hesablar',
      value: String(metrics.activeAccounts),
      subtext: 'Aktiv hesablar',
      icon: UserCheck,
      onClick: () => onNavigate('accounts'),
    },
    {
      label: 'Gözləyən depozitlər',
      value: String(metrics.pendingDeposits),
      subtext: 'Təsdiq gözləyən test sorğuları',
      icon: Clock3,
      accent: metrics.pendingDeposits > 0 ? 'text-amber-400' : 'text-white',
      onClick: () => onNavigate('deposits'),
    },
    {
      label: 'Təsdiqlənmiş depozitlər',
      value: String(metrics.approvedDeposits),
      subtext: 'Virtual balansa əlavə edildi',
      icon: CheckCircle2,
      accent: 'text-emerald-400',
      onClick: () => onNavigate('deposits'),
    },
    {
      label: 'Gözləyən çıxarışlar',
      value: String(metrics.pendingWithdrawals),
      subtext: 'Yoxlanılmalı çıxarış sorğuları',
      icon: ArrowUpFromLine,
      accent: metrics.pendingWithdrawals > 0 ? 'text-amber-400' : 'text-white',
      onClick: () => onNavigate('withdrawals'),
    },
    {
      label: 'Ümumi virtual balans',
      value: formatCurrency(metrics.totalVirtualBalance, 'AZN'),
      subtext: 'Yalnız test simulyasiya vəsaiti',
      icon: Wallet,
      onClick: () => onNavigate('balances'),
    },
    {
      label: 'Açıq əməliyyatlar',
      value: String(metrics.openTrades),
      subtext: 'Aktiv OTC simulyasiya mövqeləri',
      icon: Activity,
      accent: 'text-blue-400',
      onClick: () => onNavigate('trades'),
    },
    {
      label: 'Telegram bot vəziyyəti',
      value: metrics.telegramConnected ? 'Qoşulub' : 'Dayandırılıb',
      subtext: store.telegram.botUsername+" · "+(store.telegram.report?.total||0)+" ssenari",
      icon: Bot,
      accent: metrics.telegramConnected ? 'text-emerald-400' : 'text-rose-400',
      onClick: () => onNavigate('telegram'),
    },
  ];

  const recentDepositsAndTrades = useMemo(() => {
    const depositEvents = store.deposits.slice(0, 3).map((d) => ({
      id: d.id,
      kind: 'Test Depozit',
      accountId: d.accountId,
      amountText: `+${formatCurrency(d.amount, d.currency)}`,
      status: d.status,
      time: d.createdAt,
    }));
    const withdrawalEvents = store.withdrawals.slice(0, 2).map((w) => ({
      id: w.id,
      kind: 'Test Çıxarış',
      accountId: w.accountId,
      amountText: `-${formatCurrency(w.amount, w.currency)}`,
      status: w.status,
      time: w.createdAt,
    }));
    return [...depositEvents, ...withdrawalEvents];
  }, [store.deposits, store.withdrawals]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-[#0B1221] border border-slate-800/80 rounded-xl px-5 py-3.5">
        <div>
          <p className="text-sm font-medium text-white">
            QT Terminal Simulyasiya İcmalı
          </p>
          <p className="text-xs text-slate-400">
            Bütün rəqəmlər test mühitinə aiddir. Real pul və ya real ödəniş əməliyyatı aparılmır.
          </p>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => onNavigate('deposits')}
            className="px-3.5 py-2 rounded-lg bg-blue-600 hover:bg-blue-500 text-xs font-medium text-white transition-colors whitespace-nowrap cursor-pointer"
          >
            Depozit sorğuları ({metrics.pendingDeposits})
          </button>
        </div>
      </div>

      {/* 8 KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {statCards.map((card) => {
          const Icon = card.icon;
          return (
            <button
              key={card.label}
              type="button"
              onClick={card.onClick}
              className="text-left bg-[#0B1221] hover:bg-[#0E172A] border border-slate-800/80 hover:border-slate-700 rounded-xl p-5 transition-colors cursor-pointer group"
            >
              <div className="flex items-center justify-between gap-3 mb-3">
                <span className="text-xs font-medium text-slate-400">{card.label}</span>
                <Icon className="w-4 h-4 text-blue-400 shrink-0" />
              </div>
              <div
                className={`text-2xl font-semibold tabular-nums tracking-tight ${
                  card.accent || 'text-white'
                }`}
              >
                {card.value}
              </div>
              <div className="mt-2 flex items-center justify-between gap-2 text-xs text-slate-500">
                <span className="truncate">{card.subtext}</span>
                <ArrowRight className="w-3.5 h-3.5 opacity-0 group-hover:opacity-100 text-blue-400 transition-opacity shrink-0" />
              </div>
            </button>
          );
        })}
      </div>

      {/* Statistics Chart */}
      <div className="bg-[#0B1221] border border-slate-800/80 rounded-xl p-5 sm:p-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
          <div>
            <h2 className="text-base font-semibold text-white">
              Simulyasiya dövriyyə statistikası
            </h2>
            <p className="text-xs text-slate-400 mt-0.5">
              Test depozitlər, test çıxarışlar və əməliyyat həcmi dinamikası
            </p>
          </div>

          <div
            className="inline-flex items-center p-1 bg-[#070B14] border border-slate-800 rounded-lg self-start"
            role="tablist"
            aria-label="Statistika dövrü"
          >
            {(
              [
                { id: 'daily', label: 'Günlük' },
                { id: 'weekly', label: 'Həftəlik' },
                { id: 'monthly', label: 'Aylıq' },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={period === tab.id}
                onClick={() => {
                  setPeriod(tab.id);
                  setHoveredIndex(null);
                }}
                className={`px-3.5 py-1.5 rounded-md text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
                  period === tab.id
                    ? 'bg-blue-600 text-white'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {/* Chart Legend & Hovered Summary */}
        <div className="flex flex-wrap items-center justify-between gap-4 mb-4 text-xs">
          <div className="flex items-center gap-5">
            <span className="inline-flex items-center gap-2 text-slate-300">
              <span className="w-3 h-2 rounded-xs bg-blue-500 inline-block" />
              Test Depozitlər (AZN)
            </span>
            <span className="inline-flex items-center gap-2 text-slate-300">
              <span className="w-3 h-2 rounded-xs bg-slate-500 inline-block" />
              Test Çıxarışlar (AZN)
            </span>
          </div>

          {hoveredIndex !== null && chartData[hoveredIndex] && (
            <div className="flex items-center gap-3 text-slate-300 font-mono tabular-nums">
              <span className="text-white font-medium">{chartData[hoveredIndex].label}</span>
              <span className="text-blue-400">
                Depozit: {formatCurrency(chartData[hoveredIndex].deposits)}
              </span>
              <span className="text-slate-400">
                Çıxarış: {formatCurrency(chartData[hoveredIndex].withdrawals)}
              </span>
              <span className="text-emerald-400">
                Əməliyyat: {chartData[hoveredIndex].tradesCount}
              </span>
            </div>
          )}
        </div>

        {/* Clean Responsive SVG Bar Chart */}
        <div className="w-full overflow-x-auto">
          <div className="min-w-[540px] h-64 flex items-end gap-3 pt-6 pb-2 px-2 border-b border-slate-800/80">
            {chartData.map((point, idx) => {
              const depHeight = Math.max(8, Math.round((point.deposits / maxDepositVal) * 180));
              const wdrHeight = Math.max(6, Math.round((point.withdrawals / maxDepositVal) * 180));
              const isHovered = hoveredIndex === idx;

              return (
                <div
                  key={point.label}
                  onMouseEnter={() => setHoveredIndex(idx)}
                  onMouseLeave={() => setHoveredIndex(null)}
                  onClick={() => setHoveredIndex((prev) => (prev === idx ? null : idx))}
                  className={`flex-1 flex flex-col items-center gap-2 rounded-lg p-1.5 transition-colors cursor-pointer ${
                    isHovered ? 'bg-slate-800/40' : ''
                  }`}
                >
                  <div className="text-[11px] font-mono tabular-nums text-slate-400">
                    {point.tradesCount} əm.
                  </div>
                  <div className="h-[188px] flex items-end justify-center gap-1.5 w-full">
                    <div
                      style={{ height: `${depHeight}px` }}
                      className="w-4 sm:w-5 rounded-t bg-blue-500 hover:bg-blue-400 transition-all duration-200"
                      title={`${point.label} Depozit: ${formatCurrency(point.deposits)}`}
                    />
                    <div
                      style={{ height: `${wdrHeight}px` }}
                      className="w-4 sm:w-5 rounded-t bg-slate-600 hover:bg-slate-500 transition-all duration-200"
                      title={`${point.label} Çıxarış: ${formatCurrency(point.withdrawals)}`}
                    />
                  </div>
                  <span className="text-xs text-slate-400 font-medium">{point.label}</span>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Recent Transactions & Recent Notifications */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Son əməliyyatlar */}
        <div className="bg-[#0B1221] border border-slate-800/80 rounded-xl overflow-hidden">
          <div className="px-5 py-4 border-b border-slate-800/80 flex items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <ArrowDownToLine className="w-4 h-4 text-blue-400" />
              <h2 className="text-sm font-semibold text-white">Son əməliyyatlar</h2>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('deposits')}
              className="text-xs text-blue-400 hover:text-blue-300 font-medium cursor-pointer"
            >
              Hamısına bax
            </button>
          </div>
          <div className="divide-y divide-slate-800/60">
            {recentDepositsAndTrades.map((item) => (
              <div
                key={item.id}
                className="px-5 py-3.5 flex items-center justify-between gap-4 hover:bg-slate-800/30 transition-colors"
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-2 text-xs text-slate-400">
                    <span className="font-mono text-slate-300">{item.id}</span>
                    <span aria-hidden="true">·</span>
                    <span>{item.kind}</span>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono">{item.accountId}</span>
                  </div>
                  <p className="text-xs text-slate-500 font-mono tabular-nums mt-1">{item.time}</p>
                </div>
                <div className="text-right shrink-0">
                  <p className="text-sm font-semibold font-mono tabular-nums text-white">
                    {item.amountText}
                  </p>
                  <div className="mt-0.5 flex justify-end">
                    <StatusText status={item.status} />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Son bildirişlər */}
        <div className="bg-[#0B1221] border border-slate-800/80 rounded-xl overflow-hidden">
          <div className="px-5 py-4 border-b border-slate-800/80 flex items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <Bell className="w-4 h-4 text-blue-400" />
              <h2 className="text-sm font-semibold text-white">Son bildirişlər</h2>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('notifications')}
              className="text-xs text-blue-400 hover:text-blue-300 font-medium cursor-pointer"
            >
              Bildiriş mərkəzi
            </button>
          </div>
          <div className="divide-y divide-slate-800/60">
            {store.notifications.slice(0, 5).map((ntf) => (
              <div
                key={ntf.id}
                className={`px-5 py-3.5 transition-colors ${
                  ntf.read ? 'hover:bg-slate-800/20' : 'bg-blue-950/15 hover:bg-blue-950/25'
                }`}
              >
                <div className="flex items-center justify-between gap-2 text-xs text-slate-400">
                  <span className="text-blue-400 font-medium">{ntf.category}</span>
                  <span className="font-mono tabular-nums">{ntf.createdAt}</span>
                </div>
                <p className="text-sm font-medium text-white mt-1">{ntf.title}</p>
                <p className="text-xs text-slate-400 mt-0.5">{ntf.message}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
