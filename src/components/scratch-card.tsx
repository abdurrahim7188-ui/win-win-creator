import { useEffect, useState } from "react";
import QRCode from "qrcode";
import type { LotteryCard } from "@/lib/cards";
import { cn } from "@/lib/utils";

// ── Prize-tier style system ─────────────────────────────────────────────────
// 5 distinct designs auto-selected from card.prize value.
// Tier 0 = loser, Tiers 1–5 = ascending prize levels.

type TierStyle = {
  label: string;          // badge label: CLASSIC / BRONZE / SILVER / GOLD / DIAMOND
  wrapper: string;        // outer card background
  border: string;         // card border color
  header: string;         // header bar bg + text
  titleText: string;      // game title color / effect
  grid: string;           // your-numbers grid bg
  badge: string;          // winning-number badge bg + text
  cell: string;           // your-number cell bg
  cellText: string;       // number color inside cell
  cellPrize: string;      // prize color inside cell
  verifyBg: string;       // verify-code box bg
  verifyText: string;     // verify-code text color
  footerText: string;     // footer small text color
};

const TIERS: TierStyle[] = [
  // 0 — CLASSIC (loser)
  {
    label: "CLASSIC",
    wrapper: "bg-gradient-to-br from-[oklch(0.88_0.02_220)] to-[oklch(0.68_0.04_225)]",
    border: "border-[oklch(0.6_0.04_220)]",
    header: "bg-[oklch(0.32_0.04_225)] text-[oklch(0.92_0.02_220)]",
    titleText: "text-[oklch(0.92_0.02_220)]",
    grid: "bg-[oklch(0.94_0.02_220)]/90",
    badge: "bg-[oklch(0.42_0.05_225)] text-[oklch(0.94_0.02_220)]",
    cell: "bg-white/55",
    cellText: "text-[oklch(0.28_0.04_225)]",
    cellPrize: "text-[oklch(0.42_0.06_225)]",
    verifyBg: "bg-white/75",
    verifyText: "text-[oklch(0.3_0.04_225)]",
    footerText: "text-[oklch(0.35_0.04_225)]",
  },
  // 1 — BRONZE ($1–$499)
  {
    label: "BRONZE",
    wrapper: "bg-gradient-to-br from-[oklch(0.78_0.13_55)] to-[oklch(0.48_0.16_42)]",
    border: "border-[oklch(0.52_0.15_48)]",
    header: "bg-[oklch(0.3_0.1_42)] text-[oklch(0.94_0.1_80)]",
    titleText: "text-[oklch(0.96_0.1_85)] drop-shadow-[0_2px_0_oklch(0.32_0.12_42)]",
    grid: "bg-[oklch(0.97_0.05_80)]/92",
    badge: "bg-[oklch(0.38_0.12_45)] text-[oklch(0.94_0.1_80)]",
    cell: "bg-white/60",
    cellText: "text-[oklch(0.28_0.1_45)]",
    cellPrize: "text-[oklch(0.4_0.15_38)]",
    verifyBg: "bg-white/80",
    verifyText: "text-[oklch(0.3_0.1_45)]",
    footerText: "text-[oklch(0.94_0.1_80)]/80",
  },
  // 2 — SILVER ($500–$4,999)
  {
    label: "SILVER",
    wrapper: "bg-gradient-to-br from-[oklch(0.86_0.03_210)] to-[oklch(0.56_0.07_212)]",
    border: "border-[oklch(0.58_0.07_210)]",
    header: "bg-[oklch(0.26_0.06_220)] text-[oklch(0.92_0.03_210)]",
    titleText: "text-[oklch(0.97_0.01_210)] drop-shadow-[0_1px_4px_oklch(0.3_0.06_220)]",
    grid: "bg-[oklch(0.96_0.02_210)]/90",
    badge: "bg-[oklch(0.38_0.08_220)] text-[oklch(0.94_0.03_210)]",
    cell: "bg-white/60",
    cellText: "text-[oklch(0.25_0.06_220)]",
    cellPrize: "text-[oklch(0.35_0.1_220)]",
    verifyBg: "bg-white/80",
    verifyText: "text-[oklch(0.28_0.06_220)]",
    footerText: "text-[oklch(0.92_0.03_210)]/80",
  },
  // 3 — GOLD ($5,000–$49,999)
  {
    label: "GOLD",
    wrapper: "bg-gradient-to-br from-[oklch(0.92_0.16_90)] to-[oklch(0.58_0.2_52)]",
    border: "border-[oklch(0.6_0.18_55)]",
    header: "bg-[oklch(0.32_0.1_40)] text-[oklch(0.95_0.14_85)]",
    titleText: "text-[oklch(0.96_0.14_90)] [text-shadow:0_2px_0_oklch(0.38_0.14_42),0_4px_10px_oklch(0.3_0.1_30/0.4)] [-webkit-text-stroke:1.5px_oklch(0.36_0.12_42)]",
    grid: "bg-[oklch(0.98_0.04_85)]/95",
    badge: "bg-[oklch(0.36_0.12_45)] text-[oklch(0.95_0.14_85)]",
    cell: "bg-white/65",
    cellText: "text-[oklch(0.28_0.1_42)]",
    cellPrize: "text-[oklch(0.36_0.16_38)]",
    verifyBg: "bg-white/85",
    verifyText: "text-[oklch(0.32_0.12_42)]",
    footerText: "text-[oklch(0.3_0.1_40)]/80",
  },
  // 4 — DIAMOND ($50,000+)
  {
    label: "DIAMOND",
    wrapper: "bg-gradient-to-br from-[oklch(0.28_0.14_290)] to-[oklch(0.14_0.08_268)]",
    border: "border-[oklch(0.55_0.22_292)]",
    header: "bg-[oklch(0.14_0.08_280)] text-[oklch(0.88_0.18_290)]",
    titleText: "text-[oklch(0.92_0.18_292)] drop-shadow-[0_0_14px_oklch(0.7_0.28_292)]",
    grid: "bg-[oklch(0.22_0.08_282)]/90",
    badge: "bg-[oklch(0.65_0.28_292)] text-[oklch(0.14_0.05_280)]",
    cell: "bg-[oklch(0.3_0.1_285)]/70",
    cellText: "text-[oklch(0.9_0.1_290)]",
    cellPrize: "text-[oklch(0.8_0.22_292)]",
    verifyBg: "bg-[oklch(0.2_0.08_285)]/90",
    verifyText: "text-[oklch(0.88_0.18_290)]",
    footerText: "text-[oklch(0.8_0.12_290)]/80",
  },
];

function getPrizeTier(prize: number): TierStyle {
  if (prize <= 0)      return TIERS[0]; // Classic  (loser)
  if (prize < 500)     return TIERS[1]; // Bronze   ($1–$499)
  if (prize < 5_000)   return TIERS[2]; // Silver   ($500–$4,999)
  if (prize < 50_000)  return TIERS[3]; // Gold     ($5k–$49,999)
  return TIERS[4];                       // Diamond  ($50k+)
}

// ── Component ───────────────────────────────────────────────────────────────

export function ScratchCard({ card, compact = false }: { card: LotteryCard; compact?: boolean }) {
  const [qrUrl, setQrUrl] = useState<string>("");
  const t = getPrizeTier(card.prize);

  useEffect(() => {
    let cancelled = false;
    QRCode.toDataURL(card.qrPayload, {
      width: compact ? 100 : 160,
      margin: 1,
      errorCorrectionLevel: "M",
      color: { dark: "#1a0f0a", light: "#ffffff" },
    }).then((url) => {
      if (!cancelled) setQrUrl(url);
    });
    return () => { cancelled = true; };
  }, [card.qrPayload, compact]);

  return (
    <div
      className={cn(
        "relative overflow-hidden rounded-xl border-2 shadow-card",
        t.wrapper,
        t.border,
        compact ? "w-full" : "w-full max-w-md",
      )}
    >
      {/* Header bar */}
      <div className={cn("flex items-center justify-between px-3 py-1.5", t.header)}>
        <div className="flex items-center gap-2">
          <span className="text-[9px] font-bold tracking-widest opacity-90">MILLION LOTTO</span>
          <span
            className="rounded px-1.5 py-0.5 text-[8px] font-black tracking-widest"
            style={{ background: "oklch(1 0 0 / 0.15)" }}
          >
            {t.label}
          </span>
        </div>
        <div className="font-mono text-[9px] opacity-80">{card.serial}</div>
      </div>

      {/* Game title */}
      <div className="px-3 pt-2 pb-1 text-center">
        <div className={cn("font-display text-2xl leading-none", t.titleText, compact && "text-xl")}>
          $1,000,000
        </div>
        <div className={cn("font-display text-xl leading-tight", t.titleText, compact && "text-lg")}>
          LUCKY MATCH
        </div>
        <p className={cn("mt-0.5 text-[9px] opacity-75", t.footerText)}>
          Match any YOUR NUMBER to a WINNING NUMBER — win that prize.
        </p>
      </div>

      {/* Winning numbers */}
      <div className="px-3 pb-2">
        <div className={cn("mb-1 text-center text-[8px] font-bold uppercase tracking-widest opacity-75", t.footerText)}>
          Winning Numbers
        </div>
        <div className="grid grid-cols-5 gap-1">
          {card.winningNumbers.map((n, i) => (
            <div
              key={i}
              className={cn("rounded py-1.5 text-center font-mono font-bold shadow-soft", t.badge,
                compact ? "text-sm" : "text-base")}
            >
              {n}
            </div>
          ))}
        </div>
      </div>

      {/* Your numbers grid */}
      <div className={cn("mx-3 mb-2 rounded-lg p-1.5", t.grid)}>
        <div className={cn("mb-1 text-center text-[8px] font-bold uppercase tracking-widest opacity-70", t.cellText)}>
          Your Numbers · Prize
        </div>
        <div className="grid grid-cols-5 gap-0.5">
          {card.grid.map((cell, i) => (
            <div
              key={i}
              className={cn("flex flex-col items-center justify-center rounded py-1 text-center", t.cell)}
            >
              <span className={cn("font-mono font-bold leading-tight", t.cellText, compact ? "text-xs" : "text-sm")}>
                {cell.num}
              </span>
              <span className={cn("font-bold leading-tight", t.cellPrize, compact ? "text-[8px]" : "text-[10px]")}>
                ${cell.prize >= 1000 ? `${cell.prize / 1000}k` : cell.prize}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* Verify code */}
      <div className={cn("mx-3 mb-3 rounded-md border border-dashed border-current/30 p-1.5", t.verifyBg)}>
        <div className={cn("mb-0.5 text-center text-[8px] font-bold uppercase tracking-widest opacity-60", t.verifyText)}>
          Verify Code
        </div>
        <div className={cn("text-center font-mono font-bold tracking-[0.3em]", t.verifyText, compact ? "text-base" : "text-lg")}>
          {card.verifyCode}
        </div>
      </div>

      {/* Footer */}
      <div className="flex items-end justify-between gap-2 px-3 pb-3">
        <div className={cn("text-[8px] leading-tight", t.footerText)}>
          <div className="font-bold">Card #{card.batchNo}</div>
          <div className="opacity-80">Scan QR to verify &amp; claim.</div>
          <div className="opacity-60">Void if altered. See terms.</div>
        </div>
        <div className="shrink-0 rounded bg-white p-0.5">
          {qrUrl
            ? <img src={qrUrl} alt={`QR ${card.serial}`} className={compact ? "h-12 w-12" : "h-20 w-20"} />
            : <div className={compact ? "h-12 w-12" : "h-20 w-20"} />
          }
        </div>
      </div>
    </div>
  );
}
