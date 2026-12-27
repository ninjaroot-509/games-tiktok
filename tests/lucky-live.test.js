import test from 'node:test';
import assert from 'node:assert/strict';
import { LuckyLiveRoundController } from '../lucky-live/controller.js';
import { parseSelection } from '../lucky-live/parser.js';
import { createFunDraw } from '../lucky-live/draw.js';
import { RULES, validateConfig } from '../lucky-live/config.js';

const fixedDraw = () => ({ numbers: Array.from({ length: 35 }, (_, i) => i + 1), bonus: [1, 2] });
function fixture(config = {}) {
  let time = 1000000;
  const events = [];
  const controller = new LuckyLiveRoundController({ room: 'test', now: () => time, emit: (event, data) => events.push({ event, data }), draw: fixedDraw, config });
  controller.advance();
  let id = 0;
  const event = (comment = '4 8 17 25 40 41', userId = 'user1', extra = {}) => ({ userId, username: userId, comment, eventId: `evt${++id}`, eventAt: time, roundId: controller.roundId, ...extra });
  return { controller, events, event, jump(ms) { time += ms; }, get time() { return time; } };
}

test('1. normalise les sélections avec espaces, virgules, tirets et préfixes', () => {
  for (const value of ['4 8 17 25 40 41', '4,8,17,25,40,41', '4-8-17-25-40-41', 'boul 4 8 17 25 40 41', 'mwen pran 4 8 17 25 40 41']) assert.deepEqual(parseSelection(value), { ok: true, numbers: [4, 8, 17, 25, 40, 41] });
});
test('2. supprime les doublons et trie les nombres', () => assert.deepEqual(parseSelection('25 4 4 8 17 25 40 41 40 41').numbers, [4, 8, 17, 25, 40, 41]));
test('3. refuse décimales, nombres hors limites, signes et texte invalide', () => {
  for (const value of ['0 8', '49 8', '4.5 8', '-4 8', '4--8', '4 NaN 8', '1e2 4', '4/8', 'Infinity 8']) assert.equal(parseSelection(value).ok, false, value);
  assert.equal(parseSelection('bonjou').ignored, true);
});
test('4. utilise les limites de la configuration centrale', () => {
  assert.equal(parseSelection(Array.from({ length: RULES.maxBalls }, (_, i) => i + 1).join(' ')).ok, true);
  assert.equal(parseSelection('1 2 3 4 5 6 7', { ...RULES, maxBalls: 6 }).code, 'BALL_COUNT');
});
test('refuse cinq numéros distincts', () => assert.equal(parseSelection('1 2 3 4 5').code, 'BALL_COUNT'));
test('5. crée un ticket avec une mise virtuelle de 10', () => {
  const { controller, event } = fixture();
  const { ticket } = controller.comment(event());
  assert.equal(ticket.baseStake, 10); assert.equal(ticket.stake, 10); assert.equal(ticket.mode, 'virtual');
});
test('6. la mise couvre la combinaison entière et reste indépendante du nombre de boules', () => {
  const { controller, event } = fixture();
  const a = controller.comment(event('1 2 3 4 5 6', 'a')).ticket;
  const b = controller.comment(event('1 2 3 4 5 6 7 8 9 10', 'b')).ticket;
  assert.equal(a.stake, b.stake); assert.equal(b.stake, 10);
});
test('7. une correction remplace le ticket sans changer son identité ni créer une seconde mise', () => {
  const { controller, event } = fixture();
  const original = controller.comment(event()).ticket;
  const updated = controller.comment(event('4 8 17 25 31 37')).ticket;
  assert.equal(controller.tickets.size, 1); assert.equal(updated.id, original.id);
  assert.deepEqual(updated.numbers, [4, 8, 17, 25, 31, 37]); assert.equal(updated.stake, 10);
});
test('8. les sélections et boosts sont refusés après lock, copie verrouillée immuable', () => {
  const { controller, event } = fixture(); controller.comment(event()); controller.lock();
  assert.equal(controller.comment(event('1 2 3 4 5 6')).code, 'BETTING_CLOSED');
  assert.equal(controller.boost(event('', 'user1'), 5).code, 'BOOST_CLOSED');
  assert.deepEqual(controller.lockedTickets[0].numbers, [4, 8, 17, 25, 40, 41]);
  assert.throws(() => controller.lockedTickets[0].numbers.push(48));
});
test('9. un boost modifie uniquement la mise virtuelle et une correction conserve ce boost', () => {
  const { controller, event } = fixture(); const original = controller.comment(event()).ticket;
  const boosted = controller.boost(event('', 'user1'), 3).ticket;
  assert.deepEqual(boosted.numbers, original.numbers); assert.equal(boosted.stake, 30);
  assert.equal(boosted.id, original.id); assert.equal(boosted.baseStake, 10);
  const updated = controller.comment(event('4 8 17 25 31 37')).ticket;
  assert.equal(updated.stake, 30); assert.equal(updated.multiplier, 3);
});
test('10. le tirage fun ne reçoit aucun paramètre financier, aucune sélection et respecte les invariants', () => {
  for (let i = 0; i < 25; i++) {
    const draw = createFunDraw();
    assert.equal(draw.numbers.length, 35); assert.equal(new Set(draw.numbers).size, 35);
    assert(draw.numbers.every(n => n >= 1 && n <= 48));
    assert.equal(new Set(draw.bonus).size, 2); assert(draw.bonus.every(n => draw.numbers.includes(n)));
  }
  const { controller, event } = fixture(); let args;
  controller.draw = (...received) => { args = received; return fixedDraw(); };
  controller.comment(event()); controller.boost(event(), 10); controller.lock(); controller.advance();
  assert.deepEqual(args, []); assert.deepEqual(controller.drawData, fixedDraw());
});
test('11. transition complète et gain virtuel nul sous six correspondances', () => {
  const { controller, event, events } = fixture();
  controller.comment(event()); controller.advance(); controller.advance(); controller.advance();
  assert.equal(controller.phase, 'DRAWING'); controller.advance(); assert.equal(controller.phase, 'BETTING');
  assert.equal(controller.previousResult.result.tickets[0].hits.length, 4); assert.equal(controller.previousResult.result.tickets[0].gain, 0); assert.equal(controller.previousResult.result.financialPayout, false);
  assert.equal(controller.tickets.size, 0); assert.equal(controller.roundNumber, 2);
  const phases = events.filter(item => item.event === 'lucky:round-state').map(item => item.data.snapshot.phase);
  assert.deepEqual(phases, ['WAITING', 'BETTING', 'BOOST', 'LOCKED', 'DRAWING', 'RESULT', 'BETTING']);
});
test('12. anciens roundIds, timestamps et doublons ne polluent pas le round suivant', () => {
  const f = fixture(); const old = f.event(); f.controller.comment(old);
  f.controller.lock(); f.controller.advance(); f.jump(1); f.controller.advance();
  assert.notEqual(f.controller.roundId, old.roundId);
  assert.equal(f.controller.comment(old).code, 'STALE_ROUND');
  assert.equal(f.controller.comment({ ...old, roundId: f.controller.roundId }).code, 'STALE_ROUND');
  assert.equal(f.controller.comment({ ...old, eventAt: f.time, roundId: f.controller.roundId }).code, 'DUPLICATE_EVENT');
  assert.equal(f.controller.tickets.size, 0);
});
test('13. plusieurs utilisateurs et corrections simultanées restent isolés', async () => {
  const { controller, event } = fixture();
  await Promise.all(Array.from({ length: 100 }, async (_, i) => {
    controller.comment(event('1 2 3 4 5 6', `user${i}`)); controller.comment(event('4 8 17 25 40 41', `user${i}`));
  }));
  assert.equal(controller.tickets.size, 100); assert([...controller.tickets.values()].every(ticket => ticket.stakeCents === 1000 && ticket.numbers.length === 6));
  assert.equal(controller.hotBalls()[0].users, 100);
});
test('14. un commentaire dépassant le maximum est refusé sans remplacer le ticket valide', () => {
  const { controller, event, events } = fixture(); controller.comment(event());
  assert.equal(controller.comment(event('1 2 3 4 5 6 7 8 9 10 11')).code, 'BALL_COUNT');
  assert.deepEqual(controller.tickets.get('user1').numbers, [4, 8, 17, 25, 40, 41]);
  assert.equal(events.at(-1).event, 'lucky:ticket-rejected');
});
test('16. aucune identité TikTok ne correspond implicitement à un compte ou wallet', () => {
  const live = fixture().controller;
  const demo = new LuckyLiveRoundController({ room: 'test', mode: 'demo', draw: fixedDraw }); demo.advance();
  const event = { userId: 'same', username: 'same', comment: '1 2 3 4 5 6' };
  demo.comment(event);
  assert.equal(live.tickets.size, 0); assert.equal(demo.tickets.size, 1);
  const ticket = demo.snapshot().tickets[0];
  assert.equal(ticket.linkedPlayerId, null); assert.equal(ticket.walletMode, 'none');
  assert.equal(demo.snapshot().moneyMode, 'virtual-only'); assert.equal(demo.snapshot().linkedPlayerAccounts, false);
});
test('la fermeture est vérifiée à la deadline même si le timer serveur est retardé', () => {
  const f = fixture(); f.controller.comment(f.event());
  f.jump(f.controller.config.bettingDuration * 1000);
  assert.equal(f.controller.comment(f.event('1 2 3 4 5 6')).code, 'BETTING_CLOSED');
  assert.equal(f.controller.phase, 'LOCKED');
});
test('le boost occupe les 10 dernières secondes du total de 60, sans remettre le compteur à zéro', () => {
  const f = fixture();
  assert.equal(f.controller.remainingMs(), 60000);
  f.jump(49000); f.controller.tick();
  assert.equal(f.controller.phase, 'BETTING'); assert.equal(f.controller.remainingMs(), 11000);
  f.jump(1000); f.controller.tick();
  assert.equal(f.controller.phase, 'BOOST'); assert.equal(f.controller.remainingMs(), 10000);
  f.jump(9999); f.controller.tick();
  assert.equal(f.controller.phase, 'BOOST'); assert.equal(f.controller.remainingMs(), 1);
  f.jump(1); f.controller.tick(); assert.equal(f.controller.phase, 'LOCKED');
});
test('une nouvelle durée ne déplace pas la fermeture du round déjà ouvert', () => {
  const f = fixture(); f.jump(5000);
  f.controller.configure({ bettingDuration: 90, boostDuration: 15 });
  assert.equal(f.controller.remainingMs(), 55000);
  f.jump(45000); f.controller.tick(); assert.equal(f.controller.phase, 'BOOST');
  assert.equal(f.controller.remainingMs(), 10000);
  f.jump(10000); f.controller.tick(); assert.equal(f.controller.phase, 'LOCKED');
  assert.throws(() => validateConfig({ bettingDuration: 5, boostDuration: 10 }));
});
test('pause et reprise conservent le temps et refusent les modifications en pause', () => {
  const f = fixture(); f.controller.pause(true); const remaining = f.controller.remainingMs();
  f.jump(60000); f.controller.tick(); assert.equal(f.controller.remainingMs(), remaining);
  assert.equal(f.controller.comment(f.event()).code, 'ROUND_PAUSED');
  f.controller.pause(false); assert.equal(f.controller.remainingMs(), remaining);
  f.jump(1000); f.controller.tick(); assert.equal(f.controller.remainingMs(), remaining - 1000);
});
test('les likes anonymes/agrégés ne comptent pas et les batches attribués sont dédupliqués', () => {
  const f = fixture(); f.controller.comment(f.event());
  assert.equal(f.controller.boost(f.event('', 'user1', { totalLikeCount: 10000 })).code, 'UNATTRIBUTED_LIKES');
  const batch = f.event('', 'user1', { likeCount: 30, attributed: true });
  assert.equal(f.controller.boost(batch).ticket.multiplier, 3);
  assert.equal(f.controller.boost(batch).code, 'DUPLICATE_EVENT');
  assert.equal(f.controller.tickets.get('user1').likes, 30);
});
test('le boost change le gain virtuel mais jamais les correspondances ni le multiplicateur du tirage', () => {
  const f = fixture(); f.controller.comment(f.event('1 2 3 4 5 35')); f.controller.comment(f.event('1 2 3 4 5 35', 'other'));
  f.controller.boost(f.event(), 10); f.controller.lock(); f.controller.advance(); f.controller.advance();
  const [boosted, normal] = f.controller.previousResult.result.tickets;
  assert.deepEqual(boosted.hits, normal.hits);
  assert.equal(boosted.payoutMultiplier, normal.payoutMultiplier);
  assert.equal(boosted.gain, normal.gain * 10);
});
test('les paramètres frontend dangereux ou inconnus ne modifient pas les règles du tirage', () => {
  const config = validateConfig({ defaultStake: 20, maxBalls: 999, numbers: [1, 2, 3] });
  assert.equal(config.defaultStake, 20); assert.equal(config.maxBalls, undefined);
  for (const data of [{ bettingDuration: 0 }, { defaultStake: Infinity }, { boostsEnabled: 'false' }, { defaultStake: 0.001 }]) assert.throws(() => validateConfig(data));
});
test('le tirage attend la fin de l’animation, sans compte à rebours visible', () => {
  const f = fixture(); f.controller.comment(f.event()); f.controller.lock(); f.controller.advance();
  f.jump(f.controller.drawDurationMs - 1); f.controller.tick();
  assert.equal(f.controller.phase, 'DRAWING'); assert.equal(f.controller.remainingMs(), 0);
  assert.equal(f.controller.revealedCount, 35);
  f.jump(1); f.controller.tick();
  assert.equal(f.controller.acknowledgeDrawFinished(f.controller.roundId, 35), false);
  assert.equal(f.controller.phase, 'BETTING');
  assert.equal(f.controller.roundNumber, 2);
});
test('un accusé d’animation prématuré, incomplet ou ancien ne termine pas un tirage', () => {
  const f = fixture(); f.controller.lock(); f.controller.advance();
  assert.equal(f.controller.acknowledgeDrawFinished('old', 35), false);
  assert.equal(f.controller.acknowledgeDrawFinished(f.controller.roundId, 34), false);
  assert.equal(f.controller.acknowledgeDrawFinished(f.controller.roundId, 35), false);
  assert.equal(f.controller.phase, 'DRAWING');
  f.jump(f.controller.drawDurationMs - 1); f.controller.tick();
  f.jump(1);
  assert.equal(f.controller.acknowledgeDrawFinished(f.controller.roundId, 35), true);
  assert.equal(f.controller.phase, 'DRAWING');
  f.controller.tick();
  assert.equal(f.controller.phase, 'BETTING');
  assert.equal(f.controller.roundNumber, 2);
});
test('le mix audio est partagé par round et refuse les volumes invalides', () => {
  const f = fixture(); const round = f.controller.roundId;
  f.controller.configureAudio({ effects: 0.15, music: 0.25, voice: 0.5, muted: true });
  assert.equal(f.controller.snapshot().audioSettings.effects, 0.15);
  assert.equal(f.controller.snapshot().audioSettings.muted, true);
  assert.equal(f.controller.roundId, round); assert.equal(f.controller.phase, 'BETTING');
  assert.equal(f.events.at(-1).event, 'lucky:audio-settings');
  for (const value of [-1, 2, '0.5', NaN]) assert.throws(() => f.controller.configureAudio({ effects: value }));
  assert.equal(f.controller.snapshot().audioSettings.effects, 0.15);
});
