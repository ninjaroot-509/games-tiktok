import { createAudioControls } from './live-audio.js';

const timeLabel = seconds => {
  const value = Number.isFinite(seconds) ? Math.max(0, Math.floor(seconds)) : 0;
  return `${Math.floor(value / 60)}:${String(value % 60).padStart(2, '0')}`;
};

export function createHostControls({ getGameState, onAction, onConfig, onEffectsVolume, onAnnouncement }) {
  const el = id => document.getElementById(id);
  const audio = createAudioControls({ onEffectsVolume });
  let refreshTimer = 0;
  let tipTimer = 35;
  let tipIndex = 0;
  const tips = [
    'Tapote ekran an pou pouse advèsè yo!',
    'Ekri gòch, dwat oswa dèyè nan kòmantè yo pou eskive!',
    'Pataje live la pou jwenn plis vitès ak pwoteksyon!',
    'Antre nan live la pou parèt nan arèn nan. Ann jwe ansanm!',
  ];
  document.querySelectorAll('[data-host-action]').forEach(button => {
    button.addEventListener('click', () => onAction(button.dataset.hostAction));
  });
  el('gameSeek').addEventListener('input', event => onAction('seek', Number(event.target.value)));
  const configure = () => onConfig({ duration: Number(el('roundDurationSelect').value), minimum: Number(el('minimumPlayersSelect').value) });
  el('roundDurationSelect').addEventListener('change', configure);
  el('minimumPlayersSelect').addEventListener('change', configure);
  el('hostMessageForm').addEventListener('submit', event => {
    event.preventDefault();
    const text = el('hostMessage').value.trim();
    if (text) onAnnouncement(text.slice(0, 120));
  });
  document.querySelectorAll('[data-host-message]').forEach(button => {
    button.addEventListener('click', () => onAnnouncement(button.dataset.hostMessage));
  });
  document.querySelectorAll('[data-panel-toggle]').forEach(button => {
    button.addEventListener('click', () => {
      const panel = el(button.dataset.panelToggle);
      const open = !panel.classList.contains('is-open');
      document.querySelectorAll('.host-panel').forEach(item => item.classList.remove('is-open'));
      document.querySelectorAll('[data-panel-toggle]').forEach(item => item.setAttribute('aria-expanded', 'false'));
      panel.classList.toggle('is-open', open);
      button.setAttribute('aria-expanded', String(open));
    });
  });
  const phases = { WAITING: 'N ap tann jwè', COUNTDOWN: 'Prepare nou', ACTIVE: 'Manch ap jwe', ENDED: 'Rezilta manch lan', INTERMISSION: 'Ti repo' };
  return {
    ...audio,
    update(dt) {
      const state = getGameState();
      if (!state.paused && state.phase === 'ACTIVE' && el('autoTips').checked) {
        tipTimer -= dt;
        if (tipTimer <= 0) { tipTimer = 35; onAnnouncement(tips[tipIndex++ % tips.length]); }
      }
      refreshTimer -= dt;
      if (refreshTimer > 0) return;
      refreshTimer = 0.25;
      el('hostRoundState').textContent = state.paused ? 'Jwèt la sou poz' : phases[state.phase];
      el('hostRoundNumber').textContent = `Manch ${state.round}`;
      el('hostPlayerStats').textContent = `${state.players} jwè · ${state.alive} an jwèt`;
      el('gamePauseBtn').textContent = state.paused ? '▶ Kontinye' : 'Ⅱ Poz jwèt';
      el('gamePauseBtn').setAttribute('aria-pressed', String(state.paused));
      el('gameNextBtn').textContent = state.phase === 'ACTIVE' ? 'Fini manch' : 'Pwochen manch';
      el('gameNextBtn').disabled = state.players < state.minimum;
      const active = state.phase === 'ACTIVE';
      el('gameSeek').disabled = !active;
      el('gameSeek').max = state.duration;
      el('gameSeek').value = active ? state.duration - state.remaining : 0;
      el('gameTime').textContent = active ? `${timeLabel(state.duration - state.remaining)} / ${timeLabel(state.duration)}` : 'Manch lan poko kòmanse';
      for (const id of ['gameBackBtn', 'gameForwardBtn']) el(id).disabled = !active;
    },
  };
}
