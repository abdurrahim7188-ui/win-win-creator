import { createFileRoute, Link } from "@tanstack/react-router";
import { useCallback, useEffect, useRef, useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  loadBatches,
  loadCardsPage,
  deleteBatch,
  type Batch,
  type CardFilter,
  type LotteryCard,
} from "@/lib/cards";
import { Printer, Trash2, Search, Download, ChevronLeft, ChevronRight, Loader2 } from "lucide-react";
import { toast } from "sonner";

export const Route = createFileRoute("/_app/inventory")({
  component: Inventory,
});

const PAGE_SIZE = 100;

function useDebounce<T>(value: T, delay = 400): T {
  const [debounced, setDebounced] = useState(value);
  useEffect(() => {
    const t = setTimeout(() => setDebounced(value), delay);
    return () => clearTimeout(t);
  }, [value, delay]);
  return debounced;
}

function exportCsv(cards: LotteryCard[], batches: Batch[]) {
  const batchName = (id: string) => batches.find((b) => b.id === id)?.name ?? "";
  const esc = (v: string | number) => {
    const s = String(v);
    return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
  };
  const headers = ["serial", "batch", "batch_no", "template", "status", "prize", "created_at"];
  const rows = cards.map((c) =>
    [
      c.serial,
      batchName(c.batchId),
      c.batchNo,
      c.template,
      c.isWinner ? "winner" : "loser",
      c.prize,
      new Date(c.createdAt).toISOString(),
    ]
      .map(esc)
      .join(","),
  );
  const csv = [headers.join(","), ...rows].join("\n");
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `cards-${new Date().toISOString().slice(0, 10)}.csv`;
  a.click();
  URL.revokeObjectURL(url);
}

function Inventory() {
  const [batches, setBatches] = useState<Batch[]>([]);
  const [cards, setCards] = useState<LotteryCard[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(false);

  // Filter state (changes reset page to 0)
  const [batchId, setBatchId] = useState<string>("all");
  const [filter, setFilter] = useState<CardFilter>("all");
  const [q, setQ] = useState("");
  const [page, setPage] = useState(0);

  const debouncedQ = useDebounce(q, 400);
  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));

  // Load batches once on mount
  useEffect(() => {
    loadBatches().then(setBatches).catch(() => setBatches([]));
  }, []);

  // Load cards whenever filters/page change
  const load = useCallback(async () => {
    setLoading(true);
    try {
      const result = await loadCardsPage({
        batchId,
        filter,
        q: debouncedQ,
        page,
        pageSize: PAGE_SIZE,
      });
      setCards(result.cards);
      setTotal(result.total);
    } catch (e) {
      toast.error((e as Error).message);
    } finally {
      setLoading(false);
    }
  }, [batchId, filter, debouncedQ, page]);

  useEffect(() => { load(); }, [load]);

  // Reset page when filter changes
  const handleBatchChange = (v: string) => { setBatchId(v); setPage(0); };
  const handleFilterChange = (v: CardFilter) => { setFilter(v); setPage(0); };
  const handleQChange = (v: string) => { setQ(v); setPage(0); };

  return (
    <div className="mx-auto max-w-6xl space-y-4">
      <h1 className="font-display text-3xl">Card Inventory</h1>

      <Card>
        <CardContent className="pt-6">
          {/* Filter bar */}
          <div className="mb-4 flex flex-wrap items-center gap-2">
            <div className="relative">
              <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
              <Input
                className="pl-8"
                placeholder="Search serial…"
                value={q}
                onChange={(e) => handleQChange(e.target.value)}
              />
            </div>

            <Select value={batchId} onValueChange={handleBatchChange}>
              <SelectTrigger className="w-56">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All batches</SelectItem>
                {batches.map((b) => (
                  <SelectItem key={b.id} value={b.id}>
                    {b.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            <Select value={filter} onValueChange={(v) => handleFilterChange(v as CardFilter)}>
              <SelectTrigger className="w-40">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All cards</SelectItem>
                <SelectItem value="winner">Winners</SelectItem>
                <SelectItem value="loser">Losers</SelectItem>
              </SelectContent>
            </Select>

            <div className="ml-auto flex items-center gap-2">
              <span className="text-sm text-muted-foreground">
                {total.toLocaleString()} cards
              </span>
              <Button
                size="sm"
                variant="outline"
                disabled={!cards.length}
                onClick={() => exportCsv(cards, batches)}
              >
                <Download className="mr-2 h-4 w-4" /> Export page
              </Button>
            </div>
          </div>

          {/* Batch actions */}
          {batchId !== "all" && (
            <div className="mb-4 flex gap-2">
              <Button asChild size="sm">
                <Link to="/print" search={{ batchId }}>
                  <Printer className="mr-2 h-4 w-4" /> Print this batch
                </Link>
              </Button>
              <Button
                variant="destructive"
                size="sm"
                onClick={async () => {
                  if (confirm("Delete this batch and all its cards?")) {
                    await deleteBatch(batchId);
                    setBatchId("all");
                    setPage(0);
                    toast.success("Batch deleted");
                  }
                }}
              >
                <Trash2 className="mr-2 h-4 w-4" /> Delete batch
              </Button>
            </div>
          )}

          {/* Table */}
          <div className="rounded-md border">
            <div className="max-h-[58vh] overflow-auto">
              <Table>
                <TableHeader className="sticky top-0 bg-background">
                  <TableRow>
                    <TableHead>Serial</TableHead>
                    <TableHead>Batch</TableHead>
                    <TableHead>#</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="text-right">Prize</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {loading ? (
                    <TableRow>
                      <TableCell colSpan={5} className="py-10 text-center">
                        <Loader2 className="mx-auto h-5 w-5 animate-spin text-muted-foreground" />
                      </TableCell>
                    </TableRow>
                  ) : cards.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={5} className="py-10 text-center text-sm text-muted-foreground">
                        No cards found.
                      </TableCell>
                    </TableRow>
                  ) : (
                    cards.map((c) => {
                      const batch = batches.find((b) => b.id === c.batchId);
                      return (
                        <TableRow key={c.id}>
                          <TableCell className="font-mono text-xs">{c.serial}</TableCell>
                          <TableCell className="text-xs">{batch?.name ?? "—"}</TableCell>
                          <TableCell className="text-xs">{c.batchNo}</TableCell>
                          <TableCell>
                            {c.isWinner ? (
                              <Badge className="bg-gradient-gold text-[oklch(0.25_0.05_40)]">
                                Winner
                              </Badge>
                            ) : (
                              <Badge variant="secondary">Loser</Badge>
                            )}
                          </TableCell>
                          <TableCell className="text-right font-mono">
                            {c.prize ? `$${c.prize.toLocaleString()}` : "—"}
                          </TableCell>
                        </TableRow>
                      );
                    })
                  )}
                </TableBody>
              </Table>
            </div>

            {/* Pagination */}
            <div className="flex items-center justify-between border-t px-4 py-2">
              <span className="text-xs text-muted-foreground">
                Page {page + 1} of {totalPages} · {total.toLocaleString()} total
              </span>
              <div className="flex items-center gap-1">
                <Button
                  size="sm"
                  variant="outline"
                  disabled={page === 0 || loading}
                  onClick={() => setPage((p) => p - 1)}
                >
                  <ChevronLeft className="h-4 w-4" />
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  disabled={page >= totalPages - 1 || loading}
                  onClick={() => setPage((p) => p + 1)}
                >
                  <ChevronRight className="h-4 w-4" />
                </Button>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
