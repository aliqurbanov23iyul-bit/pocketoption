export type NavSectionId =
  | "dashboard"
  | "accounts"
  | "deposits"
  | "withdrawals"
  | "balances"
  | "trades"
  | "otc-assets"
  | "telegram"
  | "signals"
  | "promocodes"
  | "cashback"
  | "notifications"
  | "history"
  | "settings";

export type AccountStatus = "Aktiv" | "Bloklanıb" | "Məhdudlaşdırılıb";

export interface ActiveSession {
  id: string;
  device: string;
  ip: string;
  location: string;
  startedAt: string;
  current: boolean;
}

export interface FinanceRecord {
  id: string;
  type: "Test Depozit" | "Test Çıxarış" | "Balans Düzəlişi" | "Test Keşbek";
  amount: number;
  currency: string;
  description: string;
  timestamp: string;
  status: "Tamamlandı" | "Gözləyir" | "Rədd edildi";
}

export interface Account {
  id: string;
  email: string;
  fullName: string;
  registeredAt: string;
  virtualBalance: number;
  demoBalance: number;
  lastLogin: string;
  status: AccountStatus;
  countryCode: string;
  sessions: ActiveSession[];
  financeHistory: FinanceRecord[];
}

export type RequestStatus =
  "Gözləyir" | "Təsdiqləndi" | "Rədd edildi" | "Ləğv edildi";

export interface DepositRequest {
  id: string;
  accountId: string;
  email: string;
  amount: number;
  currency: "USD" | "EUR" | "AZN" | "USDT";
  paymentMethod: string;
  createdAt: string;
  status: RequestStatus;
  adminNote?: string;
  processedAt?: string;
  isTestSimulation: true;
}

export interface WithdrawalRequest {
  id: string;
  accountId: string;
  email: string;
  amount: number;
  currency: "USD" | "EUR" | "AZN" | "USDT";
  withdrawalMethod: string;
  destinationMasked: string;
  createdAt: string;
  status: RequestStatus;
  adminNote?: string;
  processedAt?: string;
  isTestSimulation: true;
}

export type TradeDirection = "Yuxarı" | "Aşağı";
export type TradeStatus = "Açıq" | "Qazanıldı" | "İtirildi";

export interface TradeOperation {
  id: string;
  accountId: string;
  asset: string;
  direction: TradeDirection;
  amount: number;
  payoutPercent: number;
  durationLabel: string;
  entryPrice: number;
  currentOrExitPrice: number;
  pnl: number;
  status: TradeStatus;
  openedAt: string;
}

export type AssetCategory = "Valyuta" | "Kripto" | "Əmtəə" | "İndeks" | "Səhm";

export interface OtcAsset {
  id: string;
  symbol: string;
  name: string;
  baseCountry: string;
  quoteCountry?: string;
  category: AssetCategory;
  payoutPercent: number;
  active: boolean;
  volatilityLabel: "Aşağı" | "Orta" | "Yüksək";
  updatedAt: string;
}

export interface SignalHistoryItem {
  id: string;
  asset: string;
  direction: TradeDirection;
  duration: string;
  channel: string;
  sentAt: string;
  deliveryStatus: "Uğurlu" | "Uğursuz";
  latencyMs: number;
  note?: string;
}

export interface AuthorizedTelegramAccount {
  id: string;
  telegramId: string;
  username: string;
  role: "Baş Admin" | "Siqnal Operatoru";
  addedAt: string;
}

export interface TelegramBotState {
  health?: {
    checked: string;
    ok: boolean;
    hook: boolean;
    buttons: boolean;
    pending: number;
  };
  report?: import("../components/ScenarioPanel").Report;
  subscribers?: number;
  connected: boolean;
  botUsername: string;
  channelId: string;
  maskedToken: string;
  autoDispatch: boolean;
  defaultDuration: string;
  defaultAsset: string;
  totalSent: number;
  successfulSent: number;
  failedSent: number;
  signalHistory: SignalHistoryItem[];
  authorizedAccounts: AuthorizedTelegramAccount[];
}

export interface PromoCode {
  id: string;
  code: string;
  bonusPercent: number;
  minDeposit: number;
  maxUses: number;
  usedCount: number;
  expiresAt: string;
  active: boolean;
  description: string;
}

export interface CashbackEntry {
  id: string;
  accountId: string;
  email: string;
  tierName: "Bürünc" | "Gümüş" | "Qızıl" | "Platin";
  lossAmount: number;
  cashbackPercent: number;
  calculatedAmount: number;
  periodLabel: string;
  status: "Gözləyir" | "Təsdiqləndi";
}

export type NotificationCategory =
  "Depozit" | "Çıxarış" | "Sistem" | "Telegram";

export interface AdminNotification {
  id: string;
  category: NotificationCategory;
  title: string;
  message: string;
  createdAt: string;
  read: boolean;
  relatedId?: string;
}

export interface AuditLogItem {
  id: string;
  timestamp: string;
  adminUser: string;
  category:
    | "Giriş"
    | "Depozit"
    | "Çıxarış"
    | "Balans"
    | "OTC"
    | "Telegram"
    | "Tənzimləmə"
    | "Hesab";
  targetId: string;
  action: string;
  details: string;
  ipAddress: string;
}

export interface PlatformSettings {
  simulationModeLabel: string;
  apiBaseUrl: string;
  neonDatabaseTarget: string;
  soundNotificationsEnabled: boolean;
  requireConfirmationModals: boolean;
  sessionTimeoutMinutes: number;
  autoCloseExpiredSignals: boolean;
  maxTestDepositLimit: number;
}

export interface ChartSeriesPoint {
  label: string;
  deposits: number;
  withdrawals: number;
  tradesCount: number;
}

export interface AdminStore {
  accounts: Account[];
  deposits: DepositRequest[];
  withdrawals: WithdrawalRequest[];
  trades: TradeOperation[];
  otcAssets: OtcAsset[];
  telegram: TelegramBotState;
  promocodes: PromoCode[];
  cashback: CashbackEntry[];
  notifications: AdminNotification[];
  auditLogs: AuditLogItem[];
  settings: PlatformSettings;
}

export interface AdminSession {
  username: string;
  roleLabel: string;
  loggedInAt: string;
  tokenPreview: string;
}
