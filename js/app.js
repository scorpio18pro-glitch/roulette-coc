import {
  TOWN_HALLS,
  TROOPS,
  SUPER_TROOPS,
  SPELLS,
  HEROES,
  HERO_EQUIPMENT,
  HERO_PETS,
  buildFallbackDataUri,
} from './data.js?v=20261231k';
import { SoundEngine } from './audio.js?v=20261231k';
import { RouletteWheel } from './wheel.js?v=20261231k';

/* ---------- Application State ---------- */
const state = {
  th: 8,                    // Default TH8
  showHighTh: false,        // Toggle for TH12-TH16
  mode: 'balanced',         // 'balanced' | 'chaos'
  noDuplicates: true,
  superTroopsEnabled: false,// Super Sauna (TH11+, max 2 distinct Super Troops per army)
  equipmentMode: 'off',     // 'off' | 'common' | 'all'
  petsEnabled: false,       // true | false (Pet House unlocks at TH14+)
  phase: 'troops',          // 'troops' | 'spells' | 'heroes'
  troopsArmy: [],           // [{ unit, qty }]
  spellsArmy: [],           // [{ unit, qty }]
  heroesArmy: [],           // [{ unit, qty: 1, equipment: [], pet: null }]
  pendingUnit: null,        // Unit rolled on Wheel 1 awaiting Wheel 2
  busy: false,              // Locks controls during spin animations
  fillerFallbackActive: false,
};

const sound = new SoundEngine();
const imageCache = new Map();
const fallbackUriCache = new Map();

/* ---------- DOM References ---------- */
const el = {
  thStrip: document.getElementById('thStrip'),
  btnToggleHighTh: document.getElementById('btnToggleHighTh'),
  chkNoDuplicates: document.getElementById('chkNoDuplicates'),
  chkSuperTroops: document.getElementById('chkSuperTroops'),
  chkPetsEnabled: document.getElementById('chkPetsEnabled'),
  eqThHint: document.getElementById('eqThHint'),
  superThHint: document.getElementById('superThHint'),
  petsThHint: document.getElementById('petsThHint'),
  tabTroops: document.getElementById('tabTroops'),
  tabSpells: document.getElementById('tabSpells'),
  tabHeroes: document.getElementById('tabHeroes'),
  troopsCounter: document.getElementById('troopsCounter'),
  spellsCounter: document.getElementById('spellsCounter'),
  heroesCounter: document.getElementById('heroesCounter'),
  troopsProgress: document.getElementById('troopsProgress'),
  spellsProgress: document.getElementById('spellsProgress'),
  heroesProgress: document.getElementById('heroesProgress'),
  statusBanner: document.getElementById('statusBanner'),
  statusBannerText: document.getElementById('statusBannerText'),

  unitWheelTitle: document.getElementById('unitWheelTitle'),
  unitPoolMeta: document.getElementById('unitPoolMeta'),
  unitWheelCanvas: document.getElementById('unitWheelCanvas'),
  selectedUnitThumb: document.getElementById('selectedUnitThumb'),
  selectedUnitName: document.getElementById('selectedUnitName'),
  selectedUnitSpace: document.getElementById('selectedUnitSpace'),
  btnSpinUnit: document.getElementById('btnSpinUnit'),

  qtyPoolMeta: document.getElementById('qtyPoolMeta'),
  qtyWheelCanvas: document.getElementById('qtyWheelCanvas'),
  selectedQtyLabel: document.getElementById('selectedQtyLabel'),
  selectedQtySub: document.getElementById('selectedQtySub'),
  btnSpinQty: document.getElementById('btnSpinQty'),

  btnQuickSpin: document.getElementById('btnQuickSpin'),
  btnAutoFill: document.getElementById('btnAutoFill'),
  btnCopyDiscord: document.getElementById('btnCopyDiscord'),
  btnOpenCoc: document.getElementById('btnOpenCoc'),
  btnReset: document.getElementById('btnReset'),
  btnClearTroops: document.getElementById('btnClearTroops'),
  btnClearSpells: document.getElementById('btnClearSpells'),
  btnClearHeroes: document.getElementById('btnClearHeroes'),

  armyTroopsPill: document.getElementById('armyTroopsPill'),
  armySpellsPill: document.getElementById('armySpellsPill'),
  armyHeroesPill: document.getElementById('armyHeroesPill'),
  troopsGrid: document.getElementById('troopsGrid'),
  spellsGrid: document.getElementById('spellsGrid'),
  heroesGrid: document.getElementById('heroesGrid'),

  btnObsMode: document.getElementById('btnObsMode'),
  headerModeBadge: document.getElementById('headerModeBadge'),
  headerModeText: document.getElementById('headerModeText'),
  btnMute: document.getElementById('btnMute'),
  iconSoundOn: document.getElementById('iconSoundOn'),
  iconSoundOff: document.getElementById('iconSoundOff'),
  muteLabel: document.getElementById('muteLabel'),
  toast: document.getElementById('toast'),
};

/* ---------- Wheels ---------- */
const unitWheel = new RouletteWheel(el.unitWheelCanvas, {
  mode: 'unit',
  imageCache,
  onTick: (pitch) => sound.playTick(pitch),
});

const qtyWheel = new RouletteWheel(el.qtyWheelCanvas, {
  mode: 'quantity',
  onTick: (pitch) => sound.playTick(pitch * 1.08),
});

/* ---------- Helpers ---------- */
function getThConfig() {
  return TOWN_HALLS.find((t) => t.th === state.th) || TOWN_HALLS[1];
}

function getUnitFallback(unit) {
  if (!fallbackUriCache.has(unit.id)) {
    fallbackUriCache.set(unit.id, buildFallbackDataUri(unit));
  }
  return fallbackUriCache.get(unit.id);
}

function getUnitImageSrc(unit) {
  return unit.image || getUnitFallback(unit);
}

function getArmyList(phase = state.phase) {
  if (phase === 'troops') return state.troopsArmy;
  if (phase === 'spells') return state.spellsArmy;
  return state.heroesArmy;
}

function getPhaseCapacity(phase = state.phase) {
  const cfg = getThConfig();
  if (phase === 'troops') return cfg.troopCap;
  if (phase === 'spells') return cfg.spellCap;
  return cfg.heroCap;
}

function getUsedSpace(phase = state.phase) {
  const list = getArmyList(phase);
  return list.reduce((sum, entry) => sum + entry.unit.space * entry.qty, 0);
}

function getRemainingSpace(phase = state.phase) {
  return Math.max(0, getPhaseCapacity(phase) - getUsedSpace(phase));
}

function isSuperTroopsActiveForTh() {
  return state.superTroopsEnabled && state.th >= 11;
}

function getCatalogForPhase(phase = state.phase) {
  if (phase === 'troops') {
    return isSuperTroopsActiveForTh() ? [...TROOPS, ...SUPER_TROOPS] : TROOPS;
  }
  if (phase === 'spells') return SPELLS;
  return HEROES;
}

function shuffleCopy(arr) {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

/* ---------- Hero Equipment & Pets Randomizers ---------- */
function isEquipmentActiveForTh() {
  return state.equipmentMode !== 'off' && state.th >= 8;
}

function isPetsActiveForTh() {
  return state.petsEnabled && state.th >= 14;
}

function pickRandomEquipmentForHero(heroId) {
  if (!isEquipmentActiveForTh()) return [];
  const pool = HERO_EQUIPMENT.filter((eq) => {
    if (eq.heroId !== heroId) return false;
    if (eq.minTh > state.th) return false;
    if (state.equipmentMode === 'common' && eq.rarity !== 'common') return false;
    return true;
  });

  if (pool.length < 2) return pool;
  return shuffleCopy(pool).slice(0, 2);
}

function pickRandomPet(usedPetIds = new Set()) {
  if (!isPetsActiveForTh()) return null;
  const pool = HERO_PETS.filter(
    (pet) => pet.minTh <= state.th && !usedPetIds.has(pet.id)
  );
  if (pool.length === 0) return null;
  return pool[Math.floor(Math.random() * pool.length)];
}

function syncHeroLoadouts({ updateEquipment = false, updatePets = false }) {
  const usedPets = new Set();
  if (!updatePets) {
    state.heroesArmy.forEach((entry) => {
      if (entry.pet) usedPets.add(entry.pet.id);
    });
  }

  state.heroesArmy.forEach((entry) => {
    if (updateEquipment) {
      entry.equipment = pickRandomEquipmentForHero(entry.unit.id);
    }
    if (updatePets) {
      const pet = pickRandomPet(usedPets);
      entry.pet = pet;
      if (pet) usedPets.add(pet.id);
    }
  });
}

function rerollSingleHeroLoadout(heroId) {
  if (state.busy) return;
  const entry = state.heroesArmy.find((e) => e.unit.id === heroId);
  if (!entry) return;

  if (isEquipmentActiveForTh()) {
    entry.equipment = pickRandomEquipmentForHero(heroId);
  }
  if (isPetsActiveForTh()) {
    const otherPets = new Set(
      state.heroesArmy
        .filter((e) => e.unit.id !== heroId && e.pet)
        .map((e) => e.pet.id)
    );
    const nextPet = pickRandomPet(otherPets);
    if (nextPet) entry.pet = nextPet;
  }

  sound.playSelect(false);
  renderAll();
  showToast(`Équipement / familier relancé pour ${entry.unit.nameFr}`);
}

/**
 * Computes eligible units for the current phase, TH, remaining space, and No-Duplicates setting.
 */
function computeEligibleUnits(phase = state.phase) {
  const remaining = getRemainingSpace(phase);
  if (remaining <= 0) {
    return { units: [], fillerReactivated: false };
  }

  const catalog = getCatalogForPhase(phase);
  let unlockedFitting = catalog.filter(
    (u) => u.minTh <= state.th && u.space <= remaining
  );

  // Authentic Clash of Clans rule: max 2 distinct Super Troops active in an army
  if (phase === 'troops' && isSuperTroopsActiveForTh()) {
    const activeSuperIds = new Set(
      state.troopsArmy.filter((e) => e.unit.isSuper).map((e) => e.unit.id)
    );
    if (activeSuperIds.size >= 2) {
      unlockedFitting = unlockedFitting.filter(
        (u) => !u.isSuper || activeSuperIds.has(u.id)
      );
    }
  }

  // Heroes are always unique
  if (phase === 'heroes') {
    const drawnIds = new Set(state.heroesArmy.map((e) => e.unit.id));
    const availableHeroes = unlockedFitting.filter((u) => !drawnIds.has(u.id));
    return { units: availableHeroes, fillerReactivated: false };
  }

  if (!state.noDuplicates) {
    return { units: unlockedFitting, fillerReactivated: false };
  }

  const army = getArmyList(phase);
  const drawnIds = new Set(army.map((e) => e.unit.id));
  const nonDup = unlockedFitting.filter((u) => !drawnIds.has(u.id));

  const needsFiller = remaining <= 4 || nonDup.length === 0;
  if (!needsFiller) {
    return { units: nonDup, fillerReactivated: false };
  }

  const fillers = unlockedFitting.filter((u) => u.filler);
  const mergedMap = new Map();
  nonDup.forEach((u) => mergedMap.set(u.id, u));
  fillers.forEach((u) => mergedMap.set(u.id, u));

  const merged = Array.from(mergedMap.values());
  if (merged.length > 0) {
    const actuallyReenabled = fillers.some((f) => drawnIds.has(f.id));
    return { units: merged, fillerReactivated: actuallyReenabled };
  }

  return { units: unlockedFitting, fillerReactivated: true };
}

/**
 * Builds dynamic quantity options for Wheel 2 based on remaining space & mode.
 */
function buildQuantityOptions(unit, remaining) {
  const rawMax = Math.floor(remaining / unit.space);
  if (rawMax <= 0) return [];

  const maxQty =
    state.mode === 'balanced'
      ? Math.max(1, Math.min(rawMax, unit.balancedMax))
      : rawMax;

  let qtys = [];
  if (maxQty <= 12) {
    for (let q = 1; q <= maxQty; q++) qtys.push(q);
  } else {
    const slices = 14;
    const set = new Set([1, maxQty]);
    for (let i = 1; i < slices - 1; i++) {
      const val = Math.round(1 + (i * (maxQty - 1)) / (slices - 1));
      set.add(val);
    }
    qtys = Array.from(set).sort((a, b) => a - b);
  }

  return qtys.map((qty) => ({
    qty,
    totalSpace: qty * unit.space,
  }));
}

function addUnitToArmy(unit, qty, phase = state.phase) {
  const army = getArmyList(phase);
  const existing = army.find((e) => e.unit.id === unit.id);
  if (existing) {
    if (phase === 'heroes') return;
    existing.qty += qty;
    return;
  }

  if (phase === 'heroes') {
    const usedPets = new Set(
      state.heroesArmy.filter((e) => e.pet).map((e) => e.pet.id)
    );
    army.push({
      unit,
      qty: 1,
      equipment: pickRandomEquipmentForHero(unit.id),
      pet: pickRandomPet(usedPets),
    });
  } else {
    army.push({ unit, qty });
  }
}

let toastTimer = null;
function showToast(message) {
  el.toast.textContent = message;
  el.toast.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    el.toast.classList.remove('show');
  }, 2400);
}

/* ---------- Asset Preloader ---------- */
function preloadAllImages() {
  const allUnits = [...TROOPS, ...SUPER_TROOPS, ...SPELLS, ...HEROES];
  allUnits.forEach((unit) => {
    const img = new Image();
    img.decoding = 'async';
    img.onload = () => {
      imageCache.set(unit.id, img);
      if (!unitWheel.isSpinning) unitWheel.draw();
    };
    img.onerror = () => {
      const fallbackImg = new Image();
      fallbackImg.onload = () => {
        imageCache.set(unit.id, fallbackImg);
        if (!unitWheel.isSpinning) unitWheel.draw();
      };
      fallbackImg.src = getUnitFallback(unit);
    };
    img.src = getUnitImageSrc(unit);
  });
}

/* ---------- UI Rendering ---------- */
function renderThButtons() {
  el.thStrip.innerHTML = '';
  const visibleThs = state.showHighTh
    ? TOWN_HALLS
    : TOWN_HALLS.filter((t) => t.th <= 11 || t.th === state.th);

  visibleThs.forEach((cfg) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = `th-btn${cfg.th === state.th ? ' active' : ''}`;
    btn.textContent = cfg.label;
    btn.disabled = state.busy;
    btn.addEventListener('click', () => handleThChange(cfg.th));
    el.thStrip.appendChild(btn);
  });

  el.btnToggleHighTh.textContent = state.showHighTh ? 'Masquer TH12–16' : 'TH12–TH16 +';
}

function renderHeroOptionHints() {
  // Blacksmith unlocks at TH8
  if (state.th < 8) {
    el.eqThHint.classList.remove('hidden');
    el.eqThHint.classList.remove('active');
    el.eqThHint.textContent = 'TH8+';
  } else {
    el.eqThHint.classList.add('hidden');
  }

  // Super Sauna unlocks at TH11 (max 2 active)
  if (state.th >= 11) {
    const activeSupers = state.troopsArmy.filter((e) => e.unit.isSuper).length;
    el.superThHint.textContent = state.superTroopsEnabled
      ? `${activeSupers}/2`
      : 'DISPO';
    el.superThHint.classList.toggle('active', state.superTroopsEnabled);
  } else {
    el.superThHint.textContent = 'TH11+';
    el.superThHint.classList.remove('active');
  }

  // Pet House unlocks at TH14
  if (state.th >= 14) {
    el.petsThHint.textContent = state.petsEnabled ? 'ACTIF' : 'DISPO';
    el.petsThHint.classList.toggle('active', state.petsEnabled);
  } else {
    el.petsThHint.textContent = 'TH14+';
    el.petsThHint.classList.remove('active');
  }

  document.querySelectorAll('.eq-btn').forEach((b) => {
    b.classList.toggle('active', b.dataset.eq === state.equipmentMode);
    b.disabled = state.busy;
  });
  el.chkSuperTroops.checked = state.superTroopsEnabled;
  el.chkSuperTroops.disabled = state.busy;
  el.chkPetsEnabled.checked = state.petsEnabled;
  el.chkPetsEnabled.disabled = state.busy;
}

function renderCapacityBars() {
  const phases = [
    {
      key: 'troops',
      counter: el.troopsCounter,
      progress: el.troopsProgress,
      pill: el.armyTroopsPill,
      tab: el.tabTroops,
    },
    {
      key: 'spells',
      counter: el.spellsCounter,
      progress: el.spellsProgress,
      pill: el.armySpellsPill,
      tab: el.tabSpells,
    },
    {
      key: 'heroes',
      counter: el.heroesCounter,
      progress: el.heroesProgress,
      pill: el.armyHeroesPill,
      tab: el.tabHeroes,
    },
  ];

  phases.forEach(({ key, counter, progress, pill, tab }) => {
    const used = getUsedSpace(key);
    const cap = getPhaseCapacity(key);
    const pct = cap > 0 ? Math.min(100, (used / cap) * 100) : 100;
    const full = used >= cap;

    counter.textContent = `${used} / ${cap}`;
    counter.classList.toggle('full', full);
    progress.style.width = `${pct}%`;
    progress.classList.toggle('full', full);

    pill.textContent = `${used} / ${cap}`;
    pill.classList.toggle('full', full);

    tab.classList.toggle('active', state.phase === key);
  });
}

function renderArmyGrid(container, armyList, phase) {
  container.innerHTML = '';

  if (armyList.length === 0) {
    const empty = document.createElement('div');
    empty.className = 'empty-army';
    if (phase === 'troops') {
      empty.textContent = 'Aucune troupe tirée. Lancez la roulette ou cliquez sur Armée Complète Auto.';
    } else if (phase === 'spells') {
      empty.textContent = 'Aucun sort tiré. Passez sur Sorts ou utilisez Armée Complète Auto.';
    } else {
      empty.textContent = 'Aucun héros tiré. Passez sur l’onglet Héros ou utilisez Armée Complète Auto.';
    }
    container.appendChild(empty);
    return;
  }

  armyList.forEach((entry) => {
    const { unit, qty } = entry;
    const totalSpace = unit.space * qty;

    const card = document.createElement('article');
    const typeClass =
      phase === 'heroes'
        ? 'hero-unit'
        : unit.isSuper
          ? 'super-unit'
          : unit.type === 'dark'
            ? 'dark-unit'
            : 'elixir-unit';
    card.className = `unit-card ${typeClass}`;

    const badge = document.createElement('span');
    badge.className = 'card-qty-badge';
    badge.textContent = `x${qty}`;

    const removeBtn = document.createElement('button');
    removeBtn.type = 'button';
    removeBtn.className = 'card-remove-btn';
    removeBtn.setAttribute('aria-label', `Supprimer ${unit.nameFr}`);
    removeBtn.textContent = '×';
    removeBtn.disabled = state.busy;
    removeBtn.addEventListener('click', () => removeUnitEntry(unit.id, phase));

    const imgWrap = document.createElement('div');
    imgWrap.className = 'card-img-wrap';

    const img = document.createElement('img');
    img.className = 'card-img';
    img.src = getUnitImageSrc(unit);
    img.alt = unit.nameFr;
    img.loading = 'lazy';
    img.onerror = () => {
      img.onerror = null;
      img.src = getUnitFallback(unit);
    };
    imgWrap.appendChild(img);

    const name = document.createElement('div');
    name.className = 'card-name';
    name.textContent = unit.nameFr;

    card.append(badge, removeBtn, imgWrap, name);

    // Hero Equipment & Pet Loadout tags inside Hero card
    if (phase === 'heroes') {
      const hasEq = Array.isArray(entry.equipment) && entry.equipment.length > 0;
      const hasPet = Boolean(entry.pet);

      if (hasEq || hasPet) {
        const loadoutWrap = document.createElement('div');
        loadoutWrap.className = 'card-loadout';

        if (hasEq) {
          entry.equipment.forEach((eq) => {
            const tag = document.createElement('div');
            const rarityClass =
              eq.rarity === 'legendary'
                ? ' legendary'
                : eq.rarity === 'epic'
                  ? ' epic'
                  : '';
            tag.className = `loadout-tag${rarityClass}`;
            if (eq.image) {
              const icon = document.createElement('img');
              icon.className = 'loadout-icon';
              icon.src = eq.image;
              icon.alt = eq.nameFr;
              icon.loading = 'lazy';
              icon.onerror = () => {
                const dot = document.createElement('span');
                dot.className = 'loadout-dot';
                icon.replaceWith(dot);
              };
              tag.appendChild(icon);
            } else {
              const dot = document.createElement('span');
              dot.className = 'loadout-dot';
              tag.appendChild(dot);
            }
            const text = document.createElement('span');
            text.textContent = eq.nameFr;
            tag.appendChild(text);
            loadoutWrap.appendChild(tag);
          });
        }

        if (hasPet) {
          const petTag = document.createElement('div');
          petTag.className = 'loadout-tag pet';
          if (entry.pet.image) {
            const icon = document.createElement('img');
            icon.className = 'loadout-icon';
            icon.src = entry.pet.image;
            icon.alt = entry.pet.nameFr;
            icon.loading = 'lazy';
            icon.onerror = () => {
              const dot = document.createElement('span');
              dot.className = 'loadout-dot';
              icon.replaceWith(dot);
            };
            petTag.appendChild(icon);
          } else {
            const dot = document.createElement('span');
            dot.className = 'loadout-dot';
            petTag.appendChild(dot);
          }
          const text = document.createElement('span');
          text.textContent = entry.pet.nameFr;
          petTag.appendChild(text);
          loadoutWrap.appendChild(petTag);
        }

        card.appendChild(loadoutWrap);

        const rerollBtn = document.createElement('button');
        rerollBtn.type = 'button';
        rerollBtn.className = 'card-reroll-btn';
        rerollBtn.textContent = 'Relancer gear';
        rerollBtn.disabled = state.busy;
        rerollBtn.addEventListener('click', () => rerollSingleHeroLoadout(unit.id));
        card.appendChild(rerollBtn);
      }
    }

    const space = document.createElement('div');
    space.className = 'card-space';
    space.textContent = phase === 'heroes' ? '1 héros' : `${totalSpace} pl.`;

    card.appendChild(space);
    container.appendChild(card);
  });
}

function renderWheelsAndControls() {
  const isHeroPhase = state.phase === 'heroes';
  const remaining = getRemainingSpace();
  const { units, fillerReactivated } = computeEligibleUnits();
  const isFull = remaining === 0 || (isHeroPhase && units.length === 0);
  state.fillerFallbackActive = fillerReactivated;

  if (fillerReactivated && !isFull) {
    el.statusBanner.classList.remove('hidden');
    el.statusBannerText.textContent =
      state.phase === 'troops'
        ? `Fin de camp (${remaining} pl. restantes) : petites unités (Barbare, Archer, Gobelin, Sapeur, Gargouille) réactivées automatiquement.`
        : `Fin d'usine (${remaining} pl. restantes) : sorts à 1 place réactivés automatiquement.`;
  } else {
    el.statusBanner.classList.add('hidden');
  }

  const phaseTitles = { troops: 'Troupe', spells: 'Sort', heroes: 'Héros' };
  const phaseUnitWord = { troops: 'troupes', spells: 'sorts', heroes: 'héros' };

  el.unitWheelTitle.textContent = phaseTitles[state.phase];
  el.unitPoolMeta.textContent = isFull
    ? 'Capacité complète'
    : isHeroPhase
      ? `${units.length} héros dispo • ${remaining} slot${remaining > 1 ? 's' : ''}`
      : `${units.length} ${phaseUnitWord[state.phase]} • ${remaining} pl. libres`;

  if (!unitWheel.isSpinning) {
    unitWheel.setItems(units, isFull ? 'COMPLET' : 'AUCUNE UNITÉ');
  }

  if (isHeroPhase) {
    state.pendingUnit = null;
    if (!qtyWheel.isSpinning) {
      qtyWheel.setItems([], isFull ? 'HÉROS COMPLETS' : 'HÉROS UNIQUE (x1)');
    }
    el.selectedUnitThumb.style.display = 'none';
    el.selectedUnitName.textContent = isFull
      ? 'Slots de héros remplis'
      : 'Chaque tirage ajoute 1 héros unique';
    el.selectedUnitSpace.textContent = isFull ? 'OK' : `${remaining} slot${remaining > 1 ? 's' : ''}`;

    const gearSummary = [];
    if (isEquipmentActiveForTh()) {
      gearSummary.push(state.equipmentMode === 'common' ? 'Équip. Communs' : 'Tous Équip.');
    }
    if (isPetsActiveForTh()) {
      gearSummary.push('Familiers');
    }

    el.qtyPoolMeta.textContent = gearSummary.length ? gearSummary.join(' + ') : 'Automatique (x1)';
    el.selectedQtyLabel.textContent = gearSummary.length
      ? `Auto : x1 + ${gearSummary.join(' + ')}`
      : 'Quantité fixe : x1 par héros';
    el.selectedQtySub.textContent = 'Ajout direct';
  } else if (state.pendingUnit && remaining >= state.pendingUnit.space) {
    const qtyItems = buildQuantityOptions(state.pendingUnit, remaining);
    if (!qtyWheel.isSpinning) {
      qtyWheel.setItems(qtyItems, '—');
    }

    el.selectedUnitThumb.src = getUnitImageSrc(state.pendingUnit);
    el.selectedUnitThumb.onerror = () => {
      el.selectedUnitThumb.onerror = null;
      el.selectedUnitThumb.src = getUnitFallback(state.pendingUnit);
    };
    el.selectedUnitThumb.style.display = 'block';
    el.selectedUnitName.textContent = state.pendingUnit.nameFr;
    el.selectedUnitSpace.textContent = `${state.pendingUnit.space} pl. / unité`;

    const maxQty = qtyItems.length ? qtyItems[qtyItems.length - 1].qty : 0;
    const modeTag = state.mode === 'balanced' ? 'Équilibré' : 'Chaos Total';
    el.qtyPoolMeta.textContent = `1 à x${maxQty} (${modeTag})`;
    el.selectedQtyLabel.textContent = `Prêt pour ${state.pendingUnit.nameFr}`;
    el.selectedQtySub.textContent = `Max ${maxQty * state.pendingUnit.space} pl.`;
  } else {
    state.pendingUnit = null;
    if (!qtyWheel.isSpinning) {
      qtyWheel.setItems([], isFull ? 'COMPLET' : 'EN ATTENTE');
    }

    el.selectedUnitThumb.style.display = 'none';
    el.selectedUnitName.textContent = isFull
      ? state.phase === 'troops'
        ? 'Camps remplis à 100%'
        : 'Usine de sorts remplie à 100%'
      : 'Prêt pour le tirage';
    el.selectedUnitSpace.textContent = isFull ? 'OK' : `${remaining} pl. libres`;

    el.qtyPoolMeta.textContent = isFull ? 'Capacité complète' : "En attente d'unité";
    el.selectedQtyLabel.textContent = isFull
      ? 'Tirage terminé'
      : "Sélectionnez d'abord une unité";
    el.selectedQtySub.textContent = '—';
  }

  const hasAnyUnits =
    state.troopsArmy.length > 0 ||
    state.spellsArmy.length > 0 ||
    state.heroesArmy.length > 0;

  el.btnSpinUnit.disabled = state.busy || isFull || units.length === 0;
  el.btnSpinQty.disabled = state.busy || isHeroPhase || !state.pendingUnit || isFull;
  el.btnQuickSpin.disabled = state.busy || isFull || units.length === 0;
  el.btnAutoFill.disabled = state.busy;
  el.btnReset.disabled = state.busy || !hasAnyUnits;
  el.btnClearTroops.disabled = state.busy || state.troopsArmy.length === 0;
  el.btnClearSpells.disabled = state.busy || state.spellsArmy.length === 0;
  el.btnClearHeroes.disabled = state.busy || state.heroesArmy.length === 0;
  el.btnCopyDiscord.disabled = !hasAnyUnits;

  const cocLink = buildCocArmyLink();
  if (cocLink) {
    el.btnOpenCoc.href = cocLink;
    el.btnOpenCoc.classList.remove('disabled');
    el.btnOpenCoc.setAttribute('aria-disabled', 'false');
  } else {
    el.btnOpenCoc.href = '#';
    el.btnOpenCoc.classList.add('disabled');
    el.btnOpenCoc.setAttribute('aria-disabled', 'true');
  }
  el.chkNoDuplicates.disabled = state.busy;
  el.headerModeBadge.disabled = state.busy;
  el.headerModeBadge.classList.toggle('balanced', state.mode === 'balanced');
  el.headerModeBadge.classList.toggle('chaos', state.mode === 'chaos');
  el.headerModeText.textContent = state.mode === 'balanced' ? 'Équilibré' : 'Chaos Total';

  document.querySelectorAll('.seg-btn, .phase-tab').forEach((b) => {
    b.disabled = state.busy;
  });
}

function renderMuteButton() {
  const muted = sound.isMuted();
  el.btnMute.setAttribute('aria-pressed', String(muted));
  el.iconSoundOn.style.display = muted ? 'none' : 'block';
  el.iconSoundOff.style.display = muted ? 'block' : 'none';
  el.muteLabel.textContent = muted ? 'Muet' : 'Son';
}

function renderAll() {
  renderThButtons();
  renderHeroOptionHints();
  renderCapacityBars();
  renderArmyGrid(el.troopsGrid, state.troopsArmy, 'troops');
  renderArmyGrid(el.spellsGrid, state.spellsArmy, 'spells');
  renderArmyGrid(el.heroesGrid, state.heroesArmy, 'heroes');
  renderWheelsAndControls();
  renderMuteButton();
}

/* ---------- Core Actions ---------- */
function handleThChange(newTh) {
  if (state.busy || newTh === state.th) return;
  state.th = newTh;
  state.troopsArmy = [];
  state.spellsArmy = [];
  state.heroesArmy = [];
  state.pendingUnit = null;
  renderAll();
  showToast(
    `HDV changé : TH${newTh} (${getPhaseCapacity('troops')} pl. / ${getPhaseCapacity('spells')} sorts / ${getPhaseCapacity('heroes')} héros)`
  );
}

function removeUnitEntry(unitId, phase) {
  if (state.busy) return;
  if (phase === 'troops') {
    state.troopsArmy = state.troopsArmy.filter((e) => e.unit.id !== unitId);
  } else if (phase === 'spells') {
    state.spellsArmy = state.spellsArmy.filter((e) => e.unit.id !== unitId);
  } else {
    state.heroesArmy = state.heroesArmy.filter((e) => e.unit.id !== unitId);
  }
  if (state.pendingUnit && state.pendingUnit.id === unitId) {
    state.pendingUnit = null;
  }
  sound.playRemove();
  renderAll();
}

async function spinUnitWheel(durationMs = 2600) {
  if (state.busy) return null;
  const { units } = computeEligibleUnits();
  if (units.length === 0) return null;

  state.busy = true;
  state.pendingUnit = null;
  unitWheel.setItems(units);
  if (state.phase !== 'heroes') {
    qtyWheel.setItems([], 'TIRAGE EN COURS...');
  }
  renderAll();

  const res = await unitWheel.spin({ durationMs });
  state.busy = false;

  if (!res) {
    renderAll();
    return null;
  }

  if (state.phase === 'heroes') {
    addUnitToArmy(res.item, 1, 'heroes');
    const rem = getRemainingSpace('heroes');
    if (rem === 0) {
      sound.playComplete();
      showToast(`Héros tiré : ${res.item.nameFr} (slots complets)`);
    } else {
      sound.playSelect(true);
      showToast(`Héros tiré : ${res.item.nameFr}`);
    }
    renderAll();
    return res.item;
  }

  state.pendingUnit = res.item;
  sound.playSelect(false);
  renderAll();
  return res.item;
}

async function spinQuantityWheel(durationMs = 2200) {
  if (state.busy || !state.pendingUnit || state.phase === 'heroes') return null;
  const remaining = getRemainingSpace();
  const unit = state.pendingUnit;
  const qtyOptions = buildQuantityOptions(unit, remaining);
  if (qtyOptions.length === 0) return null;

  state.busy = true;
  qtyWheel.setItems(qtyOptions);
  renderAll();

  const res = await qtyWheel.spin({ durationMs });
  state.busy = false;

  if (!res) {
    renderAll();
    return null;
  }

  const chosen = res.item;
  addUnitToArmy(unit, chosen.qty, state.phase);
  state.pendingUnit = null;

  el.selectedQtyLabel.textContent = `Ajouté : ${chosen.qty}x ${unit.nameFr}`;
  el.selectedQtySub.textContent = `${chosen.totalSpace} pl.`;

  if (getRemainingSpace() === 0) {
    sound.playComplete();
    showToast(
      state.phase === 'troops'
        ? `Camps TH${state.th} complets (${getPhaseCapacity('troops')}/${getPhaseCapacity('troops')})`
        : `Usine de sorts TH${state.th} complète (${getPhaseCapacity('spells')}/${getPhaseCapacity('spells')})`
    );
  } else {
    sound.playSelect(true);
  }

  renderAll();
  return chosen;
}

async function runQuickSpin() {
  if (state.busy) return;
  if (getRemainingSpace() === 0) return;

  if (state.phase === 'heroes') {
    await spinUnitWheel(1650);
    return;
  }

  if (!state.pendingUnit) {
    const picked = await spinUnitWheel(1650);
    if (!picked) return;
    await new Promise((r) => setTimeout(r, 340));
  }

  await spinQuantityWheel(1450);
}

function autoFillSinglePhase(phase) {
  let guard = 0;

  if (phase === state.phase && state.pendingUnit && phase !== 'heroes') {
    const rem = getRemainingSpace(phase);
    const opts = buildQuantityOptions(state.pendingUnit, rem);
    if (opts.length > 0) {
      const pick = opts[Math.floor(Math.random() * opts.length)];
      addUnitToArmy(state.pendingUnit, pick.qty, phase);
    }
    state.pendingUnit = null;
  }

  while (getRemainingSpace(phase) > 0 && guard < 120) {
    guard++;
    const { units } = computeEligibleUnits(phase);
    if (units.length === 0) break;

    const unit = units[Math.floor(Math.random() * units.length)];
    if (phase === 'heroes') {
      addUnitToArmy(unit, 1, 'heroes');
      continue;
    }

    const rem = getRemainingSpace(phase);
    const qtyOpts = buildQuantityOptions(unit, rem);
    if (qtyOpts.length === 0) break;

    const chosen = qtyOpts[Math.floor(Math.random() * qtyOpts.length)];
    addUnitToArmy(unit, chosen.qty, phase);
  }
}

/**
 * Generates or completes the ENTIRE army in one click: Troops + Spells + Heroes (+ Equipment / Pets if enabled).
 * If everything is already 100% full, resets and rolls a brand-new complete army.
 */
function autoFillCompleteArmy() {
  if (state.busy) return;

  const allAlreadyFull =
    getRemainingSpace('troops') === 0 &&
    getRemainingSpace('spells') === 0 &&
    (getRemainingSpace('heroes') === 0 || computeEligibleUnits('heroes').units.length === 0);

  if (allAlreadyFull) {
    state.troopsArmy = [];
    state.spellsArmy = [];
    state.heroesArmy = [];
    state.pendingUnit = null;
  }

  autoFillSinglePhase('troops');
  autoFillSinglePhase('spells');
  autoFillSinglePhase('heroes');

  sound.playComplete();
  renderAll();
  showToast(
    `Armée TH${state.th} complète générée (${getUsedSpace('troops')}/${getPhaseCapacity('troops')} pl. • ${getUsedSpace('spells')}/${getPhaseCapacity('spells')} sorts • ${getUsedSpace('heroes')}/${getPhaseCapacity('heroes')} héros)`
  );
}

/**
 * Builds the official Supercell Clash of Clans deep link:
 * https://link.clashofclans.com/en?action=CopyArmy&army=h{heroId}[p{petId}][e{eq1}_{eq2}]-...u{qty}x{id}-...s{qty}x{id}-...
 */
function buildCocArmyLink() {
  const heroesSegment = state.heroesArmy
    .filter((e) => typeof e.unit.cocId === 'number' && e.qty > 0)
    .map((e) => {
      let token = `${e.unit.cocId}`;
      if (isPetsActiveForTh() && e.pet && typeof e.pet.cocId === 'number') {
        token += `p${e.pet.cocId}`;
      }
      if (
        isEquipmentActiveForTh() &&
        Array.isArray(e.equipment) &&
        e.equipment.length === 2
      ) {
        token += `e${e.equipment[0].cocId}_${e.equipment[1].cocId}`;
      }
      return token;
    })
    .join('-');

  const troopsSegment = state.troopsArmy
    .filter((e) => typeof e.unit.cocId === 'number' && e.qty > 0)
    .map((e) => `${e.qty}x${e.unit.cocId}`)
    .join('-');

  const spellsSegment = state.spellsArmy
    .filter((e) => typeof e.unit.cocId === 'number' && e.qty > 0)
    .map((e) => `${e.qty}x${e.unit.cocId}`)
    .join('-');

  const armyParam =
    `${heroesSegment ? `h${heroesSegment}` : ''}` +
    `${troopsSegment ? `u${troopsSegment}` : ''}` +
    `${spellsSegment ? `s${spellsSegment}` : ''}`;

  if (!armyParam) return '';

  return `https://link.clashofclans.com/en?action=CopyArmy&army=${armyParam}`;
}

function buildDiscordExportText() {
  const thLabel = `TH${state.th}`;
  const troopsUsed = getUsedSpace('troops');
  const troopsCap = getPhaseCapacity('troops');
  const spellsUsed = getUsedSpace('spells');
  const spellsCap = getPhaseCapacity('spells');
  const heroesUsed = getUsedSpace('heroes');
  const heroesCap = getPhaseCapacity('heroes');

  const parts = [];

  if (state.troopsArmy.length > 0) {
    const troopsList = state.troopsArmy
      .map((e) => `${e.qty}x ${e.unit.nameEn}`)
      .join(', ');
    parts.push(`${thLabel} Random Army — ${troopsUsed}/${troopsCap} | ${troopsList}`);
  } else {
    parts.push(`${thLabel} Random Army — 0/${troopsCap}`);
  }

  if (state.spellsArmy.length > 0) {
    const spellsList = state.spellsArmy
      .map((e) => `${e.qty}x ${e.unit.nameEn}`)
      .join(', ');
    parts.push(`Spells ${spellsUsed}/${spellsCap}: ${spellsList}`);
  }

  if (state.heroesArmy.length > 0) {
    const heroesList = state.heroesArmy
      .map((e) => {
        const extras = [];
        if (isEquipmentActiveForTh() && e.equipment && e.equipment.length > 0) {
          extras.push(e.equipment.map((eq) => eq.nameEn).join(' + '));
        }
        if (isPetsActiveForTh() && e.pet) {
          extras.push(e.pet.nameEn);
        }
        return extras.length > 0
          ? `${e.unit.nameEn} [${extras.join(' | ')}]`
          : e.unit.nameEn;
      })
      .join(', ');
    parts.push(`Heroes ${heroesUsed}/${heroesCap}: ${heroesList}`);
  }

  const cocLink = buildCocArmyLink();
  const summaryLine = parts.join(' | ');
  return cocLink ? `${summaryLine}\nCopy in-game: ${cocLink}` : summaryLine;
}

async function copyForDiscord() {
  const text = buildDiscordExportText();
  try {
    await navigator.clipboard.writeText(text);
    showToast('Copié pour Discord (EN)');
  } catch {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    document.execCommand('copy');
    document.body.removeChild(ta);
    showToast('Copié pour Discord (EN)');
  }
}

/* ---------- Event Listeners ---------- */
el.btnToggleHighTh.addEventListener('click', () => {
  state.showHighTh = !state.showHighTh;
  renderThButtons();
});

function setMode(nextMode) {
  if (state.busy || nextMode === state.mode) return;
  state.mode = nextMode;
  document.querySelectorAll('.seg-btn').forEach((b) =>
    b.classList.toggle('active', b.dataset.mode === state.mode)
  );
  renderWheelsAndControls();
  showToast(`Difficulté : ${state.mode === 'balanced' ? 'Équilibré' : 'Chaos Total'}`);
}

el.headerModeBadge.addEventListener('click', () => {
  setMode(state.mode === 'balanced' ? 'chaos' : 'balanced');
});

document.querySelectorAll('.seg-btn').forEach((btn) => {
  btn.addEventListener('click', () => setMode(btn.dataset.mode));
});

document.querySelectorAll('.eq-btn').forEach((btn) => {
  btn.addEventListener('click', () => {
    if (state.busy) return;
    state.equipmentMode = btn.dataset.eq;
    syncHeroLoadouts({ updateEquipment: true, updatePets: false });
    renderAll();

    if (state.equipmentMode === 'off') {
      showToast('Équipements héros désactivés');
    } else if (state.th < 8) {
      showToast('Équipements activés (disponibles dès TH8)');
    } else {
      showToast(
        state.equipmentMode === 'common'
          ? 'Équipements héros : Communs uniquement'
          : 'Équipements héros : Tous (Épiques & Légendaires)'
      );
    }
  });
});

el.chkSuperTroops.addEventListener('change', () => {
  if (state.busy) return;
  state.superTroopsEnabled = el.chkSuperTroops.checked;
  if (!state.superTroopsEnabled && state.pendingUnit && state.pendingUnit.isSuper) {
    state.pendingUnit = null;
  }
  renderAll();

  if (!state.superTroopsEnabled) {
    showToast('Super Troupes désactivées');
  } else if (state.th < 11) {
    showToast('Super Troupes activées (disponibles dès TH11, max 2 par armée)');
  } else {
    showToast('Super Troupes activées (max 2 différentes par armée)');
  }
});

el.chkPetsEnabled.addEventListener('change', () => {
  if (state.busy) return;
  state.petsEnabled = el.chkPetsEnabled.checked;
  syncHeroLoadouts({ updateEquipment: false, updatePets: true });
  renderAll();

  if (!state.petsEnabled) {
    showToast('Familiers héros désactivés');
  } else if (state.th < 14) {
    showToast('Familiers activés (s’appliquent automatiquement dès TH14)');
  } else {
    showToast('Familiers héros activés (1 familier unique par héros)');
  }
});

el.chkNoDuplicates.addEventListener('change', () => {
  state.noDuplicates = el.chkNoDuplicates.checked;
  renderWheelsAndControls();
});

[el.tabTroops, el.tabSpells, el.tabHeroes].forEach((tab) => {
  tab.addEventListener('click', () => {
    if (state.busy) return;
    const nextPhase = tab.dataset.phase;
    if (nextPhase === state.phase) return;
    state.phase = nextPhase;
    state.pendingUnit = null;
    renderAll();
  });
});

el.btnSpinUnit.addEventListener('click', () => spinUnitWheel(2550));
el.btnSpinQty.addEventListener('click', () => spinQuantityWheel(2150));
el.btnQuickSpin.addEventListener('click', runQuickSpin);
el.btnAutoFill.addEventListener('click', autoFillCompleteArmy);
el.btnCopyDiscord.addEventListener('click', copyForDiscord);

el.btnReset.addEventListener('click', () => {
  if (state.busy) return;
  state.troopsArmy = [];
  state.spellsArmy = [];
  state.heroesArmy = [];
  state.pendingUnit = null;
  sound.playRemove();
  renderAll();
  showToast('Armée, sorts et héros réinitialisés');
});

el.btnClearTroops.addEventListener('click', () => {
  if (state.busy) return;
  state.troopsArmy = [];
  if (state.phase === 'troops') state.pendingUnit = null;
  sound.playRemove();
  renderAll();
});

el.btnClearSpells.addEventListener('click', () => {
  if (state.busy) return;
  state.spellsArmy = [];
  if (state.phase === 'spells') state.pendingUnit = null;
  sound.playRemove();
  renderAll();
});

el.btnClearHeroes.addEventListener('click', () => {
  if (state.busy) return;
  state.heroesArmy = [];
  sound.playRemove();
  renderAll();
});

el.btnMute.addEventListener('click', () => {
  sound.toggleMute();
  renderMuteButton();
});

el.btnObsMode.addEventListener('click', () => {
  const isObs = document.body.classList.toggle('obs-mode');
  el.btnObsMode.classList.toggle('active', isObs);
  showToast(isObs ? 'Mode OBS activé (vue épurée)' : 'Mode OBS désactivé');
});

/* ---------- Init ---------- */
preloadAllImages();
renderAll();
