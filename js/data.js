/**
 * CoC Random Army Roulette — Game Data & Asset Mapping
 * All image paths are strictly relative (./assets/optimized/...) for GitHub Pages & OBS.
 */

export const TOWN_HALLS = [
  { th: 7,  label: 'TH7',  troopCap: 200, spellCap: 6,  heroCap: 1 },
  { th: 8,  label: 'TH8',  troopCap: 200, spellCap: 7,  heroCap: 1 },
  { th: 9,  label: 'TH9',  troopCap: 220, spellCap: 9,  heroCap: 2 },
  { th: 10, label: 'TH10', troopCap: 240, spellCap: 11, heroCap: 2 },
  { th: 11, label: 'TH11', troopCap: 260, spellCap: 11, heroCap: 3 },
  { th: 12, label: 'TH12', troopCap: 280, spellCap: 11, heroCap: 3 },
  { th: 13, label: 'TH13', troopCap: 300, spellCap: 11, heroCap: 4 },
  { th: 14, label: 'TH14', troopCap: 300, spellCap: 11, heroCap: 4 },
  { th: 15, label: 'TH15', troopCap: 320, spellCap: 11, heroCap: 4 },
  { th: 16, label: 'TH16', troopCap: 320, spellCap: 11, heroCap: 4 },
];

export const TOURNAMENT_ROUNDS = [
  { id: 'quarters', label: 'Quarts de finale', shortLabel: 'Quarts', defaultMode: 'balanced' },
  { id: 'semis',    label: 'Demi-finales',     shortLabel: 'Demies', defaultMode: 'balanced' },
  { id: 'finals',   label: 'Grande Finale',    shortLabel: 'Finale', defaultMode: 'chaos'    },
];

/**
 * Troops dataset
 * - id: unique key
 * - nameFr: French display name
 * - nameEn: English name (used for Discord EN export)
 * - space: housing space
 * - minTh: Town Hall unlock level
 * - type: 'elixir' | 'dark'
 * - filler: true for small filler units re-enabled when 1-4 spaces remain in No-Duplicates mode
 * - balancedMax: max quantity in "Équilibré" mode (still clamped by remaining space)
 * - image: relative path to optimized WebP (or null to trigger clean SVG fallback)
 */
export const TROOPS = [
  {
    id: 'barbarian',
    cocId: 0,
    nameFr: 'Barbare',
    nameEn: 'Barbarian',
    space: 1,
    minTh: 1,
    type: 'elixir',
    filler: true,
    balancedMax: 25,
    image: './assets/optimized/barbarian.webp',
  },
  {
    id: 'archer',
    cocId: 1,
    nameFr: 'Archer',
    nameEn: 'Archer',
    space: 1,
    minTh: 1,
    type: 'elixir',
    filler: true,
    balancedMax: 25,
    image: './assets/optimized/archer.webp',
  },
  {
    id: 'giant',
    cocId: 3,
    nameFr: 'Géant',
    nameEn: 'Giant',
    space: 5,
    minTh: 1,
    type: 'elixir',
    filler: false,
    balancedMax: 12,
    image: './assets/optimized/giant.webp',
  },
  {
    id: 'goblin',
    cocId: 2,
    nameFr: 'Gobelin',
    nameEn: 'Goblin',
    space: 1,
    minTh: 2,
    type: 'elixir',
    filler: true,
    balancedMax: 25,
    image: './assets/optimized/goblin.webp',
  },
  {
    id: 'wall_breaker',
    cocId: 4,
    nameFr: 'Sapeur',
    nameEn: 'Wall Breaker',
    space: 2,
    minTh: 3,
    type: 'elixir',
    filler: true,
    balancedMax: 10,
    image: null, // Not in PNG pack -> uses clean built-in SVG emblem fallback
  },
  {
    id: 'balloon',
    cocId: 5,
    nameFr: 'Ballon',
    nameEn: 'Balloon',
    space: 5,
    minTh: 4,
    type: 'elixir',
    filler: false,
    balancedMax: 14,
    image: './assets/optimized/balloon.webp',
  },
  {
    id: 'wizard',
    cocId: 6,
    nameFr: 'Sorcier',
    nameEn: 'Wizard',
    space: 4,
    minTh: 5,
    type: 'elixir',
    filler: false,
    balancedMax: 14,
    image: './assets/optimized/wizard.webp',
  },
  {
    id: 'healer',
    cocId: 7,
    nameFr: 'Guérisseuse',
    nameEn: 'Healer',
    space: 14,
    minTh: 6,
    type: 'elixir',
    filler: false,
    balancedMax: 5,
    image: './assets/optimized/healer.webp',
  },
  {
    id: 'dragon',
    cocId: 8,
    nameFr: 'Dragon',
    nameEn: 'Dragon',
    space: 20,
    minTh: 7,
    type: 'elixir',
    filler: false,
    balancedMax: 5,
    image: './assets/optimized/dragon.webp',
  },
  {
    id: 'minion',
    cocId: 10,
    nameFr: 'Gargouille',
    nameEn: 'Minion',
    space: 2,
    minTh: 7,
    type: 'dark',
    filler: true,
    balancedMax: 16,
    image: './assets/optimized/minion.webp',
  },
  {
    id: 'hog_rider',
    cocId: 11,
    nameFr: 'Chevaucheur de cochon',
    nameEn: 'Hog Rider',
    space: 5,
    minTh: 7,
    type: 'dark',
    filler: false,
    balancedMax: 14,
    image: './assets/optimized/hog_rider.webp',
  },
  {
    id: 'pekka',
    cocId: 9,
    nameFr: 'P.E.K.K.A',
    nameEn: 'P.E.K.K.A',
    space: 25,
    minTh: 8,
    type: 'elixir',
    filler: false,
    balancedMax: 4,
    image: './assets/optimized/pekka.webp',
  },
  {
    id: 'valkyrie',
    cocId: 12,
    nameFr: 'Valkyrie',
    nameEn: 'Valkyrie',
    space: 8,
    minTh: 8,
    type: 'dark',
    filler: false,
    balancedMax: 10,
    image: './assets/optimized/valkyrie.webp',
  },
  {
    id: 'golem',
    cocId: 13,
    nameFr: 'Golem',
    nameEn: 'Golem',
    space: 30,
    minTh: 8,
    type: 'dark',
    filler: false,
    balancedMax: 3,
    image: './assets/optimized/golem.webp',
  },
  {
    id: 'baby_dragon',
    cocId: 23,
    nameFr: 'Bébé Dragon',
    nameEn: 'Baby Dragon',
    space: 10,
    minTh: 9,
    type: 'elixir',
    filler: false,
    balancedMax: 8,
    image: './assets/optimized/baby_dragon.webp',
  },
  {
    id: 'witch',
    cocId: 15,
    nameFr: 'Sorcière',
    nameEn: 'Witch',
    space: 12,
    minTh: 9,
    type: 'dark',
    filler: false,
    balancedMax: 6,
    image: './assets/optimized/witch.webp',
  },
  {
    id: 'lava_hound',
    cocId: 17,
    nameFr: 'Molosse de lave',
    nameEn: 'Lava Hound',
    space: 30,
    minTh: 9,
    type: 'dark',
    filler: false,
    balancedMax: 3,
    image: './assets/optimized/lava_hound.webp',
  },
  {
    id: 'miner',
    cocId: 24,
    nameFr: 'Mineur',
    nameEn: 'Miner',
    space: 6,
    minTh: 10,
    type: 'elixir',
    filler: false,
    balancedMax: 12,
    image: './assets/optimized/miner.webp',
  },
  {
    id: 'bowler',
    cocId: 22,
    nameFr: 'Bouliste',
    nameEn: 'Bowler',
    space: 6,
    minTh: 10,
    type: 'dark',
    filler: false,
    balancedMax: 12,
    image: './assets/optimized/bowler.webp',
  },
  {
    id: 'electro_dragon',
    cocId: 59,
    nameFr: 'Électro-dragon',
    nameEn: 'Electro Dragon',
    space: 30,
    minTh: 11,
    type: 'elixir',
    filler: false,
    balancedMax: 4,
    image: './assets/optimized/electro_dragon.webp',
  },
  {
    id: 'ice_golem',
    cocId: 58,
    nameFr: 'Golem de glace',
    nameEn: 'Ice Golem',
    space: 15,
    minTh: 11,
    type: 'dark',
    filler: false,
    balancedMax: 5,
    image: './assets/optimized/ice_golem.webp',
  },
  {
    id: 'yeti',
    cocId: 53,
    nameFr: 'Yéti',
    nameEn: 'Yeti',
    space: 18,
    minTh: 12,
    type: 'elixir',
    filler: false,
    balancedMax: 5,
    image: './assets/optimized/yeti.webp',
  },
  {
    id: 'headhunter',
    cocId: 82,
    nameFr: 'Chasseuse de têtes',
    nameEn: 'Headhunter',
    space: 6,
    minTh: 12,
    type: 'dark',
    filler: false,
    balancedMax: 6,
    image: './assets/optimized/headhunter.webp',
  },
  {
    id: 'dragon_rider',
    cocId: 65,
    nameFr: 'Chevaucheur de dragon',
    nameEn: 'Dragon Rider',
    space: 25,
    minTh: 13,
    type: 'elixir',
    filler: false,
    balancedMax: 4,
    image: './assets/optimized/dragon_rider.webp',
  },
  {
    id: 'apprentice_warden',
    cocId: 97,
    nameFr: 'Apprenti Gardien',
    nameEn: 'Apprentice Warden',
    space: 20,
    minTh: 13,
    type: 'dark',
    filler: false,
    balancedMax: 4,
    image: './assets/optimized/apprentice_warden.webp',
  },
  {
    id: 'root_rider',
    cocId: 110,
    nameFr: 'Chevaucheuse de racines',
    nameEn: 'Root Rider',
    space: 20,
    minTh: 15,
    type: 'elixir',
    filler: false,
    balancedMax: 5,
    image: './assets/optimized/root_rider.webp',
  },
];

/**
 * Spells dataset — covers all official spells present in ./assets/
 */
export const SPELLS = [
  {
    id: 'lightning',
    cocId: 0,
    nameFr: 'Foudre',
    nameEn: 'Lightning',
    space: 1,
    minTh: 5,
    type: 'elixir',
    filler: true,
    balancedMax: 4,
    image: './assets/optimized/spell_lightning.webp',
  },
  {
    id: 'heal',
    cocId: 1,
    nameFr: 'Soin',
    nameEn: 'Heal',
    space: 2,
    minTh: 6,
    type: 'elixir',
    filler: false,
    balancedMax: 3,
    image: './assets/optimized/spell_heal.webp',
  },
  {
    id: 'rage',
    cocId: 2,
    nameFr: 'Rage',
    nameEn: 'Rage',
    space: 2,
    minTh: 7,
    type: 'elixir',
    filler: false,
    balancedMax: 3,
    image: './assets/optimized/spell_rage.webp',
  },
  {
    id: 'poison',
    cocId: 9,
    nameFr: 'Poison',
    nameEn: 'Poison',
    space: 1,
    minTh: 8,
    type: 'dark',
    filler: true,
    balancedMax: 2,
    image: './assets/optimized/dark_spell_poison.webp',
  },
  {
    id: 'earthquake',
    cocId: 10,
    nameFr: 'Séisme',
    nameEn: 'Earthquake',
    space: 1,
    minTh: 8,
    type: 'dark',
    filler: true,
    balancedMax: 4,
    image: './assets/optimized/dark_spell_earthquake.webp',
  },
  {
    id: 'jump',
    cocId: 3,
    nameFr: 'Saut',
    nameEn: 'Jump',
    space: 2,
    minTh: 9,
    type: 'elixir',
    filler: false,
    balancedMax: 2,
    image: './assets/optimized/spell_jump.webp',
  },
  {
    id: 'freeze',
    cocId: 5,
    nameFr: 'Gel',
    nameEn: 'Freeze',
    space: 1,
    minTh: 9,
    type: 'elixir',
    filler: true,
    balancedMax: 3,
    image: './assets/optimized/spell_freeze.webp',
  },
  {
    id: 'haste',
    cocId: 11,
    nameFr: 'Précipitation',
    nameEn: 'Haste',
    space: 1,
    minTh: 9,
    type: 'dark',
    filler: true,
    balancedMax: 3,
    image: './assets/optimized/dark_spell_haste.webp',
  },
  {
    id: 'skeleton',
    cocId: 17,
    nameFr: 'Squelettique',
    nameEn: 'Skeleton',
    space: 1,
    minTh: 9,
    type: 'dark',
    filler: true,
    balancedMax: 3,
    image: './assets/optimized/dark_spell_skeleton.webp',
  },
  {
    id: 'clone',
    cocId: 16,
    nameFr: 'Clonage',
    nameEn: 'Clone',
    space: 3,
    minTh: 10,
    type: 'elixir',
    filler: false,
    balancedMax: 2,
    image: './assets/optimized/spell_clone.webp',
  },
  {
    id: 'bat',
    cocId: 28,
    nameFr: 'Chauve-souris',
    nameEn: 'Bat',
    space: 1,
    minTh: 10,
    type: 'dark',
    filler: true,
    balancedMax: 4,
    image: './assets/optimized/dark_spell_bat.webp',
  },
  {
    id: 'invisibility',
    cocId: 35,
    nameFr: 'Invisibilité',
    nameEn: 'Invisibility',
    space: 1,
    minTh: 11,
    type: 'elixir',
    filler: true,
    balancedMax: 4,
    image: './assets/optimized/spell_invisibility.webp',
  },
  {
    id: 'overgrowth',
    cocId: 70,
    nameFr: 'Envahissement',
    nameEn: 'Overgrowth',
    space: 2,
    minTh: 12,
    type: 'dark',
    filler: false,
    balancedMax: 2,
    image: './assets/optimized/dark_spell_overgrowth.webp',
  },
  {
    id: 'recall',
    cocId: 53,
    nameFr: 'Rappel',
    nameEn: 'Recall',
    space: 2,
    minTh: 13,
    type: 'elixir',
    filler: false,
    balancedMax: 2,
    image: './assets/optimized/spell_recall.webp',
  },
  {
    id: 'ice_block',
    cocId: 109,
    nameFr: 'Bloc de glace',
    nameEn: 'Ice Block',
    space: 1,
    minTh: 14,
    type: 'dark',
    filler: true,
    balancedMax: 3,
    image: './assets/optimized/dark_spell_ice_block.webp',
  },
  {
    id: 'revive',
    cocId: 98,
    nameFr: 'Résurrection',
    nameEn: 'Revive',
    space: 2,
    minTh: 15,
    type: 'elixir',
    filler: false,
    balancedMax: 2,
    image: './assets/optimized/spell_revive.webp',
  },
  {
    id: 'totem',
    cocId: 120,
    nameFr: 'Totem',
    nameEn: 'Totem',
    space: 1,
    minTh: 16,
    type: 'elixir',
    filler: true,
    balancedMax: 3,
    image: './assets/optimized/spell_totem.webp',
  },
];

/**
 * Heroes dataset (Home Village Hero Hall)
 * Each hero occupies 1 active hero slot (unique, max x1).
 */
export const HEROES = [
  {
    id: 'barbarian_king',
    cocId: 0,
    nameFr: 'Roi des Barbares',
    nameEn: 'Barbarian King',
    space: 1,
    minTh: 7,
    type: 'hero',
    accent: '#E8B84B',
    monogram: 'BK',
    balancedMax: 1,
    image: null,
  },
  {
    id: 'archer_queen',
    cocId: 1,
    nameFr: 'Reine des Archers',
    nameEn: 'Archer Queen',
    space: 1,
    minTh: 8,
    type: 'hero',
    accent: '#C084FC',
    monogram: 'AQ',
    balancedMax: 1,
    image: null,
  },
  {
    id: 'minion_prince',
    cocId: 6,
    nameFr: 'Prince Gargouille',
    nameEn: 'Minion Prince',
    space: 1,
    minTh: 9,
    type: 'dark',
    accent: '#60A5FA',
    monogram: 'MP',
    balancedMax: 1,
    image: null,
  },
  {
    id: 'grand_warden',
    cocId: 2,
    nameFr: 'Grand Gardien',
    nameEn: 'Grand Warden',
    space: 1,
    minTh: 11,
    type: 'elixir',
    accent: '#F59E0B',
    monogram: 'GW',
    balancedMax: 1,
    image: null,
  },
  {
    id: 'royal_champion',
    cocId: 4,
    nameFr: 'Championne Royale',
    nameEn: 'Royal Champion',
    space: 1,
    minTh: 13,
    type: 'dark',
    accent: '#EF4444',
    monogram: 'RC',
    balancedMax: 1,
    image: null,
  },
  {
    id: 'dragon_duke',
    cocId: 7,
    nameFr: 'Duc Dragon',
    nameEn: 'Dragon Duke',
    space: 1,
    minTh: 15,
    type: 'dark',
    accent: '#F97316',
    monogram: 'DD',
    balancedMax: 1,
    image: null,
  },
];

/**
 * Hero Equipment dataset (Blacksmith — unlocks at TH8)
 * Verified Supercell CopyArmy IDs (GlobalID - 90000000) & Blacksmith unlock THs.
 */
export const HERO_EQUIPMENT = [
  // Barbarian King (cocId hero: 0)
  { id: 'barbarian_puppet', cocId: 0,  heroId: 'barbarian_king', rarity: 'common', minTh: 8,  nameFr: 'Marionnette barbare',    nameEn: 'Barbarian Puppet' },
  { id: 'rage_vial',        cocId: 1,  heroId: 'barbarian_king', rarity: 'common', minTh: 8,  nameFr: 'Fiole de rage',          nameEn: 'Rage Vial' },
  { id: 'earthquake_boots', cocId: 8,  heroId: 'barbarian_king', rarity: 'common', minTh: 8,  nameFr: 'Bottes sismiques',       nameEn: 'Earthquake Boots' },
  { id: 'vampstache',       cocId: 11, heroId: 'barbarian_king', rarity: 'common', minTh: 10, nameFr: 'Moustache vampirique',   nameEn: 'Vampstache' },
  { id: 'giant_gauntlet',   cocId: 10, heroId: 'barbarian_king', rarity: 'epic',   minTh: 8,  nameFr: 'Gantelet géant',         nameEn: 'Giant Gauntlet' },
  { id: 'spiky_ball',       cocId: 14, heroId: 'barbarian_king', rarity: 'epic',   minTh: 8,  nameFr: 'Boule à pointes',        nameEn: 'Spiky Ball' },
  { id: 'snake_bracelet',   cocId: 32, heroId: 'barbarian_king', rarity: 'epic',   minTh: 8,  nameFr: 'Bracelet serpent',       nameEn: 'Snake Bracelet' },
  { id: 'stick_horse',      cocId: 51, heroId: 'barbarian_king', rarity: 'epic',   minTh: 8,  nameFr: 'Cheval-bâton',           nameEn: 'Stick Horse' },

  // Archer Queen (cocId hero: 1)
  { id: 'archer_puppet',     cocId: 2,  heroId: 'archer_queen', rarity: 'common', minTh: 8,  nameFr: 'Marionnette archère',  nameEn: 'Archer Puppet' },
  { id: 'invisibility_vial', cocId: 3,  heroId: 'archer_queen', rarity: 'common', minTh: 8,  nameFr: "Fiole d'invisibilité", nameEn: 'Invisibility Vial' },
  { id: 'giant_arrow',       cocId: 17, heroId: 'archer_queen', rarity: 'common', minTh: 9,  nameFr: 'Flèche géante',        nameEn: 'Giant Arrow' },
  { id: 'healer_puppet',     cocId: 20, heroId: 'archer_queen', rarity: 'common', minTh: 12, nameFr: 'Marionnette guériss.', nameEn: 'Healer Puppet' },
  { id: 'frozen_arrow',      cocId: 15, heroId: 'archer_queen', rarity: 'epic',   minTh: 8,  nameFr: 'Flèche glaciale',      nameEn: 'Frozen Arrow' },
  { id: 'magic_mirror',      cocId: 39, heroId: 'archer_queen', rarity: 'epic',   minTh: 8,  nameFr: 'Miroir magique',       nameEn: 'Magic Mirror' },
  { id: 'action_figure',     cocId: 48, heroId: 'archer_queen', rarity: 'epic',   minTh: 8,  nameFr: 'Figurine articulée',   nameEn: 'Action Figure' },

  // Minion Prince (cocId hero: 6)
  { id: 'henchmen_puppet', cocId: 42, heroId: 'minion_prince', rarity: 'common', minTh: 9,  nameFr: 'Marionnette sbires',  nameEn: 'Henchmen Puppet' },
  { id: 'dark_orb',        cocId: 43, heroId: 'minion_prince', rarity: 'common', minTh: 9,  nameFr: 'Orbe sombre',         nameEn: 'Dark Orb' },
  { id: 'metal_pants',     cocId: 44, heroId: 'minion_prince', rarity: 'common', minTh: 10, nameFr: 'Pantalon de métal',   nameEn: 'Metal Pants' },
  { id: 'noble_iron',      cocId: 47, heroId: 'minion_prince', rarity: 'common', minTh: 12, nameFr: 'Fer noble',           nameEn: 'Noble Iron' },
  { id: 'dark_crown',      cocId: 35, heroId: 'minion_prince', rarity: 'epic',   minTh: 9,  nameFr: 'Couronne sombre',     nameEn: 'Dark Crown' },
  { id: 'meteor_staff',    cocId: 49, heroId: 'minion_prince', rarity: 'epic',   minTh: 9,  nameFr: 'Bâton météore',       nameEn: 'Meteor Staff' },
  { id: 'portal_pendant',  cocId: 61, heroId: 'minion_prince', rarity: 'epic',   minTh: 9,  nameFr: 'Pendentif portail',   nameEn: 'Portal Pendant' },

  // Grand Warden (cocId hero: 2)
  { id: 'eternal_tome',    cocId: 4,  heroId: 'grand_warden', rarity: 'common', minTh: 11, nameFr: 'Tome éternel',         nameEn: 'Eternal Tome' },
  { id: 'life_gem',        cocId: 5,  heroId: 'grand_warden', rarity: 'common', minTh: 11, nameFr: 'Gemme de vie',         nameEn: 'Life Gem' },
  { id: 'rage_gem',        cocId: 24, heroId: 'grand_warden', rarity: 'common', minTh: 11, nameFr: 'Gemme de rage',        nameEn: 'Rage Gem' },
  { id: 'healing_tome',    cocId: 34, heroId: 'grand_warden', rarity: 'common', minTh: 13, nameFr: 'Tome de soin',         nameEn: 'Healing Tome' },
  { id: 'fireball',        cocId: 22, heroId: 'grand_warden', rarity: 'epic',   minTh: 11, nameFr: 'Boule de feu',         nameEn: 'Fireball' },
  { id: 'lavaloon_puppet', cocId: 41, heroId: 'grand_warden', rarity: 'epic',   minTh: 11, nameFr: 'Marionnette molosse',  nameEn: 'Lavaloon Puppet' },
  { id: 'heroic_torch',    cocId: 19, heroId: 'grand_warden', rarity: 'epic',   minTh: 11, nameFr: 'Torche héroïque',      nameEn: 'Heroic Torch' },

  // Royal Champion (cocId hero: 4)
  { id: 'seeking_shield',   cocId: 6,  heroId: 'royal_champion', rarity: 'common', minTh: 13, nameFr: 'Bouclier chercheur',  nameEn: 'Seeking Shield' },
  { id: 'royal_gem',        cocId: 7,  heroId: 'royal_champion', rarity: 'common', minTh: 13, nameFr: 'Gemme royale',        nameEn: 'Royal Gem' },
  { id: 'hog_rider_puppet', cocId: 9,  heroId: 'royal_champion', rarity: 'common', minTh: 14, nameFr: 'Marionnette cochons', nameEn: 'Hog Rider Puppet' },
  { id: 'haste_vial',       cocId: 12, heroId: 'royal_champion', rarity: 'common', minTh: 15, nameFr: 'Fiole précipitation', nameEn: 'Haste Vial' },
  { id: 'rocket_spear',     cocId: 13, heroId: 'royal_champion', rarity: 'epic',   minTh: 13, nameFr: 'Lance-fusées',        nameEn: 'Rocket Spear' },
  { id: 'electro_boots',    cocId: 40, heroId: 'royal_champion', rarity: 'epic',   minTh: 13, nameFr: 'Électro-bottes',      nameEn: 'Electro Boots' },
  { id: 'frost_flake',      cocId: 50, heroId: 'royal_champion', rarity: 'epic',   minTh: 13, nameFr: 'Flocon de givre',     nameEn: 'Frost Flake' },

  // Dragon Duke (cocId hero: 7)
  { id: 'fire_heart',      cocId: 52, heroId: 'dragon_duke', rarity: 'common', minTh: 15, nameFr: 'Cœur de feu',      nameEn: 'Fire Heart' },
  { id: 'flame_blower',    cocId: 57, heroId: 'dragon_duke', rarity: 'common', minTh: 15, nameFr: 'Souffle ardent',   nameEn: 'Flame Blower' },
  { id: 'stun_blaster',    cocId: 56, heroId: 'dragon_duke', rarity: 'common', minTh: 16, nameFr: 'Canon paralysant', nameEn: 'Stun Blaster' },
  { id: 'rocket_backpack', cocId: 53, heroId: 'dragon_duke', rarity: 'epic',   minTh: 15, nameFr: 'Sac-fusée',        nameEn: 'Rocket Backpack' },
  { id: 'revenge_deck',    cocId: 60, heroId: 'dragon_duke', rarity: 'epic',   minTh: 15, nameFr: 'Deck vengeance',   nameEn: 'Revenge Deck' },
];

/**
 * Hero Pets dataset (Pet House — unlocks at TH14)
 * Verified Supercell CopyArmy IDs (GlobalID - 73000000) & Pet House unlock THs.
 */
export const HERO_PETS = [
  { id: 'lassi',         cocId: 0,  minTh: 14, nameFr: 'L.A.S.S.I',         nameEn: 'L.A.S.S.I' },
  { id: 'mighty_yak',    cocId: 1,  minTh: 14, nameFr: 'Yak puissant',      nameEn: 'Mighty Yak' },
  { id: 'electro_owl',   cocId: 2,  minTh: 14, nameFr: 'Électro-hibou',     nameEn: 'Electro Owl' },
  { id: 'unicorn',       cocId: 3,  minTh: 14, nameFr: 'Licorne',           nameEn: 'Unicorn' },
  { id: 'phoenix',       cocId: 4,  minTh: 15, nameFr: 'Phénix',            nameEn: 'Phoenix' },
  { id: 'poison_lizard', cocId: 7,  minTh: 15, nameFr: 'Lézard venimeux',   nameEn: 'Poison Lizard' },
  { id: 'diggy',         cocId: 8,  minTh: 15, nameFr: 'Diggy',             nameEn: 'Diggy' },
  { id: 'frosty',        cocId: 9,  minTh: 15, nameFr: 'Givrix',            nameEn: 'Frosty' },
  { id: 'spirit_fox',    cocId: 10, minTh: 16, nameFr: 'Renard spirituel',  nameEn: 'Spirit Fox' },
  { id: 'angry_jelly',   cocId: 11, minTh: 16, nameFr: 'Méduse furieuse',   nameEn: 'Angry Jelly' },
];

/**
 * Generates a crisp data-URI SVG fallback when an icon is missing or fails to load.
 */
export function buildFallbackDataUri(unit) {
  const initials = unit.monogram || unit.nameFr
    .split(/[\s-]+/)
    .map((w) => w[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  const isHero = unit.type === 'hero' || HEROES.some((h) => h.id === unit.id);
  const accent = unit.accent || (unit.type === 'dark' ? '#9B5DE5' : '#E8B84B');
  const bg = unit.type === 'dark' ? '#1B1429' : isHero ? '#241B12' : '#211B10';
  const subText = isHero ? 'HÉROS' : `${unit.space} PL.`;

  const crownMarkup = isHero
    ? `<path d="M84 68 L98 44 L128 60 L158 44 L172 68 Z" fill="${accent}" fill-opacity="0.9"/>`
    : `<polygon points="128,36 196,74 196,154 128,216 60,154 60,74" fill="none" stroke="${accent}" stroke-opacity="0.35" stroke-width="4"/>`;

  const svg = `
    <svg xmlns="http://www.w3.org/2000/svg" width="256" height="256" viewBox="0 0 256 256">
      <defs>
        <linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="${bg}"/>
          <stop offset="100%" stop-color="#0B0D12"/>
        </linearGradient>
      </defs>
      <rect x="8" y="8" width="240" height="240" rx="34" fill="url(#g)" stroke="${accent}" stroke-width="6"/>
      ${crownMarkup}
      <text x="128" y="148" text-anchor="middle" font-family="Rajdhani, system-ui, sans-serif" font-weight="700" font-size="78" fill="#F4F6FA">${initials}</text>
      <text x="128" y="192" text-anchor="middle" font-family="Inter, system-ui, sans-serif" font-weight="700" font-size="20" letter-spacing="2" fill="${accent}">${subText}</text>
    </svg>
  `.trim();

  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}
