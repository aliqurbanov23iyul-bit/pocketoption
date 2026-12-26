import {marketOrigin} from './data/sampleMarketData'
import pages from './pages.json'
const routes = Object.entries(pages)
function readPage() {
  const entry = routes.find(([name]) => location.pathname === '/' + name + '.html')
  const [section, page] = entry?.[1] ?? ['trading', -1]
  const right = ['trades','signals','social','express','pending'].includes(String(section))
  return {
    right: right ? section as RightDrawerSection : null,
    left: right ? 'trading' as const : section as LeftNavSection,
    open: !right && section !== 'trading',
    finance: section === 'finance' ? Number(page) : -1,
    profile: section === 'profile' ? Number(page) : -1,
  }
}
import './components/account/account.css'
import {ProfilePages} from './components/account/ProfilePages'
import {useProfile} from './components/account/profileState'
import { Finance } from "./components/account/Finance";
import { ProfilePanel } from "./components/account/ProfilePanel";
import { TradeGroups } from "./utils/tradeGroups";
import type { Order } from "./components/drawers/Pending";
import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { BRANDING_CONFIG } from "./config/branding";
import { INITIAL_NOTIFICATIONS } from "./data/mockPanelsData";
import {snapshot,sync,tradeRow} from "./live";
import { quote, getSampleOHLCBars } from "./data/sampleMarketData";
import type {
  ActiveIndicator,
  AppNotification,
  ChartDrawing,
  ChartSettings,
  ChartType,
  DrawingToolType,
  IndicatorDefinition,
  LeftNavSection,
  RightDrawerSection,
  SampleAsset,
  SimulatedTrade,
  TimeframeId,
  TradeDirection,
  TradeToastMessage,
  TradingMachineState,
} from "./types/trading";
import { audioEngine } from "./utils/audioEngine";
import {
  clampTradeAmount,
  computeSettlement,
  interpolateBalance,
  resolveTradeOutcome,
  transitionTradingState,
} from "./utils/tradingLogic";
import { AssetSelectorModal } from "./components/chart/AssetSelectorModal";
import { ChartTypePopover } from "./components/chart/ChartTypePopover";
import {
  ChartWorkspace,
  type ChartTradeOverlayItem,
} from "./components/chart/ChartWorkspace";
import { DrawingToolsPopover } from "./components/chart/DrawingToolsPopover";
import { IndicatorsModal } from "./components/chart/IndicatorsModal";
import { RightDrawer } from "./components/drawers/RightDrawer";
import { Header } from "./components/header/Header";
import { HotkeysModal } from "./components/modals/HotkeysModal";
import { LeftSectionDrawer } from "./components/navigation/LeftSectionDrawer";
import { LeftSidebar } from "./components/navigation/LeftSidebar";
import { MobileBottomNav } from "./components/navigation/MobileBottomNav";
import { RightSidebar } from "./components/navigation/RightSidebar";
import { SentimentBar } from "./components/trading/SentimentBar";
import { TradingPanel } from "./components/trading/TradingPanel";

interface ClosingVisual extends ChartTradeOverlayItem {
  closingVisualUntil: number;
}

export default function App() {
  // Navigation & Drawer States
  const [profileOpen, showProfile] = useState(false);
  const demo=useProfile()
 const masked=demo.masked,mask=(masked:boolean)=>demo.patch({masked})
 const [initialPage] = useState(readPage)
 const [profilePage,goProfile]=useState(initialPage.profile)
 const [startSettings,setStartSettings]=useState(false)
 function openPage(i:number){showProfile(false);setRightDrawer(null);setLeftSection('profile');setLeftDrawerOpen(true);goProfile(i)}
  const [financePage, showFinance] = useState(initialPage.finance);

  function openFinance(page: number) {
    showProfile(false);
    setRightDrawer(null);
    setLeftSection("finance");
    setLeftDrawerOpen(true);
    showFinance(page);
  }
  const [leftSection, setLeftSection] = useState<LeftNavSection>(initialPage.left);
  const [leftDrawerOpen, setLeftDrawerOpen] = useState(initialPage.open);
  const inProfile=leftDrawerOpen && leftSection==="profile";
  const inFinance = leftDrawerOpen && leftSection === "finance";
  const [leftCollapsed, setLeftCollapsed] = useState(false);

  const [rightDrawer, setRightDrawer] = useState<RightDrawerSection | null>(initialPage.right);

  useEffect(() => {
    function restorePage() {
      const next = readPage()
      showProfile(false)
      setLeftSection(next.left)
      setLeftDrawerOpen(next.open)
      setRightDrawer(next.right)
      goProfile(next.profile)
      showFinance(next.finance)
    }
    window.addEventListener('popstate', restorePage)
    return () => window.removeEventListener('popstate', restorePage)
  }, [])

  useEffect(() => {
    const section = rightDrawer ?? (leftDrawerOpen ? leftSection : 'trading')
    const tab = section === 'profile' ? profilePage : section === 'finance' ? financePage : -1
    const match = routes.find(([, [key, index]]) => key === section && index === tab)
    const path = match ? '/' + match[0] + '.html' : '/'
    if (location.pathname !== path && !(path === '/' && location.pathname === '/index.html')) {
      history.pushState(null, '', path)
    }
    document.title = String(match?.[1][2] ?? 'Ticarət terminalı') + ' · QT Simulyasiya'
  }, [rightDrawer, leftDrawerOpen, leftSection, profilePage, financePage])

  const [rightCollapsed, setRightCollapsed] = useState(false);

  // Modals & Popovers
  const [assetModalOpen, setAssetModalOpen] = useState(false);
  const [chartTypeOpen, setChartTypeOpen] = useState(false);
  const [indicatorsOpen, setIndicatorsOpen] = useState(false);
  const [drawingOpen, setDrawingOpen] = useState(false);
  const [hotkeysOpen, setHotkeysOpen] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);

  // Account & Balance Simulation
  const [currency, setCurrency] = useState<"USD" | "AZN">(
    snapshot.wallet === "demo" ? "USD" : BRANDING_CONFIG.defaultCurrency,
  );
  const [balance, setBalance] = useState<number>(
    snapshot.balance,
  );
  const [displayBalance, setDisplayBalance] = useState<number>(
    snapshot.balance,
  );
  const [balanceTint, setBalanceTint] = useState<"up" | "down" | "none">(
    "none",
  );
  const balanceAnimRef = useRef<{
    from: number;
    to: number;
    start: number;
    active: boolean;
  }>({
    from: snapshot.balance,
    to: snapshot.balance,
    start: 0,
    active: false,
  });

  // Sound & Hotkeys
  const soundMuted=demo.muted,setSoundMuted=(muted:boolean)=>demo.patch({muted})
 useEffect(()=>audioEngine.setMuted(soundMuted),[soundMuted])
  const [soundVolume, setSoundVolume] = useState(0.35);
  const [hotkeysEnabled, setHotkeysEnabled] = useState(false);

  // Notifications
  const [notifications, setNotifications] = useState<AppNotification[]>(
    INITIAL_NOTIFICATIONS,
  );

  // Asset & Chart Configuration
  const [SAMPLE_ASSETS,setCatalog]=useState(()=>snapshot.assets.filter(a=>a.active));
  const [selectedAsset, setSelectedAsset] = useState<SampleAsset>(
    SAMPLE_ASSETS[1]||SAMPLE_ASSETS[0],
  ); // AUD/CHF sample
  const [favorites, setFavorites] = useState<Set<string>>(
    () => new Set(SAMPLE_ASSETS.filter((a) => a.isFavorite).map((a) => a.id)),
  );
  const [chartType, setChartType] = useState<ChartType>("line");
  const [timeframe, setTimeframe] = useState<TimeframeId>("S1");
  const [chartSettings, setChartSettings] = useState<ChartSettings>({
    showGrid: true,
    snapGrid: true,
    showArea: true,
    showTimer: false,
    autoScroll: true,
    showSentiment: true,
    bullColor: "#48B633",
    bearColor: "#FF4423",
    layoutMode: "1x1",
  });

  // Indicators & Drawings
  const [activeIndicators, setActiveIndicators] = useState<ActiveIndicator[]>(
    [],
  );
  const [drawMap, setDrawMap] = useState<Record<string, ChartDrawing[]>>({});
  const drawings = drawMap[selectedAsset.id] || [];
  const setDrawings = (fn: React.SetStateAction<ChartDrawing[]>) =>
    setDrawMap((all) => ({
      ...all,
      [selectedAsset.id]:
        typeof fn === "function" ? fn(all[selectedAsset.id] || []) : fn,
    }));
  const [activeDrawingTool, setActiveDrawingTool] =
    useState<DrawingToolType | null>(null);
  const [drawColor, setDrawColor] = useState("#3099F5");
  const [drawThickness, setDrawThickness] = useState(2);

  // Trading Ticket State
  const [durationSec, setDurationSec] = useState(30);
  const [amount, setAmount] = useState(2);
  const [hoverDirection, setHoverDirection] = useState<TradeDirection | null>(
    null,
  );
  const [machineState, setMachineState] = useState<TradingMachineState>("idle");

  // Active & Closed Simulated Trades
  const [groups] = useState(() => new TradeGroups());
  const activeRef = useRef<SimulatedTrade[]>([]);
  const visibleFunds = useRef(balance);
  const [activeTrades, setActiveTrades] = useState<SimulatedTrade[]>([]);
  const [closedTrades, setClosedTrades] = useState<SimulatedTrade[]>([]);
  const [closingBadges, setClosingBadges] = useState<ClosingVisual[]>([]);
  const [toast, setToast] = useState<TradeToastMessage | null>(null);
  const [nowMs, setNowMs] = useState(() =>
    typeof performance !== "undefined" ? performance.now() : 0,
  );

  // Live UTC+4 Clock
  const clockSecond = Math.floor((marketOrigin() + nowMs) / 1000);
  const utcClock = useMemo(
    () =>
      new Date((clockSecond + 14400) * 1000).toISOString().slice(11, 19) +
      " UTC+4",
    [clockSecond],
  );
  const scenario=snapshot.training?.scenarios.find(x=>x.asset===selectedAsset.id&&Number(x.ends)>=clockSecond*1000)
  const baseBars = useMemo(
    () => getSampleOHLCBars(selectedAsset, timeframe, nowMs),
    [selectedAsset, timeframe, nowMs],
  );
  const simulatedCurrentPrice = baseBars.at(-1)!.close;
  const [orders, setOrders] = useState<Order[]>([]);
  const funds = useRef(balance);
  const tintTimer = useRef<number>(0);
  const clearTint = () => {
    clearTimeout(tintTimer.current);
    tintTimer.current = window.setTimeout(() => setBalanceTint("none"), 750);
  };
  useEffect(() => () => clearTimeout(tintTimer.current), []);
  // Trigger smooth balance interpolation
  const animateBalanceTo = useCallback(
    (nextBalance: number, tint: "up" | "down" | "none") => {
      funds.current = nextBalance;
      setBalance(nextBalance);
      setBalanceTint(tint);
      balanceAnimRef.current = {
        from: visibleFunds.current,
        to: nextBalance,
        start: performance.now(),
        active: true,
      };
      clearTint();
    },
    [],
  );

  useEffect(() => {
    const tick = () => {
      if (document.hidden && !activeRef.current.length && !orders.length)
        return;
      const t = performance.now();
      setNowMs(t);
      // 1. Balance animation
      if (balanceAnimRef.current.active) {
        const p = Math.min(1, (t - balanceAnimRef.current.start) / 480);
        const val = interpolateBalance(
          balanceAnimRef.current.from,
          balanceAnimRef.current.to,
          p,
        );
        visibleFunds.current = val;
        setDisplayBalance(val);
        if (p >= 1) {
          balanceAnimRef.current.active = false;
        }
      }

      // 2. Check expired active trades
      {
        const prev = activeRef.current;
        const stillOpen: SimulatedTrade[] = [];
        const newlyClosed: SimulatedTrade[] = [];
        for (const tr of prev) {
          if (t >= tr.deadlineAt && snapshot.trades.some(x=>x.id===tr.id&&x.status!=="Açıq")) {
            newlyClosed.push(tr);
          } else {
            stillOpen.push(tr);
          }
        }

        if (newlyClosed.length > 0) {
          const completed: SimulatedTrade[] = [];
          const settledList: SimulatedTrade[] = [];
          let totalCredited = 0;
          let lastToast: TradeToastMessage | null = null;
          let lastOutcome: "win" | "loss" | "neutral" = "neutral";

          for (const tr of newlyClosed) {
            const closePrice = snapshot.trades.find(x=>x.id===tr.id).currentOrExitPrice;
            const outcome = resolveTradeOutcome(
              tr.direction,
              tr.entryPrice,
              closePrice,
            );
            const settlement = computeSettlement(
              tr.amount,
              tr.payoutPercent,
              outcome,
            );
            totalCredited += settlement.balanceDelta;

            const finished: SimulatedTrade = {
              ...tr,
              status: "closed",
              closePrice,
              outcome,
              payoutAmount: settlement.payoutAmount,
              profitAmount: settlement.profitAmount,
              dateGroup: new Date(
                marketOrigin() + tr.deadlineAt,
              ).toLocaleDateString("az-AZ", { timeZone: "Asia/Baku" }),
            };
            settledList.push(finished);
            const result = groups.finish(finished);
            if (!result) continue;
            completed.push(result);
            lastOutcome = result.outcome!;

            lastToast = {
              id: `toast-close-${tr.id}`,
              variant: lastOutcome,
              assetSymbol: tr.assetSymbol,
              direction: tr.direction,
              amount: result.amount,
              count: result.count,
              payoutAmount: result.payoutAmount,
              profitAmount: result.profitAmount,
              timestamp: t,
            };
          }

          setClosedTrades((old) => [...settledList, ...old].slice(0, 500));
          setClosingBadges((old) => [
            ...old,
            ...completed.map((s) => ({
              count: s.count,
              id: s.id,
              assetId: s.assetId,
              openedAt: s.openedAt,
              direction: s.direction,
              amount: s.amount,
              entryPrice: s.entryPrice,
              remainingMs: 0,
              status: "closed" as const,
              outcome: s.outcome,
              payoutAmount: s.payoutAmount,
              closingVisualUntil: t + 2600,
            })),
          ]);



          if (lastToast) {
            setToast(lastToast);

            setMachineState(
              lastOutcome === "win"
                ? "closedWin"
                : lastOutcome === "loss"
                  ? "closedLoss"
                  : "closedNeutral",
            );
            audioEngine.play(lastOutcome === "loss" ? "loss" : "win");
          }
        }

        if (newlyClosed.length) {
          activeRef.current = stillOpen;
          setActiveTrades(groups.active());
        }
      }
      // 3. Prune expired closing badges
      setClosingBadges((prev) =>
        prev.some((b) => t >= b.closingVisualUntil)
          ? prev.filter((b) => t < b.closingVisualUntil)
          : prev,
      );
    };
    const id = setInterval(tick, balanceAnimRef.current.active ? 32 : 100);
    return () => clearInterval(id);
  }, [orders, !!balanceAnimRef.current.active]);


 useEffect(()=>{
 let stopped=false,timer=0
 const apply=()=>{
 const {balance,assets,trades}=snapshot
 if(balance!==funds.current)animateBalanceTo(balance,balance>funds.current?'up':'down')
 const active=assets.filter(a=>a.active)
 setCatalog(old=>JSON.stringify(old)===JSON.stringify(active)?old:active)
 setSelectedAsset(old=>{const next=active.find(x=>x.id===old.id)||active[0];return JSON.stringify(old)===JSON.stringify(next)?old:next})
 for(const row of trades.filter(t=>t.status==='Açıq'&&!activeRef.current.some(x=>x.id===t.id))){
 const t=tradeRow(row);groups.add(t);activeRef.current.push(t)
 }
 setActiveTrades(groups.active())
 setClosedTrades(trades.filter(t=>t.status!=='Açıq'&&!activeRef.current.some(x=>x.id===t.id)).map(tradeRow))
 }
 apply();window.addEventListener('qt-sync',apply)
 const poll=async()=>{try{await sync()}catch{}if(!stopped)timer=window.setTimeout(poll,2500)}
 timer=window.setTimeout(poll,2500)
 return ()=>{stopped=true;clearTimeout(timer);window.removeEventListener('qt-sync',apply)}
 },[])
  // Auto-hide toast after 3.2s
  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(null), 3200);
    return () => clearTimeout(timer);
  }, [toast]);

  // Execute Simulated Trade
  const handleExecuteTrade = useCallback(
    async (
      direction: TradeDirection,
      asset = selectedAsset,
      value = amount,
      term = durationSec,
    ) => {
      const stake = clampTradeAmount(value, funds.current);
      if (
        value > 50000 ||
        value > funds.current ||
        value < 1 ||
        !Number.isFinite(value) ||
        !Number.isInteger(term) ||
        term < 3 ||
        term > 14400
      ) {
        audioEngine.play("alert");
        return;
      }
      if (balance < 1 || stake > balance) {
        audioEngine.play("alert");
        return;
      }

      try{await sync('trade',{asset:asset.id,side:direction,amount:stake,duration:term})}catch(e){alert((e as Error).message);return}
      const group=groups.active().find(g=>g.assetId===asset.id&&g.direction===direction)
      if(!group)return
      const t=performance.now()
      setMachineState((prev) => transitionTradingState(prev, "OPEN_TRADE"));
      setMachineState("active");

      setToast({
        id: `toast-open-${group.id}`,
        variant: "opening",
        assetSymbol: asset.symbol,
        direction,
        amount: group.amount,
        count: group.count||1,
        timestamp: t,
      });

      if (group.count === 1) audioEngine.play("opened");
    },
    [amount, balance, selectedAsset, durationSec, animateBalanceTo],
  );

  useEffect(() => {
    const ready = orders.find((o) =>
      o.due ? nowMs >= o.due : (quote(o.asset, nowMs) - o.target) * o.sign >= 0,
    );
    if (ready) {
      setOrders((prev) => prev.filter((o) => o !== ready));
      handleExecuteTrade(
        ready.direction,
        ready.asset,
        ready.amount,
        ready.term,
      );
    }
  }, [nowMs, orders]);
  // Keyboard shortcuts (disabled by default, ignore while editing inputs)
  useEffect(() => {
    if (!hotkeysEnabled || profileOpen || inProfile || inFinance) return;
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === "INPUT" ||
          target.tagName === "TEXTAREA" ||
          target.tagName === "SELECT" ||
          target.isContentEditable)
      ) {
        return;
      }
      if (!e.shiftKey) return;
      const key = e.key.toUpperCase();
      if (key === "W") {
        e.preventDefault();
        handleExecuteTrade("buy");
      } else if (key === "S") {
        e.preventDefault();
        handleExecuteTrade("sell");
      } else if (key === "A") {
        e.preventDefault();
        setAmount((prev) => clampTradeAmount(prev - 5, balance));
      } else if (key === "D") {
        e.preventDefault();
        setAmount((prev) => clampTradeAmount(prev + 5, balance));
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [hotkeysEnabled, handleExecuteTrade, balance, profileOpen, inProfile, inFinance]);

  // Sentiment sample percentage derived cleanly from hover / asset
  const sentimentBuyPercent = useMemo(() => {
    if (hoverDirection === "buy") return 68;
    if (hoverDirection === "sell") return 31;
    const base =
      selectedAsset.symbol === "AUD/CHF OTC"
        ? 67
        : 36 + (selectedAsset.payoutPercent % 29);
    return base;
  }, [hoverDirection, selectedAsset.payoutPercent]);

  const handleToggleFavorite = (assetId: string) => {
    audioEngine.play("click");
    setFavorites((prev) => {
      const next = new Set(prev);
      if (next.has(assetId)) next.delete(assetId);
      else next.add(assetId);
      return next;
    });
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !e.defaultPrevented) {
        setAssetModalOpen(false);
        setChartTypeOpen(false);
        setDrawingOpen(false);
        setIndicatorsOpen(false);
        setHotkeysOpen(false);
        setRightDrawer(null);
        setLeftDrawerOpen(false);
        setActiveDrawingTool(null);
      }
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, []);
  const handleSelectLeft = (section: LeftNavSection) => {
    audioEngine.play("click");
    setRightDrawer(null);
    if(section==="profile"){goProfile(-1);if(inProfile&&profilePage>=0)return}
    if (section === "finance" && inFinance && financePage >= 0) { showFinance(-1); return; }
    if (section === "finance") showFinance(-1);
    if (section === "trading" && window.innerWidth < 1024) {
      setLeftSection("trading");
      setLeftDrawerOpen(false);
      return;
    }
    if (leftSection === section && leftDrawerOpen) {
      setLeftDrawerOpen(false);
    } else {
      setLeftSection(section);
      setLeftDrawerOpen(true);
    }
  };

  const handleToggleRight = (drawer: RightDrawerSection) => {
    audioEngine.play("click");
    setLeftDrawerOpen(false);
    setRightDrawer((prev) => (prev === drawer ? null : drawer));
  };

  const handleToggleFullscreen = () => {
    audioEngine.play("click");
    if (!document.fullscreenElement) {
      void document.documentElement.requestFullscreen?.().catch(() => {});
      setIsFullscreen(true);
    } else {
      void document.exitFullscreen?.().catch(() => {});
      setIsFullscreen(false);
    }
  };

  const chartActiveOverlays: ChartTradeOverlayItem[] = useMemo(
    () =>
      activeTrades
        .filter((t) => t.assetId === selectedAsset.id)
        .map((t) => ({
          id: t.id,
          count: t.count,
          assetId: t.assetId,
          openedAt: t.openedAt,
          direction: t.direction,
          amount: t.amount,
          entryPrice: t.entryPrice,
          remainingMs: Math.max(0, t.deadlineAt - nowMs),
          status: "active",
        })),
    [activeTrades, selectedAsset.id, nowMs],
  );

  return (
    <div
      data-machine-state={machineState}
      className="min-h-screen lg:h-screen w-full flex flex-col bg-[#191D2E] text-white overflow-x-hidden lg:overflow-hidden"
    >
      {/* Top 60px Header */}
      <Header profileOpen={profileOpen}
        currentAsset={selectedAsset}
        isFavorite={favorites.has(selectedAsset.id)}
        onToggleFavorite={() => handleToggleFavorite(selectedAsset.id)}
        displayBalance={displayBalance}
        targetBalance={balance}
        balanceTint={balanceTint}
        currency={currency}
        onChangeCurrency={setCurrency}
        onResetBalance={()=>void sync()}
        soundMuted={soundMuted}
        soundVolume={soundVolume}
        onToggleSound={() => {
          const next = !soundMuted;
          setSoundMuted(next);
          audioEngine.setMuted(next);
          if (!next) audioEngine.play("click");
        }}
        onChangeVolume={(val) => {
          setSoundVolume(val);
          audioEngine.setVolume(val);
        }}
        notifications={notifications}
        onMarkAllRead={() =>
          setNotifications((prev) => prev.map((n) => ({ ...n, read: true })))
        }
        masked={masked}
        onOpenProfile={() => {setStartSettings(false);showProfile(true)}}
        onOpenFinancePreview={(tab = 0) => openFinance(tab)}
      />

      <ProfilePanel d={demo} openPage={openPage} startSettings={startSettings}
        open={profileOpen}
        close={() => showProfile(false)}
        finance={openFinance}
        balance={balance}
        currency={currency}
        trades={closedTrades}
        masked={masked}
        mask={mask}
        muted={soundMuted}
        toggleSound={() => {
          setSoundMuted(!soundMuted);
          audioEngine.setMuted(!soundMuted);
        }}
      />
      {/* Mobile visible simulation label */}
      <div className="lg:hidden px-3 py-1 bg-[#1E2131] border-b border-[#8EA5C0]/12 flex items-center justify-between text-[11px] text-[#8EA5C0]">
        <span>{BRANDING_CONFIG.simulationNotice}{scenario?" · Test #"+scenario.id+" "+scenario.direction:""}</span>
        <span className="tabular-nums">{utcClock}</span>
      </div>

      {/* Main Workspace Row */}
      <main className="flex-1 flex flex-col lg:flex-row min-h-0 relative">
        <LeftSidebar
          activeSection={leftSection}
          drawerOpen={leftDrawerOpen}
          collapsed={leftCollapsed}
          onSelectSection={handleSelectLeft}
          onToggleCollapse={() => setLeftCollapsed((p) => !p)}
        />

        <Finance
          active={inFinance}
          covered={profileOpen}
          page={financePage}
          go={showFinance}
          compact={leftCollapsed}
          masked={masked}
          close={() => {
            setLeftDrawerOpen(false);
            setLeftSection("trading");
          }}
        />
        {inProfile&&<ProfilePages d={demo} rows={closedTrades} currency={currency} compact={leftCollapsed} page={profilePage} go={goProfile} covered={profileOpen} close={()=>{setLeftDrawerOpen(false);setLeftSection('trading')}} settings={()=>{setStartSettings(true);showProfile(true)}}/>}
        <LeftSectionDrawer
          section={leftSection}
          open={leftDrawerOpen && !inFinance && !inProfile}
          onClose={() => {
            setLeftDrawerOpen(false);
            setLeftSection("trading");
          }}
          balance={balance}
          currency={currency}
          closedTrades={closedTrades}
          onResetBalance={()=>void sync()}
        />

        {/* Central Chart Container */}
        <div className="flex-1 flex min-w-0 min-h-[340px] lg:min-h-0 relative">
          <ChartWorkspace
            onRangeInterval={setTimeframe}
            asset={selectedAsset}
            bars={baseBars}
            currentPrice={simulatedCurrentPrice}
            chartType={chartType}
            timeframe={timeframe}
            settings={chartSettings}
            activeIndicators={activeIndicators}
            drawings={drawings}
            activeDrawingTool={activeDrawingTool}
            drawColor={drawColor}
            drawThickness={drawThickness}
            hoverDirection={hoverDirection}
            activeTrades={chartActiveOverlays}
            closingBadges={closingBadges.filter(
              (b) => b.assetId === selectedAsset.id,
            )}
            toast={toast}
            durationSec={durationSec}
            currency={currency}
            utcClock={scenario?utcClock+" · Test #"+scenario.id+" "+scenario.direction:utcClock}
            nowMs={nowMs}
            onOpenAssetSelector={() => {
              audioEngine.play("click");
              setAssetModalOpen(true);
            }}
            onOpenChartTypes={() => {
              audioEngine.play("click");
              setChartTypeOpen(true);
            }}
            onOpenIndicators={() => {
              audioEngine.play("click");
              setIndicatorsOpen(true);
            }}
            onOpenDrawings={() => {
              audioEngine.play("click");
              setDrawingOpen(true);
            }}
            onUpdateSettings={(patch) =>
              setChartSettings((prev) => ({ ...prev, ...patch }))
            }
            onAddDrawing={(d) => setDrawings((prev) => [...prev, d])}
            onCancelDrawingTool={() => setActiveDrawingTool(null)}
          />

          <SentimentBar
            buyPercent={sentimentBuyPercent}
            visible={chartSettings.showSentiment}
          />
        </div>

        {/* Trading Controls Ticket */}
        <TradingPanel
          durationSec={durationSec}
          onChangeDuration={setDurationSec}
          amount={amount}
          onChangeAmount={setAmount}
          payoutPercent={selectedAsset.payoutPercent}
          maxBalance={balance}
          currency={currency}

          onHoverDirection={(dir) => {
            setHoverDirection(dir);
            if (dir === "buy") {
              setMachineState((p) => transitionTradingState(p, "HOVER_BUY"));
            } else if (dir === "sell") {
              setMachineState((p) => transitionTradingState(p, "HOVER_SELL"));
            } else {
              setMachineState((p) => transitionTradingState(p, "LEAVE_HOVER"));
            }
          }}
          onExecuteTrade={handleExecuteTrade}
        />

        {/* Expandable 330px Right Drawer */}
        <RightDrawer
          pending={{
            orders,
            setOrders,
            asset: selectedAsset,
            amount,
            term: durationSec,
            price: simulatedCurrentPrice,
            balance,
            nowMs,
          }}
          section={rightDrawer}
          onClose={() => setRightDrawer(null)}
          activeTrades={activeTrades}
          closedTrades={closedTrades}
          nowMs={nowMs}
          currency={currency}
          onDoubleUpPreview={(tr) => {
            handleExecuteTrade(
              tr.direction,
              SAMPLE_ASSETS.find((a) => a.id === tr.assetId),
              tr.amount,
              tr.durationSec,
            );
          }}
        />

        {/* Right 90px Navigation Sidebar */}
        <RightSidebar
          classic={chartType === "line"}
          toggleMode={() => {
            const line = chartType !== "line";
            setChartType(line ? "line" : "candles");
            setTimeframe(line ? "S1" : "M1");
          }}
          activeDrawer={rightDrawer}
          openTradesCount={activeTrades.length}
          collapsed={rightCollapsed}
          isFullscreen={isFullscreen}
          onToggleDrawer={handleToggleRight}
          onOpenHotkeys={() => {
            audioEngine.play("click");
            setHotkeysOpen(true);
          }}
          onToggleFullscreen={handleToggleFullscreen}
          onToggleCollapse={() => setRightCollapsed((p) => !p)}
        />
      </main>

      {/* Mobile Bottom Navigation */}
      <MobileBottomNav
        extra={(key) => {
          if (key === "hotkeys") setHotkeysOpen(true);
          else if (
            key === "market" ||
            key === "activities" ||
            key === "help" ||
            key === "chat"
          )
            handleSelectLeft(key);
          else handleToggleRight(key);
        }}
        activeLeft={leftSection}
        leftDrawerOpen={leftDrawerOpen}
        activeRight={rightDrawer}
        openTradesCount={activeTrades.length}
        onSelectLeft={handleSelectLeft}
        onToggleRight={handleToggleRight}
      />

      {/* Modals & Chart Popovers */}
      <AssetSelectorModal
        open={assetModalOpen}
        onClose={() => setAssetModalOpen(false)}
        assets={SAMPLE_ASSETS}
        selectedAssetId={selectedAsset.id}
        favorites={favorites}
        onSelectAsset={(asset) => {
          audioEngine.play("click");
          setActiveDrawingTool(null);
          setSelectedAsset(asset);
          setHoverDirection(null);
        }}
        onToggleFavorite={handleToggleFavorite}
      />

      <ChartTypePopover
        open={chartTypeOpen}
        onClose={() => setChartTypeOpen(false)}
        chartType={chartType}
        onChangeChartType={(t) => {
          audioEngine.play("click");
          setChartType(t);
          if (t === "line") setTimeframe("S1");
          else if (chartType === "line" || timeframe === "S1") setTimeframe("M1");
        }}
        timeframe={timeframe}
        onChangeTimeframe={(tf) => {
          audioEngine.play("click");
          setTimeframe(tf);
        }}
        settings={chartSettings}
        onUpdateSettings={(patch) =>
          setChartSettings((prev) => ({ ...prev, ...patch }))
        }
      />

      <IndicatorsModal
        open={indicatorsOpen}
        onClose={() => setIndicatorsOpen(false)}
        activeIndicators={activeIndicators}
        onAddIndicator={(def: IndicatorDefinition) => {
          audioEngine.play("click");
          setActiveIndicators((prev) => [
            ...prev.filter(
              (i) => def.placement !== "subpane" || i.placement !== "subpane",
            ),
            {
              instanceId: `${def.id}-${Date.now()}`,
              indicatorId: def.id,
              name: def.name,
              shortName: def.shortName,
              placement: def.placement,
              period: def.defaultPeriod,
              color: def.defaultColor,
              visible: true,
            },
          ]);
        }}
        onUpdateIndicator={(instanceId, patch) =>
          setActiveIndicators((prev) =>
            prev.map((item) =>
              item.instanceId === instanceId ? { ...item, ...patch } : item,
            ),
          )
        }
        onRemoveIndicator={(instanceId) =>
          setActiveIndicators((prev) =>
            prev.filter((item) => item.instanceId !== instanceId),
          )
        }
      />

      <DrawingToolsPopover
        open={drawingOpen}
        onClose={() => setDrawingOpen(false)}
        activeTool={activeDrawingTool}
        onSelectTool={(tool) => setActiveDrawingTool(tool)}
        drawColor={drawColor}
        onChangeColor={setDrawColor}
        drawThickness={drawThickness}
        onChangeThickness={setDrawThickness}
        drawings={drawings}
        onRemoveDrawing={(id) =>
          setDrawings((prev) => prev.filter((d) => d.id !== id))
        }
        onClearDrawings={() => setDrawings([])}
      />

      <HotkeysModal
        open={hotkeysOpen}
        onClose={() => setHotkeysOpen(false)}
        enabled={hotkeysEnabled}
        onToggleEnabled={() => setHotkeysEnabled((p) => !p)}
      />
    </div>
  );
}


