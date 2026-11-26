// Live selection requires six distinct numbers so every accepted ticket can win.
// The audited backend payout still requires at least six matching numbers.
export const RULES = Object.freeze({ minBalls: 6, maxBalls: 10, firstBall: 1, lastBall: 48, drawCount: 35, bonusCount: 2 });
export const DEFAULT_LIVE_STAKE = 10;
export const DEFAULT_AUDIO = Object.freeze({ music: 0.25, effects: 0.6, voice: 0.75, muted: false, loop: true, duck: true });

export function validateAudioSettings(input, current = DEFAULT_AUDIO) {
  if (!input || typeof input !== 'object' || Array.isArray(input)) throw new Error('Reglaj son an pa valab.');
  const next = { ...current };
  for (const key of ['music', 'effects', 'voice']) {
    if (!(key in input)) continue;
    if (typeof input[key] !== 'number' || !Number.isFinite(input[key]) || input[key] < 0 || input[key] > 1) throw new Error('Volim nan dwe ant 0 ak 100%.');
    next[key] = input[key];
  }
  for (const key of ['muted', 'loop', 'duck']) {
    if (!(key in input)) continue;
    if (typeof input[key] !== 'boolean') throw new Error('Opsyon son an pa valab.');
    next[key] = input[key];
  }
  return next;
}
export const DEFAULT_CONFIG = Object.freeze({
  defaultStake: DEFAULT_LIVE_STAKE,
  // bettingDuration is the TOTAL selection window, including its final boost.
  waitingDuration: 2, bettingDuration: 60, boostDuration: 10,
  lockedDuration: 1, resultDuration: 15, nextRoundDelay: 5,
  // Original presentation: revealSpeed=.5, delaySpeed=.2 => 2.2 seconds/ball.
  revealSpeed: 0.5, delaySpeed: 0.2,
  boostsEnabled: true, selectionsDuringBoost: true, feedVisible: true,
});
export const BOOST_STEPS = Object.freeze([
  { likes: 0, multiplier: 1 }, { likes: 10, multiplier: 2 },
  { likes: 30, multiplier: 3 }, { likes: 60, multiplier: 5 }, { likes: 120, multiplier: 10 },
]);
export const PHASES = Object.freeze(['WAITING', 'BETTING', 'BOOST', 'LOCKED', 'DRAWING', 'RESULT', 'NEXT_ROUND']);

export function validateConfig(input, current = DEFAULT_CONFIG) {
  if (!input || typeof input !== 'object' || Array.isArray(input)) throw new Error('Konfigirasyon an pa valab.');
  const next = { ...current };
  for (const key of ['waitingDuration', 'bettingDuration', 'boostDuration', 'lockedDuration', 'resultDuration', 'nextRoundDelay']) {
    if (!(key in input)) continue;
    if (!Number.isInteger(input[key]) || input[key] < 1 || input[key] > 600) throw new Error('Dire yo dwe ant 1 ak 600 segonn.');
    next[key] = input[key];
  }
  if ('defaultStake' in input) {
    const cents = Math.round(input.defaultStake * 100);
    if (typeof input.defaultStake !== 'number' || !Number.isFinite(input.defaultStake) || cents < 1 || cents > 100000 || Math.abs(cents / 100 - input.defaultStake) > 1e-8) throw new Error('Miz vityèl la dwe ant 0.01 ak 1000.');
    next.defaultStake = cents / 100;
  }
  for (const key of ['boostsEnabled', 'selectionsDuringBoost', 'feedVisible']) {
    if (!(key in input)) continue;
    if (typeof input[key] !== 'boolean') throw new Error('Opsyon an pa valab.');
    next[key] = input[key];
  }
  if (next.boostDuration > next.bettingDuration) throw new Error('Boost la pa ka pi long pase total tan chwa yo.');
  return next;
}
