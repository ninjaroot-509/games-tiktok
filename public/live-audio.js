const PREFS_KEY = 'sumo-host-audio-v1';
const clamp = (value, min, max) => Math.min(max, Math.max(min, value));
const level = (value, fallback) => Number.isFinite(Number(value)) ? clamp(Number(value), 0, 1) : fallback;
const timeLabel = seconds => {
  const value = Number.isFinite(seconds) ? Math.max(0, Math.floor(seconds)) : 0;
  return `${Math.floor(value / 60)}:${String(value % 60).padStart(2, '0')}`;
};

export function createAudioControls({ onEffectsVolume, onVoiceVolume = () => {}, onMixChange = () => {}, prefsKey = PREFS_KEY }) {
  const el = id => document.getElementById(id);
  let saved = {};
  try { saved = JSON.parse(localStorage.getItem(prefsKey) || '{}') || {}; } catch {}
  const settings = {
    music: level(saved.music, 0.25), effects: level(saved.effects, 0.6),
    voice: level(saved.voice, 0.75), loop: saved.loop !== false, duck: saved.duck !== false,
  };
  const music = new Audio();
  music.preload = 'metadata';
  let tracks = [];
  let trackIndex = -1;
  let currentVoice = null;
  let voiceSpeaking = false;
  let muted = saved.muted === true;
  let playRequest = 0;


  function save() {
    try { localStorage.setItem(prefsKey, JSON.stringify(getMix())); } catch {}
  }

  function getMix() { return { ...settings, muted }; }

  function applyMix(mix) {
    if (!mix || typeof mix !== 'object') return;
    for (const name of ['music', 'effects', 'voice']) {
      if (typeof mix[name] === 'number' && Number.isFinite(mix[name])) settings[name] = clamp(mix[name], 0, 1);
    }
    for (const name of ['loop', 'duck']) if (typeof mix[name] === 'boolean') settings[name] = mix[name];
    if (typeof mix.muted === 'boolean') muted = mix.muted;
    for (const [name, id] of [['music', 'musicVolume'], ['effects', 'effectsVolume'], ['voice', 'commentaryVolume']]) {
      el(id).value = Math.round(settings[name] * 100);
      el(`${id}Value`).textContent = `${Math.round(settings[name] * 100)}%`;
    }
    el('musicLoop').checked = settings.loop; el('musicDuck').checked = settings.duck;
    applyVolumes(); save();
  }

  function applyVolumes() {
    music.volume = muted ? 0 : settings.music * (settings.duck && voiceSpeaking ? 0.25 : 1);
    if (currentVoice) currentVoice.volume = muted ? 0 : settings.voice;
    onEffectsVolume(muted ? 0 : settings.effects);
    onVoiceVolume(muted ? 0 : settings.voice);
    el('masterMuteBtn').textContent = muted ? 'Remete tout son' : 'Koupe tout son';
    el('masterMuteBtn').setAttribute('aria-pressed', String(muted));
  }

  for (const [name, id] of [['music', 'musicVolume'], ['effects', 'effectsVolume'], ['voice', 'commentaryVolume']]) {
    el(id).value = Math.round(settings[name] * 100);
    el(`${id}Value`).textContent = `${Math.round(settings[name] * 100)}%`;
    el(id).addEventListener('input', event => {
      settings[name] = clamp(Number(event.target.value), 0, 100) / 100;
      el(`${id}Value`).textContent = `${Math.round(settings[name] * 100)}%`;
      applyVolumes(); save(); onMixChange(getMix());
    });
  }
  for (const [name, id] of [['loop', 'musicLoop'], ['duck', 'musicDuck']]) {
    el(id).checked = settings[name];
    el(id).addEventListener('change', event => {
      settings[name] = event.target.checked;
      applyVolumes(); save(); onMixChange(getMix());
    });
  }
  el('masterMuteBtn').addEventListener('click', () => { muted = !muted; applyVolumes(); save(); onMixChange(getMix()); });

  function updateMusic() {
    const duration = Number.isFinite(music.duration) ? music.duration : 0;
    el('musicSeek').max = duration || 1;
    el('musicSeek').value = duration ? music.currentTime : 0;
    el('musicSeek').disabled = duration <= 0;
    el('musicTime').textContent = `${timeLabel(music.currentTime)} / ${timeLabel(duration)}`;
    el('musicPlayBtn').textContent = music.paused ? '▶ Jwe' : 'Ⅱ Poz';
    el('musicPlayBtn').disabled = tracks.length === 0;
    for (const id of ['musicPrevBtn', 'musicNextBtn', 'musicStopBtn', 'musicBackBtn', 'musicForwardBtn']) {
      el(id).disabled = tracks.length === 0;
    }
  }

  async function playMusic() {
    if (!tracks.length) return;
    const request = ++playRequest;
    try {
      await music.play();
      if (request !== playRequest) return;
      el('musicStatus').textContent = 'Mizik la ap jwe';
    } catch (error) {
      if (request !== playRequest || error.name === 'AbortError') return;
      el('musicStatus').textContent = 'Klike Jwe pou rekòmanse, oswa chwazi yon lòt fichye son.';
    }
    updateMusic();
  }

  function selectTrack(index, autoplay = false) {
    if (!tracks.length) return;
    ++playRequest;
    music.pause();
    trackIndex = (index + tracks.length) % tracks.length;
    music.src = tracks[trackIndex].url;
    music.load();
    el('musicTrackName').textContent = tracks[trackIndex].name;
    el('musicPlaylist').value = String(trackIndex);
    el('musicStatus').textContent = 'Pare pou jwe';
    updateMusic();
    if (autoplay) playMusic();
  }

  el('musicFiles').addEventListener('change', event => {
    const files = Array.from(event.target.files || []);
    if (!files.length) return;
    ++playRequest; music.pause(); music.removeAttribute('src'); music.load();
    tracks.forEach(track => URL.revokeObjectURL(track.url));
    tracks = files.map(file => ({ name: file.name, url: URL.createObjectURL(file) }));
    el('musicPlaylist').replaceChildren(...tracks.map((track, index) => {
      const option = document.createElement('option');
      option.value = String(index); option.textContent = `${index + 1}. ${track.name}`;
      return option;
    }));
    selectTrack(0);
  });
  el('musicPlaylist').addEventListener('change', event => selectTrack(Number(event.target.value), !music.paused));
  el('musicPlayBtn').addEventListener('click', () => {
    if (music.paused) playMusic();
    else { ++playRequest; music.pause(); el('musicStatus').textContent = 'Mizik la sou poz'; }
  });
  el('musicStopBtn').addEventListener('click', () => {
    ++playRequest; music.pause(); if (Number.isFinite(music.duration)) music.currentTime = 0;
    el('musicStatus').textContent = 'Mizik la kanpe'; updateMusic();
  });
  el('musicPrevBtn').addEventListener('click', () => selectTrack(trackIndex - 1, !music.paused));
  el('musicNextBtn').addEventListener('click', () => selectTrack(trackIndex + 1, !music.paused));
  function seekMusic(seconds) {
    if (Number.isFinite(music.duration) && music.duration > 0) music.currentTime = clamp(seconds, 0, music.duration);
    updateMusic();
  }
  el('musicBackBtn').addEventListener('click', () => seekMusic(music.currentTime - 10));
  el('musicForwardBtn').addEventListener('click', () => seekMusic(music.currentTime + 10));
  el('musicSeek').addEventListener('input', event => seekMusic(Number(event.target.value)));
  for (const event of ['loadedmetadata', 'durationchange', 'timeupdate', 'play', 'pause', 'emptied']) music.addEventListener(event, updateMusic);
  music.addEventListener('ended', () => {
    if (trackIndex + 1 < tracks.length || settings.loop) selectTrack(trackIndex + 1, true);
    else { el('musicStatus').textContent = 'Lis mizik la fini'; updateMusic(); }
  });
  music.addEventListener('error', () => {
    if (tracks.length) el('musicStatus').textContent = 'Fichye sa a pa ka jwe. Chwazi yon lòt fichye son.';
    updateMusic();
  });

  window.addEventListener('beforeunload', () => {
    music.pause(); tracks.forEach(track => URL.revokeObjectURL(track.url));
  });

  applyVolumes(); updateMusic();
  return {
    getMix, applyMix,
    get voiceVolume() { return muted ? 0 : settings.voice; },
    setVoiceSpeaking(value) { voiceSpeaking = Boolean(value); applyVolumes(); },
    attachVoiceAudio(audio) {
      currentVoice = audio;
      const stopDucking = () => {
        if (currentVoice !== audio) return;
        voiceSpeaking = false; applyVolumes();
      };
      audio.addEventListener('playing', () => {
        if (currentVoice !== audio) return;
        voiceSpeaking = true; applyVolumes();
      });
      for (const event of ['pause', 'ended', 'error']) audio.addEventListener(event, stopDucking);
      applyVolumes();
    },
    releaseVoiceAudio(audio) {
      if (currentVoice !== audio) return;
      currentVoice = null; voiceSpeaking = false; applyVolumes();
    },
  };
}
