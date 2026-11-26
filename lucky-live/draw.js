import { randomInt } from 'node:crypto';
import { RULES } from './config.js';

// A uniform fun draw, with no stakes, selections, hot numbers or financial inputs.
// This intentionally does not import the original Lucky Six financial engine.
export function createFunDraw(rng = randomInt, rules = RULES) {
  const pool = Array.from({ length: rules.lastBall - rules.firstBall + 1 }, (_, i) => i + rules.firstBall);
  for (let i = pool.length - 1; i > 0; i--) {
    const j = rng(i + 1);
    [pool[i], pool[j]] = [pool[j], pool[i]];
  }
  const numbers = pool.slice(0, rules.drawCount);
  const bonusPool = [...numbers];
  for (let i = 0; i < rules.bonusCount; i++) {
    const j = i + rng(bonusPool.length - i);
    [bonusPool[i], bonusPool[j]] = [bonusPool[j], bonusPool[i]];
  }
  return { numbers, bonus: bonusPool.slice(0, rules.bonusCount).sort((a, b) => a - b) };
}
