import test from 'node:test';
import assert from 'node:assert/strict';
import { SumoScorebook } from '../public/sumo-scores.js';

const storage = () => {
  const data = new Map();
  return { getItem: key => data.get(key) ?? null, setItem: (key, value) => data.set(key, value) };
};
const player = (uniqueId, score, wins = 0, kills = 0) => ({ uniqueId, nickname: uniqueId, score, wins, kills });

test('Sumo classe par points et conserve victoires et éliminations comme départage', () => {
  const scores = new SumoScorebook();
  scores.update(new Map([['a', player('a', 50, 10)], ['b', player('b', 200)], ['c', player('c', 200, 1)]]));
  assert.deepEqual(scores.top().map(record => record.uniqueId), ['c', 'b', 'a']);
});
test('Sumo conserve les points si un joueur quitte l’arène et reprend à son retour', () => {
  const scores = new SumoScorebook();
  scores.update(new Map([['a', player('a', 128, 1, 1)]]));
  scores.update(new Map());
  assert.equal(scores.top()[0].score, 128);
  assert.deepEqual(scores.get('a'), { ...player('a', 128, 1, 1) });
});
test('Sumo conserve les points au rechargement du même onglet et isole les rooms', () => {
  const memory = storage();
  const first = new SumoScorebook({ room: 'bout_prepre', storage: memory });
  first.remember(player('a', 300, 2, 4));
  const restored = new SumoScorebook({ room: 'bout_prepre', storage: memory });
  assert.equal(restored.get('a').score, 300);
  assert.equal(new SumoScorebook({ room: 'other', storage: memory }).top().length, 0);
});
test('Sumo supporte un stockage indisponible et refuse les compteurs invalides', () => {
  const scores = new SumoScorebook({ storage: { getItem() { throw new Error('blocked'); }, setItem() { throw new Error('blocked'); } } });
  scores.remember(player('a', NaN, -1, Infinity));
  assert.deepEqual(scores.get('a'), player('a', 0, 0, 0));
  scores.remember({ uniqueId: '', score: 999 }); assert.equal(scores.top().length, 1);
});
test('Sumo affiche seulement le top demandé sans modifier les scores', () => {
  const scores = new SumoScorebook();
  scores.update(new Map(Array.from({ length: 15 }, (_, i) => [`u${i}`, player(`u${i}`, i * 10)])));
  assert.equal(scores.top().length, 5); assert.equal(scores.top(3).length, 3); assert.equal(scores.get('u0').score, 0);
});
