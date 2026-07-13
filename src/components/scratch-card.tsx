import { useEffect, useState } from "react";
import QRCode from "qrcode";
import type { LotteryCard } from "@/lib/cards";
import { cn } from "@/lib/utils";

// ── Prize-tier style system (used by non-gold templates) ─────────────────────
type TierStyle = {
  label: string;
  wrapper: string;
  border: string;
  header: string;
  titleText: string;
  grid: string;
  badge: string;
  cell: string;
  cellText: string;
  cellPrize: string;
  verifyBg: string;
  verifyText: string;
  footerText: string;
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
  if (prize <= 0)     return TIERS[0];
  if (prize < 500)    return TIERS[1];
  if (prize < 5_000)  return TIERS[2];
  if (prize < 50_000) return TIERS[3];
  return TIERS[4];
}

// ── Gold Rush card (template = "gold") ───────────────────────────────────────
function GoldRushCard({ card, compact, qrUrl }: { card: LotteryCard; compact: boolean; qrUrl: string }) {
  const maxPrize = card.prizeTiers?.length
    ? Math.max(...card.prizeTiers.map((t) => t.amount))
    : card.prize || 1_000_000;

  const fmt = (n: number) =>
    n >= 1_000_000
      ? `$${(n / 1_000_000).toFixed(n % 1_000_000 === 0 ? 0 : 1)}M`
      : n >= 1_000
      ? `$${(n / 1_000).toFixed(n % 1_000 === 0 ? 0 : 1)}K`
      : `$${n}`;

  return (
    <div
      className={cn(
        "relative overflow-hidden rounded-2xl font-sans",
        compact ? "w-full" : "w-full max-w-sm",
      )}
      style={{
        background: "linear-gradient(175deg, #FFDF36 0%, #F6B800 18%, #FFD830 35%, #F0A800 55%, #FFD830 72%, #F6B800 88%, #FFDF36 100%)",
        border: "4px solid #B8860B",
        boxShadow: "0 0 0 1px #FFD700, inset 0 0 0 2px rgba(255,220,0,0.4), 0 8px 32px rgba(0,0,0,0.35)",
      }}
    >
      {/* Decorative top corner pattern */}
      <div className="absolute inset-0 pointer-events-none" style={{
        backgroundImage: `radial-gradient(circle at 8% 8%, rgba(255,255,255,0.18) 0%, transparent 30%),
                          radial-gradient(circle at 92% 8%, rgba(255,255,255,0.18) 0%, transparent 30%)`,
      }} />

      {/* Top bar: serial + brand */}
      <div
        className="flex items-center justify-between px-3 py-1.5"
        style={{ background: "rgba(100,60,0,0.18)", borderBottom: "1px solid rgba(180,120,0,0.3)" }}
      >
        <span className="font-black tracking-widest text-[#5C3500]" style={{ fontSize: compact ? 7 : 8 }}>
          MILLION LOTTO
        </span>
        <span className="font-mono text-[#5C3500] opacity-75" style={{ fontSize: compact ? 7 : 8 }}>
          {card.serial}
        </span>
      </div>

      {/* Ornate frame top */}
      <div className="px-2 pt-1">
        <div className="rounded-t border-t-2 border-l-2 border-r-2 border-[#B8860B]/60 px-1 pt-0.5">
          {/* Dollar amount */}
          <div
            className="text-center font-black leading-none tracking-tight"
            style={{
              fontSize: compact ? 28 : 36,
              color: "#1A0A00",
              WebkitTextStroke: compact ? "1px #8B5E00" : "1.5px #8B5E00",
              textShadow: "0 2px 0 #8B5E00, 0 4px 8px rgba(0,0,0,0.3), 0 1px 0 #FFE060",
              fontFamily: "'Impact', 'Haettenschweiler', 'Arial Narrow', sans-serif",
              letterSpacing: "-0.02em",
            }}
          >
            $1,000,000
          </div>
          {/* GOLD RUSH */}
          <div
            className="text-center font-black leading-none"
            style={{
              fontSize: compact ? 30 : 40,
              color: "#1A0A00",
              WebkitTextStroke: compact ? "1.5px #8B5E00" : "2px #8B5E00",
              textShadow: "0 3px 0 #8B5E00, 0 5px 10px rgba(0,0,0,0.4), 0 -1px 0 rgba(255,235,100,0.5)",
              fontFamily: "'Impact', 'Haettenschweiler', 'Arial Narrow', sans-serif",
              letterSpacing: "0.04em",
            }}
          >
            GOLD RUSH
          </div>
          {/* Subtitle */}
          <div
            className="text-center font-black uppercase tracking-wider"
            style={{
              fontSize: compact ? 8 : 10,
              color: "#3D1F00",
              letterSpacing: "0.15em",
              marginTop: 2,
              textShadow: "0 1px 0 rgba(255,210,0,0.6)",
            }}
          >
            WIN UP TO {fmt(maxPrize)}
          </div>
        </div>

        {/* Ornate frame bottom line */}
        <div className="border-b-2 border-l-2 border-r-2 border-[#B8860B]/60 px-1 pb-0.5 mb-1.5 rounded-b" />
      </div>

      {/* Instruction text */}
      <div
        className="text-center px-3 leading-snug"
        style={{ fontSize: compact ? 6.5 : 7.5, color: "#3D1F00" }}
      >
        Match any YOUR NUMBER to a WINNING NUMBER — win that prize!
      </div>

      {/* Winning Numbers */}
      <div className="px-2 mt-1.5">
        <div
          className="text-center font-bold uppercase tracking-widest mb-1"
          style={{
            fontSize: compact ? 7 : 8,
            color: "#3D1F00",
            fontFamily: "'Georgia', serif",
            fontStyle: "italic",
          }}
        >
          Winning Numbers
        </div>
        <div className="grid grid-cols-5 gap-1">
          {card.winningNumbers.map((n, i) => (
            <div
              key={i}
              className="flex flex-col items-center justify-center rounded py-1"
              style={{
                background: "linear-gradient(175deg, #C8860A 0%, #8B5A00 50%, #C8860A 100%)",
                border: "1px solid #FFD700",
                boxShadow: "inset 0 1px 0 rgba(255,220,80,0.4), 0 2px 4px rgba(0,0,0,0.3)",
              }}
            >
              <span
                className="font-black text-center"
                style={{
                  fontSize: compact ? 11 : 14,
                  color: "#FFE880",
                  textShadow: "0 1px 0 rgba(0,0,0,0.5)",
                  lineHeight: 1,
                }}
              >
                {n}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* Your Numbers */}
      <div className="px-2 mt-2">
        <div
          className="text-center font-bold uppercase tracking-widest mb-1"
          style={{
            fontSize: compact ? 7 : 8,
            color: "#3D1F00",
            fontFamily: "'Georgia', serif",
            fontStyle: "italic",
          }}
        >
          Your Numbers
        </div>
        <div
          className="rounded-lg p-1"
          style={{
            background: "rgba(180,110,0,0.15)",
            border: "1px solid rgba(180,120,0,0.3)",
          }}
        >
          <div className="grid grid-cols-5 gap-0.5">
            {card.grid.map((cell, i) => (
              <div
                key={i}
                className="flex flex-col items-center justify-center rounded py-0.5"
                style={{
                  background: "linear-gradient(175deg, rgba(255,230,80,0.55) 0%, rgba(240,180,20,0.45) 100%)",
                  border: "1px solid rgba(180,120,0,0.35)",
                }}
              >
                {/* Dollar sign icon */}
                <span
                  className="font-black leading-none"
                  style={{ fontSize: compact ? 9 : 11, color: "#7A4500", opacity: 0.7 }}
                >
                  $
                </span>
                <span
                  className="font-black leading-none"
                  style={{ fontSize: compact ? 9 : 11, color: "#1A0A00" }}
                >
                  {cell.num}
                </span>
                <span
                  className="font-bold uppercase leading-none"
                  style={{ fontSize: compact ? 5.5 : 6.5, color: "#5C3500", letterSpacing: "0.05em" }}
                >
                  {cell.prize >= 1000 ? `$${cell.prize / 1000}K` : `$${cell.prize}`}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Verify Code */}
      <div className="px-2 mt-2">
        <div
          className="rounded-md px-2 py-1.5"
          style={{
            background: "rgba(255,255,255,0.55)",
            border: "1px dashed rgba(120,70,0,0.4)",
          }}
        >
          <div
            className="text-center font-bold uppercase tracking-widest mb-0.5"
            style={{ fontSize: compact ? 6.5 : 7.5, color: "#5C3500", opacity: 0.7 }}
          >
            Verify Code
          </div>
          <div
            className="text-center font-mono font-black tracking-[0.3em]"
            style={{ fontSize: compact ? 13 : 16, color: "#1A0A00" }}
          >
            {card.verifyCode}
          </div>
        </div>
      </div>

      {/* Footer: info + QR */}
      <div className="flex items-end justify-between gap-2 px-2 pb-2 pt-1.5">
        <div style={{ fontSize: compact ? 6.5 : 7.5, color: "#3D1F00", lineHeight: 1.4 }}>
          <div className="font-black">Card #{card.batchNo}</div>
          <div style={{ opacity: 0.8 }}>Scan QR to verify &amp; claim.</div>
          <div style={{ opacity: 0.55 }}>Void if altered. See terms.</div>
          {/* Green check-prize button style */}
          <div
            className="mt-1 inline-block rounded font-black uppercase text-white px-1.5 py-0.5"
            style={{
              fontSize: compact ? 6 : 7,
              background: "linear-gradient(to bottom, #3CB84A, #1A8A2A)",
              border: "1px solid #0F6B1F",
              letterSpacing: "0.05em",
            }}
          >
            ✓ CHECK PRIZE
          </div>
        </div>
        <div className="shrink-0 rounded bg-white p-0.5" style={{ border: "1px solid #B8860B" }}>
          {qrUrl
            ? <img src={qrUrl} alt={`QR ${card.serial}`} className={compact ? "h-12 w-12" : "h-16 w-16"} />
            : <div className={compact ? "h-12 w-12" : "h-16 w-16"} />}
        </div>
      </div>

      {/* Bottom serial bar */}
      <div
        className="text-center font-mono pb-1"
        style={{
          fontSize: compact ? 6 : 7,
          color: "#3D1F00",
          opacity: 0.6,
          borderTop: "1px solid rgba(180,120,0,0.25)",
          paddingTop: 2,
        }}
      >
        ■ {card.serial.replace("SN-", "")}
      </div>
    </div>
  );
}

// ── Standard card (non-gold templates) ───────────────────────────────────────
function StandardCard({ card, compact, qrUrl }: { card: LotteryCard; compact: boolean; qrUrl: string }) {
  const t = getPrizeTier(card.prize);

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
            : <div className={compact ? "h-12 w-12" : "h-20 w-20"} />}
        </div>
      </div>
    </div>
  );
}

// ── Main export ───────────────────────────────────────────────────────────────
export function ScratchCard({ card, compact = false }: { card: LotteryCard; compact?: boolean }) {
  const [qrUrl, setQrUrl] = useState<string>("");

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

  if (card.template === "gold") {
    return <GoldRushCard card={card} compact={compact} qrUrl={qrUrl} />;
  }

  return <StandardCard card={card} compact={compact} qrUrl={qrUrl} />;
}
