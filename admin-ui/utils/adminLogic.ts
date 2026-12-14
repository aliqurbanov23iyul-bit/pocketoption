import type {
  Account,
  AssetCategory,
  DepositRequest,
  OtcAsset,
  RequestStatus,
  WithdrawalRequest,
} from '../types/admin';

export interface BalanceAdjustmentInput {
  account: Account;
  balanceType: 'virtual' | 'demo';
  operation: 'add' | 'subtract';
  amount: number;
  reason: string;
}

export interface BalanceAdjustmentResult {
  ok: boolean;
  error?: string;
  nextVirtualBalance?: number;
  nextDemoBalance?: number;
  delta?: number;
}

export function validateAndComputeBalanceAdjustment(
  input: BalanceAdjustmentInput
): BalanceAdjustmentResult {
  if (!Number.isFinite(input.amount) || input.amount <= 0) {
    return { ok: false, error: 'Məbləğ sıfırdan böyük düzgün ədəd olmalıdır.' };
  }

  const trimmedReason = input.reason.trim();
  if (trimmedReason.length < 3) {
    return { ok: false, error: 'Əməliyyat üçün minimum 3 simvoldan ibarət açıqlama yazın.' };
  }

  const current =
    input.balanceType === 'virtual' ? input.account.virtualBalance : input.account.demoBalance;
  const delta = input.operation === 'add' ? input.amount : -input.amount;
  const next = Number((current + delta).toFixed(2));

  if (next < 0) {
    return {
      ok: false,
      error: 'Balans mənfi dəyərə düşə bilməz. Mövcud məbləğdən çox azaltma etmək mümkün deyil.',
    };
  }

  return {
    ok: true,
    nextVirtualBalance: input.balanceType === 'virtual' ? next : input.account.virtualBalance,
    nextDemoBalance: input.balanceType === 'demo' ? next : input.account.demoBalance,
    delta,
  };
}

export function canProcessPendingRequest(status: RequestStatus): boolean {
  return status === 'Gözləyir';
}

export function applyDepositApproval(
  deposit: DepositRequest,
  account: Account,
  adminNote: string,
  timestamp: string
): { ok: boolean; error?: string; updatedDeposit?: DepositRequest; updatedAccount?: Account } {
  if (!canProcessPendingRequest(deposit.status)) {
    return { ok: false, error: 'Yalnız gözləyən depozit sorğuları təsdiqlənə bilər.' };
  }

  const nextBalance = Number((account.virtualBalance + deposit.amount).toFixed(2));
  const updatedDeposit: DepositRequest = {
    ...deposit,
    status: 'Təsdiqləndi',
    adminNote: adminNote.trim() || 'Simulyasiya depoziti təsdiqləndi',
    processedAt: timestamp,
  };

  const updatedAccount: Account = {
    ...account,
    virtualBalance: nextBalance,
    financeHistory: [
      {
        id: `FIN-${deposit.id}`,
        type: 'Test Depozit',
        amount: deposit.amount,
        currency: deposit.currency,
        description: `Təsdiqlənmiş test depoziti (${deposit.paymentMethod})`,
        timestamp,
        status: 'Tamamlandı',
      },
      ...account.financeHistory,
    ],
  };

  return { ok: true, updatedDeposit, updatedAccount };
}

export function applyWithdrawalApproval(
  withdrawal: WithdrawalRequest,
  account: Account,
  adminNote: string,
  timestamp: string
): { ok: boolean; error?: string; updatedWithdrawal?: WithdrawalRequest; updatedAccount?: Account } {
  if (!canProcessPendingRequest(withdrawal.status)) {
    return { ok: false, error: 'Yalnız gözləyən çıxarış sorğuları təsdiqlənə bilər.' };
  }

  if (account.virtualBalance < withdrawal.amount) {
    return {
      ok: false,
      error: 'Hesabın virtual balansı bu test çıxarış məbləğini qarşılamaq üçün kifayət deyil.',
    };
  }

  const nextBalance = Number((account.virtualBalance - withdrawal.amount).toFixed(2));
  const updatedWithdrawal: WithdrawalRequest = {
    ...withdrawal,
    status: 'Təsdiqləndi',
    adminNote: adminNote.trim() || 'Simulyasiya çıxarışı təsdiqləndi',
    processedAt: timestamp,
  };

  const updatedAccount: Account = {
    ...account,
    virtualBalance: nextBalance,
    financeHistory: [
      {
        id: `FIN-${withdrawal.id}`,
        type: 'Test Çıxarış',
        amount: -withdrawal.amount,
        currency: withdrawal.currency,
        description: `Təsdiqlənmiş test çıxarışı (${withdrawal.withdrawalMethod})`,
        timestamp,
        status: 'Tamamlandı',
      },
      ...account.financeHistory,
    ],
  };

  return { ok: true, updatedWithdrawal, updatedAccount };
}

export function filterAccounts(
  accounts: Account[],
  query: string,
  statusFilter: string
): Account[] {
  const q = query.trim().toLowerCase();
  return accounts.filter((acc) => {
    const matchesQuery =
      !q ||
      acc.id.toLowerCase().includes(q) ||
      acc.email.toLowerCase().includes(q) ||
      acc.fullName.toLowerCase().includes(q);
    const matchesStatus = statusFilter === 'Hamısı' || acc.status === statusFilter;
    return matchesQuery && matchesStatus;
  });
}

export function filterRequestsByStatusAndQuery<
  T extends { id: string; accountId: string; email: string; status: RequestStatus }
>(items: T[], statusFilter: 'Hamısı' | RequestStatus, query: string): T[] {
  const q = query.trim().toLowerCase();
  return items.filter((item) => {
    const matchesStatus = statusFilter === 'Hamısı' || item.status === statusFilter;
    const matchesQuery =
      !q ||
      item.id.toLowerCase().includes(q) ||
      item.accountId.toLowerCase().includes(q) ||
      item.email.toLowerCase().includes(q);
    return matchesStatus && matchesQuery;
  });
}

export function filterOtcAssets(
  assets: OtcAsset[],
  query: string,
  categoryFilter: 'Hamısı' | AssetCategory,
  activeFilter: 'Hamısı' | 'Aktiv' | 'Passiv'
): OtcAsset[] {
  const q = query.trim().toLowerCase();
  return assets.filter((asset) => {
    const matchesQuery =
      !q ||
      asset.symbol.toLowerCase().includes(q) ||
      asset.name.toLowerCase().includes(q);
    const matchesCategory = categoryFilter === 'Hamısı' || asset.category === categoryFilter;
    const matchesActive =
      activeFilter === 'Hamısı' ||
      (activeFilter === 'Aktiv' && asset.active) ||
      (activeFilter === 'Passiv' && !asset.active);
    return matchesQuery && matchesCategory && matchesActive;
  });
}

export function formatCurrency(amount: number, currency = 'AZN'): string {
  const formatted = new Intl.NumberFormat('az-AZ', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(amount);
  if (currency === 'USD') return `$${formatted}`;
  if (currency === 'EUR') return `€${formatted}`;
  if (currency === 'AZN') return `${formatted} ₼`;
  return `${formatted} ${currency}`;
}
