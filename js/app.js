import {
  TOWN_HALLS,
  TOURNAMENT_ROUNDS,
  TROOPS,
  SPELLS,
  buildFallbackDataUri,
} from './data.js';
import { SoundEngine } from './audio.js';
import { RouletteWheel } from './wheel.js';

/* ---------- Application State ---------- */
const state = {
  th: 8,                    // Default TH8 as requested
  showHighTh: false,        // Toggle for TH12-TH16
  round: 'quarters',        // 'quarters' | 'semis' | 'finals'
  mode: 'balanced',         // 'balanced' | 'chaos'
  noDuplicates: true,
  phase: 'troops',          // 'troops' | 'spells'
  troopsArmy: [],           // [{ unit, qty }]
  spellsArmy: [],           // [{ unit, qty }]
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
  tabTroops: document.getElementById('tabTroops'),
  tabSpells: document.getElementById('tabSpells'),
  troopsCounter: document.getElementById('troopsCounter'),
  spellsCounter: document.getElementById('spellsCounter'),
  troopsProgress: document.getElementById('troopsProgress'),
  spellsProgress: document.getElementById('spellsProgress'),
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

  armyTroopsPill: document.getElementById('armyTroopsPill'),
  armySpellsPill: document.getElementById('armySpellsPill'),
  troopsGrid: document.getElementById('troopsGrid'),
  spellsGrid: document.getElementById('spellsGrid'),

  btnObsMode: document.getElementById('btnObsMode'),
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

function getActiveArmy() {
  return state.phase === 'troops' ? state.troopsArmy : state.spellsArmy;
}

function getPhaseCapacity(phase = state.phase) {
  const cfg = getThConfig();
  return phase === 'troops' ? cfg.troopCap : cfg.spellCap;
}

function getUsedSpace(phase = state.phase) {
  const list = phase === 'troops' ? state.troopsArmy : state.spellsArmy;
  return list.reduce((sum, entry) => sum + entry.unit.space * entry.qty, 0);
}

function getRemainingSpace(phase = state.phase) {
  return Math.max(0, getPhaseCapacity(phase) - getUsedSpace(phase));
}

function getCatalogForPhase(phase = state.phase) {
  return phase === 'troops' ? TROOPS : SPELLS;
}

/**
 * Computes eligible units for the current phase, TH, remaining space, and No-Duplicates setting.
 * Automatically re-enables small filler units when remaining space is 1–4 (or if no non-duplicate fits).
 */
function computeEligibleUnits(phase = state.phase) {
  const remaining = getRemainingSpace(phase);
  if (remaining <= 0) {
    return { units: [], fillerReactivated: false };
  }

  const catalog = getCatalogForPhase(phase);
  const unlockedFitting = catalog.filter(
    (u) => u.minTh <= state.th && u.space <= remaining
  );

  if (!state.noDuplicates) {
    return { units: unlockedFitting, fillerReactivated: false };
  }

  const army = phase === 'troops' ? state.troopsArmy : state.spellsArmy;
  const drawnIds = new Set(army.map((e) => e.unit.id));
  const nonDup = unlockedFitting.filter((u) => !drawnIds.has(u.id));

  // Protection rule: if 1..4 spaces remain OR no non-duplicate unit can fit,
  // automatically re-enable small filler units (Barbarian, Archer, Goblin, Wall Breaker, Minion / 1-space spells).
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

  // Absolute safeguard: never soft-lock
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
    // Up to 14 well-spread integers always including 1 and maxQty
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
  const army = phase === 'troops' ? state.troopsArmy : state.spellsArmy;
  const existing = army.find((e) => e.unit.id === unit.id);
  if (existing) {
    existing.qty += qty;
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
  const allUnits = [...TROOPS, ...SPELLS];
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

function renderCapacityBars() {
  const troopsUsed = getUsedSpace('troops');
  const troopsCap = getPhaseCapacity('troops');
  const troopsPct = Math.min(100, (troopsUsed / troopsCap) * 100);
  const troopsFull = troopsUsed >= troopsCap;

  el.troopsCounter.textContent = `${troopsUsed} / ${troopsCap}`;
  el.troopsCounter.classList.toggle('full', troopsFull);
  el.troopsProgress.style.width = `${troopsPct}%`;
  el.troopsProgress.classList.toggle('full', troopsFull);

  el.armyTroopsPill.textContent = `${troopsUsed} / ${troopsCap}`;
  el.armyTroopsPill.classList.toggle('full', troopsFull);

  const spellsUsed = getUsedSpace('spells');
  const spellsCap = getPhaseCapacity('spells');
  const spellsPct = Math.min(100, (spellsUsed / spellsCap) * 100);
  const spellsFull = spellsUsed >= spellsCap;

  el.spellsCounter.textContent = `${spellsUsed} / ${spellsCap}`;
  el.spellsCounter.classList.toggle('full', spellsFull);
  el.spellsProgress.style.width = `${spellsPct}%`;
  el.spellsProgress.classList.toggle('full', spellsFull);

  el.armySpellsPill.textContent = `${spellsUsed} / ${spellsCap}`;
  el.armySpellsPill.classList.toggle('full', spellsFull);

  el.tabTroops.classList.toggle('active', state.phase === 'troops');
  el.tabSpells.classList.toggle('active', state.phase === 'spells');
}

function renderArmyGrid(container, armyList, phase) {
  container.innerHTML = '';

  if (armyList.length === 0) {
    const empty = document.createElement('div');
    empty.className = 'empty-army';
    empty.textContent =
      phase === 'troops'
        ? 'Aucune troupe tirée pour le moment. Lancez la roulette ou utilisez Spin Rapide.'
        : 'Aucun sort tiré pour le moment. Passez sur l’onglet Usine de Sorts pour tirer.';
    container.appendChild(empty);
    return;
  }

  armyList.forEach((entry) => {
    const { unit, qty } = entry;
    const totalSpace = unit.space * qty;

    const card = document.createElement('article');
    card.className = `unit-card ${unit.type === 'dark' ? 'dark-unit' : 'elixir-unit'}`;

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

    const space = document.createElement('div');
    space.className = 'card-space';
    space.textContent = `${totalSpace} pl.`;

    card.append(badge, removeBtn, imgWrap, name, space);
    container.appendChild(card);
  });
}

function renderWheelsAndControls() {
  const remaining = getRemainingSpace();
  const isFull = remaining === 0;
  const { units, fillerReactivated } = computeEligibleUnits();
  state.fillerFallbackActive = fillerReactivated;

  // Status banner for 1-4 remaining spaces filler protection
  if (fillerReactivated && !isFull) {
    el.statusBanner.classList.remove('hidden');
    el.statusBannerText.textContent =
      state.phase === 'troops'
        ? `Fin de camp (${remaining} pl. restantes) : petites unités (Barbare, Archer, Gobelin, Sapeur, Gargouille) réactivées automatiquement.`
        : `Fin d'usine (${remaining} pl. restantes) : sorts à 1 place réactivés automatiquement.`;
  } else {
    el.statusBanner.classList.add('hidden');
  }

  // Wheel 1 (Unit)
  el.unitWheelTitle.textContent = state.phase === 'troops' ? 'Troupe' : 'Sort';
  el.unitPoolMeta.textContent = isFull
    ? 'Capacité complète'
    : `${units.length} ${state.phase === 'troops' ? 'troupes' : 'sorts'} • ${remaining} pl. libres`;

  if (!unitWheel.isSpinning) {
    unitWheel.setItems(units, isFull ? 'COMPLET' : 'AUCUNE UNITÉ');
  }

  // Pending unit readout & Wheel 2 (Quantity)
  if (state.pendingUnit && remaining >= state.pendingUnit.space) {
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

  // Button disabled states
  el.btnSpinUnit.disabled = state.busy || isFull || units.length === 0;
  el.btnSpinQty.disabled = state.busy || !state.pendingUnit || isFull;
  el.btnQuickSpin.disabled = state.busy || isFull || units.length === 0;
  el.btnAutoFill.disabled = state.busy || isFull || units.length === 0;
  el.btnReset.disabled = state.busy || (state.troopsArmy.length === 0 && state.spellsArmy.length === 0);
  el.btnClearTroops.disabled = state.busy || state.troopsArmy.length === 0;
  el.btnClearSpells.disabled = state.busy || state.spellsArmy.length === 0;
  el.btnCopyDiscord.disabled = state.troopsArmy.length === 0 && state.spellsArmy.length === 0;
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

  document.querySelectorAll('.seg-btn, .round-btn, .phase-tab').forEach((b) => {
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
  renderCapacityBars();
  renderArmyGrid(el.troopsGrid, state.troopsArmy, 'troops');
  renderArmyGrid(el.spellsGrid, state.spellsArmy, 'spells');
  renderWheelsAndControls();
  renderMuteButton();
}

/* ---------- Core Actions ---------- */
function handleThChange(newTh) {
  if (state.busy || newTh === state.th) return;
  state.th = newTh;
  state.troopsArmy = [];
  state.spellsArmy = [];
  state.pendingUnit = null;
  renderAll();
  showToast(`HDV changé : TH${newTh} (${getPhaseCapacity('troops')} pl. / ${getPhaseCapacity('spells')} sorts)`);
}

function removeUnitEntry(unitId, phase) {
  if (state.busy) return;
  if (phase === 'troops') {
    state.troopsArmy = state.troopsArmy.filter((e) => e.unit.id !== unitId);
  } else {
    state.spellsArmy = state.spellsArmy.filter((e) => e.unit.id !== unitId);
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
  qtyWheel.setItems([], 'TIRAGE EN COURS...');
  renderAll();

  const res = await unitWheel.spin({ durationMs });
  state.busy = false;

  if (!res) {
    renderAll();
    return null;
  }

  state.pendingUnit = res.item;
  sound.playSelect(false);
  renderAll();
  return res.item;
}

async function spinQuantityWheel(durationMs = 2200) {
  if (state.busy || !state.pendingUnit) return null;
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

  // If unit already rolled, just spin quantity
  if (!state.pendingUnit) {
    const picked = await spinUnitWheel(1650);
    if (!picked) return;
    await new Promise((r) => setTimeout(r, 340));
  }

  await spinQuantityWheel(1450);
}

function autoFillRemaining() {
  if (state.busy) return;
  const phase = state.phase;
  let guard = 0;

  // If a unit is pending, resolve its quantity first
  if (state.pendingUnit) {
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
    const rem = getRemainingSpace(phase);
    const qtyOpts = buildQuantityOptions(unit, rem);
    if (qtyOpts.length === 0) break;

    const chosen = qtyOpts[Math.floor(Math.random() * qtyOpts.length)];
    addUnitToArmy(unit, chosen.qty, phase);
  }

  sound.playComplete();
  renderAll();
  showToast(
    phase === 'troops'
      ? `Armée complétée automatiquement (${getUsedSpace('troops')}/${getPhaseCapacity('troops')})`
      : `Sorts complétés automatiquement (${getUsedSpace('spells')}/${getPhaseCapacity('spells')})`
  );
}

/**
 * Builds the official Supercell Clash of Clans deep link to copy the army in-game.
 * Format: https://link.clashofclans.com/en?action=CopyArmy&army=u{qty}x{id}-...s{qty}x{id}-...
 */
function buildCocArmyLink() {
  const troopsSegment = state.troopsArmy
    .filter((e) => typeof e.unit.cocId === 'number' && e.qty > 0)
    .map((e) => `${e.qty}x${e.unit.cocId}`)
    .join('-');

  const spellsSegment = state.spellsArmy
    .filter((e) => typeof e.unit.cocId === 'number' && e.qty > 0)
    .map((e) => `${e.qty}x${e.unit.cocId}`)
    .join('-');

  const armyParam = `${troopsSegment ? `u${troopsSegment}` : ''}${spellsSegment ? `s${spellsSegment}` : ''}`;
  if (!armyParam) return '';

  return `https://link.clashofclans.com/en?action=CopyArmy&army=${armyParam}`;
}

function buildDiscordExportText() {
  const thLabel = `TH${state.th}`;
  const troopsUsed = getUsedSpace('troops');
  const troopsCap = getPhaseCapacity('troops');
  const spellsUsed = getUsedSpace('spells');
  const spellsCap = getPhaseCapacity('spells');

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
    // Fallback for restricted/OBS contexts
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

document.querySelectorAll('.round-btn').forEach((btn) => {
  btn.addEventListener('click', () => {
    if (state.busy) return;
    const roundId = btn.dataset.round;
    const roundCfg = TOURNAMENT_ROUNDS.find((r) => r.id === roundId);
    if (!roundCfg) return;

    state.round = roundId;
    state.mode = roundCfg.defaultMode;

    document.querySelectorAll('.round-btn').forEach((b) =>
      b.classList.toggle('active', b.dataset.round === roundId)
    );
    document.querySelectorAll('.seg-btn').forEach((b) =>
      b.classList.toggle('active', b.dataset.mode === state.mode)
    );

    renderWheelsAndControls();
    showToast(
      `${roundCfg.label} — Mode ${state.mode === 'balanced' ? 'Équilibré' : 'Chaos Total'}`
    );
  });
});

document.querySelectorAll('.seg-btn').forEach((btn) => {
  btn.addEventListener('click', () => {
    if (state.busy) return;
    state.mode = btn.dataset.mode;
    document.querySelectorAll('.seg-btn').forEach((b) =>
      b.classList.toggle('active', b.dataset.mode === state.mode)
    );
    renderWheelsAndControls();
  });
});

el.chkNoDuplicates.addEventListener('change', () => {
  state.noDuplicates = el.chkNoDuplicates.checked;
  renderWheelsAndControls();
});

[el.tabTroops, el.tabSpells].forEach((tab) => {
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
el.btnAutoFill.addEventListener('click', autoFillRemaining);
el.btnCopyDiscord.addEventListener('click', copyForDiscord);

el.btnReset.addEventListener('click', () => {
  if (state.busy) return;
  state.troopsArmy = [];
  state.spellsArmy = [];
  state.pendingUnit = null;
  sound.playRemove();
  renderAll();
  showToast('Armée et sorts réinitialisés');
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
