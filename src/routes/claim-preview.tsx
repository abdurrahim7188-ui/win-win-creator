import { createFileRoute, Link } from "@tanstack/react-router";
import { ScratchCard } from "@/components/scratch-card";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Trophy, Lock, Sparkles } from "lucide-react";
import type { LotteryCard } from "@/lib/cards";

export const Route = createFileRoute("/claim-preview")({
  component: ClaimPreviewPage,
});

/** Static demo card — no database required */
const DEMO_CARD: LotteryCard = {
  id: "SN-2026-000001",
  serial: "SN-2026-000001",
  batchId: "demo",
  batchNo: 1,
  template: "gold",
  winningNumbers: [12, 34, 56, 78, 90],
  grid: Array.from({ length: 25 }, (_, i) => ({
    num: (i * 7 + 3) % 100,
    prize: [100, 200, 500, 1000, 2500][i % 5],
  })),
  isWinner: true,
  prize: 5000,
  prizeTiers: [{ count: 1, amount: 5000 }, { count: 2, amount: 1000 }],
  qrPayload: "https://example.com/claim/SN-2026-000001",
  verifyCode: "PREVIEW1",
  createdAt: Date.now(),
};

function ClaimPreviewPage() {
  return (
    <div className="relative min-h-screen bg-gradient-to-br from-[oklch(0.15_0.08_270)] via-[oklch(0.2_0.1_290)] to-[oklch(0.15_0.08_320)] text-white">
      {/* Hero */}
      <div className="relative overflow-hidden border-b border-white/10">
        <div className="absolute inset-0 opacity-20 [background:radial-gradient(circle_at_20%_20%,oklch(0.85_0.2_60)_0%,transparent_40%),radial-gradient(circle_at_80%_60%,oklch(0.7_0.25_320)_0%,transparent_40%)]" />
        <div className="relative mx-auto flex max-w-5xl items-center justify-between p-6">
          <div className="flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-gold shadow-soft">
              <Trophy className="h-6 w-6 text-[oklch(0.25_0.05_40)]" />
            </div>
            <div>
              <div className="font-display text-2xl tracking-wide">MILLION LOTTO</div>
              <div className="text-xs opacity-70">Official Prize Verification — Preview Mode</div>
            </div>
          </div>
          <span className="rounded-full bg-amber-400/20 px-3 py-1 text-xs font-bold text-amber-300 ring-1 ring-amber-400/40">
            DEMO PREVIEW
          </span>
        </div>
      </div>

      <div className="relative">
        {/* Blurred background content */}
        <div className="pointer-events-none mx-auto grid max-w-5xl gap-6 p-4 opacity-40 blur-sm select-none md:p-6 lg:grid-cols-[380px_1fr]" aria-hidden>
          <div>
            <ScratchCard card={DEMO_CARD} />
          </div>
          <div className="space-y-4">
            <Card className="border-white/10 bg-white/10 backdrop-blur">
              <CardContent className="pt-6 text-center">
                <div className="rounded-lg bg-gradient-gold p-6 text-[oklch(0.25_0.05_40)] shadow-soft">
                  <Sparkles className="mx-auto mb-2 h-6 w-6" />
                  <div className="text-xs uppercase tracking-widest">Congratulations! This card wins</div>
                  <div className="font-display text-5xl">$5,000</div>
                </div>
              </CardContent>
            </Card>
            <div className="h-40 rounded-xl bg-white/10" />
          </div>
        </div>

        {/* Gate overlay */}
        <div className="absolute inset-0 flex items-start justify-center p-6 pt-16">
          <Card className="w-full max-w-md border-amber-400/30 bg-white/10 text-white shadow-2xl backdrop-blur-xl">
            <CardHeader className="text-center">
              <div className="mx-auto mb-2 flex h-14 w-14 items-center justify-center rounded-full bg-gradient-gold text-[oklch(0.25_0.05_40)] shadow-soft">
                <Lock className="h-6 w-6" />
              </div>
              <CardTitle className="font-display text-2xl">Enter Verify Code</CardTitle>
              <p className="text-sm text-white/70">
                Enter the 8-character code printed on your card. This is a preview — use code{" "}
                <span className="font-mono font-bold text-amber-300">PREVIEW1</span> to test.
              </p>
            </CardHeader>
            <CardContent className="space-y-3">
              <div>
                <Label className="text-white">Verify code</Label>
                <Input
                  readOnly
                  value="PREVIEW1"
                  className="mt-1 bg-white/90 text-center font-mono text-lg tracking-[0.4em] text-black"
                />
                <p className="mt-2 text-center text-[11px] text-amber-300/80">
                  ↑ This is a demo card — code is pre-filled for preview
                </p>
              </div>
              <Button asChild className="w-full bg-gradient-gold text-[oklch(0.25_0.05_40)] hover:opacity-90">
                <Link to="/generate">Generate real cards →</Link>
              </Button>
              <p className="text-center text-[11px] text-white/50">
                Serial: <span className="font-mono">SN-2026-000001</span>
              </p>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
