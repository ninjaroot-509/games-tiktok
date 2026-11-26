import * as THREE from 'three';
import { SUMO_AVATARS } from '/sumo-avatars.js';

export { SUMO_AVATARS };

const sizePrefsKey = 'funclass-avatar-sizes-v1';
let avatarSizes = {};
try {
  const saved = JSON.parse(localStorage.getItem(sizePrefsKey) || '{}');
  if (saved && typeof saved === 'object' && !Array.isArray(saved)) avatarSizes = saved;
} catch {}

export function getAvatarSize(id) {
  const value = avatarSizes[id];
  return Number.isFinite(value) && value >= 0.5 && value <= 2 ? value : 1;
}

export function saveAvatarSize(id, value) {
  avatarSizes[id] = Math.min(2, Math.max(0.5, value));
  try { localStorage.setItem(sizePrefsKey, JSON.stringify(avatarSizes)); } catch {}
}

export function fitFunclassAvatar(visual, scale = 0.55) {
  visual.updateMatrixWorld(true);
  visual.traverse(node => { if (node.isSkinnedMesh) { node.skeleton.update(); node.computeBoundingBox(); } });
  const bounds = new THREE.Box3().setFromObject(visual);
  const size = bounds.getSize(new THREE.Vector3());
  // Preserve each model's authored dimensions. Never force all avatars to the
  // same height; this factor only places their original units in the classroom.
  const factor = Number.isFinite(scale) && scale > 0 ? scale : 1;
  const fitted = new THREE.Group();
  const alignment = new THREE.Group();
  alignment.scale.setScalar(factor);
  alignment.position.set(-(bounds.min.x + bounds.max.x) / 2 * factor, -bounds.min.y * factor, -(bounds.min.z + bounds.max.z) / 2 * factor);
  alignment.add(visual); fitted.add(alignment);
  fitted.userData.avatarScale = factor;
  fitted.userData.avatarHeight = Number.isFinite(size.y) && size.y > 0 ? size.y * factor : 1.4;
  return fitted;
}

// These avatars use their own Sumo clips, rather than incompatible UAL tracks.
export function installSumoPlayback(player, config, clips) {
  player.isMeshy = true;
  player.nativeActions = {};
  player.bindPose = [];
  player.model.traverse(node => {
    if (node.isBone) player.bindPose.push({ node, position: node.position.clone(), quaternion: node.quaternion.clone(), scale: node.scale.clone() });
  });
  for (const clip of clips) {
    // Some exported clips resize the rig (notably VP's Running / idle clip).
    // Keep the source files intact and lock proportions for FunClass only.
    const stableClip = clip.clone();
    stableClip.tracks = stableClip.tracks.filter(track => !track.name.endsWith('.scale'));
    const action = player.mixer.clipAction(stableClip);
    player.nativeActions[clip.name] = action;
    const key = config.animMap[clip.name];
    if (key) player.animations[key] = action;
  }
  const restorePose = () => {
    player.mixer.stopAllAction();
    for (const rest of player.bindPose) {
      rest.node.position.copy(rest.position);
      rest.node.quaternion.copy(rest.quaternion);
      rest.node.scale.copy(rest.scale);
    }
  };
  player.playNative = (name, loop = true) => {
    const action = player.nativeActions[name] || player.animations[name];
    if (!action) return false;
    restorePose();
    action.reset().setLoop(loop ? THREE.LoopRepeat : THREE.LoopOnce, loop ? Infinity : 1);
    action.clampWhenFinished = !loop;
    action.play();
    return true;
  };
  player.sitNative = () => {
    restorePose();
    // Static seated pose; all moving actions retain the original native rig.
    for (const name of ['LeftUpLeg', 'RightUpLeg']) player.boneMap[name]?.rotateX(-Math.PI / 2);
    for (const name of ['LeftLeg', 'RightLeg']) player.boneMap[name]?.rotateX(Math.PI / 2);
    if (player.hipsBone) {
      const units = player.hipsBone.parent.getWorldScale(new THREE.Vector3()).y;
      player.hipsBone.position.y -= player.avatarHeight * player.model.scale.y * 0.16 / Math.max(units, 0.000001);
    }
    player.model.updateMatrixWorld(true);
  };
  Object.defineProperty(player, 'ualPlayback', {
    configurable: true,
    get() { return null; },
    set(playback) {
      const name = playback?.clip?.name || '';
      if (!playback || /Sitting_(?:Enter|Exit|Idle|Talking)/.test(name)) {
        player.sitNative();
        if (/Sitting_(?:Enter|Idle)/.test(name)) player.currentAnim = 'sitting';
        return;
      }
      const key = /Dance/.test(name) ? 'dance' : /Death/.test(name) ? 'death'
        : /Hit/.test(name) ? 'hit' : /Run|Jog|Sprint/.test(name) ? 'run'
        : /Walk/.test(name) ? 'walk' : /Punch|Sword|Melee|Spell/.test(name) ? 'punch'
        : /Block|Shield/.test(name) ? 'block' : /Jump/.test(name) ? 'slam' : 'idle';
      player.playNative(key, playback.loop);
    },
  });
  player.sitNative();
  player.currentAnim = 'sitting';
}
