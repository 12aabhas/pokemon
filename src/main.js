import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import baseSetData from './base-set.json';
import './style.css';

const APP_BASE = import.meta.env.BASE_URL || '/';
const assetUrl = (path) => `${APP_BASE}${path.replace(/^\/+/, '')}`;
document.documentElement.style.setProperty('--card-back-image', `url("${assetUrl('cards/card-back.jpg')}")`);

const typeStyles = {
  Fire: { icon: '✦', color: '#e87a4a', glow: '#f5d8c4', typeBg: '#f8e3d1', typeText: '#ce7545' },
  Water: { icon: '◉', color: '#659bc4', glow: '#d1e4ee', typeBg: '#e1eef6', typeText: '#4b85af' },
  Grass: { icon: '✿', color: '#7c9a5d', glow: '#dce7c7', typeBg: '#e8f0db', typeText: '#6b8650' },
  Lightning: { icon: 'ϟ', color: '#e4ae3d', glow: '#f5e9b7', typeBg: '#fbf0ce', typeText: '#b58828' },
  Psychic: { icon: '◌', color: '#9b7abd', glow: '#e5d8ee', typeBg: '#eee5f4', typeText: '#80609f' },
  Fighting: { icon: '⬟', color: '#b48859', glow: '#eee0c9', typeBg: '#f0e6d5', typeText: '#917047' },
  Colorless: { icon: '◇', color: '#a99777', glow: '#ece3d2', typeBg: '#f1ece2', typeText: '#89785e' },
  Trainer: { icon: '✚', color: '#9e8f76', glow: '#e4dbc9', typeBg: '#f0e9dc', typeText: '#7e6c51' }
};
const energyIcons = { Fire: '✦', Water: '◉', Grass: '✿', Lightning: 'ϟ', Psychic: '◌', Fighting: '⬟', Colorless: '◇' };
const lastWorkingCardIds = [
  'base1-4', 'base1-2', 'base1-15', 'base1-58', 'base1-10', 'base1-12', 'base1-19', 'base1-24', 'base1-28', 'base1-32',
  'base1-42', 'base1-43', 'base1-44', 'base1-46', 'base1-47', 'base1-49', 'base1-50', 'base1-52', 'base1-55', 'base1-57',
  'base1-63', 'base1-68', 'base1-69'
];
const cards = lastWorkingCardIds.map((id) => baseSetData.find((raw) => raw.id === id)).filter(Boolean).map((raw) => { 
  const isEnergy = raw.supertype === 'Energy';
  const rawEnergyType = isEnergy ? raw.name.replace(/ Energy$/, '') : '';
  const type = raw.types?.[0] || (rawEnergyType === 'Double Colorless' ? 'Colorless' : rawEnergyType) || raw.supertype;
  const style = typeStyles[type] || typeStyles.Trainer;
  const packRarity = raw.rarity || 'Common';
  const rarity = raw.rarity === 'Rare Holo' ? 'Holo Rare' : packRarity;
  const attack = raw.attacks?.[0];
  const ability = raw.abilities?.[0];
  const ruleText = raw.rules?.join(' ') || '';
  const energyName = isEnergy ? (rawEnergyType === 'Double Colorless' ? 'Colorless' : rawEnergyType) : '';
  const stage = raw.subtypes?.[0]?.toUpperCase() || (isEnergy ? (raw.subtypes?.includes('Special') ? 'SPECIAL ENERGY' : 'BASIC ENERGY') : raw.supertype.toUpperCase());
  return {
    id: raw.id,
    name: raw.name,
    image: assetUrl(`cards/base1/${Number(raw.number)}.png`),
    thumb: assetUrl(`cards/thumbs/base1/${Number(raw.number)}.png`),
    number: String(raw.number).padStart(3, '0'),
    hp: raw.hp || '',
    supertype: raw.supertype,
    subtypes: raw.subtypes || [],
    types: raw.types || [],
    type,
    icon: style.icon,
    stage,
    rarity,
    packRarity,
    holo: raw.rarity === 'Rare Holo',
    isEnergy,
    moveName: attack?.name || ability?.name || (isEnergy ? (raw.subtypes?.includes('Special') ? 'Special Energy' : 'Basic Energy') : (raw.subtypes?.[0] || 'Trainer Effect')),
    moveDamage: attack?.damage || '—',
    energy: attack?.cost?.map((energy) => energyIcons[energy] || '◇') || (isEnergy ? [energyIcons[energyName] || '◇'] : []),
    moveDescription: attack?.text || ability?.text || ruleText || (isEnergy ? (raw.subtypes?.includes('Special') ? 'A special Energy card with a unique effect.' : `Provides 1 ${energyName} Energy.`) : 'A Base Set Trainer card.'),
    flavor: raw.flavorText || raw.rules?.[0] || attack?.text || (isEnergy ? `Provides ${raw.subtypes?.includes('Special') ? 'special' : 'basic'} Energy for the Pokémon TCG.` : 'A classic card from the original Base Set.'),
    color: style.color,
    glow: style.glow,
    typeBg: style.typeBg,
    typeText: style.typeText
  };
});

const elements = {
  list: document.querySelector('#card-list'),
  search: document.querySelector('#search'),
  name: document.querySelector('#pokemon-name'),
  hp: document.querySelector('#pokemon-hp'),
  type: document.querySelector('#type-name'),
  typeGem: document.querySelector('#type-gem'),
  badge: document.querySelector('#stage-badge'),
  number: document.querySelector('#card-number'),
  rarity: document.querySelector('#card-rarity'),
  moveName: document.querySelector('#move-name'),
  moveDamage: document.querySelector('#move-damage'),
  moveDescription: document.querySelector('#move-description'),
  moveEnergy: document.querySelector('#move-energy'),
  flavor: document.querySelector('#flavor-text'),
  save: document.querySelector('#save-button'),
  stage: document.querySelector('#stage'),
  canvas: document.querySelector('#three-canvas'),
  fallback: document.querySelector('#card-fallback'),
  holo: document.querySelector('#holo-button'),
  flip: document.querySelector('#flip-button'),
  shuffle: document.querySelector('#shuffle-button'),
  previous: document.querySelector('#previous-button'),
  next: document.querySelector('#next-button'),
  zoomIn: document.querySelector('#zoom-in'),
  zoomOut: document.querySelector('#zoom-out'),
  count: document.querySelector('#collection-count'),
  toast: document.querySelector('#toast'),
  packOverlay: document.querySelector('#pack-overlay'),
  packOpen: document.querySelector('#pack-open'),
  packClose: document.querySelector('#pack-close'),
  packReset: document.querySelector('#pack-reset'),
  packAction: document.querySelector('#pack-action'),
  packStage: document.querySelector('#pack-stage'),
  boosterPack: document.querySelector('#booster-pack'),
  boosterStack: document.querySelector('#booster-stack'),
  packCardSurface: document.querySelector('#pack-card-surface'),
  packHeadline: document.querySelector('#pack-headline'),
  packCaption: document.querySelector('#pack-caption'),
  packKicker: document.querySelector('#pack-kicker'),
  packGuarantee: document.querySelector('#pack-guarantee'),
  packFootnote: document.querySelector('#pack-copy-footnote'),
  packPullInfo: document.querySelector('#pack-pull-info'),
  packPullRarity: document.querySelector('#pack-pull-rarity'),
  packPullIndex: document.querySelector('#pack-pull-index'),
  packProgress: document.querySelector('#pack-progress'),
  packCountLabel: document.querySelector('#pack-count-label'),
  packProgressDots: document.querySelector('#pack-progress-dots'),
  packProgressCaption: document.querySelector('#pack-progress-caption'),
  packStepNote: document.querySelector('#pack-step-note'),
  packFooter: document.querySelector('#pack-footer'),
  packCardSequence: document.querySelector('#pack-card-sequence'),
  packStageStamp: document.querySelector('#pack-stage-stamp'),
  packResults: document.querySelector('#pack-results'),
  packPullsList: document.querySelector('#pack-pulls-list'),
  packSavePulls: document.querySelector('#pack-save-pulls'),
  packOpenAnother: document.querySelector('#pack-open-another'),
  packResultCount: document.querySelector('#result-count')
};

let activeFilter = 'all';
let searchText = '';
let currentCard = cards.find((card) => card.id === 'base1-4') || cards[0];
let favorites = new Set();
let toastTimeout;
try {
  favorites = new Set(JSON.parse(localStorage.getItem('pokevault-saved') || '[]'));
} catch { /* keep this session's collection if storage is unavailable */ }

document.querySelector('#collection-count').innerHTML = `${String(cards.length).padStart(2, '0')}<br/><small>CARDS</small>`;

function renderList() {
  const visible = cards.filter((card) => {
    const matchesFilter = activeFilter === 'all'
      || (activeFilter === 'holo' && card.holo)
      || (activeFilter === 'common' && card.packRarity === 'Common')
      || (activeFilter === 'uncommon' && card.packRarity === 'Uncommon')
      || (activeFilter === 'saved' && favorites.has(card.id));
    const matchesSearch = !searchText || card.name.toLowerCase().includes(searchText);
    return matchesFilter && matchesSearch;
  });

  if (!visible.length) {
    elements.list.innerHTML = `<div class="empty-list">No cards here yet.<br/>Try another filter or search.</div>`;
    return;
  }

  elements.list.innerHTML = visible.map((card) => `
    <button class="card-row ${card.id === currentCard.id ? 'selected' : ''} ${card.holo ? 'is-holo' : ''}" data-id="${card.id}" style="--type-color:${card.color}" aria-pressed="${card.id === currentCard.id}">
      <span class="thumb-wrap"><img src="${card.thumb}" alt="" loading="lazy" /></span>
      <span class="card-row-copy"><span class="card-row-name">${card.name}</span><span class="card-row-meta">${card.number} / 102 · ${card.rarity.toUpperCase()}</span></span>
      <span class="row-type" aria-hidden="true"></span><span class="row-star" aria-hidden="true">✦</span>
    </button>`).join('');

  elements.list.querySelectorAll('.card-row').forEach((button) => {
    button.addEventListener('click', () => selectCard(button.dataset.id));
  });
}

function updateDetails(card) {
  elements.name.textContent = card.name;
  elements.hp.innerHTML = card.hp ? `${card.hp} <small>HP</small>` : `<small>${card.supertype.toUpperCase()}</small>`;
  elements.type.textContent = card.supertype === 'Pokémon'
    ? `${card.types.join(' / ').toUpperCase()} TYPE`
    : card.supertype === 'Energy' ? `${card.type.toUpperCase()} ENERGY` : 'TRAINER CARD';
  elements.typeGem.textContent = card.icon;
  elements.typeGem.style.background = card.typeBg;
  elements.typeGem.style.color = card.typeText;
  elements.badge.textContent = card.stage;
  elements.number.innerHTML = `${card.number} <small>/ 102</small>`;
  elements.rarity.innerHTML = `<span>${card.holo ? '✦' : card.supertype === 'Trainer' ? '▧' : '◇'}</span> ${card.rarity}`;
  elements.moveName.textContent = card.moveName;
  elements.moveDamage.textContent = card.moveDamage || '—';
  elements.moveDescription.textContent = card.moveDescription;
  elements.moveEnergy.innerHTML = card.energy.map((symbol) => `<i>${symbol}</i>`).join('');
  elements.flavor.textContent = card.flavor;
  elements.save.classList.toggle('saved', favorites.has(card.id));
  elements.save.setAttribute('aria-pressed', String(favorites.has(card.id)));
  elements.save.setAttribute('aria-label', favorites.has(card.id) ? 'Remove from saved cards' : 'Save card');
  document.documentElement.style.setProperty('--card-accent', card.color);
  document.querySelector('.stage-label-top').innerHTML = `<span class="tiny-cross">✳</span> COLLECTOR'S VIEW <span class="stage-label-rule"></span> ${String(cards.indexOf(card) + 1).padStart(2, '0')} / ${String(cards.length).padStart(2, '0')}`;
}

function loadCardTexture(card) {
  if (!frontMaterial || !textureLoader || !card) return;
  if (textureCache[card.id]) {
    frontMaterial.map = textureCache[card.id];
    frontMaterial.needsUpdate = true;
    return;
  }
  if (texturesLoading.has(card.id)) return;
  texturesLoading.add(card.id);
  textureLoader.load(card.image, (texture) => {
    texture.colorSpace = THREE.SRGBColorSpace;
    texture.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
    textureCache[card.id] = texture;
    texturesLoading.delete(card.id);
    if (currentCard.id === card.id && frontMaterial) {
      frontMaterial.map = texture;
      frontMaterial.needsUpdate = true;
    }
  }, undefined, (error) => {
    texturesLoading.delete(card.id);
    console.warn(`Could not load high-resolution card art: ${card.name}`, error);
  });
}

function selectCard(id) {
  const card = cards.find((item) => item.id === id);
  if (!card) return;
  currentCard = card;
  updateDetails(card);
  renderList();
  elements.stage.classList.toggle('is-shiny', card.holo);
  if (glowMaterial) syncCardVisuals(card);
  loadCardTexture(card);
  flipped = false;
  targetFlip = 0;
  elements.flip.classList.remove('is-flipped');
  updateFallback(card);
  if (cardMesh) {
    targetTiltX = -0.045;
    targetTiltY = 0.09;
    targetPositionX = 0;
    targetPositionY = 0;
    targetCardScale = 1;
    renderedCardScale = .86;
  }
}

function showToast(message) {
  elements.toast.textContent = message;
  elements.toast.classList.add('show');
  clearTimeout(toastTimeout);
  toastTimeout = setTimeout(() => elements.toast.classList.remove('show'), 1850);
}

// Filters + search
for (const button of document.querySelectorAll('.filter-chip')) {
  button.addEventListener('click', () => {
    activeFilter = button.dataset.filter;
    document.querySelectorAll('.filter-chip').forEach((chip) => {
      const selected = chip === button;
      chip.classList.toggle('active', selected);
      chip.setAttribute('aria-selected', String(selected));
    });
    renderList();
  });
}
elements.search.addEventListener('input', () => {
  searchText = elements.search.value.trim().toLowerCase();
  renderList();
});
window.addEventListener('keydown', (event) => {
  if (elements.packOverlay.classList.contains('is-open')) {
    if (event.key === 'Escape') { closePack(); return; }
    if (event.key === 'ArrowRight' && packPhase !== 'sealed' && packPhase !== 'opening') { event.preventDefault(); advancePack(); return; }
    if (event.code === 'Space' && document.activeElement.tagName !== 'BUTTON') {
      event.preventDefault();
      if (packPhase === 'sealed') startPackOpening();
      else if (packPhase === 'ready') advancePack();
      else if (packPhase === 'revealing') toggleFlip();
      return;
    }
    return;
  }
  if (event.key === '/' && document.activeElement !== elements.search) {
    event.preventDefault();
    elements.search.focus();
  }
  if (event.key === 'Escape' && document.activeElement === elements.search) {
    elements.search.value = '';
    searchText = '';
    renderList();
    elements.search.blur();
  }
  if (event.key === 'ArrowLeft') moveCard(-1);
  if (event.key === 'ArrowRight') moveCard(1);
  if (event.key === '+' || event.key === '=') targetCardScale = Math.min(1.28, targetCardScale + .08);
  if (event.key === '-' || event.key === '_') targetCardScale = Math.max(.78, targetCardScale - .08);
  if (event.code === 'Space' && document.activeElement.tagName !== 'INPUT') {
    event.preventDefault();
    toggleFlip();
  }
});

elements.save.addEventListener('click', () => {
  if (favorites.has(currentCard.id)) {
    favorites.delete(currentCard.id);
    showToast(`${currentCard.name} removed from saved cards`);
  } else {
    favorites.add(currentCard.id);
    showToast(`${currentCard.name} saved to your collection`);
  }
  try { localStorage.setItem('pokevault-saved', JSON.stringify([...favorites])); } catch { /* local-only fallback */ }
  updateDetails(currentCard);
  renderList();
});

elements.shuffle.addEventListener('click', () => {
  const choices = cards.filter((card) => card.id !== currentCard.id);
  const next = choices[Math.floor(Math.random() * choices.length)];
  selectCard(next.id);
  showToast(`A little nostalgia: ${next.name}`);
});
function moveCard(direction) {
  const index = cards.findIndex((card) => card.id === currentCard.id);
  const next = (index + direction + cards.length) % cards.length;
  selectCard(cards[next].id);
}
elements.previous.addEventListener('click', () => moveCard(-1));
elements.next.addEventListener('click', () => moveCard(1));
elements.zoomIn.addEventListener('click', () => { targetCardScale = Math.min(1.28, targetCardScale + .1); });
elements.zoomOut.addEventListener('click', () => { targetCardScale = Math.max(.78, targetCardScale - .1); });

let holoEnabled = true;
elements.holo.addEventListener('click', () => {
  holoEnabled = !holoEnabled;
  elements.holo.classList.toggle('active', holoEnabled);
  elements.holo.setAttribute('aria-pressed', String(holoEnabled));
  syncCardVisuals(currentCard);
  showToast(holoEnabled ? 'Holo finish on' : 'Holo finish off');
});

let flipped = false;
let targetFlip = 0;
function updateFallback(card = currentCard) {
  if (!card || !elements.fallback) return;
  elements.fallback.src = flipped ? assetUrl('cards/card-back.jpg') : card.image;
  elements.fallback.alt = flipped ? 'Pokémon Trading Card Game card back' : `${card.name} trading card`;
  elements.fallback.setAttribute('aria-label', flipped ? 'Show the front of the card' : `Show the back of ${card.name}`);
}
function toggleFlip() {
  flipped = !flipped;
  targetFlip = flipped ? Math.PI : 0;
  elements.flip.classList.toggle('is-flipped', flipped);
  updateFallback();
  showToast(flipped ? 'The back of the card' : 'Back to the artwork');
}
elements.flip.addEventListener('click', toggleFlip);
elements.canvas.addEventListener('click', () => { if (!suppressCanvasClick) toggleFlip(); });
elements.fallback.addEventListener('click', toggleFlip);
elements.fallback.addEventListener('keydown', (event) => {
  if ((event.key === 'Enter' || event.code === 'Space') && !elements.fallback.hidden) {
    event.preventDefault();
    event.stopPropagation();
    toggleFlip();
  }
});

// Three.js card stage
let renderer, camera, scene, cardGroup, cardMesh, frontMaterial, foilNormalMap, holoMaterial, shadow, particles, glowMesh, glowMaterial, sparkleSprites = [];
let lastFoilConfig = '';
let resizeRenderer = () => {};
const textureCache = {};
const texturesLoading = new Set();
let textureLoader;
const CARD_W = 3.16;
const CARD_H = 4.345;
const CARD_D = 0.075;
let targetTiltX = -0.045;
let targetTiltY = 0.09;
let targetPositionX = 0;
let targetPositionY = 0;
let targetCardScale = 1;
let renderedCardScale = 1;
let pointerInside = false;
let isDragging = false;
let dragMoved = false;
let suppressCanvasClick = false;
let lastPointer = { x: 0, y: 0 };
let pointerNorm = { x: 0.5, y: 0.5 };
let packPhase = 'closed';
let packPulls = [];
let packIndex = -1;
let packSequence = 0;
let packOpenTimer = null;
let packDrag = false;
let packDragMoved = false;
let suppressPackClick = false;
let packLastPointer = { x: 0, y: 0 };
let packDragStart = { x: 0, y: 0 };
let sparkleBoost = false;

function syncCardVisuals(card) {
  if (!card) return;
  const foilOn = card.holo && holoEnabled;
  elements.stage.classList.toggle('is-shiny', foilOn);
  document.documentElement.style.setProperty('--card-glow', card.glow || card.color);
  if (frontMaterial) {
    frontMaterial.metalness = foilOn ? .46 : .03;
    frontMaterial.roughness = foilOn ? .38 : .67;
    frontMaterial.normalMap = foilOn ? foilNormalMap : null;
    frontMaterial.normalScale.set(foilOn ? .3 : 0, foilOn ? .3 : 0);
    frontMaterial.iridescence = foilOn ? .82 : 0;
    frontMaterial.iridescenceIOR = 1.5;
    frontMaterial.iridescenceThicknessRange = [100, 430];
    frontMaterial.clearcoat = foilOn ? .72 : .12;
    frontMaterial.clearcoatRoughness = foilOn ? .12 : .38;
    frontMaterial.envMapIntensity = foilOn ? .78 : .45;
    const config = `${foilOn}-${card.holo}`;
    if (config !== lastFoilConfig) {
      frontMaterial.needsUpdate = true;
      lastFoilConfig = config;
    }
  }
  if (holoMaterial) holoMaterial.uniforms.uEnabled.value = foilOn ? 1 : 0;
  if (glowMaterial) {
    glowMaterial.color.set(foilOn ? card.color : '#b9b0a0');
    glowMaterial.opacity = foilOn ? .28 : .035;
  }
  if (shadow?.material) {
    shadow.material.opacity = foilOn ? 1 : .62;
    shadow.scale.set(foilOn ? 1.12 : .9, foilOn ? 1.08 : .9, 1);
  }
  for (const sprite of sparkleSprites) {
    sprite.userData.level = foilOn ? 1 : .12;
    sprite.material.color.set(foilOn ? '#fff0bd' : card.color);
  }
}

function makeShadowTexture() {
  const c = document.createElement('canvas'); c.width = 256; c.height = 256;
  const ctx = c.getContext('2d');
  const g = ctx.createRadialGradient(128, 128, 6, 128, 128, 125);
  g.addColorStop(0, 'rgba(44,34,22,.25)'); g.addColorStop(.35, 'rgba(67,49,31,.13)'); g.addColorStop(1, 'rgba(72,52,34,0)');
  ctx.fillStyle = g; ctx.fillRect(0, 0, 256, 256);
  return new THREE.CanvasTexture(c);
}

function makeGlowTexture() {
  const c = document.createElement('canvas'); c.width = 256; c.height = 256;
  const ctx = c.getContext('2d');
  const glow = ctx.createRadialGradient(128, 128, 12, 128, 128, 128);
  glow.addColorStop(0, 'rgba(255,255,255,.88)');
  glow.addColorStop(.18, 'rgba(255,255,255,.48)');
  glow.addColorStop(.48, 'rgba(255,255,255,.14)');
  glow.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = glow; ctx.fillRect(0, 0, 256, 256);
  return new THREE.CanvasTexture(c);
}

function makeFoilNormalMap() {
  const size = 256;
  const cell = 32;
  const canvas = document.createElement('canvas'); canvas.width = size; canvas.height = size;
  const ctx = canvas.getContext('2d');
  const image = ctx.createImageData(size, size);
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const lx = ((x % cell) / cell) - .5;
      const ly = ((y % cell) / cell) - .5;
      const radius = Math.sqrt(lx * lx + ly * ly);
      const angle = Math.atan2(ly, lx);
      const starFacet = Math.max(0, Math.cos(angle * 8 + .22)) * Math.max(0, 1 - radius * 2.05);
      const ripple = Math.sin(radius * 82 + Math.sin(angle * 5) * 1.4) * .08;
      const micro = Math.sin((x + y) * .31) * .045 + Math.cos((x - y) * .27) * .04;
      const nx = THREE.MathUtils.clamp(Math.cos(angle) * (starFacet * .62 + ripple) + micro, -.78, .78);
      const ny = THREE.MathUtils.clamp(Math.sin(angle) * (starFacet * .62 + ripple) - micro, -.78, .78);
      const nz = Math.sqrt(Math.max(.1, 1 - nx * nx - ny * ny));
      const index = (y * size + x) * 4;
      image.data[index] = Math.round(128 + nx * 127);
      image.data[index + 1] = Math.round(128 + ny * 127);
      image.data[index + 2] = Math.round(nz * 255);
      image.data[index + 3] = 255;
    }
  }
  ctx.putImageData(image, 0, 0);
  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(4, 4);
  texture.colorSpace = THREE.NoColorSpace;
  texture.needsUpdate = true;
  return texture;
}

function makeSparkleTexture() {
  const c = document.createElement('canvas'); c.width = 96; c.height = 96;
  const ctx = c.getContext('2d');
  const glow = ctx.createRadialGradient(48, 48, 1, 48, 48, 47);
  glow.addColorStop(0, 'rgba(255,255,255,1)'); glow.addColorStop(.12, 'rgba(255,247,213,.95)');
  glow.addColorStop(.42, 'rgba(255,221,150,.38)'); glow.addColorStop(1, 'rgba(255,205,120,0)');
  ctx.fillStyle = glow; ctx.fillRect(0, 0, 96, 96);
  ctx.save(); ctx.translate(48, 48); ctx.beginPath();
  ctx.moveTo(0, -45); ctx.quadraticCurveTo(5, -7, 43, 0); ctx.quadraticCurveTo(5, 7, 0, 45);
  ctx.quadraticCurveTo(-5, 7, -43, 0); ctx.quadraticCurveTo(-5, -7, 0, -45);
  ctx.closePath(); ctx.fillStyle = 'rgba(255,250,225,.86)'; ctx.shadowColor = '#fff2bc'; ctx.shadowBlur = 15; ctx.fill(); ctx.restore();
  return new THREE.CanvasTexture(c);
}

function createSparkles() {
  const map = makeSparkleTexture();
  const sprites = [];
  for (let i = 0; i < 38; i++) {
    const angle = (i / 38) * Math.PI * 2 + Math.random() * .18;
    let x = Math.cos(angle) * (1.75 + Math.random() * .52);
    let y = Math.sin(angle) * (2.3 + Math.random() * .58);
    if (i % 7 === 0) { x = (Math.random() - .5) * 2.25; y = (Math.random() - .5) * 3.3; }
    const baseScale = .055 + Math.random() * .1;
    const material = new THREE.SpriteMaterial({ map, color: '#fff0bd', transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending });
    const sprite = new THREE.Sprite(material);
    sprite.position.set(x, y, .12 + Math.random() * .12);
    sprite.scale.setScalar(baseScale);
    sprite.userData = { phase: Math.random() * Math.PI * 2, baseScale, baseOpacity: .28 + Math.random() * .6, level: 1, x, y, speed: .65 + Math.random() * 1.2 };
    scene.add(sprite); sprites.push(sprite);
  }
  return sprites;
}

function createParticles() {
  const positions = [];
  for (let i = 0; i < 150; i++) {
    positions.push((Math.random() - .5) * 7.4, (Math.random() - .5) * 6.2, -0.5 - Math.random() * 2.2);
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  const material = new THREE.PointsMaterial({ color: '#d4b176', size: 0.03, transparent: true, opacity: 0.58, sizeAttenuation: true, depthWrite: false });
  const points = new THREE.Points(geometry, material);
  scene.add(points);
  return points;
}

function initThree() {
  try {
    renderer = new THREE.WebGLRenderer({ canvas: elements.canvas, alpha: true, antialias: true, powerPreference: 'high-performance' });
  } catch (error) {
    console.warn('WebGL could not start:', error);
    document.documentElement.classList.add('webgl-unavailable');
    elements.fallback.hidden = false;
    elements.fallback.setAttribute('role', 'button');
    elements.fallback.tabIndex = 0;
    updateFallback(currentCard);
    elements.stage.querySelector('.stage-label-bottom').textContent = 'STATIC CARD PREVIEW · SELECT A CARD TO BROWSE';
    document.querySelector('.stage-zoom-controls').hidden = true;
    document.querySelector('.pack-canvas-bottom').textContent = 'CARD PREVIEW · CLICK TO FLIP';
    showToast('3D is unavailable here; showing the card preview instead.');
    return;
  }

  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 0.96;
  renderer.setClearColor(0x000000, 0);
  scene = new THREE.Scene();
  const pmremGenerator = new THREE.PMREMGenerator(renderer);
  const roomEnvironment = new RoomEnvironment();
  scene.environment = pmremGenerator.fromScene(roomEnvironment, 0.04).texture;
  pmremGenerator.dispose();
  camera = new THREE.PerspectiveCamera(31, 1, 0.1, 100);
  camera.position.set(0, 0, 8.45);

  scene.add(new THREE.AmbientLight(0xffffff, 1.55));
  const keyLight = new THREE.DirectionalLight(0xfff4db, 2.3); keyLight.position.set(-3, 5, 7); scene.add(keyLight);
  const rimLight = new THREE.DirectionalLight(0x9ecbff, 1.15); rimLight.position.set(4, 1, -2); scene.add(rimLight);
  const warmLight = new THREE.PointLight(0xffc27b, 1.1, 12); warmLight.position.set(-3, -2, 4); scene.add(warmLight);

  const shadowMaterial = new THREE.MeshBasicMaterial({ map: makeShadowTexture(), transparent: true, depthWrite: false, opacity: .9 });
  shadow = new THREE.Mesh(new THREE.PlaneGeometry(5.8, 6.4), shadowMaterial);
  shadow.position.set(0.18, -0.1, -0.32); scene.add(shadow);
  glowMaterial = new THREE.MeshBasicMaterial({ map: makeGlowTexture(), color: currentCard.color, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: .36 });
  glowMesh = new THREE.Mesh(new THREE.PlaneGeometry(6.2, 6.2), glowMaterial);
  glowMesh.position.set(0, 0, -0.18); scene.add(glowMesh);

  const edgeMaterial = new THREE.MeshStandardMaterial({ color: '#b88a50', metalness: .64, roughness: .3 });
  foilNormalMap = makeFoilNormalMap();
  frontMaterial = new THREE.MeshPhysicalMaterial({
    color: '#ffffff', metalness: .46, roughness: .38, normalMap: foilNormalMap,
    normalScale: new THREE.Vector2(.3, .3), iridescence: .82, iridescenceIOR: 1.5,
    iridescenceThicknessRange: [100, 430], clearcoat: .72, clearcoatRoughness: .12,
    envMapIntensity: .78, side: THREE.FrontSide
  });
  const backMaterial = new THREE.MeshBasicMaterial({ color: '#ffffff' });
  new THREE.TextureLoader().load(assetUrl('cards/card-back.jpg'), (texture) => {
    texture.colorSpace = THREE.SRGBColorSpace;
    texture.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
    backMaterial.map = texture;
    backMaterial.needsUpdate = true;
  }, undefined, (error) => console.warn('Could not load the official card-back art.', error));
  const geometry = new THREE.BoxGeometry(CARD_W, CARD_H, CARD_D, 1, 1, 1);
  cardMesh = new THREE.Mesh(geometry, [edgeMaterial, edgeMaterial, edgeMaterial, edgeMaterial, frontMaterial, backMaterial]);
  cardGroup = new THREE.Group();
  cardGroup.add(cardMesh);
  cardGroup.position.y = 0.02;
  scene.add(cardGroup);

  const holoGeometry = new THREE.PlaneGeometry(CARD_W, CARD_H);
  holoMaterial = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending,
    uniforms: {
      uTime: { value: 0 }, uPointer: { value: new THREE.Vector2(.55, .55) },
      uHover: { value: 0.24 }, uEnabled: { value: 1 }
    },
    vertexShader: `varying vec2 vUv; void main(){ vUv=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0); }`,
    fragmentShader: `
      precision highp float;
      varying vec2 vUv;
      uniform float uTime;
      uniform float uHover;
      uniform float uEnabled;
      uniform vec2 uPointer;
      void main(){
        vec2 q = vUv - uPointer;
        float shine = exp(-dot(q,q)*19.0);
        float stripe = .5 + .5 * sin((vUv.x*1.3 + vUv.y*.8 + uTime*.035) * 31.0);
        float phase = vUv.x*.42 + vUv.y*.28 + uTime*.012;
        vec3 rainbow = .5 + .5*cos(6.28318*(phase + vec3(0.0,.34,.67)));
        vec3 color = mix(vec3(.94,.98,1.0), rainbow, .72);
        float alpha = (.004 + shine*.075 + stripe*.012) * uHover * uEnabled;
        gl_FragColor = vec4(color, alpha);
      }
    `
  });
  const holoMesh = new THREE.Mesh(holoGeometry, holoMaterial);
  holoMesh.position.z = CARD_D / 2 + .006;
  cardGroup.add(holoMesh);

  particles = createParticles();
  sparkleSprites = createSparkles();
  syncCardVisuals(currentCard);
  textureLoader = new THREE.TextureLoader();
  loadCardTexture(currentCard);

  resizeRenderer = () => {
    if (!renderer || !camera || !elements.canvas.parentElement) return;
    const rect = elements.canvas.parentElement.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    renderer.setSize(rect.width, rect.height, false);
    camera.aspect = rect.width / rect.height;
    camera.updateProjectionMatrix();
  };
  if (typeof ResizeObserver !== 'undefined') {
    const stageObserver = new ResizeObserver(resizeRenderer);
    stageObserver.observe(elements.stage);
    stageObserver.observe(elements.packCardSurface);
  }
  window.addEventListener('resize', resizeRenderer);
  resizeRenderer();

  elements.canvas.addEventListener('pointerenter', () => { pointerInside = true; });
  elements.canvas.addEventListener('pointerleave', () => {
    pointerInside = false;
    isDragging = false;
    targetTiltX = -0.045;
    targetTiltY = 0.09;
    targetPositionX = 0;
    targetPositionY = 0;
  });
  elements.canvas.addEventListener('pointerdown', (event) => {
    isDragging = true;
    dragMoved = false;
    lastPointer = { x: event.clientX, y: event.clientY };
    elements.canvas.setPointerCapture?.(event.pointerId);
  });
  const finishCardDrag = () => {
    isDragging = false;
    if (dragMoved) {
      suppressCanvasClick = true;
      setTimeout(() => { suppressCanvasClick = false; }, 120);
    }
  };
  elements.canvas.addEventListener('pointerup', finishCardDrag);
  elements.canvas.addEventListener('pointercancel', finishCardDrag);
  elements.canvas.addEventListener('wheel', (event) => {
    event.preventDefault();
    targetCardScale = THREE.MathUtils.clamp(targetCardScale - Math.sign(event.deltaY) * .075, .78, 1.28);
  }, { passive: false });
  elements.canvas.addEventListener('pointermove', (event) => {
    const rect = elements.canvas.getBoundingClientRect();
    const nx = (event.clientX - rect.left) / rect.width;
    const ny = (event.clientY - rect.top) / rect.height;
    pointerNorm = { x: THREE.MathUtils.clamp(nx, 0, 1), y: THREE.MathUtils.clamp(1 - ny, 0, 1) };
    holoMaterial.uniforms.uPointer.value.set(pointerNorm.x, pointerNorm.y);
    targetPositionX = THREE.MathUtils.clamp((nx - .5) * .68, -.34, .34);
    targetPositionY = THREE.MathUtils.clamp((.5 - ny) * .46, -.23, .23);
    if (isDragging) {
      const dx = event.clientX - lastPointer.x;
      const dy = event.clientY - lastPointer.y;
      if (Math.abs(dx) + Math.abs(dy) > 1) dragMoved = true;
      targetTiltY += dx * .012;
      targetTiltX += dy * .009;
      targetTiltY = THREE.MathUtils.clamp(targetTiltY, -1.02, 1.02);
      targetTiltX = THREE.MathUtils.clamp(targetTiltX, -.76, .76);
      lastPointer = { x: event.clientX, y: event.clientY };
    } else {
      targetTiltY = (nx - .5) * .94;
      targetTiltX = -((ny - .5) * .66);
    }
  });

  const clock = new THREE.Clock();
  const animate = () => {
    requestAnimationFrame(animate);
    if (elements.packOverlay.classList.contains('is-open') && cardGroup && !cardGroup.visible) return;
    const t = clock.getElapsedTime();
    if (cardGroup) {
      const floatX = isDragging ? 0 : Math.sin(t * .68) * .015;
      const floatY = isDragging ? 0 : Math.sin(t * .49) * .022;
      cardGroup.rotation.x += ((targetTiltX + floatX) - cardGroup.rotation.x) * .075;
      cardGroup.rotation.y += ((targetFlip + targetTiltY + floatY) - cardGroup.rotation.y) * .075;
      cardGroup.rotation.z += ((-targetTiltY * .055) - cardGroup.rotation.z) * .07;
      cardGroup.position.x += (targetPositionX - cardGroup.position.x) * .07;
      cardGroup.position.y += ((.02 + targetPositionY + floatY) - cardGroup.position.y) * .07;
      renderedCardScale += (targetCardScale - renderedCardScale) * .09;
      cardGroup.scale.setScalar(renderedCardScale);
    }
    if (holoMaterial) {
      holoMaterial.uniforms.uTime.value = t;
      const desiredHover = pointerInside ? .68 : .24;
      holoMaterial.uniforms.uHover.value += (desiredHover - holoMaterial.uniforms.uHover.value) * .05;
    }
    if (foilNormalMap && currentCard.holo && holoEnabled) {
      foilNormalMap.offset.x = (t * .009) % 1;
      foilNormalMap.offset.y = (t * .004) % 1;
    }
    if (particles) {
      particles.rotation.y = Math.sin(t * .12) * .04;
      particles.rotation.x = Math.cos(t * .14) * .025;
      const particleTarget = sparkleBoost ? .98 : (currentCard.holo ? .68 : .36);
      particles.material.opacity += (particleTarget - particles.material.opacity) * .035;
    }
    if (glowMesh) {
      const pulse = currentCard.holo ? .018 : .007;
      glowMesh.scale.setScalar(1 + Math.sin(t * 1.3) * pulse);
    }
    for (const sprite of sparkleSprites) {
      const phase = t * sprite.userData.speed + sprite.userData.phase;
      const twinkle = .18 + .82 * (.5 + .5 * Math.sin(phase));
      sprite.material.opacity = sprite.userData.baseOpacity * sprite.userData.level * twinkle;
      const scale = sprite.userData.baseScale * (.65 + .65 * (.5 + .5 * Math.sin(phase * 1.23)));
      sprite.scale.setScalar(scale);
      sprite.position.x = sprite.userData.x + Math.sin(phase * .38) * .055;
      sprite.position.y = sprite.userData.y + Math.cos(phase * .47) * .09;
      sprite.material.rotation = Math.sin(phase) * .6;
    }
    renderer.render(scene, camera);
  };
  animate();
}

function sampleUnique(pool, count) {
  const shuffled = [...pool];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  return shuffled.slice(0, count);
}

function buildPack() {
  const commons = cards.filter((card) => card.rarity === 'Common');
  const uncommons = cards.filter((card) => card.rarity === 'Uncommon');
  const holos = cards.filter((card) => card.rarity === 'Holo Rare');
  const rares = cards.filter((card) => card.rarity === 'Rare');
  const rarePull = Math.random() < .7 && holos.length
    ? sampleUnique(holos, 1)[0]
    : sampleUnique(rares.length ? rares : holos, 1)[0];
  const uncommonPull = sampleUnique(uncommons, 1)[0];
  return [...sampleUnique(commons, 3), uncommonPull, rarePull];
}

function setPackActionLabel(label) {
  const labelNode = elements.packAction.querySelector('span');
  if (labelNode) labelNode.textContent = label;
}

function moveCardViewToStage() {
  const anchor = elements.stage.querySelector('.stage-label-bottom');
  elements.stage.insertBefore(elements.fallback, anchor);
  elements.stage.insertBefore(elements.canvas, anchor);
  resizeRenderer();
}

function moveCardViewToPackSurface() {
  elements.packCardSurface.appendChild(elements.fallback);
  elements.packCardSurface.appendChild(elements.canvas);
  resizeRenderer();
}

function resetPackExperience() {
  clearTimeout(packOpenTimer);
  packSequence += 1;
  packPulls = buildPack();
  packIndex = -1;
  packPhase = 'sealed';
  elements.packStage.classList.remove('opening', 'opened', 'revealing', 'is-holo', 'pack-shaking');
  elements.packStage.style.removeProperty('--pack-theme');
  elements.boosterPack.style.removeProperty('--pack-theme');
  elements.packCardSurface.style.setProperty('--pull-glow', '#efbd77');
  elements.packHeadline.innerHTML = 'Rip it.<br/><em>See what’s inside.</em>';
  elements.packCaption.textContent = 'A tiny time machine, sealed in foil. Five cards from the original Base Set—with one rare guaranteed.';
  elements.packKicker.innerHTML = `<span></span> BASE SET · BOOSTER ${String(packSequence).padStart(3, '0')}`;
  elements.packGuarantee.hidden = false;
  elements.packFootnote.hidden = false;
  elements.packPullInfo.hidden = true;
  elements.packPullInfo.classList.remove('is-holo');
  elements.packProgress.hidden = true;
  elements.packResults.hidden = true;
  elements.packFooter.hidden = false;
  elements.packAction.hidden = false;
  elements.packAction.disabled = false;
  elements.packSavePulls.textContent = '♡ SAVE THESE PULLS';
  elements.packStepNote.hidden = false;
  elements.packStepNote.innerHTML = '<span class="step-note-spark">✦</span> A LITTLE DRAG. A LITTLE DRAMA.';
  elements.packStageStamp.innerHTML = '<span class="stamp-lines">////</span> FRESH FROM THE PACK <span class="stamp-lines">////</span>';
  elements.packProgressDots.innerHTML = packPulls.map(() => '<span class="progress-dot"></span>').join('');
  elements.boosterPack.style.setProperty('--pack-rx', '0deg');
  elements.boosterPack.style.setProperty('--pack-ry', '0deg');
  elements.boosterPack.setAttribute('aria-label', 'A sealed Base Set booster pack. Drag to tilt; press Enter to rip it open.');
  setPackActionLabel('RIP IT OPEN');
  moveCardViewToStage();
  if (cardGroup) cardGroup.visible = false;
}

function openPack() {
  elements.packOverlay.classList.add('is-open');
  elements.packOverlay.setAttribute('aria-hidden', 'false');
  document.body.classList.add('pack-open-lock');
  try {
    resetPackExperience();
  } catch (error) {
    console.error('Could not prepare the booster pack:', error);
    packPhase = 'sealed';
    elements.packAction.hidden = false;
    elements.packAction.disabled = false;
    elements.packCaption.textContent = 'The pack could not be prepared. Choose New Pack to try again.';
    showToast('Pack setup hit a snag — try New Pack');
  }
  window.setTimeout(() => elements.packClose.focus(), 80);
}

function closePack() {
  clearTimeout(packOpenTimer);
  packPhase = 'closed';
  elements.packOverlay.classList.remove('is-open');
  elements.packOverlay.setAttribute('aria-hidden', 'true');
  document.body.classList.remove('pack-open-lock');
  elements.packStage.classList.remove('opening', 'opened', 'revealing', 'is-holo', 'pack-shaking');
  moveCardViewToStage();
  if (cardGroup) cardGroup.visible = true;
  flipped = false;
  targetFlip = 0;
  targetTiltX = -0.045;
  targetTiltY = 0.09;
  targetPositionX = 0;
  targetPositionY = 0;
  targetCardScale = 1;
  elements.flip.classList.remove('is-flipped');
  updateFallback(currentCard);
  elements.packOpen.focus();
}

function startPackOpening() {
  if (packPhase !== 'sealed') return;
  packPhase = 'opening';
  elements.packStage.classList.add('opening');
  elements.packAction.disabled = true;
  elements.packGuarantee.hidden = true;
  elements.packFootnote.hidden = true;
  elements.packHeadline.innerHTML = 'Tear the foil.<br/><em>Here comes the reveal.</em>';
  elements.packCaption.textContent = 'That tiny flash of possibility. Five little cards are waiting.';
  elements.packStepNote.innerHTML = '<span class="step-note-spark">✦</span> THE WRAPPER IS GIVING WAY…';
  packOpenTimer = window.setTimeout(() => {
    elements.packStage.classList.remove('opening');
    elements.packStage.classList.add('opened');
    packPhase = 'ready';
    elements.packAction.disabled = false;
    elements.packHeadline.innerHTML = 'Five cards.<br/><em>One rare inside.</em>';
    elements.packCaption.textContent = 'The pack is open. Now take your time—one card, one little reveal.';
    elements.packStepNote.innerHTML = '<span class="step-note-spark">✦</span> THE BEST PART IS ONE CARD AT A TIME.';
    setPackActionLabel('REVEAL FIRST CARD');
  }, 850);
}

function showPackCard(index) {
  const card = packPulls[index];
  if (!card) return;
  packIndex = index;
  packPhase = 'revealing';
  if (cardGroup) cardGroup.visible = true;
  elements.packStage.classList.add('opened', 'revealing');
  moveCardViewToPackSurface();
  elements.packStage.classList.toggle('is-holo', card.holo);
  elements.packCardSurface.style.setProperty('--pull-glow', card.color);
  elements.packCardSequence.textContent = `${String(index + 1).padStart(2, '0')} / 05`;
  elements.packHeadline.innerHTML = `${card.name}.<br/><em>${card.holo ? 'Holo rare!' : `${card.rarity.toLowerCase()} pull.`}</em>`;
  elements.packCaption.textContent = `${card.type} type · ${card.hp} HP · ${card.flavor}`;
  elements.packKicker.innerHTML = `<span></span> CARD PULL · ${String(index + 1).padStart(2, '0')} / 05`;
  elements.packGuarantee.hidden = true;
  elements.packFootnote.hidden = true;
  elements.packPullInfo.hidden = false;
  elements.packPullInfo.classList.toggle('is-holo', card.holo);
  elements.packPullRarity.textContent = card.rarity.toUpperCase();
  elements.packPullIndex.textContent = `CARD ${String(index + 1).padStart(2, '0')} OF 05`;
  elements.packProgress.hidden = false;
  elements.packCountLabel.innerHTML = `${String(index + 1).padStart(2, '0')} <i>/ 05</i>`;
  elements.packProgressDots.innerHTML = packPulls.map((_, i) => `<span class="progress-dot ${i <= index ? 'revealed' : ''}"></span>`).join('');
  elements.packProgressCaption.textContent = card.holo ? 'HOLO HIT' : 'THE REVEAL';
  const staticPreview = document.documentElement.classList.contains('webgl-unavailable');
  elements.packStepNote.innerHTML = card.holo
    ? (staticPreview ? '<span class="step-note-spark">✦</span> HOLO PULL · STATIC CARD PREVIEW' : '<span class="step-note-spark">✦</span> THAT SHIMMER. THAT’S THE ONE.')
    : (staticPreview ? '<span class="step-note-spark">✦</span> CLICK TO FLIP · STATIC PREVIEW' : '<span class="step-note-spark">✦</span> DRAG TO MOVE · WHEEL TO ZOOM · CLICK TO FLIP');
  elements.packStageStamp.innerHTML = card.holo
    ? '<span class="stamp-lines">////</span> HOLO PULL · NICE ONE <span class="stamp-lines">////</span>'
    : '<span class="stamp-lines">////</span> FRESH PULL · BASE SET <span class="stamp-lines">////</span>';
  setPackActionLabel(index === packPulls.length - 1 ? 'SEE YOUR PULLS' : 'REVEAL NEXT CARD');
  elements.packAction.disabled = false;
  selectCard(card.id);
}

function showPackResults() {
  packPhase = 'results';
  elements.packProgress.hidden = true;
  elements.packFooter.hidden = true;
  elements.packResults.hidden = false;
  elements.packHeadline.innerHTML = 'A pocketful<br/><em>of nostalgia.</em>';
  elements.packCaption.textContent = 'Every pull has a place in the collection. Tap a card below to take another look.';
  elements.packKicker.innerHTML = '<span></span> THE PACK · ALL FIVE PULLS';
  elements.packPullInfo.hidden = true;
  elements.packResultCount.textContent = `${String(packPulls.length).padStart(2, '0')} PULLS · ${packPulls.filter((card) => card.holo).length} HOLO`;
  elements.packPullsList.innerHTML = packPulls.map((card, index) => `
    <button class="pull-card ${card.holo ? 'rarity-holo' : ''}" data-index="${index}" aria-label="View ${card.name}, ${card.rarity}">
      <img src="${card.thumb}" alt="" />
      <span class="pull-card-copy"><b>${card.name}</b><small>${card.rarity.toUpperCase()} · ${card.number}/102</small></span>
    </button>`).join('');
  elements.packPullsList.querySelectorAll('.pull-card').forEach((button) => {
    button.addEventListener('click', () => {
      const index = Number(button.dataset.index);
      const card = packPulls[index];
      if (card) {
        selectCard(card.id);
        elements.packCardSequence.textContent = `${String(index + 1).padStart(2, '0')} / 05`;
        elements.packStage.classList.toggle('is-holo', card.holo);
        elements.packCardSurface.style.setProperty('--pull-glow', card.color);
      }
    });
  });
  elements.packAction.hidden = true;
  showToast('Pack opened — five new little memories');
}

function advancePack() {
  if (packPhase === 'ready') {
    showPackCard(0);
    return;
  }
  if (packPhase === 'revealing') {
    if (packIndex < packPulls.length - 1) showPackCard(packIndex + 1);
    else showPackResults();
  }
}

elements.packOpen.addEventListener('click', (event) => {
  event.preventDefault();
  openPack();
});
elements.packClose.addEventListener('click', closePack);
elements.packReset.addEventListener('click', resetPackExperience);
elements.packAction.addEventListener('click', () => {
  if (packPhase === 'sealed') startPackOpening();
  else if (packPhase === 'ready' || packPhase === 'revealing') advancePack();
});
elements.packOpenAnother.addEventListener('click', resetPackExperience);
elements.packSavePulls.addEventListener('click', () => {
  const before = favorites.size;
  for (const card of packPulls) favorites.add(card.id);
  try { localStorage.setItem('pokevault-saved', JSON.stringify([...favorites])); } catch { /* local-only fallback */ }
  updateDetails(currentCard);
  renderList();
  const saved = favorites.size - before;
  elements.packSavePulls.textContent = '✓ PULLS SAVED';
  showToast(saved ? `${saved} pulls added to your saved cards` : 'These pulls are already saved');
});

elements.boosterPack.addEventListener('pointerdown', (event) => {
  packDrag = true;
  packDragMoved = false;
  packDragStart = { x: event.clientX, y: event.clientY };
  packLastPointer = { x: event.clientX, y: event.clientY };
  elements.boosterPack.setPointerCapture?.(event.pointerId);
});
elements.boosterPack.addEventListener('pointermove', (event) => {
  const rect = elements.boosterPack.getBoundingClientRect();
  const nx = (event.clientX - rect.left) / rect.width;
  const ny = (event.clientY - rect.top) / rect.height;
  if (packDrag) {
    const dx = event.clientX - packLastPointer.x;
    const dy = event.clientY - packLastPointer.y;
    if (Math.abs(event.clientX - packDragStart.x) + Math.abs(event.clientY - packDragStart.y) > 10) packDragMoved = true;
    const rx = THREE.MathUtils.clamp(Number.parseFloat(elements.boosterPack.style.getPropertyValue('--pack-rx')) - dy * .48, -34, 34);
    const ry = THREE.MathUtils.clamp(Number.parseFloat(elements.boosterPack.style.getPropertyValue('--pack-ry')) + dx * .62, -38, 38);
    elements.boosterPack.style.setProperty('--pack-rx', `${Number.isFinite(rx) ? rx : 0}deg`);
    elements.boosterPack.style.setProperty('--pack-ry', `${Number.isFinite(ry) ? ry : 0}deg`);
    packLastPointer = { x: event.clientX, y: event.clientY };
    if (Math.abs(dx) + Math.abs(dy) > 15) elements.packStage.classList.add('pack-shaking');
  } else {
    elements.boosterPack.style.setProperty('--pack-rx', `${(0.5 - ny) * 24}deg`);
    elements.boosterPack.style.setProperty('--pack-ry', `${(nx - .5) * 30}deg`);
  }
});
const finishPackDrag = () => {
  packDrag = false;
  elements.packStage.classList.remove('pack-shaking');
  if (packDragMoved) {
    suppressPackClick = true;
    window.setTimeout(() => { suppressPackClick = false; }, 140);
  } else {
    elements.boosterPack.style.setProperty('--pack-rx', '0deg');
    elements.boosterPack.style.setProperty('--pack-ry', '0deg');
  }
};
elements.boosterPack.addEventListener('pointerup', finishPackDrag);
elements.boosterPack.addEventListener('pointercancel', finishPackDrag);
elements.boosterPack.addEventListener('pointerleave', () => {
  if (!packDrag) {
    elements.boosterPack.style.setProperty('--pack-rx', '0deg');
    elements.boosterPack.style.setProperty('--pack-ry', '0deg');
  }
});
elements.boosterPack.addEventListener('click', () => {
  if (!suppressPackClick && packPhase === 'sealed') startPackOpening();
});
elements.boosterPack.addEventListener('keydown', (event) => {
  if ((event.key === 'Enter' || event.code === 'Space') && packPhase === 'sealed') {
    event.preventDefault(); startPackOpening();
  }
});

// The tiny star button boosts the ambient field, not audio.
document.querySelector('#sound-button').addEventListener('click', (event) => {
  const button = event.currentTarget;
  sparkleBoost = !sparkleBoost;
  button.classList.toggle('is-on', sparkleBoost);
  showToast(sparkleBoost ? 'Sparkle boost on' : 'Sparkle boost off');
});

renderList();
updateDetails(currentCard);
initThree();
