import test from 'node:test';
import assert from 'node:assert/strict';
import { settleVirtualTicket, NUMBER_PRIZES } from '../lucky-live/payout.js';
import { LuckyLiveRoundController } from '../lucky-live/controller.js';

const numbers = Array.from({ length: 35 }, (_, i) => i + 1);
const settle = (selected, bonus = [33, 34], stakeCents = 1000) => settleVirtualTicket({ numbers: selected, stakeCents }, { numbers, bonus });

test('moins de six correspondances donne toujours 0, même avec bonus', () => {
  for (const selected of [[1], [1, 2, 3, 4, 5], [1, 2, 3, 4, 5, 48]]) {
    const ticket = settle(selected, [1, 2]);
    assert.equal(ticket.gain, 0); assert.equal(ticket.won, false);
  }
});
test('table backend complète: la dernière boule sélectionnée trouvée détermine le taux', () => {
  for (let position = 6; position <= 35; position++) {
    const ticket = settle([1, 2, 3, 4, 5, position], numbers.filter(n => ![1, 2, 3, 4, 5, position].includes(n)).slice(0, 2));
    assert.equal(ticket.gain, 10 * NUMBER_PRIZES[position - 6]);
    assert.equal(ticket.lastHitPosition, position); assert.equal(ticket.won, true);
  }
});
test('règle backend: six correspondances suffisent même sans compléter une sélection de dix', () => {
  const ticket = settle([1, 2, 3, 4, 5, 35, 45, 46, 47, 48]);
  assert.equal(ticket.hits.length, 6); assert.equal(ticket.gain, 10);
  const eight = settle([1, 2, 3, 4, 5, 6, 7, 35]);
  assert.equal(eight.gain, 10); // backend totalWinRate is 1 for 6..10 hits.
});
test('bonus x1/x2/x3 et boost appliqués une seule fois à la mise totale', () => {
  assert.equal(settle([1, 2, 3, 4, 5, 35], [33, 34]).gain, 10);
  assert.equal(settle([1, 2, 3, 4, 5, 35], [1, 34]).gain, 20);
  assert.equal(settle([1, 2, 3, 4, 5, 35], [1, 2]).gain, 30);
  const ticket = settle([1, 2, 3, 4, 5, 35], [1, 2], 3000);
  assert.equal(ticket.gain, 90); assert.equal(ticket.hits.length, 6);
  assert.equal(settle([1, 2, 3, 4, 5, 35], [1, 2], 123).gain, 3.69);
});
test('règlement serveur: perdants à 0 et classement par montants gagnés, sans points', () => {
  const controller = new LuckyLiveRoundController({ room: 'payout', draw: () => ({ numbers, bonus: [1, 2] }) });
  controller.advance();
  for (const [userId, comment] of [['lost', '1 2 3 4 5 48'], ['won', '1 2 3 4 5 35']]) controller.comment({ userId, username: userId, comment });
  controller.lock(); controller.beginDraw(); controller.finishDraw();
  assert.equal(controller.previousResult.result.tickets.find(t => t.userId === 'lost').gain, 0);
  assert.equal(controller.previousResult.result.tickets.find(t => t.userId === 'won').gain, 30);
  assert.deepEqual(controller.previousResult.result.winners.map(t => t.userId), ['won']);
  assert.equal(controller.previousResult.result.payoutMode, 'virtual-only');
  assert.equal(controller.previousResult.result.financialPayout, false);
  assert.equal(controller.leaderboard()[0].gain, 30);
  assert.equal(controller.leaderboard()[0].username, 'won');
  assert.equal(controller.leaderboard()[1].gain, 0);
  assert.equal(controller.leaderboard()[0].points, undefined);
  assert.equal(controller.previousResult.result.tickets[0].points, undefined);
});
