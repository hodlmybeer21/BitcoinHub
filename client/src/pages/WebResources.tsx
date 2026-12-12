import { ExternalLink, TrendingUp, Activity, Target, Gauge, RefreshCw, FileText } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useQuery } from "@tanstack/react-query";
import { useState } from "react";

const WebResources = () => {
  const [refreshKey, setRefreshKey] = useState(0);

  // Fetch live data from APIs. Audit B11/D8: the old /api/web-resources/m2-chart and
  // /liquidation routes never existed (404), so the cards showed hardcoded 2025 numbers.
  // Now: M2 from /api/liquidity (FRED), BTC + trade buckets from /api/btc/liquidations-recent
  // (Deribit public). Missing data renders "—", never a stale constant.
  const { data: m2Data, isLoading: m2Loading } = useQuery<any>({
    queryKey: ['/api/liquidity', refreshKey],
    refetchInterval: 60 * 60 * 1000,
  });

  const { data: liquidationData, isLoading: liquidationLoading } = useQuery<any>({
    queryKey: ['/api/btc/liquidations-recent', refreshKey],
    refetchInterval: 2 * 60 * 1000, // Refresh every 2 minutes
  });
  const m2Value: number | undefined = m2Data?.indicators?.m2?.value;
  const m2Yoy: number | null | undefined = m2Data?.indicators?.m2?.change;
  const btcIndex: number | undefined = liquidationData?.btcIndexPrice;
  const busiest = Array.isArray(liquidationData?.buckets)
    ? [...liquidationData.buckets].sort((a: any, b: any) => (b.notionalUsd ?? 0) - (a.notionalUsd ?? 0))[0]
    : undefined;
  const usd0 = (n: number) => `$${Math.round(n).toLocaleString('en-US')}`;

  const { data: piCycleData, isLoading: piCycleLoading } = useQuery<any>({
    queryKey: ['/api/web-resources/pi-cycle', refreshKey],
    refetchInterval: 60 * 60 * 1000, // Refresh every hour
  });

  const { data: fearGreedData, isLoading: fearGreedLoading } = useQuery<any>({
    queryKey: ['/api/web-resources/fear-greed', refreshKey],
    refetchInterval: 10 * 60 * 1000, // Refresh every 10 minutes
  });

  const { data: bullMarketData, isLoading: bullMarketLoading } = useQuery<any>({
    queryKey: ['/api/indicators/bull-market-signals', refreshKey],
    refetchInterval: 5 * 60 * 1000, // Refresh every 5 minutes
  });

  const handleRefreshAll = () => {
    setRefreshKey(prev => prev + 1);
  };

  return (
    <div className="flex flex-col min-h-screen bg-background p-6">
      <header className="mb-8">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-foreground mb-2">Web Resources</h1>
            <p className="text-muted-foreground">Compare the figures here with the linked charts. Watch for differences in dates, markets and units.</p>
          </div>
          <Button onClick={handleRefreshAll} variant="outline" size="sm">
            <RefreshCw className="h-4 w-4 mr-2" />
            Refresh All
          </Button>
        </div>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Bitcoin and U.S. M2 */}
        <Card className="bg-card border-border dark:bg-card">
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="p-2 bg-blue-600 rounded-lg">
                  <TrendingUp className="h-4 w-4 text-white" />
                </div>
                <CardTitle className="text-lg font-semibold text-foreground">
                  Bitcoin and U.S. M2
                </CardTitle>
              </div>
              <Button 
                variant="outline" 
                size="sm" 
                className="text-foreground border-border hover:bg-muted"
                onClick={() => window.open('https://charts.bgeometrics.com/m2_global.html', '_blank')}
              >
                <ExternalLink className="h-3 w-3 mr-1" />
                Global chart
              </Button>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="bg-muted/50 rounded-lg p-4 border border-border">
              <div className="flex items-center justify-between mb-3">
                <h4 className="font-semibold text-foreground">M2 Money Supply vs BTC Price</h4>
                <Badge variant="secondary" className="text-xs">
                  {m2Loading ? 'Loading...' : 'Monthly M2'}
                </Badge>
              </div>
              {m2Loading ? (
                <div className="flex justify-center py-4">
                  <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-blue-600"></div>
                </div>
              ) : (
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">M2 (FRED M2SL):</span>
                    <span className="font-medium text-foreground" data-testid="wr-m2">
                      {typeof m2Value === 'number' && m2Value > 0 ? `$${(m2Value / 1e3).toFixed(2)}T` : '—'}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">BTC Price:</span>
                    <span className="font-medium text-foreground" data-testid="wr-btc">
                      {typeof btcIndex === 'number' && btcIndex > 0 ? usd0(btcIndex) : '—'}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">M2 Growth YoY:</span>
                    <span className="font-medium text-foreground" data-testid="wr-m2-yoy">
                      {typeof m2Yoy === 'number' ? `${m2Yoy >= 0 ? '+' : ''}${m2Yoy.toFixed(1)}%` : '—'}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">M2 observation:</span>
                    <span className="font-medium text-foreground">{m2Data?.indicators?.m2?.asOf ?? '—'}</span>
                  </div>
                </div>
              )}
            </div>
            <div className="text-xs text-center text-muted-foreground pt-2 border-t border-border">
              <a className="underline" href="https://fred.stlouisfed.org/series/M2SL">FRED M2SL</a> measures U.S. money supply. The linked chart uses global M2. Compare BTC at the same month-end before drawing conclusions.
            </div>
          </CardContent>
        </Card>

        {/* Binance BTC options and liquidations */}
        <Card className="bg-card border-border">
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="p-2 bg-purple-600 rounded-lg">
                  <Activity className="h-4 w-4 text-white" />
                </div>
                <CardTitle className="text-lg font-semibold text-foreground">
                  BTC options and liquidations
                </CardTitle>
              </div>
              <Button 
                variant="outline" 
                size="sm" 
                className="text-foreground border-border hover:bg-muted"
                onClick={() => window.open('https://www.coinglass.com/pro/futures/LiquidationHeatMap', '_blank')}
              >
                <ExternalLink className="h-3 w-3 mr-1" />
                View Heatmap
              </Button>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="bg-muted/50 rounded-lg p-4 border border-border">
              <div className="flex items-center justify-between mb-3">
                <h4 className="font-semibold text-foreground">Deribit options trades</h4>
                <Badge variant="secondary" className="text-xs">
                  {liquidationLoading ? 'Loading...' : liquidationData?.totalTrades ? `Last ${liquidationData.totalTrades} trades` : '—'}
                </Badge>
              </div>
              {liquidationLoading ? (
                <div className="flex justify-center py-4">
                  <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-purple-600"></div>
                </div>
              ) : (
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">BTC index (Deribit):</span>
                    <span className="font-medium text-foreground">
                      {typeof btcIndex === 'number' && btcIndex > 0 ? usd0(btcIndex) : '—'}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Estimated trade value:</span>
                    <span className="font-medium text-foreground">
                      {typeof liquidationData?.totalNotionalUsd === 'number' ? usd0(liquidationData.totalNotionalUsd) : '—'}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Largest zone by value:</span>
                    <span className="font-medium text-foreground" data-testid="wr-busiest">
                      {busiest ? `${busiest.label} vs spot` : '—'}
                    </span>
                  </div>
                </div>
              )}
            </div>
            <div className="text-xs text-center text-muted-foreground pt-2 border-t border-border">
              An option strike tells you where a contract can be exercised. It doesn’t tell you where a leveraged trader gets liquidated. CoinGlass estimates those levels separately.
            </div>
          </CardContent>
        </Card>

        {/* Bitcoin Pi Cycle Top Indicator */}
        <Card className="bg-card border-border">
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="p-2 bg-green-600 rounded-lg">
                  <Target className="h-4 w-4 text-white" />
                </div>
                <CardTitle className="text-lg font-semibold text-foreground">
                  Pi Cycle Top Indicator
                </CardTitle>
              </div>
              <Button 
                variant="outline" 
                size="sm" 
                className="text-foreground border-border hover:bg-muted"
                onClick={() => window.open('https://www.bitcoinmagazinepro.com/charts/pi-cycle-top-indicator/', '_blank')}
              >
                <ExternalLink className="h-3 w-3 mr-1" />
                View Indicator
              </Button>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="bg-muted/50 rounded-lg p-4 border border-border">
              <div className="flex items-center justify-between mb-3">
                <h4 className="font-semibold text-foreground">Cycle Analysis</h4>
                <Badge variant="secondary" className="text-xs">
                  {piCycleLoading ? 'Loading...' : '24h Resolution'}
                </Badge>
              </div>
              {piCycleLoading ? (
                <div className="flex justify-center py-4">
                  <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-green-600"></div>
                </div>
              ) : (
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">111DMA Position:</span>
                    <span className="font-medium text-foreground">
                      {piCycleData?.crossStatus === 'Crossing' ? 'Within 0.5% of 2 × 350DMA' : piCycleData?.crossStatus ? `${piCycleData.crossStatus} 2 × 350DMA` : '—'}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">111DMA Price:</span>
                    <span className="font-medium text-foreground">
                      {typeof piCycleData?.price111DMA === 'number' ? `$${piCycleData.price111DMA.toLocaleString()}` : '—'}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">350DMA x 2:</span>
                    <span className="font-medium text-foreground" data-testid="wr-350x2">
                      {typeof piCycleData?.price350DMAx2 === 'number' ? `$${piCycleData.price350DMAx2.toLocaleString()}` : '—'}
                    </span>
                  </div>
                </div>
              )}
            </div>
            <div className="text-xs text-center text-muted-foreground pt-2 border-t border-border">
              The 111-day average has to move from below to above twice the 350-day average to register an upward cross. Being above it today doesn’t date the crossing.
            </div>
          </CardContent>
        </Card>

        {/* CMC Crypto Fear and Greed Index */}
        <Card className="bg-card border-border">
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="p-2 bg-orange-500 rounded-lg">
                  <Gauge className="h-4 w-4 text-white" />
                </div>
                <CardTitle className="text-lg font-semibold text-foreground">
                  Fear and Greed Index
                </CardTitle>
              </div>
              <Button 
                variant="outline" 
                size="sm" 
                className="text-foreground border-border hover:bg-muted"
                onClick={() => window.open('https://alternative.me/crypto/fear-and-greed-index/', '_blank')}
              >
                <ExternalLink className="h-3 w-3 mr-1" />
                View Index
              </Button>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="bg-muted/50 rounded-lg p-4 border border-border">
              <div className="flex items-center justify-between mb-3">
                <h4 className="font-semibold text-foreground">Market Sentiment</h4>
                <Badge variant="secondary" className="text-xs">
                  {fearGreedLoading ? 'Loading...' : 'Daily'}
                </Badge>
              </div>
              {fearGreedLoading ? (
                <div className="flex justify-center py-8">
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-orange-500"></div>
                </div>
              ) : (
                <>
                  <div className="text-center mb-4">
                    <div className="text-6xl font-bold text-orange-500 mb-2">
                      {fearGreedData?.currentValue ?? '—'}
                    </div>
                    <div className="text-lg font-medium text-foreground">
                      {fearGreedData?.classification ?? '—'}
                    </div>
                  </div>
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Yesterday:</span>
                      <span className="font-medium text-foreground">
                        {fearGreedData?.yesterday ?? '—'}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Last Week:</span>
                      <span className="font-medium text-foreground">
                        {fearGreedData?.lastWeek ?? '—'}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Yearly High:</span>
                      <span className="font-medium text-green-500">
                        {fearGreedData?.yearlyHigh ? `${fearGreedData.yearlyHigh.value} (${fearGreedData.yearlyHigh.date})` : '—'}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Yearly Low:</span>
                      <span className="font-medium text-red-500">
                        {fearGreedData?.yearlyLow ? `${fearGreedData.yearlyLow.value} (${fearGreedData.yearlyLow.date})` : '—'}
                      </span>
                    </div>
                  </div>
                </>
              )}
            </div>
            <div className="text-xs text-center text-muted-foreground pt-2 border-t border-border">
              Alternative.me includes price momentum in the index. A rally and a higher score can be two readings of the same move.
            </div>
          </CardContent>
        </Card>

        {/* Bitcoin White Paper */}
        <Card className="bg-card border-border">
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="p-2 bg-amber-500 rounded-lg">
                  <FileText className="h-4 w-4 text-white" />
                </div>
                <CardTitle className="text-lg font-semibold text-foreground">
                  Bitcoin White Paper
                </CardTitle>
              </div>
              <Button 
                variant="outline" 
                size="sm" 
                className="text-foreground border-border hover:bg-muted"
                onClick={() => window.open('https://bitcoin.org/bitcoin.pdf', '_blank')}
              >
                <ExternalLink className="h-3 w-3 mr-1" />
                Read PDF
              </Button>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="bg-muted/50 rounded-lg p-4 border border-border">
              <div className="flex items-center justify-between mb-3">
                <h4 className="font-semibold text-foreground">Original Bitcoin Paper</h4>
                <Badge variant="secondary" className="text-xs">
                  Historical
                </Badge>
              </div>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Title:</span>
                  <span className="font-medium text-foreground">
                    Bitcoin: A Peer-to-Peer Electronic Cash System
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Author:</span>
                  <span className="font-medium text-foreground">
                    Satoshi Nakamoto
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Published:</span>
                  <span className="font-medium text-foreground">October 31, 2008</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Pages:</span>
                  <span className="font-medium text-foreground">9 pages</span>
                </div>
                <div className="pt-2">
                  <p className="text-xs text-muted-foreground leading-relaxed">
                    Start with §2. If I sign two payments spending the same coin, both signatures can be genuine. Sections 3–5 explain how the network settles the conflict.
                  </p>
                </div>
              </div>
            </div>
            <div className="text-xs text-center text-muted-foreground pt-2 border-t border-border">
              Bitcoin.org • Original source document
            </div>
          </CardContent>
        </Card>

        {/* Bull Market Indicators */}
        <Card className="bg-card border-border">
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="p-2 bg-indigo-600 rounded-lg">
                  <Gauge className="h-4 w-4 text-white" />
                </div>
                <CardTitle className="text-lg font-semibold text-foreground">
                  Bull Market Indicators
                </CardTitle>
              </div>
              <Button 
                variant="outline" 
                size="sm" 
                className="text-foreground border-border hover:bg-muted"
                onClick={() => window.open('https://www.coinglass.com/bull-market-peak-signals', '_blank')}
              >
                <ExternalLink className="h-3 w-3 mr-1" />
                View Indicators
              </Button>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="bg-muted/50 rounded-lg p-4 border border-border">
              <div className="flex items-center justify-between mb-3">
                <h4 className="font-semibold text-foreground">Market Peak Analysis</h4>
                <Badge variant="secondary" className="text-xs">
                  {bullMarketLoading ? 'Loading...' : bullMarketData?.totalIndicators ? `${bullMarketData.totalIndicators} Indicators` : 'Indicators'}
                </Badge>
              </div>
              {bullMarketLoading ? (
                <div className="flex justify-center py-4">
                  <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-indigo-600"></div>
                </div>
              ) : (
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Thresholds reached:</span>
                    <span className="font-medium text-foreground">
                      {typeof bullMarketData?.totalHit === 'number' && bullMarketData?.totalIndicators > 0 ? `${bullMarketData.totalHit} of ${bullMarketData.totalIndicators}` : '—'}
                    </span>
                  </div>
                  <div className="pt-2">
                    <p className="text-xs text-muted-foreground leading-relaxed">
                      Several moving averages can cross their thresholds in the same rally. Counting each as an independent vote can make a top look more certain than it is.
                    </p>
                  </div>
                </div>
              )}
            </div>
            <div className="text-xs text-center text-muted-foreground pt-2 border-t border-border">
              BitcoinHub calculations • Compare with the separate CoinGlass list
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default WebResources;