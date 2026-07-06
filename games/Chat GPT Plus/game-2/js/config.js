// js/config.js

const TILE_W = 64; 
const TILE_H = 32; 
const GRID_SIZE = 50;

function cartToIso(cartX, cartY) { 
    return { x: (cartX - cartY) * (TILE_W / 2), y: (cartX + cartY) * (TILE_H / 2) }; 
}

function isoToCart(isoX, isoY) { 
    return { 
        x: Math.round((isoX / (TILE_W / 2) + isoY / (TILE_H / 2)) / 2), 
        y: Math.round((isoY / (TILE_H / 2) - isoX / (TILE_W / 2)) / 2) 
    }; 
}

function drawIsoDiamond(graphics, cartX, cartY, color, alpha) {
    const iso = cartToIso(cartX, cartY);
    graphics.fillStyle(color, alpha);
    graphics.fillTriangle(
        iso.x, iso.y, 
        iso.x + TILE_W / 2, iso.y + TILE_H / 2, 
        iso.x - TILE_W / 2, iso.y + TILE_H / 2
    );
    graphics.fillTriangle(
        iso.x, iso.y + TILE_H, 
        iso.x + TILE_W / 2, iso.y + TILE_H / 2, 
        iso.x - TILE_W / 2, iso.y + TILE_H / 2
    );
}

let mapRNG = Math.random;

function createSeededRNG(seed) {
    return function() {
        var t = seed += 0x6D2B79F5;
        t = Math.imul(t ^ t >>> 15, t | 1);
        t ^= t + Math.imul(t ^ t >>> 7, t | 61);
        return ((t ^ t >>> 14) >>> 0) / 4294967296;
    }
}

let globalEntityIdCounter = 1;

let Profile = { prestige: 0, campaignStars: 0, unlockedUpgrades: [], completedMissions: [] };

const PERSISTENT_UPGRADES = {
    'stronger_militia': { id: 'stronger_militia', name: 'Stronger Militia', desc: '+10% Militia HP', cost: 100 },
    'sharper_blades': { id: 'sharper_blades', name: 'Sharper Blades', desc: '+10% Militia Damage', cost: 150 },
    'faster_gathering': { id: 'faster_gathering', name: 'Faster Gathering', desc: '+10% Villager Gather Rate', cost: 200 },
    'reinforced_walls': { id: 'reinforced_walls', name: 'Reinforced Walls', desc: '+25% Wall HP', cost: 80 },
    'tower_watch': { id: 'tower_watch', name: 'Tower Watch', desc: '+1 Tower Range', cost: 250 }
};

const GAME_MODES = {
    'survival': { id: 'survival', name: 'Survival', desc: 'Survive 10 minutes of escalating bandit raids.', startRes: {wood: 300, food: 150, gold: 50} },
    'skirmish': { id: 'skirmish', name: 'Skirmish', desc: 'Destroy the Bandit Camp and defeat the Warlord.', startRes: {wood: 400, food: 200, gold: 100} },
    'sandbox': { id: 'sandbox', name: 'Sandbox', desc: 'Unlimited time. No random attacks. Build in peace.', startRes: {wood: 5000, food: 5000, gold: 5000} },
    'adventure': { id: 'adventure', name: 'Adventure', desc: 'Campaign missions and scripted challenges.', startRes: {wood: 200, food: 100, gold: 0} }
};

const ADVENTURE_MISSIONS = {
    'mission_1': { id: 'mission_1', name: '1: Defend the Duchy', desc: 'Build basic defenses and survive the first raid.', reqStart: null },
    'mission_2': { id: 'mission_2', name: '2: The Warlord Appears', desc: 'Train an army and slay the Bandit Warlord.', reqStart: 'mission_1' },
    'mission_3': { id: 'mission_3', name: '3: The Ruined Outpost', desc: 'Rebuild a lost Keep and clear out the enemy camps.', reqStart: 'mission_2' },
    'mission_4': { id: 'mission_4', name: '4: Siege of the Fortress', desc: 'Lay siege and destroy the final bandit keep.', reqStart: 'mission_3' }
};

const MAP_DEFINITIONS = {
    'green_valley': { id: 'green_valley', name: 'Green Valley', desc: 'Balanced starter map. Plenty of resources.', seed: 12345, trees: 0.05, berries: 0.06, gold: 0.02, dirtFreq: 0.2, difficulty: 'Normal' },
    'gold_ridge': { id: 'gold_ridge', name: 'Gold Ridge', desc: 'Abundant gold, scarce food. Hard defense.', seed: 54321, trees: 0.04, berries: 0.02, gold: 0.06, dirtFreq: 0.3, difficulty: 'Hard' },
    'black_forest': { id: 'black_forest', name: 'Black Forest', desc: 'Dense woods, narrow paths. Easy to wall.', seed: 99999, trees: 0.12, berries: 0.04, gold: 0.02, dirtFreq: 0.15, difficulty: 'Easy' }
};

const AGE_NAMES = { 1: 'Dark Age', 2: 'Feudal Age', 3: 'Castle Age' };

const GameState = {
    resources: { wood: 300, food: 150, gold: 50, pop: 0, maxPop: 0, popReserved: 0 },
    selectedEntities: [],
    gridMap: [], 
    fogGrid: [],
    entities: [],
    gameOver: false,
    isPaused: false,
    isMenu: true,
    buildingMode: null,
    commandMode: null, 
    currentMode: GAME_MODES['survival'],
    currentMap: MAP_DEFINITIONS['green_valley'],
    currentMission: null, 
    currentAge: 1,
    completedResearch: [],
    timeElapsed: 0,
    dayNightCycle: 'day', 
    dayNightTime: 0, 
    objectiveState: { wavesSpawned: [], missionStep: 1, campSpawns: 0, bossTriggered: false, enemyBase: [] },
    matchUpgrades: { weapon: false, armor: false, tower: false }
};

const BUILD_COSTS = { 
    house: {wood: 50}, 
    barracks: {wood: 100}, 
    farm: {wood: 60}, 
    tower: {wood: 120, gold: 40}, 
    wall: {wood: 10}, 
    blacksmith: {wood: 150, gold: 100}, 
    keep: {wood: 500, gold: 200}, 
    lumber_camp: {wood: 80}, 
    mill: {wood: 80}, 
    mining_camp: {wood: 80}, 
    storehouse: {wood: 120} 
};

const TRAIN_COSTS = { 
    villager: {food: 50}, 
    militia: {food: 50, gold: 20}, 
    archer: {food: 40, gold: 30},
    hero: {food: 200, gold: 100}
};

const RESEARCH_COSTS = { 
    forged_blades: {food: 100, gold: 50}, 
    padded_armor: {food: 100, gold: 50}, 
    bodkin_arrows: {wood: 150, gold: 100} 
};

const AGE_COSTS = { 
    2: {food: 300, wood: 200}, 
    3: {food: 500, gold: 300} 
};

const SAVE_SLOTS = [1, 2, 3];
let currentSlotsMode = 'load';
let menuContextWasMain = true; 
let pendingModeSelection = null; 

let confirmActionCallback = null;
let inputActionCallback = null;

const SoundSynth = {
    ctx: null,
    init() {
        if (this.ctx) return;
        this.ctx = new (window.AudioContext || window.webkitAudioContext)();
    },
    playHit() {
        this.init();
        if (!this.ctx) return;
        let now = this.ctx.currentTime;
        let osc = this.ctx.createOscillator();
        let gain = this.ctx.createGain();
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(200 + Math.random() * 100, now);
        osc.frequency.exponentialRampToValueAtTime(40, now + 0.15);
        gain.gain.setValueAtTime(0.08, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.15);
        osc.connect(gain);
        gain.connect(this.ctx.destination);
        osc.start(now);
        osc.stop(now + 0.16);
    },
    playShoot() {
        this.init();
        if (!this.ctx) return;
        let now = this.ctx.currentTime;
        let osc = this.ctx.createOscillator();
        let gain = this.ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(500, now);
        osc.frequency.exponentialRampToValueAtTime(100, now + 0.18);
        gain.gain.setValueAtTime(0.06, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.18);
        osc.connect(gain);
        gain.connect(this.ctx.destination);
        osc.start(now);
        osc.stop(now + 0.19);
    },
    playSpell() {
        this.init();
        if (!this.ctx) return;
        let now = this.ctx.currentTime;
        let osc = this.ctx.createOscillator();
        let gain = this.ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(150, now);
        osc.frequency.exponentialRampToValueAtTime(900, now + 0.35);
        gain.gain.setValueAtTime(0.12, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.35);
        osc.connect(gain);
        gain.connect(this.ctx.destination);
        osc.start(now);
        osc.stop(now + 0.36);
    },
    playCoins() {
        this.init();
        if (!this.ctx) return;
        let now = this.ctx.currentTime;
        [0, 0.07].forEach(delay => {
            let osc = this.ctx.createOscillator();
            let gain = this.ctx.createGain();
            osc.type = 'sine';
            osc.frequency.setValueAtTime(880 + Math.random() * 200, now + delay);
            gain.gain.setValueAtTime(0.04, now + delay);
            gain.gain.exponentialRampToValueAtTime(0.001, now + delay + 0.08);
            osc.connect(gain);
            gain.connect(this.ctx.destination);
            osc.start(now + delay);
            osc.stop(now + delay + 0.09);
        });
    },
    playBuild() {
        this.init();
        if (!this.ctx) return;
        let now = this.ctx.currentTime;
        let osc = this.ctx.createOscillator();
        let gain = this.ctx.createGain();
        osc.type = 'square';
        osc.frequency.setValueAtTime(150, now);
        gain.gain.setValueAtTime(0.05, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.08);
        osc.connect(gain);
        gain.connect(this.ctx.destination);
        osc.start(now);
        osc.stop(now + 0.09);
    },
    playClick() {
        this.init();
        if (!this.ctx) return;
        let now = this.ctx.currentTime;
        let osc = this.ctx.createOscillator();
        let gain = this.ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(600, now);
        osc.frequency.exponentialRampToValueAtTime(800, now + 0.05);
        gain.gain.setValueAtTime(0.05, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.05);
        osc.connect(gain);
        gain.connect(this.ctx.destination);
        osc.start(now);
        osc.stop(now + 0.06);
    },
    playChop() {
        this.init();
        if (!this.ctx) return;
        let now = this.ctx.currentTime;
        let osc = this.ctx.createOscillator();
        let gain = this.ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(250, now);
        osc.frequency.exponentialRampToValueAtTime(80, now + 0.08);
        gain.gain.setValueAtTime(0.08, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.08);
        osc.connect(gain);
        gain.connect(this.ctx.destination);
        osc.start(now);
        osc.stop(now + 0.09);
    },
    playMine() {
        this.init();
        if (!this.ctx) return;
        let now = this.ctx.currentTime;
        let osc = this.ctx.createOscillator();
        let gain = this.ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(950, now);
        osc.frequency.exponentialRampToValueAtTime(450, now + 0.08);
        gain.gain.setValueAtTime(0.06, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.08);
        osc.connect(gain);
        gain.connect(this.ctx.destination);
        osc.start(now);
        osc.stop(now + 0.09);
    },
    playWin() {
        this.init();
        if (!this.ctx) return;
        let now = this.ctx.currentTime;
        let freqs = [261.63, 329.63, 392.00, 523.25, 659.25];
        freqs.forEach((f, idx) => {
            let t = now + idx * 0.12;
            let osc = this.ctx.createOscillator();
            let gain = this.ctx.createGain();
            osc.type = 'triangle';
            osc.frequency.setValueAtTime(f, t);
            gain.gain.setValueAtTime(0.07, t);
            gain.gain.exponentialRampToValueAtTime(0.001, t + 0.3);
            osc.connect(gain);
            gain.connect(this.ctx.destination);
            osc.start(t);
            osc.stop(t + 0.32);
        });
    },
    playLose() {
        this.init();
        if (!this.ctx) return;
        let now = this.ctx.currentTime;
        let freqs = [392.00, 311.13, 261.63, 196.00];
        freqs.forEach((f, idx) => {
            let t = now + idx * 0.18;
            let osc = this.ctx.createOscillator();
            let gain = this.ctx.createGain();
            osc.type = 'sawtooth';
            osc.frequency.setValueAtTime(f, t);
            gain.gain.setValueAtTime(0.08, t);
            gain.gain.exponentialRampToValueAtTime(0.001, t + 0.4);
            osc.connect(gain);
            gain.connect(this.ctx.destination);
            osc.start(t);
            osc.stop(t + 0.42);
        });
    }
};

const VoiceManager = {
    enabled: true,
    speak(text) {
        if (!this.enabled || !window.speechSynthesis) return;
        try {
            window.speechSynthesis.cancel();
            let utterance = new SpeechSynthesisUtterance(text);
            utterance.rate = 1.05;
            utterance.pitch = 0.9; 
            window.speechSynthesis.speak(utterance);
        } catch (e) {
            console.warn("SpeechSynthesis error:", e);
        }
    }
};
