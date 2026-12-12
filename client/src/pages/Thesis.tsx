// BitcoinHub — /thesis
// The Bitcoin thesis, section by section, in Satoshi's own words.
// Each card quotes the paper and ties it back to the BitcoinHub page that teaches it.
//
// Quotes are from "Bitcoin: A Peer-to-Peer Electronic Cash System" by Satoshi
// Nakamoto (2008).

import React from 'react';
import { Link } from 'wouter';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { ArrowRight, BookOpen } from 'lucide-react';
import ErrorBoundary from '@/components/ErrorBoundary';

interface ThesisSection {
  n: string;
  title: string;
  paperQuote: string;
  /** Only set when a BitcoinHub page genuinely covers this section (UX review #40). */
  bitcoinhubLink?: string;
  bitcoinhubLabel?: string;
  interpretation: string;
}

const SECTIONS: ThesisSection[] = [
  {
    n: 'Abstract',
    title: 'Peer-to-peer electronic cash',
    paperQuote: "A purely peer-to-peer version of electronic cash would allow online payments to be sent directly from one party to another without going through a financial institution.",
    interpretation:
      "The problem is easy to miss. I can email the same file to two people. How do I pay you without spending that same money again?",
  },
  {
    n: '1',
    title: 'Introduction: who settles a dispute?',
    paperQuote: "Commerce on the Internet has come to rely almost exclusively on financial institutions serving as trusted third parties to process electronic payments.",
    interpretation:
      "A chargeback helps if the seller never ships. It also means the seller can deliver and still lose the payment. Satoshi starts with that trade-off. Bitcoin leaves disputes over the goods to the buyer and seller.",
    bitcoinhubLink: '/learn',
    bitcoinhubLabel: 'Explore monetary history',
  },
  {
    n: '2',
    title: 'Transactions: signing twice',
    paperQuote: "We define an electronic coin as a chain of digital signatures.",
    interpretation:
      "I can sign two conflicting payments with my own key. Both signatures check out. You still need to know which payment the network accepted.",
  },
  {
    n: '3',
    title: 'Timestamp server: putting events in order',
    paperQuote: "Each timestamp includes the previous timestamp in its hash, forming a chain, with each additional timestamp reinforcing the ones before it.",
    interpretation:
      "Change an old payment and the block hash changes. The next block still points to the old hash. That broken link tells you the history changed. The work in §4 makes it expensive to replace.",
  },
  {
    n: '4',
    title: 'Proof-of-work: expensive to find, cheap to check',
    paperQuote: "The average work required is exponential in the number of zero bits required and can be verified by executing a single hash.",
    interpretation:
      "Miners try many guesses to find a hash below the target. Your node can check the winning guess in one try. It still has to check the transactions.",
    bitcoinhubLink: '/laws',
    bitcoinhubLabel: 'Compare hashrate over time',
  },
  {
    n: '5',
    title: 'Network: which chain counts?',
    paperQuote: "Nodes accept the block only if all transactions in it are valid and not already spent.",
    interpretation:
      "First, throw out invalid blocks. Of the valid chains your node knows about, it follows the one with the most accumulated work. Even a mountain of work can’t make a bad signature good.",
  },
  {
    n: '6',
    title: 'Incentive: subsidy and fees',
    paperQuote: "The incentive can also be funded with transaction fees.",
    interpretation:
      "Only the subsidy creates new bitcoin. Fees move existing bitcoin from spenders to miners. Every 210,000 blocks the subsidy halves. Neither fees nor the dollar price have to follow it.",
    bitcoinhubLink: '/cycle',
    bitcoinhubLabel: 'See the halving cycle',
  },
  {
    n: '7',
    title: 'Reclaiming disk space: Merkle trees',
    paperQuote: "Once the latest transaction in a coin is buried under enough blocks, the spent transactions before it can be discarded to save disk space.",
    interpretation:
      "The block header holds one hash that commits to the whole tree of transactions. That lets you check a branch without keeping every other branch. The next section puts that shortcut to work.",
  },
  {
    n: '8',
    title: 'Simplified payment verification',
    paperQuote: "It is possible to verify payments without running a full network node.",
    interpretation:
      "A light wallet can use a branch and a block header to check that a payment made it into a block. That’s a narrower claim than checking every spend in the block yourself.",
  },
  {
    n: '9',
    title: 'Combining and splitting value: change',
    paperQuote: "To allow value to be split and combined, transactions contain multiple inputs and outputs.",
    interpretation:
      "Spend a 100,000 sat output on a 30,000 sat purchase with a 500 sat fee. Your wallet sends 69,500 sats back to you as change. Counting both outputs as sales would turn one small purchase into a much bigger one.",
  },
  {
    n: '10',
    title: 'Privacy: what an address gives away',
    paperQuote: "As an additional firewall, a new key pair should be used for each transaction to keep them from being linked to a common owner.",
    interpretation:
      "Put a donation address on your website and anyone can look up payments to it. A fresh address makes that harder, though spending several outputs together can still link them.",
  },
  {
    n: '11',
    title: 'Calculations: waiting for confirmations',
    paperQuote: "We consider the scenario of an attacker trying to generate an alternate chain faster than the honest chain.",
    interpretation:
      "The paper asks how likely a miner with less than half the hashpower is to catch up. Each extra block on top of your payment makes that less likely under the model. The cost of being wrong is different for a coffee and a used truck.",
  },
  {
    n: '12',
    title: 'Conclusion: what replaces trust?',
    paperQuote: "We have proposed a system for electronic transactions without relying on trust.",
    interpretation:
      "The argument depends on honest miners outpacing an attacker. It says nothing about the price of bitcoin. That’s where the paper ends and our cycle charts begin.",
  },
];

export default function Thesis() {
  return (
    <ErrorBoundary label="Thesis page">
      <div className="min-h-screen bg-background">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
          <header className="mb-10">
            <Badge variant="outline" className="mb-4 border-primary/40 text-primary">
              Bitcoin Thesis
            </Badge>
            <h1 className="text-3xl sm:text-4xl font-bold text-foreground leading-tight mb-4">
              The Thesis — in Satoshi's own words.
            </h1>
            <p className="text-base text-muted-foreground max-w-3xl leading-relaxed">
              The idea behind BitcoinHub traces back to one document:{' '}
              <a
                href="https://bitcoin.org/bitcoin.pdf"
                target="_blank"
                rel="noopener noreferrer"
                className="underline text-primary hover:text-primary/80"
              >
                <em>Bitcoin: A Peer-to-Peer Electronic Cash System</em>
              </a>{' '}
              by Satoshi Nakamoto (2008). One sentence from the abstract and each section, followed by our read. For a worked example, jump to §9.
            </p>
          </header>

          <div className="space-y-5">
            {SECTIONS.map((s) => (
              <Card key={s.n} className="bg-card border-muted/20">
                <CardHeader className="pb-3">
                  <div className="flex items-baseline gap-3">
                    <span className="text-2xl font-mono font-bold text-primary">{s.n === 'Abstract' ? s.n : `§${s.n}`}</span>
                    <CardTitle className="text-lg sm:text-xl leading-snug">
                      {s.title}
                    </CardTitle>
                  </div>
                </CardHeader>
                <CardContent className="space-y-3 pt-0">
                  <blockquote className="border-l-2 border-primary/40 pl-4 italic text-sm text-muted-foreground leading-relaxed">
                    "{s.paperQuote}"
                    <footer className="text-[11px] not-italic mt-2 text-muted-foreground/70">
                      — Satoshi Nakamoto, <em>Bitcoin: A Peer-to-Peer Electronic Cash System</em>, 2008, {s.n === 'Abstract' ? s.n : `§${s.n}`}
                    </footer>
                  </blockquote>
                  <p className="text-sm text-muted-foreground leading-relaxed">
                    {s.interpretation}
                  </p>
                  {s.bitcoinhubLink && (
                  <Link href={s.bitcoinhubLink}>
                    <Button
                      variant="ghost"
                      size="sm"
                      className="p-0 h-auto text-primary hover:text-primary/80 text-sm font-medium"
                    >
                      {s.bitcoinhubLabel}
                      <ArrowRight className="ml-1 w-4 h-4" />
                    </Button>
                  </Link>
                  )}
                </CardContent>
              </Card>
            ))}
          </div>

          <footer className="mt-12 pt-8 border-t border-muted/20 text-center text-sm text-muted-foreground/80 space-y-2">
            <p>
              <BookOpen className="inline w-4 h-4 mr-1" />
              Read the original:{' '}
              <a
                href="https://bitcoin.org/bitcoin.pdf"
                target="_blank"
                rel="noopener noreferrer"
                className="underline text-primary hover:text-primary/80"
              >
                bitcoin.org/bitcoin.pdf
              </a>{' '}
              · 9 pages · 2008
            </p>
          </footer>
        </div>
      </div>
    </ErrorBoundary>
  );
}
