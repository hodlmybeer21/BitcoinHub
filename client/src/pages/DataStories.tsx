import { Link } from "wouter";
import { ArrowRight, ExternalLink } from "lucide-react";
import { Card } from "@/components/ui/card";
import { SubscribeCTA } from "@/components/SubscribeCTA";

// "Data stories" hub from the UX review's page map: Value Tracker, Generations, DCA, Laws.
const STORIES = [
  {
    href: "https://tracker.goodbotai.tech",
    external: true,
    title: "Value Tracker",
    body: "Pick a year and compare groceries with gold or Bitcoin. How much of each could the same paycheck buy?",
  },
  {
    href: "https://tracker.goodbotai.tech/generations",
    external: true,
    title: "Generations",
    body: "Compare home prices across generations. Then ask what the mortgage payment would have been at the rates each buyer faced.",
  },
  {
    href: "/dca-simulator",
    external: false,
    title: "DCA simulator",
    body: "Keep the monthly buy fixed and move the start year. Compare the ending balance with what you put in. An earlier start means more deposits, too.",
  },
  {
    href: "/laws",
    external: false,
    title: "Through the Laws",
    body: "Does a busier network mean more people use Bitcoin? See how the answer changes when you count addresses instead of people.",
  },
];

export default function DataStories() {
  return (
    <div className="max-w-5xl mx-auto py-6 space-y-8">
      <header className="space-y-2">
        <h1 className="text-3xl sm:text-4xl font-bold text-foreground">Data stories</h1>
        <p className="text-muted-foreground max-w-2xl">
          Before comparing two lines, check what stayed fixed: the dollars, the goods or the time invested. Educational, not financial advice.
        </p>
      </header>
      <div className="grid sm:grid-cols-2 gap-4">
        {STORIES.map((s) => {
          const inner = (
            <Card className="p-6 h-full bg-card border-muted/20 hover:border-primary/40 transition-colors group">
              <h2 className="text-lg font-semibold text-foreground flex items-center gap-2">
                {s.title}
                {s.external && <ExternalLink className="w-4 h-4 text-muted-foreground" />}
              </h2>
              <p className="text-sm text-muted-foreground mt-2">{s.body}</p>
              <span className="mt-4 inline-flex items-center gap-1 text-sm text-primary group-hover:gap-2 transition-all">
                Open <ArrowRight className="w-4 h-4" />
              </span>
            </Card>
          );
          return s.external ? (
            <a key={s.href} href={s.href} target="_blank" rel="noopener noreferrer">{inner}</a>
          ) : (
            <Link key={s.href} href={s.href}>{inner}</Link>
          );
        })}
      </div>
      <SubscribeCTA />
    </div>
  );
}
