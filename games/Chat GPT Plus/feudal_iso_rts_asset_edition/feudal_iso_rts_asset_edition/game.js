(() => {
  'use strict';

  // ================================================================
  // Feudal Iso Kingdoms — Asset Edition
  // Vanilla HTML5 Canvas RTS. No Phaser, no Codex. Uses generated original RTS image assets.
  // Systems included:
  // - 2:1 isometric projection
  // - resource economy: food, wood, gold
  // - villagers, military, buildings, towers, farms, market
  // - flow-field pathfinding foundation for squad movement
  // - finite state machines for unit behavior
  // - tech upgrades, title/vassal system, age progression
  // - enemy wave scaling, minimap, objectives, save/load JSON
  // ================================================================

  const TILE_WIDTH = 64;
  const TILE_HEIGHT = 32;
  const GRID_W = 56;
  const GRID_H = 56;
  const SAVE_KEY = 'feudal-iso-rts-improved-v2';

  const TILE = { GRASS: 0, FOREST: 1, GOLD: 2, WATER: 3, STONE: 4, DIRT: 5, FARM: 6 };
  const TILE_COLORS = {
    [TILE.GRASS]: ['#4d7c0f', '#65a30d'],
    [TILE.FOREST]: ['#14532d', '#166534'],
    [TILE.GOLD]: ['#92400e', '#d97706'],
    [TILE.WATER]: ['#075985', '#0ea5e9'],
    [TILE.STONE]: ['#52525b', '#71717a'],
    [TILE.DIRT]: ['#854d0e', '#a16207'],
    [TILE.FARM]: ['#84cc16', '#bef264'],
  };


  // ================================================================
  // Generated visual asset pack
  // These PNGs are original AI-generated sheets cropped into sprite-ish
  // pieces for this vanilla canvas prototype. The code still has vector
  // fallbacks if any image fails to load.
  // ================================================================
  const ASSET_MANIFEST = {
    tiles: {
      grass1: 'assets/tiles/grass1.png', grass2: 'assets/tiles/grass2.png', grass3: 'assets/tiles/grass3.png', grass4: 'assets/tiles/grass4.png', dry_grass: 'assets/tiles/dry_grass.png',
      dirt1: 'assets/tiles/dirt1.png', dirt2: 'assets/tiles/dirt2.png', road: 'assets/tiles/road.png', sand: 'assets/tiles/sand.png', cracked: 'assets/tiles/cracked.png',
      shallow_water: 'assets/tiles/shallow_water.png', water: 'assets/tiles/water.png', deep_water: 'assets/tiles/deep_water.png', shore: 'assets/tiles/shore.png', rock_shore: 'assets/tiles/rock_shore.png',
      forest_floor: 'assets/tiles/forest_floor.png', forest: 'assets/tiles/forest.png', mixed_forest: 'assets/tiles/mixed_forest.png', stone_ground: 'assets/tiles/stone_ground.png', rocky: 'assets/tiles/rocky.png',
      farm_soil: 'assets/tiles/farm_soil.png', crop: 'assets/tiles/crop.png', wheat: 'assets/tiles/wheat.png', rocky_grass: 'assets/tiles/rocky_grass.png', ore_rocks: 'assets/tiles/ore_rocks.png',
    },
    buildings: {
      keep: 'assets/buildings/keep.png', house: 'assets/buildings/house.png', farm: 'assets/buildings/farm.png', tower: 'assets/buildings/tower.png', barracks: 'assets/buildings/barracks.png', market: 'assets/buildings/market.png',
      blacksmith: 'assets/buildings/blacksmith.png', mill: 'assets/buildings/mill.png', lumber: 'assets/buildings/lumber.png', mining: 'assets/buildings/mining.png',
    },
    units: {
      villager: 'assets/units/villager.png', villager_back: 'assets/units/villager_back.png', spearman: 'assets/units/spearman.png', spearman_move: 'assets/units/spearman_move.png',
      swordsman: 'assets/units/swordsman.png', swordsman_move: 'assets/units/swordsman_move.png', archer: 'assets/units/archer.png', archer_move: 'assets/units/archer_move.png',
      scout: 'assets/units/scout.png', scout_move: 'assets/units/scout_move.png', knight: 'assets/units/knight.png', knight_move: 'assets/units/knight_move.png',
      raider: 'assets/units/raider.png', raider_move: 'assets/units/raider_move.png', enemyArcher: 'assets/units/enemyArcher.png', enemyArcher_move: 'assets/units/enemyArcher_move.png', ram: 'assets/units/ram.png',
    },
    resources: { wood: 'assets/resources/wood.png', gold: 'assets/resources/gold.png', food: 'assets/resources/food.png', stone: 'assets/resources/stone.png' },
  };

  const BUILDING_SPRITE_SIZE = {
    keep: { w: 178, h: 150 }, house: { w: 98, h: 88 }, farm: { w: 136, h: 84 }, tower: { w: 88, h: 148 }, barracks: { w: 154, h: 116 }, market: { w: 142, h: 110 },
  };
  const UNIT_SPRITE_SIZE = {
    villager: { w: 38, h: 55 }, spearman: { w: 45, h: 64 }, archer: { w: 48, h: 58 }, knight: { w: 82, h: 72 }, raider: { w: 48, h: 60 }, marauder: { w: 48, h: 60 }, enemyArcher: { w: 48, h: 58 }, ram: { w: 110, h: 64 },
  };
  const RESOURCE_SPRITE_SIZE = { wood: { w: 92, h: 82 }, gold: { w: 78, h: 58 }, food: { w: 76, h: 54 } };

  function createAssetPack() {
    const pack = { loaded: 0, total: 0, tiles: {}, buildings: {}, units: {}, resources: {} };
    for (const [group, entries] of Object.entries(ASSET_MANIFEST)) {
      for (const [key, path] of Object.entries(entries)) {
        const img = new Image();
        img.decoding = 'async';
        img.onload = () => { pack.loaded++; };
        img.onerror = () => { pack.loaded++; console.warn('Asset failed:', path); };
        img.src = path;
        pack[group][key] = img;
        pack.total++;
      }
    }
    return pack;
  }
  function isAssetPackReady(pack) {
    return pack && pack.total > 0 && pack.loaded >= pack.total;
  }
  function imageReady(img) { return img && img.complete && img.naturalWidth > 0; }
  function variantKey(keys, x, y) {
    const n = Math.abs(((x * 73856093) ^ (y * 19349663)) | 0);
    return keys[n % keys.length];
  }
  function getTileAssetKey(tile, x, y) {
    if (tile === TILE.WATER) return variantKey(['water', 'deep_water', 'shallow_water'], x, y);
    if (tile === TILE.FOREST) return variantKey(['forest_floor', 'grass4', 'mixed_forest'], x, y);
    if (tile === TILE.GOLD) return variantKey(['ore_rocks', 'rocky_grass', 'rocky'], x, y);
    if (tile === TILE.STONE) return variantKey(['rocky', 'stone_ground', 'cracked'], x, y);
    if (tile === TILE.DIRT) return variantKey(['dirt1', 'dirt2', 'road', 'grass2'], x, y);
    if (tile === TILE.FARM) return variantKey(['farm_soil', 'crop', 'wheat'], x, y);
    return variantKey(['grass1', 'grass2', 'grass3', 'grass4'], x, y);
  }
  function getUnitAssetKey(unit) {
    const moving = ['moving', 'walkingToResource', 'returningToBase', 'attacking', 'fleeing'].includes(unit.fsm?.currentName);
    const pulse = Math.floor((performance.now() / 280 + unit.id) % 2) === 0;
    if (unit.type === 'villager') return unit.faceY < -0.15 ? 'villager_back' : 'villager';
    if (unit.type === 'spearman') return moving && pulse ? 'spearman_move' : 'spearman';
    if (unit.type === 'archer') return moving && pulse ? 'archer_move' : 'archer';
    if (unit.type === 'knight') return moving && pulse ? 'knight_move' : 'knight';
    if (unit.type === 'enemyArcher') return moving && pulse ? 'enemyArcher_move' : 'enemyArcher';
    if (unit.type === 'marauder') return moving && pulse ? 'raider_move' : 'raider';
    if (unit.type === 'raider') return moving && pulse ? 'raider_move' : 'raider';
    if (unit.type === 'ram') return 'ram';
    return 'swordsman';
  }

  const AGES = [
    { id: 1, name: 'Dark Age', cost: { food: 300, wood: 250, gold: 150 } },
    { id: 2, name: 'Feudal Age', cost: { food: 650, wood: 500, gold: 350 } },
    { id: 3, name: 'Castle Age', cost: { food: 1100, wood: 850, gold: 700 } },
    { id: 4, name: 'Imperial Age', cost: null },
  ];

  const TITLES = [
    { name: 'Unranked', score: 0, vassalLimit: 0 },
    { name: 'Knight / Dame', score: 180, vassalLimit: 1 },
    { name: 'Baron / Baroness', score: 440, vassalLimit: 2 },
    { name: 'Viscount / Viscountess', score: 850, vassalLimit: 3 },
    { name: 'Count / Countess', score: 1350, vassalLimit: 4 },
    { name: 'Duke / Duchess', score: 2050, vassalLimit: 5 },
    { name: 'Prince / Princess', score: 3100, vassalLimit: 7 },
    { name: 'King / Queen', score: 4550, vassalLimit: 9 },
    { name: 'Emperor / Empress', score: 6400, vassalLimit: 12 },
  ];

  const DIFFICULTY = {
    story: { name: 'Story', protection: 260, waveBase: 95, waveScale: 0.84, enemyHp: 0.85, enemyDamage: 0.85 },
    standard: { name: 'Standard', protection: 190, waveBase: 82, waveScale: 0.78, enemyHp: 1, enemyDamage: 1 },
    hard: { name: 'Hard', protection: 135, waveBase: 68, waveScale: 0.70, enemyHp: 1.18, enemyDamage: 1.18 },
  };

  const MENU_MODES = {
    campaign: {
      label: 'Campaign',
      startLabel: 'Start Game',
      chip: 'Story',
      briefing: 'Story chapters and set-piece fights.',
      pacing: 'Story',
      plan: 'Chapter route',
      map: 'Large field',
      bullets: ['Chapter missions', 'Safer opening', 'Objective first'],
      difficulty: 'story',
      resources: { food: 420, wood: 360, gold: 180 },
      protection: 250,
      waveBase: 102,
    },
    skirmish: {
      label: 'Skirmish',
      startLabel: 'Start Game',
      chip: 'Standard',
      briefing: 'Classic RTS sandbox.',
      pacing: 'Balanced',
      plan: 'Macro and expand',
      map: 'Standard field',
      bullets: ['Classic pressure', 'Free play', 'Tight economy'],
      difficulty: 'standard',
      resources: { food: 350, wood: 320, gold: 150 },
      protection: 190,
      waveBase: 82,
    },
    survival: {
      label: 'Survival',
      startLabel: 'Start Game',
      chip: 'Hard',
      briefing: 'Hold the keep against raids.',
      pacing: 'Urgent',
      plan: 'Defend the keep',
      map: 'Raid map',
      bullets: ['Faster raids', 'Lean start', 'Stay alive'],
      difficulty: 'hard',
      resources: { food: 320, wood: 300, gold: 130 },
      protection: 135,
      waveBase: 68,
    },
    custom: {
      label: 'Custom',
      startLabel: 'Start Game',
      chip: 'Manual',
      briefing: 'Pick kingdom and rules.',
      pacing: 'Player',
      plan: 'Your own rules',
      map: 'Selectable',
      bullets: ['Pick any difficulty', 'Keep kingdom perks', 'Tune the sandbox'],
      difficulty: null,
      resources: { food: 350, wood: 320, gold: 150 },
      protection: null,
      waveBase: null,
    },
  };

  const KINGDOMS = [
    { id: 'france', name: 'France', bonus: 'Villagers gather food +10%', color: '#3b82f6', foodRate: 1.10, woodRate: 1, goldRate: 1 },
    { id: 'denmark', name: 'Denmark', bonus: 'Spearmen train cheaper', color: '#ef4444', foodRate: 1, woodRate: 1, goldRate: 1, spearmanDiscount: 0.82 },
    { id: 'poland', name: 'Poland', bonus: 'Kills give +20% score', color: '#f8fafc', foodRate: 1, woodRate: 1, goldRate: 1, killScore: 1.20 },
    { id: 'incas', name: 'Incas', bonus: 'Buildings cost -10% wood', color: '#f59e0b', foodRate: 1, woodRate: 1, goldRate: 1, buildingDiscount: 0.90 },
    { id: 'japan', name: 'Japan', bonus: 'Archers attack +15%', color: '#fb7185', archerAttack: 1.15, foodRate: 1, woodRate: 1, goldRate: 1 },
    { id: 'mongolia', name: 'Mongolia', bonus: 'Units move +10%', color: '#a3e635', speed: 1.10, foodRate: 1, woodRate: 1, goldRate: 1 },
    { id: 'byzantium', name: 'Byzantium', bonus: 'Towers attack +20%', color: '#a78bfa', towerAttack: 1.20, foodRate: 1, woodRate: 1, goldRate: 1 },
    { id: 'england', name: 'England', bonus: 'Wood gathering +10%', color: '#22c55e', woodRate: 1.10, foodRate: 1, goldRate: 1 },
    { id: 'arabia', name: 'Arabia', bonus: 'Gold gathering +10%', color: '#facc15', goldRate: 1.10, foodRate: 1, woodRate: 1 },
    { id: 'korea', name: 'Korea', bonus: 'Tech score +20%', color: '#38bdf8', techScore: 1.20, foodRate: 1, woodRate: 1, goldRate: 1 },
    { id: 'aztecs', name: 'Aztecs', bonus: 'Villagers carry +5 resources', color: '#14b8a6', carryBonus: 5, foodRate: 1, woodRate: 1, goldRate: 1 },
    { id: 'spain', name: 'Spain', bonus: 'Start with +150 gold', color: '#fde047', startGold: 150, foodRate: 1, woodRate: 1, goldRate: 1 },
  ];

  const BUILDINGS = {
    keep: { label: 'Keep', hotkey: '', w: 2, h: 2, hp: 1350, cost: {}, pop: 12, color: '#64748b', score: 0 },
    house: { label: 'House', hotkey: 'Q', w: 1, h: 1, hp: 260, cost: { wood: 40 }, pop: 5, color: '#a16207', score: 28 },
    farm: { label: 'Farm', hotkey: 'W', w: 2, h: 2, hp: 190, cost: { wood: 60 }, pop: 0, color: '#84cc16', foodRate: 1.2, score: 44 },
    tower: { label: 'Watch Tower', hotkey: 'E', w: 1, h: 1, hp: 520, cost: { wood: 120, gold: 60 }, pop: 0, color: '#71717a', attack: 20, range: 6, score: 95 },
    barracks: { label: 'Barracks', hotkey: 'R', w: 2, h: 2, hp: 650, cost: { wood: 175 }, pop: 0, color: '#78350f', score: 120 },
    market: { label: 'Market', hotkey: 'T', w: 2, h: 2, hp: 560, cost: { wood: 120, gold: 80 }, pop: 0, color: '#0f766e', score: 130 },
  };

  const UNIT_DEFS = {
    villager: { label: 'Villager', hp: 78, attack: 5, range: .92, speed: 2.15, cost: { food: 50 }, pop: 1, class: 'worker', trainFrom: 'keep', trainTime: 11 },
    spearman: { label: 'Spearman', hp: 125, attack: 16, range: 1.08, speed: 2.05, cost: { food: 60, gold: 30 }, pop: 1, class: 'pikeman', trainFrom: 'barracks', trainTime: 14 },
    archer: { label: 'Archer', hp: 82, attack: 14, range: 5.4, speed: 2.05, cost: { wood: 35, gold: 45 }, pop: 1, class: 'archer', trainFrom: 'barracks', trainTime: 15 },
    knight: { label: 'Knight', hp: 180, attack: 22, range: 1.12, speed: 2.45, cost: { food: 90, gold: 75 }, pop: 2, class: 'cavalry', trainFrom: 'barracks', age: 2, trainTime: 19 },
    raider: { label: 'Raider', hp: 110, attack: 13, range: 1.05, speed: 1.90, pop: 1, class: 'cavalry' },
    marauder: { label: 'Marauder', hp: 155, attack: 17, range: 1.05, speed: 1.72, pop: 1, class: 'infantry' },
    enemyArcher: { label: 'Skirmisher', hp: 90, attack: 13, range: 4.9, speed: 1.85, pop: 1, class: 'archer' },
    ram: { label: 'Siege Ram', hp: 310, attack: 28, range: 1.1, speed: 1.05, pop: 3, class: 'siege' },
  };

  const TECHS = [
    { id: 'wheelbarrow', name: 'Wheelbarrow', age: 1, cost: { food: 120, wood: 80 }, text: '+5 villager carry, +5% worker speed' },
    { id: 'lumberAxe', name: 'Lumber Axe', age: 1, cost: { food: 90, wood: 120 }, text: '+15% wood gathering' },
    { id: 'forging', name: 'Forging', age: 2, cost: { food: 160, gold: 110 }, text: '+15% melee attack' },
    { id: 'fletching', name: 'Fletching', age: 2, cost: { wood: 150, gold: 120 }, text: '+15% archer attack, +0.7 range' },
    { id: 'masonry', name: 'Masonry', age: 2, cost: { wood: 180, gold: 100 }, text: '+25% building HP' },
    { id: 'townWatch', name: 'Town Watch', age: 2, cost: { wood: 110, gold: 80 }, text: '+1.5 tower range' },
    { id: 'coinage', name: 'Coinage', age: 3, cost: { food: 180, gold: 160 }, text: 'Markets produce gold faster' },
    { id: 'imperialLogistics', name: 'Imperial Logistics', age: 4, cost: { food: 320, wood: 300, gold: 250 }, text: '+10 population cap, vassals arrive stronger' },
  ];

  const clamp = (value, min, max) => Math.max(min, Math.min(max, value));
  const rand = (min, max) => min + Math.random() * (max - min);
  const irand = (min, max) => Math.floor(rand(min, max + 1));
  const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
  const distance = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
  const nowSeconds = () => Math.floor(performance.now() / 1000);

  function cartToIso(cartX, cartY) {
    return {
      x: (cartX - cartY) * (TILE_WIDTH / 2),
      y: (cartX + cartY) * (TILE_HEIGHT / 2),
    };
  }

  function isoToCart(screenX, screenY) {
    return {
      x: (screenX / (TILE_WIDTH / 2) + screenY / (TILE_HEIGHT / 2)) / 2,
      y: (screenY / (TILE_HEIGHT / 2) - screenX / (TILE_WIDTH / 2)) / 2,
    };
  }

  function fmt(n) { return Math.floor(n).toLocaleString(); }
  function formatTime(seconds) {
    seconds = Math.max(0, Math.floor(seconds));
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m}:${String(s).padStart(2, '0')}`;
  }
  function formatPoint(point) {
    if (!point) return 'unset';
    return `${Math.round(point.x)}, ${Math.round(point.y)}`;
  }
  function costText(cost) {
    if (!cost) return 'Max';
    const out = [];
    if (cost.food) out.push(`${Math.round(cost.food)}F`);
    if (cost.wood) out.push(`${Math.round(cost.wood)}W`);
    if (cost.gold) out.push(`${Math.round(cost.gold)}G`);
    return out.join(' ') || 'Free';
  }
  function cloneCost(cost) { return Object.assign({ food: 0, wood: 0, gold: 0 }, cost || {}); }

  const VOICE_LINES = {
    select: ['Yes, my lord.', 'At once.', 'As you wish.'],
    villager: ['Working.', 'At once.', 'Yes, my lord.'],
    spearman: ['For the realm.', 'Ready.', 'March.'],
    archer: ['Loose the arrows.', 'By your command.', 'Aim true.'],
    knight: ['Charge.', 'For honor.', 'Swiftly.'],
    train: ['Troops ready.', 'Fresh recruits.', 'Training complete.'],
    build: ['Construction begun.', 'Stone and timber.', 'Building started.'],
    age: ['The age turns.', 'Advance!', 'A new age dawns.'],
    vassal: ['Reinforcements arrive.', 'The vassals answer.', 'Allies have come.'],
    wave: ['Raiders incoming.', 'Hold the line.', 'Enemies at the gates.'],
    command: ['Moving.', 'On the march.', 'Command received.'],
    error: ['Cannot comply.', 'Not possible.', 'We cannot do that.'],
    success: ['Done.', 'It is done.', 'Success.'],
  };

  class GameAudio {
    constructor() {
      this.ctx = null;
      this.master = null;
      this.musicGain = null;
      this.sfxGain = null;
      this.scene = 'menu';
      this.musicTimer = null;
      this.musicStep = 0;
      this.lastSpeechAt = 0;
      this.voices = [];
      this.voiceHooked = false;
    }

    get AudioContextCtor() {
      return window.AudioContext || window.webkitAudioContext || null;
    }

    refreshVoices() {
      const synth = window.speechSynthesis;
      if (!synth) return;
      const voices = synth.getVoices ? synth.getVoices() : [];
      if (voices.length) this.voices = voices;
      if (!this.voiceHooked) {
        this.voiceHooked = true;
        synth.onvoiceschanged = () => {
          const next = synth.getVoices ? synth.getVoices() : [];
          if (next.length) this.voices = next;
        };
      }
    }

    ensureContext() {
      const Ctor = this.AudioContextCtor;
      if (!Ctor) return false;
      if (!this.ctx) {
        this.ctx = new Ctor();
        this.master = this.ctx.createGain();
        this.musicGain = this.ctx.createGain();
        this.sfxGain = this.ctx.createGain();
        this.musicGain.gain.value = 0.055;
        this.sfxGain.gain.value = 0.16;
        this.master.gain.value = 0.9;
        this.musicGain.connect(this.master);
        this.sfxGain.connect(this.master);
        this.master.connect(this.ctx.destination);
      }
      if (this.ctx.state === 'suspended') this.ctx.resume();
      this.refreshVoices();
      return true;
    }

    unlock(startMusic = true) {
      const ready = this.ensureContext();
      if (ready && startMusic && !this.musicTimer) this.startMusic(this.scene);
      return ready;
    }

    setScene(scene) {
      this.scene = scene || 'menu';
      if (this.ctx) this.startMusic(this.scene);
    }

    startMusic(scene = this.scene) {
      if (!this.ensureContext()) return;
      this.scene = scene || 'menu';
      this.stopMusic();
      this.musicStep = 0;
      const stepMs = this.scene === 'battle' ? 280 : 520;
      this.musicTimer = window.setInterval(() => this.tickMusic(), stepMs);
      this.tickMusic();
    }

    stopMusic() {
      if (this.musicTimer) window.clearInterval(this.musicTimer);
      this.musicTimer = null;
    }

    tickMusic() {
      if (!this.ctx) return;
      const scene = this.scene;
      const root = scene === 'battle' ? 174.61 : 220;
      const scale = scene === 'battle' ? [0, 3, 7, 10, 7, 5, 3, 0] : [0, 5, 7, 10, 7, 5, 3, 2];
      const degree = scale[this.musicStep % scale.length];
      const freq = root * Math.pow(2, degree / 12);
      const bass = root / 2;
      this.tone(freq, scene === 'battle' ? 0.15 : 0.22, {
        type: scene === 'battle' ? 'sawtooth' : 'triangle',
        gain: scene === 'battle' ? 0.018 : 0.015,
        filter: scene === 'battle' ? 1800 : 1200,
        output: 'music',
      });
      if (this.musicStep % 2 === 0) {
        this.tone(bass, scene === 'battle' ? 0.12 : 0.16, {
          type: 'sine',
          gain: scene === 'battle' ? 0.04 : 0.03,
          filter: 600,
          output: 'music',
        });
      }
      if (scene === 'battle' && this.musicStep % 4 === 2) {
        this.tone(bass * 1.5, 0.06, {
          type: 'square',
          gain: 0.015,
          filter: 900,
          output: 'music',
        });
      }
      this.musicStep++;
    }

    tone(freq, dur, opts = {}) {
      if (!this.ctx) return;
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      const filter = this.ctx.createBiquadFilter();
      const output = opts.output === 'music' ? this.musicGain : this.sfxGain;
      osc.type = opts.type || 'triangle';
      osc.frequency.setValueAtTime(freq, now);
      if (opts.detune) osc.detune.setValueAtTime(opts.detune, now);
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(opts.filter || 2000, now);
      filter.Q.setValueAtTime(opts.q || 0.7, now);
      gain.gain.setValueAtTime(0.0001, now);
      const peak = opts.gain || 0.04;
      gain.gain.exponentialRampToValueAtTime(peak, now + Math.max(0.004, opts.attack || 0.01));
      gain.gain.exponentialRampToValueAtTime(0.0001, now + dur);
      osc.connect(filter).connect(gain).connect(output || this.master);
      osc.start(now);
      osc.stop(now + dur + 0.05);
    }

    chord(freqs, dur, opts = {}) {
      freqs.forEach((freq, idx) => this.tone(freq, dur, {
        ...opts,
        gain: (opts.gain || 0.04) * (idx === 0 ? 1 : 0.7),
      }));
    }

    chooseVoice(kind) {
      const voices = this.voices.length ? this.voices : (window.speechSynthesis?.getVoices?.() || []);
      if (!voices.length) return null;
      const english = voices.filter(v => (v.lang || '').toLowerCase().startsWith('en'));
      const preferred = kind === 'knight'
        ? ['microsoft david', 'google us english', 'daniel', 'alex', 'zira']
        : kind === 'villager'
          ? ['google us english', 'microsoft david', 'daniel', 'alex', 'zira']
          : ['microsoft david', 'google us english', 'daniel', 'alex', 'zira'];
      for (const needle of preferred) {
        const found = english.find(v => v.name.toLowerCase().includes(needle));
        if (found) return found;
      }
      return english[0] || voices[0];
    }

    speak(kind, opts = {}) {
      const synth = window.speechSynthesis;
      if (!synth) return;
      const now = performance.now();
      const cooldown = opts.cooldown || 650;
      if (now - this.lastSpeechAt < cooldown) return;
      this.lastSpeechAt = now;
      this.refreshVoices();
      const lines = VOICE_LINES[kind] || [kind];
      const utter = new SpeechSynthesisUtterance(pick(lines));
      utter.lang = opts.lang || 'en-US';
      utter.rate = opts.rate || 0.95;
      utter.pitch = opts.pitch || 0.9;
      utter.volume = opts.volume || 0.85;
      const voice = this.chooseVoice(kind);
      if (voice) utter.voice = voice;
      try {
        synth.cancel();
        synth.speak(utter);
      } catch (err) {
        console.warn('Speech synthesis failed', err);
      }
    }

    play(kind, opts = {}) {
      this.unlock(opts.startMusic !== false);
      if (!this.ctx) return;
      switch (kind) {
        case 'confirm':
          this.chord([523.25, 659.25, 783.99], 0.18, { type: 'triangle', gain: 0.022, filter: 2600 });
          break;
        case 'menu':
          this.tone(392, 0.09, { type: 'triangle', gain: 0.018, filter: 1800 });
          this.tone(523.25, 0.08, { type: 'triangle', gain: 0.016, filter: 1800 });
          break;
        case 'select':
          this.tone(392, 0.05, { type: 'triangle', gain: 0.014, filter: 2200 });
          break;
        case 'command':
          this.tone(294, 0.08, { type: 'square', gain: 0.016, filter: 1400 });
          break;
        case 'build':
          this.chord([220, 277.18, 329.63], 0.16, { type: 'triangle', gain: 0.02, filter: 1800 });
          break;
        case 'train':
          this.chord([330, 440, 523.25], 0.12, { type: 'triangle', gain: 0.018, filter: 2400 });
          break;
        case 'age':
          this.chord([261.63, 329.63, 392, 523.25], 0.24, { type: 'triangle', gain: 0.02, filter: 2000 });
          break;
        case 'vassal':
          this.chord([196, 246.94, 293.66], 0.22, { type: 'triangle', gain: 0.02, filter: 1600 });
          break;
        case 'wave':
          this.tone(196, 0.14, { type: 'square', gain: 0.022, filter: 1200 });
          this.tone(164.81, 0.12, { type: 'square', gain: 0.018, filter: 900 });
          break;
        case 'error':
          this.tone(146.83, 0.1, { type: 'sawtooth', gain: 0.016, filter: 1000 });
          break;
        case 'pause':
          this.tone(220, 0.08, { type: 'sine', gain: 0.014, filter: 1400 });
          break;
        case 'success':
          this.chord([392, 493.88, 587.33], 0.15, { type: 'triangle', gain: 0.018, filter: 2200 });
          break;
        case 'attack':
          this.tone(330, 0.06, { type: 'square', gain: 0.014, filter: 1500 });
          break;
      }
    }
  }

  class EventBus {
    constructor() { this.listeners = new Map(); }
    on(type, fn) {
      if (!this.listeners.has(type)) this.listeners.set(type, []);
      this.listeners.get(type).push(fn);
    }
    emit(type, data) {
      const list = this.listeners.get(type) || [];
      for (const fn of list) fn(data);
    }
  }

  class StateMachine {
    constructor(owner, states = {}) {
      this.owner = owner;
      this.states = states;
      this.current = null;
      this.currentName = 'none';
    }
    set(name, data = {}) {
      if (this.currentName === name && this.current?.onRepeat) {
        this.current.onRepeat(this.owner, data);
        return;
      }
      if (this.current?.onExit) this.current.onExit(this.owner, data);
      this.currentName = name;
      this.current = this.states[name];
      if (this.current?.onEnter) this.current.onEnter(this.owner, data);
    }
    update(dt) { if (this.current?.onUpdate) this.current.onUpdate(this.owner, dt); }
  }

  class FlowFieldManager {
    constructor(game) {
      this.game = game;
      this.cache = new Map();
      this.maxCache = 32;
      this.neighbors = [
        { x: 1, y: 0, cost: 10 }, { x: -1, y: 0, cost: 10 },
        { x: 0, y: 1, cost: 10 }, { x: 0, y: -1, cost: 10 },
        { x: 1, y: 1, cost: 14 }, { x: -1, y: 1, cost: 14 },
        { x: 1, y: -1, cost: 14 }, { x: -1, y: -1, cost: 14 },
      ];
    }
    clear() { this.cache.clear(); }
    key(x, y) { return `${Math.round(x)},${Math.round(y)},${this.game.pathVersion}`; }
    costAt(x, y) {
      if (!this.game.inBounds(x, y)) return 255;
      const t = this.game.map[y][x];
      if (t === TILE.WATER || t === TILE.STONE) return 255;
      if (this.game.isBlockedByBuilding(x, y)) return 255;
      if (t === TILE.FOREST || t === TILE.GOLD) return 7;
      return 1;
    }
    getField(goalX, goalY) {
      goalX = clamp(Math.round(goalX), 0, GRID_W - 1);
      goalY = clamp(Math.round(goalY), 0, GRID_H - 1);
      if (this.costAt(goalX, goalY) >= 255) {
        const nearest = this.game.findNearestWalkable(goalX, goalY);
        goalX = nearest.x; goalY = nearest.y;
      }
      const key = this.key(goalX, goalY);
      if (this.cache.has(key)) return this.cache.get(key);
      const field = this.build(goalX, goalY);
      this.cache.set(key, field);
      while (this.cache.size > this.maxCache) this.cache.delete(this.cache.keys().next().value);
      return field;
    }
    build(goalX, goalY) {
      const integration = Array.from({ length: GRID_H }, () => Array(GRID_W).fill(Infinity));
      const vectors = Array.from({ length: GRID_H }, () => Array.from({ length: GRID_W }, () => ({ x: 0, y: 0 })));
      const queue = [{ x: goalX, y: goalY }];
      integration[goalY][goalX] = 0;
      let guard = 0;
      while (queue.length && guard++ < GRID_W * GRID_H * 8) {
        queue.sort((a, b) => integration[a.y][a.x] - integration[b.y][b.x]);
        const cur = queue.shift();
        const baseCost = integration[cur.y][cur.x];
        for (const n of this.neighbors) {
          const nx = cur.x + n.x;
          const ny = cur.y + n.y;
          const tileCost = this.costAt(nx, ny);
          if (tileCost >= 255) continue;
          const newCost = baseCost + n.cost * tileCost;
          if (newCost < integration[ny][nx]) {
            integration[ny][nx] = newCost;
            queue.push({ x: nx, y: ny });
          }
        }
      }
      for (let y = 0; y < GRID_H; y++) {
        for (let x = 0; x < GRID_W; x++) {
          if (!Number.isFinite(integration[y][x])) continue;
          let best = integration[y][x];
          let dir = { x: 0, y: 0 };
          for (const n of this.neighbors) {
            const nx = x + n.x;
            const ny = y + n.y;
            if (!this.game.inBounds(nx, ny)) continue;
            if (integration[ny][nx] < best) {
              best = integration[ny][nx];
              dir = { x: n.x, y: n.y };
            }
          }
          const mag = Math.hypot(dir.x, dir.y) || 1;
          vectors[y][x] = { x: dir.x / mag, y: dir.y / mag };
        }
      }
      return { goalX, goalY, integration, vectors };
    }
    vectorAt(field, x, y) {
      const tx = clamp(Math.floor(x), 0, GRID_W - 1);
      const ty = clamp(Math.floor(y), 0, GRID_H - 1);
      return field.vectors[ty][tx];
    }
  }

  let nextId = 1;

  class Unit {
    constructor(game, type, x, y, team = 'player') {
      this.game = game;
      this.id = nextId++;
      this.kind = 'unit';
      this.type = type;
      this.def = UNIT_DEFS[type] || UNIT_DEFS.villager;
      this.team = team;
      this.x = x;
      this.y = y;
      this.radius = this.def.class === 'siege' ? 0.42 : 0.28;
      this.selected = false;
      this.dead = false;
      this.target = null;
      this.resourceTarget = null;
      this.pathGoal = null;
      this.attackMoveGoal = null;
      this.gatherAfterDeposit = null;
      this.carry = 0;
      this.carryType = null;
      this.carryMax = this.type === 'villager' ? this.game.getVillagerCarryMax() : 0;
      this.commandQueue = [];
      this.stance = team === 'player' ? 'defensive' : 'aggressive';
      this.workTimer = 0;
      this.attackTimer = rand(0, .25);
      this.flash = 0;
      this.faceX = 1;
      this.faceY = 1;
      const hpScale = team === 'enemy' ? game.difficulty.enemyHp : 1;
      this.maxHp = Math.round(this.def.hp * hpScale);
      this.hp = this.maxHp;
      this.fsm = new StateMachine(this, this.createStates());
      this.fsm.set('idle');
    }

    get label() { return this.def.label; }
    get speed() {
      let s = this.def.speed * (this.team === 'player' ? (this.game.kingdom.speed || 1) : 1);
      if (this.type === 'villager' && this.game.techs.has('wheelbarrow')) s *= 1.05;
      return s;
    }
    get range() {
      let r = this.def.range;
      if (this.type === 'archer' && this.game.techs.has('fletching')) r += 0.7;
      return r;
    }
    get attack() {
      let a = this.def.attack;
      if (this.team === 'enemy') a *= this.game.difficulty.enemyDamage;
      if (this.team === 'player') {
        if (this.type === 'archer') a *= (this.game.kingdom.archerAttack || 1);
        if (this.type === 'archer' && this.game.techs.has('fletching')) a *= 1.15;
        if ((this.def.class === 'pikeman' || this.def.class === 'cavalry') && this.game.techs.has('forging')) a *= 1.15;
      }
      return a;
    }

    hasActiveOrder() {
      return this.fsm.currentName !== 'idle' || !!this.pathGoal || !!this.target || !!this.resourceTarget || !!this.attackMoveGoal || this.commandQueue.length > 0;
    }

    executeOrder(order) {
      if (!order) return false;
      if (order.type === 'move') {
        this.target = null;
        this.resourceTarget = null;
        this.attackMoveGoal = null;
        this.gatherAfterDeposit = null;
        this.pathGoal = { x: order.x, y: order.y };
        this.fsm.set('moving');
        return true;
      }
      if (order.type === 'gather') {
        if (this.type !== 'villager') return false;
        const node = order.node;
        if (!node || node.dead || node.amount <= 0) return false;
        this.target = null;
        this.resourceTarget = node;
        this.attackMoveGoal = null;
        this.gatherAfterDeposit = node;
        this.pathGoal = { x: node.x, y: node.y };
        this.fsm.set('walkingToResource');
        return true;
      }
      if (order.type === 'attack') {
        const target = order.target;
        if (!target || target.dead || target.team === this.team) return false;
        this.resourceTarget = null;
        this.attackMoveGoal = null;
        this.target = target;
        this.fsm.set('attacking');
        return true;
      }
      if (order.type === 'attackMove') {
        this.target = null;
        this.resourceTarget = null;
        this.gatherAfterDeposit = null;
        this.attackMoveGoal = { x: order.x, y: order.y };
        this.pathGoal = { x: order.x, y: order.y };
        this.fsm.set('attackMoving');
        return true;
      }
      return false;
    }

    advanceQueuedOrder() {
      while (this.commandQueue.length) {
        const next = this.commandQueue.shift();
        if (this.executeOrder(next)) return true;
      }
      this.target = null;
      this.resourceTarget = null;
      this.gatherAfterDeposit = null;
      this.pathGoal = null;
      this.attackMoveGoal = null;
      this.fsm.set('idle');
      return false;
    }

    queueOrder(order, append = false) {
      if (append && this.hasActiveOrder()) {
        this.commandQueue.push(order);
        return true;
      }
      if (!append) this.commandQueue = [];
      return this.executeOrder(order);
    }

    createStates() {
      return {
        idle: {
          onEnter: u => { u.vx = 0; u.vy = 0; },
          onUpdate: (u) => {
            if (u.team === 'enemy') {
              if (u.attackMoveGoal) return u.fsm.set('raiding');
              const t = u.game.findNearestPlayerTarget(u);
              if (t) {
                u.target = t;
                u.fsm.set('attacking');
              }
            } else if (u.commandQueue.length) {
              u.advanceQueuedOrder();
            } else if (u.def.class !== 'worker' && u.stance !== 'hold') {
              const range = u.stance === 'aggressive' ? u.range + 2.4 : u.range + 1.05;
              const e = u.game.findNearestEnemy(u, range);
              if (e) u.commandAttack(e);
            }
          },
        },
        moving: {
          onUpdate: (u, dt) => {
            if (!u.pathGoal) return u.fsm.set('idle');
            u.followFlow(dt, u.pathGoal);
            if (Math.hypot(u.x - u.pathGoal.x, u.y - u.pathGoal.y) < 0.28) {
              u.pathGoal = null;
              u.advanceQueuedOrder();
            }
          },
          onExit: u => { u.vx = 0; u.vy = 0; },
        },
        attackMoving: {
          onUpdate: (u, dt) => {
            if (!u.attackMoveGoal) return u.advanceQueuedOrder();
            const range = u.stance === 'aggressive' ? u.range + 2.8 : u.range + 1.6;
            const enemy = u.game.findNearestEnemy(u, range);
            if (enemy) {
              u.target = enemy;
              u.fsm.set('attacking');
              return;
            }
            u.followFlow(dt, u.attackMoveGoal);
            if (Math.hypot(u.x - u.attackMoveGoal.x, u.y - u.attackMoveGoal.y) < 0.28) {
              u.attackMoveGoal = null;
              u.pathGoal = null;
              u.advanceQueuedOrder();
            }
          },
          onExit: u => { u.vx = 0; u.vy = 0; },
        },
        raiding: {
          onUpdate: (u, dt) => {
            if (!u.attackMoveGoal) {
              const keep = u.game.findKeep();
              const anchor = keep ? keep.center() : { x: GRID_W / 2, y: GRID_H / 2 };
              u.attackMoveGoal = {
                x: anchor.x + rand(-1.6, 1.6),
                y: anchor.y + rand(-1.6, 1.6),
              };
            }
            const target = u.game.findNearestPlayerTarget(u, { range: u.def.class === 'siege' ? u.range + 4.2 : u.range + 2.4 });
            if (target) {
              u.target = target;
              u.fsm.set('attacking');
              return;
            }
            u.followFlow(dt, u.attackMoveGoal);
            if (Math.hypot(u.x - u.attackMoveGoal.x, u.y - u.attackMoveGoal.y) < 0.35) {
              const keep = u.game.findKeep();
              const anchor = keep ? keep.center() : { x: GRID_W / 2, y: GRID_H / 2 };
              u.attackMoveGoal = {
                x: anchor.x + rand(-2.4, 2.4),
                y: anchor.y + rand(-2.4, 2.4),
              };
            }
          },
          onExit: u => { u.vx = 0; u.vy = 0; },
        },
        walkingToResource: {
          onUpdate: (u, dt) => {
            if (u.type !== 'villager' || !u.resourceTarget || u.resourceTarget.amount <= 0) {
              if (u.carry > 0) {
                const dropoff = u.game.findNearestDropoff(u);
                if (dropoff) {
                  u.pathGoal = { x: dropoff.x + dropoff.def.w / 2, y: dropoff.y + dropoff.def.h / 2 };
                  u.fsm.set('returningToBase');
                  return;
                }
              }
              return u.advanceQueuedOrder();
            }
            u.followFlow(dt, u.resourceTarget);
            if (Math.hypot(u.x - u.resourceTarget.x, u.y - u.resourceTarget.y) < 1.05) u.fsm.set('gathering');
          },
        },
        gathering: {
          onEnter: u => { u.workTimer = 0; },
          onUpdate: (u, dt) => {
            if (!u.resourceTarget || u.resourceTarget.amount <= 0) {
              if (u.carry > 0) {
                const dropoff = u.game.findNearestDropoff(u);
                if (dropoff) {
                  u.pathGoal = { x: dropoff.x + dropoff.def.w / 2, y: dropoff.y + dropoff.def.h / 2 };
                  u.fsm.set('returningToBase');
                  return;
                }
              }
              return u.advanceQueuedOrder();
            }
            u.workTimer += dt;
            if (u.workTimer >= .42) {
              u.workTimer = 0;
              const rate = u.game.getGatherRate(u.resourceTarget.resourceType);
              const gained = Math.min(4 * rate, u.resourceTarget.amount, u.carryMax - u.carry);
              u.carry += gained;
              u.carryType = u.resourceTarget.resourceType;
              u.resourceTarget.amount -= gained;
              if (u.resourceTarget.amount <= 0) u.resourceTarget.dead = true;
              if (u.carry >= u.carryMax || u.resourceTarget.amount <= 0) {
                const dropoff = u.game.findNearestDropoff(u);
                if (dropoff) {
                  u.gatherAfterDeposit = u.resourceTarget;
                  u.pathGoal = { x: dropoff.x + dropoff.def.w / 2, y: dropoff.y + dropoff.def.h / 2 };
                  u.fsm.set('returningToBase');
                }
              }
            }
          },
        },
        returningToBase: {
          onUpdate: (u, dt) => {
            const dropoff = u.game.findNearestDropoff(u);
            if (!dropoff) return u.fsm.set('idle');
            u.pathGoal = { x: dropoff.x + dropoff.def.w / 2, y: dropoff.y + dropoff.def.h / 2 };
            u.followFlow(dt, u.pathGoal);
            if (Math.hypot(u.x - u.pathGoal.x, u.y - u.pathGoal.y) < 1.15) u.fsm.set('depositing');
          },
        },
        depositing: {
          onEnter: u => {
            if (u.carryType && u.carry > 0) {
              const amt = Math.floor(u.carry);
              u.game.resources[u.carryType] += amt;
              u.game.score += Math.floor(amt * .9);
              u.game.addFloatingText(`+${amt} ${u.carryType}`, u.x, u.y, '#bbf7d0');
            }
            u.carry = 0;
            u.carryType = null;
            const next = u.gatherAfterDeposit;
            u.gatherAfterDeposit = null;
            if (next && next.amount > 0) u.commandGather(next);
            else if (u.commandQueue.length) u.advanceQueuedOrder();
            else u.fsm.set('idle');
          },
        },
        attacking: {
          onUpdate: (u, dt) => {
            if (!u.target || u.target.dead || u.target.hp <= 0) {
              if (u.attackMoveGoal) {
                u.target = null;
                return u.team === 'enemy' ? u.fsm.set('raiding') : u.fsm.set('attackMoving');
              }
              return u.advanceQueuedOrder();
            }
            const tx = u.target.x + (u.target.def ? u.target.def.w / 2 : 0);
            const ty = u.target.y + (u.target.def ? u.target.def.h / 2 : 0);
            const d = Math.hypot(u.x - tx, u.y - ty);
            if (d > u.range) {
              u.followFlow(dt, { x: tx, y: ty });
              return;
            }
            u.faceX = tx - u.x;
            u.faceY = ty - u.y;
            u.attackTimer -= dt;
            if (u.attackTimer <= 0) {
              u.attackTimer = (u.def.class === 'archer' ? .92 : u.def.class === 'siege' ? 1.35 : .74);
              const damage = u.game.calculateDamage(u, u.target);
              if (u.def.class === 'archer') {
                u.game.projectiles.push(new Projectile(u.game, u.x, u.y, tx, ty, damage, u, u.target));
              } else {
                u.target.takeDamage(damage, u);
                u.game.addFloatingText(`-${Math.round(damage)}`, tx, ty, '#fecdd3');
              }
            }
          },
        },
        fleeing: {
          onEnter: u => {
            const k = u.game.findNearestDropoff(u);
            u.pathGoal = k ? { x: k.x + 1, y: k.y + 1 } : { x: 6, y: 6 };
          },
          onUpdate: (u, dt) => {
            if (!u.pathGoal) return u.fsm.set('idle');
            u.followFlow(dt, u.pathGoal, 1.18);
            if (Math.hypot(u.x - u.pathGoal.x, u.y - u.pathGoal.y) < .9) u.fsm.set('idle');
          },
        },
      };
    }

    commandMove(x, y, append = false) {
      return this.queueOrder({ type: 'move', x, y }, append);
    }
    commandGather(node, append = false) {
      if (this.type !== 'villager') return false;
      return this.queueOrder({ type: 'gather', node }, append);
    }
    commandAttack(target, append = false) {
      if (!target || target.team === this.team) return false;
      return this.queueOrder({ type: 'attack', target }, append);
    }
    commandAttackMove(x, y, append = false) {
      return this.queueOrder({ type: 'attackMove', x, y }, append);
    }

    followFlow(dt, goal, speedMultiplier = 1) {
      const field = this.game.flow.getField(goal.x, goal.y);
      const base = this.game.flow.vectorAt(field, this.x, this.y);
      let vx = base.x;
      let vy = base.y;
      // Local avoidance: cheap separation only around nearby units.
      for (const other of this.game.units) {
        if (other === this || other.dead) continue;
        const d = Math.hypot(this.x - other.x, this.y - other.y);
        const minD = this.radius + other.radius + .22;
        if (d > 0 && d < minD) {
          vx += ((this.x - other.x) / d) * .75;
          vy += ((this.y - other.y) / d) * .75;
        }
      }
      const mag = Math.hypot(vx, vy) || 1;
      vx /= mag; vy /= mag;
      this.faceX = vx; this.faceY = vy;
      const nx = this.x + vx * this.speed * speedMultiplier * dt;
      const ny = this.y + vy * this.speed * speedMultiplier * dt;
      if (this.game.isWalkable(Math.floor(nx), Math.floor(ny))) {
        this.x = clamp(nx, .15, GRID_W - .15);
        this.y = clamp(ny, .15, GRID_H - .15);
      } else {
        const tryX = this.x + vx * this.speed * dt;
        const tryY = this.y + vy * this.speed * dt;
        if (this.game.isWalkable(Math.floor(tryX), Math.floor(this.y))) this.x = clamp(tryX, .15, GRID_W - .15);
        if (this.game.isWalkable(Math.floor(this.x), Math.floor(tryY))) this.y = clamp(tryY, .15, GRID_H - .15);
      }
    }

    takeDamage(amount, source) {
      this.hp -= amount;
      this.flash = .14;
      if (this.type === 'villager' && this.team === 'player' && this.hp > 0) {
        this.game.events.emit('unitHurt', { unit: this, source });
      }
      if (this.hp <= 0) this.die(source);
    }
    die(source) {
      if (this.dead) return;
      this.dead = true;
      this.selected = false;
      if (this.team === 'enemy') {
        const scoreGain = Math.round((this.def.class === 'siege' ? 90 : 45) * (this.game.kingdom.killScore || 1));
        this.game.score += scoreGain;
        this.game.resources.gold += this.def.class === 'siege' ? 25 : 12;
        this.game.kills++;
        this.game.addFloatingText(`+${scoreGain} score`, this.x, this.y, '#fde68a');
      }
    }
    update(dt) {
      if (this.dead) return;
      this.flash = Math.max(0, this.flash - dt);
      this.fsm.update(dt);
    }
    draw(ctx, game) {
      if (this.dead) return;
      const p = game.worldToScreen(this.x, this.y);
      const s = game.camera.zoom;
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.scale(s, s);
      if (this.selected) {
        ctx.beginPath(); ctx.ellipse(0, 8, 19, 9, 0, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(250,204,21,.30)'; ctx.fill();
        ctx.strokeStyle = '#facc15'; ctx.lineWidth = 2; ctx.stroke();
      } else {
        ctx.fillStyle = 'rgba(0,0,0,.25)';
        ctx.beginPath(); ctx.ellipse(0, 8, this.def.class === 'siege' ? 28 : 13, this.def.class === 'siege' ? 8 : 5, 0, 0, Math.PI * 2); ctx.fill();
      }
      const key = getUnitAssetKey(this);
      const img = game.assets.units[key];
      const size = UNIT_SPRITE_SIZE[this.type] || UNIT_SPRITE_SIZE.raider;
      const faceLeft = this.faceX < -0.1;
      if (imageReady(img)) {
        ctx.save();
        ctx.globalAlpha = this.flash > 0 ? .62 : 1;
        ctx.scale(faceLeft ? -1 : 1, 1);
        ctx.drawImage(img, -size.w / 2, -size.h + 13, size.w, size.h);
        ctx.restore();
      } else {
        const teamColor = this.team === 'player' ? game.kingdom.color : '#ef4444';
        ctx.save();
        ctx.scale(faceLeft ? -1 : 1, 1);
        ctx.fillStyle = teamColor; roundRect(ctx, -8, -26, 16, 28, 4); ctx.fill();
        ctx.fillStyle = '#d1d5db'; ctx.beginPath(); ctx.arc(0, -32, 7, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#e5e7eb'; ctx.fillRect(8, -24, 20, 3);
        ctx.restore();
      }
      const hpRatio = clamp(this.hp / this.maxHp, 0, 1);
      if (hpRatio < .98 || this.selected || this.team === 'enemy') {
        ctx.fillStyle = 'rgba(0,0,0,.68)'; ctx.fillRect(-18, -43, 36, 5);
        ctx.fillStyle = hpRatio > .45 ? '#60a5fa' : '#fb7185'; ctx.fillRect(-18, -43, 36 * hpRatio, 5);
      }
      if (this.carry > 0) {
        ctx.fillStyle = 'rgba(15,23,42,.82)'; ctx.fillRect(-21, 15, 42, 12);
        ctx.fillStyle = '#fff'; ctx.font = '9px sans-serif'; ctx.textAlign = 'center';
        ctx.fillText(`${Math.floor(this.carry)} ${this.carryType[0].toUpperCase()}`, 0, 24);
      }
      if (this.selected) {
        ctx.fillStyle = '#fff'; ctx.font = '10px sans-serif'; ctx.textAlign = 'center';
        ctx.fillText(this.label, 0, -49);
        if (this.commandQueue.length) {
          ctx.fillStyle = '#fde68a';
          ctx.font = '9px sans-serif';
          ctx.fillText(`Q${this.commandQueue.length}`, 0, -59);
        }
      }
      ctx.restore();
    }
    serialize() {
      return { type: this.type, team: this.team, x: this.x, y: this.y, hp: this.hp, carry: this.carry, carryType: this.carryType, stance: this.stance };
    }
  }

  class Building {
    constructor(game, type, x, y, team = 'player') {
      this.game = game;
      this.id = nextId++;
      this.kind = 'building';
      this.type = type;
      this.def = BUILDINGS[type];
      this.x = Math.floor(x);
      this.y = Math.floor(y);
      this.team = team;
      this.maxHp = this.getMaxHp();
      this.hp = this.maxHp;
      this.dead = false;
      this.selected = false;
      this.attackTimer = rand(0, .5);
      this.workTimer = 0;
      this.trainingQueue = [];
      this.rallyPoint = this.center();
    }
    getMaxHp() {
      let hp = this.def.hp;
      if (this.team === 'player' && this.game?.techs?.has('masonry')) hp *= 1.25;
      return Math.round(hp);
    }
    containsTile(tx, ty) { return tx >= this.x && tx < this.x + this.def.w && ty >= this.y && ty < this.y + this.def.h; }
    center() { return { x: this.x + this.def.w / 2, y: this.y + this.def.h / 2 }; }
    isTrainer() { return Object.values(UNIT_DEFS).some(def => def.trainFrom === this.type); }
    setRallyPoint(x, y) {
      this.rallyPoint = {
        x: clamp(x, 0.5, GRID_W - 0.5),
        y: clamp(y, 0.5, GRID_H - 0.5),
      };
    }
    queueTraining(type) {
      const def = UNIT_DEFS[type];
      if (!def || def.trainFrom !== this.type) return false;
      this.trainingQueue.push({ type, progress: 0, duration: def.trainTime || 12 });
      return true;
    }
    getTrainingText() {
      if (!this.trainingQueue.length) return '';
      const current = this.trainingQueue[0];
      const remaining = Math.max(0, current.duration - current.progress);
      return `${this.trainingQueue.length} queued, ${formatTime(remaining)}`;
    }
    completeTraining(job) {
      const spawnBase = this.game.findNearestWalkable(
        Math.round(this.rallyPoint?.x ?? this.center().x),
        Math.round(this.rallyPoint?.y ?? this.center().y),
        this.center(),
      );
      const unit = this.game.addUnit(job.type, spawnBase.x + .5, spawnBase.y + .5, 'player');
      this.game.score += 18;
      this.game.addFloatingText(UNIT_DEFS[job.type]?.label || job.type, unit.x, unit.y, '#bfdbfe');
      this.game.audio.play('success');
      return unit;
    }
    update(dt) {
      if (this.dead) return;
      if (this.team === 'player' && this.type === 'farm') {
        this.workTimer += dt;
        if (this.workTimer >= 1.35) {
          this.workTimer = 0;
          this.game.resources.food += this.def.foodRate;
          this.game.score += .55;
        }
      }
      if (this.team === 'player' && this.type === 'market') {
        this.workTimer += dt;
        const interval = this.game.techs.has('coinage') ? 5.2 : 7.8;
        if (this.workTimer >= interval) {
          this.workTimer = 0;
          this.game.resources.gold += 7;
          this.game.addFloatingText('+7 trade gold', this.x + 1, this.y + 1, '#fde68a');
        }
      }
      if (this.team === 'player' && this.trainingQueue.length) {
        const current = this.trainingQueue[0];
        current.progress += dt;
        if (current.progress >= current.duration) {
          this.trainingQueue.shift();
          this.completeTraining(current);
        }
      }
      if (this.team === 'player' && this.def.attack) {
        this.attackTimer -= dt;
        const range = this.def.range + (this.game.techs.has('townWatch') ? 1.5 : 0);
        if (this.attackTimer <= 0) {
          const enemy = this.game.findNearestEnemy(this.center(), range);
          if (enemy) {
            this.attackTimer = .96;
            const damage = this.def.attack * (this.game.kingdom.towerAttack || 1);
            this.game.projectiles.push(new Projectile(this.game, this.x + .5, this.y + .5, enemy.x, enemy.y, damage, this, enemy));
          }
        }
      }
    }
    takeDamage(amount, source) {
      this.hp -= amount;
      if (this.hp <= 0) this.die(source);
    }
    die(source) {
      if (this.dead) return;
      this.dead = true;
      this.selected = false;
      this.game.pathVersion++;
      this.game.flow.clear();
      if (this.type === 'keep' && this.team === 'player') this.game.gameOver(false);
    }
    draw(ctx, game) {
      if (this.dead) return;
      const c = this.center();
      const p = game.worldToScreen(c.x - .5, c.y - .5);
      const s = game.camera.zoom;
      ctx.save(); ctx.translate(p.x, p.y); ctx.scale(s, s);
      const baseW = TILE_WIDTH * this.def.w * .84;
      const baseH = TILE_HEIGHT * this.def.h * .84;
      drawDiamond(ctx, 0, 10, baseW, baseH, 'rgba(0,0,0,.22)', 'rgba(0,0,0,.10)');
      if (this.selected) drawDiamond(ctx, 0, 10, baseW + 15, baseH + 11, 'rgba(250,204,21,.20)', '#facc15');
      const img = game.assets.buildings[this.type];
      const size = BUILDING_SPRITE_SIZE[this.type] || { w: 118, h: 98 };
      if (imageReady(img)) {
        ctx.globalAlpha = this.team === 'enemy' ? .78 : 1;
        ctx.drawImage(img, -size.w / 2, -size.h + 18, size.w, size.h);
        ctx.globalAlpha = 1;
        if (this.team === 'enemy') {
          ctx.fillStyle = 'rgba(239,68,68,.22)';
          drawDiamond(ctx, 0, 12, baseW, baseH, 'rgba(239,68,68,.18)', 'rgba(239,68,68,.35)');
        }
      } else {
        const color = this.team === 'enemy' ? '#7f1d1d' : this.def.color;
        drawBlock(ctx, -34, -48, 68, 48, color, '#cbd5e1');
      }
      if (this.type === 'tower' && this.selected) {
        const range = (this.def.range + (game.techs.has('townWatch') ? 1.5 : 0)) * 28;
        ctx.strokeStyle = 'rgba(56,189,248,.30)'; ctx.beginPath(); ctx.ellipse(0, 10, range, range / 2, 0, 0, Math.PI * 2); ctx.stroke();
      }
      const hpRatio = clamp(this.hp / this.maxHp, 0, 1);
      if (hpRatio < .99 || this.selected) {
        ctx.fillStyle = 'rgba(0,0,0,.62)'; ctx.fillRect(-38, -size.h - 2, 76, 6);
        ctx.fillStyle = hpRatio > .45 ? '#60a5fa' : '#fb7185'; ctx.fillRect(-38, -size.h - 2, 76 * hpRatio, 6);
      }
      if (this.trainingQueue.length) {
        const current = this.trainingQueue[0];
        const ratio = clamp(current.progress / current.duration, 0, 1);
        ctx.fillStyle = 'rgba(0,0,0,.62)'; ctx.fillRect(-38, size.h - 2, 76, 5);
        ctx.fillStyle = '#f59e0b'; ctx.fillRect(-38, size.h - 2, 76 * ratio, 5);
        ctx.fillStyle = '#fde68a';
        ctx.font = '9px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(`Q${this.trainingQueue.length}`, 0, -size.h - 10);
      }
      if (this.selected) {
        ctx.fillStyle = '#fff'; ctx.font = '10px sans-serif'; ctx.textAlign = 'center'; ctx.fillText(this.def.label, 0, 32);
      }
      ctx.restore();
    }
    serialize() {
      return {
        type: this.type,
        team: this.team,
        x: this.x,
        y: this.y,
        hp: this.hp,
        rallyPoint: this.rallyPoint,
        trainingQueue: this.trainingQueue.map(job => ({ type: job.type, progress: job.progress, duration: job.duration })),
      };
    }
  }

  class ResourceNode {
    constructor(type, x, y, amount) {
      this.id = nextId++;
      this.kind = 'resource';
      this.resourceType = type;
      this.x = x;
      this.y = y;
      this.amount = amount;
      this.maxAmount = amount;
      this.dead = false;
    }
    draw(ctx, game) {
      if (this.amount <= 0) return;
      const p = game.worldToScreen(this.x, this.y);
      const s = game.camera.zoom;
      ctx.save(); ctx.translate(p.x, p.y); ctx.scale(s, s);
      const img = game.assets.resources[this.resourceType];
      const size = RESOURCE_SPRITE_SIZE[this.resourceType] || { w: 64, h: 52 };
      if (imageReady(img)) {
        ctx.drawImage(img, -size.w / 2, -size.h + 12, size.w, size.h);
      } else if (this.resourceType === 'wood') {
        ctx.fillStyle = '#78350f'; ctx.fillRect(-4, -21, 8, 23);
        ctx.fillStyle = '#166534'; ctx.beginPath(); ctx.moveTo(0, -48); ctx.lineTo(-19, -13); ctx.lineTo(19, -13); ctx.closePath(); ctx.fill();
        ctx.fillStyle = '#15803d'; ctx.beginPath(); ctx.moveTo(0, -36); ctx.lineTo(-16, -7); ctx.lineTo(16, -7); ctx.closePath(); ctx.fill();
      } else if (this.resourceType === 'gold') {
        drawDiamond(ctx, 0, -7, 25, 13, '#facc15', '#fef3c7');
        drawDiamond(ctx, -9, 2, 20, 10, '#ca8a04', '#fde68a');
      } else {
        ctx.fillStyle = '#84cc16'; ctx.beginPath(); ctx.arc(0, -8, 11, 0, Math.PI * 2); ctx.fill();
      }
      if (game.hovered === this || game.selected.includes(this)) {
        ctx.fillStyle = 'rgba(15,23,42,.72)'; ctx.fillRect(-22, 15, 44, 6);
        ctx.fillStyle = '#bbf7d0'; ctx.fillRect(-22, 15, 44 * clamp(this.amount / this.maxAmount, 0, 1), 6);
      }
      ctx.restore();
    }
    serialize() { return { type: this.resourceType, x: this.x, y: this.y, amount: this.amount, maxAmount: this.maxAmount }; }
  }

  class Projectile {
    constructor(game, sx, sy, tx, ty, damage, source, target) {
      this.game = game;
      this.x = sx; this.y = sy; this.sx = sx; this.sy = sy; this.tx = tx; this.ty = ty;
      this.damage = damage; this.source = source; this.target = target;
      this.t = 0; this.speed = 5.5; this.dead = false;
    }
    update(dt) {
      if (this.dead) return;
      this.t += dt * this.speed / Math.max(.5, Math.hypot(this.tx - this.sx, this.ty - this.sy));
      if (this.t >= 1) {
        this.dead = true;
        if (this.target && !this.target.dead) {
          this.target.takeDamage(this.damage, this.source);
          this.game.addFloatingText(`-${Math.round(this.damage)}`, this.tx, this.ty, '#fecdd3');
        }
      } else {
        const e = easeOutQuad(this.t);
        this.x = this.sx + (this.tx - this.sx) * e;
        this.y = this.sy + (this.ty - this.sy) * e;
      }
    }
    draw(ctx, game) {
      if (this.dead) return;
      const p = game.worldToScreen(this.x, this.y);
      const s = game.camera.zoom;
      ctx.save(); ctx.translate(p.x, p.y); ctx.scale(s, s);
      ctx.fillStyle = '#fde68a'; ctx.beginPath(); ctx.arc(0, -18, 3, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    }
  }
  function easeOutQuad(t) { return 1 - (1 - t) * (1 - t); }

  class Game {
    constructor() {
      this.canvas = document.getElementById('gameCanvas');
      this.ctx = this.canvas.getContext('2d');
      this.minimap = document.getElementById('minimapCanvas');
      this.minictx = this.minimap.getContext('2d');
      this.events = new EventBus();
      this.camera = { x: 0, y: 0, zoom: 1, minZoom: .52, maxZoom: 1.82 };
      this.mouse = { x: 0, y: 0, worldX: 0, worldY: 0, down: false, drag: false, startX: 0, startY: 0, button: 0 };
      this.keys = new Set();
      this.assets = createAssetPack();
      this.map = [];
      this.units = [];
      this.buildings = [];
      this.resourceNodes = [];
      this.projectiles = [];
      this.floatingTexts = [];
      this.selected = [];
      this.hovered = null;
      this.buildMode = null;
      this.pathVersion = 1;
      this.flow = new FlowFieldManager(this);
      this.kingdom = KINGDOMS[0];
      this.difficultyKey = 'standard';
      this.difficulty = DIFFICULTY.standard;
      this.menuMode = 'campaign';
      this.resources = { food: 350, wood: 320, gold: 150 };
      this.currentAge = 1;
      this.score = 0;
      this.techs = new Set();
      this.vassalsCalled = 0;
      this.kills = 0;
      this.wave = 0;
      this.waveTimer = 60;
      this.protectionTimer = 180;
      this.gameSpeed = 1;
      this.paused = false;
      this.running = false;
      this.logEntries = [];
      this.lastTime = 0;
      this.lastUiUpdate = 0;
      this.frame = 0;
      this.objectives = [];
      this.controlGroups = [[], [], [], []];
      this.audio = new GameAudio();
      this.audio.setScene('menu');
      window.addEventListener('pointerdown', () => this.audio.unlock(), { once: true });
      window.addEventListener('keydown', () => this.audio.unlock(), { once: true });

      this.prepareMenuBackdrop();
      this.bindDom();
      this.bindInput();
      this.resize();
      window.addEventListener('resize', () => this.resize());
      this.events.on('unitHurt', ({ unit }) => {
        if (unit.type === 'villager' && unit.hp / unit.maxHp < .35) unit.fsm.set('fleeing');
      });
      requestAnimationFrame(t => this.loop(t));
    }

    bindDom() {
      this.ui = {
        startScreen: document.getElementById('startScreen'),
        modeScreen: document.getElementById('modeScreen'),
        howToPlayScreen: document.getElementById('howToPlayScreen'),
        creditsScreen: document.getElementById('creditsScreen'),
        newGameBtn: document.getElementById('newGameBtn'),
        setupBtn: document.getElementById('setupBtn'),
        modeBackBtn: document.getElementById('modeBackBtn'),
        howToPlayBtn: document.getElementById('howToPlayBtn'),
        creditsBtn: document.getElementById('creditsBtn'),
        closeHowToPlayBtn: document.getElementById('closeHowToPlayBtn'),
        closeCreditsBtn: document.getElementById('closeCreditsBtn'),
        kingdomSelect: document.getElementById('kingdomSelect'),
        difficultySelect: document.getElementById('difficultySelect'),
        startBtn: document.getElementById('startBtn'),
        loadStartBtn: document.getElementById('loadStartBtn'),
        menuModeTitle: document.getElementById('menuModeTitle'),
        menuModeText: document.getElementById('menuModeText'),
        menuModePacing: document.getElementById('menuModePacing'),
        menuModePlan: document.getElementById('menuModePlan'),
        menuModeMap: document.getElementById('menuModeMap'),
        menuModeBullet1: document.getElementById('menuModeBullet1'),
        menuModeBullet2: document.getElementById('menuModeBullet2'),
        menuModeBullet3: document.getElementById('menuModeBullet3'),
        menuModeChip: document.getElementById('menuModeChip'),
        menuKingdomChip: document.getElementById('menuKingdomChip'),
        menuScoreChip: document.getElementById('menuScoreChip'),
        menuTitleChip: document.getElementById('menuTitleChip'),
        kingdomName: document.getElementById('kingdomName'), ageName: document.getElementById('ageName'), titleName: document.getElementById('titleName'),
        popText: document.getElementById('popText'), protectionText: document.getElementById('protectionText'), waveText: document.getElementById('waveText'),
        foodText: document.getElementById('foodText'), woodText: document.getElementById('woodText'), goldText: document.getElementById('goldText'), scoreText: document.getElementById('scoreText'),
        selectedText: document.getElementById('selectedText'), selectedStatus: document.getElementById('selectedStatus'), commandHint: document.getElementById('commandHint'), logList: document.getElementById('logList'),
        stanceHint: document.getElementById('stanceHint'),
        objectiveList: document.getElementById('objectiveList'), toast: document.getElementById('toast'), buildHint: document.getElementById('buildHint'),
        ageCostText: document.getElementById('ageCostText'), vassalCostText: document.getElementById('vassalCostText'), speedText: document.getElementById('speedText'),
        pauseBtn: document.getElementById('pauseBtn'), techTab: document.getElementById('tab-tech'),
        stanceButtons: [...document.querySelectorAll('[data-stance]')],
        menuModeButtons: [...document.querySelectorAll('[data-menu-mode]')],
      };
      for (const k of KINGDOMS) {
        const opt = document.createElement('option');
        opt.value = k.id;
        opt.textContent = `${k.name} - ${k.bonus}`;
        this.ui.kingdomSelect.appendChild(opt);
      }
      for (const opt of this.ui.kingdomSelect.options) {
        opt.textContent = opt.textContent.split(' ')[0];
      }
      this.ui.newGameBtn.addEventListener('click', () => {
        this.audio.play('confirm');
        this.startNewGame(this.menuMode);
      });
      this.ui.setupBtn.addEventListener('click', () => {
        this.audio.play('menu');
        this.showModeSelectMenu();
      });
      this.ui.modeBackBtn.addEventListener('click', () => { this.audio.play('menu'); this.showMainMenu(); });
      this.ui.startBtn.addEventListener('click', () => {
        this.audio.play('confirm');
        this.kingdom = KINGDOMS.find(k => k.id === this.ui.kingdomSelect.value) || KINGDOMS[0];
        this.startNewGame(this.menuMode);
      });
      this.ui.loadStartBtn.addEventListener('click', () => { this.audio.play('confirm'); this.loadGame(true); });
      this.ui.howToPlayBtn.addEventListener('click', () => { this.audio.play('menu'); this.showHowToPlay(); });
      this.ui.creditsBtn.addEventListener('click', () => { this.audio.play('menu'); this.showCredits(); });
      this.ui.closeHowToPlayBtn.addEventListener('click', () => { this.audio.play('menu'); this.hideHowToPlay(); });
      this.ui.closeCreditsBtn.addEventListener('click', () => { this.audio.play('menu'); this.hideCredits(); });
      this.ui.pauseBtn.addEventListener('click', () => this.togglePause());
      this.ui.stanceButtons.forEach(btn => {
        btn.addEventListener('click', () => this.setSelectionStance(btn.dataset.stance));
      });
      this.ui.difficultySelect.addEventListener('change', () => {
        if (this.menuMode === 'custom') this.syncMenuMode('custom');
      });
      this.ui.kingdomSelect.addEventListener('change', () => this.updateMenuChips());
      this.ui.menuModeButtons.forEach(btn => {
        btn.addEventListener('click', () => { this.audio.play('select'); this.syncMenuMode(btn.dataset.menuMode); });
      });
      document.querySelectorAll('[data-action]').forEach(btn => btn.addEventListener('click', () => this.handleAction(btn.dataset.action)));
      document.querySelectorAll('[data-build]').forEach(btn => btn.addEventListener('click', () => this.setBuildMode(btn.dataset.build)));
      document.querySelectorAll('.tab').forEach(btn => {
        btn.addEventListener('click', () => this.setTab(btn.dataset.tab));
      });
      this.renderTechButtons();
      this.syncMenuMode(this.menuMode);
    }

    bindInput() {
      window.addEventListener('keydown', e => {
        const k = e.key.toLowerCase();
        this.keys.add(k);
        if (k === ' ') { e.preventDefault(); this.togglePause(); }
        if (k === 'escape') this.cancelModes();
        if ((e.ctrlKey || e.metaKey) && ['1', '2', '3', '4'].includes(k)) {
          e.preventDefault();
          this.assignControlGroup(Number(k) - 1, e.shiftKey);
          return;
        }
        if (!e.ctrlKey && !e.metaKey && ['1', '2', '3', '4'].includes(k)) {
          e.preventDefault();
          this.recallControlGroup(Number(k) - 1);
          return;
        }
        if (k === 'b') this.setTab('build');
        if (k === 'q') this.setBuildMode('house');
        if (k === 'f') this.setBuildMode('farm');
        if (k === 'e') this.setBuildMode('tower');
        if (k === 'r') this.setBuildMode('barracks');
        if (k === 't') this.setBuildMode('market');
        if (k === '=' || k === '+') this.setSpeed(this.gameSpeed === 1 ? 1.5 : this.gameSpeed === 1.5 ? 2 : 1);
        if (k === '-' || k === '_') this.setSpeed(this.gameSpeed === 2 ? 1.5 : this.gameSpeed === 1.5 ? 1 : .75);
      });
      window.addEventListener('keyup', e => this.keys.delete(e.key.toLowerCase()));
      this.canvas.addEventListener('contextmenu', e => e.preventDefault());
      this.canvas.addEventListener('mousemove', e => {
        const rect = this.canvas.getBoundingClientRect();
        this.mouse.x = e.clientX - rect.left;
        this.mouse.y = e.clientY - rect.top;
        const w = this.screenToWorld(this.mouse.x, this.mouse.y);
        this.mouse.worldX = w.x; this.mouse.worldY = w.y;
        this.hovered = this.entityAtWorld(w.x, w.y);
        if (this.mouse.down && Math.hypot(this.mouse.x - this.mouse.startX, this.mouse.y - this.mouse.startY) > 6) this.mouse.drag = true;
      });
      this.canvas.addEventListener('mousedown', e => {
        this.mouse.down = true; this.mouse.drag = false; this.mouse.startX = this.mouse.x; this.mouse.startY = this.mouse.y; this.mouse.button = e.button;
        if (e.button === 2) this.issueRightClick(e.shiftKey || this.keys.has('shift'), e.altKey || this.keys.has('alt'));
      });
      this.canvas.addEventListener('mouseup', e => {
        if (e.button === 0) this.handleLeftClick(e.shiftKey);
        this.mouse.down = false;
      });
      this.canvas.addEventListener('wheel', e => {
        e.preventDefault();
        const before = this.screenToWorld(this.mouse.x, this.mouse.y);
        this.camera.zoom = clamp(this.camera.zoom * (e.deltaY < 0 ? 1.09 : .91), this.camera.minZoom, this.camera.maxZoom);
        const after = this.screenToWorld(this.mouse.x, this.mouse.y);
        const beforeIso = cartToIso(before.x, before.y);
        const afterIso = cartToIso(after.x, after.y);
        this.camera.x += beforeIso.x - afterIso.x;
        this.camera.y += beforeIso.y - afterIso.y;
      }, { passive: false });
      this.minimap.addEventListener('click', e => {
        if (!this.running) return;
        const rect = this.minimap.getBoundingClientRect();
        const x = (e.clientX - rect.left) / rect.width * GRID_W;
        const y = (e.clientY - rect.top) / rect.height * GRID_H;
        const iso = cartToIso(x, y);
        this.camera.x = iso.x;
        this.camera.y = iso.y;
      });
    }

    resize() {
      const dpr = Math.max(1, Math.min(2, window.devicePixelRatio || 1));
      this.canvas.width = Math.floor(window.innerWidth * dpr);
      this.canvas.height = Math.floor(window.innerHeight * dpr);
      this.canvas.style.width = `${window.innerWidth}px`;
      this.canvas.style.height = `${window.innerHeight}px`;
      this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    prepareMenuBackdrop() {
      this.map = [];
      this.units = [];
      this.buildings = [];
      this.resourceNodes = [];
      this.projectiles = [];
      this.floatingTexts = [];
      this.selected = [];
      this.pathVersion = 1;
      this.flow.clear();
      this.generateMap();
      this.camera.x = cartToIso(28, 28).x;
      this.camera.y = cartToIso(28, 28).y - 140;
      this.camera.zoom = 1;
    }

    updateMenuChips() {
      if (this.ui?.menuKingdomChip) {
        const kingdom = KINGDOMS.find(k => k.id === this.ui.kingdomSelect.value) || KINGDOMS[0];
        this.ui.menuKingdomChip.textContent = kingdom.name;
      }
      if (this.ui?.menuModeChip) {
        const mode = this.getMenuMode(this.menuMode);
        this.ui.menuModeChip.textContent = mode.label;
      }
      if (this.ui?.menuScoreChip) this.ui.menuScoreChip.textContent = fmt(this.score || 0);
      if (this.ui?.menuTitleChip) this.ui.menuTitleChip.textContent = this.getTitle().name;
    }

    hideAllMenus() {
      if (this.ui?.startScreen) this.ui.startScreen.style.display = 'none';
      if (this.ui?.modeScreen) this.ui.modeScreen.style.display = 'none';
      if (this.ui?.howToPlayScreen) this.ui.howToPlayScreen.style.display = 'none';
      if (this.ui?.creditsScreen) this.ui.creditsScreen.style.display = 'none';
    }

    showMainMenu(forceBackdrop = false) {
      if (forceBackdrop || !this.map.length) this.prepareMenuBackdrop();
      this.running = false;
      this.paused = false;
      document.body.classList.remove('running');
      this.audio.setScene('menu');
      this.hideAllMenus();
      if (this.ui?.startScreen) this.ui.startScreen.style.display = 'flex';
      this.syncMenuMode(this.menuMode);
    }

    showModeSelectMenu() {
      this.audio.setScene('menu');
      this.hideAllMenus();
      if (this.ui?.modeScreen) this.ui.modeScreen.style.display = 'flex';
      this.syncMenuMode(this.menuMode);
    }

    showHowToPlay() {
      this.audio.setScene('menu');
      this.hideAllMenus();
      if (this.ui?.howToPlayScreen) this.ui.howToPlayScreen.style.display = 'flex';
    }

    hideHowToPlay() {
      if (this.ui?.howToPlayScreen) this.ui.howToPlayScreen.style.display = 'none';
      this.showMainMenu();
    }

    showCredits() {
      this.audio.setScene('menu');
      this.hideAllMenus();
      if (this.ui?.creditsScreen) this.ui.creditsScreen.style.display = 'flex';
    }

    hideCredits() {
      if (this.ui?.creditsScreen) this.ui.creditsScreen.style.display = 'none';
      this.showMainMenu();
    }

    getMenuMode(modeKey) {
      return MENU_MODES[modeKey] || MENU_MODES.campaign;
    }

    syncMenuMode(modeKey) {
      const mode = this.getMenuMode(modeKey);
      this.menuMode = modeKey in MENU_MODES ? modeKey : 'campaign';
      this.ui.menuModeButtons.forEach(btn => btn.classList.toggle('active', btn.dataset.menuMode === this.menuMode));
      if (this.menuMode !== 'custom' && mode.difficulty) this.ui.difficultySelect.value = mode.difficulty;
      this.ui.difficultySelect.disabled = this.menuMode !== 'custom';
      this.ui.startBtn.textContent = mode.startLabel;
      if (this.ui?.menuModeTitle) this.ui.menuModeTitle.textContent = mode.label;
      if (this.ui?.menuModeText) this.ui.menuModeText.textContent = mode.briefing;
      if (this.ui?.menuModePacing) this.ui.menuModePacing.textContent = mode.pacing;
      if (this.ui?.menuModePlan) this.ui.menuModePlan.textContent = mode.plan;
      if (this.ui?.menuModeMap) this.ui.menuModeMap.textContent = mode.map;
      if (this.ui?.menuModeBullet1) this.ui.menuModeBullet1.textContent = mode.bullets?.[0] || '';
      if (this.ui?.menuModeBullet2) this.ui.menuModeBullet2.textContent = mode.bullets?.[1] || '';
      if (this.ui?.menuModeBullet3) this.ui.menuModeBullet3.textContent = mode.bullets?.[2] || '';
      this.updateMenuChips();
    }

    startNewGame(modeKey = this.menuMode) {
      const mode = this.getMenuMode(modeKey);
      this.menuMode = modeKey in MENU_MODES ? modeKey : 'campaign';
      this.kingdom = KINGDOMS.find(k => k.id === this.ui.kingdomSelect.value) || KINGDOMS[0];
      const difficultyKey = this.menuMode === 'custom'
        ? (this.ui.difficultySelect.value || 'standard')
        : mode.difficulty || 'standard';
      this.difficultyKey = difficultyKey;
      this.difficulty = DIFFICULTY[this.difficultyKey] || DIFFICULTY.standard;
      nextId = 1;
      this.map = [];
      this.units = []; this.buildings = []; this.resourceNodes = []; this.projectiles = []; this.floatingTexts = [];
      this.selected = []; this.techs = new Set(); this.vassalsCalled = 0; this.kills = 0; this.wave = 0;
      this.controlGroups = [[], [], [], []];
      this.pathVersion = 1; this.flow.clear();
      const startResources = mode.resources || { food: 350, wood: 320, gold: 150 };
      this.resources = {
        food: startResources.food,
        wood: startResources.wood,
        gold: startResources.gold + (this.kingdom.startGold || 0),
      };
      this.currentAge = 1; this.score = 0;
      this.protectionTimer = mode.protection ?? this.difficulty.protection;
      this.waveTimer = mode.waveBase ?? this.difficulty.waveBase;
      this.gameSpeed = 1; this.paused = false;
      this.generateMap();
      // Sculpt a readable starting village so the game immediately looks like an RTS map, not an empty canvas.
      for (let y = 3; y <= 18; y++) {
        for (let x = 3; x <= 20; x++) {
          if (this.map[y] && this.map[y][x] !== TILE.WATER && this.map[y][x] !== TILE.STONE) {
            this.map[y][x] = (Math.abs(x - y) % 5 === 0 || x === 8 || y === 10) ? TILE.DIRT : TILE.GRASS;
          }
        }
      }
      this.addBuilding('keep', 8, 8, 'player');
      this.addBuilding('house', 5, 11, 'player');
      this.addBuilding('house', 12, 6, 'player');
      this.addBuilding('farm', 14, 9, 'player');
      this.addBuilding('tower', 6, 6, 'player');
      this.addBuilding('barracks', 12, 13, 'player');
      for (let i = 0; i < 6; i++) this.addUnit('villager', 10 + i * .45, 11 + (i % 2) * .58, 'player');
      this.addUnit('spearman', 10.6, 14.4, 'player');
      this.addUnit('spearman', 11.2, 14.8, 'player');
      this.addUnit('archer', 9.8, 15.1, 'player');
      this.addResourceCluster('wood', 16, 5, 7, 240);
      this.addResourceCluster('food', 5, 14, 5, 180);
      this.addResourceCluster('gold', 16, 16, 4, 220);
      this.camera.x = cartToIso(10, 10).x;
      this.camera.y = cartToIso(10, 10).y - 110;
      this.running = true;
      document.body.classList.add('running');
      this.hideAllMenus();
      this.logEntries = [];
      this.audio.setScene('battle');
      this.addLog('Mode selected', `${mode.label} begins with ${this.difficulty.name} difficulty.`);
      this.addLog('Kingdom founded', `${this.kingdom.name} begins under initial protection.`);
      this.addLog('Objective', mode.label === 'Campaign'
        ? 'Secure the village, expand the economy, and push toward the next chapter.'
        : 'Gather resources, build houses, then defend the Keep.');
      this.updateObjectives();
      this.updateUI(true);
    }

    generateMap() {
      for (let y = 0; y < GRID_H; y++) {
        const row = [];
        for (let x = 0; x < GRID_W; x++) {
          let tile = TILE.GRASS;
          const n = Math.sin(x * .32) + Math.cos(y * .27) + Math.sin((x + y) * .18);
          if (x > 22 && x < 26 && y > 6 && y < 49 && (y + x) % 7 !== 0) tile = TILE.WATER;
          else if (n > 1.9 && Math.random() > .34) tile = TILE.FOREST;
          else if (n < -2.0 && Math.random() > .62) tile = TILE.STONE;
          if (x < 17 && y < 18) tile = (x + y) % 5 === 0 ? TILE.DIRT : TILE.GRASS;
          row.push(tile);
        }
        this.map.push(row);
      }
      this.addResourceCluster('wood', 38, 13, 13, 260);
      this.addResourceCluster('wood', 18, 38, 11, 260);
      this.addResourceCluster('gold', 40, 35, 6, 300);
      this.addResourceCluster('gold', 8, 42, 5, 280);
      this.addResourceCluster('food', 30, 8, 7, 170);
      this.addResourceCluster('food', 31, 44, 6, 170);
    }

    addResourceCluster(type, cx, cy, count, amount) {
      for (let i = 0; i < count; i++) {
        const x = clamp(Math.round(cx + rand(-3, 3)), 1, GRID_W - 2);
        const y = clamp(Math.round(cy + rand(-3, 3)), 1, GRID_H - 2);
        if (!this.inBounds(x, y)) continue;
        if (this.map[y][x] === TILE.WATER || this.map[y][x] === TILE.STONE) continue;
        this.resourceNodes.push(new ResourceNode(type, x + .5, y + .5, amount + irand(-30, 30)));
        if (type === 'wood') this.map[y][x] = TILE.FOREST;
        if (type === 'gold') this.map[y][x] = TILE.GOLD;
      }
    }

    addUnit(type, x, y, team = 'player') {
      const u = new Unit(this, type, x, y, team);
      this.units.push(u);
      return u;
    }
    addBuilding(type, x, y, team = 'player') {
      const b = new Building(this, type, x, y, team);
      this.buildings.push(b);
      this.pathVersion++;
      this.flow.clear();
      return b;
    }

    loop(t) {
      const rawDt = Math.min(.05, (t - this.lastTime) / 1000 || 0);
      this.lastTime = t;
      let dt = rawDt;
      if (this.running && !this.paused) {
        dt *= this.gameSpeed;
        this.update(dt);
      }
      this.draw();
      requestAnimationFrame(time => this.loop(time));
    }

    update(dt) {
      this.frame++;
      this.updateCamera(dt);
      if (this.protectionTimer > 0) this.protectionTimer -= dt;
      else this.updateWaves(dt);

      for (const u of this.units) u.update(dt);
      for (const b of this.buildings) b.update(dt);
      for (const p of this.projectiles) p.update(dt);
      this.units = this.units.filter(u => !u.dead);
      this.buildings = this.buildings.filter(b => !b.dead);
      this.resourceNodes = this.resourceNodes.filter(r => r.amount > 0);
      this.projectiles = this.projectiles.filter(p => !p.dead);
      for (const f of this.floatingTexts) { f.age += dt; f.y -= dt * .7; }
      this.floatingTexts = this.floatingTexts.filter(f => f.age < f.life);
      this.updateSelectionFlags();
      if (performance.now() - this.lastUiUpdate > 180) this.updateUI();
      if (this.wave >= 10 && this.currentAge >= 4 && this.findKeep()) this.gameOver(true);
    }

    updateCamera(dt) {
      const move = 680 * dt / this.camera.zoom;
      if (this.keys.has('arrowleft') || this.keys.has('a')) this.camera.x -= move;
      if (this.keys.has('arrowright') || this.keys.has('d')) this.camera.x += move;
      if (this.keys.has('arrowup') || this.keys.has('w')) this.camera.y -= move;
      if (this.keys.has('arrowdown') || this.keys.has('s')) this.camera.y += move;
    }

    updateWaves(dt) {
      this.waveTimer -= dt;
      if (this.waveTimer <= 0) {
        this.spawnWave();
        const next = this.difficulty.waveBase * Math.pow(this.difficulty.waveScale, Math.min(this.wave, 8));
        this.waveTimer = clamp(next, 34, 120);
      }
    }

    spawnWave() {
      this.wave++;
      const count = 3 + Math.floor(this.wave * 1.35);
      const keep = this.findKeep();
      const anchor = keep ? keep.center() : { x: GRID_W / 2, y: GRID_H / 2 };
      const spawnChoices = [
        { x: GRID_W - 4, y: irand(4, GRID_H - 6) },
        { x: irand(18, GRID_W - 6), y: GRID_H - 4 },
        { x: GRID_W - 5, y: GRID_H - 5 },
      ];
      const spawn = pick(spawnChoices);
      for (let i = 0; i < count; i++) {
        let type = 'raider';
        if (this.wave >= 3 && Math.random() < .34) type = 'enemyArcher';
        if (this.wave >= 5 && Math.random() < .30) type = 'marauder';
        if (this.wave >= 7 && i % 5 === 0) type = 'ram';
        const enemy = this.addUnit(type, spawn.x + rand(-1.2, 1.2), spawn.y + rand(-1.2, 1.2), 'enemy');
        enemy.attackMoveGoal = {
          x: anchor.x + rand(-2.8, 2.8),
          y: anchor.y + rand(-2.8, 2.8),
        };
        enemy.fsm.set('raiding');
      }
      this.audio.play('wave');
      this.audio.speak('wave', { cooldown: 1300, pitch: 0.82, rate: 0.92 });
      this.addLog(`Wave ${this.wave}`, `${count} enemies are marching toward your Keep.`);
      this.toast(`Raid Wave ${this.wave} incoming!`);
    }

    draw() {
      const ctx = this.ctx;
      const w = window.innerWidth;
      const h = window.innerHeight;
      ctx.clearRect(0, 0, w, h);
      const grd = ctx.createLinearGradient(0, 0, 0, h);
      grd.addColorStop(0, '#1f2a18'); grd.addColorStop(.48, '#1c2a15'); grd.addColorStop(1, '#09120a');
      ctx.fillStyle = grd; ctx.fillRect(0, 0, w, h);
      if (!isAssetPackReady(this.assets)) {
        ctx.fillStyle = 'rgba(255,255,255,.78)'; ctx.font = '12px system-ui'; ctx.fillText(`Loading sprites ${this.assets.loaded}/${this.assets.total}`, 16, 24);
      }
      if (!this.map.length) return;
      this.drawMap(ctx);
      if (this.running) {
        const drawables = [
          ...this.resourceNodes,
          ...this.buildings,
          ...this.units,
        ].filter(o => !o.dead).sort((a, b) => {
          const ad = (a.x + a.y) * 100 + (a.kind === 'unit' ? 60 : a.kind === 'building' ? 30 : 0);
          const bd = (b.x + b.y) * 100 + (b.kind === 'unit' ? 60 : b.kind === 'building' ? 30 : 0);
          return ad - bd;
        });
        for (const d of drawables) d.draw(ctx, this);
        for (const p of this.projectiles) p.draw(ctx, this);
        this.drawFloatingText(ctx);
        this.drawSelectionRect(ctx);
        this.drawBuildGhost(ctx);
        this.drawPausedOverlay(ctx);
        this.drawMinimap();
      } else {
        for (const r of this.resourceNodes) r.draw(ctx, this);
      }
    }

    drawMap(ctx) {
      const margin = 4;
      const topLeft = this.screenToWorld(-240, -180);
      const botRight = this.screenToWorld(window.innerWidth + 240, window.innerHeight + 260);
      const minX = clamp(Math.floor(Math.min(topLeft.x, botRight.x)) - margin, 0, GRID_W - 1);
      const maxX = clamp(Math.ceil(Math.max(topLeft.x, botRight.x)) + margin, 0, GRID_W - 1);
      const minY = clamp(Math.floor(Math.min(topLeft.y, botRight.y)) - margin, 0, GRID_H - 1);
      const maxY = clamp(Math.ceil(Math.max(topLeft.y, botRight.y)) + margin, 0, GRID_H - 1);
      for (let y = minY; y <= maxY; y++) {
        const row = this.map[y];
        if (!row) continue;
        for (let x = minX; x <= maxX; x++) {
          const tile = row[x];
          if (tile === undefined) continue;
          const p = this.worldToScreen(x + .5, y + .5);
          const key = getTileAssetKey(tile, x, y);
          const img = this.assets.tiles[key];
          const s = this.camera.zoom;
          if (imageReady(img)) {
            const tw = 88 * s;
            const th = 64 * s;
            ctx.drawImage(img, p.x - tw / 2, p.y - th / 2 + 1 * s, tw, th);
            if (tile === TILE.WATER) {
              ctx.globalAlpha = .18;
              ctx.strokeStyle = '#e0f2fe'; ctx.beginPath(); ctx.moveTo(p.x - 22 * s, p.y + 2 * s); ctx.lineTo(p.x + 22 * s, p.y + 2 * s); ctx.stroke();
              ctx.globalAlpha = 1;
            }
          } else {
            const colors = TILE_COLORS[tile] || TILE_COLORS[TILE.GRASS];
            const alt = (x + y) % 2;
            drawDiamond(ctx, p.x, p.y, TILE_WIDTH * this.camera.zoom, TILE_HEIGHT * this.camera.zoom, colors[alt], 'rgba(0,0,0,.17)');
            if (this.assets.loaded < this.assets.total) {
              ctx.fillStyle = 'rgba(255,255,255,.08)';
              ctx.fillRect(p.x - 3, p.y - 3, 6, 6);
            }
          }
        }
      }
      if (this.running) {
        const mw = this.mouseWorldTile();
        if (this.inBounds(mw.x, mw.y)) {
          const p = this.worldToScreen(mw.x + .5, mw.y + .5);
          drawDiamond(ctx, p.x, p.y, TILE_WIDTH * this.camera.zoom, TILE_HEIGHT * this.camera.zoom, 'rgba(255,255,255,.05)', 'rgba(255,255,255,.45)');
        }
      }
    }

    drawSelectionRect(ctx) {
      if (!this.mouse.down || !this.mouse.drag || this.mouse.button !== 0) return;
      const x = Math.min(this.mouse.startX, this.mouse.x);
      const y = Math.min(this.mouse.startY, this.mouse.y);
      const w = Math.abs(this.mouse.x - this.mouse.startX);
      const h = Math.abs(this.mouse.y - this.mouse.startY);
      ctx.save();
      ctx.strokeStyle = '#facc15'; ctx.lineWidth = 1.5;
      ctx.fillStyle = 'rgba(250,204,21,.12)';
      ctx.fillRect(x, y, w, h); ctx.strokeRect(x, y, w, h);
      ctx.restore();
    }

    drawBuildGhost(ctx) {
      if (!this.buildMode || !this.running) { this.ui.buildHint.style.display = 'none'; return; }
      const def = BUILDINGS[this.buildMode];
      const tile = this.mouseWorldTile();
      const valid = this.canPlaceBuilding(this.buildMode, tile.x, tile.y);
      const c = this.worldToScreen(tile.x + def.w / 2 - .5, tile.y + def.h / 2 - .5);
      const baseW = TILE_WIDTH * def.w * .72 * this.camera.zoom;
      const baseH = TILE_HEIGHT * def.h * .72 * this.camera.zoom;
      drawDiamond(ctx, c.x, c.y + 8 * this.camera.zoom, baseW, baseH, valid ? 'rgba(134,239,172,.25)' : 'rgba(251,113,133,.25)', valid ? '#86efac' : '#fb7185');
      this.ui.buildHint.style.display = 'block';
      this.ui.buildHint.innerHTML = `<strong>${def.hotkey ? def.hotkey + ' - ' : ''}${def.label}</strong><br>${valid ? 'Click to place.' : 'Invalid tile / blocked / not enough resources.'} Cost: ${costText(this.getBuildingCost(this.buildMode))}`;
    }

    drawFloatingText(ctx) {
      ctx.save(); ctx.font = '12px sans-serif'; ctx.textAlign = 'center';
      for (const f of this.floatingTexts) {
        const p = this.worldToScreen(f.x, f.y);
        ctx.globalAlpha = 1 - f.age / f.life;
        ctx.fillStyle = 'rgba(0,0,0,.65)'; ctx.fillText(f.text, p.x + 1, p.y - 30 * this.camera.zoom + 1);
        ctx.fillStyle = f.color; ctx.fillText(f.text, p.x, p.y - 30 * this.camera.zoom);
      }
      ctx.restore();
    }

    drawPausedOverlay(ctx) {
      if (!this.paused || !this.running) return;
      ctx.save(); ctx.fillStyle = 'rgba(2,6,23,.38)'; ctx.fillRect(0,0,window.innerWidth,window.innerHeight);
      ctx.fillStyle = '#fff'; ctx.font = '900 42px system-ui'; ctx.textAlign = 'center';
      ctx.fillText('PAUSED', window.innerWidth / 2, 84);
      ctx.restore();
    }

    drawMinimap() {
      const ctx = this.minictx;
      const w = this.minimap.width, h = this.minimap.height;
      ctx.clearRect(0,0,w,h);
      const sx = w / GRID_W, sy = h / GRID_H;
      for (let y = 0; y < GRID_H; y++) {
        for (let x = 0; x < GRID_W; x++) {
          const tile = this.map[y][x];
          ctx.fillStyle = TILE_COLORS[tile]?.[0] || '#65a30d';
          ctx.fillRect(x * sx, y * sy, Math.ceil(sx), Math.ceil(sy));
        }
      }
      for (const r of this.resourceNodes) {
        if (r.amount <= 0) continue;
        ctx.fillStyle = r.resourceType === 'gold' ? '#facc15' : r.resourceType === 'wood' ? '#14532d' : '#84cc16';
        ctx.fillRect(r.x * sx - 1, r.y * sy - 1, 3, 3);
      }
      for (const b of this.buildings) {
        ctx.fillStyle = b.team === 'player' ? '#38bdf8' : '#ef4444';
        ctx.fillRect(b.x * sx, b.y * sy, Math.max(2, b.def.w * sx), Math.max(2, b.def.h * sy));
      }
      for (const u of this.units) {
        ctx.fillStyle = u.team === 'player' ? '#f8fafc' : '#f43f5e';
        ctx.fillRect(u.x * sx - 1, u.y * sy - 1, 2, 2);
      }
      const a = this.screenToWorld(0,0);
      const b = this.screenToWorld(window.innerWidth, window.innerHeight);
      ctx.strokeStyle = '#fbbf24'; ctx.lineWidth = 1.5;
      ctx.strokeRect(Math.min(a.x,b.x)*sx, Math.min(a.y,b.y)*sy, Math.abs(b.x-a.x)*sx, Math.abs(b.y-a.y)*sy);
    }

    handleLeftClick(append = false) {
      if (!this.running) return;
      if (this.buildMode) {
        const tile = this.mouseWorldTile();
        this.placeBuilding(this.buildMode, tile.x, tile.y);
        return;
      }
      if (this.mouse.drag) {
        const rect = {
          x1: Math.min(this.mouse.startX, this.mouse.x), y1: Math.min(this.mouse.startY, this.mouse.y),
          x2: Math.max(this.mouse.startX, this.mouse.x), y2: Math.max(this.mouse.startY, this.mouse.y),
        };
        const found = this.units.filter(u => u.team === 'player' && !u.dead).filter(u => {
          const p = this.worldToScreen(u.x, u.y);
          return p.x >= rect.x1 && p.x <= rect.x2 && p.y >= rect.y1 && p.y <= rect.y2;
        });
        if (!append) this.selected = [];
        this.selected.push(...found.filter(u => !this.selected.includes(u)));
      } else {
        const hit = this.entityAtWorld(this.mouse.worldX, this.mouse.worldY);
        if (!append) this.selected = [];
        if (hit && (hit.team === 'player' || hit.kind === 'resource')) {
          if (!this.selected.includes(hit)) this.selected.push(hit);
        }
      }
      this.updateSelectionFlags();
      this.updateUI(true);
      if (!append && !this.mouse.drag && this.selected.length === 1) {
        const sel = this.selected[0];
        if (sel?.kind === 'unit' && sel.team === 'player') {
          const barkKind = VOICE_LINES[sel.type] ? sel.type : 'select';
          this.audio.play('select');
          this.audio.speak(barkKind, { cooldown: 800, pitch: sel.type === 'knight' ? 0.84 : sel.type === 'archer' ? 1.02 : 0.92 });
        }
      }
    }

    issueRightClick(append = false, attackMove = false) {
      if (!this.running || this.buildMode) return;
      const units = this.selected.filter(s => s.kind === 'unit' && s.team === 'player');
      const buildings = this.selected.filter(s => s.kind === 'building' && s.team === 'player');
      if (!units.length && !buildings.length) return;
      const target = this.entityAtWorld(this.mouse.worldX, this.mouse.worldY, true);
      if (units.length && attackMove) {
        const tile = this.mouseWorldTile();
        const positions = this.formationPositions(tile.x + .5, tile.y + .5, units.length);
        units.forEach((u, i) => u.commandAttackMove(positions[i].x, positions[i].y, append));
        this.audio.play('command');
        this.audio.speak('command', { cooldown: 900, pitch: 0.9 });
        this.toast('Attack-move issued.');
        return;
      }
      if (units.length && target && target.kind === 'resource') {
        for (const u of units) u.commandGather(target, append);
        this.audio.play('command');
        this.audio.speak('command', { cooldown: 900, pitch: 0.92 });
        this.toast(`Gather ${target.resourceType}.`);
        return;
      }
      if (units.length && target && target.team === 'enemy') {
        for (const u of units) u.commandAttack(target, append);
        this.audio.play('attack');
        this.audio.speak('command', { cooldown: 900, pitch: 0.86 });
        this.toast('Attack command issued.');
        return;
      }
      if (units.length && target && target.kind === 'building' && target.team === 'player') {
        for (const u of units) {
          if (u.type === 'villager' && u.carry > 0) {
            u.pathGoal = { x: target.x + target.def.w / 2, y: target.y + target.def.h / 2 };
            u.fsm.set('returningToBase');
          }
        }
        return;
      }
      const tile = this.mouseWorldTile();
      if (units.length) {
        const positions = this.formationPositions(tile.x + .5, tile.y + .5, units.length);
        units.forEach((u, i) => u.commandMove(positions[i].x, positions[i].y, append));
        this.audio.play('command');
        this.audio.speak('command', { cooldown: 900, pitch: 0.94 });
        return;
      }
      const rally = { x: tile.x + .5, y: tile.y + .5 };
      const rallyBuildings = buildings.filter(b => b.isTrainer());
      for (const b of rallyBuildings) b.setRallyPoint(rally.x, rally.y);
      if (rallyBuildings.length) {
        this.audio.play('select');
        this.toast(`Rally set: ${formatPoint(rally)}.`);
        this.updateUI(true);
      }
    }

    formationPositions(x, y, count) {
      const out = [];
      const cols = Math.ceil(Math.sqrt(count));
      const spacing = .62;
      for (let i = 0; i < count; i++) {
        const row = Math.floor(i / cols);
        const col = i % cols;
        out.push({ x: x + (col - (cols - 1) / 2) * spacing, y: y + (row - Math.floor(count / cols) / 2) * spacing });
      }
      return out.map(p => this.findNearestWalkable(Math.round(p.x), Math.round(p.y), p));
    }

    setBuildMode(type) {
      if (!BUILDINGS[type]) return;
      this.setTab('build');
      this.buildMode = this.buildMode === type ? null : type;
      document.querySelectorAll('[data-build]').forEach(b => b.classList.toggle('active', b.dataset.build === this.buildMode));
      this.audio.play('select');
      this.toast(this.buildMode ? `Build mode: ${BUILDINGS[this.buildMode].label}` : 'Build mode cancelled.');
    }
    cancelModes() { this.buildMode = null; document.querySelectorAll('[data-build]').forEach(b => b.classList.remove('active')); }
    setTab(tab) {
      document.querySelectorAll('.tab').forEach(b => b.classList.toggle('active', b.dataset.tab === tab));
      document.querySelectorAll('.tab-page').forEach(p => p.classList.remove('active'));
      const page = document.getElementById(`tab-${tab}`); if (page) page.classList.add('active');
    }
    togglePause() { this.paused = !this.paused; this.ui.pauseBtn.textContent = this.paused ? 'Resume' : 'Pause'; this.audio.play('pause'); this.toast(this.paused ? 'Paused.' : 'Resumed.'); }
    setSpeed(s) { this.gameSpeed = clamp(s, .75, 2); this.ui.speedText.textContent = `${this.gameSpeed}x`; this.audio.play('select'); this.toast(`Game speed ${this.gameSpeed}x`); }

    placeBuilding(type, x, y) {
      if (!this.canPlaceBuilding(type, x, y)) { this.toast('Cannot place building there.'); return false; }
      const cost = this.getBuildingCost(type);
      if (!this.spend(cost)) { this.toast(`Need ${costText(cost)}.`); return false; }
      const b = this.addBuilding(type, x, y, 'player');
      this.score += b.def.score || 0;
      if (type === 'farm') {
        for (let yy = y; yy < y + b.def.h; yy++) for (let xx = x; xx < x + b.def.w; xx++) if (this.inBounds(xx, yy)) this.map[yy][xx] = TILE.FARM;
      }
      this.audio.play('build');
      this.audio.speak('build', { cooldown: 1000, pitch: 0.9 });
      this.addLog('Constructed', `${b.def.label} placed at ${x}, ${y}.`);
      this.toast(`${b.def.label} built.`);
      this.updateUI(true);
      return true;
    }

    canPlaceBuilding(type, x, y) {
      const def = BUILDINGS[type]; if (!def) return false;
      if (!this.canAfford(this.getBuildingCost(type))) return false;
      if (!this.units.some(u => u.type === 'villager' && u.team === 'player')) return false;
      for (let yy = y; yy < y + def.h; yy++) {
        for (let xx = x; xx < x + def.w; xx++) {
          if (!this.inBounds(xx, yy) || !this.isWalkableTerrain(xx, yy)) return false;
          if (this.isBlockedByBuilding(xx, yy)) return false;
          if (this.resourceNodes.some(r => Math.floor(r.x) === xx && Math.floor(r.y) === yy && r.amount > 0)) return false;
        }
      }
      return true;
    }

    handleAction(action) {
      if (!this.running && action !== 'load') return;
      if (action === 'save') return this.saveGame();
      if (action === 'load') return this.loadGame(false);
      if (action === 'export') return this.exportSave();
      if (action === 'reset') return this.confirmReset();
      if (action === 'advance') return this.advanceAge();
      if (action === 'vassal') return this.callVassal();
      if (UNIT_DEFS[action]) return this.trainUnit(action);
    }

    trainUnit(type) {
      const def = UNIT_DEFS[type];
      if (def.age && this.currentAge < def.age) { this.toast(`${def.label} unlocks in Feudal Age.`); return false; }
      const trainer = this.findSelectedTrainer(def.trainFrom) || this.findTrainer(def.trainFrom);
      if (!trainer) { this.toast(`Need ${BUILDINGS[def.trainFrom]?.label || def.trainFrom} to train ${def.label}.`); return false; }
      if (this.getPopulation() + def.pop > this.getPopCap()) { this.toast('Need more houses/population cap.'); return false; }
      const cost = this.getUnitCost(type);
      if (!this.spend(cost)) { this.toast(`Need ${costText(cost)}.`); return false; }
      const queued = trainer.queueTraining(type);
      if (!queued) { this.toast(`Need ${BUILDINGS[def.trainFrom]?.label || def.trainFrom} to train ${def.label}.`); return false; }
      this.audio.play('train');
      this.audio.speak(type, { cooldown: 1000, pitch: type === 'knight' ? 0.82 : type === 'archer' ? 1.0 : 0.92 });
      this.toast(`${def.label} queued.`);
      this.updateUI(true);
      return true;
    }

    getUnitCost(type) {
      const cost = cloneCost(UNIT_DEFS[type]?.cost);
      if (type === 'spearman' && this.kingdom.spearmanDiscount) {
        cost.food *= this.kingdom.spearmanDiscount; cost.gold *= this.kingdom.spearmanDiscount;
      }
      return cost;
    }
    getBuildingCost(type) {
      const cost = cloneCost(BUILDINGS[type]?.cost);
      if (this.kingdom.buildingDiscount && cost.wood) cost.wood *= this.kingdom.buildingDiscount;
      return cost;
    }

    advanceAge() {
      const age = AGES.find(a => a.id === this.currentAge);
      if (!age || !age.cost) { this.toast('Already at Imperial Age.'); return false; }
      if (!this.spend(age.cost)) { this.toast(`Need ${costText(age.cost)} to advance.`); return false; }
      this.currentAge++;
      this.score += Math.round(300 * (this.kingdom.techScore || 1));
      this.audio.play('age');
      this.audio.speak('age', { cooldown: 1200, pitch: 0.86, rate: 0.9 });
      this.addLog('Age Advanced', `Your kingdom reached ${this.getAge().name}.`);
      this.toast(`Advanced to ${this.getAge().name}!`);
      this.renderTechButtons();
      this.updateUI(true);
      return true;
    }

    callVassal() {
      const title = this.getTitle();
      if (this.vassalsCalled >= title.vassalLimit) { this.toast('Raise your title to command more vassals.'); return false; }
      const cost = { gold: 120 + this.vassalsCalled * 40 };
      if (!this.spend(cost)) { this.toast(`Need ${costText(cost)} to call a vassal.`); return false; }
      this.vassalsCalled++;
      const keep = this.findKeep();
      const base = keep ? keep.center() : { x: 10, y: 10 };
      const pack = this.techs.has('imperialLogistics') ? ['spearman','archer','knight','villager'] : ['spearman','archer','villager'];
      for (let i = 0; i < Math.min(4, 2 + this.vassalsCalled); i++) {
        const p = this.findNearestWalkable(Math.round(base.x + 2 + i), Math.round(base.y + 2));
        this.addUnit(pack[i % pack.length], p.x + .5, p.y + .5, 'player');
      }
      this.score += 85;
      this.audio.play('vassal');
      this.audio.speak('vassal', { cooldown: 1200, pitch: 0.88, rate: 0.92 });
      this.addLog('Vassal Arrived', `A loyal vassal sent reinforcements. (${this.vassalsCalled}/${title.vassalLimit})`);
      this.toast('Vassal reinforcements arrived.');
      return true;
    }

    renderTechButtons() {
      if (!this.ui?.techTab) return;
      this.ui.techTab.innerHTML = '';
      for (const tech of TECHS) {
        const btn = document.createElement('button');
        btn.dataset.tech = tech.id;
        const locked = tech.age > this.currentAge;
        const bought = this.techs.has(tech.id);
        btn.innerHTML = `${bought ? '✓ ' : ''}${tech.name} <small>${bought ? 'Done' : locked ? `Age ${tech.age}` : costText(tech.cost)}</small><br><span class="hint">${tech.text}</span>`;
        btn.disabled = bought || locked;
        btn.addEventListener('click', () => this.researchTech(tech.id));
        this.ui.techTab.appendChild(btn);
      }
    }

    researchTech(id) {
      const tech = TECHS.find(t => t.id === id);
      if (!tech || this.techs.has(id)) return false;
      if (this.currentAge < tech.age) { this.toast(`${tech.name} needs ${AGES[tech.age - 1].name}.`); return false; }
      if (!this.spend(tech.cost)) { this.toast(`Need ${costText(tech.cost)}.`); return false; }
      this.techs.add(id);
      this.score += Math.round(110 * (this.kingdom.techScore || 1));
      if (id === 'masonry') {
        for (const b of this.buildings) if (b.team === 'player') { const oldMax = b.maxHp; b.maxHp = b.getMaxHp(); b.hp += b.maxHp - oldMax; }
      }
      if (id === 'wheelbarrow') {
        for (const u of this.units) if (u.type === 'villager') u.carryMax = this.getVillagerCarryMax();
      }
      this.audio.play('success');
      this.audio.speak('success', { cooldown: 1100, pitch: 0.92, rate: 0.94 });
      this.addLog('Technology', `${tech.name} researched.`);
      this.toast(`${tech.name} researched.`);
      this.renderTechButtons();
      this.updateUI(true);
      return true;
    }

    calculateDamage(attacker, target) {
      let damage = attacker.attack || 5;
      const atkClass = attacker.def?.class || 'building';
      const targetClass = target.def?.class || (target.kind === 'building' ? 'building' : 'unit');
      if (atkClass === 'pikeman' && targetClass === 'cavalry') damage += 10;
      if (atkClass === 'cavalry' && targetClass === 'archer') damage += 8;
      if (atkClass === 'archer' && targetClass === 'infantry') damage += 4;
      if (atkClass === 'siege' && target.kind === 'building') damage *= 1.85;
      if (target.kind === 'building' && atkClass !== 'siege') damage *= .72;
      return Math.max(1, damage + rand(-2, 2));
    }

    canAfford(cost) { cost = cloneCost(cost); return this.resources.food >= cost.food && this.resources.wood >= cost.wood && this.resources.gold >= cost.gold; }
    spend(cost) { if (!this.canAfford(cost)) return false; cost = cloneCost(cost); this.resources.food -= cost.food; this.resources.wood -= cost.wood; this.resources.gold -= cost.gold; return true; }

    getGatherRate(type) {
      let rate = this.kingdom[`${type}Rate`] || 1;
      if (type === 'wood' && this.techs.has('lumberAxe')) rate *= 1.15;
      return rate;
    }
    getVillagerCarryMax() { return 20 + (this.kingdom.carryBonus || 0) + (this.techs.has('wheelbarrow') ? 5 : 0); }
    getPopulation() { return this.units.filter(u => u.team === 'player').reduce((a, u) => a + (u.def.pop || 1), 0); }
    getPopCap() { return this.buildings.filter(b => b.team === 'player').reduce((a, b) => a + (b.def.pop || 0), 0) + (this.techs.has('imperialLogistics') ? 10 : 0); }
    getAge() { return AGES.find(a => a.id === this.currentAge) || AGES[0]; }
    getTitle() {
      let title = TITLES[0];
      for (const t of TITLES) if (this.score >= t.score) title = t;
      return title;
    }
    findKeep() { return this.buildings.find(b => b.type === 'keep' && b.team === 'player' && !b.dead); }
    findTrainer(type) { return this.buildings.find(b => b.type === type && b.team === 'player' && !b.dead); }
    findSelectedTrainer(type) {
      return this.selected.find(s => s.kind === 'building' && s.team === 'player' && !s.dead && s.type === type);
    }
    findNearestDropoff(unit) {
      return this.buildings.filter(b => b.team === 'player' && ['keep','market'].includes(b.type)).sort((a, b) => distance(unit, a.center()) - distance(unit, b.center()))[0];
    }
    findNearestEnemy(from, range = Infinity) {
      let best = null, bd = Infinity;
      for (const u of this.units) if (u.team === 'enemy' && !u.dead) { const d = distance(from, u); if (d < bd && d <= range) { best = u; bd = d; } }
      return best;
    }
    findNearestPlayerTarget(enemy, options = {}) {
      const enemyClass = enemy?.def?.class || 'infantry';
      const maxRange = options.range ?? Infinity;
      const candidates = [
        ...this.units.filter(u => u.team === 'player' && !u.dead),
        ...this.buildings.filter(b => b.team === 'player' && !b.dead),
      ];
      let best = null, bd = Infinity;
      for (const c of candidates) {
        const targetPoint = c.kind === 'building' ? c.center() : c;
        let d = distance(enemy, targetPoint);
        if (d > maxRange) continue;
        let score = d;
        if (c.kind === 'unit') {
          if (c.type === 'villager') score -= 7;
          else if (c.type === 'archer') score -= 4;
          else if (c.type === 'spearman') score -= 1.5;
          else if (c.type === 'knight') score += 0.75;
        } else {
          if (c.type === 'keep') score -= 12;
          else if (c.type === 'tower') score -= 8;
          else if (c.type === 'barracks') score -= 5;
          else if (c.type === 'market') score -= 4;
          else if (c.type === 'farm') score -= 3;
          else if (c.type === 'house') score -= 2;
        }
        if (enemyClass === 'siege' && c.kind === 'building') score -= 6;
        if (enemyClass === 'archer' && c.kind === 'unit') score -= 2;
        if (enemyClass === 'cavalry' && c.kind === 'unit' && c.type === 'archer') score -= 3;
        if (enemyClass === 'pikeman' && c.kind === 'unit' && c.type === 'cavalry') score -= 6;
        if (score < bd) { best = c; bd = score; }
      }
      return best;
    }

    entityAtWorld(x, y, includeEnemy = false) {
      const tx = Math.floor(x), ty = Math.floor(y);
      const units = [...this.units].sort((a, b) => distance(a, { x, y }) - distance(b, { x, y }));
      for (const u of units) if (!u.dead && (includeEnemy || u.team === 'player') && Math.hypot(u.x - x, u.y - y) < .55) return u;
      const buildings = [...this.buildings].reverse();
      for (const b of buildings) if (!b.dead && b.containsTile(tx, ty) && (includeEnemy || b.team === 'player')) return b;
      for (const r of this.resourceNodes) if (r.amount > 0 && Math.hypot(r.x - x, r.y - y) < .72) return r;
      return null;
    }

    mouseWorldTile() { return { x: clamp(Math.floor(this.mouse.worldX), 0, GRID_W - 1), y: clamp(Math.floor(this.mouse.worldY), 0, GRID_H - 1) }; }
    inBounds(x, y) { return x >= 0 && y >= 0 && x < GRID_W && y < GRID_H; }
    isWalkableTerrain(x, y) { if (!this.inBounds(x, y)) return false; const t = this.map[y][x]; return t !== TILE.WATER && t !== TILE.STONE; }
    isBlockedByBuilding(x, y) { return this.buildings.some(b => !b.dead && b.containsTile(x, y)); }
    isWalkable(x, y) { return this.isWalkableTerrain(x, y) && !this.isBlockedByBuilding(x, y); }
    findNearestWalkable(x, y, fallback = null) {
      x = clamp(Math.round(x), 0, GRID_W - 1); y = clamp(Math.round(y), 0, GRID_H - 1);
      if (this.isWalkable(x, y)) return { x, y };
      for (let r = 1; r < 9; r++) {
        for (let yy = y - r; yy <= y + r; yy++) for (let xx = x - r; xx <= x + r; xx++) if (this.isWalkable(xx, yy)) return { x: xx, y: yy };
      }
      return fallback || { x: 10, y: 10 };
    }

    worldToScreen(x, y) {
      const iso = cartToIso(x, y);
      const offsetX = this.running ? Math.max(330, (window.innerWidth - 410) / 2) : window.innerWidth / 2;
      return {
        x: offsetX + (iso.x - this.camera.x) * this.camera.zoom,
        y: 102 + (iso.y - this.camera.y) * this.camera.zoom,
      };
    }
    screenToWorld(x, y) {
      const offsetX = this.running ? Math.max(330, (window.innerWidth - 410) / 2) : window.innerWidth / 2;
      const isoX = (x - offsetX) / this.camera.zoom + this.camera.x;
      const isoY = (y - 102) / this.camera.zoom + this.camera.y;
      return isoToCart(isoX, isoY);
    }

    updateSelectionFlags() {
      for (const u of this.units) u.selected = this.selected.includes(u);
      for (const b of this.buildings) b.selected = this.selected.includes(b);
      this.syncStanceControls();
    }

    captureSelectionIds() {
      return this.selected
        .filter(s => (s.kind === 'unit' || s.kind === 'building') && s.team === 'player' && !s.dead)
        .map(s => s.id);
    }

    resolveSelectionIds(ids) {
      const idSet = new Set(ids || []);
      if (!idSet.size) return [];
      const selected = [];
      for (const u of this.units) {
        if (!u.dead && u.team === 'player' && idSet.has(u.id)) selected.push(u);
      }
      for (const b of this.buildings) {
        if (!b.dead && b.team === 'player' && idSet.has(b.id)) selected.push(b);
      }
      return selected;
    }

    assignControlGroup(index, add = false) {
      if (index < 0 || index >= this.controlGroups.length) return;
      const ids = this.captureSelectionIds();
      if (!ids.length) {
        this.toast('Select units or buildings first.');
        return;
      }
      const existing = add ? this.controlGroups[index] || [] : [];
      const next = new Set(existing);
      for (const id of ids) next.add(id);
      this.controlGroups[index] = [...next];
      this.audio.play('select');
      this.toast(`Group ${index + 1} assigned.`);
    }

    recallControlGroup(index) {
      if (index < 0 || index >= this.controlGroups.length) return;
      const resolved = this.resolveSelectionIds(this.controlGroups[index]);
      if (!resolved.length) {
        this.toast(`Group ${index + 1} is empty.`);
        return;
      }
      this.selected = resolved;
      this.updateSelectionFlags();
      this.updateUI(true);
      this.audio.play('select');
      this.toast(`Group ${index + 1} selected.`);
    }

    syncStanceControls() {
      if (!this.ui?.stanceButtons) return;
      const units = this.selected.filter(s => s.kind === 'unit' && s.team === 'player' && !s.dead);
      const buildings = this.selected.filter(s => s.kind === 'building' && s.team === 'player' && !s.dead);
      const stance = units[0]?.stance || 'defensive';
      for (const btn of this.ui.stanceButtons) {
        btn.classList.toggle('active', btn.dataset.stance === stance && units.length > 0);
        btn.disabled = units.length === 0;
      }
      if (this.ui.stanceHint) {
        if (units.length) this.ui.stanceHint.textContent = 'Shift queues. Alt + right click attack-moves. Ctrl + 1-4 groups.';
        else if (buildings.length) this.ui.stanceHint.textContent = 'Right click ground to set rally for selected buildings.';
        else this.ui.stanceHint.textContent = 'Select a unit to change stance.';
      }
    }

    setSelectionStance(stance) {
      const units = this.selected.filter(s => s.kind === 'unit' && s.team === 'player' && !s.dead);
      if (!units.length) {
        this.toast('Select player units first.');
        return;
      }
      if (!['aggressive', 'defensive', 'hold'].includes(stance)) return;
      for (const unit of units) unit.stance = stance;
      this.audio.play('select');
      this.toast(`${stance.charAt(0).toUpperCase()}${stance.slice(1)} stance set.`);
      this.syncStanceControls();
      this.updateUI(true);
    }
    updateObjectives() {
      const hasHouse = this.buildings.some(b => b.type === 'house' && b.team === 'player');
      const hasBarracks = this.buildings.some(b => b.type === 'barracks' && b.team === 'player');
      const hasTower = this.buildings.some(b => b.type === 'tower' && b.team === 'player');
      const army = this.units.filter(u => u.team === 'player' && u.type !== 'villager').length;
      this.objectives = [
        { text: 'Gather 500 total resources', done: this.resources.food + this.resources.wood + this.resources.gold >= 500 },
        { text: 'Build at least 1 House', done: hasHouse },
        { text: 'Build a Barracks', done: hasBarracks },
        { text: 'Train 4 military units', done: army >= 4 },
        { text: 'Build a Watch Tower', done: hasTower },
        { text: 'Advance to Feudal Age', done: this.currentAge >= 2 },
        { text: 'Survive 3 raid waves', done: this.wave >= 3 },
        { text: 'Reach Imperial Age and survive 10 waves', done: this.currentAge >= 4 && this.wave >= 10 },
      ];
    }

    updateUI(force = false) {
      this.lastUiUpdate = performance.now();
      this.updateObjectives();
      this.ui.kingdomName.textContent = this.kingdom.name;
      this.ui.ageName.textContent = this.getAge().name;
      this.ui.titleName.textContent = this.getTitle().name;
      this.ui.popText.textContent = `${this.getPopulation()}/${this.getPopCap()}`;
      this.ui.foodText.textContent = fmt(this.resources.food);
      this.ui.woodText.textContent = fmt(this.resources.wood);
      this.ui.goldText.textContent = fmt(this.resources.gold);
      this.ui.scoreText.textContent = fmt(this.score);
      this.ui.protectionText.textContent = this.protectionTimer > 0 ? formatTime(this.protectionTimer) : `Next ${formatTime(this.waveTimer)}`;
      this.ui.waveText.textContent = `${this.wave}/10`;
      const age = AGES.find(a => a.id === this.currentAge);
      this.ui.ageCostText.textContent = age?.cost ? costText(age.cost) : 'Max Age';
      this.ui.vassalCostText.textContent = `${costText({ gold: 120 + this.vassalsCalled * 40 })}`;
      this.ui.speedText.textContent = `${this.gameSpeed}x`;
      if (this.ui.selectedStatus) {
        const units = this.selected.filter(s => s.kind === 'unit' && s.team === 'player' && !s.dead);
        const buildings = this.selected.filter(s => s.kind === 'building' && s.team === 'player' && !s.dead);
        if (units.length === 0 && buildings.length === 0) {
          this.ui.selectedStatus.textContent = 'Select a unit or building to issue orders.';
        } else if (units.length === 1) {
          const unit = units[0];
          const state = unit.fsm?.currentName || 'idle';
          const stateLabel = {
            idle: 'Idle',
            moving: 'Moving',
            walkingToResource: 'Walking to resource',
            gathering: 'Gathering',
            returningToBase: 'Returning to base',
            depositing: 'Depositing',
            attacking: 'Attacking',
            fleeing: 'Fleeing',
          }[state] || state;
          const queueText = unit.commandQueue?.length ? `Queue: ${unit.commandQueue.length}` : 'Queue: 0';
          const stance = unit.stance ? unit.stance.charAt(0).toUpperCase() + unit.stance.slice(1) : 'Defensive';
          this.ui.selectedStatus.textContent = `${stateLabel} | ${queueText} | Stance: ${stance}`;
        } else if (buildings.length === 1 && units.length === 0) {
          const building = buildings[0];
          const queueText = building.trainingQueue?.length ? `Training: ${building.trainingQueue.length}` : 'Training: 0';
          const rallyText = `Rally: ${formatPoint(building.rallyPoint)}`;
          this.ui.selectedStatus.textContent = `${building.def.label} | ${queueText} | ${rallyText}`;
        } else {
          const totalQueue = units.reduce((sum, unit) => sum + (unit.commandQueue?.length || 0), 0);
          const stances = new Set(units.map(unit => unit.stance || 'defensive'));
          const totalTraining = buildings.reduce((sum, building) => sum + (building.trainingQueue?.length || 0), 0);
          const parts = [];
          if (units.length) parts.push(`${units.length} unit${units.length === 1 ? '' : 's'}`);
          if (buildings.length) parts.push(`${buildings.length} building${buildings.length === 1 ? '' : 's'}`);
          if (units.length) {
            const stanceText = stances.size === 1
              ? `Stance: ${[...stances][0].charAt(0).toUpperCase() + [...stances][0].slice(1)}`
              : 'Stance: Mixed';
            parts.push(`Queue: ${totalQueue}`);
            parts.push(stanceText);
          }
          if (buildings.length) parts.push(`Training: ${totalTraining}`);
          if (!parts.length) parts.push('Selection ready');
          this.ui.selectedStatus.textContent = parts.join(' | ');
        }
      }
      if (this.ui.commandHint) {
        const units = this.selected.filter(s => s.kind === 'unit' && s.team === 'player' && !s.dead);
        const buildings = this.selected.filter(s => s.kind === 'building' && s.team === 'player' && !s.dead);
        if (units.length) {
          this.ui.commandHint.textContent = 'Right click moves, Shift queues, Alt + right click attack-moves, Ctrl + 1-4 groups.';
        } else if (buildings.length) {
          this.ui.commandHint.textContent = 'Right click ground sets building rally points.';
        } else {
          this.ui.commandHint.textContent = 'Right click map/resource/enemy to command selected units.';
        }
      }
      if (this.selected.length === 0) this.ui.selectedText.textContent = 'None';
      else {
        const counts = new Map();
        for (const s of this.selected) {
          const name = s.kind === 'resource' ? `${s.resourceType} node` : s.def?.label || s.label || s.type;
          counts.set(name, (counts.get(name) || 0) + 1);
        }
        this.ui.selectedText.innerHTML = [...counts].map(([name, count]) => `<strong>${count}x</strong> ${name}`).join('<br>');
      }
      this.ui.objectiveList.innerHTML = this.objectives.map(o => `<div class="objective-item ${o.done ? 'done' : ''}"><span class="objective-dot">${o.done ? '[x]' : '[ ]'}</span><span>${o.text}</span></div>`).join('');
      this.ui.logList.innerHTML = this.logEntries.slice(0, 8).map(e => `<div class="logEntry"><strong>${e.title}</strong><br>${e.text}</div>`).join('');
      this.renderTechButtons();
    }

    addFloatingText(text, x, y, color = '#fff') { this.floatingTexts.push({ text, x, y, color, age: 0, life: 1.15 }); }
    addLog(title, text) { this.logEntries.unshift({ title, text, time: nowSeconds() }); if (this.logEntries.length > 24) this.logEntries.pop(); this.updateUI(true); }
    toast(text) {
      this.ui.toast.textContent = text;
      this.ui.toast.classList.add('show');
      clearTimeout(this.toastTimer);
      this.toastTimer = setTimeout(() => this.ui.toast.classList.remove('show'), 1900);
    }

    saveGame() {
      const data = this.serialize();
      localStorage.setItem(SAVE_KEY, JSON.stringify(data));
      this.toast('Game saved to browser.');
      this.addLog('Saved', 'Kingdom state stored in localStorage.');
    }
    loadGame(fromStart = false) {
      const raw = localStorage.getItem(SAVE_KEY);
      if (!raw) { this.toast('No saved kingdom found.'); return false; }
      try {
        const data = JSON.parse(raw);
        this.deserialize(data);
        this.running = true; this.paused = false;
        document.body.classList.add('running');
        this.audio.setScene('battle');
        this.hideAllMenus();
        this.toast('Save loaded.');
        this.addLog('Loaded', 'Saved kingdom restored.');
        this.updateUI(true);
        return true;
      } catch (err) {
        console.error(err);
        this.toast('Save file is invalid.');
        return false;
      }
    }
    exportSave() {
      const json = JSON.stringify(this.serialize(), null, 2);
      if (navigator.clipboard?.writeText) {
        navigator.clipboard.writeText(json).then(() => this.toast('Save JSON copied to clipboard.')).catch(() => window.prompt('Copy save JSON:', json));
      } else window.prompt('Copy save JSON:', json);
    }
    confirmReset() {
      if (confirm('Reset this kingdom and start over?')) {
        localStorage.removeItem(SAVE_KEY);
        this.showMainMenu(true);
      }
    }
    serialize() {
      return {
        version: 3,
        kingdomId: this.kingdom.id,
        difficultyKey: this.difficultyKey,
        resources: this.resources,
        currentAge: this.currentAge,
        score: this.score,
        techs: [...this.techs],
        vassalsCalled: this.vassalsCalled,
        kills: this.kills,
        wave: this.wave,
        waveTimer: this.waveTimer,
        protectionTimer: this.protectionTimer,
        map: this.map,
        units: this.units.map(u => u.serialize()),
        buildings: this.buildings.map(b => b.serialize()),
        resourceNodes: this.resourceNodes.map(r => r.serialize()),
      };
    }
    deserialize(data) {
      nextId = 1;
      this.kingdom = KINGDOMS.find(k => k.id === data.kingdomId) || KINGDOMS[0];
      this.difficultyKey = data.difficultyKey || 'standard';
      this.difficulty = DIFFICULTY[this.difficultyKey] || DIFFICULTY.standard;
      this.resources = Object.assign({ food: 0, wood: 0, gold: 0 }, data.resources || {});
      this.currentAge = data.currentAge || 1;
      this.score = data.score || 0;
      this.techs = new Set(data.techs || []);
      this.vassalsCalled = data.vassalsCalled || 0;
      this.kills = data.kills || 0;
      this.wave = data.wave || 0;
      this.waveTimer = data.waveTimer || 60;
      this.protectionTimer = data.protectionTimer || 0;
      this.map = data.map || [];
      this.units = []; this.buildings = []; this.resourceNodes = []; this.projectiles = []; this.floatingTexts = []; this.selected = [];
      this.controlGroups = [[], [], [], []];
      for (const b of data.buildings || []) {
        const nb = this.addBuilding(b.type, b.x, b.y, b.team);
        nb.hp = Math.min(b.hp ?? nb.maxHp, nb.maxHp);
        if (b.rallyPoint) nb.rallyPoint = { x: b.rallyPoint.x, y: b.rallyPoint.y };
        nb.trainingQueue = Array.isArray(b.trainingQueue)
          ? b.trainingQueue.map(job => ({ type: job.type, progress: job.progress || 0, duration: job.duration || (UNIT_DEFS[job.type]?.trainTime || 12) }))
          : [];
      }
      for (const u of data.units || []) { const nu = this.addUnit(u.type, u.x, u.y, u.team); nu.hp = Math.min(u.hp ?? nu.maxHp, nu.maxHp); nu.carry = u.carry || 0; nu.carryType = u.carryType || null; nu.stance = u.stance || (nu.team === 'player' ? 'defensive' : 'aggressive'); }
      for (const r of data.resourceNodes || []) { const nr = new ResourceNode(r.type, r.x, r.y, r.maxAmount || r.amount || 100); nr.amount = r.amount; this.resourceNodes.push(nr); }
      this.camera.x = cartToIso(12, 12).x;
      this.camera.y = cartToIso(12, 12).y - 150;
      this.pathVersion++;
      this.flow.clear();
      this.renderTechButtons();
    }

    gameOver(won) {
      this.paused = true;
      this.audio.stopMusic();
      this.audio.play(won ? 'success' : 'error', { startMusic: false });
      this.audio.speak(won ? 'success' : 'error', { cooldown: 1000, pitch: won ? 0.92 : 0.78, rate: 0.9 });
      this.addLog(won ? 'Victory' : 'Defeat', won ? 'Imperial kingdom survived the war.' : 'Your Keep has fallen.');
      this.toast(won ? 'Victory! You survived.' : 'Defeat. The Keep fell.');
    }
  }

  function drawDiamond(ctx, x, y, w, h, fill, stroke) {
    ctx.beginPath();
    ctx.moveTo(x, y - h / 2); ctx.lineTo(x + w / 2, y); ctx.lineTo(x, y + h / 2); ctx.lineTo(x - w / 2, y); ctx.closePath();
    ctx.fillStyle = fill; ctx.fill();
    if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = 1; ctx.stroke(); }
  }
  function drawBlock(ctx, x, y, w, h, color, topColor) {
    ctx.fillStyle = color; roundRect(ctx, x, y, w, h, 5); ctx.fill();
    ctx.fillStyle = topColor; ctx.beginPath(); ctx.ellipse(x + w / 2, y, w / 2, 9, 0, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = 'rgba(0,0,0,.24)'; ctx.strokeRect(x, y + 4, w, h - 4);
  }
  function roundRect(ctx, x, y, w, h, r) {
    const rr = Math.min(r, w / 2, h / 2);
    ctx.beginPath();
    ctx.moveTo(x + rr, y); ctx.arcTo(x + w, y, x + w, y + h, rr); ctx.arcTo(x + w, y + h, x, y + h, rr);
    ctx.arcTo(x, y + h, x, y, rr); ctx.arcTo(x, y, x + w, y, rr); ctx.closePath();
  }

  window.addEventListener('DOMContentLoaded', () => new Game());
})();
