/* global createjs, TweenMax, gameSettings, gameData, playerData, viewport, portraitSize,
initGameCanvas, buildGameCanvas, changeViewport, resizeCanvas, buildDrumBalls, createBall,
resetDrawResult, revealBall, drawContainer, mainContainer, gameContainer, resultContainer,
tableBetContainer, betTypeContainer, tableSummaryAllContainer, tableResultContainer,
buttonOverview, buttonDrawResult, optionsContainer, buttonSettings, drawDrumBallContainer,
stopSoundLoop, playSoundLoop, setSoundLoopVolume, initPreload, stage, statusContainer */
var isTablet = false;
var shareEnable = false;
var stageWidth = window.innerWidth, stageHeight = window.innerHeight;
var frameReady = false, latestState = null, frameRoundId = null, frameDrawing = false;
var frameEffectsVolume = 0.6;
var frameRevision = -1;
var interactionCueRevision = -1;
var lastInteractionSoundAt = -Infinity;
var phaseSoundPlayed = {};
var lastBoostTick = null;
var playedCompletionRound = null;
var playOriginalSound = playSound;
playSound = function (name, volume) {
  if (name === 'soundEnd') return playRoundCompletionSound();
  return playOriginalSound(name, volume);
};

function canPlayLiveSound() {
  return frameReady && !latestState?.paused && createjs.Sound.volume > 0 && createjs.WebAudioPlugin.context?.state === 'running';
}

function playRoundCompletionSound() {
  if (!frameRoundId || playedCompletionRound === frameRoundId) return;
  playedCompletionRound = frameRoundId;
  if (canPlayLiveSound()) playOriginalSound('soundEnd', 0.22);
}

function playPhaseSound(message) {
  if (!frameReady || message.roundId !== frameRoundId || message.phase !== latestState?.phase || phaseSoundPlayed[message.phase]) return;
  phaseSoundPlayed[message.phase] = true;
  if (!canPlayLiveSound()) return;
  if (message.phase === 'BOOST') {
    playSound('soundAuto', 0.18);
    lastInteractionSoundAt = performance.now();
  } else if (message.phase === 'RESULT') {
    playRoundCompletionSound();
    var tickets = latestState.result?.tickets || [];
    // Completion is always audible; participant outcomes are an additional cue.
    if (!tickets.length) return;
    var hasWinner = tickets.some(function (ticket) { return ticket.won === true; });
    playSound(hasWinner ? 'soundWin' : 'soundNoWin', hasWinner ? 0.22 : 0.16);
  }
}

function playBoostTick(message) {
  if (!frameReady || message.roundId !== frameRoundId || latestState?.phase !== 'BOOST' || !Number.isInteger(message.seconds) || message.seconds < 1 || message.seconds > 3 || (lastBoostTick !== null && message.seconds >= lastBoostTick)) return;
  lastBoostTick = message.seconds;
  if (canPlayLiveSound()) playSound('soundButton', 0.08);
}

function playInteractionSound(message) {
  if (!frameReady || message.roundId !== frameRoundId || !Number.isSafeInteger(message.revision) || message.revision <= interactionCueRevision) return;
  interactionCueRevision = message.revision;
  var cues = {
    'ticket-created': { name: 'soundPlay', volume: 0.22 },
    'ticket-updated': { name: 'soundSelect', volume: 0.18 },
    'boost-changed': { name: 'soundHitWin', volume: 0.18 },
  };
  var cue = cues[message.kind];
  if (!cue || !['BETTING', 'BOOST'].includes(latestState?.phase) || latestState.paused || createjs.Sound.volume <= 0 || createjs.WebAudioPlugin.context?.state !== 'running') return;
  var time = performance.now();
  // A busy chat must not turn into a wall of overlapping sounds. Skipped cues
  // are discarded instead of being queued for the next audio unlock or round.
  if (time - lastInteractionSoundAt < 350) return;
  lastInteractionSoundAt = time;
  playSound(cue.name, cue.volume);
}

function reportFrameAudio() {
  var unlocked = createjs.WebAudioPlugin.context?.state === 'running';
  document.getElementById('enableFrameSound').hidden = unlocked || !frameReady;
  parent.postMessage({ type: 'lucky:audio-state', unlocked: unlocked }, location.origin);
}

function unlockFrameAudio() {
  var context = createjs.WebAudioPlugin.context;
  if (!context) return;
  if (context.state === 'suspended') context.resume().then(reportFrameAudio).catch(reportFrameAudio);
  else reportFrameAudio();
}

// Source presentation functions are reused; all orchestration and input come from
// this same-origin parent. No original initialize/receipts/wallet API is included.
resizeGameFunc = function () {
  if (!frameReady) return;
  var scale = Math.min(window.innerWidth / 768, window.innerHeight / 1024);
  var canvas = document.getElementById('gameCanvas');
  Object.assign(canvas.style, { width: (768 * scale) + 'px', height: (1024 * scale) + 'px', left: ((window.innerWidth - 768 * scale) / 2) + 'px', top: ((window.innerHeight - 1024 * scale) / 2) + 'px' });
  offset.x = offset.y = 0;
  resizeCanvas();
  hideUnusedControls();
};
checkMobileOrientation = function () { viewport.isLandscape = false; if (frameReady) { changeViewport(false); resizeGameFunc(); } };

function hideUnusedControls() {
  [mainContainer, resultContainer, tableBetContainer, betTypeContainer, tableSummaryAllContainer, tableResultContainer, buttonOverview, buttonDrawResult, optionsContainer, buttonSettings].forEach(function (item) { item.visible = false; });
  // Original frame positions, with the same base multipliers as server settlement.
  var prizes = latestState?.payoutRules?.numberPrizes;
  for (var i = 0; i < 35; i++) {
    $.draw['prize' + i].visible = Boolean(prizes && i >= 5);
    if (prizes && i >= 5) $.draw['prize' + i].text = 'x' + addCommas(prizes[i - 5]);
  }
  statusContainer.visible = true;
  gameContainer.visible = drawContainer.visible = true;
}

function clearDraw() {
  TweenMax.killAll(false, true, true, true);
  TweenMax.resumeAll(true, true, true);
  frameDrawing = false;
  gameData.paused = false; gameData.drawing = false;
  gameData.revealNumbers = []; gameData.bonusNumbers = [];
  drawDrumBallContainer.removeAllChildren();
  resetDrawResult();
  for (var i = 0; i < 35; i++) {
    $.draw['drop' + i].removeAllChildren();
    $.draw['bonus' + i].visible = false;
    $.draw['placedGradient' + i].visible = false;
  }
  stopSoundLoop('soundDrum');
}

function placeRevealed(state) {
  for (var i = 0; i < state.revealedCount; i++) {
    var slot = $.draw['drop' + i];
    slot.removeAllChildren();
    slot.addChild(createBall('ballReveal', state.draw.numbers[i]));
  }
}

// The original revealBall ends by calling this function. Keep the original draw
// frame in place; financial result pages are deliberately not part of the build.
function goGamePage(page) {
  if (page === 'result') {
    frameDrawing = false; gameData.drawing = false;
    stopSoundLoop('soundDrum');
    parent.postMessage({ type: 'lucky:frame-finished', roundId: frameRoundId, revealedCount: gameData.revealIndex }, location.origin);
  }
}

function applyFrameState(state, resync) {
  latestState = state;
  if (!frameReady) return;
  if (state.roundId !== frameRoundId) {
    clearDraw(); frameRoundId = state.roundId; interactionCueRevision = -1;
    phaseSoundPlayed = {}; lastBoostTick = null;
  }
  if (resync && state.phase === 'DRAWING') clearDraw();
  if (state.draw && ['DRAWING', 'RESULT', 'NEXT_ROUND'].includes(state.phase)) {
    gameData.revealNumbers = state.draw.numbers.slice();
    gameData.bonusNumbers = state.draw.bonus.slice();
    gameSettings.revealSpeed = state.config.revealSpeed;
    gameSettings.delaySpeed = state.config.delaySpeed;
    for (var i = 0; i < 35; i++) $.draw['bonus' + i].visible = state.draw.bonus.includes(state.draw.numbers[i]);
    if (state.phase === 'DRAWING' && !frameDrawing) {
      frameDrawing = true;
      gameData.drawing = true;
      placeRevealed(state);
      gameData.revealIndex = state.revealedCount;
      if (gameData.revealIndex < 35) revealBall();
      else goGamePage('result');
      if (state.revealedCount === 0) playSound('soundStart', 0.15);
      playSoundLoop('soundDrum'); setSoundLoopVolume('soundDrum', 0.25);
    } else if (state.phase !== 'DRAWING') {
      TweenMax.killAll(false, true, true, true);
      frameDrawing = false; gameData.drawing = false;
      placeRevealed({ ...state, revealedCount: 35 });
      drawDrumBallContainer.removeAllChildren();
      stopSoundLoop('soundDrum');
    }
  }
  gameData.paused = state.paused;
  if (state.paused) TweenMax.pauseAll(true, true, true);
  else {
    TweenMax.resumeAll(true, true, true);
    if (resync) {
      TweenMax.ticker?.wake();
      createjs.Ticker.paused = false;
    }
  }
  if (typeof $.sound.soundDrum !== 'undefined' && $.sound.soundDrum) $.sound.soundDrum.paused = state.paused;
  hideUnusedControls(); stage.update();
}

initMain = function () {
  viewport.isLandscape = false;
  initGameCanvas(portraitSize.w, portraitSize.h);
  buildGameCanvas();
  gameData.numbers = Array.from({ length: 48 }, function (_, i) { return i + 1; });
  buildDrumBalls(); resetDrawResult();
  frameReady = true;
  createjs.Sound.volume = frameEffectsVolume;
  createjs.WebAudioPlugin.context?.addEventListener('statechange', reportFrameAudio);
  reportFrameAudio();
  changeViewport(false); resizeGameFunc();
  if (latestState) applyFrameState(latestState);
  parent.postMessage({ type: 'lucky:frame-ready' }, location.origin);
};

window.addEventListener('message', function (event) {
  if (event.source !== parent || event.origin !== location.origin) return;
  if (event.data?.type === 'lucky:frame-progress') {
    var progress = event.data;
    if (!latestState || progress.roundId !== frameRoundId || progress.revision < frameRevision || latestState.phase !== 'DRAWING') return;
    if (!Number.isInteger(progress.revealedCount) || progress.revealedCount < 0 || progress.revealedCount > 35) return;
    frameRevision = progress.revision;
    latestState = { ...latestState, revision: progress.revision, revealedCount: progress.revealedCount };
    // Browser background throttling must not leave the visual sequence behind
    // the server. A normal one-ball animation offset is allowed.
    if (frameReady && !latestState.paused && progress.revealedCount > gameData.revealIndex + 1) applyFrameState(latestState, true);
    return;
  }
  if (event.data?.type === 'lucky:frame-state' || event.data?.type === 'lucky:frame-resync') {
    if (event.data.state.roundId === frameRoundId && event.data.state.revision < frameRevision) return;
    frameRevision = event.data.state.revision;
    applyFrameState(event.data.state, event.data.type === 'lucky:frame-resync');
  }
  if (event.data?.type === 'lucky:audio') {
    frameEffectsVolume = Math.min(1, Math.max(0, Number(event.data.volume) || 0));
    createjs.Sound.volume = frameEffectsVolume;
  }
  if (event.data?.type === 'lucky:unlock') {
    unlockFrameAudio();
  }
  if (event.data?.type === 'lucky:interaction-sound') playInteractionSound(event.data);
  if (event.data?.type === 'lucky:phase-sound') playPhaseSound(event.data);
  if (event.data?.type === 'lucky:boost-tick') playBoostTick(event.data);
});
window.addEventListener('resize', resizeGameFunc);
function requestCurrentDraw() {
  if (!document.hidden) parent.postMessage({ type: 'lucky:frame-wake' }, location.origin);
}
document.addEventListener('visibilitychange', requestCurrentDraw);
window.addEventListener('focus', requestCurrentDraw);
window.addEventListener('pageshow', requestCurrentDraw);
document.addEventListener('resume', requestCurrentDraw);
document.getElementById('enableFrameSound').addEventListener('click', unlockFrameAudio);
document.addEventListener('pointerdown', unlockFrameAudio);
window.addEventListener('DOMContentLoaded', function () { initPreload(); });
