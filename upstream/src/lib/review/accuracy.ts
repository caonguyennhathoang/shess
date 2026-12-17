/**
 * Local game accuracy estimate on a 0–100 scale.
 *
 * Per move: Lichess's accuracy-from-win% formula, 103.17·e^(−a·Δwin%) − 3.17, with a
 * steeper decay (a = 0.07). Per player: the plain average over their moves (forced
 * moves left out), mapped linearly onto Chess.com's scale.
 *
 * The inherited decay and mapping were fitted on 46 Chess.com-reviewed games from the
 * owner's test account (Ay7u), reviewed here at depth 14. Against Chess.com's own
 * numbers the upstream author reported a mean error of about 3.5 points on held-out games, against
 * 7.5 for Lichess's volatility-weighted aggregation (correlation 0.89 vs 0.66).
 * This app additionally accounts for forced-mate technique and anchors the
 * endpoint at 100. Those are local rules, not Chess.com's private formula.
 */
import type { Color } from "../chess/types";
import type { ClassifiedMove } from "./classify";

export const ACCURACY_DECAY = 0.07;
// Preserve the fitted slope, but anchor perfect play at exactly 100.
// The old offset put perfect play at 101.1 and clipped imperfect games to 100.
export const ACCURACY_SCALE = { slope: 1.444, offset: -44.4 };

/** Technique lost while preserving a forced mate. Outcome probability is
 * saturated here, so it cannot measure delays. Keep this separate from
 * expected-points loss and only apply it to the side delivering mate. */
export function mateTechniqueLoss(m: ClassifiedMove): number {
  if (m.move.uci === m.bestUci || m.cls === "forced" || m.move.isMate) return 0;
  const a = m.evalBefore, b = m.evalAfter, color = m.move.color;
  if (!a || !b || a.kind !== "mate" || a.winner !== color) return 0;
  if (b.kind === "cp") {
    const cp = color === "w" ? b.cp : -b.cp;
    return cp >= 800 ? 0.01 : cp >= 400 ? 0.03 : cp >= 200 ? 0.075 : cp >= 0 ? 0.15 : 0.2;
  }
  if (b.winner !== color) return 0;
  const delay = b.moves - (a.moves - 1);
  return delay <= 0 ? 0 : delay < 2 ? 0.01 : delay < 7 ? 0.03 : 0.075;
}

/** Accuracy of one move (0–100) from the mover's win% before and after it. */
export function moveAccuracyFor(winBefore: number, winAfter: number, decay = ACCURACY_DECAY): number {
  const a = 103.1668 * Math.exp(-decay * Math.max(0, winBefore - winAfter)) - 3.1669;
  return Math.max(0, Math.min(100, a));
}

export function gameAccuracy(moves: ClassifiedMove[]): Record<Color, number | null> {
  const out: Record<Color, number | null> = { w: null, b: null };
  for (const c of ["w", "b"] as Color[]) {
    const own = moves.filter((m) => m.move.color === c && m.cls !== "forced");
    if (!own.length) continue;
    const mean = own.reduce((s, m) => {
      const cost = Math.max(m.before - m.after, mateTechniqueLoss(m));
      return s + moveAccuracyFor(100, 100 - cost * 100);
    }, 0) / own.length;
    const scaled = ACCURACY_SCALE.slope * mean + ACCURACY_SCALE.offset;
    out[c] = Math.round(Math.max(0, Math.min(100, scaled)) * 10) / 10;
  }
  return out;
}
