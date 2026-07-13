import { createFileRoute, Link } from "@tanstack/react-router";
import { useCallback, useEffect, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  getClaim,
  getClaimHistory,
  submitClaim,
  verifyAndGetCard,
  type Claim,
  type ClaimHistoryEntry,
  type ClaimStatus,
  type LotteryCard,
} from "@/lib/cards";
import { ScratchCard } from "@/components/scratch-card";
import { toast } from "sonner";
import { CheckCircle2, XCircle, Clock, Ticket, ShieldCheck, Sparkles, Trophy, Lock, RefreshCw } from "lucide-react";

export const Route = createFileRoute("/claim/$serial")({
  component: ClaimPage,
  head: ({ params }) => ({
    meta: [
      { title: `Verify Card ${params.serial} — Million Lotto` },
      { name: "description", content: "Verify your scratch card serial and claim your prize." },
      { name: "robots", content: "noindex" },
    ],
  }),
});

const statusStyles: Record<ClaimStatus, { label: string; className: string; icon: React.ReactNode }> = {
  unclaimed: { label: "Not claimed yet", className: "bg-white/20 text-white", icon: <Ticket className="h-4 w-4" /> },
  pending: { label: "Pending review", className: "bg-amber-500/30 text-amber-100", icon: <Clock className="h-4 w-4" /> },
  approved: { label: "Approved", className: "bg-emerald-500/30 text-emerald-100", icon: <CheckCircle2 className="h-4 w-4" /> },
  paid: { label: "Paid out", className: "bg-emerald-600 text-white", icon: <CheckCircle2 className="h-4 w-4" /> },
  rejected: { label: "Rejected", className: "bg-destructive/30 text-red-100", icon: <XCircle className="h-4 w-4" /> },
};

const nextStep: Record<ClaimStatus, string> = {
  unclaimed: "Fill out the claim form below to start the payout.",
  pending: "Your submission is under review. Our team will respond within 24–48 hours.",
  approved: "Approved — payout is being prepared and will arrive via your chosen method.",
  paid: "Payout completed. This card is now closed and cannot be re-submitted.",
  rejected: "This claim has been rejected. Please contact support if you believe this is a mistake.",
};

function ClaimPage() {
  const { serial } = Route.useParams();
  const [card, setCard] = useState<LotteryCard | undefined>();
  const [claim, setClaim] = useState<Claim | undefined>();
  const [history, setHistory] = useState<ClaimHistoryEntry[]>([]);
  const [invalidSerial, setInvalidSerial] = useState(false);

  const [verifyCode, setVerifyCode] = useState("");
  const [verifyError, setVerifyError] = useState<string | null>(null);
  const [unlocked, setUnlocked] = useState(false);
  const [verifying, setVerifying] = useState(false);

  const [name, setName] = useState("");
  const [contact, setContact] = useState("");
  const [payoutMethod, setPayoutMethod] = useState("bank");
  const [payoutDetails, setPayoutDetails] = useState("");
  const [note, setNote] = useState("");
  const [busy, setBusy] = useState(false);

  const loadClaimData = useCallback(async () => {
    const [cl, hist] = await Promise.all([getClaim(serial), getClaimHistory(serial)]);
    setClaim(cl);
    setHistory(hist);
  }, [serial]);

  const handleUnlock = useCallback(
    async (codeOverride?: string) => {
      const code = (codeOverride ?? verifyCode).trim();
      if (!code) {
        setVerifyError("Enter the verify code first");
        return;
      }
      setVerifying(true);
      try {
        const r = await verifyAndGetCard(serial, code);
        if (r.ok) {
          setCard(r.card);
          setUnlocked(true);
          setVerifyError(null);
          toast.success("Verified — revealing your card");
          // Winners have claim/history to show; skip for non-winners to save a round-trip
          if (r.card.isWinner) loadClaimData().catch(() => {});
        } else {
          if (r.reason === "not_found") setInvalidSerial(true);
          setVerifyError(r.message);
          toast.error(r.message);
        }
      } catch (e) {
        const msg = (e as Error).message || "Verification failed";
        setVerifyError(msg);
        toast.error(msg);
      } finally {
        setVerifying(false);
      }
    },
    [serial, verifyCode, loadClaimData],
  );

  // Auto-submit as soon as an 8-char code is entered
  useEffect(() => {
    if (unlocked || verifying) return;
    if (verifyCode.length === 8) {
      handleUnlock(verifyCode);
    }
  }, [verifyCode, unlocked, verifying, handleUnlock]);

  async function handleSubmit() {
    if (!card) return;
    if (claim) {
      toast.error(
        claim.status === "paid"
          ? "Already paid out — re-claims are blocked."
          : claim.status === "rejected"
            ? "This claim was rejected and can no longer be submitted."
            : `A claim is already ${claim.status}.`,
      );
      return;
    }
    if (!name.trim() || !contact.trim() || !payoutDetails.trim()) {
      toast.error("Name, contact, and payout details are required");
      return;
    }
    setBusy(true);
    try {
      await submitClaim({
        serial,
        claimantName: name.trim(),
        contact: contact.trim(),
        payoutMethod,
        payoutDetails: payoutDetails.trim(),
        note: note.trim() || undefined,
        isWinner: card.isWinner,
        prize: card.prize,
      });
      toast.success("Claim submitted — status: pending review");
      await loadClaimData();
    } catch (e) {
      toast.error((e as Error).message);
    } finally {
      setBusy(false);
    }
  }

  if (invalidSerial) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-[oklch(0.15_0.08_270)] via-[oklch(0.2_0.1_290)] to-[oklch(0.15_0.08_320)] p-6">
        <div className="mx-auto max-w-lg">
          <Card className="border-red-500/30 bg-white/10 text-white backdrop-blur">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <XCircle className="h-5 w-5 text-red-400" /> Invalid card
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3 text-sm">
              <p>
                No card found with serial <span className="font-mono font-semibold">{serial}</span>.
              </p>
              <Button asChild variant="secondary">
                <Link to="/">Go home</Link>
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  const status: ClaimStatus = claim?.status ?? "unclaimed";
  const st = statusStyles[status];
  const lastUpdated = claim ? new Date(claim.updatedAt).toLocaleString() : null;

  return (
    <div className="relative min-h-screen bg-gradient-to-br from-[oklch(0.15_0.08_270)] via-[oklch(0.2_0.1_290)] to-[oklch(0.15_0.08_320)] text-white">
      {/* Lottery-style hero */}
      <div className="relative overflow-hidden border-b border-white/10">
        <div className="absolute inset-0 opacity-20 [background:radial-gradient(circle_at_20%_20%,oklch(0.85_0.2_60)_0%,transparent_40%),radial-gradient(circle_at_80%_60%,oklch(0.7_0.25_320)_0%,transparent_40%)]" />
        <div className="relative mx-auto flex max-w-5xl items-center justify-between p-6">
          <div className="flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-gold shadow-soft">
              <Trophy className="h-6 w-6 text-[oklch(0.25_0.05_40)]" />
            </div>
            <div>
              <div className="font-display text-2xl tracking-wide">MILLION LOTTO</div>
              <div className="text-xs opacity-70">Official Prize Verification</div>
            </div>
          </div>
          {unlocked && card && (
            <Badge className={st.className}>
              <span className="mr-1 inline-flex items-center">{st.icon}</span>
              {st.label}
            </Badge>
          )}
        </div>
      </div>

      <div className="relative">
        {/* Content — only rendered once unlocked (card fetched on demand) */}
        {unlocked && card ? (
          <div className="mx-auto grid max-w-5xl gap-6 p-4 md:p-6 lg:grid-cols-[380px_1fr]">
            <div>
              <div className="mb-2 flex items-center gap-2 text-xs uppercase tracking-widest text-white/70">
                <ShieldCheck className="h-3 w-3" /> Verified Card
              </div>
              <ScratchCard card={card} />
            </div>

            <div className="space-y-4">
              {/* Result banner */}
              <Card className="border-white/10 bg-white/10 backdrop-blur">
                <CardContent className="pt-6 text-center">
                  {card.isWinner ? (
                    <div className="rounded-lg bg-gradient-gold p-6 text-[oklch(0.25_0.05_40)] shadow-soft">
                      <Sparkles className="mx-auto mb-2 h-6 w-6" />
                      <div className="text-xs uppercase tracking-widest">Congratulations! This card wins</div>
                      <div className="font-display text-5xl">${card.prize.toLocaleString()}</div>
                      <div className="mt-1 text-[11px] opacity-80">
                        Matched winning number(s): {card.winningNumbers.join(", ")}
                      </div>
                    </div>
                  ) : (
                    <div className="rounded-lg border border-white/10 bg-white/10 p-6 text-center">
                      <XCircle className="mx-auto mb-3 h-10 w-10 text-red-400/80" />
                      <div className="font-display text-2xl text-white">Not a winner this time</div>
                      <p className="mt-2 text-sm text-white/70">
                        Your card didn't match a winning number — but every card you buy gives you another shot.
                      </p>
                      <div className="mt-4 flex flex-col items-center gap-2 sm:flex-row sm:justify-center">
                        <Button asChild variant="secondary" size="sm" className="w-full sm:w-auto">
                          <Link to="/">
                            <RefreshCw className="mr-1.5 h-3.5 w-3.5" />
                            Try again
                          </Link>
                        </Button>
                      </div>
                      <p className="mt-4 text-[11px] text-white/40">
                        This card has been permanently removed from our system. No data is retained.
                      </p>
                    </div>
                  )}
                </CardContent>
              </Card>

              {card.isWinner && (
                <Card className="border-white/10 bg-white/10 text-white backdrop-blur">
                  <CardContent className="flex items-start gap-3 pt-6 text-sm">
                    <span className="mt-0.5">{st.icon}</span>
                    <div className="flex-1">
                      <div className="font-semibold">Next step</div>
                      <p className="text-white/80">{nextStep[status]}</p>
                      {lastUpdated && (
                        <p className="mt-2 text-xs text-white/60">
                          Last status update: <span className="font-mono">{lastUpdated}</span>
                        </p>
                      )}
                    </div>
                  </CardContent>
                </Card>
              )}

              {card.isWinner && status === "unclaimed" && (
                <Card className="border-white/10 bg-white/10 text-white backdrop-blur">
                  <CardHeader>
                    <CardTitle className="text-lg">Start your claim</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    <div className="grid gap-3 sm:grid-cols-2">
                      <div>
                        <Label>Full name</Label>
                        <Input value={name} onChange={(e) => setName(e.target.value)} className="bg-white/90 text-black" />
                      </div>
                      <div>
                        <Label>Contact (phone / email)</Label>
                        <Input value={contact} onChange={(e) => setContact(e.target.value)} className="bg-white/90 text-black" />
                      </div>
                      <div>
                        <Label>Payout method</Label>
                        <Select value={payoutMethod} onValueChange={setPayoutMethod}>
                          <SelectTrigger className="bg-white/90 text-black">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="bank">Bank transfer</SelectItem>
                            <SelectItem value="bkash">bKash</SelectItem>
                            <SelectItem value="nagad">Nagad</SelectItem>
                            <SelectItem value="cash">Cash pickup</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                      <div>
                        <Label>Account / number</Label>
                        <Input
                          value={payoutDetails}
                          onChange={(e) => setPayoutDetails(e.target.value)}
                          placeholder="Account no / mobile no"
                          className="bg-white/90 text-black"
                        />
                      </div>
                    </div>
                    <div>
                      <Label>Note (optional)</Label>
                      <Textarea rows={2} value={note} onChange={(e) => setNote(e.target.value)} className="bg-white/90 text-black" />
                    </div>
                    <Button onClick={handleSubmit} className="w-full bg-gradient-gold text-[oklch(0.25_0.05_40)] hover:opacity-90" disabled={busy}>
                      {busy ? "Submitting…" : "Submit claim"}
                    </Button>
                  </CardContent>
                </Card>
              )}

              {history.length > 0 && (
                <Card className="border-white/10 bg-white/10 text-white backdrop-blur">
                  <CardHeader>
                    <CardTitle className="text-sm">Status history</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <ol className="relative space-y-3 border-l border-white/20 pl-4">
                      {history.map((h) => (
                        <li key={h.id} className="relative">
                          <span className="absolute -left-[21px] top-1 h-3 w-3 rounded-full border-2 border-[oklch(0.2_0.1_290)] bg-amber-400" />
                          <div className="flex items-center gap-2">
                            <Badge className={statusStyles[h.status].className}>{h.status}</Badge>
                            <span className="text-xs text-white/60">by {h.actor}</span>
                          </div>
                          <div className="text-xs text-white/60">
                            {new Date(h.createdAt).toLocaleString()}
                          </div>
                        </li>
                      ))}
                    </ol>
                  </CardContent>
                </Card>
              )}
            </div>
          </div>
        ) : (
          // Placeholder shell (blurred) so the gate has depth behind it
          <div className="pointer-events-none mx-auto grid max-w-5xl gap-6 p-4 opacity-30 blur-xl select-none md:p-6 lg:grid-cols-[380px_1fr]" aria-hidden>
            <div className="h-[520px] rounded-xl bg-white/10" />
            <div className="space-y-4">
              <div className="h-32 rounded-xl bg-white/10" />
              <div className="h-40 rounded-xl bg-white/10" />
              <div className="h-24 rounded-xl bg-white/10" />
            </div>
          </div>
        )}

        {/* Verify gate overlay */}
        {!unlocked && (
          <div className="absolute inset-0 flex items-start justify-center p-6 pt-16">
            <Card className="w-full max-w-md border-amber-400/30 bg-white/10 text-white shadow-2xl backdrop-blur-xl">
              <CardHeader className="text-center">
                <div className="mx-auto mb-2 flex h-14 w-14 items-center justify-center rounded-full bg-gradient-gold text-[oklch(0.25_0.05_40)] shadow-soft">
                  <Lock className="h-6 w-6" />
                </div>
                <CardTitle className="font-display text-2xl">Enter Verify Code</CardTitle>
                <p className="text-sm text-white/70">
                  Enter the 8-character code printed on your card to reveal the result.
                </p>
              </CardHeader>
              <CardContent className="space-y-3">
                <div>
                  <Label className="text-white">Verify code</Label>
                  <Input
                    autoFocus
                    value={verifyCode}
                    onChange={(e) => {
                      setVerifyCode(e.target.value.toUpperCase().slice(0, 8));
                      setVerifyError(null);
                    }}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") handleUnlock();
                    }}
                    placeholder="e.g. A3F2K9QM"
                    maxLength={8}
                    className="mt-1 bg-white/90 text-center font-mono text-lg tracking-[0.4em] text-black"
                  />
                  {verifyError && (
                    <p className="mt-2 text-center text-xs font-semibold text-red-300">
                      ✗ {verifyError}
                    </p>
                  )}
                  <p className="mt-2 text-center text-[11px] text-white/50">
                    Auto-verifies when all 8 characters are entered
                  </p>
                </div>
                <Button
                  onClick={() => handleUnlock()}
                  disabled={verifying}
                  className="w-full bg-gradient-gold text-[oklch(0.25_0.05_40)] hover:opacity-90"
                >
                  {verifying ? "Verifying…" : "Reveal my card"}
                </Button>
                <p className="text-center text-[11px] text-white/50">
                  Serial: <span className="font-mono">{serial}</span>
                </p>
              </CardContent>
            </Card>
          </div>
        )}
      </div>
    </div>
  );
}
