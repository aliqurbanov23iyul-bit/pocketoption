/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useCallback, useEffect, useMemo, useState } from "react";
import { CheckCircle2, XCircle } from "lucide-react";
import { Header } from "./components/Header";
import { LoginScreen } from "./components/LoginScreen";
import { Sidebar } from "./components/Sidebar";
import { AccountsView } from "./components/views/AccountsView";
import { BalancesView } from "./components/views/BalancesView";
import { DashboardView } from "./components/views/DashboardView";
import { DepositsView } from "./components/views/DepositsView";
import { OtcAssetsView } from "./components/views/OtcAssetsView";
import {
  CashbackView,
  PromocodesView,
} from "./components/views/PromoAndCashbackViews";
import { SignalsView } from "./components/views/SignalsView";
import {
  HistoryView,
  NotificationsView,
  SettingsView,
} from "./components/views/SystemViews";
import { TelegramBotView } from "./components/views/TelegramBotView";
import { TradesView } from "./components/views/TradesView";
import { WithdrawalsView } from "./components/views/WithdrawalsView";
import { adminApi } from "./services/api";
import type { AdminSession, AdminStore, NavSectionId } from "./types/admin";
import { playNotificationChime } from "./utils/sound";

interface ToastMessage {
  id: number;
  kind: "success" | "error";
  text: string;
}

export default function App() {
  const [session, setSession] = useState<AdminSession | null>(() => null);
  const [store, setStore] = useState<AdminStore | null>(null);
  const [activeSection, setActiveSection] = useState<NavSectionId>("dashboard");
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [balancePreselectId, setBalancePreselectId] = useState<string | null>(
    null,
  );
  const [toast, setToast] = useState<ToastMessage | null>(null);

  const showToast = useCallback((kind: "success" | "error", text: string) => {
    setToast({ id: Date.now(), kind, text });
  }, []);

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(null), 3200);
    return () => clearTimeout(timer);
  }, [toast]);

  const [ready, setReady] = useState(false);
  useEffect(() => {
    adminApi.auth
      .current()
      .then(setSession)
      .catch(() => setSession(null))
      .finally(() => setReady(true));
    const error = (e: Event) => showToast("error", (e as CustomEvent).detail);
    window.addEventListener("qt-error", error);
    return () => window.removeEventListener("qt-error", error);
  }, []);
  useEffect(() => {
    if (!session) return;
    let live = true,
      previous: string | undefined,
      initial = true,
      timer: number;
    let pending = false;
    let delay = 2500;
    function resume() {
      clearTimeout(timer);
      if (!document.hidden && !pending && live) void refresh();
    }
    async function refresh() {
      pending = true;
      try {
        const data = await adminApi.store.getAll();
        if (!live) return;
        const first = data.notifications[0];
        if (!initial && first && !first.read && previous !== first.id) {
          if (data.settings.soundNotificationsEnabled) playNotificationChime();
          showToast("success", first.title + " · " + first.message);
        }
        previous = first?.id;
        initial = false;
        setStore(data);
        delay = 2500;
      } catch {
        if (live && delay === 2500) showToast("error", "Bağlantı xətası");
        delay = Math.min(delay * 2, 60000);
      } finally {
        pending = false;
        if (live && !document.hidden) timer = window.setTimeout(resume, delay);
      }
    }
    document.addEventListener("visibilitychange", resume);
    resume();
    return () => {
      live = false;
      document.removeEventListener("visibilitychange", resume);
      clearTimeout(timer);
    };
  }, [session]);
  const unreadCount = useMemo(
    () => (store ? store.notifications.filter((n) => !n.read).length : 0),
    [store],
  );

  const pendingDepositsCount = useMemo(
    () =>
      store ? store.deposits.filter((d) => d.status === "Gözləyir").length : 0,
    [store],
  );

  const pendingWithdrawalsCount = useMemo(
    () =>
      store
        ? store.withdrawals.filter((w) => w.status === "Gözləyir").length
        : 0,
    [store],
  );

  const handleLogout = async () => {
    if (session) {
      await adminApi.auth.logout(session.username);
    }
    setSession(null);
    setStore(null);
    setActiveSection("dashboard");
  };

  const handleToggleSound = async () => {
    if (!store || !session) return;
    const next = !store.settings.soundNotificationsEnabled;
    const updated = await adminApi.settings.update(
      { soundNotificationsEnabled: next },
      session.username,
    );
    setStore(updated);
    if (next) playNotificationChime();
  };

  if (!ready) return null;
  if (!session) {
    return (
      <LoginScreen
        onSuccess={(newSession) => {
          setSession(newSession);
          setActiveSection("dashboard");
        }}
      />
    );
  }

  if (!store) {
    return (
      <div className="min-h-screen bg-[#060A13] flex items-center justify-center p-6">
        <div className="text-center space-y-2">
          <div className="w-8 h-8 border-2 border-blue-500 border-t-transparent rounded-full animate-spin mx-auto" />
          <p className="text-xs text-slate-400">
            Simulyasiya məlumatları yüklənir...
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#060A13] text-slate-100 flex">
      <Sidebar
        activeSection={activeSection}
        onSelectSection={(sec) => setActiveSection(sec)}
        onLogout={handleLogout}
        collapsed={sidebarCollapsed}
        onToggleCollapse={() => setSidebarCollapsed((c) => !c)}
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
        pendingDepositsCount={pendingDepositsCount}
        pendingWithdrawalsCount={pendingWithdrawalsCount}
        unreadNotificationsCount={unreadCount}
      />

      <div className="flex-1 min-w-0 flex flex-col">
        <Header
          activeSection={activeSection}
          session={session}
          unreadCount={unreadCount}
          notifications={store.notifications}
          soundEnabled={store.settings.soundNotificationsEnabled}
          onToggleSound={handleToggleSound}
          onOpenMobileMenu={() => setMobileMenuOpen(true)}
          onNavigateNotifications={() => setActiveSection("notifications")}
          onMarkNotificationRead={async (id) => {
            const updated = await adminApi.notifications.markAsRead(id);
            setStore(updated);
          }}
        />

        <main className="flex-1 p-4 lg:p-6 max-w-[1440px] w-full mx-auto">
          {activeSection === "dashboard" && (
            <DashboardView
              store={store}
              onNavigate={(sec) => setActiveSection(sec)}
            />
          )}

          {activeSection === "accounts" && (
            <AccountsView
              accounts={store.accounts}
              trades={store.trades}
              onUpdateStatus={async (accountId, status) => {
                const updated = await adminApi.accounts.updateStatus(
                  accountId,
                  status,
                  session.username,
                );
                setStore(updated);
                showToast(
                  "success",
                  `${accountId} hesabının statusu "${status}" olaraq yeniləndi.`,
                );
              }}
              onTerminateSession={async (accountId, sessionId) => {
                const updated = await adminApi.accounts.terminateSession(
                  accountId,
                  sessionId,
                  session.username,
                );
                setStore(updated);
                showToast(
                  "success",
                  `Sessiya (${sessionId}) uğurla sonlandırıldı.`,
                );
              }}
              onOpenBalanceForAccount={(accountId) => {
                setBalancePreselectId(accountId);
                setActiveSection("balances");
              }}
            />
          )}

          {activeSection === "deposits" && (
            <DepositsView
              deposits={store.deposits}
              accounts={store.accounts}
              onApprove={async (depositId, adminNote) => {
                const res = await adminApi.deposits.approve(
                  depositId,
                  adminNote,
                  session.username,
                );
                setStore(res.store);
                if (res.ok) {
                  showToast(
                    "success",
                    `${depositId} test depozit sorğusu təsdiqləndi.`,
                  );
                }
                return { ok: res.ok, error: res.error };
              }}
              onReject={async (depositId, reason) => {
                const res = await adminApi.deposits.reject(
                  depositId,
                  reason,
                  session.username,
                );
                setStore(res.store);
                if (res.ok) {
                  showToast(
                    "success",
                    `${depositId} test depozit sorğusu rədd edildi.`,
                  );
                }
                return { ok: res.ok, error: res.error };
              }}
            />
          )}

          {activeSection === "withdrawals" && (
            <WithdrawalsView
              withdrawals={store.withdrawals}
              accounts={store.accounts}
              onApprove={async (withdrawalId, adminNote) => {
                const res = await adminApi.withdrawals.approve(
                  withdrawalId,
                  adminNote,
                  session.username,
                );
                setStore(res.store);
                if (res.ok) {
                  showToast(
                    "success",
                    `${withdrawalId} test çıxarış sorğusu təsdiqləndi.`,
                  );
                }
                return { ok: res.ok, error: res.error };
              }}
              onReject={async (withdrawalId, reason) => {
                const res = await adminApi.withdrawals.reject(
                  withdrawalId,
                  reason,
                  session.username,
                );
                setStore(res.store);
                if (res.ok) {
                  showToast(
                    "success",
                    `${withdrawalId} test çıxarış sorğusu rədd edildi.`,
                  );
                }
                return { ok: res.ok, error: res.error };
              }}
            />
          )}

          {activeSection === "balances" && (
            <BalancesView
              accounts={store.accounts}
              preselectedAccountId={balancePreselectId}
              onAdjustBalance={async (params) => {
                const res = await adminApi.balances.adjust({
                  ...params,
                  adminUser: session.username,
                });
                setStore(res.store);
                if (res.ok) {
                  showToast(
                    "success",
                    `${params.accountId} hesabının test balansı yeniləndi.`,
                  );
                }
                return { ok: res.ok, error: res.error };
              }}
            />
          )}

          {activeSection === "trades" && <TradesView trades={store.trades} />}

          {activeSection === "otc-assets" && (
            <OtcAssetsView
              assets={store.otcAssets}
              onSaveAsset={async (asset) => {
                const updated = await adminApi.otcAssets.save(
                  asset,
                  session.username,
                );
                setStore(updated);
                showToast(
                  "success",
                  `${asset.symbol} OTC aktivi yadda saxlanıldı.`,
                );
              }}
              onToggleActive={async (assetId) => {
                const updated = await adminApi.otcAssets.toggleActive(
                  assetId,
                  session.username,
                );
                setStore(updated);
                showToast("success", "OTC aktiv vəziyyəti yeniləndi.");
              }}
            />
          )}

          {activeSection === "telegram" && (
            <TelegramBotView
              onHealth={async () => {
                setStore(await adminApi.telegram.health());
              }}
              onOptions={async (options) => {
                setStore(await adminApi.telegram.options(options));
                showToast("success", "Ssenarilər yeniləndi");
              }}
              telegram={store.telegram}
              otcAssets={store.otcAssets}
              onToggleConnection={async () => {
                const updated = await adminApi.telegram.toggleConnection(
                  session.username,
                );
                setStore(updated);
                showToast(
                  "success",
                  updated.telegram.connected
                    ? "Telegram bot bağlantısı aktivləşdirildi."
                    : "Telegram bot bağlantısı dayandırıldı.",
                );
              }}
              onUpdateSettings={async (patch) => {
                const updated = await adminApi.telegram.updateSettings(
                  patch,
                  session.username,
                );
                setStore(updated);
                showToast("success", "Telegram bot tənzimləmələri yeniləndi.");
              }}
              onAddAuthorized={async (tgId, user, role) => {
                const updated = await adminApi.telegram.addAuthorizedAccount(
                  tgId,
                  user,
                  role,
                  session.username,
                );
                setStore(updated);
                showToast(
                  "success",
                  "Səlahiyyətli Telegram hesabı əlavə edildi.",
                );
              }}
              onRemoveAuthorized={async (id) => {
                const updated = await adminApi.telegram.removeAuthorizedAccount(
                  id,
                  session.username,
                );
                setStore(updated);
                showToast("success", "Səlahiyyətli hesab silindi.");
              }}
              onSendTestSignal={async (params) => {
                if (
                  !window.confirm(
                    "Telegram test siqnalını göndərmək istəyirsiniz?",
                  )
                )
                  return { ok: false };
                const res = await adminApi.telegram.sendTestSignal(
                  params,
                  session.username,
                );
                setStore(res.store);
                showToast(
                  res.ok ? "success" : "error",
                  res.ok
                    ? `${params.asset} test siqnalı göndərildi.`
                    : res.error || "Test siqnalı göndərilmədi.",
                );
                return { ok: res.ok };
              }}
            />
          )}

          {activeSection === "signals" && (
            <SignalsView
              key={store.telegram.report?.settings.durations.join()}
              durations={store.telegram.report?.settings.durations || [60]}
              history={store.telegram.signalHistory}
              otcAssets={store.otcAssets}
              onSendTestSignal={async (params) => {
                if (
                  !window.confirm(
                    "Telegram test siqnalını göndərmək istəyirsiniz?",
                  )
                )
                  return { ok: false };
                const res = await adminApi.telegram.sendTestSignal(
                  params,
                  session.username,
                );
                setStore(res.store);
                showToast(
                  res.ok ? "success" : "error",
                  res.ok
                    ? `${params.asset} test siqnalı yayımlandı.`
                    : res.error || "Test siqnalı göndərilmədi.",
                );
                return { ok: res.ok };
              }}
            />
          )}

          {activeSection === "promocodes" && (
            <PromocodesView
              promocodes={store.promocodes}
              onCreatePromo={async (promo) => {
                const updated = await adminApi.promocodes.create(
                  promo,
                  session.username,
                );
                setStore(updated);
                showToast("success", `${promo.code} promokodu yaradıldı.`);
              }}
              onTogglePromo={async (id) => {
                const updated = await adminApi.promocodes.toggle(
                  id,
                  session.username,
                );
                setStore(updated);
                showToast("success", "Promokod vəziyyəti dəyişdirildi.");
              }}
            />
          )}

          {activeSection === "cashback" && (
            <CashbackView
              entries={store.cashback}
              onApproveCashback={async (id) => {
                const updated = await adminApi.cashback.approve(
                  id,
                  session.username,
                );
                setStore(updated);
                showToast("success", "Test keşbeki virtual balansa köçürüldü.");
              }}
            />
          )}

          {activeSection === "notifications" && (
            <NotificationsView
              notifications={store.notifications}
              soundEnabled={store.settings.soundNotificationsEnabled}
              onToggleSound={handleToggleSound}
              onMarkRead={async (id) => {
                const updated = await adminApi.notifications.markAsRead(id);
                setStore(updated);
              }}
              onMarkAllRead={async () => {
                const updated = await adminApi.notifications.markAllAsRead();
                setStore(updated);
                showToast(
                  "success",
                  "Bütün bildirişlər oxunmuş kimi işarələndi.",
                );
              }}
            />
          )}

          {activeSection === "history" && (
            <HistoryView logs={store.auditLogs} />
          )}

          {activeSection === "settings" && (
            <SettingsView
              settings={store.settings}
              onUpdateSettings={async (patch) => {
                const updated = await adminApi.settings.update(
                  patch,
                  session.username,
                );
                setStore(updated);
                showToast("success", "Platforma tənzimləmələri yeniləndi.");
              }}
            />
          )}
        </main>
      </div>

      {/* Live Toast Feedback */}
      {toast && (
        <div
          role="status"
          className={`fixed bottom-5 right-5 z-50 max-w-sm flex items-center gap-2.5 px-4 py-3 rounded-xl border shadow-2xl text-xs font-medium ${
            toast.kind === "success"
              ? "bg-[#0B1221] border-emerald-500/40 text-emerald-200"
              : "bg-[#0B1221] border-rose-500/40 text-rose-200"
          }`}
        >
          {toast.kind === "success" ? (
            <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
          ) : (
            <XCircle className="w-4 h-4 text-rose-400 shrink-0" />
          )}
          <span>{toast.text}</span>
        </div>
      )}
    </div>
  );
}
