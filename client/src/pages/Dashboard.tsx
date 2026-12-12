import React from 'react';
import { Link } from 'wouter';
import {
  ChevronRight,
  BarChart3,
  Activity,
  Repeat,
  Wrench,
} from 'lucide-react';
import ErrorBoundary from '@/components/ErrorBoundary';
import FearGreedWidget from '@/components/FearGreedWidget';
import ETFFlowsWidget from '@/components/ETFFlowsWidget';
import {
  CyclePulseStub,
  RiskOneLiner,
  MayerTile,
  PiCycleTopTile,
  BMSTile,
  LiquidationZonesTile,
} from '@/components/analytics/PulseStubs';
import {
  BtcMonthlyReturnsTile,
  M2SupplyTile,
  TnxTile,
  FedWatchTile,
  NuplProxyTile,
  RealLiquidationsTile,
} from '@/components/analytics/AtAGlanceTiles';

export default function Dashboard() {
  return (
    <ErrorBoundary label="Analytics dashboard">
      <div className="min-h-screen bg-[#0a0a0f] text-white">
        <div className="max-w-[1400px] mx-auto px-4 pt-8 pb-12 space-y-6">

          {/* ── Header ── */}
          <header>
            <p className="text-[10px] uppercase tracking-[0.2em] text-amber-400 mb-1">
              Market data
            </p>
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">
              Bitcoin Analytics
            </h1>
            <p className="text-sm text-white/[0.55] mt-1 max-w-2xl">
              Sources update on different schedules. Prices and indicators may be delayed.
              Check each date before comparing signals. Historical patterns are not forecasts.
            </p>
          </header>

          {/* ── Tier 1: KPI pulse (3 cards) ── */}
          <section className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="rounded-xl border border-white/[0.08] bg-white/[0.03] p-5">
              <p className="text-[9px] uppercase tracking-widest text-white/65 mb-3">
                Fear & Greed
              </p>
              <ErrorBoundary label="Fear &amp; Greed"><FearGreedWidget /></ErrorBoundary>
            </div>
            <div className="rounded-xl border border-white/[0.08] bg-white/[0.03] p-5">
              <p className="text-[9px] uppercase tracking-widest text-white/65 mb-3">
                BTC spot ETF flows
              </p>
              <ErrorBoundary label="ETF flows"><ETFFlowsWidget /></ErrorBoundary>
            </div>
            <ErrorBoundary label="Risk bands"><RiskOneLiner /></ErrorBoundary>
          </section>

          {/* ── Tier 2: Cycle position (apples-to-apples) ── */}
          <section>
            <ErrorBoundary label="Cycle position"><CyclePulseStub /></ErrorBoundary>
          </section>

          {/* ── Tier 3: At a glance — 4 indicator tiles (cycle signals) ── */}
          <section>
            <h2 className="text-[10px] uppercase tracking-widest text-white/65 mb-3">
              At a glance · Cycle signals
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              <ErrorBoundary label="Mayer Multiple"><MayerTile /></ErrorBoundary>
              <ErrorBoundary label="Pi Cycle"><PiCycleTopTile /></ErrorBoundary>
              <ErrorBoundary label="BMS"><BMSTile /></ErrorBoundary>
              <ErrorBoundary label="Liquidation zones"><LiquidationZonesTile /></ErrorBoundary>
            </div>
          </section>

          {/* ── Tier 3.5: At a glance — Macro & derivatives (6 tiles) ── */}
          <section>
            <h2 className="text-[10px] uppercase tracking-widest text-white/65 mb-3">
              At a glance · Macro & derivatives
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              <ErrorBoundary label="Monthly returns"><BtcMonthlyReturnsTile /></ErrorBoundary>
              <ErrorBoundary label="M2 supply"><M2SupplyTile /></ErrorBoundary>
              <ErrorBoundary label="Treasury yield"><TnxTile /></ErrorBoundary>
              <ErrorBoundary label="FedWatch"><FedWatchTile /></ErrorBoundary>
              <ErrorBoundary label="NUPL proxy"><NuplProxyTile /></ErrorBoundary>
              <ErrorBoundary label="Liquidations"><RealLiquidationsTile /></ErrorBoundary>
            </div>
          </section>

          {/* ── Tier 4: Deep tools (icon-card tile grid) ── */}
          <section>
            <h2 className="text-[10px] uppercase tracking-widest text-white/65 mb-3">
              Deep tools
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              <DeepTabCard
                href="/macro"
                title="Macro dashboard"
                desc="FRED rates · M2 supply · FedWatch · treasury yields · inflation"
                Icon={BarChart3}
              />
              <DeepTabCard
                href="/risk"
                title="Risk bands"
                desc="Pi cycle · Mayer Multiple · NUPL · 200-WMA band · cycle position deep"
                Icon={Activity}
              />
              <DeepTabCard
                href="/cycle/compare"
                title="Cycle compare"
                desc="Halving→top, top→bottom overlays across all four cycles"
                Icon={Repeat}
              />
              <DeepTabCard
                href="/workbench"
                title="Workbench (Labs)"
                desc="Build, backtest, share, and fork custom indicators"
                Icon={Wrench}
              />
            </div>
          </section>
        </div>
      </div>
    </ErrorBoundary>
  );
}

function DeepTabCard({
  href,
  title,
  desc,
  Icon,
}: {
  href: string;
  title: string;
  desc: string;
  Icon: React.ComponentType<{ className?: string }>;
}) {
  return (
    <Link
      href={href}
      className="group block rounded-xl border border-white/[0.08] bg-white/[0.03] p-5 hover:bg-white/[0.06] hover:border-amber-400/30 transition-all"
    >
      <div className="flex items-start justify-between mb-3">
        <div className="w-9 h-9 rounded-lg bg-amber-400/10 border border-amber-400/20 flex items-center justify-center group-hover:bg-amber-400/15 transition-colors">
          <Icon className="w-4 h-4 text-amber-400" />
        </div>
        <ChevronRight className="w-4 h-4 text-white/[0.25] group-hover:text-white/[0.6] group-hover:translate-x-0.5 transition-all" />
      </div>
      <p className="text-sm font-semibold text-white/95 mb-1">{title}</p>
      <p className="text-[11px] text-white/[0.5] leading-relaxed">{desc}</p>
    </Link>
  );
}