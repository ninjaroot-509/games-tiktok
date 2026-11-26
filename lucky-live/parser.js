import { RULES } from './config.js';

export function parseSelection(comment, rules = RULES) {
  if (typeof comment !== 'string' || comment.length > 300) return { ok: false, code: 'INVALID_COMMENT', message: 'Kòmantè a pa valab.' };
  const text = comment.normalize('NFKC').trim().toLowerCase().replace(/^(?:boul(?:es)?|mwen pran|mwen chwazi|pran|chwazi)\s+/, '');
  if (!/\d/.test(text)) return { ok: false, ignored: true, code: 'NOT_A_SELECTION' };
  if (!/^\d+(?:\s*[,\-]\s*\d+|\s+\d+)*$/.test(text)) return { ok: false, code: 'INVALID_NUMBER', message: 'Ekri sèlman nimewo antye, separe ak espas, vigil oswa tirè.' };
  const numbers = [...new Set(text.split(/[\s,\-]+/).map(Number))];
  if (numbers.some(n => !Number.isSafeInteger(n) || n < rules.firstBall || n > rules.lastBall)) return { ok: false, code: 'OUT_OF_RANGE', message: `Boules yo dwe ant ${rules.firstBall} ak ${rules.lastBall}.` };
  if (numbers.length < rules.minBalls || numbers.length > rules.maxBalls) return { ok: false, code: 'BALL_COUNT', message: `Chwazi ant ${rules.minBalls} ak ${rules.maxBalls} boules diferan.` };
  return { ok: true, numbers: numbers.sort((a, b) => a - b) };
}
