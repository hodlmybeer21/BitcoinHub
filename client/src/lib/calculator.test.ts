import test from 'node:test';
import assert from 'node:assert/strict';
import { planAmount, validMonthly, validPlan } from '../components/calculator/dca';

test('only prefill a supported BTC amount, never silently resize a plan', () => {
  assert.equal(planAmount(300, 0.333), 100);
  for (const weight of [0, 0.001, 0.8]) assert.equal(planAmount(2000, weight), null);
  for (const n of [0, 9, 10.5, 1001, NaN]) assert.equal(validMonthly(n), false);
  assert.ok(validMonthly(10) && validMonthly(1000));
});

test('MPT plan limits require whole dollars and months', () => {
  assert.ok(validPlan(10000, 120));
  assert.ok(!validPlan(10001, 1) && !validPlan(10, 121) && !validPlan(100, 1.2));
});
import { calculateDCA } from '../../../api/dca-simulator';
import * as calculator from '../components/calculator/dca';

test('report actual purchase months and fallback valuation, including gaps', () => {
  const result = calculateDCA(100, 2024, { '2024-01': 100, '2024-03': 200 });
  assert.equal(result.btcAccumulated, 1.5);
  assert.equal(result.returnPercent, 50);
  const summary = calculator.describeDca(result, 100);
  assert.match(summary, /2 purchases/);
  assert.match(summary, /2024-01.*2024-03/);
  assert.match(summary, /monthly average/);
  assert.throws(() => calculator.describeDca(result, 200), /inconsistent/i);
  assert.throws(() => calculator.describeDca(calculateDCA(100, 2025, {'2024-01': 100}), 100), /no purchases/i);
});
test('prevent duplicate symbols, partial holdings and out-of-range rates before MPT', () => {
  const btc = {symbol: 'BTC', quantity: 1};
  assert.match(calculator.portfolioIssue([btc, btc], .04), /once/);
  assert.match(calculator.portfolioIssue([btc, {symbol:'', quantity:0}], .04), /quantity/);
  assert.match(calculator.portfolioIssue([btc], .21), /rate/);
  assert.equal(calculator.portfolioIssue([btc], 0), '');
});
