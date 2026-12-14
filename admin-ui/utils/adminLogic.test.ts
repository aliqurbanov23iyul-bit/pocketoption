import test from 'node:test';
import assert from 'node:assert/strict';
import {
  applyDepositApproval,
  applyWithdrawalApproval,
  filterAccounts,
  filterOtcAssets,
  filterRequestsByStatusAndQuery,
  validateAndComputeBalanceAdjustment,
} from './adminLogic';
import type { Account, DepositRequest, OtcAsset, WithdrawalRequest } from '../types/admin';

const sampleAccount: Account = {
  id: 'QT-1001',
  email: 'test.user@qtterminal.az',
  fullName: 'Kamran Əliyev',
  registeredAt: '2026-10-01 10:00',
  virtualBalance: 1200,
  demoBalance: 10000,
  lastLogin: '2026-12-13 18:20',
  status: 'Aktiv',
  countryCode: 'AZ',
  sessions: [],
  financeHistory: [],
};

test('validateAndComputeBalanceAdjustment credits virtual balance properly', () => {
  const result = validateAndComputeBalanceAdjustment({
    account: sampleAccount,
    balanceType: 'virtual',
    operation: 'add',
    amount: 250.5,
    reason: 'Test bonus əlavəsi',
  });
  assert.equal(result.ok, true);
  assert.equal(result.nextVirtualBalance, 1450.5);
  assert.equal(result.nextDemoBalance, 10000);
});

test('validateAndComputeBalanceAdjustment prevents negative balance and requires reason', () => {
  const negative = validateAndComputeBalanceAdjustment({
    account: sampleAccount,
    balanceType: 'virtual',
    operation: 'subtract',
    amount: 2000,
    reason: 'Test çıxılma',
  });
  assert.equal(negative.ok, false);

  const missingReason = validateAndComputeBalanceAdjustment({
    account: sampleAccount,
    balanceType: 'demo',
    operation: 'add',
    amount: 100,
    reason: 'ok',
  });
  assert.equal(missingReason.ok, false);
});

test('applyDepositApproval updates pending deposit and adds virtual balance', () => {
  const deposit: DepositRequest = {
    id: 'DEP-901',
    accountId: 'QT-1001',
    email: 'test.user@qtterminal.az',
    amount: 500,
    currency: 'USD',
    paymentMethod: 'Test Kart Simulyasiyası',
    createdAt: '2026-12-13 19:00',
    status: 'Gözləyir',
    isTestSimulation: true,
  };

  const res = applyDepositApproval(deposit, sampleAccount, 'Test təsdiqi', '2026-12-13 19:05');
  assert.equal(res.ok, true);
  assert.equal(res.updatedDeposit?.status, 'Təsdiqləndi');
  assert.equal(res.updatedAccount?.virtualBalance, 1700);
  assert.equal(res.updatedAccount?.financeHistory.length, 1);

  // Re-approving a non-pending deposit must fail
  const duplicate = applyDepositApproval(
    res.updatedDeposit!,
    res.updatedAccount!,
    'Təkrar',
    '2026-12-13 19:06'
  );
  assert.equal(duplicate.ok, false);
});

test('applyWithdrawalApproval deducts virtual balance and guards insufficient funds', () => {
  const withdrawal: WithdrawalRequest = {
    id: 'WDR-301',
    accountId: 'QT-1001',
    email: 'test.user@qtterminal.az',
    amount: 400,
    currency: 'USD',
    withdrawalMethod: 'Test USDT TRC20',
    destinationMasked: 'TQx9...88a1',
    createdAt: '2026-12-13 19:10',
    status: 'Gözləyir',
    isTestSimulation: true,
  };

  const okRes = applyWithdrawalApproval(withdrawal, sampleAccount, 'OK', '2026-12-13 19:12');
  assert.equal(okRes.ok, true);
  assert.equal(okRes.updatedAccount?.virtualBalance, 800);

  const tooLarge: WithdrawalRequest = { ...withdrawal, id: 'WDR-302', amount: 5000 };
  const failRes = applyWithdrawalApproval(tooLarge, sampleAccount, 'Fail', '2026-12-13 19:12');
  assert.equal(failRes.ok, false);
});

test('filtering helpers match ID, email, status, and OTC category', () => {
  const accounts = filterAccounts([sampleAccount], 'qt-1001', 'Hamısı');
  assert.equal(accounts.length, 1);
  assert.equal(filterAccounts([sampleAccount], 'nonexistent', 'Hamısı').length, 0);

  const deposits: DepositRequest[] = [
    {
      id: 'DEP-1',
      accountId: 'QT-1001',
      email: 'a@qt.az',
      amount: 100,
      currency: 'USD',
      paymentMethod: 'Test',
      createdAt: '2026-12-13',
      status: 'Gözləyir',
      isTestSimulation: true,
    },
    {
      id: 'DEP-2',
      accountId: 'QT-1002',
      email: 'b@qt.az',
      amount: 200,
      currency: 'USD',
      paymentMethod: 'Test',
      createdAt: '2026-12-13',
      status: 'Təsdiqləndi',
      isTestSimulation: true,
    },
  ];
  assert.equal(filterRequestsByStatusAndQuery(deposits, 'Gözləyir', '').length, 1);

  const assets: OtcAsset[] = [
    {
      id: 'OTC-1',
      symbol: 'EUR/USD OTC',
      name: 'Avro / ABŞ Dolları OTC',
      baseCountry: 'EU',
      quoteCountry: 'US',
      category: 'Valyuta',
      payoutPercent: 92,
      active: true,
      volatilityLabel: 'Orta',
      updatedAt: '2026-12-13',
    },
  ];
  assert.equal(filterOtcAssets(assets, 'eur', 'Valyuta', 'Aktiv').length, 1);
  assert.equal(filterOtcAssets(assets, 'eur', 'Kripto', 'Aktiv').length, 0);
});
