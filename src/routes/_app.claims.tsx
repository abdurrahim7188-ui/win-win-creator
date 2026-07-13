import { createFileRoute, Link } from "@tanstack/react-router";
import { useCallback, useEffect, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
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
  bulkUpdateClaimStatus,
  getClaimHistory,
  loadClaimsPage,
  updateClaimStatus,
  type Claim,
  type ClaimHistoryEntry,
  type ClaimStatus,
} from "@/lib/cards";
import { Checkbox } from "@/components/ui/checkbox";
import { toast } from "sonner";
import {
  CheckCircle2,
  XCircle,
  Clock,
  Search,
  ChevronRight,
  ChevronLeft,
  Loader2,
} from "lucide-react";

export const Route = createFileRoute("/_app/claims")({
  component: ClaimsPage,
});

const PAGE_SIZE = 50;

function useDebounce<T>(value: T, delay = 400): T {
  const [debounced, setDebounced] = useState(value);
  useEffect(() => {
    const t = setTimeout(() => setDebounced(value), delay);
    return () => clearTimeout(t);
  }, [value, delay]);
  return debounced;
}

const statusStyles: Record<ClaimStatus, string> = {
  unclaimed: "bg-muted",
  pending: "bg-amber-500/20 text-amber-900 dark:text-amber-200",
  approved: "bg-emerald-500/20 text-emerald-900 dark:text-emerald-200",
  paid: "bg-emerald-600 text-white",
  rejected: "bg-destructive/20 text-destructive",
};

function ClaimsPage() {
  const [claims, setClaims] = useState<Claim[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(false);

  const [status, setStatus] = useState<ClaimStatus | "all">("all");
  const [q, setQ] = useState("");
  const [page, setPage] = useState(0);
  const debouncedQ = useDebounce(q, 400);

  const [selected, setSelected] = useState<string | null>(null);
  const [history, setHistory] = useState<ClaimHistoryEntry[]>([]);
  const [histLoading, setHistLoading] = useState(false);
  const [busy, setBusy] = useState(false);
  const [checked, setChecked] = useState<Set<string>>(new Set());

  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));

  // ── Load paginated claims ──────────────────────────────────
  const load = useCallback(async () => {
    setLoading(true);
    try {
      const result = await loadClaimsPage({ status, q: debouncedQ, page, pageSize: PAGE_SIZE });
      setClaims(result.claims);
      setTotal(result.total);
      // Auto-select first row on initial load
      if (!selected && result.claims[0]) setSelected(result.claims[0].serial);
    } catch (e) {
      toast.error((e as Error).message);
    } finally {
      setLoading(false);
    }
  }, [status, debouncedQ, page]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => { load(); }, [load]);

  // ── Load history for selected claim ───────────────────────
  useEffect(() => {
    if (!selected) return;
    setHistLoading(true);
    getClaimHistory(selected)
      .then(setHistory)
      .catch(() => setHistory([]))
      .finally(() => setHistLoading(false));
  }, [selected]);

  // ── Filter helpers ─────────────────────────────────────────
  function handleStatusChange(v: ClaimStatus | "all") { setStatus(v); setPage(0); setChecked(new Set()); }
  function handleQChange(v: string) { setQ(v); setPage(0); setChecked(new Set()); }

  function toggle(serial: string) {
    setChecked((prev) => {
      const n = new Set(prev);
      if (n.has(serial)) n.delete(serial);
      else n.add(serial);
      return n;
    });
  }

  // ── Actions ───────────────────────────────────────────────
  async function act(newStatus: Exclude<ClaimStatus, "unclaimed">) {
    if (!selected) return;
    setBusy(true);
    try {
      await updateClaimStatus(selected, newStatus);
      toast.success(`Marked as ${newStatus}`);
      await load();
    } catch (e) {
      toast.error((e as Error).message);
    } finally {
      setBusy(false);
    }
  }

  async function bulkAct(newStatus: Exclude<ClaimStatus, "unclaimed">, scope: "selected" | "page") {
    const serials = scope === "selected" ? Array.from(checked) : claims.map((c) => c.serial);
    if (serials.length === 0) { toast.error("Nothing selected"); return; }
    if (!confirm(`Mark ${serials.length} claim(s) as ${newStatus}?`)) return;
    setBusy(true);
    try {
      const n = await bulkUpdateClaimStatus(serials, newStatus);
      toast.success(`${n} claim(s) marked as ${newStatus}`);
      setChecked(new Set());
      await load();
    } catch (e) {
      toast.error((e as Error).message);
    } finally {
      setBusy(false);
    }
  }

  const active = claims.find((c) => c.serial === selected);
  const allPageChecked = claims.length > 0 && claims.every((c) => checked.has(c.serial));

  return (
    <div className="mx-auto max-w-7xl space-y-4">
      <div>
        <h1 className="font-display text-3xl">Claims Review</h1>
        <p className="text-sm text-muted-foreground">
          All QR-verified claim submissions with full status history.
        </p>
      </div>

      <div className="grid gap-4 lg:grid-cols-[1.4fr_1fr]">
        {/* ── Left: paginated list ── */}
        <Card>
          <CardContent className="pt-6">
            {/* Search + filter bar */}
            <div className="mb-3 flex flex-wrap items-center gap-2">
              <div className="relative">
                <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
                <Input
                  className="pl-8"
                  placeholder="Search serial…"
                  value={q}
                  onChange={(e) => handleQChange(e.target.value)}
                />
              </div>
              <Select value={status} onValueChange={(v) => handleStatusChange(v as ClaimStatus | "all")}>
                <SelectTrigger className="w-44">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All statuses</SelectItem>
                  <SelectItem value="pending">Pending</SelectItem>
                  <SelectItem value="approved">Approved</SelectItem>
                  <SelectItem value="paid">Paid</SelectItem>
                  <SelectItem value="rejected">Rejected</SelectItem>
                </SelectContent>
              </Select>
              <div className="ml-auto text-sm text-muted-foreground">
                {checked.size > 0 ? `${checked.size} checked · ` : ""}
                {total.toLocaleString()} total
              </div>
            </div>

            {/* Bulk actions */}
            <div className="mb-3 flex flex-wrap gap-2 rounded-md border bg-muted/30 p-2">
              <span className="self-center text-xs font-semibold uppercase tracking-widest text-muted-foreground">
                Bulk:
              </span>
              <Button size="sm" variant="outline" disabled={busy || checked.size === 0}
                onClick={() => bulkAct("approved", "selected")}>
                Approve checked ({checked.size})
              </Button>
              <Button size="sm" variant="outline" disabled={busy || checked.size === 0}
                onClick={() => bulkAct("rejected", "selected")}>
                Reject checked
              </Button>
              <span className="mx-1 self-center text-muted-foreground">·</span>
              <Button size="sm" variant="outline" disabled={busy || claims.length === 0}
                onClick={() => bulkAct("approved", "page")}>
                Approve this page ({claims.length})
              </Button>
              <Button size="sm" variant="outline" disabled={busy || claims.length === 0}
                onClick={() => bulkAct("rejected", "page")}>
                Reject this page
              </Button>
            </div>

            {/* Table */}
            <div className="rounded-md border">
              <div className="max-h-[58vh] overflow-auto">
                <Table>
                  <TableHeader className="sticky top-0 bg-background">
                    <TableRow>
                      <TableHead className="w-8">
                        <Checkbox
                          checked={allPageChecked}
                          onCheckedChange={(v) => {
                            if (v) setChecked(new Set(claims.map((c) => c.serial)));
                            else setChecked(new Set());
                          }}
                        />
                      </TableHead>
                      <TableHead>Serial</TableHead>
                      <TableHead>Claimant</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead>Updated</TableHead>
                      <TableHead />
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {loading ? (
                      <TableRow>
                        <TableCell colSpan={6} className="py-10 text-center">
                          <Loader2 className="mx-auto h-5 w-5 animate-spin text-muted-foreground" />
                        </TableCell>
                      </TableRow>
                    ) : claims.length === 0 ? (
                      <TableRow>
                        <TableCell colSpan={6} className="py-10 text-center text-sm text-muted-foreground">
                          No claims yet.
                        </TableCell>
                      </TableRow>
                    ) : (
                      claims.map((c) => (
                        <TableRow
                          key={c.serial}
                          data-active={selected === c.serial}
                          className="cursor-pointer data-[active=true]:bg-muted/60"
                          onClick={() => setSelected(c.serial)}
                        >
                          <TableCell onClick={(e) => e.stopPropagation()}>
                            <Checkbox
                              checked={checked.has(c.serial)}
                              onCheckedChange={() => toggle(c.serial)}
                            />
                          </TableCell>
                          <TableCell className="font-mono text-xs">{c.serial}</TableCell>
                          <TableCell className="text-xs">{c.claimantName ?? "—"}</TableCell>
                          <TableCell>
                            <Badge className={statusStyles[c.status]}>{c.status}</Badge>
                          </TableCell>
                          <TableCell className="text-xs text-muted-foreground">
                            {new Date(c.updatedAt).toLocaleString()}
                          </TableCell>
                          <TableCell>
                            <ChevronRight className="h-4 w-4 text-muted-foreground" />
                          </TableCell>
                        </TableRow>
                      ))
                    )}
                  </TableBody>
                </Table>
              </div>

              {/* Pagination */}
              <div className="flex items-center justify-between border-t px-4 py-2">
                <span className="text-xs text-muted-foreground">
                  Page {page + 1} of {totalPages} · {total.toLocaleString()} claims
                </span>
                <div className="flex items-center gap-1">
                  <Button size="sm" variant="outline" disabled={page === 0 || loading}
                    onClick={() => setPage((p) => p - 1)}>
                    <ChevronLeft className="h-4 w-4" />
                  </Button>
                  <Button size="sm" variant="outline" disabled={page >= totalPages - 1 || loading}
                    onClick={() => setPage((p) => p + 1)}>
                    <ChevronRight className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* ── Right: detail panel ── */}
        <div className="space-y-4">
          {active ? (
            <>
              <Card>
                <CardHeader className="flex flex-row items-start justify-between space-y-0">
                  <div>
                    <CardTitle className="font-mono text-base">{active.serial}</CardTitle>
                    {/* Prize info from claim row (stored after migration) */}
                    {active.prize !== undefined && active.prize > 0 && (
                      <p className="mt-1 text-xs text-muted-foreground">
                        Winner · ${active.prize.toLocaleString()}
                      </p>
                    )}
                    {active.isWinner === false && (
                      <p className="mt-1 text-xs text-muted-foreground">Losing card</p>
                    )}
                  </div>
                  <Badge className={statusStyles[active.status]}>{active.status}</Badge>
                </CardHeader>
                <CardContent className="space-y-2 text-sm">
                  <Row label="Claimant" value={active.claimantName} />
                  <Row label="Contact" value={active.contact} />
                  <Row label="Method" value={active.payoutMethod} />
                  <Row label="Account" value={active.payoutDetails} />
                  {active.note && <Row label="Note" value={active.note} />}
                  <Row label="Submitted" value={new Date(active.createdAt).toLocaleString()} />
                  <Row label="Last update" value={new Date(active.updatedAt).toLocaleString()} />
                  <div className="flex flex-wrap gap-2 pt-3">
                    <Button size="sm" disabled={busy || active.status === "approved"}
                      onClick={() => act("approved")}>
                      <CheckCircle2 className="mr-1 h-4 w-4" /> Approve
                    </Button>
                    <Button size="sm" variant="outline" disabled={busy || active.status === "paid"}
                      onClick={() => act("paid")}>
                      Mark paid
                    </Button>
                    <Button size="sm" variant="outline" className="text-destructive"
                      disabled={busy || active.status === "rejected"} onClick={() => act("rejected")}>
                      <XCircle className="mr-1 h-4 w-4" /> Reject
                    </Button>
                    <Button asChild size="sm" variant="ghost" className="ml-auto">
                      <Link to="/claim/$serial" params={{ serial: active.serial }}>
                        Open public page
                      </Link>
                    </Button>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="text-sm">Status history timeline</CardTitle>
                </CardHeader>
                <CardContent>
                  {histLoading ? (
                    <Loader2 className="h-4 w-4 animate-spin text-muted-foreground" />
                  ) : history.length === 0 ? (
                    <div className="text-sm text-muted-foreground">No history entries.</div>
                  ) : (
                    <ol className="relative space-y-3 border-l pl-4">
                      {history.map((h) => (
                        <li key={h.id} className="relative">
                          <span className="absolute -left-[21px] top-1 h-3 w-3 rounded-full border-2 border-background bg-primary" />
                          <div className="flex items-center gap-2">
                            <Badge className={statusStyles[h.status]}>{h.status}</Badge>
                            <span className="text-xs text-muted-foreground">by {h.actor}</span>
                          </div>
                          <div className="text-xs text-muted-foreground">
                            {new Date(h.createdAt).toLocaleString()}
                          </div>
                        </li>
                      ))}
                    </ol>
                  )}
                </CardContent>
              </Card>
            </>
          ) : (
            <Card>
              <CardContent className="flex flex-col items-center justify-center gap-2 py-14 text-center text-sm text-muted-foreground">
                <Clock className="h-6 w-6" />
                Select a claim on the left to review.
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}

function Row({ label, value }: { label: string; value?: string | null }) {
  return (
    <div className="flex items-start justify-between gap-3 border-b py-1.5 last:border-none">
      <span className="text-xs uppercase tracking-widest text-muted-foreground">{label}</span>
      <span className="text-right text-sm">{value ?? "—"}</span>
    </div>
  );
}
