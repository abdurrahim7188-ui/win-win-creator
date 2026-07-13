import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Plus, Trash2, Sparkles } from "lucide-react";
import { toast } from "sonner";
import { ScratchCard } from "@/components/scratch-card";
import { generateBatch, type CardTemplate, type PrizeTier } from "@/lib/cards";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/_app/generate")({
  component: GeneratePage,
});

const TEMPLATES: { id: CardTemplate; label: string; desc: string }[] = [
  { id: "gold", label: "Classic Gold", desc: "Premium gold + rose accents" },
  { id: "rose", label: "Rose Fortune", desc: "Warm blush lottery style" },
  { id: "neon", label: "Neon Blue", desc: "Modern dark neon" },
  { id: "retro", label: "Retro Lotto", desc: "Vintage Italian scratch" },
];

function makePreviewCard(template: CardTemplate, tiers: PrizeTier[]) {
  // quick preview card
  const winning = [12, 34, 56, 78, 90];
  const grid = Array.from({ length: 25 }, (_, i) => ({
    num: (i * 7 + 3) % 100,
    prize: [100, 200, 500, 1000, 2500][i % 5],
  }));
  return {
    id: "preview",
    serial: "SN-2026-000001",
    batchId: "preview",
    batchNo: 1,
    template,
    winningNumbers: winning,
    grid,
    isWinner: true,
    prize: 1000,
    prizeTiers: tiers,
    qrPayload: "preview",
    verifyCode: "PREVIEW1",
    createdAt: Date.now(),
  };
}

function GeneratePage() {
  const nav = useNavigate();
  const [size, setSize] = useState(100);
  const [batchName, setBatchName] = useState("");
  const [template, setTemplate] = useState<CardTemplate>("gold");
  const [tiers, setTiers] = useState<PrizeTier[]>([
    { count: 1, amount: 5000 },
    { count: 2, amount: 1000 },
    { count: 5, amount: 200 },
  ]);
  const [busy, setBusy] = useState(false);

  const winnersTotal = tiers.reduce((s, t) => s + t.count, 0);
  const prizeTotal = tiers.reduce((s, t) => s + t.count * t.amount, 0);

  function updateTier(i: number, patch: Partial<PrizeTier>) {
    setTiers((prev) => prev.map((t, idx) => (idx === i ? { ...t, ...patch } : t)));
  }
  function addTier() {
    setTiers((p) => [...p, { count: 1, amount: 100 }]);
  }
  function removeTier(i: number) {
    setTiers((p) => p.filter((_, idx) => idx !== i));
  }

  async function handleGenerate() {
    if (winnersTotal > size) {
      toast.error("Winners can't exceed total cards");
      return;
    }
    setBusy(true);
    try {
      const { batch } = await generateBatch({
        size,
        prizeTiers: tiers,
        template,
        batchName: batchName || undefined,
      });
      toast.success(`Generated ${size} cards with ${winnersTotal} winners`);
      nav({ to: "/print", search: { batchId: batch.id } });
    } catch (e) {
      toast.error((e as Error).message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="mx-auto grid max-w-6xl gap-6 lg:grid-cols-[1fr_420px]">
      <div className="space-y-6">
        <Card>
          <CardHeader>
            <CardTitle>Batch Configuration</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <Label>Total Cards</Label>
                <Input
                  type="number"
                  min={1}
                  value={size}
                  onChange={(e) => setSize(parseInt(e.target.value || "0"))}
                />
              </div>
              <div>
                <Label>Batch Name (optional)</Label>
                <Input
                  placeholder="e.g. October Kickoff"
                  value={batchName}
                  onChange={(e) => setBatchName(e.target.value)}
                />
              </div>
            </div>

            <div>
              <div className="mb-2 flex items-center justify-between">
                <Label>Prize Tiers (Winning Cards)</Label>
                <Button variant="outline" size="sm" onClick={addTier}>
                  <Plus className="mr-1 h-3 w-3" /> Add tier
                </Button>
              </div>
              <div className="space-y-2">
                {tiers.map((t, i) => (
                  <div key={i} className="flex items-end gap-2">
                    <div className="flex-1">
                      <Label className="text-xs">Winners</Label>
                      <Input
                        type="number"
                        min={0}
                        value={t.count}
                        onChange={(e) =>
                          updateTier(i, { count: parseInt(e.target.value || "0") })
                        }
                      />
                    </div>
                    <div className="flex-1">
                      <Label className="text-xs">Prize ($)</Label>
                      <Input
                        type="number"
                        min={0}
                        value={t.amount}
                        onChange={(e) =>
                          updateTier(i, { amount: parseInt(e.target.value || "0") })
                        }
                      />
                    </div>
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => removeTier(i)}
                      className="text-destructive"
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-3 gap-3 rounded-lg bg-muted/50 p-3 text-center text-sm">
              <div>
                <div className="text-xs text-muted-foreground">Total</div>
                <div className="font-display text-lg">{size}</div>
              </div>
              <div>
                <div className="text-xs text-muted-foreground">Winners</div>
                <div className="font-display text-lg text-primary">{winnersTotal}</div>
              </div>
              <div>
                <div className="text-xs text-muted-foreground">Prize Pool</div>
                <div className="font-display text-lg">${prizeTotal.toLocaleString()}</div>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Card Template</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid gap-3 sm:grid-cols-2">
              {TEMPLATES.map((t) => (
                <button
                  key={t.id}
                  onClick={() => setTemplate(t.id)}
                  className={cn(
                    "rounded-lg border-2 p-3 text-left transition",
                    template === t.id
                      ? "border-primary shadow-soft"
                      : "border-border hover:border-primary/50",
                  )}
                >
                  <div className="font-medium">{t.label}</div>
                  <div className="text-xs text-muted-foreground">{t.desc}</div>
                </button>
              ))}
            </div>
          </CardContent>
        </Card>

        <Button size="lg" className="w-full" onClick={handleGenerate} disabled={busy}>
          <Sparkles className="mr-2 h-4 w-4" />
          {busy ? "Generating..." : `Generate ${size} Cards`}
        </Button>
      </div>

      <div className="lg:sticky lg:top-20 lg:self-start">
        <div className="mb-2 text-xs uppercase tracking-widest text-muted-foreground">
          Live Preview
        </div>
        <ScratchCard card={makePreviewCard(template, tiers)} />
      </div>
    </div>
  );
}
