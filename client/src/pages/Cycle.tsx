// Separate the dated cycle hypothesis from the market snapshot.
import { Link } from "wouter";
import { useQuery } from "@tanstack/react-query";
import { motion } from "framer-motion";
import { Target, AlertTriangle, ArrowRight, Loader2, Activity } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { windowStatus, windowPhrase } from "@/lib/cycleWindow";
import { Button } from "@/components/ui/button";
import { SubscribeCTA } from "@/components/SubscribeCTA";

const fadeInUp = {
  initial: { opacity: 0, y: 20 },
  animate: { opacity: 1, y: 0 },
};

const staggerContainer = {
  initial: {},
  animate: {
    transition: { staggerChildren: 0.1 },
  },
};

interface CycleScore {
  score: number;
  label: string;
  notes: string;
  updatedAt: string;
}

interface CycleState {
  price: number;
  ma200w: number;
  change24h: number;
  change7d: number | null;
  change30d: number | null;
  drawdownPctFromTop: number;
  weeksToWindow: number;
  cycleTop: { price: number; date: string };
  cycleLowTarget: { min: number; max: number };
  windowOpen: string;
  asOf: string;
  source: 'live' | 'fallback';
  score: CycleScore;
}

export default function Cycle() {
  const { data: cycleState, isLoading: stateLoading, isError, refetch } = useQuery<CycleState>({
    queryKey: ["/api/cycle/state"],
    refetchInterval: 60_000,
    refetchOnWindowFocus: false,
    staleTime: 30_000,
  });

  const hasQuote = cycleState?.source === "live" && Number.isFinite(cycleState.price) && cycleState.price > 0;
  const win = windowStatus(cycleState?.windowOpen || "2026-08-01T00:00:00Z");
  const score = cycleState?.score;
  const ageMs = score ? Date.now() - Date.parse(score.updatedAt) : NaN;
  const datedScore = score && ageMs >= 0 && ageMs <= 7 * 86400000 &&
    Number.isFinite(score.score) && score.score > 0 && score.score <= 10 ? score : null;
  const priceFmt = (n: number) =>
    n.toLocaleString("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 });
  const pctFmt = (n: number) => `${n >= 0 ? "+" : ""}${n.toFixed(2)}%`;

  return (
    <div className="min-h-screen bg-background">
      {/* Hero */}
      <section className="border-b border-border/40 bg-gradient-to-b from-[#F7931A]/[0.04] to-transparent">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pt-12 pb-10">
          <motion.div initial="initial" animate="animate" variants={staggerContainer}>
            <motion.div variants={fadeInUp}>
              <Badge variant="outline" className="mb-4 border-[#F7931A]/40 text-[#F7931A] bg-[#F7931A]/5">
                The Bitcoin 4-Year Cycle
              </Badge>
            </motion.div>
            <motion.h1 variants={fadeInUp} className="text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight text-foreground max-w-4xl">
              What does Bitcoin’s halving tell us about the next low?
            </motion.h1>
            <motion.p variants={fadeInUp} className="mt-6 text-lg text-muted-foreground max-w-3xl">
              A halving changes how many new bitcoins miners earn. It doesn’t set a price floor.
              The Aug–Oct 2026 window in this model is {windowPhrase(win)}.
              That calendar alone can’t tell us whether the low is in.
            </motion.p>
            <motion.div variants={fadeInUp} className="mt-8 flex flex-wrap gap-3">
              <Link href="/dca-simulator">
                <Button size="lg" className="bg-[#F7931A] hover:bg-[#E67500] text-black font-semibold">
                  Try the DCA Simulator
                  <ArrowRight className="ml-2 h-4 w-4" />
                </Button>
              </Link>
              <Link href="/cycle/compare">
                <Button size="lg" variant="outline" className="border-[#F7931A]/40 text-[#F7931A] hover:bg-[#F7931A]/10">
                  Compare Cycles
                </Button>
              </Link>
              <Link href="/analytics">
                <Button size="lg" variant="outline">
                  See Live Analytics
                </Button>
              </Link>
            </motion.div>
          </motion.div>
        </div>
      </section>

      {/* Live State Strip */}
      <section className="border-b border-border/40">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-3">
              <h2 className="text-xs uppercase tracking-widest text-muted-foreground font-semibold">Cycle snapshot</h2>
              {hasQuote && cycleState.drawdownPctFromTop > 0 && (
                <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-amber-500/10 text-amber-400 border border-amber-500/30">
                  -{cycleState.drawdownPctFromTop.toFixed(1)}% from ${cycleState.cycleTop.price.toLocaleString()} reference high
                </span>
              )}
            </div>
            <span className="text-xs text-muted-foreground flex items-center gap-1.5">
              {stateLoading ? (
                <>
                  <Loader2 className="h-3 w-3 animate-spin" /> Fetching…
                </>
              ) : hasQuote && !isError ? (
                <>
                  <Activity className="h-3 w-3 text-emerald-400" />
                  Snapshot requested {new Date(cycleState.asOf).toUTCString()}
                </>
              ) : (
                <>
                  <AlertTriangle className="h-3 w-3 text-amber-400" />
                  {hasQuote ? `Refresh failed. Showing snapshot from ${new Date(cycleState.asOf).toUTCString()}.` : 'Spot price unavailable.'}
                  <button className="underline" onClick={() => refetch()}>Retry</button>
                </>
              )}
            </span>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <Card>
              <CardContent className="pt-6">
                <div className="text-3xl font-bold font-mono text-[#F7931A]">
                  {hasQuote ? priceFmt(cycleState.price) : "—"}
                </div>
                <div className="text-xs text-muted-foreground mt-1">BTC spot</div>
                <div className="text-xs mt-2 font-mono">
                  {hasQuote && Number.isFinite(cycleState.change24h) ? (
                    <span className={cycleState.change24h >= 0 ? "text-emerald-400" : "text-red-400"}>
                      {pctFmt(cycleState.change24h)} (24h)
                    </span>
                  ) : (
                    <span className="text-muted-foreground">—</span>
                  )}
                  {cycleState?.change7d != null && (
                    <span className={cycleState.change7d >= 0 ? "text-emerald-400" : "text-red-400"}>
                      {` · ${pctFmt(cycleState.change7d)} (7d)`}
                    </span>
                  )}
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="pt-6">
                <div className="text-3xl font-bold font-mono">
                  {cycleState && cycleState.ma200w > 0
                    ? priceFmt(cycleState.ma200w)
                    : "—"}
                </div>
                <div className="text-xs text-muted-foreground mt-1">200-week MA</div>
                <div className="text-xs mt-2 font-mono">
                  {hasQuote && cycleState.ma200w > 0 ? (
                    cycleState.price < cycleState.ma200w ? (
                      <span className="text-amber-400">
                        {((cycleState.ma200w - cycleState.price) / cycleState.ma200w * 100).toFixed(1)}% below
                      </span>
                    ) : (
                      <span className="text-emerald-400">
                        {((cycleState.price - cycleState.ma200w) / cycleState.ma200w * 100).toFixed(1)}% above
                      </span>
                    )
                  ) : (
                    <span className="text-muted-foreground">—</span>
                  )}
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="pt-6">
                <div className="text-3xl font-bold font-mono text-amber-400" data-testid="window-status">
                  {win.phase === "before" ? win.weeks : win.phase === "open" ? "Open" : "Closed"}
                </div>
                <div className="text-xs text-muted-foreground mt-1">
                  {win.phase === "before" ? "weeks to model window" : "Model window"}
                </div>
                <div className="text-xs text-muted-foreground mt-2">Aug 1 – Oct 31, 2026</div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="pt-6">
                <div className="text-3xl font-bold font-mono text-foreground">
                  {cycleState?.cycleLowTarget ? `${priceFmt(cycleState.cycleLowTarget.min)} – ${priceFmt(cycleState.cycleLowTarget.max)}` : "—"}
                </div>
                <div className="text-xs text-muted-foreground mt-1">Hypothetical price range</div>
                <div className="text-xs text-muted-foreground mt-2">−75% to −80% drawdown</div>
              </CardContent>
            </Card>
          </div>

          {/* Keep older editorial calls out of the market snapshot. */}
          <Card className="mt-4 bg-gradient-to-br from-[#F7931A]/[0.06] to-transparent border-[#F7931A]/25">
            <CardContent className="pt-6">
              <div className="flex flex-wrap items-baseline gap-3 mb-2">
                <h3 className="text-xs uppercase tracking-widest text-muted-foreground font-semibold">
                  Cycle Pulse · editorial opinion
                </h3>
                {datedScore && (
                  <span className="text-[10px] text-muted-foreground">
                    Written {new Date(datedScore.updatedAt).toLocaleDateString('en-US', { timeZone: 'UTC', month: 'short', day: 'numeric', year: 'numeric' })}
                  </span>
                )}
              </div>
              <div className="flex flex-wrap items-baseline gap-x-4 gap-y-1 mb-2">
                {datedScore ? (
                  <>
                    <span className="text-4xl font-bold font-mono text-[#F7931A]">
                      {datedScore.score.toFixed(1)}
                      <span className="text-base text-muted-foreground font-normal">/10</span>
                    </span>
                    <span className="text-sm font-medium text-foreground">
                      {datedScore.label}
                    </span>
                  </>
                ) : (
                  <span className="text-sm text-muted-foreground">Score unavailable. Only editorial notes from the past seven days appear here.</span>
                )}
              </div>
              {datedScore?.notes && (
                <p className="text-sm text-muted-foreground leading-relaxed max-w-3xl">
                  {datedScore.notes}
                </p>
              )}
            </CardContent>
          </Card>
          <SubscribeCTA />
        </div>
      </section>

      {/* The 4-Year Cycle Thesis */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid md:grid-cols-2 gap-8 items-start">
          <div>
            <h2 className="text-3xl font-bold mb-4">How to test the cycle thesis</h2>
            <div className="space-y-4 text-muted-foreground">
              <p>
                Separate the supply schedule from two assumptions about price and timing.
              </p>
              <ol className="space-y-3 pl-5 list-decimal">
                <li>
                  <strong className="text-foreground">Supply.</strong> Every 210,000 blocks, the subsidy miners earn per block halves. Transaction fees don’t halve with it.
                </li>
                <li>
                  <strong className="text-foreground">Price.</strong> The range above assumes a 75–80% decline from the model’s reference high
                  {cycleState?.cycleTop && ` of ${priceFmt(cycleState.cycleTop.price)} (${cycleState.cycleTop.date})`}.
                  It’s a scenario, not an observed low.
                </li>
                <li>
                  <strong className="text-foreground">Timing.</strong> Check the date of the lowest price, not just when Bitcoin first entered a range.
                  A lower price after October would rule out a cycle low inside the proposed window.
                </li>
              </ol>
              <p>
                <Link href="/cycle/compare" className="underline">Compare past drawdowns</Link> using the same starting event. A partial cycle can still change.
              </p>
            </div>
          </div>
          <Card className="overflow-hidden">
            <div className="aspect-video relative bg-black">
              <video
                src="/cycle/btc-cycle.mp4"
                controls
                playsInline
                preload="metadata"
                className="absolute inset-0 w-full h-full object-cover"
              >
                Your browser does not support the video tag.
              </video>
            </div>
            <CardContent className="pt-4">
              <p className="text-xs text-muted-foreground">
                Archive: the original 2026 scenario, not a market update.
                Built with Grok Imagine.
              </p>
            </CardContent>
          </Card>
        </div>
      </section>

      {/* The Super Cycle Chart */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <h2 className="text-3xl font-bold mb-2">The full picture</h2>
        <p className="text-muted-foreground mb-6">
          Historical illustration. Use Compare Cycles for dated prices.
        </p>
        <Card className="overflow-hidden">
          <img
            src="/cycle/btc-cycle-markers.jpg"
            alt="Bitcoin 4-year cycle — halving (blue), cycle top (orange), cycle bottom (red), and new-ATH (green) vertical line markers across the full 11-year price history"
            className="w-full h-auto"
          />
        </Card>
      </section>

      {/* What to watch */}
      <section className="border-t border-border/40 bg-muted/20">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <div className="grid md:grid-cols-3 gap-6">
            <div className="md:col-span-2">
              <h2 className="text-3xl font-bold mb-4">What to check alongside the calendar</h2>
              <div className="space-y-3 text-muted-foreground">
                <p>
                  <strong className="text-foreground">200-week moving average.</strong>{" "}
                  Compare spot with the average above. Trading below a long-term average measures a gap, not how much further prices could fall.
                </p>
                <p>
                  <strong className="text-foreground">Price history.</strong>{" "}
                  Daily closes and intraday lows can tell different stories. Use the same price convention for both ends of a drawdown.
                </p>
                <p>
                  <strong className="text-foreground">Liquidity.</strong>{" "}
                  Check the observation date on the <Link href="/macro" className="underline">U.S. M2 series</Link> before comparing it with Bitcoin. Monthly data can lag daily prices.
                </p>
              </div>
            </div>
            <Card className="bg-amber-950/20 border-amber-800/40">
              <CardHeader>
                <CardTitle className="text-base flex items-center gap-2">
                  <AlertTriangle className="h-4 w-4 text-amber-400" />
                  Cycle is not a law
                </CardTitle>
              </CardHeader>
              <CardContent className="text-sm text-muted-foreground space-y-2">
                <p>
                Only a few halvings have occurred. Changes in demand can outweigh changes in new issuance.
                </p>
                <p>
                  Position sizing and stop discipline matter more than being right.
                </p>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <Card className="bg-gradient-to-br from-[#F7931A]/[0.08] to-transparent border-[#F7931A]/30">
          <CardContent className="pt-8 pb-8 text-center">
            <Target className="h-10 w-10 text-[#F7931A] mx-auto mb-4" />
            <h2 className="text-2xl sm:text-3xl font-bold mb-3">Make this personal</h2>
            <p className="text-muted-foreground max-w-2xl mx-auto mb-6">
              Compare monthly purchases across different start dates.
            </p>
            <div className="flex flex-wrap justify-center gap-3">
              <Link href="/dca-simulator">
                <Button size="lg" className="bg-[#F7931A] hover:bg-[#E67500] text-black font-semibold">
                  Try the DCA Simulator
                  <ArrowRight className="ml-2 h-4 w-4" />
                </Button>
              </Link>
              <Link href="/learn">
                <Button size="lg" variant="outline">
                  Back to Learning Center
                </Button>
              </Link>
            </div>
          </CardContent>
        </Card>
      </section>
    </div>
  );
}