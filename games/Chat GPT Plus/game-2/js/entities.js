// js/entities.js

// --- ENTITY CLASSES ---
class Entity extends Phaser.GameObjects.Sprite {
    constructor(scene, cartX, cartY, type, texture, faction, width=1, height=1) {
        const iso = cartToIso(cartX, cartY);
        super(scene, iso.x, iso.y, texture);
        scene.add.existing(this);
        
        this.id = globalEntityIdCounter++;
        this.cartX = cartX; this.cartY = cartY;
        this.type = type; this.faction = faction;
        this.gridWidth = width; this.gridHeight = height;
        this.setOrigin(0.5, 0.8);
        
        this.hpBarBg = scene.add.rectangle(this.x, this.y - 50, 30, 4, 0x000000, 0.8).setOrigin(0.5, 0);
        this.hpBar = scene.add.rectangle(this.x - 15, this.y - 50, 30, 4, faction==='player'? 0x00ff00 : (faction==='enemy'?0xff0000:0xffd700)).setOrigin(0, 0);
        this.hpBarBg.visible = false; this.hpBar.visible = false;

        this.torchLight = null;
        this.scaffoldSprite = null;
        this.enraged = false;
        this.on('destroy', () => {
            if (this.torchLight) { this.torchLight.destroy(); this.torchLight = null; }
            if (this.scaffoldSprite) { this.scaffoldSprite.destroy(); this.scaffoldSprite = null; }
        });

        GameState.entities.push(this);
    }

    updateTorchLight(time) {
        if (this.isDead || GameState.gameOver || GameState.isPaused || GameState.isMenu) {
            if (this.torchLight) { this.torchLight.destroy(); this.torchLight = null; }
            return;
        }

        let needsLight = false;
        if (this.faction === 'player') {
            if (this.type === 'keep' || this.type === 'tower' || this.type === 'villager' || this.type === 'militia' || this.type === 'archer' || this.type === 'hero') {
                needsLight = (GameState.dayNightCycle === 'night' || GameState.dayNightCycle === 'sunset' || GameState.dayNightCycle === 'sunrise');
            }
        }

        if (needsLight) {
            let overlayAlpha = 0;
            if (GameState.dayNightCycle === 'night') {
                overlayAlpha = 0.55;
            } else if (GameState.dayNightCycle === 'sunset') {
                overlayAlpha = ((GameState.dayNightTime - 60) / 15) * 0.55;
            } else if (GameState.dayNightCycle === 'sunrise') {
                overlayAlpha = 0.55 * (1 - ((GameState.dayNightTime - 115) / 15));
            }

            if (!this.torchLight && this.scene) {
                this.torchLight = this.scene.add.image(this.x, this.y, 'light_halo');
                this.torchLight.setBlendMode(Phaser.BlendModes.ADD);
                this.torchLight.setOrigin(0.5, 0.5);
                this.torchLight.setScale(this.type === 'keep' ? 3.5 : (this.type === 'tower' ? 2.5 : 1.3));
            }

            if (this.torchLight) {
                this.torchLight.x = this.x;
                this.torchLight.y = this.y - (this instanceof RTSBuilding ? (this.gridHeight * TILE_H / 2) : 0);
                this.torchLight.depth = this.depth - 0.05;
                this.torchLight.setAlpha(overlayAlpha * 1.2);
            }
        } else {
            if (this.torchLight) {
                this.torchLight.destroy();
                this.torchLight = null;
            }
        }
    }

    takeDamage(amount) {
        if (this.isDead || GameState.gameOver || GameState.isPaused || GameState.isMenu) return;
        this.hp -= amount;
        
        if (this.hpBarBg && this.hpBar && this.type !== 'boss') {
            this.hpBarBg.visible = true; this.hpBar.visible = true;
            let pct = Math.max(0, this.hp / this.maxHp);
            this.hpBar.width = 30 * pct;
            this.hpBar.fillColor = pct > 0.5 ? 0x00ff00 : (pct > 0.2 ? 0xffff00 : 0xff0000);
        }

        if (this.type === 'boss') {
            if (this.scene && this.scene.updateBossUI) this.scene.updateBossUI(this);
            if (this.hp <= this.maxHp * 0.5 && !this.enraged && this.scene) {
                this.enraged = true;
                this.triggerBossEnrageCinematic();
            }
        }

        this.setTintFill(0xffffff);
        if (this.scene && this.scene.time) {
            this.scene.time.delayedCall(80, () => { if (!this.isDead) this.clearTint(); });
        }

        if (this.scene && this.scene.showFloatingText) {
            this.scene.showFloatingText(this.cartX, this.cartY, `-${amount}`, '#ff4444');
        }

        if (this.scene) {
            let isBuilding = (this instanceof RTSBuilding);
            if (isBuilding) SoundSynth.playBuild();
            else SoundSynth.playHit();
            
            let particleColor = isBuilding ? 0x757575 : 0xff0000;
            let particleSize = isBuilding ? 4 : 2.5;
            for (let i = 0; i < (isBuilding ? 5 : 3); i++) {
                let px = this.x + (Math.random() - 0.5) * (isBuilding ? 40 : 10);
                let py = this.y - (isBuilding ? 20 : 15) + (Math.random() - 0.5) * 10;
                let p = this.scene.add.circle(px, py, particleSize, particleColor, 0.85);
                p.depth = this.depth + 1;
                this.scene.tweens.add({
                    targets: p,
                    x: p.x + (Math.random() - 0.5) * (isBuilding ? 60 : 30),
                    y: p.y - (isBuilding ? 30 : 15) + (Math.random() - 0.5) * 20,
                    scaleX: 0.1,
                    scaleY: 0.1,
                    alpha: 0,
                    duration: 350 + Math.random() * 200,
                    onComplete: () => p.destroy()
                });
            }
        }
        
        if (this.hp <= 0) this.die();
    }

    die() {
        if (this.isDead) return;
        this.isDead = true;

        if (this instanceof RTSBuilding && this.scene && this.scene.cameras && this.scene.cameras.main) {
            this.scene.cameras.main.shake(150, 0.005);
        }
        
        if (this.gridWidth > 0 && (this instanceof RTSBuilding || this instanceof ResourceNode)) {
            for (let i=0; i<this.gridWidth; i++) {
                for (let j=0; j<this.gridHeight; j++) {
                    if (GameState.gridMap[this.cartX+i]) GameState.gridMap[this.cartX+i][this.cartY+j] = 0; 
                }
            }
        }

        if (this.type === 'keep' && this.faction === 'player') triggerGameOver(false);
        
        if (this.type === 'cage' && this.scene) {
            for (let i = 0; i < 3; i++) {
                let tx = this.cartX + (i - 1);
                let ty = this.cartY + 1;
                new RTSUnit(this.scene, tx, ty, 'archer', 'player');
            }
            showSysToast("RESCUED BOWMEN! 3 Archers joined your army.");
            VoiceManager.speak("Rescued bowmen have joined our army.");
        }

        if (this.type === 'shrine' && this.scene) {
            new MapItem(this.scene, this.cartX, this.cartY, 'tome');
            new MapItem(this.scene, this.cartX + 1, this.cartY, 'potion');
            showSysToast("SHRINE DESTROYED! Epic loot dropped.");
            VoiceManager.speak("The shrine has been cleansed. Epic items dropped.");
        }

        if (this.type === 'boss') {
            const bossUi = document.getElementById('boss-ui');
            if (bossUi) bossUi.style.display = 'none';
        }

        if (this.faction === 'enemy') {
            let hero = GameState.entities.find(e => e instanceof HeroUnit && e.faction === 'player' && !e.isDead);
            if (hero) {
                let xpGained = 20;
                if (this.type === 'boss') xpGained = 150;
                else if (this.type === 'brute') xpGained = 40;
                else if (this.type === 'bandit_camp') xpGained = 100;
                else if (this.type === 'raider') xpGained = 15;
                hero.gainXp(xpGained);
            }

            if (this.type === 'bandit_camp' || this.type === 'enemy_hut' || this.type === 'boss') {
                let rand = Math.random();
                let itype = rand < 0.5 ? 'potion' : 'tome';
                new MapItem(this.scene, this.cartX, this.cartY, itype);
            }
        }

        GameState.selectedEntities = GameState.selectedEntities.filter(e => e !== this);
        if (this.selectionRing) this.selectionRing.destroy();
        if (this.hpBar) this.hpBar.destroy();
        if (this.hpBarBg) this.hpBarBg.destroy();
        if (this.rallyMarker) this.rallyMarker.destroy();
        if (this.scaffoldSprite) this.scaffoldSprite.destroy();
        
        GameState.entities = GameState.entities.filter(e => e !== this);
        if (this.scene) {
            this.scene.updateUIContext();
            recalculatePopulation();
        }
        
        if (this.scene && this.scene.tweens) {
            this.scene.tweens.add({ targets: this, alpha: 0, scaleX: 0.8, scaleY: 0.8, duration: 800, onComplete: () => this.destroy() });
        } else {
            this.destroy();
        }
    }

    triggerBossEnrageCinematic() {
        if (!this.scene) return;
        
        this.scene.panCameraToTile(this.cartX, this.cartY, 1000, 1.3, () => {
            this.scene.showDialogueSequence([
                { speaker: "Warlord Red-Eye", portrait: "warlord", text: "Kahabag-habag na mga langgam! Hindi ko hahayaan na magapi niyo ako! Lasapin ninyo ang galit ng Warlord!" }
            ], () => {
                let keep = GameState.entities.find(e => e.faction === 'player' && e.type === 'keep' && !e.isDead);
                this.scene.panCameraToTile(keep ? keep.cartX : GRID_SIZE/2, keep ? keep.cartY : GRID_SIZE/2, 1000, 1.0);
                
                this.setScale(1.5);
                this.setTint(0xff5555);
                this.attackCooldown = Math.floor(this.attackCooldown * 0.6); 
                this.attackDmg = Math.floor(this.attackDmg * 1.5); 
                
                this.scene.cameras.main.shake(300, 0.01);
                SoundSynth.playSpell();
                
                let blast = this.scene.add.ellipse(this.x, this.y, 40, 20, 0xff0000, 0.6);
                blast.depth = this.depth - 0.1;
                this.scene.tweens.add({
                    targets: blast,
                    width: 350,
                    height: 175,
                    alpha: 0,
                    duration: 600,
                    onComplete: () => blast.destroy()
                });
                
                GameState.entities.forEach(ent => {
                    if (ent.faction === 'player' && !ent.isDead) {
                        let d = Phaser.Math.Distance.Between(this.cartX, this.cartY, ent.cartX, ent.cartY);
                        if (d <= 4) {
                            ent.takeDamage(35);
                            this.scene.showFloatingText(ent.cartX, ent.cartY, "BLASTED!", "#ff3333");
                        }
                    }
                });
            });
        });
    }

    occupiesTile(x, y) {
        return x >= Math.floor(this.cartX) && x < Math.floor(this.cartX) + this.gridWidth && y >= Math.floor(this.cartY) && y < Math.floor(this.cartY) + this.gridHeight;
    }
}

class ResourceNode extends Entity {
    constructor(scene, cartX, cartY, type) {
        let tex = type === 'tree' ? 'env_tree' : (type === 'berry' ? 'env_berry' : 'env_gold');
        super(scene, cartX, cartY, type, tex, 'neutral', 1, 1);
        this.maxHp = type === 'tree' ? 100 : (type === 'berry' ? 50 : 200); 
        this.hp = this.maxHp;
        
        if (GameState.gridMap[cartX] && GameState.gridMap[cartX][cartY] !== undefined)
            GameState.gridMap[cartX][cartY] = 2; 
        this.depth = this.cartX + this.cartY + 0.5;
    }
    gather(amount) {
        if (Profile.unlockedUpgrades.includes('faster_gathering')) amount = Math.floor(amount * 1.1);
        let gathered = Math.min(this.hp, amount);
        this.takeDamage(gathered);
        return gathered;
    }
}

class RTSBuilding extends Entity {
    constructor(scene, cartX, cartY, type, faction, width, height, maxHp) {
        super(scene, cartX, cartY, type, 'bld_' + type, faction, width, height);
        this.maxHp = maxHp; 
        if (type === 'wall' && Profile.unlockedUpgrades.includes('reinforced_walls')) this.maxHp = Math.floor(this.maxHp * 1.25);
        this.hp = this.maxHp;
        this.lastFoodTime = 0;
        this.lastAttackTime = 0;
        
        this.isFoundation = false;
        this.buildProgress = 0;
        this.buildMax = 0;
        this.trainingQueue = [];
        this.rallyX = null;
        this.rallyY = null;
        this.rallyMarker = null;

        for (let i=0; i<width; i++) {
            for (let j=0; j<height; j++) {
                if (GameState.gridMap[cartX+i] && GameState.gridMap[cartX+i][cartY+j] !== undefined) {
                    GameState.gridMap[cartX+i][cartY+j] = 2; 
                }
            }
        }
        this.depth = this.cartX + this.cartY + (Math.max(width, height) / 2);
        
        this.selectionRing = scene.add.polygon(this.x, this.y, [
            0, height * TILE_H/2, width * TILE_W/2, 0, width * TILE_W, height * TILE_H/2, width * TILE_W/2, height * TILE_H
        ]).setStrokeStyle(2, 0x00ff00, 0.8).setOrigin(0.5, 0.5);
        this.selectionRing.isFilled = false;
        this.selectionRing.visible = false;
    }
    select() { if (this.faction === 'player') this.selectionRing.visible = true; if (this.rallyMarker) this.rallyMarker.visible = true; }
    deselect() { this.selectionRing.visible = false; if (this.rallyMarker) this.rallyMarker.visible = false; }
    
    updateFoundationOpacity() {
        let pct = this.buildProgress / this.buildMax;
        if (pct < 0.25) this.setAlpha(0.3);
        else if (pct < 0.75) this.setAlpha(0.6);
        else if (pct < 0.99) this.setAlpha(0.9);
        else this.setAlpha(1.0);
    }

    update(time, delta) {
        if (this.isDead || GameState.gameOver || GameState.isPaused || GameState.isMenu) return;
        
        if (this.isFoundation) {
            this.selectionRing.x = this.x; this.selectionRing.y = this.y - (this.gridHeight*TILE_H/2);
            this.selectionRing.depth = this.depth - 0.1;
            this.hpBarBg.x = this.x; this.hpBarBg.y = this.y - this.height; this.hpBarBg.depth = this.depth + 1;
            this.hpBar.x = this.x - 15; this.hpBar.y = this.y - this.height; this.hpBar.depth = this.depth + 1;

            if (!this.scaffoldSprite && this.scene) {
                this.scaffoldSprite = this.scene.add.sprite(this.x, this.y, 'bld_scaffolding');
                this.scaffoldSprite.setOrigin(0.5, 0.8);
                this.scaffoldSprite.setScale(this.gridWidth);
            }
            if (this.scaffoldSprite) {
                this.scaffoldSprite.depth = this.depth + 0.05;
                let pct = this.buildProgress / this.buildMax;
                this.scaffoldSprite.setAlpha(Math.max(0.1, 1.0 - pct));
            }
            return;
        } else {
            if (this.scaffoldSprite) {
                this.scaffoldSprite.destroy();
                this.scaffoldSprite = null;
            }
        }

        this.updateTorchLight(time);

        if (this.hp < this.maxHp * 0.33 && Math.random() < 0.15 && this.scene) {
            let fx = this.x + (Math.random() - 0.5) * (this.gridWidth * TILE_W * 0.4);
            let fy = this.y - (this.gridHeight * TILE_H * 0.5) - Math.random() * 20;
            let fire = this.scene.add.circle(fx, fy, 3, 0xff5722, 0.9);
            fire.depth = this.depth + 1;
            this.scene.tweens.add({
                targets: fire,
                y: fy - 25,
                x: fx + (Math.random() - 0.5) * 10,
                scaleX: 0.1,
                scaleY: 0.1,
                alpha: 0,
                duration: 600,
                onComplete: () => fire.destroy()
            });
        }

        if (this.trainingQueue.length > 0) {
            let current = this.trainingQueue[0];
            current.timeRemaining -= delta / 1000;
            if (current.timeRemaining <= 0) {
                if (current.type.startsWith('research_')) {
                    let rId = current.type.split('_')[1] + "_" + current.type.split('_')[2];
                    GameState.completedResearch.push(rId);
                    this.scene.applyResearch(rId);
                    this.trainingQueue.shift();
                    showSysToast("RESEARCH COMPLETED!");
                    this.scene.showFloatingText(this.cartX, this.cartY, "TECH READY", "#00ff00");
                } else if (current.type === 'age_up') {
                    this.scene.completeAgeUp();
                    this.trainingQueue.shift();
                } else {
                    let freeTile = this.scene.findReachableAdjacentWorkTile({cartX: this.cartX, cartY: this.cartY}, this, []);
                    if (freeTile) {
                        let u;
                        if (current.type === 'hero') {
                            u = new HeroUnit(this.scene, freeTile.x, freeTile.y, 'hero', 'player');
                        } else {
                            u = new RTSUnit(this.scene, freeTile.x, freeTile.y, current.type, 'player');
                        }
                        GameState.resources.popReserved--;
                        this.trainingQueue.shift();
                        recalculatePopulation();
                        showSysToast(current.type.toUpperCase() + " TRAINED");
                        if (this.scene && this.scene.showFloatingText) {
                            this.scene.showFloatingText(freeTile.x, freeTile.y, current.type.toUpperCase() + " READY", "#00ff00");
                        }
                        if (this.rallyX !== null && this.rallyY !== null) {
                            this.scene.moveTrainedUnitToRally(u, this);
                        }
                    } else {
                        if (time % 1000 < 50 && this.scene && this.scene.showFloatingText) {
                            this.scene.showFloatingText(this.cartX, this.cartY, "No spawn space!", "#ffaa00");
                        }
                    }
                }
            }
            if (this.scene && GameState.selectedEntities.includes(this)) this.scene.updateUIContext();
        }

        if (this.type === 'farm' && this.faction === 'player') {
            if (time > this.lastFoodTime + 3000) { 
                GameState.resources.food += 5;
                this.lastFoodTime = time;
                updateUIGlobals();
                if (this.scene && Math.random() < 0.4) this.scene.showFloatingText(this.cartX, this.cartY, "+5 🌾", '#00ff00');
            }
        }

        if ((this.type === 'tower' || this.type === 'enemy_tower') && !this.isDead) {
            let rate = (this.faction === 'player' && GameState.completedResearch.includes('tower_watch')) ? 800 : 1000;
            if (time > this.lastAttackTime + rate) { 
                let targetFaction = this.faction === 'player' ? 'enemy' : 'player';
                let nearestEnemy = null; 
                let minDist = (this.faction === 'player' && Profile.unlockedUpgrades.includes('tower_watch')) ? 8 : 7; 
                GameState.entities.forEach(e => {
                    if (e.faction === targetFaction && !e.isDead) {
                        let d = Phaser.Math.Distance.Between(this.cartX, this.cartY, e.cartX, e.cartY);
                        if (d <= minDist) { minDist = d; nearestEnemy = e; }
                    }
                });
                if (nearestEnemy) {
                    let dmg = 15;
                    if (this.faction === 'player' && GameState.completedResearch.includes('bodkin_arrows')) dmg += 5;
                    nearestEnemy.takeDamage(dmg); 
                    this.lastAttackTime = time;
                    SoundSynth.playShoot();
                    let arrow = this.scene.add.rectangle(this.x, this.y - 40, 6, 2, this.faction === 'player' ? 0xffffff : 0xffaa00);
                    arrow.depth = 10000;
                    this.scene.tweens.add({ targets: arrow, x: nearestEnemy.x, y: nearestEnemy.y - 10, duration: 150, onComplete: () => arrow.destroy() });
                }
            }
        }
    }
}

class RTSUnit extends Entity {
    constructor(scene, cartX, cartY, type, faction) {
        let tex = 'unit_' + type;
        if (type === 'archer' && faction === 'player') tex = 'unit_archer_player';
        super(scene, cartX, cartY, type, tex, faction, 1, 1);
        
        this.state = 'IDLE';
        this.stance = 'AGGRESSIVE';
        this.path = [];
        this.currentJob = null;
        this.attackMoveDest = null;
        
        if (type === 'villager') { this.maxHp=30; this.moveSpeed=2.0; this.attackDmg=2; this.attackRange=1.5; this.attackCooldown=1500; }
        else if (type === 'militia') { this.maxHp=60; this.moveSpeed=2.5; this.attackDmg=8; this.attackRange=1.5; this.attackCooldown=1200; }
        else if (type === 'archer') { 
            if (faction === 'player') { this.maxHp=35; this.moveSpeed=2.2; this.attackDmg=6; this.attackRange=4.5; this.attackCooldown=1600; }
            else { this.maxHp=20; this.moveSpeed=1.8; this.attackDmg=6; this.attackRange=4.0; this.attackCooldown=1800; }
        }
        else if (type === 'bandit') { this.maxHp=45; this.moveSpeed=1.8; this.attackDmg=6; this.attackRange=1.5; this.attackCooldown=1500; }
        else if (type === 'raider') { this.maxHp=25; this.moveSpeed=3.0; this.attackDmg=4; this.attackRange=1.5; this.attackCooldown=1000; }
        else if (type === 'brute') { this.maxHp=100; this.moveSpeed=1.2; this.attackDmg=15; this.attackRange=1.5; this.attackCooldown=2000; }
        else if (type === 'siege') { this.maxHp=150; this.moveSpeed=0.8; this.attackDmg=30; this.attackRange=2.0; this.attackCooldown=3000; }
        else if (type === 'boss') { this.maxHp=1000; this.moveSpeed=1.0; this.attackDmg=25; this.attackRange=2.0; this.attackCooldown=1500; }

        if (faction === 'player') {
            if (type === 'militia' || type === 'archer') {
                if (Profile.unlockedUpgrades.includes('stronger_militia')) this.maxHp = Math.floor(this.maxHp * 1.1);
                if (Profile.unlockedUpgrades.includes('sharper_blades')) this.attackDmg = Math.floor(this.attackDmg * 1.1);
                if (GameState.completedResearch.includes('forged_blades')) this.attackDmg += 3;
                if (GameState.completedResearch.includes('padded_armor')) this.maxHp += 15;
            }
            if (type === 'archer' && GameState.completedResearch.includes('bodkin_arrows')) this.attackRange += 1;
        }

        this.hp = this.maxHp;
        
        this.lastAttackTime = 0;
        this.lastScanTime = 0;
        this.lastSpecialTime = 0; 
        this.target = null;
        this.guardPosition = null;
        
        this.inventory = { amount: 0, max: 15, type: null };
        
        this.selectionRing = scene.add.ellipse(this.x, this.y, 36, 18, ringColor, 0).setStrokeStyle(type==='boss'?4:2, ringColor, 0.8);
        this.selectionRing.visible = false;
        this.enraged = false;
    }

    select() { if (this.faction === 'player') { this.selectionRing.visible = true; this.setTint(0xddffdd); } }
    deselect() { this.selectionRing.visible = false; this.clearTint(); }

    clearWorkOrder() {
        if (this.currentJob && this.type === 'villager') {
            if (this.scene && this.scene.showFloatingText) {
                if (this.currentJob.type === 'build') {
                    this.scene.showFloatingText(this.cartX, this.cartY, "Interrupted", '#ffaa00');
                }
            }
        }
        this.currentJob = null;
        this.attackMoveDest = null;
        if (this.type === 'militia' || this.type === 'archer') this.guardPosition = null;
    }

    distanceTo(target) {
        let minX = target.cartX;
        let maxX = target.cartX + target.gridWidth;
        let minY = target.cartY;
        let maxY = target.cartY + target.gridHeight;
        let cx = Phaser.Math.Clamp(this.cartX, minX, maxX);
        let cy = Phaser.Math.Clamp(this.cartY, minY, maxY);
        return Phaser.Math.Distance.Between(this.cartX, this.cartY, cx, cy);
    }

    commandMove(pathArray, isAutoReturn = false) {
        if (!isAutoReturn) this.clearWorkOrder();
        this.path = pathArray; this.target = null;
        if (this.path.length > 0) this.state = 'MOVING';
        else this.state = 'IDLE';
    }

    commandAttackMove(dest) {
        this.clearWorkOrder();
        this.attackMoveDest = dest;
        this.path = this.scene.calculatePathToWorkTile(this, dest);
        if (this.path.length > 0) this.state = 'ATTACK_MOVING';
        else this.state = 'IDLE';
    }

    commandAttack(enemyEnt, isAuto = false) {
        if (enemyEnt === this) return; 
        if (!isAuto) this.clearWorkOrder();
        this.autoAttacking = isAuto;
        this.target = enemyEnt; this.state = 'ATTACKING';
    }

    useBossSpecial() {
        let attacks = ['slam', 'rally', 'siege_strike'];
        let atk = attacks[Math.floor(Math.random() * attacks.length)];
        this.scene.showFloatingText(this.cartX, this.cartY, "Warlord prepares " + atk.toUpperCase(), '#ff00ff');
        this.setTintFill(0xff00ff);
        
        this.scene.time.delayedCall(1000, () => {
            if (this.isDead) return;
            this.clearTint();
            this.scene.cameras.main.shake(100, 0.005);
            if (atk === 'slam') {
                GameState.entities.forEach(e => {
                    if (e.faction === 'player' && !e.isDead) {
                        let d = Phaser.Math.Distance.Between(this.cartX, this.cartY, e.cartX, e.cartY);
                        if (d <= 3) e.takeDamage(20);
                    }
                });
            } else if (atk === 'rally') {
                this.scene.spawnEnemyGroup(['bandit', 'bandit', 'raider'], {x: Math.round(this.cartX), y: Math.round(this.cartY)});
            } else if (atk === 'siege_strike') {
                let blds = GameState.entities.filter(e => e.faction === 'player' && e instanceof RTSBuilding && !e.isDead);
                blds.sort((a,b) => Phaser.Math.Distance.Between(this.cartX, this.cartY, a.cartX, a.cartY) - Phaser.Math.Distance.Between(this.cartX, this.cartY, b.cartX, b.cartY));
                if (blds.length > 0 && Phaser.Math.Distance.Between(this.cartX, this.cartY, blds[0].cartX, blds[0].cartY) <= 4) {
                    blds[0].takeDamage(50);
                    this.scene.showFloatingText(blds[0].cartX, blds[0].cartY, "CRITICAL HIT!", '#ff0000');
                }
            }
        });
    }

    findEnemyForAttackMove() {
        let nearestEnemy = null; let minDist = 7; 
        let targetFaction = this.faction === 'player' ? 'enemy' : 'player';
        GameState.entities.forEach(e => {
            if (e.faction === targetFaction && !e.isDead) {
                let d = Phaser.Math.Distance.Between(this.cartX, this.cartY, e.cartX, e.cartY);
                if (d <= minDist) { minDist = d; nearestEnemy = e; }
            }
        });
        return nearestEnemy;
    }

    update(time, delta) {
        if (this.isDead || GameState.gameOver || GameState.isPaused || GameState.isMenu) return;

        let isMovingVisual = false;

        if (this.currentJob && this.type === 'villager') {
            this.scene.updateWorkerJob(this, time, delta);
            let isMovingVisual = this.state.startsWith('MOVING_') && this.path.length > 0;
            let iso = cartToIso(this.cartX, this.cartY);
            this.x = iso.x;
            let bobOffset = isMovingVisual ? Math.sin(time * 0.02) * 2 : 0;
            if (this.state === 'BUILDING') {
                bobOffset = Math.sin(time * 0.05) * 3;
            }
            this.y = iso.y + bobOffset;
            this.depth = this.cartX + this.cartY;
            this.selectionRing.x = iso.x; this.selectionRing.y = iso.y;
            this.selectionRing.depth = this.depth - 0.1;
            this.hpBarBg.x = iso.x; this.hpBarBg.y = this.y - 40 + bobOffset; this.hpBarBg.depth = this.depth + 1;
            this.hpBar.x = iso.x - 15; this.hpBar.y = this.y - 40 + bobOffset; this.hpBar.depth = this.depth + 1;
            return; 
        }

        if (this.type === 'boss' && this.target) {
            if (time > this.lastSpecialTime + 10000) {
                this.lastSpecialTime = time;
                this.useBossSpecial();
            }
        }

        if (this.state === 'ATTACK_MOVING') {
            if (time > this.lastScanTime + 500) {
                this.lastScanTime = time;
                let enemy = this.findEnemyForAttackMove();
                if (enemy) {
                    this.commandAttack(enemy, true);
                    this.autoAttacking = true;
                }
            }
            if (this.state === 'ATTACK_MOVING') {
                if (this.path.length > 0) { this.moveAlongPath(delta); isMovingVisual = true; }
                else this.state = 'IDLE';
            }
        }

        if ((this.type === 'militia' || this.faction === 'enemy' || this.type === 'archer') && this.state !== 'ATTACKING' && this.state !== 'ATTACK_MOVING') {
            if (time > this.lastScanTime + 500) {
                this.lastScanTime = time;
                let targetFaction = this.faction === 'player' ? 'enemy' : 'player';
                let nearestEnemy = null; 
                let minDist = this.faction === 'enemy' ? 12 : (this.stance === 'STAND_GROUND' ? this.attackRange : 5); 
                
                let priorityMap = { 'keep': 6, 'barracks': 5, 'tower': 4, 'militia': 3, 'villager': 2, 'house': 1, 'farm': 1, 'blacksmith': 2, 'wall': 0, 'bandit_camp': 0, 'storehouse': 2, 'lumber_camp': 2, 'mining_camp': 2, 'mill': 2, 'enemy_hut': 0, 'enemy_tower': 4 };
                if (this.type === 'raider') priorityMap['villager'] = 10;
                if (this.type === 'brute' || this.type === 'siege') {
                    priorityMap['wall'] = 8; priorityMap['tower'] = 9; priorityMap['keep'] = 10;
                }

                let bestScore = -Infinity;

                GameState.entities.forEach(e => {
                    if (e.faction === targetFaction && !e.isDead) {
                        let d = Phaser.Math.Distance.Between(this.cartX, this.cartY, e.cartX, e.cartY);
                        if (d <= minDist) { 
                            let score = ((priorityMap[e.type] || 0) * 100) - d;
                            if (score > bestScore) { bestScore = score; nearestEnemy = e; }
                        }
                    }
                });

                if (nearestEnemy) {
                    if (this.faction === 'player' && this.scene && Math.random() < 0.2) this.scene.showFloatingText(this.cartX, this.cartY, "Engaging!", '#ffaa00');
                    if (this.state === 'IDLE' || this.state === 'GUARDING') {
                        this.guardPosition = { x: Math.round(this.cartX), y: Math.round(this.cartY) };
                    }
                    this.commandAttack(nearestEnemy, true);
                }
            }
        }

        if (this.state === 'MOVING') {
            if (this.path.length > 0) { 
                this.moveAlongPath(delta); 
                isMovingVisual = true; 
            } else {
                this.state = (this.guardPosition) ? 'GUARDING' : 'IDLE';
            }
        } 
        else if (this.state === 'ATTACKING') {
            if (!this.target || this.target.isDead) { 
                if (this.attackMoveDest) {
                    this.state = 'ATTACK_MOVING';
                    this.path = this.scene.calculatePathToWorkTile(this, this.attackMoveDest);
                } else if (this.autoAttacking && this.guardPosition) {
                    let p = this.scene.calculateAStar(Math.round(this.cartX), Math.round(this.cartY), this.guardPosition.x, this.guardPosition.y, null);
                    this.commandMove(p, true);
                } else {
                    this.state = 'IDLE'; 
                }
                this.target = null; 
                return; 
            }
            let dist = this.distanceTo(this.target);
            if (dist <= this.attackRange) {
                this.setFlipX(this.target.cartX < this.cartX);
                if (time > this.lastAttackTime + this.attackCooldown) {
                    if (this.type === 'siege' && !(this.target instanceof RTSBuilding)) {
                        this.target = null; this.state = 'IDLE';
                    } else {
                        let finalDmg = this.attackDmg;
                        let isCrit = false;
                        if (this.faction === 'player' && Math.random() < 0.15) {
                            finalDmg *= 2;
                            isCrit = true;
                        }
                        this.target.takeDamage(finalDmg); 
                        this.lastAttackTime = time;
                        if (isCrit && this.scene && this.scene.showFloatingText) {
                            this.scene.showFloatingText(this.target.cartX, this.target.cartY, "CRIT!", "#ffcc00");
                        }
                        if (this.type === 'archer') {
                            SoundSynth.playShoot();
                            let arrow = this.scene.add.rectangle(this.x, this.y - 20, 4, 2, this.faction==='player'?0x4fc3f7:0xaaaaaa);
                            arrow.depth = 10000;
                            this.scene.tweens.add({ targets: arrow, x: this.target.x, y: this.target.y - 10, duration: 200, onComplete: () => arrow.destroy() });
                        } else {
                            if (this.scene && this.scene.tweens) {
                                this.scene.tweens.add({ targets: this, scaleX: 1.2, scaleY: 1.2, angle: (this.flipX?-15:15), yoyo: true, duration: 150 });
                            }
                        }
                    }
                }
            } else {
                let tooFar = false;
                if (this.stance === 'DEFENSIVE' && this.guardPosition) {
                    let dToGuard = Phaser.Math.Distance.Between(this.target.cartX, this.target.cartY, this.guardPosition.x, this.guardPosition.y);
                    if (dToGuard > 6) tooFar = true;
                }
                if (this.stance === 'STAND_GROUND') {
                    this.target = null;
                    this.state = 'IDLE';
                } else if (tooFar) {
                    this.target = null;
                    let p = this.scene.calculateAStar(Math.round(this.cartX), Math.round(this.cartY), this.guardPosition.x, this.guardPosition.y, null);
                    this.commandMove(p, true);
                } else {
                    if (time % 500 < 50) this.path = this.scene.calculateAStar(Math.round(this.cartX), Math.round(this.cartY), this.target.cartX, this.target.cartY, this.target);
                    if (this.path.length > 0) { this.moveAlongPath(delta); isMovingVisual = true; }
                }
            }
        }
        
        let iso = cartToIso(this.cartX, this.cartY);
        this.x = iso.x; 
        let bobOffset = isMovingVisual ? Math.sin(time * 0.02) * 2 : 0;
        this.y = iso.y + bobOffset;
        
        this.depth = this.cartX + this.cartY;
        this.selectionRing.x = iso.x; this.selectionRing.y = iso.y;
        this.selectionRing.depth = this.depth - 0.1;
        this.hpBarBg.x = iso.x; this.hpBarBg.y = iso.y - 40 + bobOffset; this.hpBarBg.depth = this.depth + 1;
        this.hpBar.x = iso.x - 15; this.hpBar.y = iso.y - 40 + bobOffset; this.hpBar.depth = this.depth + 1;

        this.updateTorchLight(time);
    }

    moveAlongPath(delta) {
        let targetNode = this.path[0];
        
        if (this.path.length === 1) {
            let occupiedByOther = GameState.entities.find(e => e !== this && !e.isDead && e instanceof RTSUnit && Math.round(e.cartX) === targetNode.x && Math.round(e.cartY) === targetNode.y);
            if (occupiedByOther && occupiedByOther.state === 'IDLE') {
                this.path = []; 
                if (!this.currentJob && !this.attackMoveDest) this.state = 'IDLE'; 
                return;
            }
        }

        let dx = targetNode.x - this.cartX; let dy = targetNode.y - this.cartY;
        let dist = Math.sqrt(dx*dx + dy*dy);
        
        let cartSpeed = this.moveSpeed * (delta / 1000); 
        
        if (dist < cartSpeed) {
            this.cartX = targetNode.x; this.cartY = targetNode.y;
            this.path.shift();
            if (this.path.length === 0) {
                if (!this.currentJob && !this.attackMoveDest) this.state = 'IDLE'; 
            }
        } else {
            this.cartX += (dx / dist) * cartSpeed;
            this.cartY += (dy / dist) * cartSpeed;
        }
        if (dx < 0) this.setFlipX(true); else this.setFlipX(false);
    }
}

class HeroUnit extends RTSUnit {
    constructor(scene, cartX, cartY, type, faction) {
        super(scene, cartX, cartY, type, faction);
        
        this.level = 1;
        this.xp = 0;
        this.maxXp = 100;
        this.maxMana = 100;
        this.mana = 100;
        
        this.maxHp = 250;
        this.hp = 250;
        this.attackDmg = 18;
        this.attackRange = 1.5;
        this.moveSpeed = 2.6;
        this.attackCooldown = 1100;
        
        this.skillPoints = 0;
        this.skills = {
            heal: { name: "Holy Light", level: 0, maxLevel: 3, manaCost: 40, cooldown: 8000, lastCast: 0, desc: "Heals a friendly unit for 50/100/150 HP." },
            slam: { name: "Thunderclap", level: 0, maxLevel: 3, manaCost: 50, cooldown: 12000, lastCast: 0, desc: "Damages all nearby enemies by 30/60/90 damage." },
            buff: { name: "Inner Fire", level: 0, maxLevel: 3, manaCost: 30, cooldown: 10000, lastCast: 0, desc: "Adds +5/+10/+15 attack damage to a friendly unit for 15s." }
        };
        
        this.heroInventory = []; // Max 3 items
        
        this.setTint(0xffd700); 
    }

    gainXp(amount) {
        if (this.isDead) return;
        this.xp += amount;
        this.scene.showFloatingText(this.cartX, this.cartY, `+${amount} XP`, '#ffd700');
        if (this.xp >= this.maxXp) {
            this.levelUp();
        }
    }

    levelUp() {
        this.level++;
        this.xp -= this.maxXp;
        this.maxXp = this.level * 100;
        
        this.maxHp += 50;
        this.hp = this.maxHp;
        this.maxMana += 20;
        this.mana = this.maxMana;
        this.attackDmg += 4;
        this.skillPoints++;
        
        showSysToast(`HERO LEVELED UP to Level ${this.level}!`);
        this.scene.showFloatingText(this.cartX, this.cartY, "LEVEL UP!", '#ffff00');
        VoiceManager.speak(`Hero leveled up!`);
        
        this.setTintFill(0xffffff);
        this.scene.time.delayedCall(500, () => {
            if (!this.isDead) {
                this.clearTint();
                this.setTint(0xffd700);
            }
        });
    }

    update(time, delta) {
        super.update(time, delta);
        
        if (this.mana < this.maxMana) {
            this.mana = Math.min(this.maxMana, this.mana + (0.05 * delta / 1000));
        }

        if (this.currentJob && this.currentJob.type === 'collect') {
            let item = this.scene.getEntityById(this.currentJob.targetId);
            if (!item || item.isDead) {
                this.currentJob = null;
                this.state = 'IDLE';
                return;
            }
            
            let dist = Phaser.Math.Distance.Between(this.cartX, this.cartY, item.cartX, item.cartY);
            if (dist <= 1.5) {
                this.pickupItem(item);
            }
        }
    }

    pickupItem(item) {
        if (this.heroInventory.length < 3) {
            this.heroInventory.push(item.itemType);
            showSysToast(`Picked up ${item.itemType === 'potion' ? 'Potion' : 'Tome'}!`);
            item.destroyItem();
            this.currentJob = null;
            this.state = 'IDLE';
            this.scene.updateUIContext();
        } else {
            showSysToast("Inventory full!");
            this.currentJob = null;
            this.state = 'IDLE';
        }
    }
}

class MapItem extends Phaser.GameObjects.Sprite {
    constructor(scene, cartX, cartY, itemType) {
        let tex = itemType === 'potion' ? 'item_potion' : 'item_tome';
        const iso = cartToIso(cartX, cartY);
        super(scene, iso.x, iso.y, tex);
        scene.add.existing(this);
        
        this.id = globalEntityIdCounter++;
        this.cartX = cartX;
        this.cartY = cartY;
        this.itemType = itemType;
        this.gridWidth = 1;
        this.gridHeight = 1;
        this.setOrigin(0.5, 0.8);
        this.depth = cartX + cartY + 0.1;
        this.isDead = false;
        
        GameState.entities.push(this);
    }
    
    destroyItem() {
        this.isDead = true;
        GameState.entities = GameState.entities.filter(e => e !== this);
        this.destroy();
    }
}
