// Number-ticket settlement from backend_vinparye/luckysix/utils.py:
// GAME_SETTINGS and calculer_gain_luckysix, bet_type=0 (read-only audit).
// Independent virtual display only. No draw generation or wallet access here.
export const NUMBER_PRIZES = Object.freeze([
  10000, 7500, 3000, 1500, 1000, 500, 300, 200, 150, 100,
  70, 65, 60, 55, 50, 35, 30, 25, 20, 15,
  10, 9, 8, 7, 6, 5, 4, 3, 2, 1,
]);
export const MIN_MATCHES = 6;
const MATCH_RATES = Object.freeze([1, 1, 1, 1, 1]);

export function settleVirtualTicket(ticket, draw) {
  const selected = new Set(ticket.numbers);
  const hits = ticket.numbers.filter(number => draw.numbers.includes(number));
  const lastIndex = draw.numbers.findLastIndex(number => selected.has(number));
  const bonusMultiplier = 1 + ticket.numbers.filter(number => draw.bonus.includes(number)).length;
  const basePrize = lastIndex >= 5 ? (NUMBER_PRIZES[lastIndex - 5] ?? 1) : 0;
  const rate = MATCH_RATES[hits.length - 6] ?? 1;
  const payoutMultiplier = hits.length >= 6 ? rate * basePrize * bonusMultiplier : 0;
  const gainCents = payoutMultiplier > 0 ? Math.max(ticket.stakeCents, Math.round(ticket.stakeCents * payoutMultiplier)) : 0;
  return { hits, gainCents, gain: gainCents / 100, won: gainCents > 0, baseMultiplier: basePrize, payoutMultiplier, bonusMultiplier, lastHitPosition: lastIndex + 1 };
}
