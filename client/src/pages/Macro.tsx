// BitcoinHub — /macro
// Five-year FRED cards: compare full observations before sampling the sparkline.

import { useMemo, useState } from "react";
import { useQuery, useQueryClient, useIsFetching } from "@tanstack/react-query";
import {
  Card, CardContent, CardDescription, CardHeader, CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ShareChartButton } from '@/components/ShareChartButton';
import { Skeleton } from "@/components/ui/skeleton";
import {
  TrendingUp, TrendingDown, Layers, AlertTriangle, RefreshCw, Filter,
} from "lucide-react";
import {
  AreaChart, Area, ResponsiveContainer, YAxis,
} from "recharts";

interface FredPoint {
  date: string;
  value: number;
}

interface FredSeriesDef {
  id: string;
  name: string;
  category: string;
  unit: string;
  description: string;
  frequency: 'daily' | 'weekly' | 'monthly' | 'quarterly';
  transform: 'none' | 'yoy';
}

interface FredDataPayload {
  seriesId: string;
  definition: FredSeriesDef;
  count: number;
  originalCount: number;
  points: FredPoint[];
  meta: any;
}

interface FredListPayload {
  count: number;
  series: FredSeriesDef[];
  categories: Record<string, FredSeriesDef[]>;
}

const CATEGORY_LABELS: Record<string, string> = {
  liquidity: 'Liquidity',
  rates: 'Rates',
  inflation: 'Inflation',
  employment: 'Employment',
  sentiment: 'Sentiment',
  valuation: 'Valuation',
};

const CATEGORY_COLORS: Record<string, string> = {
  liquidity: '#3b82f6', // blue
  rates: '#8b5cf6',     // purple
  inflation: '#ef4444', // red
  employment: '#10b981',// green
  sentiment: '#06b6d4', // cyan
  valuation: '#ec4899', // pink
};

function useMacroSeries() {
  return useQuery<FredListPayload>({
    queryKey: ['/api/fred/series'],
    refetchInterval: 60 * 60 * 1000,   // 1h — series list rarely changes
    staleTime: 5 * 60 * 1000,
  });
}

function useMacroData(series: FredSeriesDef) {
  // FRED accepts start/end, not days. Allow a warm-up year for CPI transforms.
  const end = new Date();
  const start = new Date(end);
  start.setUTCFullYear(end.getUTCFullYear() - (series.transform === 'yoy' ? 6 : 5));
  const params = new URLSearchParams({
    series_id: series.id, start: start.toISOString().slice(0, 10),
    end: end.toISOString().slice(0, 10), maxPoints: '2300',
  });
  return useQuery<FredDataPayload>({
    queryKey: ['/api/fred/data', params.toString()],
    queryFn: async () => {
      const res = await fetch(`/api/fred/data?${params}`);
      if (!res.ok) {
        const err = await res.text();
        throw new Error(`${res.status}: ${err}`);
      }
      return res.json();
    },
    refetchInterval: 60 * 60 * 1000,   // 1h refresh
    staleTime: 5 * 60 * 1000,
  });
}

function formatValue(value: number, unit: string): string {
  if (value === null || value === undefined || !Number.isFinite(value)) return '—';
  if (unit === 'M USD' && value >= 1_000_000) {
    return `$${(value / 1_000_000).toFixed(2)}T`;
  }
  if (unit === 'M USD') {
    return `$${(value / 1000).toFixed(0)}B`;
  }
  if (unit === 'B USD') {
    return `$${value.toFixed(0)}B`;
  }
  if (unit === '%') {
    return `${value.toFixed(2)}%`;
  }
  if (unit === 'k') {
    return `${value.toLocaleString(undefined, { maximumFractionDigits: 0 })}k`;
  }
  if (unit === 'index') {
    return value.toFixed(2);
  }
  return value.toLocaleString(undefined, { maximumFractionDigits: 2 });
}

// Match the FRED series IDs rather than the legacy catalog captions.
const corrections: Record<string, Partial<FredSeriesDef>> = {
  WTREGEN: { name: 'Treasury General Account', description: 'Weekly average of Treasury deposits at the Federal Reserve.' },
  T5YIE: { name: '5-Year Breakeven Inflation Rate', description: 'Market-implied inflation over the next five years.' },
  TB3MS: { frequency: 'monthly', description: 'Three-month Treasury bill secondary market rate, discount basis.' },
  M1SL: { frequency: 'monthly', description: 'U.S. M1 money supply, seasonally adjusted.' },
  M2SL: { description: 'U.S. M2 money supply, seasonally adjusted. This is not a measure of global liquidity.' },
  ICSA: { unit: 'claims', description: 'New unemployment insurance claims for the week ending on the date shown.' },
  T10Y2Y: { description: '10-year minus 2-year yield. A negative spread means the shorter maturity yields more.' },
  T10Y3M: { description: '10-year minus 3-month yield. Inversion alone does not date a recession.' },
  UNRATE: { description: 'Unemployed people as a share of the civilian labor force.' },
};

function MacroCard({ series: definition }: { series: FredSeriesDef }) {
  const series = { ...definition, ...corrections[definition.id] };
  const q = useMacroData(series);
  const pts = useMemo(() => (q.data?.points ?? []).filter(p =>
    Number.isFinite(p.value) && Number.isFinite(Date.parse(p.date))), [q.data]);
  const last = pts[pts.length - 1];
  const yearAgo = useMemo(() => {
    if (!last) return null;
    const target = new Date(last.date);
    target.setUTCFullYear(target.getUTCFullYear() - 1);
    let best: FredPoint | null = null;
    let distance = 8 * 86400000;
    for (const p of pts) {
      const delta = Math.abs(Date.parse(p.date) - target.getTime());
      if (delta < distance) { best = p; distance = delta; }
    }
    return best;
  }, [pts, last]);
  const suffix = series.unit === '%' ? ' pp' : series.unit === 'index' ? ' pts' : '%';
  const change = !yearAgo ? null : suffix !== '%' ? last.value - yearAgo.value
    : yearAgo.value > 0 ? (last.value / yearAgo.value - 1) * 100 : null;
  const comparison = change === null ? '' : `${change > 0 ? '+' : ''}${change.toFixed(2)}${suffix} YoY`;
  const spark = pts.filter((_, i) => i % Math.ceil(pts.length / 120) === 0 || i === pts.length - 1);

  const color = CATEGORY_COLORS[series.category];

  return (
    <Card>
      <CardHeader className="pb-2">
        <div className="flex items-start justify-between gap-2">
          <div>
            <CardDescription><a className="hover:underline" href={`https://fred.stlouisfed.org/series/${series.id}`}>{series.id} ↗</a></CardDescription>
            <CardTitle className="text-lg">{series.name}</CardTitle>
          </div>
          <div className="flex items-center gap-2">
            <Badge
              variant="outline"
              style={{ borderColor: `${color}66`, color, backgroundColor: `${color}11` }}
            >
              {CATEGORY_LABELS[series.category]}
            </Badge>
              {last && !q.error && (
                <ShareChartButton className="flex-shrink-0" title={`Share ${series.name} on X`}
                  text={`${series.name} (${last.date}): ${formatValue(last.value, series.unit)} ${comparison}\nFRED → bitcoinhub.goodbotai.tech/macro`} />
              )}
          </div>
        </div>
      </CardHeader>
      <CardContent>
        {q.isLoading ? (
          <Skeleton className="h-16 w-full mb-3" />
        ) : q.error ? (
          <div className="text-xs text-muted-foreground flex items-center gap-1 mb-3">
            <AlertTriangle className="w-3 h-3 text-yellow-500" />
            Series unavailable. <button className="underline" onClick={() => q.refetch()}>Retry</button>
          </div>
        ) : !last ? <p>No observations in this period.</p> : (
          <>
            <div className="flex items-baseline gap-3 mb-2">
              <span className="text-3xl font-bold tabular-nums" style={{ color }}>
                {formatValue(last?.value, series.unit)}
              </span>
              {change !== null && (
                <span className="flex items-center text-xs font-medium" title={`Compared with ${yearAgo?.date}`}>
                  {change > 0 ? <TrendingUp className="w-3 h-3 mr-1" /> : change < 0 ? <TrendingDown className="w-3 h-3 mr-1" /> : null}
                  {comparison}
                </span>
              )}
            </div>
            <p className="text-xs text-muted-foreground mb-3 min-h-[2.5rem]">
              {series.description}
            </p>
          </>
        )}
        {!q.error && pts.length > 1 && (
          <div className="h-12 -mx-2">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={spark} margin={{ top: 2, right: 0, left: 0, bottom: 0 }}>
                <defs>
                  <linearGradient id={`spark-${series.id}`} x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor={color} stopOpacity={0.4} />
                    <stop offset="100%" stopColor={color} stopOpacity={0.05} />
                  </linearGradient>
                </defs>
                <YAxis hide domain={['dataMin', 'dataMax']} />
                <Area
                  type="monotone"
                  dataKey="value"
                  stroke={color}
                  strokeWidth={1.5}
                  fill={`url(#spark-${series.id})`}
                  isAnimationActive={false}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        )}
        <div className="mt-2 text-[10px] text-muted-foreground">
          {series.frequency} · {pts[0]?.date ?? '—'} → {last?.date ?? '—'}
        </div>
      </CardContent>
    </Card>
  );
}

export default function Macro() {
  const list = useMacroSeries();
  const [category, setCategory] = useState<string>('all');

  const series = list.data?.series ?? [];
  const filtered = useMemo(() => {
    if (category === 'all') return series;
    return series.filter(s => s.category === category);
  }, [series, category]);

  // Categories with data
  const categories = useMemo(() => {
    const set = new Set<string>();
    series.forEach(s => set.add(s.category));
    return Array.from(set);
  }, [series]);

  const client = useQueryClient();
  const refreshing = useIsFetching({ queryKey: ['/api/fred/data'] }) > 0 || list.isFetching;
  const refreshAll = () => {
    void list.refetch();
    void client.invalidateQueries({ queryKey: ['/api/fred/data'] });
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-3xl font-bold flex items-center gap-2">
            <Layers className="w-7 h-7 text-primary" />
            Macro Indicators
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            Federal Reserve, Treasury, BLS, and Chicago Fed data via the{' '}
            <a
              href="https://fred.stlouisfed.org/"
              target="_blank"
              rel="noopener noreferrer"
              className="underline"
            >
              FRED API
            </a>
            . Dates refer to observations, not releases. Changes compare with the nearest reading within a week of one year earlier. Rates use percentage points (pp).
          </p>
        </div>
        <Button
          variant="ghost"
          size="sm"
          onClick={refreshAll}
          disabled={refreshing}
          className="gap-2"
        >
          <RefreshCw className={`w-4 h-4 ${refreshing ? 'animate-spin' : ''}`} />
          Refresh
        </Button>
      </div>

      {/* Category filter */}
      <div className="flex flex-wrap gap-2 items-center">
        <Filter className="w-4 h-4 text-muted-foreground" />
        <Button
          variant={category === 'all' ? 'default' : 'outline'}
          size="sm"
          onClick={() => setCategory('all')}
        >
          All ({series.length})
        </Button>
        {categories.map(c => (
          <Button
            key={c}
            variant={category === c ? 'default' : 'outline'}
            size="sm"
            onClick={() => setCategory(c)}
            style={category === c ? {
              backgroundColor: `${CATEGORY_COLORS[c]}22`,
              borderColor: `${CATEGORY_COLORS[c]}66`,
              color: CATEGORY_COLORS[c],
            } : {
              borderColor: `${CATEGORY_COLORS[c]}44`,
              color: `${CATEGORY_COLORS[c]}cc`,
            }}
          >
            {CATEGORY_LABELS[c]} ({series.filter(s => s.category === c).length})
          </Button>
        ))}
      </div>

      {/* Cards grid */}
      {list.error ? (
        <Card className="border-red-900/50">
          <CardHeader>
            <CardTitle className="text-red-400 flex items-center gap-2">
              <AlertTriangle className="w-5 h-5" /> Failed to load FRED series
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground mb-3">
              The FRED catalog is unavailable. Retry or follow the source link above.
            </p>
            <Button onClick={refreshAll} className="mt-3">Retry</Button>
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map(s => <MacroCard key={s.id} series={s} />)}
        </div>
      )}
    </div>
  );
}