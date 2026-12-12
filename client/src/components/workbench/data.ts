export async function readToolData<T>(response: Response, ...lists: string[]): Promise<T> {
  const data = await response.json().catch(() => null);
  if (!response.ok || !data || typeof data !== 'object' || data.error) {
    const reason = typeof data?.error === 'string' ? data.error : 'Unable to load tool data';
    throw new Error(`${reason} (${response.status})`);
  }
  if (Array.isArray(data.errors) && data.errors.length) throw new Error(data.errors.join(' · '));
  for (const key of lists) {
    if (!Array.isArray(data[key])) throw new Error(`Missing ${key} data`);
  }
  return data;
}

interface SeriesPoint { date: string; value: number; }
const DAY = 86_400_000;

export function overlayRange(start: string, end: string) {
  const first = Date.parse(start);
  const stop = Date.parse(end) + DAY;
  if (!Number.isFinite(first) || !Number.isFinite(stop) || first >= stop || stop - first > DAY * 366 * 15) {
    throw new Error('Choose a valid date range of up to 15 years.');
  }
  return { first, stop };
}

export async function fetchBTCDaily(start: string, end: string, request: (url: string) => Promise<Response> = fetch) {
  const { first, stop } = overlayRange(start, end);
  const closes = new Map<string, number>();
  // Coinbase caps each response at 300 candles and may include dates before start.
  for (let from = first; from < stop; from += 299 * DAY) {
    const to = Math.min(stop, from + 299 * DAY);
    const query = new URLSearchParams({
      granularity: '86400', start: new Date(from).toISOString(), end: new Date(to).toISOString(),
    });
    const res = await request(`https://api.exchange.coinbase.com/products/BTC-USD/candles?${query}`);
    if (!res.ok) throw new Error(`Coinbase ${res.status}. Retry or shorten the range.`);
    const rows: number[][] = await res.json();
    for (const [seconds, , , , close] of rows) {
      const time = seconds * 1000;
      if (time >= from && time < to && Number.isFinite(close) && close > 0) {
        closes.set(new Date(time).toISOString().slice(0, 10), close);
      }
    }
  }
  if (!closes.size) throw new Error('No BTC prices for this range. Try a different period.');
  return Array.from(closes, ([date, value]) => ({date, value})).sort((a, b) => a.date.localeCompare(b.date));
}
export function matchSignals(prices: SeriesPoint[], signals: SeriesPoint[]) {
  const values = new Map(signals.map(p => [p.date, p.value]));
  const rows = prices.map(({date, value}) => ({
    date, price: value,
    signalUp: values.get(date) === 1 ? value : null,
    signalDown: values.get(date) === 0 ? value : null,
  }));
  if (!rows.some(row => row.signalUp !== null || row.signalDown !== null)) {
    throw new Error('No matching binary signals. Choose a formula returning 0 or 1 on dates with BTC prices.');
  }
  return rows;
}
export function benchmarkName(mode: string) {
  return mode === 'portfolio' ? 'Equal-weight portfolio' : 'BTC buy and hold';
}

export const backtestAssumptions = 'A positive signal earns the next period’s return; otherwise cash earns zero. Missing prices can carry forward. Fees, taxes and slippage are excluded. Results are hypothetical.';
export function portfolioWeights(percent: Record<string, string>) {
  const weights: Record<string, number> = {};
  let sum = 0;
  for (const [asset, raw] of Object.entries(percent)) {
    const value = Number(raw);
    if (!raw.trim() || !Number.isFinite(value) || value < 0 || value > 100) return null;
    sum += value;
    weights[asset] = value / 100;
  }
  return Math.abs(sum - 100) < 1e-8 ? weights : null;
}
