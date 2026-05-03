export const CHAPTERS = [
  {
    id: 1,
    title: 'The Uneasy Dream',
    subtitle: 'A strange vision troubles the ThunderClan leader...',
    setting: 'thunderclan-camp',
    timeOfDay: 'night',
    objectives: [
      { id: 'talk_cinderpelt', type: 'talk', targetId: 'cinderpelt', label: 'Tell Cinderpelt about your dream' },
    ],
    npcs: [
      { id: 'cinderpelt', name: 'Cinderpelt', sprite: 'cinderpelt', x: 520, y: 220, dialogueId: 'ch1_cinderpelt' },
      { id: 'sandstorm',  name: 'Sandstorm',  sprite: 'sandstorm',  x: 200, y: 300, dialogueId: 'ch1_sandstorm' },
    ],
    adversaries: [
      { id: 'cloudpaw_ch1', name: 'Cloudpaw', sprite: 'cloudpaw',
        waypoints: [{ x: 580, y: 150 }, { x: 660, y: 340 }, { x: 530, y: 430 }] },
    ],
    exitZone: { x: 720, y: 260, w: 60, h: 60, label: 'Return to den' },
  },
  {
    id: 2,
    title: 'Dawn Patrol',
    subtitle: 'The Clan must be fed. Hunting will clear your mind...',
    setting: 'forest',
    timeOfDay: 'dawn',
    objectives: [
      { id: 'hunt_prey',    type: 'collect', itemId: 'prey', count: 3, label: 'Hunt 3 pieces of prey' },
      { id: 'return_pile',  type: 'zone', zoneId: 'freshkill',          label: 'Return prey to the fresh-kill pile' },
    ],
    npcs: [
      { id: 'sandstorm', name: 'Sandstorm', sprite: 'sandstorm', x: 160, y: 200, dialogueId: 'ch2_sandstorm' },
    ],
    prey: [
      { x: 320, y: 160, type: 'mouse' },
      { x: 500, y: 280, type: 'vole' },
      { x: 240, y: 380, type: 'sparrow' },
      { x: 600, y: 160, type: 'mouse' },
    ],
    zones: [{ id: 'freshkill', x: 80, y: 300, w: 80, h: 60, label: 'Fresh-kill pile' }],
    adversaries: [
      { id: 'rogue_thief', name: 'Rogue', sprite: 'rogue',
        waypoints: [{ x: 550, y: 190 }, { x: 360, y: 310 }, { x: 480, y: 390 }] },
    ],
    exitZone: { x: 700, y: 380, w: 60, h: 60, label: 'Head back to camp' },
  },
  {
    id: 3,
    title: 'Whispers at the Gathering',
    subtitle: 'All four Clans meet under the full moon at Fourtrees...',
    setting: 'fourtrees',
    timeOfDay: 'night',
    objectives: [
      { id: 'talk_tallstar',    type: 'talk', targetId: 'tallstar',    label: 'Speak with Tallstar of WindClan' },
      { id: 'talk_blackstar',   type: 'talk', targetId: 'blackstar',   label: 'Speak with Blackstar of ShadowClan' },
      { id: 'talk_leopardstar', type: 'talk', targetId: 'leopardstar', label: 'Speak with Leopardstar of RiverClan' },
    ],
    npcs: [
      { id: 'tallstar',    name: 'Tallstar',    sprite: 'tallstar',    x: 200, y: 200, dialogueId: 'ch3_tallstar' },
      { id: 'blackstar',   name: 'Blackstar',   sprite: 'blackstar',   x: 480, y: 180, dialogueId: 'ch3_blackstar' },
      { id: 'leopardstar', name: 'Leopardstar', sprite: 'leopardstar', x: 560, y: 320, dialogueId: 'ch3_leopardstar' },
      { id: 'sandstorm',   name: 'Sandstorm',   sprite: 'sandstorm',   x: 300, y: 360, dialogueId: 'ch3_sandstorm' },
    ],
    adversaries: [
      { id: 'hostile_warrior', name: 'Hostile Warrior', sprite: 'shadowclan_patrol',
        waypoints: [{ x: 520, y: 110 }, { x: 640, y: 260 }, { x: 560, y: 400 }] },
    ],
    exitZone: { x: 680, y: 420, w: 60, h: 60, label: 'Return to camp' },
  },
  {
    id: 4,
    title: 'Moonstone',
    subtitle: 'StarClan awaits. The ancient stone holds answers...',
    setting: 'moonstone',
    timeOfDay: 'midnight',
    objectives: [
      { id: 'reach_moonstone', type: 'zone', zoneId: 'moonstone_center', label: 'Touch the Moonstone' },
      { id: 'starclan_vision', type: 'talk', targetId: 'bluestar',    label: "Receive StarClan's vision" },
    ],
    npcs: [
      { id: 'bluestar', name: 'Bluestar', sprite: 'bluestar', x: 370, y: 220, dialogueId: 'ch4_bluestar' },
    ],
    zones: [{ id: 'moonstone_center', x: 330, y: 190, w: 80, h: 80, label: 'Moonstone' }],
    adversaries: [
      { id: 'darkforest_spirit', name: 'Dark Spirit', sprite: 'darkforest', isGhost: true,
        waypoints: [{ x: 220, y: 340 }, { x: 430, y: 420 }, { x: 310, y: 160 }] },
    ],
    exitZone: { x: 660, y: 380, w: 60, h: 60, label: 'Return to the forest' },
  },
  {
    id: 5,
    title: "Sandstorm's Loyalty",
    subtitle: 'The quest is dangerous. You cannot do this alone...',
    setting: 'thunderclan-camp',
    timeOfDay: 'dawn',
    objectives: [
      { id: 'talk_sandstorm', type: 'talk', targetId: 'sandstorm', label: 'Ask Sandstorm to join your quest' },
    ],
    npcs: [
      { id: 'sandstorm',  name: 'Sandstorm',  sprite: 'sandstorm',  x: 400, y: 260, dialogueId: 'ch5_sandstorm' },
      { id: 'cinderpelt', name: 'Cinderpelt', sprite: 'cinderpelt', x: 200, y: 200, dialogueId: 'ch5_cinderpelt' },
    ],
    adversaries: [
      { id: 'rogue_border', name: 'Rogue', sprite: 'rogue',
        waypoints: [{ x: 580, y: 170 }, { x: 670, y: 330 }, { x: 590, y: 460 }] },
    ],
    exitZone: { x: 660, y: 380, w: 60, h: 60, label: 'Find Greystripe' },
  },
  {
    id: 6,
    title: 'Farewell, Old Friend',
    subtitle: 'ThunderClan will need a strong leader while you are gone...',
    setting: 'thunderclan-camp',
    timeOfDay: 'morning',
    objectives: [
      { id: 'talk_greystripe', type: 'talk', targetId: 'greystripe', label: 'Inform Greystripe you are leaving and ask him to lead the Clan' },
    ],
    npcs: [
      { id: 'greystripe', name: 'Greystripe', sprite: 'greystripe', x: 380, y: 240, dialogueId: 'ch6_greystripe' },
      { id: 'sandstorm',  name: 'Sandstorm',  sprite: 'sandstorm',  x: 200, y: 340, dialogueId: 'ch6_sandstorm' },
    ],
    adversaries: [
      { id: 'rival_patrol', name: 'Rival Patrol', sprite: 'shadowclan_patrol',
        waypoints: [{ x: 110, y: 130 }, { x: 110, y: 460 }, { x: 330, y: 460 }] },
    ],
    exitZone: { x: 660, y: 380, w: 60, h: 60, label: 'Say your farewells' },
  },
  {
    id: 7,
    title: 'One Last Goodbye',
    subtitle: 'Your Clanmates deserve a proper farewell...',
    setting: 'thunderclan-camp',
    timeOfDay: 'morning',
    objectives: [
      { id: 'talk_dustpelt',   type: 'talk', targetId: 'dustpelt',   label: 'Say goodbye to Dustpelt' },
      { id: 'talk_brackenfur', type: 'talk', targetId: 'brackenfur', label: 'Say goodbye to Brackenfur' },
      { id: 'talk_ferncloud',  type: 'talk', targetId: 'ferncloud',  label: 'Say goodbye to Ferncloud' },
    ],
    npcs: [
      { id: 'dustpelt',   name: 'Dustpelt',   sprite: 'dustpelt',   x: 200, y: 180, dialogueId: 'ch7_dustpelt' },
      { id: 'brackenfur', name: 'Brackenfur', sprite: 'brackenfur', x: 440, y: 200, dialogueId: 'ch7_brackenfur' },
      { id: 'ferncloud',  name: 'Ferncloud',  sprite: 'ferncloud',  x: 560, y: 340, dialogueId: 'ch7_ferncloud' },
      { id: 'greystripe', name: 'Greystripe', sprite: 'greystripe', x: 300, y: 340, dialogueId: 'ch7_greystripe' },
    ],
    adversaries: [
      { id: 'rogue_aggressor', name: 'Rogue', sprite: 'rogue',
        waypoints: [{ x: 420, y: 120 }, { x: 630, y: 190 }, { x: 570, y: 460 }] },
    ],
    exitZone: { x: 660, y: 420, w: 60, h: 60, label: 'Leave ThunderClan territory' },
  },
  {
    id: 8,
    title: 'The Journey Begins',
    subtitle: 'Beyond the forest, the unknown world stretches ahead...',
    setting: 'twoleg-territory',
    timeOfDay: 'midday',
    objectives: [
      { id: 'cross_border',        type: 'zone', zoneId: 'clan_border', label: 'Cross the ThunderClan border' },
      { id: 'find_shelter',        type: 'zone', zoneId: 'shelter',     label: 'Find shelter before nightfall' },
      { id: 'talk_sandstorm_road', type: 'talk', targetId: 'sandstorm', label: 'Check in with Sandstorm' },
    ],
    npcs: [
      { id: 'sandstorm', name: 'Sandstorm', sprite: 'sandstorm', x: 180, y: 260, dialogueId: 'ch8_sandstorm' },
    ],
    zones: [
      { id: 'clan_border', x: 100, y: 100, w: 80,  h: 300, label: 'ThunderClan border' },
      { id: 'shelter',     x: 580, y: 280, w: 100, h: 80,  label: 'Old barn' },
    ],
    hazards: [
      { x: 300, y: 200, w: 160, h: 60, type: 'road', label: 'Thunderpath' },
    ],
    adversaries: [
      { id: 'rogue_territory_1', name: 'Rogue', sprite: 'rogue',
        waypoints: [{ x: 230, y: 390 }, { x: 510, y: 430 }, { x: 410, y: 310 }] },
      { id: 'rogue_territory_2', name: 'Rogue', sprite: 'rogue',
        waypoints: [{ x: 630, y: 130 }, { x: 690, y: 310 }, { x: 550, y: 130 }] },
    ],
    exitZone: { x: 680, y: 380, w: 60, h: 60, label: 'Continue the quest' },
  },

  // ── New chapters: the journey to SkyClan ──────────────────────────────────
  {
    id: 9,
    title: 'The Wild Wood',
    subtitle: 'Far from home, every shadow holds a new danger...',
    setting: 'forest',
    timeOfDay: 'dawn',
    objectives: [
      { id: 'find_water',   type: 'zone', zoneId: 'stream_cross', label: 'Find the stream crossing' },
      { id: 'talk_boulder', type: 'talk', targetId: 'boulder',    label: 'Speak with the loner' },
    ],
    npcs: [
      { id: 'boulder', name: 'Boulder', sprite: 'shadowclan_patrol', x: 530, y: 190, dialogueId: 'ch9_boulder' },
    ],
    zones: [
      { id: 'stream_cross', x: 380, y: 60, w: 80, h: 100, label: 'Stream crossing' },
    ],
    adversaries: [
      { id: 'wild_rogue', name: 'Rogue', sprite: 'rogue',
        waypoints: [{ x: 200, y: 340 }, { x: 350, y: 440 }, { x: 160, y: 460 }] },
    ],
    exitZone: { x: 700, y: 200, w: 60, h: 60, label: 'Press on toward the moor' },
  },
  {
    id: 10,
    title: 'Kittypet Country',
    subtitle: 'Twoleg dens stretch in every direction. Help may come from the least expected...',
    setting: 'twoleg-territory',
    timeOfDay: 'morning',
    objectives: [
      { id: 'find_shelter2', type: 'zone', zoneId: 'barn_shelter', label: 'Shelter from the storm' },
      { id: 'talk_coriander', type: 'talk', targetId: 'coriander', label: 'Ask the kittypet for directions' },
    ],
    npcs: [
      { id: 'coriander', name: 'Coriander', sprite: 'ferncloud', x: 310, y: 370, dialogueId: 'ch10_coriander' },
    ],
    zones: [
      { id: 'barn_shelter', x: 560, y: 270, w: 120, h: 90, label: 'Barn' },
    ],
    hazards: [
      { x: 0, y: 200, w: 800, h: 70, type: 'road' },
    ],
    adversaries: [
      { id: 'dog_patrol', name: 'Dog', sprite: 'darkforest',
        waypoints: [{ x: 420, y: 100 }, { x: 600, y: 100 }, { x: 600, y: 180 }, { x: 420, y: 180 }] },
    ],
    exitZone: { x: 680, y: 430, w: 60, h: 60, label: 'Leave the twoleg dens' },
  },
  {
    id: 11,
    title: 'The Last Memory',
    subtitle: 'An ancient cat holds the only thread connecting SkyClan to its past...',
    setting: 'fourtrees',
    timeOfDay: 'midday',
    objectives: [
      { id: 'reach_moor',      type: 'zone', zoneId: 'open_moor',   label: 'Reach the open moor' },
      { id: 'talk_skywatcher', type: 'talk', targetId: 'skywatcher_moor', label: 'Find Skywatcher' },
    ],
    npcs: [
      { id: 'skywatcher_moor', name: 'Skywatcher', sprite: 'skywatcher', x: 400, y: 240, dialogueId: 'ch11_skywatcher' },
      { id: 'sandstorm_11',    name: 'Sandstorm',  sprite: 'sandstorm',  x: 240, y: 380, dialogueId: 'ch11_sandstorm' },
    ],
    zones: [
      { id: 'open_moor', x: 280, y: 160, w: 240, h: 180, label: 'Open moorland' },
    ],
    adversaries: [
      { id: 'moor_rogue', name: 'Rogue', sprite: 'rogue',
        waypoints: [{ x: 650, y: 100 }, { x: 700, y: 450 }, { x: 560, y: 300 }] },
    ],
    exitZone: { x: 680, y: 440, w: 60, h: 60, label: 'Follow Skywatcher to the gorge' },
  },
  {
    id: 12,
    title: 'Into the Gorge',
    subtitle: 'Deep beneath the cliffs, the memory of SkyClan still breathes...',
    setting: 'moonstone',
    timeOfDay: 'midnight',
    objectives: [
      { id: 'reach_gorge_floor', type: 'zone', zoneId: 'gorge_floor',  label: 'Descend to the gorge floor' },
      { id: 'talk_leafdapple',   type: 'talk', targetId: 'leafdapple', label: 'Meet Leafdapple' },
    ],
    npcs: [
      { id: 'leafdapple',    name: 'Leafdapple', sprite: 'leopardstar', x: 390, y: 310, dialogueId: 'ch12_leafdapple' },
      { id: 'skywatcher_12', name: 'Skywatcher', sprite: 'skywatcher',  x: 260, y: 250, dialogueId: 'ch12_skywatcher' },
    ],
    zones: [
      { id: 'gorge_floor', x: 280, y: 200, w: 240, h: 180, label: 'Gorge floor' },
    ],
    adversaries: [
      { id: 'gorge_shadow', name: 'Shadow', sprite: 'darkforest', isGhost: true,
        waypoints: [{ x: 160, y: 180 }, { x: 600, y: 200 }, { x: 580, y: 420 }, { x: 160, y: 400 }] },
    ],
    exitZone: { x: 660, y: 440, w: 60, h: 60, label: 'Explore the gorge territory' },
  },
  {
    id: 13,
    title: 'Gathering the Scattered',
    subtitle: 'The survivors of SkyClan have forgotten everything. Can they learn again?',
    setting: 'thunderclan-camp',
    timeOfDay: 'morning',
    objectives: [
      { id: 'talk_sharpclaw',  type: 'talk', targetId: 'sharpclaw',  label: 'Speak with Sharpclaw' },
      { id: 'talk_sparrowpelt', type: 'talk', targetId: 'sparrowpelt', label: 'Speak with Sparrowpelt' },
      { id: 'talk_patchfoot',  type: 'talk', targetId: 'patchfoot',  label: 'Speak with Patchfoot' },
    ],
    npcs: [
      { id: 'sharpclaw',   name: 'Sharpclaw',   sprite: 'dustpelt',          x: 180, y: 200, dialogueId: 'ch13_sharpclaw' },
      { id: 'sparrowpelt', name: 'Sparrowpelt', sprite: 'brackenfur',         x: 450, y: 170, dialogueId: 'ch13_sparrowpelt' },
      { id: 'patchfoot',   name: 'Patchfoot',   sprite: 'tallstar',           x: 580, y: 360, dialogueId: 'ch13_patchfoot' },
      { id: 'leafdapple_13', name: 'Leafdapple', sprite: 'leopardstar',       x: 310, y: 390, dialogueId: 'ch13_leafdapple' },
    ],
    adversaries: [
      { id: 'rogue_spy', name: 'Rogue Scout', sprite: 'rogue',
        waypoints: [{ x: 650, y: 120 }, { x: 720, y: 420 }, { x: 580, y: 460 }] },
    ],
    exitZone: { x: 660, y: 440, w: 60, h: 60, label: 'Prepare for the rogues' },
  },
  {
    id: 14,
    title: 'The Rogue War',
    subtitle: 'The rogues who drove SkyClan out have returned. This time, there will be no retreat.',
    setting: 'forest',
    timeOfDay: 'night',
    objectives: [
      { id: 'warn_leafdapple',   type: 'talk',   targetId: 'leafdapple_14', label: 'Warn Leafdapple' },
      { id: 'defeat_scratch',    type: 'defeat', targetId: 'rogue_boss',    label: 'Drive off Scratch' },
      { id: 'defeat_rogue',      type: 'defeat', targetId: 'rogue_grunt',   label: 'Drive off the Rogue' },
      { id: 'defeat_spirit',     type: 'defeat', targetId: 'spirit_aid',    label: 'Banish the Dark Spirit' },
    ],
    npcs: [
      { id: 'leafdapple_14', name: 'Leafdapple', sprite: 'leopardstar', x: 540, y: 190, dialogueId: 'ch14_leafdapple' },
    ],
    adversaries: [
      { id: 'rogue_boss',  name: 'Scratch',    sprite: 'rogue',       fightable: true,
        waypoints: [{ x: 120, y: 150 }, { x: 300, y: 350 }, { x: 200, y: 460 }] },
      { id: 'rogue_grunt', name: 'Rogue',      sprite: 'rogue',       fightable: true,
        waypoints: [{ x: 680, y: 440 }, { x: 500, y: 280 }, { x: 650, y: 160 }] },
      { id: 'spirit_aid',  name: 'Dark Spirit', sprite: 'darkforest', fightable: true, isGhost: true,
        waypoints: [{ x: 370, y: 100 }, { x: 100, y: 300 }, { x: 370, y: 480 }, { x: 640, y: 300 }] },
    ],
    exitZone: { x: 690, y: 440, w: 60, h: 60, label: 'Drive the rogues away' },
  },
  {
    id: 15,
    title: 'A Clan is Born',
    subtitle: 'SkyClan rises again. The warrior code lives on.',
    setting: 'fourtrees',
    timeOfDay: 'dawn',
    objectives: [
      { id: 'talk_leafstar',   type: 'talk', targetId: 'leafstar',   label: 'Witness Leafdapple become Leafstar' },
      { id: 'talk_skywatcher_final', type: 'talk', targetId: 'skywatcher_final', label: 'Receive Skywatcher\'s blessing' },
      { id: 'talk_sandstorm_final',  type: 'talk', targetId: 'sandstorm_final',  label: 'Say goodbye with Sandstorm' },
    ],
    npcs: [
      { id: 'leafstar',          name: 'Leafstar',   sprite: 'leopardstar', x: 400, y: 230, dialogueId: 'ch15_leafstar' },
      { id: 'skywatcher_final',  name: 'Skywatcher', sprite: 'skywatcher',  x: 240, y: 320, dialogueId: 'ch15_skywatcher' },
      { id: 'sandstorm_final',   name: 'Sandstorm',  sprite: 'sandstorm',   x: 560, y: 360, dialogueId: 'ch15_sandstorm' },
    ],
    adversaries: [],
    exitZone: { x: 660, y: 430, w: 60, h: 60, label: 'Return home to ThunderClan' },
  },
];
