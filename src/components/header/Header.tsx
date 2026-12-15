import {snapshot,chooseWallet,type Wallet as WalletKey} from '../../live'
import { Coins, GraduationCap, Vault, Wallet, ArrowDownToLine, ArrowLeftRight, ChevronDown, Network } from 'lucide-react';
import './account-menu.css';
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import React, { useEffect, useRef, useState } from "react";
import { BRANDING_CONFIG } from "../../config/branding";
import type { AppNotification, SampleAsset } from "../../types/trading";
import { formatCurrency } from "../../utils/tradingLogic";
import { AppIcon } from "../common/AppIcon";

interface HeaderProps {
  profileOpen:boolean; masked: boolean;
  currentAsset: SampleAsset;
  isFavorite: boolean;
  onToggleFavorite: () => void;
  displayBalance: number;
  targetBalance: number;
  balanceTint: "up" | "down" | "none";
  currency: "USD" | "AZN";
  onChangeCurrency: (currency: "USD" | "AZN") => void;
  onResetBalance: () => void;
  soundMuted: boolean;
  soundVolume: number;
  onToggleSound: () => void;
  onChangeVolume: (val: number) => void;
  notifications: AppNotification[];
  onMarkAllRead: () => void;
  onOpenProfile: () => void;
  onOpenFinancePreview: (tab?: number) => void;
}

export const Header: React.FC<HeaderProps> = ({
  currentAsset,
  isFavorite,
  onToggleFavorite,
  profileOpen,masked,
  displayBalance,
  balanceTint,
  currency,
  onChangeCurrency,
  onResetBalance,
  soundMuted,
  soundVolume,
  onToggleSound,
  onChangeVolume,
  notifications,
  onMarkAllRead,
  onOpenProfile,
  onOpenFinancePreview,
}) => {
  const selected=snapshot.wallet
  const other:WalletKey=selected==='demo'?'virtual':'demo'
  const name=(w:WalletKey)=>w==='demo'?'QT Demo':'QT Real'
  const money=(w:WalletKey)=>masked?'••••':(currency==='AZN'?'₼':'$')+snapshot.balances[w].toLocaleString('en-US',{minimumFractionDigits:2,maximumFractionDigits:2})
  const switchCurrency=()=>onChangeCurrency(currency==='AZN'?'USD':'AZN')
  function showFinance(tab: number) {
    setAccountOpen(false);
    onOpenFinancePreview(tab);
  }
  const reduceMotion = useReducedMotion();
  const [accountOpen, setAccountOpen] = useState(false);

  const [notifOpen, setNotifOpen] = useState(false);

  const accountRef = useRef<HTMLDivElement>(null);

  const notifRef = useRef<HTMLDivElement>(null);

  const unreadCount = notifications.filter((n) => !n.read).length;

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      const target = e.target as Node;
      if (accountRef.current && !accountRef.current.contains(target)) {
        setAccountOpen(false);
      }

      if (notifRef.current && !notifRef.current.contains(target)) {
        setNotifOpen(false);
      }
    };
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setAccountOpen(false);

        setNotifOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleEsc);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleEsc);
    };
  }, []);

  const balanceColorClass =
    balanceTint === "up"
      ? "text-[#32AC41]"
      : balanceTint === "down"
        ? "text-[#F3382C]"
        : "text-white";

  return (
    <header className="h-[56px] lg:h-[60px] w-full bg-[#1C202E] border-b border-[#8EA5C0]/15 px-2.5 lg:px-4 flex items-center justify-between gap-2 shrink-0 relative z-40">
      {/* Left Brand & Favorite */}
      <div className="flex items-center gap-2.5 lg:gap-3 min-w-0">
        <div className="flex items-center gap-2 shrink-0 select-none">
          {BRANDING_CONFIG.logo.endsWith("local-reference.webp") ? (
            <span
              className="po-logo"
              style={{ backgroundImage: "url(" + BRANDING_CONFIG.logo + ")" }}
              role="img"
              aria-label={BRANDING_CONFIG.platformName}
            />
          ) : (
            <>
              <img width="32" height="32" src={BRANDING_CONFIG.logo} alt="" />
              {BRANDING_CONFIG.platformName}
            </>
          )}
        </div>

        <button
          type="button"
          onClick={onToggleFavorite}
          title={
            isFavorite
              ? `${currentAsset.symbol} sevimlilərdən çıxar`
              : `${currentAsset.symbol} sevimlilərə əlavə et`
          }
          aria-label={
            isFavorite
              ? `${currentAsset.symbol} sevimlilərdən çıxar`
              : `${currentAsset.symbol} sevimlilərə əlavə et`
          }
          className={`hidden sm:inline-flex items-center justify-center w-9 h-9 rounded-md border transition-colors ${
            isFavorite
              ? "bg-[#2A3144] border-[#F6AF33]/40 text-[#F6AF33]"
              : "bg-[#23283B] border-[#8EA5C0]/15 text-[#8EA5C0] hover:text-white hover:border-[#8EA5C0]/30"
          }`}
        >
          <AppIcon
            name="trading/favorite"
            size={16}
            filled={isFavorite}
            color={isFavorite ? "#F6AF33" : "#8EA5C0"}
          />
        </button>
      </div>

      {/* Right Controls: Account Dropdown, Reset/Preview, Sound, Notifications, Avatar */}
      <div className="flex items-center gap-2 lg:gap-2.5 shrink-0">
        {/* Account / Virtual Balance Selector */}
        <div className="relative" ref={accountRef}>
          <button
            type="button"
            onClick={() => setAccountOpen((prev) => !prev)}
            aria-expanded={accountOpen}
            aria-label="Hesab menyusu"
            title="Hesab menyusu"
            data-testid="account-selector-btn" data-qt-wallet={selected}
            className="h-10 lg:h-[42px] bg-[#23283B] hover:bg-[#2A3144] border border-[#8EA5C0]/18 rounded-md px-2.5 lg:px-3 flex items-center gap-2 transition-colors"
          >
            <div className="text-left leading-none">
              <div className="qt-caption">
                <span>{name(selected)}</span>
                <span>{currency}</span>
              </div>
              <div
                className={`text-[15px] lg:text-[17px] font-bold tabular-nums mt-0.5 transition-colors duration-300 ${balanceColorClass}`}
                data-testid="virtual-balance"
              >
                {masked
                  ? "••••••"
                  : displayBalance.toLocaleString("en-US", {
                      minimumFractionDigits:2,maximumFractionDigits: 2,
                    })}
              </div>
            </div>
            {selected==="virtual"&&<small className="qt-test-label">TEST</small>}<i className="qt-caret" aria-hidden="true" />
          </button>

          <AnimatePresence>
          {accountOpen && (
            <motion.div
              initial={reduceMotion ? false : { opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={reduceMotion ? undefined : { opacity: 0, y: -5 }}
              transition={{ duration: 0.18, ease: "easeOut" }}
              role="dialog"
              aria-label="Hesab seçimi"
              className="qt-menu"
            >
              <section>
                <div className="qt-row">
                  {selected==='demo'?<GraduationCap/>:<Coins/>}
                  <div>{name(selected)} <em className="qt-mode">Simulyasiya</em><small>{money(selected)}</small></div>
                  <button className="qt-unit" aria-label="Valyutanı dəyiş" onClick={switchCurrency}>{currency}</button>
                </div>
                <div className="qt-actions">
                  <button onClick={() => showFinance(0)}><Wallet/> Balansı artırın</button>
                  <button onClick={() => showFinance(2)} aria-label="Çıxarış" title="Çıxarış"><ArrowDownToLine/></button>
                  <button onClick={switchCurrency} aria-label="USD / AZN" title="USD / AZN"><ArrowLeftRight/></button>
                </div>
              </section>
              <button type="button" data-wallet-choice={other} className="qt-row qt-switch" onClick={()=>chooseWallet(other)}>
                {other==='demo'?<GraduationCap/>:<Coins/>}
                <div>{name(other)}{other==='virtual'&&<em className="qt-mode"> · Test</em>}<small>{money(other)}</small></div>
              </button>
              <details>
                <summary className="qt-row"><Network/>Forex<ChevronDown className="qt-down"/></summary>
                <p className="px-3 pb-3 text-sm text-slate-400">Forex hesabı qoşulmayıb.</p>
                </details>
              <button className="qt-row" onClick={() => showFinance(1)}><Vault/>Mənim Kassam<span>Açın</span></button>
              <details className="qt-options">
                <summary>Hesab ayarları</summary>
                <div className="p-3">
                                    <div className="mt-2 flex items-center justify-between gap-2">
                    <div className="flex items-center gap-1 bg-[#1E2335] rounded p-0.5">
                      {(["USD", "AZN"] as const).map((curr) => (
                        <button
                          key={curr}
                          type="button"
                          onClick={() => onChangeCurrency(curr)}
                          className={`px-2 py-0.5 text-[11px] font-semibold rounded transition-colors ${
                            currency === curr
                              ? "bg-[#3099F5] text-white"
                              : "text-[#8EA5C0] hover:text-white"
                          }`}
                        >
                          {curr}
                        </button>
                      ))}
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        onResetBalance();
                        setAccountOpen(false);
                      }}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-[#1E2335] hover:bg-[#3099F5]/20 border border-[#8EA5C0]/20 text-[11px] font-medium text-white transition-colors"
                    >
                      <AppIcon
                        name="settings/refresh"
                        size={12}
                        color="#3099F5"
                      />
                      <span>Balansı yenilə</span>
                    </button>
                  </div>
                </div>

                <div className="animate-popover-in mt-1.5 bg-[#262C41] border border-[#8EA5C0]/20 rounded-lg shadow-xl p-3 z-50">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-xs font-semibold text-white">
                      Səs effektləri
                    </span>
                    <button
                      type="button"
                      onClick={onToggleSound}
                      className={`px-2 py-0.5 rounded text-[11px] font-semibold transition-colors ${
                        soundMuted
                          ? "bg-[#1E2335] text-[#8EA5C0] hover:text-white"
                          : "bg-[#32AC41]/20 text-[#32AC41]"
                      }`}
                    >
                      {soundMuted ? "Səssiz" : "Aktiv"}
                    </button>
                  </div>
                  <label className="block text-[11px] text-[#8EA5C0] mb-1">
                    Səs səviyyəsi: {Math.round(soundVolume * 100)}%
                  </label>
                  <input
                    type="range"
                    min={0}
                    max={100}
                    value={Math.round(soundVolume * 100)}
                    onChange={(e) =>
                      onChangeVolume(Number(e.target.value) / 100)
                    }
                    className="w-full accent-[#3099F5] cursor-pointer"
                  />
                </div>

              </details></motion.div>
          )}
          </AnimatePresence>
        </div>

        {/* Finance Preview Button (non-functional preview) */}
        <button
          type="button"
          onClick={() => onOpenFinancePreview()}
          data-wallet="preview"
          className="hidden md:inline-flex items-center gap-2 h-10 px-3.5 rounded-md bg-[#1B6830] hover:bg-[#23813D] border border-[#32AC41]/50 text-white text-xs font-bold tracking-wide transition-colors whitespace-nowrap shrink-0"
        >
          <AppIcon name="finance/wallet" size={20} color="#55b47a" />
          <span>BALANSI ARTIRIN</span>
        </button>

        {/* Profile Avatar */}
        <button
          type="button"
          onClick={onOpenProfile}
          aria-label="Profil bölməsini aç"
          title="Profil"
          data-photo="avatar" aria-haspopup="dialog" aria-expanded={profileOpen}
          className="relative inline-flex items-center justify-center w-9 h-9 lg:w-10 lg:h-10 rounded-full bg-[#2A3144] border border-[#32AC41]/60 text-white hover:border-[#3099F5] transition-colors shrink-0"
        >
          <AppIcon name="profile/avatar" size={18} color="#FFFFFF" />
          <span
            className="absolute bottom-0 right-0 w-2.5 h-2.5 rounded-full bg-[#32AC41] border-2 border-[#1C202E]"
            aria-hidden="true"
          />
        </button>
      </div>
    </header>
  );
};
