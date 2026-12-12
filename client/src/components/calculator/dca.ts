export function validMonthly(n: number) {
  return Number.isInteger(n) && n >= 10 && n <= 1000;
}

export function planAmount(monthly: number, weight: number) {
  const amount = Math.round(monthly * weight);
  return validMonthly(amount) ? amount : null;
}

export function validPlan(monthly: number, months: number) {
  return Number.isInteger(monthly) && monthly >= 10 && monthly <= 10000
    && Number.isInteger(months) && months >= 1 && months <= 120;
}
export interface DCAResult {
  totalInvested: number;
  btcAccumulated: number;
  currentValue: number;
  totalReturn: number;
  returnPercent: number;
  satsAccumulated: number;
  priceAtStart: number;
  priceNow: number;
  priceNowSource?: string;
  pricesThrough?: string;
  monthsInvested: number;
  dataPoints: Array<{
    date: string;
    btcHeld: number;
    usdValue: number;
  }>;
}

export function describeDca(result: DCAResult, monthly: number) {
  const { dataPoints, monthsInvested, totalInvested, priceNow, priceNowSource } = result;
  if (!Array.isArray(dataPoints) || !dataPoints.length) {
    throw new Error('No purchases available. Try an earlier year.');
  }
  if (dataPoints.length !== monthsInvested || monthly * monthsInvested !== totalInvested ||
      ![priceNow, result.currentValue, result.totalReturn, result.returnPercent, result.btcAccumulated,
        result.satsAccumulated, result.priceAtStart].every(Number.isFinite) || priceNow <= 0 ||
      dataPoints.some(p => typeof p?.date !== 'string' || !Number.isFinite(p.btcHeld))) {
    throw new Error('Inconsistent DCA data.');
  }
  const last = dataPoints[dataPoints.length - 1].date;
  return `${monthsInvested} ${monthsInvested === 1 ? 'purchase' : 'purchases'}, ${dataPoints[0].date} to ${last}. Valuation: ${priceNowSource || `monthly average ${last}`}.`;
}
export function portfolioIssue(holdings: {symbol: string; quantity: number}[], rate: number) {
  if (!Number.isFinite(rate) || rate < 0 || rate > 0.2) return 'Enter an annual risk-free rate from 0 to 0.20 (20%).';
  if (!holdings.length || holdings.some(h => !h.symbol || !Number.isFinite(h.quantity) || h.quantity <= 0)) {
    return 'Choose an asset and positive quantity for every row or remove the row.';
  }
  if (new Set(holdings.map(h => h.symbol)).size !== holdings.length) return 'List each asset once. Combine duplicate quantities.';
  return '';
}
