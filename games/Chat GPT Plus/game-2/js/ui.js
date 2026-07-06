// js/ui.js

function showSysToast(msg) {
    let toast = document.getElementById('sys-toast');
    if (toast) {
        toast.innerText = msg;
        toast.style.display = 'block';
        setTimeout(() => { toast.style.display = 'none'; }, 2500);
    }
}

function showConfirm(title, desc, onConfirm) {
    const modalTitle = document.getElementById('confirm-title');
    const modalDesc = document.getElementById('confirm-desc');
    const modal = document.getElementById('confirm-modal');
    if (modalTitle && modalDesc && modal) {
        modalTitle.innerText = title;
        modalDesc.innerText = desc;
        confirmActionCallback = onConfirm;
        modal.style.display = 'flex';
    }
}

function closeConfirm() {
    const modal = document.getElementById('confirm-modal');
    if (modal) {
        modal.style.display = 'none';
        confirmActionCallback = null;
    }
}

function executeConfirm() {
    if (confirmActionCallback) confirmActionCallback();
    closeConfirm();
}

function showInputModal(title, defaultText, onConfirm) {
    const modalTitle = document.getElementById('input-title');
    const modalField = document.getElementById('input-field');
    const modal = document.getElementById('input-modal');
    if (modalTitle && modalField && modal) {
        modalTitle.innerText = title;
        modalField.value = defaultText;
        inputActionCallback = onConfirm;
        modal.style.display = 'flex';
        modalField.focus();
    }
}

function closeInputModal() {
    const modal = document.getElementById('input-modal');
    if (modal) {
        modal.style.display = 'none';
        inputActionCallback = null;
    }
}

function executeInput() {
    const modalField = document.getElementById('input-field');
    if (inputActionCallback && modalField) {
        inputActionCallback(modalField.value.trim());
    }
    closeInputModal();
}

function showMainMenu() {
    GameState.isMenu = true; 
    GameState.isPaused = false; 
    GameState.gameOver = false;
    document.querySelectorAll('.full-overlay').forEach(el => el.style.display = 'none');
    
    const mainMenu = document.getElementById('main-menu');
    const uiLayer = document.getElementById('ui-layer');
    const bossUi = document.getElementById('boss-ui');
    
    if (mainMenu) mainMenu.style.display = 'flex';
    if (uiLayer) uiLayer.style.display = 'none';
    if (bossUi) bossUi.style.display = 'none';
    
    loadProfile(); 
}

function showPauseMenu() {
    if (GameState.isMenu || GameState.gameOver) return;
    GameState.isPaused = true;
    document.querySelectorAll('.full-overlay').forEach(el => el.style.display = 'none');
    
    let sandboxTools = document.getElementById('sandbox-tools');
    if (sandboxTools) {
        if (GameState.currentMode.id === 'sandbox') sandboxTools.style.display = 'flex';
        else sandboxTools.style.display = 'none';
    }

    const pauseMenu = document.getElementById('pause-menu');
    if (pauseMenu) pauseMenu.style.display = 'flex';
}

function resumeGame() {
    GameState.isPaused = false;
    const pauseMenu = document.getElementById('pause-menu');
    if (pauseMenu) pauseMenu.style.display = 'none';
}

function leaveMatch() {
    clearCurrentGame();
    showMainMenu();
}

function confirmLeaveMatch() {
    showConfirm("Leave Match", "Leave current match? Unsaved progress will be lost.", () => { leaveMatch(); });
}

function confirmRestartMatch() {
    showConfirm("Restart Match", "Restart the current match? Unsaved progress will be lost.", () => { 
        startNewGameWithMapAndMode(GameState.currentMode.id, GameState.currentMap.id, GameState.currentMission); 
    });
}

function showHowToPlay() { 
    const modal = document.getElementById('how-to-play');
    if (modal) modal.style.display = 'flex'; 
}

function closeHowToPlay() { 
    const modal = document.getElementById('how-to-play');
    if (modal) modal.style.display = 'none'; 
}

function showModeSelectMenu() {
    const mainMenu = document.getElementById('main-menu');
    const mapSelectMenu = document.getElementById('map-select-menu');
    const missionSelectMenu = document.getElementById('mission-select-menu');
    const modeSelectMenu = document.getElementById('mode-select-menu');
    const container = document.getElementById('mode-cards-container');
    
    if (mainMenu) mainMenu.style.display = 'none';
    if (mapSelectMenu) mapSelectMenu.style.display = 'none';
    if (missionSelectMenu) missionSelectMenu.style.display = 'none';
    
    if (container) {
        container.innerHTML = '';
        Object.values(GAME_MODES).forEach(mode => {
            container.innerHTML += `
                <div class="map-card cursor-pointer" onclick="selectMode('${mode.id}')">
                    <h2 class="text-2xl text-yellow-500 font-bold mb-2">${mode.name}</h2>
                    <p class="text-sm text-gray-300 font-sans mb-4 flex-grow">${mode.desc}</p>
                </div>
            `;
        });
    }
    if (modeSelectMenu) modeSelectMenu.style.display = 'flex';
}

function selectMode(modeId) {
    pendingModeSelection = modeId;
    const modeSelectMenu = document.getElementById('mode-select-menu');
    if (modeSelectMenu) modeSelectMenu.style.display = 'none';
    
    if (modeId === 'adventure') showMissionSelectMenu();
    else showMapSelectMenu();
}

function showMissionSelectMenu() {
    const container = document.getElementById('mission-cards-container');
    const missionSelectMenu = document.getElementById('mission-select-menu');
    if (container) {
        container.innerHTML = '';
        Object.values(ADVENTURE_MISSIONS).forEach(mission => {
            let isLocked = mission.reqStart && !Profile.completedMissions.includes(mission.reqStart);
            let lockStyle = isLocked ? "opacity-50 cursor-not-allowed" : "cursor-pointer";
            let lockText = isLocked ? `<div class="text-xs font-bold text-red-500 mt-2">Locked (Complete ${ADVENTURE_MISSIONS[mission.reqStart].name})</div>` : "";
            container.innerHTML += `
                <div class="map-card ${lockStyle}" onclick="${isLocked ? '' : `startNewGameWithMapAndMode('adventure', 'green_valley', '${mission.id}')`}">
                    <h2 class="text-2xl text-yellow-500 font-bold mb-2">${mission.name}</h2>
                    <p class="text-sm text-gray-300 font-sans flex-grow">${mission.desc}</p>
                    ${lockText}
                </div>
            `;
        });
    }
    if (missionSelectMenu) missionSelectMenu.style.display = 'flex';
}

function showMapSelectMenu() {
    const container = document.getElementById('map-cards-container');
    const mapSelectMenu = document.getElementById('map-select-menu');
    if (container) {
        container.innerHTML = '';
        Object.values(MAP_DEFINITIONS).forEach(map => {
            const diffColor = map.difficulty === 'Easy' ? 'text-green-400' : (map.difficulty === 'Hard' ? 'text-red-400' : 'text-yellow-400');
            container.innerHTML += `
                <div class="map-card cursor-pointer" onclick="startNewGameWithMapAndMode(pendingModeSelection, '${map.id}', null)">
                    <h2 class="text-2xl text-yellow-500 font-bold mb-2">${map.name}</h2>
                    <p class="text-sm text-gray-300 font-sans mb-4 flex-grow">${map.desc}</p>
                    <div class="text-xs font-bold bg-black bg-opacity-50 p-2 rounded ${diffColor}">Difficulty: ${map.difficulty}</div>
                </div>
            `;
        });
    }
    if (mapSelectMenu) mapSelectMenu.style.display = 'flex';
}

function startNewGameWithMapAndMode(modeId, mapId, missionId) {
    GameState.currentMode = GAME_MODES[modeId] || GAME_MODES['survival'];
    GameState.currentMap = MAP_DEFINITIONS[mapId] || MAP_DEFINITIONS['green_valley'];
    GameState.currentMission = missionId;
    GameState.isMenu = false; 
    GameState.isPaused = false; 
    GameState.gameOver = false;
    
    document.querySelectorAll('.full-overlay').forEach(el => el.style.display = 'none');
    
    const uiLayer = document.getElementById('ui-layer');
    const bossUi = document.getElementById('boss-ui');
    if (uiLayer) uiLayer.style.display = 'flex';
    if (bossUi) bossUi.style.display = 'none';

    clearCurrentGame();
    
    let sRes = GameState.currentMode.startRes;
    GameState.resources = { wood: sRes.wood, food: sRes.food, gold: sRes.gold, pop: 0, maxPop: 0, popReserved: 0 };
    GameState.timeElapsed = 0;
    GameState.currentAge = 1;
    GameState.completedResearch = [];
    GameState.objectiveState = { wavesSpawned: [], missionStep: 1, campSpawns: 0, bossTriggered: false, enemyBase: [] };
    GameState.matchUpgrades = { weapon: false, armor: false, tower: false };

    if (window.gameInstance) {
        mapRNG = createSeededRNG(GameState.currentMap.seed);
        window.gameInstance.generateTerrain();
        window.gameInstance.spawnInitialResources();
        window.gameInstance.buildSettlement();
        window.gameInstance.initObjectives();
    }
}

function clearCurrentGame() {
    if (!window.gameInstance) return;
    GameState.selectedEntities = [];
    
    [...GameState.entities].forEach(e => {
        if (e.selectionRing) e.selectionRing.destroy();
        if (e.hpBar) e.hpBar.destroy();
        if (e.hpBarBg) e.hpBarBg.destroy();
        if (e.rallyMarker) e.rallyMarker.destroy();
        e.destroy();
    });
    GameState.entities = [];
    GameState.gridMap = [];

    if (window.gameInstance.terrainSprites) {
        window.gameInstance.terrainSprites.forEach(s => s.destroy());
    }
    window.gameInstance.terrainSprites = [];
    
    if (window.gameInstance.tweens) window.gameInstance.tweens.killAll();
}

function getSaveSlotInfo(slotId) {
    let data = localStorage.getItem('feudalSave_slot' + slotId);
    if (!data) return null;
    try { return JSON.parse(data); } catch(e) { return null; }
}

function getLastUsedSaveSlot() { return localStorage.getItem('feudalLastSlot'); }
function setLastUsedSaveSlot(slotId) { localStorage.setItem('feudalLastSlot', slotId); }

function getDefaultSaveName() {
    let mapName = GameState.currentMap ? GameState.currentMap.name : "Unknown Map";
    let modeName = GameState.currentMode ? GameState.currentMode.name : "Survival";
    if (GameState.currentMission) modeName = ADVENTURE_MISSIONS[GameState.currentMission].name;
    let timeStr = formatTime(GameState.timeElapsed || 0);
    return `${mapName} ${modeName} - ${timeStr}`;
}

function showSlotsMenu(mode, fromMain) {
    currentSlotsMode = mode;
    menuContextWasMain = fromMain;
    document.querySelectorAll('.full-overlay').forEach(el => el.style.display = 'none');
    
    const slotsMenuTitle = document.getElementById('slots-menu-title');
    const slotsMenu = document.getElementById('slots-menu');
    if (slotsMenuTitle) slotsMenuTitle.innerText = mode === 'save' ? "Save Game" : "Load Game";
    
    refreshSlotsUI();
    if (slotsMenu) slotsMenu.style.display = 'flex';
}

function closeSlotsMenu() {
    const slotsMenu = document.getElementById('slots-menu');
    if (slotsMenu) slotsMenu.style.display = 'none';
    if (menuContextWasMain) showMainMenu();
    else showPauseMenu();
}

function refreshSlotsUI() {
    const container = document.getElementById('slots-container');
    if (!container) return;
    container.innerHTML = '';
    
    SAVE_SLOTS.forEach(slot => {
        let info = getSaveSlotInfo(slot);
        let html = `<div class="slot-card">`;
        
        if (info) {
            let mapName = info.mapName || "Unknown Map";
            let modeName = info.modeId ? (GAME_MODES[info.modeId] ? GAME_MODES[info.modeId].name : 'Survival') : 'Survival';
            let saveName = info.saveName || `${mapName} Auto`;
            
            let displayTime = info.timeElapsed || (180 - (info.timeRemaining || 180));
            let timeFmt = formatTime(Math.max(0, displayTime));
            let dateStr = new Date(info.timestamp).toLocaleString();
            
            let popCount = info.resources ? info.resources.pop : 0;
            let wood = info.resources ? info.resources.wood : 0;
            let food = info.resources ? info.resources.food : 0;
            let gold = info.resources ? info.resources.gold : 0;
            
            html += `
                <div class="slot-info font-sans">
                    <h3 class="text-xl text-yellow-500 font-bold mb-1 font-serif">Slot ${slot}: ${saveName}</h3>
                    <p class="text-sm text-gray-300 mb-1">Mode: ${modeName} | Map: ${mapName} | Elapsed: ${timeFmt}</p>
                    <p class="text-xs text-yellow-600 mb-2">🪵 ${wood} | 🌾 ${food} | 🪙 ${gold} | 👥 ${popCount}</p>
                    <p class="text-xs text-gray-500">Saved: ${dateStr}</p>
                </div>
                <div class="slot-actions">
                    <button class="action-btn slot-btn flex-1" onclick="handleSlotAction(${slot})">${currentSlotsMode === 'save' ? 'Overwrite' : 'Load'}</button>
                    <div class="flex gap-2">
                        <button class="action-btn slot-btn flex-1 text-sm p-1 text-blue-300" onclick="renameSaveSlot(${slot})">Rename</button>
                        <button class="action-btn slot-btn flex-1 text-sm p-1 text-red-400" onclick="deleteSaveSlot(${slot})">Delete</button>
                    </div>
                </div>
            `;
        } else {
            html += `
                <div class="slot-info font-sans">
                    <h3 class="text-xl text-gray-500 font-bold mb-1 font-serif">Slot ${slot}</h3>
                    <p class="text-sm text-gray-600">Empty Slot</p>
                </div>
                <div class="slot-actions">
                    ${currentSlotsMode === 'save' ? `<button class="action-btn slot-btn text-green-400 h-full" onclick="handleSlotAction(${slot})">Save Here</button>` : `<button class="action-btn slot-btn h-full disabled opacity-50 cursor-not-allowed">Load</button>`}
                </div>
            `;
        }
        html += `</div>`;
        container.innerHTML += html;
    });
}

function handleSlotAction(slot) {
    if (currentSlotsMode === 'save') {
        let existing = getSaveSlotInfo(slot);
        if (existing) {
            showConfirm("Overwrite Slot " + slot, "Are you sure you want to overwrite this save game?", () => { 
                promptSaveNameAndSave(slot, existing.saveName || getDefaultSaveName());
            });
        } else {
            promptSaveNameAndSave(slot, getDefaultSaveName());
        }
    } else {
        loadGameFromSlot(slot);
    }
}

function promptSaveNameAndSave(slotId, defaultName) {
    showInputModal("Enter Save Name", defaultName, (name) => {
        saveGameToSlot(slotId, name || defaultName);
    });
}

function renameSaveSlot(slotId) {
    let info = getSaveSlotInfo(slotId);
    if (!info) return;
    showInputModal("Rename Save", info.saveName || getDefaultSaveName(), (newName) => {
        info.saveName = newName || getDefaultSaveName();
        localStorage.setItem('feudalSave_slot' + slotId, JSON.stringify(info));
        refreshSlotsUI();
        showSysToast("Save renamed successfully.");
    });
}

function deleteSaveSlot(slot) {
    showConfirm("Delete Save", "Permanently delete Slot " + slot + "?", () => {
        localStorage.removeItem('feudalSave_slot' + slot);
        refreshSlotsUI();
        showSysToast("Slot " + slot + " deleted.");
    });
}

function quickSave() {
    let lastSlot = getLastUsedSaveSlot();
    if (lastSlot && getSaveSlotInfo(lastSlot)) {
        let info = getSaveSlotInfo(lastSlot);
        let saveData = serializeGame(info.saveName || getDefaultSaveName());
        localStorage.setItem('feudalSave_slot' + lastSlot, saveData);
        showSysToast("Quick saved to Slot " + lastSlot);
        resumeGame();
    } else {
        showSysToast("Choose a slot first.");
        showSlotsMenu('save', false);
    }
}

function formatTime(seconds) {
    let mins = Math.floor(seconds / 60);
    let secs = Math.floor(seconds % 60);
    return `${mins < 10 ? '0' : ''}${mins}:${secs < 10 ? '0' : ''}${secs}`;
}

function serializeGame(customSaveName) {
    let data = {
        saveVersion: 8,
        saveName: customSaveName || getDefaultSaveName(),
        timestamp: Date.now(),
        modeId: GameState.currentMode.id,
        mapId: GameState.currentMap.id,
        mapName: GameState.currentMap.name,
        missionId: GameState.currentMission,
        resources: GameState.resources,
        timeElapsed: GameState.timeElapsed,
        currentAge: GameState.currentAge,
        completedResearch: GameState.completedResearch,
        objectiveState: GameState.objectiveState,
        matchUpgrades: GameState.matchUpgrades,
        fogGrid: GameState.fogGrid,
        entities: GameState.entities.map(e => ({
            id: e.id,
            type: e.type, faction: e.faction, cartX: e.cartX, cartY: e.cartY,
            hp: e.hp, maxHp: e.maxHp, gridWidth: e.gridWidth, gridHeight: e.gridHeight,
            state: e.state || 'IDLE', 
            inventory: e.inventory ? { amount: e.inventory.amount, max: e.inventory.max, type: e.inventory.type } : null,
            currentJob: e.currentJob,
            lastSpecialTime: e.lastSpecialTime || 0,
            isFoundation: e.isFoundation,
            buildProgress: e.buildProgress,
            buildMax: e.buildMax,
            trainingQueue: e.trainingQueue,
            rallyX: e.rallyX,
            rallyY: e.rallyY,
            attackMoveDest: e.attackMoveDest,
            level: e.level,
            xp: e.xp,
            mana: e.mana,
            maxMana: e.maxMana,
            skills: e.skills,
            skillPoints: e.skillPoints
        }))
    };
    return JSON.stringify(data);
}

function saveGameToSlot(slotId, saveName) {
    let saveData = serializeGame(saveName);
    localStorage.setItem('feudalSave_slot' + slotId, saveData);
    setLastUsedSaveSlot(slotId);
    showSysToast("Game Saved to Slot " + slotId + "!");
    refreshSlotsUI();
    closeSlotsMenu();
    if (!GameState.isMenu) showPauseMenu();
}

function deserializeGame(jsonString) {
    let data = JSON.parse(jsonString);
    
    GameState.currentMap = MAP_DEFINITIONS[data.mapId] || MAP_DEFINITIONS['green_valley'];
    mapRNG = createSeededRNG(GameState.currentMap.seed);

    clearCurrentGame();

    GameState.resources = data.resources;
    if (GameState.resources.popReserved === undefined) GameState.resources.popReserved = 0;
    
    if (data.saveVersion >= 3) {
        GameState.currentMode = GAME_MODES[data.modeId] || GAME_MODES['survival'];
        GameState.currentMission = data.missionId || null;
        GameState.timeElapsed = data.timeElapsed || 0;
        GameState.objectiveState = data.objectiveState || { wavesSpawned: [], missionStep: 1, campSpawns: 0, bossTriggered: false, enemyBase: [] };
        GameState.matchUpgrades = data.matchUpgrades || { weapon: false, armor: false, tower: false };
        GameState.currentAge = data.currentAge || 1;
        GameState.completedResearch = data.completedResearch || [];
        GameState.fogGrid = data.fogGrid || [];
    } else {
        GameState.currentMode = GAME_MODES['survival'];
        GameState.timeElapsed = 180 - (data.timeRemaining || 180);
        GameState.objectiveState = { wavesSpawned: [], missionStep: 1, campSpawns: 0, bossTriggered: false, enemyBase: [] };
        GameState.matchUpgrades = { weapon: false, armor: false, tower: false };
        GameState.currentAge = 1;
        GameState.completedResearch = [];
    }

    window.gameInstance.generateTerrain();

    let maxId = 0;
    data.entities.forEach(ed => {
        let entObj;
        if (['tree', 'berry', 'gold'].includes(ed.type)) {
            entObj = new ResourceNode(window.gameInstance, ed.cartX, ed.cartY, ed.type);
        } else if (['keep', 'house', 'barracks', 'farm', 'tower', 'wall', 'bandit_camp', 'blacksmith', 'lumber_camp', 'mining_camp', 'mill', 'storehouse', 'enemy_tower', 'enemy_hut'].includes(ed.type)) {
            entObj = new RTSBuilding(window.gameInstance, ed.cartX, ed.cartY, ed.type, ed.faction, ed.gridWidth, ed.gridHeight, ed.maxHp);
            if (ed.isFoundation) {
                entObj.isFoundation = true;
                entObj.buildProgress = ed.buildProgress;
                entObj.buildMax = ed.buildMax;
                entObj.updateFoundationOpacity();
            } else {
                entObj.isFoundation = false;
                entObj.setAlpha(1.0);
            }
            entObj.trainingQueue = ed.trainingQueue || [];
            entObj.rallyX = ed.rallyX;
            entObj.rallyY = ed.rallyY;
        } else if (ed.type === 'hero') {
            entObj = new HeroUnit(window.gameInstance, ed.cartX, ed.cartY, ed.type, ed.faction);
            entObj.level = ed.level || 1;
            entObj.xp = ed.xp || 0;
            entObj.maxXp = entObj.level * 100;
            entObj.mana = ed.mana !== undefined ? ed.mana : 100;
            entObj.maxMana = ed.maxMana !== undefined ? ed.maxMana : 100;
            entObj.skillPoints = ed.skillPoints || 0;
            if (ed.skills) entObj.skills = ed.skills;
        } else {
            entObj = new RTSUnit(window.gameInstance, ed.cartX, ed.cartY, ed.type, ed.faction);
            if (ed.inventory) entObj.inventory = ed.inventory;
            if (ed.lastSpecialTime) entObj.lastSpecialTime = ed.lastSpecialTime;
            entObj.attackMoveDest = ed.attackMoveDest;
        }
        entObj.hp = ed.hp;
        
        if (ed.id) {
            entObj.id = ed.id;
            maxId = Math.max(maxId, ed.id);
        }
        
        if (entObj instanceof RTSUnit) {
            if (ed.currentJob && ed.currentJob.targetId) {
                entObj.currentJob = ed.currentJob;
                entObj.state = ed.state; 
            } else {
                entObj.currentJob = null;
                entObj.state = 'IDLE';
            }
        }
    });
    globalEntityIdCounter = maxId + 1;

    GameState.entities.forEach(e => {
        if (e.currentJob) {
            let target = window.gameInstance.getEntityById(e.currentJob.targetId);
            if (!target || target.isDead) {
                 e.currentJob = null;
                 e.state = 'IDLE';
                 e.path = [];
            }
        }
        if (e.rallyX !== undefined && e.rallyX !== null && window.gameInstance) {
            window.gameInstance.createRallyMarker(e, e.rallyX, e.rallyY);
        }
    });

    recalculatePopulation();
    updateUIGlobals();
    window.gameInstance.updateObjectiveUI();
    
    let boss = GameState.entities.find(e => e.type === 'boss' && !e.isDead);
    if (boss) window.gameInstance.updateBossUI(boss);
    else {
        const bossUi = document.getElementById('boss-ui');
        if (bossUi) bossUi.style.display = 'none';
    }
}

function loadGameFromSlot(slotId) {
    let data = localStorage.getItem('feudalSave_slot' + slotId);
    if (!data) return;
    deserializeGame(data);
    setLastUsedSaveSlot(slotId);
    GameState.isMenu = false;
    GameState.isPaused = false;
    document.querySelectorAll('.full-overlay').forEach(el => el.style.display = 'none');
    
    const uiLayer = document.getElementById('ui-layer');
    if (uiLayer) uiLayer.style.display = 'flex';
    closeSlotsMenu();
    showSysToast("Game Loaded!");
}

function loadProfile() {
    let data = localStorage.getItem('feudalProfile');
    if (data) {
        try { Profile = Object.assign(Profile, JSON.parse(data)); } catch(e) {}
    }
    updateProfileUI();
}

function saveProfile() {
    localStorage.setItem('feudalProfile', JSON.stringify(Profile));
    updateProfileUI();
}

function updateProfileUI() {
    let p = document.getElementById('profile-prestige');
    let s = document.getElementById('profile-stars');
    if (p) p.innerText = Profile.prestige;
    if (s) s.innerText = Profile.campaignStars;
    let ud = document.getElementById('upgrade-prestige-display');
    if (ud) ud.innerText = Profile.prestige;
}

function sandboxSpawnEnemy(type) {
    if (window.gameInstance && !GameState.isMenu) {
        let tile = window.gameInstance.getValidEdgeTile();
        let u = new RTSUnit(window.gameInstance, tile.x, tile.y, type, 'enemy');
        window.gameInstance.commandEnemyAssault(u);
        showSysToast(type.toUpperCase() + " Spawned!");
        resumeGame();
    }
}

function sandboxAddResources() {
    GameState.resources.wood += 1000;
    GameState.resources.food += 1000;
    GameState.resources.gold += 1000;
    updateUIGlobals();
    showSysToast("Added 1000 Resources.");
    resumeGame();
}

function sandboxClearEnemies() {
    let cleared = 0;
    GameState.entities.forEach(e => {
        if (e.faction === 'enemy' && !e.isDead) { e.takeDamage(9999); cleared++; }
    });
    showSysToast("Cleared " + cleared + " enemies.");
    resumeGame();
    const bossUi = document.getElementById('boss-ui');
    if (bossUi) bossUi.style.display = 'none';
}

function showResourceWarning() {
    let warn = document.getElementById('res-warning');
    if (warn) {
        warn.style.display = 'block'; 
        warn.style.opacity = '1';
        setTimeout(() => { 
            warn.style.opacity = '0'; 
            setTimeout(() => warn.style.display = 'none', 300); 
        }, 1500);
    }
}

function recalculatePopulation() {
    let currentPop = GameState.resources.popReserved || 0; 
    let maxPop = 0;
    GameState.entities.forEach(e => {
        if (e.faction === 'player' && !e.isDead) {
            if (e instanceof RTSUnit) currentPop++;
            if (e.type === 'keep' && !e.isFoundation) maxPop += 10;
            if (e.type === 'house' && !e.isFoundation) maxPop += 5;
        }
    });
    GameState.resources.pop = currentPop;
    GameState.resources.maxPop = maxPop > 0 ? maxPop : 10;
    updateUIGlobals();
}

function updateUIGlobals() {
    const resWood = document.getElementById('res-wood');
    const resFood = document.getElementById('res-food');
    const resGold = document.getElementById('res-gold');
    const resPop = document.getElementById('res-pop');
    const resAge = document.getElementById('res-age');
    
    if (resWood) resWood.innerText = GameState.resources.wood;
    if (resFood) resFood.innerText = GameState.resources.food;
    if (resGold) resGold.innerText = GameState.resources.gold;
    if (resPop) resPop.innerText = GameState.resources.pop + ' / ' + GameState.resources.maxPop;
    if (resAge) resAge.innerText = AGE_NAMES[GameState.currentAge] || 'Dark Age';
    
    if (window.gameInstance) window.gameInstance.updateUIContext();
}

function grantReward(status, desc, prestige, stars) {
    const popup = document.getElementById('reward-popup');
    const titleEl = document.getElementById('reward-title');
    const descEl = document.getElementById('reward-desc');
    const lootEl = document.getElementById('reward-loot');
    
    if (popup && titleEl && descEl && lootEl) {
        titleEl.innerText = status;
        titleEl.className = status === 'VICTORY' ? 'overlay-title text-green-400' : 'overlay-title text-red-500';
        descEl.innerText = desc;
        
        let lootStr = '';
        if (prestige > 0) lootStr += `+${prestige} Prestige `;
        if (stars > 0) lootStr += `+${stars} Star(s)`;
        if (!lootStr) lootStr = 'No Rewards';
        
        lootEl.innerText = lootStr;
        
        Profile.prestige += prestige;
        Profile.campaignStars += stars;
        saveProfile();
        
        popup.style.display = 'flex';
    }
}

function closeRewardPopup() {
    const popup = document.getElementById('reward-popup');
    if (popup) popup.style.display = 'none';
    showMainMenu();
}

function triggerGameOver(isWin, customMsg) {
    GameState.gameOver = true;
    const bossUi = document.getElementById('boss-ui');
    if (bossUi) bossUi.style.display = 'none';
    
    let pGain = 0; let sGain = 0;
    if (isWin) {
        if (GameState.currentMode.id === 'survival') pGain = 100;
        if (GameState.currentMode.id === 'skirmish') pGain = 150;
        if (GameState.currentMode.id === 'adventure') {
            sGain = 1;
            if (GameState.currentMission && !Profile.completedMissions.includes(GameState.currentMission)) {
                Profile.completedMissions.push(GameState.currentMission);
            }
        }
        VoiceManager.speak("Victory! The duchy is safe!");
        if (typeof SoundSynth !== 'undefined' && SoundSynth.playWin) SoundSynth.playWin();
        grantReward("VICTORY", customMsg || "You emerged victorious.", pGain, sGain);
    } else {
        VoiceManager.speak("Defeat! Our forces have been crushed!");
        if (typeof SoundSynth !== 'undefined' && SoundSynth.playLose) SoundSynth.playLose();
        grantReward("DEFEAT", customMsg || "Your Keep has been reduced to rubble.", 0, 0);
    }
}

function getReadableBuildingName(type) {
    const names = { keep: 'Keep / Town Hall', house: 'House', barracks: 'Barracks', farm: 'Farm', tower: 'Tower', wall: 'Wall', blacksmith: 'Blacksmith', lumber_camp: 'Lumber Camp', mining_camp: 'Mining Camp', mill: 'Mill', storehouse: 'Storehouse', bandit_camp: 'Bandit Camp', enemy_tower: 'Watch Tower', enemy_hut: 'Bandit Hut' };
    return names[type] || type.toUpperCase();
}

function getResourceDisplayName(type) {
    const names = { tree: 'Wood', berry: 'Food', gold: 'Gold' };
    return names[type] || type.toUpperCase();
}

function showUpgradesMenu() {
    document.querySelectorAll('.full-overlay').forEach(el => el.style.display = 'none');
    const upgradesMenu = document.getElementById('upgrades-menu');
    if (upgradesMenu) upgradesMenu.style.display = 'flex';
    refreshUpgradesUI();
}

function refreshUpgradesUI() {
    const container = document.getElementById('upgrades-cards-container');
    const prestigeDisplay = document.getElementById('upgrade-prestige-display');
    if (prestigeDisplay) prestigeDisplay.innerText = Profile.prestige;
    
    if (container) {
        container.innerHTML = '';
        Object.values(PERSISTENT_UPGRADES).forEach(upgrade => {
            let isUnlocked = Profile.unlockedUpgrades.includes(upgrade.id);
            let btnHtml = isUnlocked 
                ? `<button class="action-btn menu-btn !mb-0 bg-green-900 cursor-not-allowed" disabled>Unlocked</button>` 
                : `<button class="action-btn menu-btn !mb-0" onclick="buyUpgrade('${upgrade.id}')">Unlock (${upgrade.cost} Prestige)</button>`;
            
            container.innerHTML += `
                <div class="slot-card w-72 flex flex-col justify-between p-4">
                    <div>
                        <h3 class="text-xl text-yellow-500 font-bold mb-2 font-serif">${upgrade.name}</h3>
                        <p class="text-sm text-gray-300 font-sans mb-4">${upgrade.desc}</p>
                    </div>
                    ${btnHtml}
                </div>
            `;
        });
    }
}

function buyUpgrade(upgradeId) {
    let upgrade = PERSISTENT_UPGRADES[upgradeId];
    if (!upgrade) return;
    if (Profile.unlockedUpgrades.includes(upgradeId)) return;
    
    if (Profile.prestige >= upgrade.cost) {
        Profile.prestige -= upgrade.cost;
        Profile.unlockedUpgrades.push(upgradeId);
        saveProfile();
        refreshUpgradesUI();
        showSysToast(`Unlocked ${upgrade.name}!`);
    } else {
        showSysToast("Not enough prestige!");
    }
}
