import * as THREE from 'three';

export function installFunclassHost(api) {
  const el = id => document.getElementById(id);
  let selectedId = '', focusedId = null, refreshIn = 0, signature = '';
  let savedView = null;
  const focusOffset = new THREE.Vector3();
  const target = new THREE.Vector3();
  const home = { position: api.camera.position.clone(), target: api.controls.target.clone() };
  const status = text => { el('hostActionStatus').textContent = text; };
  const selected = () => api.seated.get(selectedId);
  function wide() {
    const view = savedView || home;
    api.camera.position.copy(view.position); api.controls.target.copy(view.target);
    focusedId = null; savedView = null;
    api.controls.update();
    el('focusPlayerBtn').textContent = 'Suiv jwè a';
  }
  function focus(id) {
    const player = api.seated.get(id);
    if (!player) return status('Jwè sa a poko gen yon plas vizib nan klas la.');
    selectedId = id;
    if (focusedId === id) { wide(); status('Kamera retounen sou tout klas la.'); return; }
    if (!focusedId) savedView = { position: api.camera.position.clone(), target: api.controls.target.clone() };
    focusOffset.copy(api.camera.position).sub(api.controls.target).normalize();
    focusOffset.y = Math.max(0.35, focusOffset.y); focusOffset.normalize();
    focusedId = id;
    el('focusedPlayerSelect').value = id;
    el('focusPlayerBtn').textContent = 'Sispann suiv';
    refreshAnimations();
    status(`Kamera ap suiv ${player.nickname}.`);
  }
  function options(select, entries, chosen) {
    select.replaceChildren(...entries.map(([value, label, disabled = false]) => Object.assign(document.createElement('option'), { value, textContent: label, disabled })));
    if (entries.some(([value]) => value === chosen)) select.value = chosen;
  }
  function refreshAnimations() {
    const player = selected();
    options(el('nativeAnimationSelect'), player ? api.animations(player).map(name => [name, api.animationLabel(name)]) : [['', 'Chwazi yon elèv']], '');
    if (player) el('playerAvatarSelect').value = player.className;
    const scale = Math.round((player?.model.scale.x || 1) * 100);
    el('playerAvatarScale').value = scale; el('playerAvatarScaleValue').textContent = `${scale}%`;
  }
  function motion(name, native = false) {
    const player = selected();
    if (!player) return status('Chwazi yon elèv ki gen yon plas vizib anvan.');
    const seconds = Math.min(60, Math.max(1, Number(el('hostAnimationDuration').value) || 8));
    const response = api.motion(player, name, seconds, el('hostAnimationLoop').checked, native);
    status(response || `${player.nickname}: ${native ? api.animationLabel(name) : api.motionLabels[name] || name}.`);
  }
  document.querySelectorAll('[data-panel-toggle]').forEach(button => button.addEventListener('click', () => {
    const panel = el(button.dataset.panelToggle), open = !panel.classList.contains('is-open');
    document.querySelectorAll('.host-panel').forEach(item => item.classList.remove('is-open'));
    document.querySelectorAll('[data-panel-toggle]').forEach(item => item.setAttribute('aria-expanded', 'false'));
    panel.classList.toggle('is-open', open); button.setAttribute('aria-expanded', String(open));
  }));
  document.querySelectorAll('[data-shortcut]').forEach(button => button.addEventListener('click', () => api.shortcut(button.dataset.shortcut)));
  document.querySelectorAll('[data-fun-action]').forEach(button => button.addEventListener('click', () => {
    if (!api.ready()) return status('Avatar yo poko fin chaje.');
    api.quizAction(button.dataset.funAction);
  }));
  document.querySelectorAll('[data-motion]').forEach(button => button.addEventListener('click', () => motion(button.dataset.motion)));
  el('quizPauseBtn').addEventListener('click', api.toggleQuizPause);
  el('questionDurationInput').addEventListener('change', () => {
    const duration = Math.min(120, Math.max(5, Math.round(Number(el('questionDurationInput').value) || 15)));
    el('questionDurationInput').value = duration; api.setQuestionDuration(duration);
  });
  el('avatarPool').addEventListener('change', () => api.setAvatarPool(el('avatarPool').value));
  el('focusedPlayerSelect').addEventListener('change', () => {
    selectedId = el('focusedPlayerSelect').value;
    refreshAnimations();
    if (focusedId && selectedId && focusedId !== selectedId) focus(selectedId);
    else if (!selectedId) wide();
  });
  el('focusPlayerBtn').addEventListener('click', () => focus(selectedId));
  el('wideCameraBtn').addEventListener('click', () => { wide(); status('Tout klas la vizib.'); });
  el('playNativeAnimationBtn').addEventListener('click', () => motion(el('nativeAnimationSelect').value, true));
  el('stopPlayerAnimationBtn').addEventListener('click', () => motion('sit'));
  el('applyPlayerAvatarBtn').addEventListener('click', () => {
    const message = api.changeAvatar(selectedId, el('playerAvatarSelect').value);
    status(message || 'Avatar la chanje.'); refreshAnimations();
  });
  el('playerAvatarScale').addEventListener('input', () => {
    const value = Number(el('playerAvatarScale').value);
    el('playerAvatarScaleValue').textContent = `${value}%`;
    api.setPlayerScale(selectedId, value / 100);
  });
  el('resetAvatarSizeBtn').addEventListener('click', () => {
    api.setPlayerScale(selectedId, 1); refreshAnimations();
  });
  document.querySelectorAll('[data-camera]').forEach(button => button.addEventListener('click', () => {
    const direction = button.dataset.camera;
    if (focusedId) wide();
    const offset = new THREE.Vector3(direction === 'left' ? -0.4 : direction === 'right' ? 0.4 : 0, direction === 'up' ? 0.4 : direction === 'down' ? -0.4 : 0, 0);
    api.camera.position.add(offset); api.controls.target.add(offset); api.controls.update();
  }));
  el('spawnEveryAvatarBtn').addEventListener('click', () => {
    if (!api.ready()) return status('Avatar yo poko fin chaje.');
    for (const avatar of api.avatars()) api.spawn(avatar.id);
  });
  el('hideFunControlsBtn').addEventListener('click', () => document.body.classList.add('capture'));
  el('showLeaderboard').addEventListener('change', () => { el('leaderboard').hidden = !el('showLeaderboard').checked; });
  el('showNotifications').addEventListener('change', () => { el('notifications').hidden = !el('showNotifications').checked; });
  const captureUrl = new URL(location.href); captureUrl.searchParams.set('view', 'capture');
  el('funCaptureLink').href = captureUrl.href;
  if (new URLSearchParams(location.search).get('view') === 'capture') document.body.classList.add('capture');
  const placeLeaderboard = () => { el('leaderboard').style.top = `${el('quizHUD').offsetTop + el('quizHUD').offsetHeight + 8}px`; };
  new ResizeObserver(placeLeaderboard).observe(el('quizHUD'));
  placeLeaderboard();
  // A click selects a 3D avatar; dragging still rotates the camera normally.
  let pointerStart = null;
  api.canvas.addEventListener('pointerdown', event => { pointerStart = { x: event.clientX, y: event.clientY }; });
  api.canvas.addEventListener('pointermove', event => {
    if (pointerStart && Math.hypot(event.clientX - pointerStart.x, event.clientY - pointerStart.y) > 6 && focusedId) {
      focusedId = null; savedView = null; el('focusPlayerBtn').textContent = 'Suiv jwè a';
    }
  });
  api.canvas.addEventListener('pointerup', event => {
    if (!pointerStart || Math.hypot(event.clientX - pointerStart.x, event.clientY - pointerStart.y) > 6) return;
    pointerStart = null;
    const bounds = api.canvas.getBoundingClientRect();
    const pointer = new THREE.Vector2((event.clientX - bounds.left) / bounds.width * 2 - 1, -(event.clientY - bounds.top) / bounds.height * 2 + 1);
    const ray = new THREE.Raycaster(); ray.setFromCamera(pointer, api.camera);
    const hits = ray.intersectObjects([...api.seated.values()].map(player => player.model), true);
    for (const hit of hits) {
      let object = hit.object;
      while (object && !object.userData.funclassPlayerId) object = object.parent;
      if (object) { focus(object.userData.funclassPlayerId); break; }
    }
  });
  return {
    focus,
    get focusedId() { return focusedId; },
    update(dt) {
      const player = api.seated.get(focusedId);
      if (focusedId && !player) wide();
      if (player) {
        player.model.getWorldPosition(target); target.y += player.avatarHeight * player.model.scale.y * 0.55;
        const distance = Number(el('focusDistance').value);
        const smooth = 1 - Math.exp(-6 * dt);
        api.controls.target.lerp(target, smooth);
        api.camera.position.lerp(target.clone().addScaledVector(focusOffset, distance), smooth);
        api.controls.update();
      }
      refreshIn -= dt; if (refreshIn > 0) return; refreshIn = 0.5;
      const state = api.state();
      if (selectedId && !api.players.has(selectedId)) selectedId = '';
      el('hostQuizPhase').textContent = state.paused ? 'Kesyon yo sou poz' : state.fighting ? 'Gwo batay ap fèt' : { active: 'Reponn kesyon an', reveal: 'Bon repons lan', pause: 'Pwochen kesyon' }[state.phase];
      el('hostClassStats').textContent = `${api.players.size} patisipan · ${api.seated.size} chita · Kesyon ${state.question}`;
      el('quizPauseBtn').textContent = state.paused ? '▶ Kontinye kesyon' : 'Ⅱ Poz kesyon';
      el('autoModeBtn').setAttribute('aria-pressed', String(state.auto));
      const avatars = api.avatars();
      el('avatarLoadingStatus').textContent = api.ready() ? `${avatars.length} avatar pare` : 'Ap chaje avatar yo…';
      const nextSignature = avatars.map(a => a.id).join(',') + '|' + [...api.players.values()].map(p => `${p.uniqueId}:${p.nickname}:${api.seated.has(p.uniqueId)}`).join(',');
      if (signature === nextSignature) return; signature = nextSignature;
      options(el('focusedPlayerSelect'), [['', 'Chwazi yon elèv'], ...[...api.players.values()].map(p => [p.uniqueId, `${p.nickname}${api.seated.has(p.uniqueId) ? '' : ' · ap tann plas'}`, !api.seated.has(p.uniqueId)])], selectedId);
      options(el('playerAvatarSelect'), avatars.map(a => [a.id, a.label]), selected()?.className);
      el('avatarButtons').replaceChildren(...avatars.map(avatar => {
        const button = document.createElement('button'); button.className = 'host-btn'; button.textContent = avatar.label;
        button.addEventListener('click', () => { if (api.ready()) api.spawn(avatar.id); });
        return button;
      }));
      refreshAnimations();
    },
  };
}
