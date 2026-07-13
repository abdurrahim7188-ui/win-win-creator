// Card generation + Supabase-backed persistence (batches, cards, claims, claim_history).
import { supabase } from "@/integrations/supabase/client";
import type { Json } from "@/integrations/supabase/types";

export type PrizeTier = { count: number; amount: number };
export type CardTemplate = "gold" | "rose" | "neon" | "retro";

export type LotteryCard = {
  id: string; // = serial (unique)
  serial: string;
  batchId: string;
  batchNo: number;
  template: CardTemplate;
  winningNumbers: number[];
  grid: { num: number; prize: number }[];
  isWinner: boolean;
  prize: number;
  prizeTiers: PrizeTier[];
  qrPayload: string;
  verifyCode: string;
  createdAt: number;
};

export type Batch = {
  id: string;
  name: string;
  createdAt: number;
  size: number;
  winnersCount: number;
  template: CardTemplate;
  prizeTiers: PrizeTier[];
};

export type ClaimStatus = "unclaimed" | "pending" | "approved" | "rejected" | "paid";
export type Claim = {
  serial: string;
  status: Exclude<ClaimStatus, "unclaimed">;
  claimantName?: string;
  contact?: string;
  payoutMethod?: string;
  payoutDetails?: string;
  note?: string;
  isWinner?: boolean;
  prize?: number;
  createdAt: number;
  updatedAt: number;
};

export type ClaimHistoryEntry = {
  id: string;
  serial: string;
  status: ClaimStatus;
  actor: string;
  note?: string;
  createdAt: number;
};

// ---------------- helpers ----------------
function rand(max: number) {
  return Math.floor(Math.random() * max);
}
function shuffle<T>(arr: T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = rand(i + 1);
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}
function pickUnique(count: number, from: number[]): number[] {
  return shuffle(from).slice(0, count);
}
const DECOY_PRIZES = [50, 75, 100, 150, 200, 500, 1000, 2500, 5000];

function makeSerial(seq: number) {
  return `SN-2026-${String(seq).padStart(6, "0")}`;
}
const VC_ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
function makeVerifyCode() {
  let s = "";
  for (let i = 0; i < 8; i++) s += VC_ALPHABET[rand(VC_ALPHABET.length)];
  return s;
}

// Efficiently find the next serial sequence by reading only the last inserted card.
// Uses idx_cards_created_at — O(1) regardless of table size.
async function getNextSeq(): Promise<number> {
  const { data, error } = await supabase
    .from("cards")
    .select("serial")
    .order("created_at", { ascending: false })
    .limit(1)
    .maybeSingle();
  if (error) throw error;
  if (!data) return 1;
  // Parse "SN-2026-000123" → 123
  const match = (data as { serial: string }).serial.match(/(\d+)$/);
  return match ? parseInt(match[1], 10) + 1 : 1;
}

// ---------------- generation ----------------
export type GenerateInput = {
  size: number;
  prizeTiers: PrizeTier[];
  template: CardTemplate;
  batchName?: string;
};

export async function generateBatch(
  input: GenerateInput,
): Promise<{ batch: Batch; cards: LotteryCard[] }> {
  const { size, prizeTiers, template } = input;
  const winnersCount = prizeTiers.reduce((s, t) => s + t.count, 0);
  if (winnersCount > size) {
    throw new Error("Winning cards total cards er cheye beshi hote parbe na");
  }

  const batchId = crypto.randomUUID();

  // O(1) lookup via idx_cards_created_at — no full table scan
  const startSeq = await getNextSeq();

  const prizePool: number[] = [];
  prizeTiers.forEach((t) => {
    for (let i = 0; i < t.count; i++) prizePool.push(t.amount);
  });
  const winnerFlags = shuffle([
    ...prizePool.map((p) => ({ win: true, prize: p })),
    ...Array(size - winnersCount).fill({ win: false, prize: 0 }),
  ]);

  const origin = typeof window !== "undefined" ? window.location.origin : "https://example.com";

  const cards: LotteryCard[] = winnerFlags.map((flag, i) => {
    const all = Array.from({ length: 100 }, (_, k) => k + 1);
    const winningNumbers = pickUnique(5, all);
    const others = all.filter((n) => !winningNumbers.includes(n));
    let grid: { num: number; prize: number }[];
    if (flag.win) {
      const matchNum = winningNumbers[rand(5)];
      const decoyNums = pickUnique(24, others);
      grid = shuffle([
        { num: matchNum, prize: flag.prize },
        ...decoyNums.map((n) => ({
          num: n,
          prize: DECOY_PRIZES[rand(DECOY_PRIZES.length)],
        })),
      ]);
    } else {
      const decoyNums = pickUnique(25, others);
      grid = decoyNums.map((n) => ({
        num: n,
        prize: DECOY_PRIZES[rand(DECOY_PRIZES.length)],
      }));
    }
    const serial = makeSerial(startSeq + i);
    const verifyCode = makeVerifyCode();
    return {
      id: serial,
      serial,
      batchId,
      batchNo: i + 1,
      template,
      winningNumbers,
      grid,
      isWinner: flag.win,
      prize: flag.prize,
      prizeTiers,
      qrPayload: `${origin}/claim/${serial}`,
      verifyCode,
      createdAt: Date.now(),
    };
  });

  const batch: Batch = {
    id: batchId,
    name: input.batchName ?? `Batch ${new Date().toLocaleString()}`,
    createdAt: Date.now(),
    size,
    winnersCount,
    template,
    prizeTiers,
  };

  // Insert batch first
  const { error: bErr } = await supabase.from("batches").insert({
    id: batch.id,
    name: batch.name,
    size: batch.size,
    winners_count: batch.winnersCount,
    template: batch.template,
    prize_tiers: batch.prizeTiers,
  });
  if (bErr) throw bErr;

  // Insert cards in parallel chunks of 500
  const rows = cards.map((c) => ({
    serial: c.serial,
    batch_id: c.batchId,
    batch_no: c.batchNo,
    template: c.template,
    is_winner: c.isWinner,
    prize: c.prize,
    winning_numbers: c.winningNumbers as unknown as Json,
    grid: c.grid as unknown as Json,
    prize_tiers: c.prizeTiers as unknown as Json,
    qr_payload: c.qrPayload,
    verify_code: c.verifyCode,
  }));

  // Parallel batches of 500 (much faster than sequential for large sets)
  const CHUNK = 500;
  const chunks: typeof rows[] = [];
  for (let i = 0; i < rows.length; i += CHUNK) chunks.push(rows.slice(i, i + CHUNK));
  await Promise.all(
    chunks.map(async (chunk) => {
      const { error } = await supabase.from("cards").insert(chunk);
      if (error) throw error;
    }),
  );

  return { batch, cards };
}

// ---------------- row mappers ----------------
type BatchRow = {
  id: string;
  name: string;
  size: number;
  winners_count: number;
  template: string;
  prize_tiers: PrizeTier[];
  created_at: string;
};
type CardRow = {
  serial: string;
  batch_id: string;
  batch_no: number;
  template: string;
  is_winner: boolean;
  prize: number | string;
  winning_numbers: Json;
  grid: Json;
  prize_tiers: Json;
  qr_payload: string;
  verify_code: string;
  created_at: string;
};

function mapCard(r: CardRow): LotteryCard {
  return {
    id: r.serial,
    serial: r.serial,
    batchId: r.batch_id,
    batchNo: r.batch_no,
    template: r.template as CardTemplate,
    isWinner: r.is_winner,
    prize: Number(r.prize) || 0,
    winningNumbers: r.winning_numbers as unknown as number[],
    grid: r.grid as unknown as { num: number; prize: number }[],
    prizeTiers: (r.prize_tiers as unknown as PrizeTier[]) ?? [],
    qrPayload: r.qr_payload,
    verifyCode: r.verify_code,
    createdAt: new Date(r.created_at).getTime(),
  };
}
function mapBatch(r: BatchRow): Batch {
  return {
    id: r.id,
    name: r.name,
    size: r.size,
    winnersCount: r.winners_count,
    template: r.template as CardTemplate,
    prizeTiers: r.prize_tiers ?? [],
    createdAt: new Date(r.created_at).getTime(),
  };
}

// ---------------- queries ----------------

/**
 * Dashboard stats — single server-side RPC (get_dashboard_stats).
 * Falls back to 4 separate count queries if RPC isn't deployed yet.
 */
export async function getDashboardStats(): Promise<{
  batches: number;
  totalCards: number;
  winners: number;
  totalPrize: number;
}> {
  // Try the fast server-side RPC first (requires migration to be applied)
  try {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const { data, error } = await (supabase as any).rpc("get_dashboard_stats");
    if (!error && data) {
      const s = data as { batches: number; total_cards: number; winners: number; total_prize: number };
      return {
        batches: s.batches,
        totalCards: s.total_cards,
        winners: s.winners,
        totalPrize: Number(s.total_prize) || 0,
      };
    }
  } catch {
    // RPC not deployed yet — fall through to fallback
  }

  // Fallback: compute prize total from batches (no full prize-row scan)
  const [batchesRes, cardsRes, winnersRes, batchDataRes] = await Promise.all([
    supabase.from("batches").select("*", { count: "exact", head: true }),
    supabase.from("cards").select("*", { count: "exact", head: true }),
    supabase.from("cards").select("*", { count: "exact", head: true }).eq("is_winner", true),
    supabase.from("batches").select("prize_tiers"),
  ]);
  if (batchesRes.error) throw batchesRes.error;
  if (cardsRes.error) throw cardsRes.error;
  if (winnersRes.error) throw winnersRes.error;

  const totalPrize = ((batchDataRes.data ?? []) as BatchRow[]).reduce((sum, b) => {
    return sum + (b.prize_tiers ?? []).reduce((s, t) => s + t.count * t.amount, 0);
  }, 0);

  return {
    batches: batchesRes.count ?? 0,
    totalCards: cardsRes.count ?? 0,
    winners: winnersRes.count ?? 0,
    totalPrize,
  };
}

export async function loadRecentBatches(limit = 6): Promise<Batch[]> {
  const { data, error } = await supabase
    .from("batches")
    .select("*")
    .order("created_at", { ascending: false })
    .limit(limit);
  if (error) throw error;
  return (data as BatchRow[]).map(mapBatch);
}

export async function loadBatches(): Promise<Batch[]> {
  const { data, error } = await supabase
    .from("batches")
    .select("*")
    .order("created_at", { ascending: false });
  if (error) throw error;
  return (data as BatchRow[]).map(mapBatch);
}

// ── Paginated card inventory with server-side filtering ──────────────────────
export type CardFilter = "all" | "winner" | "loser";

export async function loadCardsPage(opts: {
  batchId?: string;
  filter?: CardFilter;
  q?: string;
  page?: number;
  pageSize?: number;
}): Promise<{ cards: LotteryCard[]; total: number }> {
  const { batchId, filter = "all", q = "", page = 0, pageSize = 100 } = opts;

  // Select only columns needed for the table (skip grid/winning_numbers to save bandwidth)
  let query = supabase
    .from("cards")
    .select(
      "serial,batch_id,batch_no,template,is_winner,prize,winning_numbers,grid,prize_tiers,qr_payload,verify_code,created_at",
      { count: "exact" },
    )
    .order("created_at", { ascending: false })
    .range(page * pageSize, (page + 1) * pageSize - 1);

  if (batchId && batchId !== "all") query = query.eq("batch_id", batchId);
  if (filter === "winner") query = query.eq("is_winner", true);
  if (filter === "loser") query = query.eq("is_winner", false);
  if (q.trim()) query = query.ilike("serial", `%${q.trim()}%`);

  const { data, error, count } = await query;
  if (error) throw error;
  return { cards: (data as CardRow[]).map(mapCard), total: count ?? 0 };
}

// ── Paginated batch card listing (used by print + inventory detail) ──────────
export async function getBatchCardsPage(
  batchId: string,
  page = 0,
  pageSize = 200,
): Promise<{ cards: LotteryCard[]; total: number }> {
  const { data, error, count } = await supabase
    .from("cards")
    .select("*", { count: "exact" })
    .eq("batch_id", batchId)
    .order("batch_no", { ascending: true })
    .range(page * pageSize, (page + 1) * pageSize - 1);
  if (error) throw error;
  return { cards: (data as CardRow[]).map(mapCard), total: count ?? 0 };
}

/**
 * Load ALL cards for a batch (loops getBatchCardsPage until complete).
 * Shows progress via optional onProgress callback.
 */
export async function getAllBatchCards(
  batchId: string,
  onProgress?: (loaded: number, total: number) => void,
): Promise<LotteryCard[]> {
  const PAGE = 500;
  const all: LotteryCard[] = [];
  let page = 0;
  let total = Infinity;

  while (all.length < total) {
    const result = await getBatchCardsPage(batchId, page, PAGE);
    total = result.total;
    all.push(...result.cards);
    onProgress?.(all.length, total);
    if (result.cards.length < PAGE) break;
    page++;
  }
  return all;
}

/** @deprecated Use getBatchCardsPage for large batches */
export async function getBatchCards(batchId: string): Promise<LotteryCard[]> {
  const { data, error } = await supabase
    .from("cards")
    .select("*")
    .eq("batch_id", batchId)
    .order("batch_no", { ascending: true })
    .limit(500);
  if (error) throw error;
  return (data as CardRow[]).map(mapCard);
}

export async function deleteBatch(batchId: string): Promise<void> {
  const { error } = await supabase.from("batches").delete().eq("id", batchId);
  if (error) throw error;
}

export async function getCardBySerial(serial: string): Promise<LotteryCard | undefined> {
  const { data, error } = await supabase
    .from("cards")
    .select("*")
    .eq("serial", serial)
    .maybeSingle();
  if (error) throw error;
  return data ? mapCard(data as CardRow) : undefined;
}

// ---------------- claims ----------------
type ClaimRow = {
  serial: string;
  status: Claim["status"];
  claimant_name: string | null;
  contact: string | null;
  payout_method: string | null;
  payout_details: string | null;
  note: string | null;
  is_winner?: boolean;
  prize?: number | string;
  created_at: string;
  updated_at: string;
};

function mapClaim(r: ClaimRow): Claim {
  return {
    serial: r.serial,
    status: r.status,
    claimantName: r.claimant_name ?? undefined,
    contact: r.contact ?? undefined,
    payoutMethod: r.payout_method ?? undefined,
    payoutDetails: r.payout_details ?? undefined,
    note: r.note ?? undefined,
    isWinner: r.is_winner ?? undefined,
    prize: r.prize !== undefined ? Number(r.prize) || 0 : undefined,
    createdAt: new Date(r.created_at).getTime(),
    updatedAt: new Date(r.updated_at).getTime(),
  };
}

export async function getClaim(serial: string): Promise<Claim | undefined> {
  const { data, error } = await supabase
    .from("claims")
    .select("*")
    .eq("serial", serial)
    .maybeSingle();
  if (error) throw error;
  return data ? mapClaim(data as ClaimRow) : undefined;
}

export async function submitClaim(input: {
  serial: string;
  claimantName: string;
  contact: string;
  payoutMethod: string;
  payoutDetails: string;
  note?: string;
  isWinner: boolean;
  prize: number;
}): Promise<Claim> {
  // Insert claim — store is_winner & prize so data survives after card deletion
  const { data, error } = await supabase
    .from("claims")
    .insert({
      serial: input.serial,
      status: "pending",
      claimant_name: input.claimantName,
      contact: input.contact,
      payout_method: input.payoutMethod,
      payout_details: input.payoutDetails,
      note: input.note?.trim() || null,
      // Columns added by migration 20260713_performance.sql (not in generated types yet):
      ...(({ is_winner: input.isWinner, prize: input.prize }) as Record<string, unknown>),
    })
    .select("*")
    .single();
  if (error) throw error;

  // Delete winner card now that claim is persisted.
  // Non-fatal: card stays until admin removes it if FK still active.
  try {
    await supabase.from("cards").delete().eq("serial", input.serial);
  } catch {
    // silently skip
  }

  return mapClaim(data as ClaimRow);
}

// ── Paginated claims with server-side filtering ──────────────────────────────
export async function loadClaimsPage(opts: {
  status?: ClaimStatus | "all";
  q?: string;
  page?: number;
  pageSize?: number;
}): Promise<{ claims: Claim[]; total: number }> {
  const { status = "all", q = "", page = 0, pageSize = 50 } = opts;

  let query = supabase
    .from("claims")
    .select("*", { count: "exact" })
    .order("updated_at", { ascending: false })
    .range(page * pageSize, (page + 1) * pageSize - 1);

  if (status !== "all") query = query.eq("status", status);
  if (q.trim()) query = query.ilike("serial", `%${q.trim()}%`);

  const { data, error, count } = await query;
  if (error) throw error;
  return { claims: (data as ClaimRow[]).map(mapClaim), total: count ?? 0 };
}

/** @deprecated Use loadClaimsPage — this fetches ALL rows with no limit */
export async function loadAllClaims(): Promise<Claim[]> {
  const { data, error } = await supabase
    .from("claims")
    .select("*")
    .order("updated_at", { ascending: false })
    .limit(200); // Safety cap — use loadClaimsPage for real pagination
  if (error) throw error;
  return (data as ClaimRow[]).map(mapClaim);
}

export async function verifyAndGetCard(
  serial: string,
  code: string,
): Promise<{ ok: true; card: LotteryCard } | { ok: false; reason: "not_found" | "mismatch"; message: string }> {
  const card = await getCardBySerial(serial);
  if (!card) return { ok: false, reason: "not_found", message: "Invalid serial — card not found" };
  if (card.verifyCode.toUpperCase() !== code.trim().toUpperCase()) {
    return { ok: false, reason: "mismatch", message: "Verify code মিলছে না — আবার চেক করুন" };
  }
  // Loser cards deleted immediately on verify (single-use, no FK constraint).
  // Winner cards kept until submitClaim deletes them.
  if (!card.isWinner) {
    await supabase.from("cards").delete().eq("serial", serial);
  }
  return { ok: true, card };
}

export async function verifyClaimCode(
  serial: string,
  code: string,
): Promise<{ ok: boolean; message: string }> {
  const card = await getCardBySerial(serial);
  if (!card) return { ok: false, message: "Invalid serial" };
  if (card.verifyCode.toUpperCase() !== code.trim().toUpperCase()) {
    return { ok: false, message: "Verify code mismatch — fake" };
  }
  return { ok: true, message: "Real card — verified" };
}

export async function updateClaimStatus(
  serial: string,
  status: Exclude<ClaimStatus, "unclaimed">,
  note?: string,
): Promise<Claim> {
  const patch: { status: typeof status; note?: string } = { status };
  if (typeof note === "string") patch.note = note;
  const { data, error } = await supabase
    .from("claims")
    .update(patch)
    .eq("serial", serial)
    .select("*")
    .single();
  if (error) throw error;
  return mapClaim(data as ClaimRow);
}

export async function bulkUpdateClaimStatus(
  serials: string[],
  status: Exclude<ClaimStatus, "unclaimed">,
): Promise<number> {
  if (serials.length === 0) return 0;
  const { error, count } = await supabase
    .from("claims")
    .update({ status }, { count: "exact" })
    .in("serial", serials);
  if (error) throw error;
  return count ?? serials.length;
}

export async function getFirstCardSerial(): Promise<string | undefined> {
  const { data, error } = await supabase
    .from("cards")
    .select("serial")
    .order("created_at", { ascending: false })
    .limit(1)
    .maybeSingle();
  if (error) throw error;
  return data?.serial;
}

// ---------------- claim history ----------------
type HistoryRow = {
  id: string;
  serial: string;
  status: ClaimStatus;
  actor: string;
  note: string | null;
  created_at: string;
};

export async function getClaimHistory(serial: string): Promise<ClaimHistoryEntry[]> {
  const { data, error } = await supabase
    .from("claim_history")
    .select("*")
    .eq("serial", serial)
    .order("created_at", { ascending: true });
  if (error) throw error;
  return (data as HistoryRow[]).map((r) => ({
    id: r.id,
    serial: r.serial,
    status: r.status,
    actor: r.actor,
    note: r.note ?? undefined,
    createdAt: new Date(r.created_at).getTime(),
  }));
}
