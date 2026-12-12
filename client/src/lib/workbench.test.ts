import test from 'node:test';
import assert from 'node:assert/strict';
import { readToolData } from '../components/workbench/data';

test('HTTP and malformed responses are not successful empty tool lists', async () => {
  const response = (body: object, status = 200) => Response.json(body, {status});
  await assert.rejects(readToolData(response({items: []}, 503), 'items'), /503/);
  await assert.rejects(readToolData(response({error: 'Formula invalid'}), 'series'), /Formula invalid/);
  await assert.rejects(readToolData(response({templates: null}), 'templates'), /templates/);
  await assert.rejects(readToolData(response({cycles: []}), 'cycles', 'universe'), /universe/);
  assert.deepEqual(await readToolData(response({items: []}), 'items'), {items: []});
});
import { fetchBTCDaily } from '../components/workbench/data';

test('default two-year overlay paginates, clips and orders inclusive daily closes', async () => {
  const day = 86400000;
  const request = async (url: string) => {
    const query = new URL(url).searchParams;
    const first = Date.parse(query.get('start')!);
    const last = Date.parse(query.get('end')!);
    assert.ok((last - first) / day <= 299);
    const candles = [];
    for (let t = last; t >= first - day; t -= day) candles.push([t / 1000, 0, 0, 0, 50]);
    return Response.json(candles);
  };
  const points = await fetchBTCDaily('2022-01-01', '2024-01-01', request);
  assert.equal(points.length, 731);
  assert.equal(points[0].date, '2022-01-01');
  assert.equal(points.at(-1)?.date, '2024-01-01');
  await assert.rejects(fetchBTCDaily('2024-01-02', '2024-01-01', request), /range/);
  await assert.rejects(fetchBTCDaily('2024-01-01', '2024-01-01', async () => Response.json([])), /No BTC/);
});
import * as overlay from '../components/workbench/data';

test('counts only binary signal days with matching closes, not extrapolated dates', () => {
  const prices = ['a','b','c'].map(date => ({date, value: 50}));
  const signals = [1, 0, 0.7, 1].map((value, i) => ({date: 'abcd'[i], value}));
  const rows = overlay.matchSignals(prices, signals);
  assert.deepEqual(rows.map(row => [row.signalUp, row.signalDown]), [[50,null],[null,50],[null,null]]);
  assert.throws(() => overlay.matchSignals(prices, signals.slice(2)), /binary/);
});
import { readFileSync } from 'node:fs';
const page = (name: string) => readFileSync(new URL(`../pages/${name}.tsx`, import.meta.url), 'utf8');

test('synced saves never call removed storage shims', () => {
  for (const name of ['PortfolioMPT', 'Workbench']) {
    assert.ok(!/persistSaved(?:Portfolios)?\(/.test(page(name)), name);
  }
});

test('overlay loading and canvas drop handlers are wired', () => {
  assert.ok(/import .*Skeleton/.test(page('WorkbenchOverlay')));
  assert.ok(page('Workbench').includes('onInsertRequest={insertBlock}'));
});

test('dashboard isolates widgets and discloses data delays', () => {
  const dashboard = page('Dashboard');
  assert.ok(dashboard.includes('may be delayed'));
  assert.ok((dashboard.match(/<ErrorBoundary/g) ?? []).length > 10);
});

test('account-free calculator links are not nested interactive controls', () => {
  assert.ok(!/<Link[^>]+><Button/.test(page('PortfolioPaused')));
});
test('backtest displays API benchmark values and distinguishes equal-weight portfolios', () => {
  for (const name of ['Workbench', 'WorkbenchBacktestDetail']) {
    const src = page(name);
    assert.ok(src.includes('stats.benchmarkReturnPct') && src.includes('dataKey="benchmark"'));
    assert.ok(src.includes('benchmarkName('));
  }
  assert.equal(overlay.benchmarkName('portfolio'), 'Equal-weight portfolio');
  assert.equal(overlay.benchmarkName('single_asset'), 'BTC buy and hold');
});

test('do not plot missing data as cash signals when evaluation reports errors', async () => {
  await assert.rejects(readToolData(Response.json({series: [], errors: ['Source failed']}), 'series'), /Source failed/);
});
test('percent inputs convert to fully invested, long-only API fractions', () => {
  assert.deepEqual(overlay.portfolioWeights({BTC:'62.5', IBIT:'37.5'}), {BTC:0.625,IBIT:0.375});
  assert.equal(overlay.portfolioWeights({BTC:'101', IBIT:'-1'}), null);
  assert.equal(overlay.portfolioWeights({BTC:'99.5'}), null);
  assert.equal(overlay.portfolioWeights({BTC:'100', IBIT:''}), null);
});
test('copy actions wait for permission and provide a manual fallback', () => {
  for (const name of ['DCASimulator', 'Workbench', 'WorkbenchBacktestDetail']) {
    const src = page(name);
    assert.ok(src.includes('await navigator.clipboard.writeText(') && src.includes('window.prompt('), name);
    assert.ok(!src.includes('clipboard?.writeText('));
  }
});
