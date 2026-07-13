import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Sparkles, Printer, ListChecks, Trophy, Ticket, Layers } from "lucide-react";
import { getDashboardStats, loadRecentBatches, type Batch } from "@/lib/cards";

export const Route = createFileRoute("/_app/")({
  component: Dashboard,
});

function StatCard({
  icon: Icon,
  label,
  value,
  hint,
}: {
  icon: React.ComponentType<{ className?: string }>;
  label: string;
  value: string | number;
  hint?: string;
}) {
  return (
    <Card className="shadow-soft">
      <CardContent className="flex items-center gap-4 pt-6">
        <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-gold">
          <Icon className="h-6 w-6 text-[oklch(0.25_0.05_40)]" />
        </div>
        <div>
          <div className="text-xs uppercase tracking-widest text-muted-foreground">{label}</div>
          <div className="font-display text-2xl">{value}</div>
          {hint && <div className="text-xs text-muted-foreground">{hint}</div>}
        </div>
      </CardContent>
    </Card>
  );
}

function Dashboard() {
  const [batches, setBatches] = useState<Batch[]>([]);
  const [stats, setStats] = useState({ batches: 0, totalCards: 0, winners: 0, totalPrize: 0 });

  useEffect(() => {
    loadRecentBatches(6).then(setBatches).catch(() => setBatches([]));
    getDashboardStats()
      .then(setStats)
      .catch(() => setStats({ batches: 0, totalCards: 0, winners: 0, totalPrize: 0 }));
  }, []);

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <div className="rounded-2xl bg-gradient-hero p-6 text-white shadow-card md:p-10">
        <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
          <div>
            <div className="text-xs uppercase tracking-[0.3em] opacity-80">Welcome back</div>
            <h1 className="mt-1 font-display text-3xl md:text-5xl">Scratch Card Studio</h1>
            <p className="mt-2 max-w-xl text-sm opacity-90">
              Bulk generate lottery cards, guarantee winners, and print production-ready
              batches with QR verification.
            </p>
          </div>
          <div className="flex gap-2">
            <Button asChild size="lg" variant="secondary">
              <Link to="/generate">
                <Sparkles className="mr-2 h-4 w-4" /> Generate Batch
              </Link>
            </Button>
            <Button asChild size="lg" variant="outline" className="bg-white/10 text-white">
              <Link to="/print">
                <Printer className="mr-2 h-4 w-4" /> Print
              </Link>
            </Button>
          </div>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard icon={Layers} label="Batches" value={stats.batches} />
        <StatCard icon={Ticket} label="Total Cards" value={stats.totalCards.toLocaleString()} />
        <StatCard
          icon={Trophy}
          label="Winning Cards"
          value={stats.winners.toLocaleString()}
          hint={`${stats.totalCards ? ((stats.winners / stats.totalCards) * 100).toFixed(1) : 0}% win rate`}
        />
        <StatCard
          icon={ListChecks}
          label="Total Prize"
          value={`$${stats.totalPrize.toLocaleString()}`}
        />
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Recent Batches</CardTitle>
        </CardHeader>
        <CardContent>
          {batches.length === 0 ? (
            <div className="py-10 text-center text-sm text-muted-foreground">
              No batches yet.{" "}
              <Link to="/generate" className="text-primary underline">
                Generate your first batch
              </Link>
            </div>
          ) : (
            <div className="divide-y">
              {batches.slice(0, 6).map((b) => (
                <div key={b.id} className="flex items-center justify-between py-3">
                  <div>
                    <div className="font-medium">{b.name}</div>
                    <div className="text-xs text-muted-foreground">
                      {b.size} cards · {b.winnersCount} winners · {b.template}
                    </div>
                  </div>
                  <Button asChild variant="outline" size="sm">
                    <Link to="/print" search={{ batchId: b.id }}>
                      Open
                    </Link>
                  </Button>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
