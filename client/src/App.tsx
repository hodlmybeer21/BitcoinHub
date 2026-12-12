import { lazy, Suspense } from "react";
import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { HelmetProvider } from "react-helmet-async";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import Layout from "@/components/Layout";
import Home from "@/pages/Home";
const Dashboard = lazy(() => import("@/pages/Dashboard"));
const TradingCockpit = lazy(() => import("@/components/TradingCockpit"));
const Learn = lazy(() => import("@/pages/Learn"));
import { Redirect } from "wouter";
const WebResources = lazy(() => import("@/pages/WebResources"));
const Legislation = lazy(() => import("@/pages/Legislation"));
const DataStories = lazy(() => import("@/pages/DataStories"));
const DCASimulator = lazy(() => import("@/pages/DCASimulator"));
const Cycle = lazy(() => import("@/pages/Cycle"));
const CycleCompare = lazy(() => import("@/pages/CycleCompare"));
const Newsletter = lazy(() => import("@/pages/Newsletter"));
const Privacy = lazy(() => import("@/pages/Privacy"));
const Terms = lazy(() => import("@/pages/Terms"));
const PortfolioPaused = lazy(() => import("@/pages/PortfolioPaused"));
const PortfolioMPT = lazy(() => import("@/pages/PortfolioMPT"));
const Workbench = lazy(() => import("@/pages/Workbench"));
const WorkbenchTemplates = lazy(() => import("@/pages/WorkbenchTemplates"));
const WorkbenchGallery = lazy(() => import("@/pages/WorkbenchGallery"));
const WorkbenchBacktests = lazy(() => import("@/pages/WorkbenchBacktests"));
const WorkbenchBacktestDetail = lazy(() => import("@/pages/WorkbenchBacktestDetail"));
const WorkbenchOverlay = lazy(() => import("@/pages/WorkbenchOverlay"));
const About = lazy(() => import("@/pages/About"));
const Thesis = lazy(() => import("@/pages/Thesis"));
const Sources = lazy(() => import("@/pages/Sources"));
const RiskMetric = lazy(() => import("@/pages/RiskMetric"));
const Macro = lazy(() => import("@/pages/Macro"));
const Laws = lazy(() => import("@/pages/Laws"));
const NotFound = lazy(() => import("@/pages/not-found"));
import { AuthProvider } from "@/contexts/AuthContext";
import ErrorBoundary from "@/components/ErrorBoundary";
import RouteMeta from "@/components/RouteMeta";

function AccountNotice() {
  return <section className="mx-auto my-16 max-w-lg space-y-4 px-4">
    <h1 className="font-bold text-3xl">No sign-in needed</h1>
    <p>BitcoinHub doesn’t use passwords. Open your saved work in the same browser and on the same device you used to create it.</p>
    <a href="/workbench" className="underline text-primary">Open Workbench</a> · <a className="underline text-primary" href="/privacy">How saving works</a>
  </section>;
}

function Router() {
  return (
    <Layout>
      <RouteMeta />
      <Suspense fallback={<p role="status" className="p-8">Loading page…</p>}>
      <Switch>
        <Route path="/" component={Home} />
        <Route path="/learn" component={Learn} />
        <Route path="/games" component={Learn} />
        <Route path="/analytics" component={Dashboard} />
        <Route path="/analytics/cockpit" component={TradingCockpit} />
        <Route path="/news">{() => <Redirect to="/cycle" />}</Route>
        <Route path="/web-resources" component={WebResources} />
        <Route path="/legislation" component={Legislation} />
        {/* /admin removed (UX review #44): dead client-only shell; falls through to NotFound. */}
        <Route path="/data-stories" component={DataStories} />
        <Route path="/dca-simulator" component={() => (
          <ErrorBoundary label="DCA Simulator">
            <DCASimulator />
          </ErrorBoundary>
        )} />
        <Route path="/cycle" component={Cycle} />
        <Route path="/cycle/compare">
          <ErrorBoundary label="Cycle compare">
            <CycleCompare />
          </ErrorBoundary>
        </Route>
        <Route path="/newsletter" component={Newsletter} />
        <Route path="/privacy" component={Privacy} />
        <Route path="/terms" component={Terms} />
        <Route path="/login" component={AccountNotice} />
        <Route path="/register" component={AccountNotice} />
        <Route path="/portfolio" component={PortfolioPaused} />
        <Route path="/portfolio/mpt" component={PortfolioMPT} />
        <Route path="/workbench">
          <ErrorBoundary label="Workbench">
            <Workbench />
          </ErrorBoundary>
        </Route>
        <Route path="/workbench/templates" component={WorkbenchTemplates} />
        <Route path="/workbench/gallery" component={WorkbenchGallery} />
        <Route path="/workbench/backtests" component={WorkbenchBacktests} />
        <Route path="/workbench/backtests/:id" component={WorkbenchBacktestDetail} />
        <Route path="/workbench/overlay" component={WorkbenchOverlay} />
        <Route path="/about" component={About} />
        <Route path="/thesis" component={Thesis} />
        <Route path="/sources" component={Sources} />
        <Route path="/risk">
          <ErrorBoundary label="Risk indicator">
            <RiskMetric />
          </ErrorBoundary>
        </Route>
        <Route path="/macro" component={Macro} />
        <Route path="/laws" component={Laws} />
        <Route path="/forgot-password" component={AccountNotice} />
        <Route component={NotFound} />
      </Switch>
      </Suspense>
    </Layout>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <HelmetProvider>
        <AuthProvider>
          <TooltipProvider>
            <Router />
            <Toaster />
          </TooltipProvider>
        </AuthProvider>
      </HelmetProvider>
    </QueryClientProvider>
  );
}

export default App;