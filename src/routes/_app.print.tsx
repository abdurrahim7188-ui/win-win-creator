import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import { z } from "zod";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { ScratchCard } from "@/components/scratch-card";
import { loadBatches, getAllBatchCards, type Batch, type LotteryCard } from "@/lib/cards";
import {
  Printer,
  Eye,
  EyeOff,
  ChevronLeft,
  ChevronRight,
  FileDown,
  Loader2,
  LayoutGrid,
} from "lucide-react";
import { toast } from "sonner";

const search = z.object({ batchId: z.string().optional() });

export const Route = createFileRoute("/_app/print")({
  validateSearch: (s) => search.parse(s),
  component: PrintPage,
});

// Quick-pick presets for cards-per-page
const PRESETS = [2, 4, 6, 9, 12, 20];

/** How many columns to use for a given cards-per-page count */
function getCols(n: number): number {
  if (n <= 1) return 1;
  if (n <= 2) return 2;
  if (n <= 4) return 2;
  if (n <= 6) return 3;
  if (n <= 9) return 3;
  if (n <= 12) return 4;
  if (n <= 16) return 4;
  if (n <= 20) return 5;
  return 6;
}

function PrintPage() {
  const { batchId: initBatchId } = Route.useSearch();
  const [batches, setBatches] = useState<Batch[]>([]);
  const [selected, setSelected] = useState<string | undefined>(initBatchId);
  const [cards, setCards] = useState<LotteryCard[]>([]);
  const [loading, setLoading] = useState(false);
  const [loadProgress, setLoadProgress] = useState<{ loaded: number; total: number } | null>(null);

  const [previewMode, setPreviewMode] = useState<"sample" | "a4" | null>(null);
  const [a4Page, setA4Page] = useState(0);
  const [cardsPerPage, setCardsPerPage] = useState(4);
  const [exporting, setExporting] = useState(false);

  const printAreaRef = useRef<HTMLDivElement>(null);

  const batch = batches.find((b) => b.id === selected);
  const cols = getCols(cardsPerPage);
  const totalA4Pages = Math.max(1, Math.ceil(cards.length / cardsPerPage));
  const a4PageCards = cards.slice(a4Page * cardsPerPage, (a4Page + 1) * cardsPerPage);

  // ── Load batches ───────────────────────────────────────────────────────
  useEffect(() => {
    loadBatches().then((b) => {
      setBatches(b);
      if (!selected && b[0]) setSelected(b[0].id);
    });
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  // ── Load ALL cards when batch changes ─────────────────────────────────
  useEffect(() => {
    if (!selected) return;
    setCards([]);
    setA4Page(0);
    setLoadProgress(null);
    setLoading(true);

    getAllBatchCards(selected, (loaded, total) => setLoadProgress({ loaded, total }))
      .then((c) => setCards(c))
      .catch((e) => toast.error((e as Error).message))
      .finally(() => { setLoading(false); setLoadProgress(null); });
  }, [selected]);

  // ── PDF export ─────────────────────────────────────────────────────────
  async function handlePdf() {
    if (!cards.length) return;
    setExporting(true);
    try {
      const [{ default: jsPDF }, { default: html2canvas }] = await Promise.all([
        import("jspdf"),
        import("html2canvas"),
      ]);
      const pdf = new jsPDF({ unit: "mm", format: "a4", orientation: "portrait" });
      const pw = pdf.internal.pageSize.getWidth();
      const ph = pdf.internal.pageSize.getHeight();
      const sheets = printAreaRef.current?.querySelectorAll<HTMLElement>(".a4-sheet") ?? [];
      for (let i = 0; i < sheets.length; i++) {
        const canvas = await html2canvas(sheets[i], { scale: 2, backgroundColor: "#ffffff", useCORS: true });
        const img = canvas.toDataURL("image/jpeg", 0.92);
        if (i > 0) pdf.addPage();
        pdf.addImage(img, "JPEG", 0, 0, pw, ph);
      }
      const name = (batch?.name ?? "batch").replace(/[^a-z0-9-_]+/gi, "_");
      pdf.save(`${name}-${cards.length}cards.pdf`);
      toast.success(`PDF ready — ${sheets.length} page(s), ${cards.length} cards`);
    } catch (e) {
      toast.error((e as Error).message);
    } finally {
      setExporting(false);
    }
  }

  // ── Render ─────────────────────────────────────────────────────────────
  return (
    <div className="mx-auto max-w-7xl space-y-4">

      {/* ── Controls bar ── */}
      <div className="no-print flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="font-display text-3xl">Print Management</h1>
          <p className="text-sm text-muted-foreground">
            Load a batch, set layout, preview — then print or export PDF.
          </p>
        </div>

        <div className="flex flex-wrap items-end gap-2">
          {/* Batch selector */}
          <div>
            <Label className="mb-1 block text-xs">Batch</Label>
            <Select value={selected} onValueChange={(v) => { setSelected(v); setPreviewMode(null); }}>
              <SelectTrigger className="w-64">
                <SelectValue placeholder="Select a batch" />
              </SelectTrigger>
              <SelectContent>
                {batches.map((b) => (
                  <SelectItem key={b.id} value={b.id}>
                    {b.name} ({b.size})
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Cards per page */}
          <div>
            <Label className="mb-1 block text-xs">Cards per page</Label>
            <div className="flex items-center gap-1">
              <Input
                type="number"
                min={1}
                max={50}
                value={cardsPerPage}
                onChange={(e) => {
                  const v = Math.max(1, Math.min(50, parseInt(e.target.value) || 1));
                  setCardsPerPage(v);
                  setA4Page(0);
                }}
                className="w-20 text-center"
              />
              <div className="flex gap-0.5">
                {PRESETS.map((p) => (
                  <Button
                    key={p}
                    size="sm"
                    variant={cardsPerPage === p ? "default" : "outline"}
                    className="h-7 w-7 p-0 text-xs"
                    onClick={() => { setCardsPerPage(p); setA4Page(0); }}
                  >
                    {p}
                  </Button>
                ))}
              </div>
            </div>
          </div>

          {/* Action buttons */}
          <Button
            variant="outline"
            onClick={() => setPreviewMode(previewMode === "sample" ? null : "sample")}
            disabled={!cards.length}
          >
            <Eye className="mr-2 h-4 w-4" />
            {previewMode === "sample" ? "Hide sample" : "Sample (2 cards)"}
          </Button>
          <Button
            variant={previewMode === "a4" ? "default" : "outline"}
            onClick={() => { setPreviewMode(previewMode === "a4" ? null : "a4"); setA4Page(0); }}
            disabled={!cards.length}
          >
            <LayoutGrid className="mr-2 h-4 w-4" />
            A4 Preview
          </Button>
          <Button variant="outline" onClick={handlePdf} disabled={!cards.length || exporting || loading}>
            <FileDown className="mr-2 h-4 w-4" />
            {exporting ? "Building PDF…" : "Export PDF"}
          </Button>
          <Button onClick={() => window.print()} disabled={!cards.length || loading}>
            <Printer className="mr-2 h-4 w-4" />
            Print {cards.length.toLocaleString()} cards
          </Button>
        </div>
      </div>

      {/* ── Batch stats ── */}
      {batch && (
        <Card className="no-print">
          <CardContent className="grid gap-4 pt-6 sm:grid-cols-6">
            <Stat label="Cards" value={cards.length ? cards.length.toLocaleString() : (loading ? "…" : batch.size.toString())} />
            <Stat label="Winners" value={batch.winnersCount.toString()} />
            <Stat label="Template" value={batch.template} />
            <Stat label="Cards / page" value={cardsPerPage.toString()} />
            <Stat label="A4 Pages" value={loading ? "…" : totalA4Pages.toString()} />
            <Stat
              label="Prize Pool"
              value={`$${batch.prizeTiers.reduce((s, t) => s + t.count * t.amount, 0).toLocaleString()}`}
            />
          </CardContent>
        </Card>
      )}

      {/* ── Loading progress ── */}
      {loading && (
        <div className="no-print flex items-center justify-center gap-3 rounded-xl border bg-muted/40 py-6">
          <Loader2 className="h-5 w-5 animate-spin text-muted-foreground" />
          <span className="text-sm text-muted-foreground">
            {loadProgress
              ? `Loading cards… ${loadProgress.loaded.toLocaleString()} / ${loadProgress.total.toLocaleString()}`
              : "Loading cards…"}
          </span>
        </div>
      )}

      {/* ── Sample preview (2 cards) ── */}
      {!loading && previewMode === "sample" && cards.length > 0 && (
        <div className="no-print space-y-3">
          <div className="flex items-center gap-2">
            <span className="text-sm font-medium">Card sample (first 2)</span>
            <Button size="sm" variant="ghost" onClick={() => setPreviewMode(null)}>
              <EyeOff className="mr-1 h-3.5 w-3.5" /> Hide
            </Button>
          </div>
          <div className="flex flex-wrap gap-6">
            {cards.slice(0, 2).map((c) => (
              <div key={c.id} className="w-72">
                <ScratchCard card={c} />
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ── A4 paginated preview ── */}
      {!loading && previewMode === "a4" && cards.length > 0 && (
        <div className="no-print space-y-3">
          <div className="flex items-center justify-center gap-3">
            <Button size="sm" variant="outline" disabled={a4Page === 0}
              onClick={() => setA4Page((p) => Math.max(0, p - 1))}>
              <ChevronLeft className="h-4 w-4" />
            </Button>
            <span className="text-sm">
              Page <strong>{a4Page + 1}</strong> of {totalA4Pages}
              <span className="ml-2 text-muted-foreground">
                ({cols} col · {getCols(cardsPerPage)} × {Math.ceil(cardsPerPage / cols)} grid)
              </span>
            </span>
            <Button size="sm" variant="outline" disabled={a4Page >= totalA4Pages - 1}
              onClick={() => setA4Page((p) => Math.min(totalA4Pages - 1, p + 1))}>
              <ChevronRight className="h-4 w-4" />
            </Button>
          </div>

          <div className="flex justify-center overflow-auto pb-4">
            <A4Sheet cards={a4PageCards} cols={cols} />
          </div>
        </div>
      )}

      {/* ── Empty state ── */}
      {!loading && !cards.length && selected && (
        <div className="no-print rounded-xl border bg-muted/30 py-14 text-center text-sm text-muted-foreground">
          No cards found in this batch.
        </div>
      )}

      {/* ── Offscreen sheets for PDF export (html2canvas) ── */}
      <div
        ref={printAreaRef}
        aria-hidden
        style={{ position: "fixed", left: "-10000px", top: 0, background: "#fff", zIndex: -1 }}
      >
        {!loading &&
          Array.from({ length: totalA4Pages }, (_, i) => (
            <A4Sheet
              key={i}
              cards={cards.slice(i * cardsPerPage, (i + 1) * cardsPerPage)}
              cols={cols}
            />
          ))}
      </div>

      {/* ── Hidden print area (window.print()) — ALL cards ── */}
      <div className="print-area hidden">
        <div
          className="print-grid"
          style={{ gridTemplateColumns: `repeat(${cols}, 1fr)` }}
        >
          {cards.map((c) => (
            <div key={c.id} className="print-card">
              <ScratchCard card={c} compact />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

// ── A4 sheet component (preview + PDF) ─────────────────────────────────────
function A4Sheet({ cards, cols }: { cards: LotteryCard[]; cols: number }) {
  return (
    <div className="a4-sheet">
      <div
        className="a4-grid"
        style={{ gridTemplateColumns: `repeat(${cols}, 1fr)` }}
      >
        {cards.map((c) => (
          <div key={c.id} className="a4-cell">
            <span className="cut-mark" aria-hidden>✂</span>
            <ScratchCard card={c} compact />
          </div>
        ))}
      </div>
    </div>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <div className="text-xs uppercase tracking-widest text-muted-foreground">{label}</div>
      <div className="font-display text-xl">{value}</div>
    </div>
  );
}
