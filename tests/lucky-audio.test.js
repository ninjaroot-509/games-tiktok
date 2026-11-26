import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';

const source = readFileSync(new URL('../public/lucky/frame.js', import.meta.url), 'utf8');
const functions = source.slice(source.indexOf('function canPlayLiveSound()'), source.indexOf('function playInteractionSound('));
function fixture(phase, tickets = []) {
  const sounds = [];
  const context = {
    frameReady: true, frameRoundId: 'round1', phaseSoundPlayed: {}, lastBoostTick: null, playedCompletionRound: null,
    latestState: { phase, paused: false, result: { tickets } },
    createjs: { Sound: { volume: 0.6 }, WebAudioPlugin: { context: { state: 'running' } } },
    performance: { now: () => 1000 }, playSound: (name, volume) => sounds.push({ name, volume }),
    playOriginalSound: (name, volume) => sounds.push({ name, volume }),
  };
  vm.createContext(context); vm.runInContext(functions, context);
  return { sounds, context, phase() { context.playPhaseSound({ roundId: 'round1', phase }); }, tick(seconds) { context.playBoostTick({ roundId: 'round1', seconds }); } };
}
test('Lucky joue BOOST une fois et au plus trois rappels, sans avalanche ni répétition hors ordre', () => {
  const f = fixture('BOOST'); f.phase(); f.phase();
  for (const second of [10, 4, 3, 3, 2, 3, 2, 1, 1, 0]) f.tick(second);
  assert.deepEqual(f.sounds.map(sound => sound.name), ['soundAuto', 'soundButton', 'soundButton', 'soundButton']);
  assert(f.sounds.every(sound => sound.volume <= 0.18));
});
test('Lucky joue victoire seulement pour un gain virtuel positif', () => {
  const f = fixture('RESULT', [{ points: 4, won: false }, { points: 6, won: true }]); f.phase(); f.phase();
  assert.deepEqual(f.sounds.map(sound => sound.name), ['soundEnd', 'soundWin']);
});
test('Lucky joue le son de fin même sans participant, puis le résultat s’il y a des joueurs', () => {
  const lost = fixture('RESULT', [{ points: 5, won: false }, { points: 4, won: false }]); lost.phase();
  assert.deepEqual(lost.sounds.map(sound => sound.name), ['soundEnd', 'soundNoWin']);
  const empty = fixture('RESULT'); empty.phase(); empty.phase();
  assert.deepEqual(empty.sounds.map(sound => sound.name), ['soundEnd']);
  empty.context.playRoundCompletionSound(); assert.equal(empty.sounds.length, 1);
});
test('Lucky respecte mute, pause, audio bloqué et anciens rounds pour les nouveaux signaux', () => {
  for (const condition of ['mute', 'pause', 'blocked']) {
    const f = fixture('BOOST');
    if (condition === 'mute') f.context.createjs.Sound.volume = 0;
    if (condition === 'pause') f.context.latestState.paused = true;
    if (condition === 'blocked') f.context.createjs.WebAudioPlugin.context.state = 'suspended';
    f.phase(); f.tick(3); assert.equal(f.sounds.length, 0);
  }
  const f = fixture('BOOST');
  f.context.playPhaseSound({ roundId: 'old', phase: 'BOOST' });
  f.context.playBoostTick({ roundId: 'old', seconds: 3 }); assert.equal(f.sounds.length, 0);
});
