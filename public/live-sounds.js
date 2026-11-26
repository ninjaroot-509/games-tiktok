// Original procedural Sumo sounds, shared with FunClass.
export function createLiveSounds({ volume = 0.6, intensity = 0.35, requireUnlock = false } = {}) {
  let audioCtx = null, sfxOutput = null, effectsVolume = volume;
  const SOUND_VOLUME = intensity;
  function ensureAudio() {
    if (!audioCtx) {
      const Context = window.AudioContext || window.webkitAudioContext;
      if (!Context) throw new Error('Son pa disponib nan navigatè sa a.');
      audioCtx = new Context();
      sfxOutput = audioCtx.createGain();
      sfxOutput.gain.value = effectsVolume;
      sfxOutput.connect(audioCtx.destination);
    }
    if (audioCtx.state === 'suspended') audioCtx.resume().catch(() => {});
    return audioCtx;
  }
const tones = {
  punch() {
    const ctx = ensureAudio();
    // Short punchy noise burst
    const dur = 0.12;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    const noise = ctx.createOscillator();
    osc.type = 'sawtooth'; osc.frequency.setValueAtTime(200, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(80, ctx.currentTime + dur);
    noise.type = 'square'; noise.frequency.setValueAtTime(400, ctx.currentTime);
    noise.frequency.exponentialRampToValueAtTime(50, ctx.currentTime + dur);
    gain.gain.setValueAtTime(SOUND_VOLUME * 0.8, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + dur);
    osc.connect(gain); noise.connect(gain); gain.connect(sfxOutput);
    osc.start(); noise.start();
    osc.stop(ctx.currentTime + dur); noise.stop(ctx.currentTime + dur);
  },

  hit() {
    const ctx = ensureAudio();
    // Meaty impact — low thud + crunch
    const dur = 0.2;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine'; osc.frequency.setValueAtTime(120, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(40, ctx.currentTime + dur);
    gain.gain.setValueAtTime(SOUND_VOLUME, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + dur);
    osc.connect(gain); gain.connect(sfxOutput);
    osc.start(); osc.stop(ctx.currentTime + dur);
    // Crunch layer
    const buf = ctx.createBuffer(1, ctx.sampleRate * 0.08, ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / data.length, 2);
    const src = ctx.createBufferSource();
    const g2 = ctx.createGain();
    src.buffer = buf; g2.gain.value = SOUND_VOLUME * 0.5;
    src.connect(g2); g2.connect(sfxOutput);
    src.start();
  },

  dodge() {
    const ctx = ensureAudio();
    // Quick whoosh
    const dur = 0.18;
    const buf = ctx.createBuffer(1, ctx.sampleRate * dur, ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < data.length; i++) {
      const t = i / data.length;
      data[i] = (Math.random() * 2 - 1) * Math.sin(t * Math.PI) * 0.4;
    }
    const src = ctx.createBufferSource();
    const filter = ctx.createBiquadFilter();
    const gain = ctx.createGain();
    src.buffer = buf;
    filter.type = 'bandpass'; filter.frequency.setValueAtTime(2000, ctx.currentTime);
    filter.frequency.exponentialRampToValueAtTime(500, ctx.currentTime + dur);
    filter.Q.value = 2;
    gain.gain.value = SOUND_VOLUME * 0.6;
    src.connect(filter); filter.connect(gain); gain.connect(sfxOutput);
    src.start();
  },

  eliminate() {
    const ctx = ensureAudio();
    // Falling + splash
    const dur = 0.6;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine'; osc.frequency.setValueAtTime(400, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(60, ctx.currentTime + dur);
    gain.gain.setValueAtTime(SOUND_VOLUME * 0.7, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + dur);
    osc.connect(gain); gain.connect(sfxOutput);
    osc.start(); osc.stop(ctx.currentTime + dur);
    // Splash noise
    setTimeout(() => {
      const buf = ctx.createBuffer(1, ctx.sampleRate * 0.3, ctx.sampleRate);
      const data = buf.getChannelData(0);
      for (let i = 0; i < data.length; i++) {
        const t = i / data.length;
        data[i] = (Math.random() * 2 - 1) * (1 - t) * 0.5;
      }
      const src = ctx.createBufferSource();
      const g = ctx.createGain(); g.gain.value = SOUND_VOLUME * 0.4;
      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass'; filter.frequency.value = 1500;
      src.buffer = buf; src.connect(filter); filter.connect(g); g.connect(sfxOutput);
      src.start();
    }, 300);
  },

  countdown() {
    const ctx = ensureAudio();
    // Quiet tick with a smooth attack and release to avoid clicks.
    const t = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine'; osc.frequency.value = 660;
    gain.gain.setValueAtTime(0, t);
    gain.gain.linearRampToValueAtTime(SOUND_VOLUME * 0.12, t + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.12);
    gain.gain.linearRampToValueAtTime(0, t + 0.14);
    osc.connect(gain); gain.connect(sfxOutput);
    osc.start(t); osc.stop(t + 0.15);
  },

  fight() {
    const ctx = ensureAudio();
    // One gentle chime instead of three harsh, overlapping sawtooth tones.
    const t = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine'; osc.frequency.value = 523.25;
    gain.gain.setValueAtTime(0, t);
    gain.gain.linearRampToValueAtTime(SOUND_VOLUME * 0.18, t + 0.025);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.24);
    gain.gain.linearRampToValueAtTime(0, t + 0.27);
    osc.connect(gain); gain.connect(sfxOutput);
    osc.start(t); osc.stop(t + 0.28);
  },

  win() {
    const ctx = ensureAudio();
    // Victory fanfare — ascending notes
    const notes = [523, 659, 784, 1047];
    notes.forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      const t = ctx.currentTime + i * 0.15;
      osc.type = 'triangle'; osc.frequency.value = freq;
      gain.gain.setValueAtTime(0, t);
      gain.gain.linearRampToValueAtTime(SOUND_VOLUME * 0.4, t + 0.05);
      gain.gain.exponentialRampToValueAtTime(0.01, t + 0.3);
      osc.connect(gain); gain.connect(sfxOutput);
      osc.start(t); osc.stop(t + 0.3);
    });
  },

  giftSmall() {
    const ctx = ensureAudio();
    // Quick power-up ding
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle'; osc.frequency.setValueAtTime(600, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(1200, ctx.currentTime + 0.15);
    gain.gain.setValueAtTime(SOUND_VOLUME * 0.5, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.25);
    osc.connect(gain); gain.connect(sfxOutput);
    osc.start(); osc.stop(ctx.currentTime + 0.25);
  },

  giftMedium() {
    const ctx = ensureAudio();
    // Charge-up slam
    const dur = 0.35;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sawtooth'; osc.frequency.setValueAtTime(200, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(800, ctx.currentTime + dur * 0.6);
    osc.frequency.exponentialRampToValueAtTime(100, ctx.currentTime + dur);
    gain.gain.setValueAtTime(SOUND_VOLUME * 0.5, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + dur);
    osc.connect(gain); gain.connect(sfxOutput);
    osc.start(); osc.stop(ctx.currentTime + dur);
  },

  giftBig() {
    const ctx = ensureAudio();
    // Explosive shockwave
    const dur = 0.5;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sawtooth'; osc.frequency.setValueAtTime(600, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(30, ctx.currentTime + dur);
    gain.gain.setValueAtTime(SOUND_VOLUME, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + dur);
    osc.connect(gain); gain.connect(sfxOutput);
    osc.start(); osc.stop(ctx.currentTime + dur);
    // Sub bass boom
    const sub = ctx.createOscillator();
    const sg = ctx.createGain();
    sub.type = 'sine'; sub.frequency.value = 50;
    sg.gain.setValueAtTime(SOUND_VOLUME * 0.8, ctx.currentTime);
    sg.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.4);
    sub.connect(sg); sg.connect(sfxOutput);
    sub.start(); sub.stop(ctx.currentTime + 0.4);
  },

  giftVIP() {
    const ctx = ensureAudio();
    // Epic meteor — rising sweep into explosion
    const dur = 0.8;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sawtooth'; osc.frequency.setValueAtTime(100, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(2000, ctx.currentTime + dur * 0.5);
    osc.frequency.exponentialRampToValueAtTime(40, ctx.currentTime + dur);
    gain.gain.setValueAtTime(SOUND_VOLUME * 0.3, ctx.currentTime);
    gain.gain.linearRampToValueAtTime(SOUND_VOLUME, ctx.currentTime + dur * 0.5);
    gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + dur);
    osc.connect(gain); gain.connect(sfxOutput);
    osc.start(); osc.stop(ctx.currentTime + dur);
    // Explosion noise
    const buf = ctx.createBuffer(1, ctx.sampleRate * 0.5, ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < data.length; i++) {
      const t = i / data.length;
      data[i] = (Math.random() * 2 - 1) * Math.pow(1 - t, 1.5);
    }
    const src = ctx.createBufferSource();
    const g2 = ctx.createGain(); g2.gain.value = SOUND_VOLUME * 0.6;
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass'; filter.frequency.value = 2000;
    src.buffer = buf;
    src.connect(filter); filter.connect(g2); g2.connect(sfxOutput);
    src.start(ctx.currentTime + dur * 0.4);
  },

  shrinkWarning() {
    const ctx = ensureAudio();
    // Pulsing alarm tone
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'square'; osc.frequency.value = 440;
    gain.gain.setValueAtTime(SOUND_VOLUME * 0.2, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.1);
    osc.connect(gain); gain.connect(sfxOutput);
    osc.start(); osc.stop(ctx.currentTime + 0.1);
  },

  join() {
    const ctx = ensureAudio();
    // Welcome chime — two quick ascending notes
    [660, 880].forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      const t = ctx.currentTime + i * 0.1;
      osc.type = 'triangle'; osc.frequency.value = freq;
      gain.gain.setValueAtTime(SOUND_VOLUME * 0.3, t);
      gain.gain.exponentialRampToValueAtTime(0.01, t + 0.15);
      osc.connect(gain); gain.connect(sfxOutput);
      osc.start(t); osc.stop(t + 0.15);
    });
  },
};


  tones.applause = () => {
    const ctx = ensureAudio();
    const duration = 0.055;
    const buffer = ctx.createBuffer(1, Math.ceil(ctx.sampleRate * duration), ctx.sampleRate);
    const samples = buffer.getChannelData(0);
    for (let i = 0; i < samples.length; i++) {
      const t = i / samples.length;
      samples[i] = (Math.random() * 2 - 1) * Math.sin(Math.PI * t) * Math.exp(-6 * t);
    }
    for (let i = 0; i < 12; i++) {
      const source = ctx.createBufferSource(), filter = ctx.createBiquadFilter(), gain = ctx.createGain();
      source.buffer = buffer; filter.type = 'bandpass'; filter.frequency.value = 1300 + i % 3 * 250; filter.Q.value = 0.7;
      gain.gain.value = SOUND_VOLUME * 0.32;
      source.connect(filter); filter.connect(gain); gain.connect(sfxOutput);
      source.start(ctx.currentTime + i * 0.105 + i % 2 * 0.035);
    }
  };

  const sfx = Object.fromEntries(Object.entries(tones).map(([name, play]) => [name, () => {
    if (effectsVolume <= 0 || (requireUnlock && audioCtx?.state !== 'running')) return;
    try { play(); } catch { /* Unsupported/blocked audio does not interrupt gameplay. */ }
  }]));
  return {
    sfx,
    async unlock() {
      try {
        const context = ensureAudio();
        if (context.state === 'suspended') await context.resume();
        return context.state === 'running';
      } catch { return false; }
    },
    get unlocked() { return audioCtx?.state === 'running'; },
    setVolume(value) {
      effectsVolume = Math.min(1, Math.max(0, Number(value) || 0));
      if (sfxOutput) sfxOutput.gain.setTargetAtTime(effectsVolume, audioCtx.currentTime, 0.02);
    },
  };
}
