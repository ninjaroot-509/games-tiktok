import { createAudioControls } from '/live-audio.js';

const el = id => document.getElementById(id);
const params = new URLSearchParams(location.search);
const capture = params.get('view') === 'capture';
const mode = params.get('mode') === 'demo' ? 'demo' : 'live';
let room = params.get('room') || '';
let state = null, socket, hostToken = null, pin = '', revision = -1;
let effectsVolume = 0.6, noticeTimer, lastPhase, utterance = null;
let completedAnimation = null;
let audioMixTimer = null;
let resultRound = null, resultAnimation = null, countdownReceivedAt = performance.now();
let liveConnection = { connected: false }, liveViewers = null, liveLikes = null;
let welcomeTimer = null, welcomeNames = [], lastWelcome = -Infinity;
let lastRoundMessageAt = Date.now();

function renderTikTokInfo() {
  const demo = mode === 'demo' || liveConnection.roomId === 'DEMO-MODE';
  const connected = Boolean(socket?.connected && liveConnection.connected && !demo);
  el('tiktokAccount').textContent = room ? `@${room}` : 'TikTok';
  el('tiktokLiveStatus').textContent = demo ? 'MÒD TÈS' : connected ? 'LIVE' : 'PA KONEKTE';
  el('tiktokLiveStatus').classList.toggle('connected', connected);
  el('tiktokViewers').textContent = `👁 ${liveViewers == null ? '—' : money(liveViewers)}`;
  el('tiktokLikes').textContent = `♥ ${liveLikes == null ? '—' : money(liveLikes)}`;
  el('tiktokPlayers').textContent = `🎟 ${state?.tickets.length ?? 0}`;
  const status = demo ? 'Mòd tès apa' : connected ? 'Live TikTok la konekte' : 'Live TikTok la pa konekte';
  el('hostConnection').textContent = `${status} · @${room}${!socket?.connected ? ' · sèvè dekonekte' : ''}`;
  el('tiktokDetails').textContent = `${status}${liveConnection.roomId ? ` · Live ID: ${liveConnection.roomId}` : ''}${liveViewers != null ? ` · ${money(liveViewers)} moun k ap gade` : ''}${liveConnection.error ? ` · ${liveConnection.error}` : ''}`;
}

function greetViewer(data) {
  addNotification(data.uniqueId || data.nickname, '👋 antre nan live la. Byenvini!', 'power');
  if (!el('voiceEnabled').checked || welcomeNames.length >= 20) return;
  welcomeNames.push(String(data.nickname || data.uniqueId || 'zanmi').slice(0, 64));
  if (welcomeTimer) return;
  welcomeTimer = setTimeout(() => {
    welcomeTimer = null;
    const names = welcomeNames.splice(0);
    if (!el('voiceEnabled').checked || !names.length || performance.now() - lastWelcome < 30000) return;
    lastWelcome = performance.now();
    speak(`Byenvini ${names.slice(0, 3).join(', ')}${names.length > 3 ? ` ak ${names.length - 3} lòt zanmi` : ''}! Ekri boules ou yo nan kòmantè yo pou jwe Lucky avèk nou.`);
  }, 8000);
}
const frame = el('luckyCanvasFrame');
const phaseLabels = { WAITING: 'PREPARE NOU', BETTING: 'CHWAZI BOUL OU YO', BOOST: 'BOOST TIME', LOCKED: 'PARI FÈMEN', DRAWING: 'TIRAJ LA AP FÈT', RESULT: 'REZILTA', NEXT_ROUND: 'PWOCHEN MANCH' };
const phaseHints = { WAITING: 'Pwochen manch lan pral kòmanse', BETTING: 'Ekri boules ou yo nan kòmantè yo', BOOST: 'Dènye segonn pou voye chwa ou ak tap ou yo', LOCKED: 'Chwa yo ak miz vityèl yo bloke', DRAWING: '35 boules · omwen 6 jwenn pou genyen', RESULT: 'Miz × miltiplikatè × bonus = gain vityèl', NEXT_ROUND: 'Pare pou yon lòt manch!' };
const money = value => new Intl.NumberFormat('fr-HT', { maximumFractionDigits: 2 }).format(value);
function postFrame(message) { frame.contentWindow?.postMessage(message, location.origin); }
const audio = createAudioControls({
  prefsKey: 'lucky-live-audio-v1',
  onEffectsVolume(value) { effectsVolume = value; postFrame({ type: 'lucky:audio', volume: value }); },
  onMixChange(mix) {
    if (!capture && hostToken) {
      if (state) state.audioSettings = mix;
      clearTimeout(audioMixTimer);
      audioMixTimer = setTimeout(() => command('audio', mix), 60);
    }
  },
  onVoiceVolume(value) {
    if (utterance) utterance.volume = value;
    if (value === 0 && window.speechSynthesis?.speaking) window.speechSynthesis.cancel();
  },
});

function speak(text) {
  if (!window.speechSynthesis || !window.SpeechSynthesisUtterance) return notice('Vwa sistèm nan pa disponib nan navigatè sa a.');
  window.speechSynthesis.cancel();
  const current = new SpeechSynthesisUtterance(text);
  utterance = current;
  current.lang = 'ht-HT'; current.volume = audio.voiceVolume; current.rate = 0.95;
  const voices = window.speechSynthesis.getVoices();
  current.voice = voices.find(voice => voice.lang.toLowerCase().startsWith('ht')) || voices.find(voice => voice.lang.toLowerCase().startsWith('fr')) || null;
  current.onstart = () => { if (utterance === current) audio.setVoiceSpeaking(true); };
  current.onend = current.onerror = () => { if (utterance === current) { utterance = null; audio.setVoiceSpeaking(false); } };
  if (audio.voiceVolume > 0) window.speechSynthesis.speak(current);
}

function notice(text, error = false) {
  clearTimeout(noticeTimer); el('liveNotice').textContent = text; el('liveNotice').classList.toggle('error', error);
  noticeTimer = setTimeout(() => { el('liveNotice').textContent = ''; el('liveNotice').classList.remove('error'); }, 6000);
}
function ball(number, hit = false) {
  const item = document.createElement('span'); item.className = `ball${hit ? ' hit' : ''}`; item.textContent = number;
  item.style.backgroundImage = `url('/lucky/visual/assets/item_ball_${((number - 1) % 8) + 1}.png')`;
  return item;
}
function authorize() {
  if (capture) return;
  socket.emit('lucky:authorize', { pin }, result => {
    hostToken = result.ok ? result.token : null;
    el('hostAuth').hidden = result.ok;
    el('hostStatus').textContent = result.ok ? 'Kontwòl yo pare · tout valè yo vityèl' : result.message;
    document.querySelectorAll('[data-command], [data-announcement], #saveConfigBtn, #announceBtn, #manualBoostBtn, #demoSubmitBtn').forEach(button => { button.disabled = !result.ok; });
    if (result.ok) command('audio', audio.getMix());
  });
}
function applySnapshot(snapshot, eventRevision = snapshot.revision, resync = false) {
  if (eventRevision < revision) return;
  if (state?.roundId !== snapshot.roundId) completedAnimation = null;
  revision = eventRevision; state = { ...snapshot, revision }; countdownReceivedAt = performance.now();
  lastRoundMessageAt = Date.now();
  if (state.audioSettings) audio.applyMix(state.audioSettings);
  postFrame({ type: resync ? 'lucky:frame-resync' : 'lucky:frame-state', state }); render();
}

let syncing = false;
function syncVisiblePage() {
  if (document.hidden || !socket || syncing) return;
  if (!socket.connected) { socket.connect(); return; }
  syncing = true;
  socket.timeout(5000).emit('lucky:sync', {}, (error, response) => {
    syncing = false;
    if (!error && response?.ok) applySnapshot(response.snapshot, response.snapshot.revision, true);
    else if (error && !document.hidden) { socket.disconnect(); socket.connect(); }
  });
}
document.addEventListener('visibilitychange', syncVisiblePage);
window.addEventListener('focus', syncVisiblePage);
window.addEventListener('pageshow', syncVisiblePage);
document.addEventListener('resume', syncVisiblePage);
// This checks local message age; normal operation uses server pushes only.
setInterval(() => {
  if (!document.hidden && socket && state && !state.paused && Date.now() - lastRoundMessageAt > 5000) syncVisiblePage();
}, 1000);

function render() {
  if (!state) return;
  renderTikTokInfo();
  el('roundLabel').textContent = `MANCH ${state.roundNumber}`;
  el('modeBadge').textContent = mode === 'demo' ? 'TÈS APA' : 'VITYÈL';
  el('phaseLabel').textContent = state.paused ? 'SOU POZ' : phaseLabels[state.phase];
  el('phaseHint').textContent = state.error || phaseHints[state.phase];
  el('countdown').textContent = Math.ceil(state.remainingMs / 1000);
  el('countdown').hidden = state.phase === 'DRAWING';
  el('luckyFrame').classList.toggle('drawing', state.phase === 'DRAWING');
  el('luckyFrame').classList.toggle('boost', state.phase === 'BOOST' && !state.paused);
  const showingResults = Boolean(state.previousResult?.result.tickets.length || (state.phase === 'RESULT' && state.result?.tickets.length));
  el('luckyFrame').classList.toggle('showing-results', showingResults);
  el('playInstructions').hidden = showingResults || !['WAITING', 'BETTING', 'BOOST'].includes(state.phase) || state.paused;
  if (state.previousResult && ['BETTING', 'BOOST'].includes(state.phase)) el('phaseHint').textContent = 'PARI OUVÈ · Ekri chwa ou pou nouvo manch lan';
  el('instructionSelection').textContent = `Ekri ${state.payoutRules.minMatches} a ${state.rules.maxBalls} boules ant ${state.rules.firstBall} ak ${state.rules.lastBall} nan kòmantè yo.`;
  el('instructionStake').textContent = `1 tikè · ${money(state.config.defaultStake)} GDS vityèl pou tout chwa a`;
  el('pausedBadge').hidden = !state.paused;
  el('hostPhase').textContent = `${state.phase}${state.paused ? ' · POZ' : ''}`;
  el('hostRound').textContent = `Manch ${state.roundNumber} · ${state.roundId.slice(0, 8)}`;
  el('hostParticipants').textContent = `${state.tickets.length} patisipan · ${state.mode === 'demo' ? 'tès' : 'TikTok'}`;
  el('pauseBtn').textContent = state.paused ? '▶ Kontinye' : 'Ⅱ Poz round';
  el('nextBtn').textContent = ['BETTING', 'BOOST'].includes(state.phase) ? 'Fèmen chwa yo' : state.phase === 'LOCKED' ? 'Lanse tiraj la' : state.phase === 'DRAWING' ? 'Wè rezilta a' : 'Pwochen round';
  el('notifications').hidden = !state.config.feedVisible;
  el('hostAnnouncement').textContent = state.announcement;
  el('hostAnnouncement').classList.toggle('show', Boolean(state.announcement));
  el('hotBalls').replaceChildren(...state.hotBalls.slice(0, 3).map(item => {
    const node = document.createElement('div'); node.className = 'hot-item';
    node.append(ball(item.number), Object.assign(document.createElement('small'), { textContent: `👤 ${item.users}` })); return node;
  }));
  if (!state.hotBalls.length) el('hotBalls').textContent = 'N ap tann chwa yo';
  el('leaderboard').replaceChildren(...state.leaderboard.slice(0, 3).map((item, index) => {
    const node = document.createElement('li'); node.append(Object.assign(document.createElement('span'), { textContent: `${index + 1}. @${item.username}` }), Object.assign(document.createElement('b'), { textContent: `${money(item.gain)} GDS` })); return node;
  }));
  if (!state.leaderboard.length) el('leaderboard').textContent = 'Poko gen rezilta';
  renderResults(); renderInspector();
  for (const key of ['bettingDuration', 'boostDuration', 'resultDuration', 'nextRoundDelay', 'defaultStake']) if (document.activeElement !== el(key)) el(key).value = state.config[key];
  for (const key of ['boostsEnabled', 'selectionsDuringBoost', 'feedVisible']) el(key).checked = state.config[key];
  if (lastPhase && lastPhase !== state.phase) {
    postFrame({ type: 'lucky:phase-sound', phase: state.phase, roundId: state.roundId });
    if (el('voiceEnabled').checked) speak(phaseLabels[state.phase]);
  }
  lastPhase = state.phase;
  sendAnimationFinished();
}

function sendAnimationFinished() {
  if (!completedAnimation || !socket?.connected || state?.phase !== 'DRAWING' || state.paused || completedAnimation.roundId !== state.roundId) return;
  socket.emit('lucky:draw-finished', completedAnimation);
}

// Same transient notification pattern as Sumo: six at most, removed after 4s.
function addNotification(username, message, type = '') {
  const container = el('notifications');
  const row = document.createElement('div'); row.className = `notif ${type}`;
  row.append(Object.assign(document.createElement('strong'), { textContent: `@${String(username || 'patisipan').slice(0, 64)}` }), document.createTextNode(` ${String(message).slice(0, 160)}`));
  container.appendChild(row);
  setTimeout(() => row.remove(), 4000);
  while (container.children.length > 6) container.firstChild.remove();
}
function animateResultList() {
  resultAnimation = null;
  if (!state || el('resultPanel').hidden) return;
  const list = el('resultList');
  if (!list) return;
  const total = state.previousResult?.durationMs ?? state.config.resultDuration * 1000;
  const remaining = Math.max(0, (state.previousResult?.remainingMs ?? state.remainingMs) - (state.paused ? 0 : performance.now() - countdownReceivedAt));
  if (remaining === 0 && !state.paused) { state.previousResult = null; el('resultPanel').hidden = true; render(); return; }
  const progress = Math.max(0, Math.min(1, (total - remaining - 1500) / Math.max(1, total - 3000)));
  list.scrollTop = progress * Math.max(0, list.scrollHeight - list.clientHeight);
  resultAnimation = requestAnimationFrame(animateResultList);
}
function renderResults() {
  const result = state.previousResult?.result || (state.phase === 'RESULT' ? state.result : null);
  const show = Boolean(result?.tickets.length);
  el('resultPanel').hidden = !show;
  if (!show) { if (resultAnimation) cancelAnimationFrame(resultAnimation); resultAnimation = null; resultRound = null; return; }
  if (resultRound === result.roundId && el('resultList')) { if (!resultAnimation) resultAnimation = requestAnimationFrame(animateResultList); return; }
  resultRound = result.roundId;
  const tickets = result.tickets.toSorted((a, b) => b.gain - a.gain || a.username.localeCompare(b.username));
  const title = Object.assign(document.createElement('h2'), { textContent: `REZILTA MANCH ${state.previousResult?.roundNumber ?? state.roundNumber} · GAIN VITYÈL` });
  const subtitle = Object.assign(document.createElement('p'), { className: 'result-subtitle', textContent: `${tickets.length} tikè · pi gwo gain an premye${state.previousResult ? ` · Paryaj manch ${state.roundNumber} ouvè!` : ''}` });
  const list = document.createElement('div'); list.id = 'resultList';
  const rows = tickets.map(ticket => {
    const row = document.createElement('div'); row.className = `winner-row${ticket.won ? ' won' : ''}`;
    const heading = document.createElement('div'); heading.className = 'result-ticket-heading';
    heading.append(Object.assign(document.createElement('strong'), { textContent: `@${ticket.username}` }), Object.assign(document.createElement('b'), { textContent: `${money(ticket.gain)} GDS` }));
    const selectionLabel = Object.assign(document.createElement('small'), { className: 'result-selection-label', textContent: 'BOUL LI TE JWE YO' });
    const selection = document.createElement('div'); selection.className = 'result-selection';
    selection.replaceChildren(...ticket.numbers.map(number => ball(number, ticket.hits.includes(number))));
    const detail = Object.assign(document.createElement('small'), { className: 'result-ticket-detail', textContent: `Miz: ${money(ticket.stake)} GDS · ${ticket.won ? `Poz. ${ticket.lastHitPosition} · x${ticket.baseMultiplier}${ticket.bonusMultiplier > 1 ? ` · bonus x${ticket.bonusMultiplier}` : ''}` : `${ticket.hits.length} jwenn · PÈDI`}` });
    row.append(heading, selectionLabel, selection, detail);
    return row;
  });
  if (!rows.length) rows.push(Object.assign(document.createElement('p'), { textContent: 'Pa t gen patisipan nan manch sa a.' }));
  list.replaceChildren(...rows);
  el('resultPanel').replaceChildren(title, subtitle, list);
  if (resultAnimation) cancelAnimationFrame(resultAnimation);
  resultAnimation = requestAnimationFrame(animateResultList);
}
function renderInspector() {
  const selected = el('ticketUser').value;
  el('ticketUser').replaceChildren(Object.assign(document.createElement('option'), { value: '', textContent: 'Chwazi yon patisipan' }), ...state.tickets.map(ticket => Object.assign(document.createElement('option'), { value: ticket.userId, textContent: `@${ticket.username} · x${ticket.multiplier}` })));
  if (state.tickets.some(ticket => ticket.userId === selected)) el('ticketUser').value = selected;
  el('ticketInspector').replaceChildren(...state.tickets.map(ticket => {
    const item = document.createElement('article'); item.className = 'inspection-ticket';
    const settled = state.result?.tickets.find(result => result.userId === ticket.userId);
    item.append(Object.assign(document.createElement('strong'), { textContent: `@${ticket.username}` }), document.createTextNode(`${ticket.numbers.join(' • ')} · Miz ${money(ticket.stake)} GDS vityèl · boost x${ticket.multiplier}${settled ? ` · ${settled.hits.length} jwenn · Poz. ${settled.lastHitPosition} · x${settled.baseMultiplier} · bonus x${settled.bonusMultiplier} · Gain ${money(settled.gain)} GDS` : ''}`)); return item;
  }));
}

function command(action, data = {}) {
  if (!state || !hostToken || !socket.connected) return;
  socket.timeout(5000).emit('lucky:host-command', { token: hostToken, roundId: state.roundId, action, data }, (error, response) => {
    if (error) { el('hostStatus').textContent = 'Pa gen repons sèvè. Rekonekte anvan ou eseye ankò.'; return; }
    el('hostStatus').textContent = response.ok ? 'Aksyon an fèt' : (response.message || response.code || 'Aksyon an pa fèt');
    if (response.snapshot) applySnapshot(response.snapshot);
  });
}

document.querySelectorAll('[data-command]').forEach(button => button.addEventListener('click', () => command(button.dataset.command)));
document.querySelectorAll('[data-announcement]').forEach(button => button.addEventListener('click', () => command('announce', { text: button.dataset.announcement })));
el('configForm').addEventListener('submit', event => {
  event.preventDefault(); const config = {};
  for (const key of ['bettingDuration', 'boostDuration', 'resultDuration', 'nextRoundDelay', 'defaultStake']) config[key] = Number(el(key).value);
  for (const key of ['boostsEnabled', 'selectionsDuringBoost', 'feedVisible']) config[key] = el(key).checked;
  command('config', config);
});
el('announcementForm').addEventListener('submit', event => { event.preventDefault(); command('announce', { text: el('announcementText').value }); });
el('hostAuth').addEventListener('submit', event => { event.preventDefault(); pin = el('hostPin').value; authorize(); });
el('demoForm').hidden = mode !== 'demo';
el('demoForm').addEventListener('submit', event => { event.preventDefault(); command('demo-comment', { username: el('demoUsername').value.trim(), comment: el('demoComment').value }); });
el('manualBoostBtn').addEventListener('click', () => command('manual-boost', { userId: el('ticketUser').value, multiplier: Number(el('manualMultiplier').value) }));
el('testVoiceBtn').addEventListener('click', () => speak('Byenvini nan Lucky Live! Ekri boules ou yo pou nou jwe ansanm.'));
el('unlockEffectsBtn').addEventListener('click', () => postFrame({ type: 'lucky:unlock' }));
el('voiceEnabled').addEventListener('change', () => { if (!el('voiceEnabled').checked) { window.speechSynthesis?.cancel(); utterance = null; audio.setVoiceSpeaking(false); } });
el('hideControlsBtn').addEventListener('click', () => document.body.classList.add('capture'));
document.addEventListener('keydown', event => {
  if (event.target.closest?.('input, textarea, select') || event.metaKey || event.ctrlKey || event.altKey || capture) return;
  if (event.key.toLowerCase() === 'h') document.body.classList.toggle('capture');
});
document.querySelectorAll('[data-panel-toggle]').forEach(button => button.addEventListener('click', () => {
  const panel = el(button.dataset.panelToggle), open = !panel.classList.contains('is-open');
  document.querySelectorAll('.host-panel').forEach(item => item.classList.remove('is-open'));
  document.querySelectorAll('[data-panel-toggle]').forEach(item => item.setAttribute('aria-expanded', 'false'));
  panel.classList.toggle('is-open', open); button.setAttribute('aria-expanded', String(open));
}));
window.addEventListener('message', event => {
  if (event.origin !== location.origin || event.source !== frame.contentWindow) return;
  if (event.data?.type === 'lucky:frame-wake') { syncVisiblePage(); return; }
  if (event.data?.type === 'lucky:frame-finished') {
    if (event.data.roundId === state?.roundId && event.data.revealedCount === state.rules.drawCount) {
      completedAnimation = { roundId: state.roundId, revealedCount: event.data.revealedCount };
      sendAnimationFinished();
    }
    return;
  }
  if (event.data?.type === 'lucky:audio-state') {
    el('effectsStatus').textContent = event.data.unlocked ? 'Son animasyon ak patisipasyon yo aktif.' : 'Klike yon fwa pou aktive son jwèt la.';
    el('unlockEffectsBtn').textContent = event.data.unlocked ? '✓ Son animasyon yo aktif' : '🔊 Aktive son animasyon yo';
    return;
  }
  if (event.data?.type !== 'lucky:frame-ready') return;
  if (state) postFrame({ type: 'lucky:frame-state', state });
  postFrame({ type: 'lucky:audio', volume: effectsVolume });
});
document.addEventListener('pointerdown', () => postFrame({ type: 'lucky:unlock' }));
if (capture) document.body.classList.add('capture');

async function connect() {
  if (!room) { try { const config = await fetch('/api/config').then(response => response.json()); room = config.room || config.username; } catch {} }
  if (!room) { el('phaseHint').textContent = 'Ajoute ?room=non_tiktok nan lyen an.'; return; }
  el('captureLink').href = `/lucky?${new URLSearchParams({ room, mode, view: 'capture' })}`;
  el('demoLink').href = `/lucky?${new URLSearchParams({ room, mode: 'demo' })}`;
  socket = window.io({ query: { room } });
  socket.on('connect', () => {
    revision = -1; hostToken = null; lastPhase = null; syncing = false;
    liveConnection = { connected: false }; liveViewers = liveLikes = null;
    renderTikTokInfo();
    socket.emit('lucky:subscribe', { room, mode }, response => { if (response.ok) { applySnapshot(response.snapshot, response.snapshot.revision, true); authorize(); } else el('phaseHint').textContent = response.message; });
  });
  socket.on('disconnect', () => { hostToken = null; liveConnection = { connected: false }; liveViewers = liveLikes = null; clearTimeout(welcomeTimer); welcomeTimer = null; welcomeNames = []; renderTikTokInfo(); });
  socket.on('connect_error', () => { renderTikTokInfo(); });
  socket.on('connection-status', data => {
    liveConnection = data || { connected: false };
    if (!liveConnection.connected) liveViewers = liveLikes = null;
    renderTikTokInfo();
  });
  socket.on('room-stats', data => {
    if (mode !== 'live') return;
    if (Number.isSafeInteger(data.viewerCount) && data.viewerCount >= 0) liveViewers = data.viewerCount;
    renderTikTokInfo();
  });
  socket.on('viewer-join', data => { if (mode === 'live') greetViewer(data); });
  socket.on('follow', data => { if (mode === 'live') addNotification(data.uniqueId || data.nickname, '➕ suiv kont lan. Mèsi!', 'power'); });
  socket.on('share', data => { if (mode === 'live') addNotification(data.uniqueId || data.nickname, '🔄 pataje live la. Mèsi!', 'power'); });
  socket.on('gift', data => { if (mode === 'live') addNotification(data.uniqueId || data.nickname, `🎁 voye ${data.repeatCount || 1} × ${data.giftName || 'kado'}. Mèsi!`, 'power'); });
  socket.on('lucky:presenter', sendAnimationFinished);
  // Raw chat stays hidden; validated ticket events below show game actions.
  socket.on('like', data => {
    if (mode !== 'live') return;
    if (Number.isSafeInteger(data.totalLikes) && data.totalLikes >= 0) liveLikes = data.totalLikes;
    renderTikTokInfo();
    addNotification(data.uniqueId || data.nickname, `♥ ${data.likeCount || 1} renmen`, 'power');
  });
  socket.on('lucky:round-state', data => applySnapshot(data.snapshot, data.revision));
  socket.on('lucky:audio-settings', data => {
    if (!state || data.revision < revision) return;
    revision = data.revision; state.revision = revision; state.audioSettings = data.audioSettings;
    audio.applyMix(data.audioSettings);
  });
  socket.on('lucky:countdown', data => {
    if (!state || data.revision < revision) return;
    if (data.roundId !== state.roundId || data.phase !== state.phase) { syncVisiblePage(); return; }
    lastRoundMessageAt = Date.now();
    revision = data.revision; state.revision = revision; state.remainingMs = data.remainingMs; state.revealedCount = data.revealedCount; countdownReceivedAt = performance.now();
    if (state.previousResult) {
      state.previousResult.remainingMs = data.previousResultRemainingMs ?? 0;
      if (state.previousResult.remainingMs <= 0) { state.previousResult = null; render(); }
    }
    el('countdown').textContent = Math.ceil(data.remainingMs / 1000);
    if (data.phase === 'DRAWING' && !document.hidden) postFrame({ type: 'lucky:frame-progress', roundId: data.roundId, revision: data.revision, revealedCount: data.revealedCount });
    if (data.phase === 'BOOST') postFrame({ type: 'lucky:boost-tick', roundId: data.roundId, seconds: Math.ceil(data.remainingMs / 1000) });
  });
  for (const event of ['ticket-created', 'ticket-updated', 'boost-changed']) socket.on(`lucky:${event}`, data => {
    if (!state || data.roundId !== state.roundId || data.revision < revision) return;
    revision = data.revision; state.revision = revision;
    const index = state.tickets.findIndex(ticket => ticket.userId === data.ticket.userId);
    if (index < 0) state.tickets.push(data.ticket); else state.tickets[index] = data.ticket;
    const action = event === 'boost-changed'
      ? `⚡ boost x${data.ticket.multiplier} · Miz ${money(data.ticket.stake)} GDS vityèl`
      : `${event === 'ticket-created' ? '🎟 chwazi' : '✏️ modifye chwa li:'} ${data.ticket.numbers.join(' • ')} · Miz ${money(data.ticket.stake)} GDS vityèl`;
    addNotification(data.ticket.username, action, 'power');
    if (data.hotBalls) state.hotBalls = data.hotBalls;
    state.feed.unshift({ username: data.ticket.username, numbers: data.ticket.numbers, multiplier: data.ticket.multiplier, type: event === 'boost-changed' ? 'boost' : 'updated', at: Date.now() }); state.feed.length = Math.min(state.feed.length, 5);
    render();
    postFrame({ type: 'lucky:interaction-sound', kind: event, roundId: data.roundId, revision: data.revision });
  });
  socket.on('lucky:ticket-rejected', data => { if (state?.roundId === data.roundId) notice(`@${data.username} · ${data.message}`, true); });
  socket.on('lucky:announcement', data => {
    if (!state || state.roundId !== data.roundId) return;
    state.announcement = data.text; el('hostAnnouncement').textContent = data.text; el('hostAnnouncement').classList.toggle('show', Boolean(data.text));
  });
  socket.on('lucky:result', data => { if (state?.roundId === data.roundId) { state.result = data.result; state.leaderboard = data.leaderboard; render(); } });
}
connect();
