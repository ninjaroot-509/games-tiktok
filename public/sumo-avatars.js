// Shared avatar assets and animation mappings used by Sumo and FunClass.
export const SUMO_AVATARS = [
  {
    id: 'DJT',
    path: '/sumo-assets/characters/DJT/DJT_Merged_Animations.glb',
    animMap: {
      'Face_Punch_Reaction': 'idle',
      'Walking': 'walk',
      'Running': 'run',
      'Hip_Hop_Dance': 'punch',
      'Charged_Ground_Slam': 'hit',
      'Jump_and_Slam_Back_Down': 'death',
      'Dead': 'dance',
      'Flying_Fist_Kick': 'slam',
      'Roll_Dodge': 'dodge',
      'Block1': 'block',
      '360_Power_Spin_Jump': 'spin',
      'Angry_To_Tantrum_Sit': 'tantrum',
      'Punch_Combo_1': 'kick',
      'Idle_03': 'groundslam',
    },
    animDurations: {
      punch: 2.3, hit: 2.9, death: 3.0, dance: 4.1, slam: 2.8,
      dodge: 1.9, block: 3.5, spin: 3.1, tantrum: 3.5, kick: 4.7, groundslam: 3.0
    }
  },
  {
    id: 'NEO',
    path: '/sumo-assets/characters/NEO/NEO_Merged_Animations.glb',
    animMap: {
      'Idle_10': 'idle',
      'Running': 'walk',
      'Dodge_and_Counter': 'run',
      'Jump_with_Arms_and_Legs_Open': 'punch',
      'Block6': 'hit',
      'Upside_Down_Rope_Hang': 'death',
      'FunnyDancing_01': 'dance',
      'Dive_Down_and_Land_2': 'slam',
      'Double_kick_forward': 'dodge',
      'dying_backwards': 'block',
      'Punch_Combo_5': 'spin',
      'Walking': 'tantrum',
      'Face_Punch_Reaction_2': 'kick',
      'Angry_Ground_Stomp': 'groundslam',
    },
    animDurations: {
      punch: 3.9, hit: 5.6, death: 2.3, dance: 7.8, slam: 2.6,
      dodge: 3.5, block: 1.7, spin: 2.5, tantrum: 1.5, kick: 2.7, groundslam: 3.1
    }
  },
  {
    id: 'VP',
    path: '/sumo-assets/characters/VP/VP_Merged_Animations.glb',
    animMap: {
      'Running': 'idle',
      'Fast_Lightning': 'walk',
      'Crouch_and_Step_Back': 'run',
      'Walking': 'punch',
      'Breakdance_1990': 'hit',
      'Finger_Wag_No': 'death',
      'Ground_Flip_and_Sweep_Up': 'dance',
      'Block5': 'slam',
      'dying_backwards': 'dodge',
      'Block4': 'block',
      'Idle': 'spin',
      'Handstand_Flip': 'tantrum',
      'Backflip': 'kick',
      'Punch_Combo_4': 'groundslam',
    },
    animDurations: {
      punch: 3.8, hit: 2.7, death: 2.3, dance: 10.8, slam: 0.6,
      dodge: 2.2, block: 2.6, spin: 4.0, tantrum: 5.0, kick: 1.6, groundslam: 3.3
    }
  },
  // Future: { id: 'KIM', path: '/sumo-assets/characters/KIM/KIM_Merged.glb', animMap: { ... } },
];
