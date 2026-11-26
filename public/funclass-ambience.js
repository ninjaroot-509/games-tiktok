import * as THREE from 'three';
import { createAudioControls } from '/live-audio.js';
import { createLiveSounds } from '/live-sounds.js';

export function createFunclassAmbience(api) {
  const el = id => document.getElementById(id);
  const sounds = createLiveSounds({ intensity: 0.18, requireUnlock: true });
  let speech = null, voiceAt = -Infinity, lastSoundAt = -Infinity, lastPriority = -1;
  let ambienceTimer = 35, tipIndex = 0, lastTick = '', lastDanceAt = -Infinity;
  const soundTimes = new Map(), effectTimes = new Map();
  const clock = () => performance.now();
  const audio = createAudioControls({
    prefsKey: 'funclass-audio-v1',
    onEffectsVolume: value => sounds.setVolume(value),
    onVoiceVolume(value) {
      if (speech) speech.volume = value;
      if (speech && value === 0) {
        window.speechSynthesis?.cancel(); speech = null; audio.setVoiceSpeaking(false);
      }
    },
  });
  async function unlock() {
    const ok = await sounds.unlock();
    el('effectsStatus').textContent = ok ? 'Son klas la aktif.' : 'Klike ankò pou aktive son nan navigatè a.';
    el('unlockEffectsBtn').textContent = ok ? '✓ Son yo aktif' : 'Aktive son jwèt la';
  }
  el('unlockEffectsBtn').addEventListener('click', unlock);
  document.addEventListener('pointerdown', () => { if (!sounds.unlocked) unlock(); });
  document.addEventListener('keydown', event => { if (event.isTrusted && !sounds.unlocked) unlock(); });
  function sound(name, cooldown = 250, priority = 1) {
    if (!sounds.unlocked) return;
    const now = clock();
    if (now - (soundTimes.get(name) ?? -Infinity) < cooldown) return;
    if (now - lastSoundAt < 180 && priority <= lastPriority) return;
    soundTimes.set(name, now); lastSoundAt = now; lastPriority = priority;
    sounds.sfx[name]?.();
  }
  function speak(text, immediate = false) {
    if (!el('funVoiceEnabled').checked || audio.voiceVolume <= 0 || !window.speechSynthesis || !window.SpeechSynthesisUtterance) return;
    if (speech || window.speechSynthesis.speaking || (!immediate && clock() - voiceAt < 8000)) return;
    voiceAt = clock();
    const line = new SpeechSynthesisUtterance(String(text).slice(0, 220));
    speech = line; line.lang = 'ht-HT'; line.rate = 0.96; line.volume = audio.voiceVolume;
    const voices = window.speechSynthesis.getVoices();
    line.voice = voices.find(voice => voice.lang.toLowerCase().startsWith('ht')) || voices.find(voice => voice.lang.toLowerCase().startsWith('fr')) || null;
    const finish = () => { if (speech === line) { speech = null; audio.setVoiceSpeaking(false); } };
    line.onstart = () => { if (speech === line) audio.setVoiceSpeaking(true); };
    line.onend = finish; line.onerror = finish;
    window.speechSynthesis.speak(line);
  }
  el('funVoiceEnabled').addEventListener('change', () => {
    if (el('funVoiceEnabled').checked) speak('Byenvini nan FunClass! Ekri repons ou nan kòmantè yo. Ann jwe ansanm!', true);
    else if (speech) { window.speechSynthesis.cancel(); speech = null; audio.setVoiceSpeaking(false); }
  });

  // A single bounded particle buffer serves the whole class.
  const limit = 240, positions = new Float32Array(limit * 3), colors = new Float32Array(limit * 3);
  positions.fill(-1000);
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));
  const particleMaterial = new THREE.PointsMaterial({ size: 0.075, vertexColors: true, transparent: true, opacity: 0.9, depthWrite: false });
  const points = new THREE.Points(geometry, particleMaterial); points.frustumCulled = false;
  api.scene.add(points);
  const particles = Array(limit).fill(null);
  let cursor = 0;
  const rings = [], ringGeometry = new THREE.RingGeometry(0.44, 0.48, 32);
  const origin = new THREE.Vector3();
  const overlay = document.createElement('div'); overlay.className = 'classroom-effects'; overlay.setAttribute('aria-hidden', 'true');
  const banner = document.createElement('div'); banner.className = 'classroom-tip'; banner.setAttribute('role', 'status');
  api.root.append(overlay, banner);
  let bannerTimer, pulseTimer;
  function tip(text) {
    clearTimeout(bannerTimer); banner.textContent = text; banner.classList.add('show');
    bannerTimer = setTimeout(() => banner.classList.remove('show'), 4500);
  }
  function position(userId) {
    const player = api.getPlayer(userId);
    if (player) {
      player.model.getWorldPosition(origin);
      origin.y += player.avatarHeight * player.model.scale.y * 0.65;
    } else origin.set(0, 1.1, -3);
    return origin;
  }
  function burst(userId, count = 16, palette = [0xffc832, 0x25f4ee, 0xff6b85]) {
    if (!el('funEffectsEnabled').checked) return;
    const at = position(userId);
    for (let n = 0; n < count; n++) {
      const index = cursor++ % limit, color = new THREE.Color(palette[n % palette.length]);
      particles[index] = { x: at.x, y: at.y, z: at.z, vx: (Math.random() - 0.5) * 2, vy: 1 + Math.random() * 2, vz: (Math.random() - 0.5) * 2, life: 1.2 + Math.random() * 0.8 };
      positions[index * 3] = at.x; positions[index * 3 + 1] = at.y; positions[index * 3 + 2] = at.z;
      color.toArray(colors, index * 3);
    }
    geometry.attributes.color.needsUpdate = true;
    geometry.attributes.position.needsUpdate = true;
  }
  function ring(userId, color = 0xffc832) {
    if (!el('funEffectsEnabled').checked || rings.length >= 10) return;
    const player = api.getPlayer(userId);
    if (!player) return;
    const mesh = new THREE.Mesh(ringGeometry, new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.7, depthWrite: false, side: THREE.DoubleSide }));
    mesh.rotation.x = -Math.PI / 2;
    player.model.getWorldPosition(mesh.position); mesh.position.y = 0.025;
    api.scene.add(mesh); rings.push({ mesh, life: 0.9 });
  }
  function pulse(color = '#ffc832') {
    if (!el('funEffectsEnabled').checked) return;
    clearTimeout(pulseTimer); overlay.style.setProperty('--celebration-color', color); overlay.classList.add('glow');
    pulseTimer = setTimeout(() => overlay.classList.remove('glow'), 650);
  }
  function heart(userId) {
    if (!el('funEffectsEnabled').checked || overlay.childElementCount >= 8) return;
    const player = api.getPlayer(userId);
    const point = position(userId).clone().project(api.camera);
    if (!player || point.z < -1 || point.z > 1 || Math.abs(point.x) > 1 || Math.abs(point.y) > 1) return;
    const item = document.createElement('span'); item.className = 'classroom-heart'; item.textContent = '♥';
    item.style.left = `${(point.x + 1) * 50}%`; item.style.top = `${(1 - point.y) * 50}%`;
    overlay.appendChild(item); setTimeout(() => item.remove(), 1200);
  }
  function allowEffect(kind, ms = 250) {
    const now = clock(); if (now - (effectTimes.get(kind) ?? -Infinity) < ms) return false;
    effectTimes.set(kind, now); return true;
  }
  function danceRoom() {
    if (!api.getState().ready || clock() - lastDanceAt < 2500) return;
    if (api.getState().fighting) { tip('Kite batay la fini anvan tout klas la danse.'); return; }
    lastDanceAt = clock();
    const players = api.eligiblePlayers(); if (!players.length) { tip('Ekri nan kòmantè yo pou antre nan klas la!'); return; }
    for (const player of players) { api.dance(player, 4); burst(player.uniqueId, 6); ring(player.uniqueId); }
    sound('win', 900, 3); pulse(); tip('Ann danse ansanm!');
  }
  el('funDanceRoomBtn').addEventListener('click', danceRoom);
  el('funApplauseBtn').addEventListener('click', () => {
    sound('applause', 1800, 3); pulse();
    for (const player of api.eligiblePlayers().slice(0, 6)) burst(player.uniqueId, 16);
    tip('Bravo klas la!');
  });
  el('funWelcomeBtn').addEventListener('click', () => {
    tip('Ekri repons ou nan kòmantè yo. Pi vit ou reponn, plis pwen ou pran!');
    speak('Antre nan klas la! Ekri repons ou nan kòmantè yo. Pi vit ou reponn, plis pwen ou pran!', true);
    sound('join', 700);
  });
  function event(kind, userId, details = {}) {
    if (kind === 'join') {
      sound('join', 900, 0); if (allowEffect('join', 500)) ring(userId, 0x25f4ee);
    } else if (kind === 'like') {
      if (allowEffect('like', 300)) heart(userId);
    } else if (kind === 'correct') {
      sound('giftSmall', 300, 2);
      if (allowEffect('correct', 200)) { burst(userId, 18, [0x77ed92, 0xffd96b]); ring(userId, 0x77ed92); }
    } else if (kind === 'milestone') {
      sound('win', 1800, 3); burst(userId, 36); pulse();
      if (details.nickname) speak(`Bravo ${details.nickname}! Ou rive nan ${details.points} pwen!`);
    } else if (kind === 'leader') {
      if (!allowEffect('leader', 10000)) return;
      ring(userId); sound('giftSmall', 700, 2);
      if (details.nickname) tip(`${details.nickname} pran premye plas la!`);
    } else if (kind === 'question') {
      sound('fight', 1000, 1);
      const hud = el('quizHUD'); hud.classList.remove('question-enter'); void hud.offsetWidth; hud.classList.add('question-enter');
      speak(details.text || 'Prepare nou pou pwochen kesyon an!');
    } else if (kind === 'result') {
      sound(details.correct > 0 ? 'win' : 'fight', 1200, 3);
      if (details.correct > 0) { burst(userId, 28); pulse(); }
      speak(`Repons lan se ${details.answer}. ${details.correct} moun jwenn li!`, true);
    } else if (kind === 'gift') {
      const diamonds = details.diamonds || 1;
      sound(diamonds >= 500 ? 'giftVIP' : diamonds >= 100 ? 'giftBig' : diamonds >= 10 ? 'giftMedium' : 'giftSmall', 400, 3);
      if (allowEffect('gift', 250)) { burst(userId, diamonds >= 100 ? 36 : 16); ring(userId); pulse(); }
    } else if (kind === 'impact') {
      sound('hit', 350, 1); if (allowEffect('impact', 250)) burst(userId, 10, [0xffae66, 0xffdc8b]);
    } else if (kind === 'eliminate') {
      sound('eliminate', 900, 2); ring(userId, 0xff6b85);
    } else if (kind === 'follow' || kind === 'share') {
      sound('join', 700); burst(userId, 12, [0x25f4ee, 0xffc832]);
    } else if (kind === 'motion') {
      const motion = details.name || '';
      if (/dance|dancing/i.test(motion)) { sound('join', 800); burst(userId, 16); ring(userId); }
      else if (/punch|attack|sword|kick/i.test(motion)) sound('punch', 350);
      else if (/hit/i.test(motion)) { sound('hit', 350); burst(userId, 10, [0xffae66]); }
      else if (/death|dead|dying/i.test(motion)) sound('eliminate', 900);
      else if (/jump|roll|walk|run|block/i.test(motion)) sound('dodge', 500);
    }
  }
  const tips = [
    'Ekri repons ou nan kòmantè yo pou pran pwen.',
    'Yon bon repons rapid ka bay jiska 10 pwen!',
    'Tapote ekran an: avatar ou ap ekri epi pran pwen.',
    'Envite yon zanmi: pataje live la pou n jwe ansanm!',
  ];
  return {
    event,
    update(dt) {
      const enabled = el('funEffectsEnabled').checked;
      points.visible = enabled; overlay.hidden = !enabled;
      for (let i = 0; i < particles.length; i++) {
        const particle = particles[i]; if (!particle) continue;
        particle.life -= dt;
        if (!enabled || particle.life <= 0) { particles[i] = null; positions[i * 3 + 1] = -1000; continue; }
        particle.vy -= dt * 2.2; particle.x += particle.vx * dt; particle.y += particle.vy * dt; particle.z += particle.vz * dt;
        positions[i * 3] = particle.x; positions[i * 3 + 1] = particle.y; positions[i * 3 + 2] = particle.z;
      }
      geometry.attributes.position.needsUpdate = true;
      for (let i = rings.length - 1; i >= 0; i--) {
        const item = rings[i]; item.life -= dt;
        if (!enabled || item.life <= 0) { api.scene.remove(item.mesh); item.mesh.material.dispose(); rings.splice(i, 1); continue; }
        item.mesh.scale.setScalar(0.7 + (0.9 - item.life) * 1.7); item.mesh.material.opacity = item.life * 0.65;
      }
      const state = api.getState();
      if (state.paused || state.fighting || !state.ready) return;
      if (state.phase === 'active') {
        const remaining = Math.ceil(state.remaining), tick = `${state.question}:${remaining}`;
        if (remaining > 0 && remaining <= 3 && tick !== lastTick) { lastTick = tick; sound('countdown', 600, 0); }
      }
      if (!el('funAutoAmbience').checked || document.hidden) return;
      ambienceTimer -= dt;
      if (ambienceTimer <= 0 && state.phase !== 'active') {
        ambienceTimer = 40;
        const text = tips[tipIndex++ % tips.length]; tip(text); speak(text);
        const players = api.eligiblePlayers();
        for (const player of players.slice(0, 3)) { api.dance(player, 2); burst(player.uniqueId, 10); }
        if (players.length) sound('join', 1000, 0);
      }
    },
  };
}
