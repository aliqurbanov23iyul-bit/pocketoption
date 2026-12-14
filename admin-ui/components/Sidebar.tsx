import React from 'react';
import {
  Activity,
  ArrowDownToLine,
  ArrowUpFromLine,
  Bell,
  Bot,
  Coins,
  FileClock,
  LayoutDashboard,
  LogOut,
  PanelLeftClose,
  PanelLeftOpen,
  Percent,
  Radio,
  Settings,
  ShieldCheck,
  Ticket,
  Users,
  Wallet,
  X,
} from 'lucide-react';
import type { NavSectionId } from '../types/admin';

export interface NavItemConfig {
  id: NavSectionId;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}

export const NAV_ITEMS: NavItemConfig[] = [
  { id: 'dashboard', label: 'İdarəetmə paneli', icon: LayoutDashboard },
  { id: 'accounts', label: 'Hesablar', icon: Users },
  { id: 'deposits', label: 'Depozitlər', icon: ArrowDownToLine },
  { id: 'withdrawals', label: 'Çıxarışlar', icon: ArrowUpFromLine },
  { id: 'balances', label: 'Balans idarəetməsi', icon: Wallet },
  { id: 'trades', label: 'Ticarət əməliyyatları', icon: Activity },
  { id: 'otc-assets', label: 'OTC aktivləri', icon: Coins },
  { id: 'telegram', label: 'Telegram bot', icon: Bot },
  { id: 'signals', label: 'Test siqnalları', icon: Radio },
  { id: 'promocodes', label: 'Promokodlar', icon: Ticket },
  { id: 'cashback', label: 'Keşbek', icon: Percent },
  { id: 'notifications', label: 'Bildirişlər', icon: Bell },
  { id: 'history', label: 'Sistem tarixçəsi', icon: FileClock },
  { id: 'settings', label: 'Tənzimləmələr', icon: Settings },
];

interface SidebarProps {
  activeSection: NavSectionId;
  onSelectSection: (section: NavSectionId) => void;
  onLogout: () => void;
  collapsed: boolean;
  onToggleCollapse: () => void;
  mobileOpen: boolean;
  onCloseMobile: () => void;
  pendingDepositsCount: number;
  pendingWithdrawalsCount: number;
  unreadNotificationsCount: number;
}

export const Sidebar: React.FC<SidebarProps> = ({
  activeSection,
  onSelectSection,
  onLogout,
  collapsed,
  onToggleCollapse,
  mobileOpen,
  onCloseMobile,
  pendingDepositsCount,
  pendingWithdrawalsCount,
  unreadNotificationsCount,
}) => {
  const getCountForSection = (id: NavSectionId): number => {
    if (id === 'deposits') return pendingDepositsCount;
    if (id === 'withdrawals') return pendingWithdrawalsCount;
    if (id === 'notifications') return unreadNotificationsCount;
    return 0;
  };

  const renderNavContent = (isMobileDrawer: boolean) => {
    const isCompact = collapsed && !isMobileDrawer;

    return (
      <div className="flex flex-col h-full bg-[#080D1A] border-r border-slate-800/80 select-none">
        <div
          className={`h-16 flex items-center border-b border-slate-800/80 px-4 ${
            isCompact ? 'justify-center' : 'justify-between'
          }`}
        >
          {!isCompact && (
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="w-8 h-8 rounded-lg bg-blue-600/15 border border-blue-500/30 flex items-center justify-center text-blue-400 shrink-0">
                <ShieldCheck className="w-4 h-4" />
              </div>
              <span className="text-sm font-semibold text-white tracking-tight truncate">
                QT Terminal
              </span>
            </div>
          )}

          {isMobileDrawer ? (
            <button
              type="button"
              onClick={onCloseMobile}
              aria-label="Menyunu bağla"
              className="p-2 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800/70 transition-colors cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          ) : (
            <button
              type="button"
              onClick={onToggleCollapse}
              aria-label={collapsed ? 'Yan menyunu aç' : 'Yan menyunu yığ'}
              className="p-2 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800/70 transition-colors cursor-pointer"
            >
              {collapsed ? (
                <PanelLeftOpen className="w-4 h-4" />
              ) : (
                <PanelLeftClose className="w-4 h-4" />
              )}
            </button>
          )}
        </div>

        <nav className="flex-1 overflow-y-auto px-2.5 py-3 space-y-1" aria-label="Əsas naviqasiya">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = activeSection === item.id;
            const count = getCountForSection(item.id);

            return (
              <button
                key={item.id}
                type="button"
                title={isCompact ? item.label : undefined}
                onClick={() => {
                  onSelectSection(item.id);
                  if (isMobileDrawer) onCloseMobile();
                }}
                className={`w-full flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors cursor-pointer ${
                  isCompact ? 'justify-center' : 'justify-between'
                } ${
                  active
                    ? 'bg-blue-600 text-white'
                    : 'text-slate-300 hover:text-white hover:bg-slate-800/60'
                }`}
              >
                <span className="flex items-center gap-3 min-w-0">
                  <Icon className={`w-4 h-4 shrink-0 ${active ? 'text-white' : 'text-slate-400'}`} />
                  {!isCompact && <span className="truncate">{item.label}</span>}
                </span>

                {!isCompact && count > 0 && (
                  <span
                    className={`text-xs font-mono tabular-nums shrink-0 ${
                      active ? 'text-blue-100' : 'text-blue-400'
                    }`}
                  >
                    {count}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        <div className="p-2.5 border-t border-slate-800/80">
          <button
            type="button"
            title={isCompact ? 'Çıxış' : undefined}
            onClick={onLogout}
            className={`w-full flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-rose-400 hover:text-rose-300 hover:bg-rose-950/30 transition-colors cursor-pointer ${
              isCompact ? 'justify-center' : ''
            }`}
          >
            <LogOut className="w-4 h-4 shrink-0" />
            {!isCompact && <span>Çıxış</span>}
          </button>
        </div>
      </div>
    );
  };

  return (
    <>
      <aside
        className={`hidden lg:block shrink-0 transition-all duration-200 ${
          collapsed ? 'w-[72px]' : 'w-[260px]'
        }`}
      >
        <div className="sticky top-0 h-screen">{renderNavContent(false)}</div>
      </aside>

      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-[#03060C]/75 backdrop-blur-xs"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <aside className="relative w-[270px] max-w-[85vw] h-full z-10">
            {renderNavContent(true)}
          </aside>
        </div>
      )}
    </>
  );
};
