import React, { useEffect, useRef, useState } from 'react';
import { Bell, Menu, Volume2, VolumeX } from 'lucide-react';
import type { AdminNotification, AdminSession, NavSectionId } from '../types/admin';
import { NAV_ITEMS } from './Sidebar';

interface HeaderProps {
  activeSection: NavSectionId;
  session: AdminSession;
  unreadCount: number;
  notifications: AdminNotification[];
  soundEnabled: boolean;
  onToggleSound: () => void;
  onOpenMobileMenu: () => void;
  onNavigateNotifications: () => void;
  onMarkNotificationRead: (id: string) => void;

}

export const Header: React.FC<HeaderProps> = ({
  activeSection,
  session,
  unreadCount,
  notifications,
  soundEnabled,
  onToggleSound,
  onOpenMobileMenu,
  onNavigateNotifications,
  onMarkNotificationRead,

}) => {
  const [popoverOpen, setPopoverOpen] = useState(false);
  const popoverRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!popoverOpen) return;
    const handleClickOutside = (e: MouseEvent) => {
      if (popoverRef.current && !popoverRef.current.contains(e.target as Node)) {
        setPopoverOpen(false);
      }
    };
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setPopoverOpen(false);
    };
    document.addEventListener('mousedown', handleClickOutside);
    window.addEventListener('keydown', handleKey);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      window.removeEventListener('keydown', handleKey);
    };
  }, [popoverOpen]);

  const currentNav = NAV_ITEMS.find((n) => n.id === activeSection);
  const recentAlerts = notifications.slice(0, 4);

  return (
    <header className="sticky top-0 z-30 h-16 bg-[#070B14]/95 backdrop-blur-md border-b border-slate-800/80 px-4 lg:px-6 flex items-center justify-between gap-4">
      <div className="flex items-center gap-3 min-w-0">
        <button
          type="button"
          onClick={onOpenMobileMenu}
          aria-label="Naviqasiya menyusunu aç"
          className="lg:hidden p-2 rounded-lg text-slate-300 hover:text-white hover:bg-slate-800/70 transition-colors cursor-pointer"
        >
          <Menu className="w-5 h-5" />
        </button>

        <div className="min-w-0">
          <div className="flex items-center gap-2 text-xs text-slate-400">
            <span className="hidden sm:inline">QT Terminal Admin</span>
            <span className="hidden sm:inline" aria-hidden="true">/</span>
            <span className="text-slate-300 truncate">Test Simulyasiya Mühiti</span>
          </div>
          <h1 className="text-base font-semibold text-white truncate">
            {currentNav?.label || 'İdarəetmə paneli'}
          </h1>
        </div>
      </div>

      <div className="flex items-center gap-2 shrink-0">
        <button
          type="button"
          onClick={onToggleSound}
          aria-label={soundEnabled ? 'Bildiriş səsini söndür' : 'Bildiriş səsini aç'}
          title={soundEnabled ? 'Bildiriş səsi aktivdir' : 'Bildiriş səsi söndürülüb'}
          className="p-2 rounded-lg border border-slate-800 bg-[#0B1221] text-slate-300 hover:text-white hover:border-slate-700 transition-colors cursor-pointer"
        >
          {soundEnabled ? <Volume2 className="w-4 h-4 text-blue-400" /> : <VolumeX className="w-4 h-4 text-slate-500" />}
        </button>

        <div className="relative" ref={popoverRef}>
          <button
            type="button"
            onClick={() => setPopoverOpen((prev) => !prev)}
            aria-label={`Bildirişlər (${unreadCount} oxunmamış)`}
            className="relative p-2 rounded-lg border border-slate-800 bg-[#0B1221] text-slate-300 hover:text-white hover:border-slate-700 transition-colors cursor-pointer"
          >
            <Bell className="w-4 h-4" />
            {unreadCount > 0 && (
              <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 rounded-full bg-blue-600 text-white text-[11px] font-mono tabular-nums flex items-center justify-center">
                {unreadCount}
              </span>
            )}
          </button>

          {popoverOpen && (
            <div className="absolute right-0 mt-2 w-80 sm:w-96 bg-[#0B1221] border border-slate-800 rounded-xl shadow-2xl overflow-hidden z-40">
              <div className="px-4 py-3 border-b border-slate-800/80 flex items-center justify-between gap-2">
                <span className="text-sm font-semibold text-white">
                  Son bildirişlər ({unreadCount})
                </span>
                <button
                  type="button"
                  onClick={() => {
                    setPopoverOpen(false);
                    onNavigateNotifications();
                  }}
                  className="text-xs text-blue-400 hover:text-blue-300 font-medium cursor-pointer"
                >
                  Hamısına bax
                </button>
              </div>

              <div className="divide-y divide-slate-800/60 max-h-72 overflow-y-auto">
                {recentAlerts.length === 0 ? (
                  <p className="p-4 text-xs text-slate-400 text-center">Bildiriş mövcud deyil.</p>
                ) : (
                  recentAlerts.map((n) => (
                    <button
                      key={n.id}
                      type="button"
                      onClick={() => {
                        onMarkNotificationRead(n.id);
                      }}
                      className={`w-full text-left px-4 py-3 hover:bg-slate-800/40 transition-colors cursor-pointer ${
                        n.read ? 'opacity-70' : 'bg-blue-950/15'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2 text-xs text-slate-400 mb-1">
                        <span className="text-blue-400 font-medium">{n.category}</span>
                        <span className="font-mono tabular-nums">{n.createdAt}</span>
                      </div>
                      <p className="text-xs font-medium text-white">{n.title}</p>
                      <p className="text-xs text-slate-400 mt-0.5 line-clamp-2">{n.message}</p>
                    </button>
                  ))
                )}
              </div>

              <div className="p-3 bg-[#080D1A] border-t border-slate-800/80 flex items-center gap-2">
                
                
              </div>
            </div>
          )}
        </div>

        <div className="hidden md:flex items-center gap-2.5 pl-2 ml-1 border-l border-slate-800/80">
          <div className="text-right">
            <p className="text-xs font-medium text-white leading-tight">{session.username}</p>
            <p className="text-[11px] text-slate-400 leading-tight">Baş Administrator</p>
          </div>
        </div>
      </div>
    </header>
  );
};
