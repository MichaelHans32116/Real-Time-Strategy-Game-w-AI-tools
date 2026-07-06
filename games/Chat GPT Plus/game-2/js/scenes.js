// js/scenes.js

        class BootScene extends Phaser.Scene {
            constructor() { super('BootScene'); }

            preload() {
                let g = this.make.graphics({x:0, y:0, add:false});

                // Terrain & Environment
                g.fillStyle(0x388e3c); g.lineStyle(1, 0x2e7d32, 0.4); g.beginPath(); g.moveTo(32, 0); g.lineTo(64, 16); g.lineTo(32, 32); g.lineTo(0, 16); g.closePath(); g.fillPath(); g.strokePath(); g.generateTexture('tile_grass', 64, 32); g.clear();
                g.fillStyle(0x43a047); g.beginPath(); g.moveTo(32, 0); g.lineTo(64, 16); g.lineTo(32, 32); g.lineTo(0, 16); g.closePath(); g.fillPath(); g.fillStyle(0x2e7d32); g.fillCircle(30, 15, 1); g.fillCircle(40, 20, 1); g.fillCircle(20, 18, 1); g.generateTexture('tile_grass_var', 64, 32); g.clear();
                g.fillStyle(0x388e3c); g.beginPath(); g.moveTo(32, 0); g.lineTo(64, 16); g.lineTo(32, 32); g.lineTo(0, 16); g.closePath(); g.fillPath(); g.fillStyle(0xffeb3b); g.fillCircle(25, 12, 1.5); g.fillCircle(35, 18, 1.5); g.fillStyle(0xffffff); g.fillCircle(28, 22, 1.5); g.generateTexture('tile_grass_flower', 64, 32); g.clear();
                g.fillStyle(0x8d6e63); g.lineStyle(1, 0x6d4c41, 0.4); g.beginPath(); g.moveTo(32, 0); g.lineTo(64, 16); g.lineTo(32, 32); g.lineTo(0, 16); g.closePath(); g.fillPath(); g.strokePath(); g.fillStyle(0x5d4037); g.fillRect(28, 14, 3, 2); g.fillRect(40, 18, 2, 1); g.generateTexture('tile_dirt', 64, 32); g.clear();
                g.fillStyle(0x000000, 0.4); g.fillEllipse(32, 20, 20, 10); g.fillStyle(0x9e9e9e); g.fillEllipse(30, 16, 12, 8); g.fillStyle(0x757575); g.fillEllipse(35, 18, 8, 5); g.generateTexture('env_stone', 64, 32); g.clear();

                g.fillStyle(0x000000, 0.4); g.fillEllipse(32, 50, 25, 12); g.fillStyle(0x5d4037); g.fillRect(28, 35, 8, 20); g.fillStyle(0x3e2723); g.fillRect(34, 35, 2, 20); g.fillStyle(0x1b5e20); g.fillCircle(32, 22, 22); g.fillStyle(0x2e7d32); g.fillCircle(22, 24, 16); g.fillCircle(42, 24, 16); g.fillStyle(0x43a047); g.fillCircle(32, 15, 14); g.generateTexture('env_tree', 64, 64); g.clear();
                g.fillStyle(0x000000, 0.4); g.fillEllipse(32, 50, 28, 14); g.fillStyle(0x004d40); g.fillCircle(32, 40, 16); g.fillCircle(20, 45, 12); g.fillCircle(44, 45, 12); g.fillStyle(0x00695c); g.fillCircle(32, 35, 10); g.fillCircle(24, 40, 8); g.fillStyle(0xe53935); [ [28,35], [36,38], [22,46], [42,44], [30,44], [20,40], [45,40] ].forEach(p => { g.fillCircle(p[0], p[1], 3); g.fillStyle(0xff8a80); g.fillCircle(p[0]-1, p[1]-1, 1); g.fillStyle(0xe53935); }); g.generateTexture('env_berry', 64, 64); g.clear();
                g.fillStyle(0x000000, 0.4); g.fillEllipse(32, 48, 35, 18); g.fillStyle(0x616161); g.beginPath(); g.moveTo(10,50); g.lineTo(32,20); g.lineTo(54,50); g.closePath(); g.fillPath(); g.fillStyle(0x424242); g.beginPath(); g.moveTo(32,20); g.lineTo(54,50); g.lineTo(32,50); g.closePath(); g.fillPath(); g.fillStyle(0xfbc02d); [ [25,42,5], [35,45,4], [32,32,6], [20,48,3], [45,46,4] ].forEach(p => { g.fillCircle(p[0], p[1], p[2]); g.fillStyle(0xffeb3b); g.fillCircle(p[0]-1, p[1]-1, p[2]/2); g.fillStyle(0xfbc02d); }); g.generateTexture('env_gold', 64, 64); g.clear();

                // Buildings
                g.fillStyle(0x4e342e); g.beginPath(); g.moveTo(32, 16); g.lineTo(64, 32); g.lineTo(32, 48); g.lineTo(0, 32); g.closePath(); g.fillPath(); g.fillStyle(0x81c784); g.beginPath(); g.moveTo(25, 20); g.lineTo(50, 32); g.lineTo(40, 38); g.lineTo(15, 26); g.closePath(); g.fillPath(); g.beginPath(); g.moveTo(15, 34); g.lineTo(40, 46); g.lineTo(30, 52); g.lineTo(5, 40); g.closePath(); g.generateTexture('bld_farm', 64, 64); g.clear();
                g.fillStyle(0x000000, 0.4); g.fillEllipse(32, 110, 30, 15); g.fillStyle(0x9e9e9e); g.fillRect(20, 20, 24, 90); g.fillStyle(0x757575); g.fillRect(32, 20, 12, 90); g.fillStyle(0x616161); g.fillRect(16, 10, 32, 15); g.fillRect(16, 5, 8, 8); g.fillRect(28, 5, 8, 8); g.fillRect(40, 5, 8, 8); g.fillStyle(0x212121); g.fillRect(28, 40, 4, 10); g.fillRect(28, 70, 4, 10); g.generateTexture('bld_tower', 64, 128); g.clear();
                g.fillStyle(0x757575); g.fillRect(16, 16, 32, 32); g.fillStyle(0x555555); g.fillRect(48, 16, 16, 32); g.fillStyle(0x9e9e9e); g.beginPath(); g.moveTo(16,16); g.lineTo(48,0); g.lineTo(64,16); g.lineTo(32,32); g.closePath(); g.fillPath(); g.generateTexture('bld_wall', 64, 64); g.clear();
                
                g.fillStyle(0x000000, 0.5); g.fillEllipse(64, 110, 100, 50); g.fillStyle(0x757575); g.fillRect(32, 40, 64, 64); g.fillStyle(0x616161); g.fillRect(96, 40, 32, 64); g.fillStyle(0x9e9e9e); g.beginPath(); g.moveTo(32, 40); g.lineTo(96, 40); g.lineTo(128, 24); g.lineTo(64, 24); g.closePath(); g.fillPath(); let towers = [[15,15], [95,15], [15,80], [95,80]]; towers.forEach(t => { g.fillStyle(0x616161); g.fillRect(t[0], t[1], 24, 45); g.fillStyle(0x424242); g.fillRect(t[0]+12, t[1], 12, 45); g.fillStyle(0x9e9e9e); g.fillRect(t[0]-2, t[1]-5, 28, 8); g.fillRect(t[0], t[1]-10, 6, 5); g.fillRect(t[0]+10, t[1]-10, 6, 5); g.fillRect(t[0]+20, t[1]-10, 6, 5); g.fillStyle(0x1976d2); g.beginPath(); g.moveTo(t[0]+12, t[1]-10); g.lineTo(t[0]+30, t[1]-5); g.lineTo(t[0]+12, t[1]-25); g.closePath(); g.fillPath(); g.fillStyle(0x4fc3f7); g.beginPath(); g.moveTo(t[0]+12, t[1]-15); g.lineTo(t[0]+20, t[1]-12); g.lineTo(t[0]+12, t[1]-20); g.closePath(); g.fillPath(); }); g.fillStyle(0x3e2723); g.beginPath(); g.arc(64, 104, 16, Math.PI, 0, false); g.fillPath(); g.fillRect(48, 104, 32, 12); g.fillStyle(0x212121); g.beginPath(); g.arc(64, 104, 12, Math.PI, 0, false); g.fillPath(); g.fillRect(52, 104, 24, 12); g.generateTexture('bld_keep', 128, 128); g.clear();
                g.fillStyle(0x000000, 0.4); g.fillEllipse(32, 54, 45, 22); g.fillStyle(0xf5f5f5); g.fillRect(16, 32, 32, 24); g.fillStyle(0xe0e0e0); g.fillRect(48, 32, 16, 24); g.fillStyle(0x4e342e); g.fillRect(16, 32, 2, 24); g.fillRect(31, 32, 2, 24); g.fillRect(46, 32, 2, 24); g.fillRect(62, 32, 2, 24); g.fillRect(16, 42, 32, 2); g.fillRect(48, 42, 16, 2); g.beginPath(); g.moveTo(16,32); g.lineTo(32,44); g.lineTo(34,44); g.lineTo(18,32); g.closePath(); g.fillPath(); g.beginPath(); g.moveTo(46,32); g.lineTo(32,44); g.lineTo(30,44); g.lineTo(44,32); g.closePath(); g.fillPath(); g.fillStyle(0x8d6e63); g.beginPath(); g.moveTo(6, 32); g.lineTo(48, 12); g.lineTo(66, 32); g.lineTo(16, 52); g.closePath(); g.fillPath(); g.fillStyle(0x6d4c41); g.beginPath(); g.moveTo(48, 12); g.lineTo(66, 32); g.lineTo(46, 32); g.closePath(); g.fillPath(); g.fillStyle(0x212121); g.fillRect(25, 46, 8, 10); g.generateTexture('bld_house', 64, 64); g.clear();
                g.fillStyle(0x000000, 0.4); g.fillEllipse(32, 54, 50, 25); g.fillStyle(0x9e9e9e); g.fillRect(16, 32, 32, 24); g.fillStyle(0x757575); g.fillRect(48, 32, 16, 24); g.fillStyle(0xb71c1c); g.beginPath(); g.moveTo(8, 32); g.lineTo(48, 16); g.lineTo(64, 32); g.lineTo(16, 48); g.closePath(); g.fillPath(); g.fillStyle(0x111827); g.fillRect(25, 40, 12, 16); g.fillStyle(0x4e342e); g.fillRect(42, 48, 14, 4); g.fillRect(44, 42, 2, 10); g.fillRect(52, 42, 2, 10); g.fillStyle(0xe0e0e0); g.fillRect(45, 40, 2, 12); g.fillRect(50, 38, 2, 14); g.fillStyle(0xffd700); g.fillRect(44, 46, 4, 2); g.fillRect(49, 46, 4, 2); g.generateTexture('bld_barracks', 64, 64); g.clear();

                // Blacksmith
                g.fillStyle(0x000000, 0.4); g.fillEllipse(32, 54, 45, 22); g.fillStyle(0x616161); g.fillRect(20, 20, 24, 30); g.fillStyle(0x424242); g.fillRect(44, 20, 12, 30); g.fillStyle(0x212121); g.beginPath(); g.moveTo(10, 20); g.lineTo(56, 0); g.lineTo(66, 20); g.lineTo(20, 40); g.closePath(); g.fillPath(); g.fillStyle(0xb71c1c); g.fillRect(26, 35, 12, 15); g.fillStyle(0xff5722); g.fillRect(28, 42, 8, 8); g.generateTexture('bld_blacksmith', 64, 64); g.clear();

                // Lumber Camp
                g.fillStyle(0x000000, 0.4); g.fillEllipse(32, 54, 40, 20); g.fillStyle(0x5d4037); g.fillCircle(20, 35, 8); g.fillCircle(40, 40, 8); g.fillCircle(30, 45, 8); g.fillStyle(0x3e2723); g.fillCircle(20, 35, 4); g.fillCircle(40, 40, 4); g.fillCircle(30, 45, 4); g.generateTexture('bld_lumber_camp', 64, 64); g.clear();
                
                // Mining Camp
                g.fillStyle(0x000000, 0.4); g.fillEllipse(32, 54, 40, 20); g.fillStyle(0x757575); g.beginPath(); g.moveTo(10,50); g.lineTo(32,20); g.lineTo(54,50); g.closePath(); g.fillPath(); g.fillStyle(0x424242); g.beginPath(); g.moveTo(32,20); g.lineTo(54,50); g.lineTo(32,50); g.closePath(); g.fillPath(); g.fillStyle(0x8d6e63); g.fillRect(40,30,10,2); g.fillStyle(0x9e9e9e); g.fillRect(48,28,4,6); g.generateTexture('bld_mining_camp', 64, 64); g.clear();
                
                // Mill
                g.fillStyle(0x000000, 0.4); g.fillEllipse(32, 54, 40, 20); g.fillStyle(0x8d6e63); g.fillRect(24, 20, 16, 30); g.fillStyle(0xf5f5f5); g.beginPath(); g.moveTo(32,25); g.lineTo(12,15); g.lineTo(15,35); g.closePath(); g.fillPath(); g.beginPath(); g.moveTo(32,25); g.lineTo(52,15); g.lineTo(49,35); g.closePath(); g.fillPath(); g.generateTexture('bld_mill', 64, 64); g.clear();
                
                // Storehouse
                g.fillStyle(0x000000, 0.4); g.fillEllipse(32, 54, 40, 20); g.fillStyle(0x6d4c41); g.fillRect(16, 20, 32, 28); g.fillStyle(0x5d4037); g.fillRect(20, 24, 10, 10); g.fillRect(34, 24, 10, 10); g.fillRect(20, 36, 10, 10); g.fillRect(34, 36, 10, 10); g.fillStyle(0x8d6e63); g.fillRect(20,24,10,2); g.fillRect(34,24,10,2); g.fillRect(20,36,10,2); g.fillRect(34,36,10,2); g.generateTexture('bld_storehouse', 64, 64); g.clear();

                // Bandit Camp
                g.fillStyle(0x000000, 0.4); g.fillEllipse(32, 54, 50, 25);
                g.fillStyle(0x8b0000); g.beginPath(); g.moveTo(32, 10); g.lineTo(60, 48); g.lineTo(4, 48); g.closePath(); g.fillPath();
                g.fillStyle(0x4a0000); g.beginPath(); g.moveTo(32, 10); g.lineTo(60, 48); g.lineTo(32, 48); g.closePath(); g.fillPath();
                g.fillStyle(0x111111); g.fillEllipse(32, 48, 12, 16);
                g.fillStyle(0x000000); g.fillRect(30, -5, 4, 25); g.fillStyle(0xff0000); g.beginPath(); g.moveTo(32, -5); g.lineTo(45, 0); g.lineTo(32, 5); g.closePath(); g.fillPath();
                g.generateTexture('bld_bandit_camp', 64, 64); g.clear();
                
                // Enemy Hut & Tower
                g.fillStyle(0x000000, 0.4); g.fillEllipse(32, 54, 35, 18); g.fillStyle(0x5c0000); g.beginPath(); g.moveTo(32, 20); g.lineTo(50, 50); g.lineTo(14, 50); g.closePath(); g.fillPath(); g.fillStyle(0x2a0000); g.beginPath(); g.moveTo(32, 20); g.lineTo(50, 50); g.lineTo(32, 50); g.closePath(); g.fillPath(); g.generateTexture('bld_enemy_hut', 64, 64); g.clear();
                g.fillStyle(0x000000, 0.4); g.fillEllipse(32, 110, 30, 15); g.fillStyle(0x4a0000); g.fillRect(20, 20, 24, 90); g.fillStyle(0x2a0000); g.fillRect(32, 20, 12, 90); g.fillStyle(0x111111); g.fillRect(16, 10, 32, 15); g.fillStyle(0xff0000); g.fillRect(28, 40, 4, 10); g.generateTexture('bld_enemy_tower', 64, 128); g.clear();

                // Units
                const drawUnitBase = () => { g.fillStyle(0x000000, 0.4); g.fillEllipse(16, 28, 16, 8); };
                drawUnitBase(); g.fillStyle(0x1976d2); g.fillRect(11, 14, 10, 12); g.fillStyle(0xffccaa); g.fillCircle(16, 9, 5); g.fillStyle(0x5d4037); g.fillRect(10, 14, 4, 6); g.fillStyle(0x795548); g.fillRect(20, 10, 2, 16); g.fillStyle(0x9e9e9e); g.fillRect(18, 10, 6, 3); g.generateTexture('unit_villager', 32, 32); g.clear();
                drawUnitBase(); g.fillStyle(0x9e9e9e); g.fillRect(11, 14, 10, 12); g.fillStyle(0xffccaa); g.fillCircle(16, 9, 5); g.fillStyle(0x757575); g.beginPath(); g.arc(16, 9, 5, Math.PI, 0, false); g.fillPath(); g.fillStyle(0x546e7a); g.fillCircle(12, 18, 6); g.fillStyle(0xffffff); g.fillCircle(12, 18, 2); g.fillStyle(0xe0e0e0); g.fillRect(22, 12, 2, 14); g.fillStyle(0xffd700); g.fillRect(20, 20, 6, 2); g.generateTexture('unit_militia', 32, 32); g.clear();
                drawUnitBase(); g.fillStyle(0x1976d2); g.fillRect(12, 14, 8, 12); g.fillStyle(0xffccaa); g.fillCircle(16, 9, 4); g.fillStyle(0x8d6e63); g.beginPath(); g.moveTo(22, 8); g.lineTo(26, 16); g.lineTo(22, 24); g.strokePath(); g.generateTexture('unit_archer_player', 32, 32); g.clear();

                // Enemies
                drawUnitBase(); g.fillStyle(0x212121); g.fillRect(10, 14, 12, 12); g.fillStyle(0xb71c1c); g.fillRect(10, 14, 12, 4); g.fillStyle(0xffccaa); g.fillCircle(16, 9, 5); g.fillStyle(0x212121); g.fillRect(11, 6, 10, 4); g.fillStyle(0x757575); g.fillRect(20, 12, 4, 14); g.beginPath(); g.moveTo(18,12); g.lineTo(26,12); g.lineTo(24,8); g.closePath(); g.fillPath(); g.generateTexture('unit_bandit', 32, 32); g.clear();
                drawUnitBase(); g.fillStyle(0x8b0000); g.fillRect(12, 16, 8, 10); g.fillStyle(0xffccaa); g.fillCircle(16, 11, 4); g.fillStyle(0x212121); g.fillRect(18, 14, 2, 10); g.generateTexture('unit_raider', 32, 32); g.clear();
                drawUnitBase(); g.fillStyle(0x3e2723); g.fillRect(8, 10, 16, 16); g.fillStyle(0xffccaa); g.fillCircle(16, 5, 6); g.fillStyle(0x757575); g.fillRect(24, 8, 6, 18); g.generateTexture('unit_brute', 32, 32); g.clear();
                drawUnitBase(); g.fillStyle(0x1b5e20); g.fillRect(12, 14, 8, 12); g.fillStyle(0xffccaa); g.fillCircle(16, 9, 4); g.fillStyle(0x8d6e63); g.beginPath(); g.moveTo(22, 8); g.lineTo(26, 16); g.lineTo(22, 24); g.strokePath(); g.generateTexture('unit_archer', 32, 32); g.clear();
                g.fillStyle(0x000000, 0.4); g.fillEllipse(32, 54, 20, 10); g.fillStyle(0x4e342e); g.fillRect(16, 32, 32, 16); g.fillStyle(0x212121); g.fillCircle(16, 48, 8); g.fillCircle(48, 48, 8); g.fillStyle(0x757575); g.fillRect(24, 24, 16, 8); g.generateTexture('unit_siege', 64, 64); g.clear();
                g.fillStyle(0x000000, 0.5); g.fillEllipse(32, 54, 30, 15); g.fillStyle(0x111111); g.fillRect(16, 16, 32, 32); g.fillStyle(0xffd700); g.fillRect(16, 16, 32, 6); g.fillStyle(0xffccaa); g.fillCircle(32, 8, 10); g.fillStyle(0x000000); g.fillRect(26, 4, 12, 4); g.fillStyle(0xb71c1c); g.fillRect(48, 10, 8, 40); g.generateTexture('unit_boss', 64, 64); g.clear();

                // Items
                g.fillStyle(0x000000, 0.4); g.fillEllipse(16, 28, 12, 6); g.fillStyle(0xff1744); g.fillCircle(16, 20, 6); g.fillStyle(0xe0e0e0); g.fillRect(14, 10, 4, 6); g.generateTexture('item_potion', 32, 32); g.clear();
                g.fillStyle(0x000000, 0.4); g.fillEllipse(16, 28, 12, 6); g.fillStyle(0x311b92); g.fillRect(10, 10, 12, 14); g.fillStyle(0xffd700); g.fillRect(16, 10, 2, 14); g.generateTexture('item_tome', 32, 32); g.clear();

                // Scaffolding texture
                g.lineStyle(2, 0x8d6e63, 1.0);
                g.strokeRect(2, 2, 60, 60);
                g.beginPath();
                g.moveTo(2, 2); g.lineTo(62, 62);
                g.moveTo(62, 2); g.lineTo(2, 62);
                g.moveTo(2, 32); g.lineTo(62, 32);
                g.moveTo(32, 2); g.lineTo(32, 62);
                g.strokePath();
                g.generateTexture('bld_scaffolding', 64, 64);
                g.clear();

                // Dynamic light halo
                let canvas = this.textures.createCanvas('light_halo', 128, 64);
                let ctx = canvas.context;
                let grad = ctx.createRadialGradient(64, 32, 0, 64, 32, 64);
                grad.addColorStop(0, 'rgba(255, 200, 100, 1.0)');
                grad.addColorStop(0.3, 'rgba(255, 150, 50, 0.5)');
                grad.addColorStop(0.7, 'rgba(255, 100, 30, 0.15)');
                grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
                ctx.fillStyle = grad;
                ctx.fillRect(0, 0, 128, 64);
                // bld_cage texture
                g.lineStyle(2, 0x8d6e63, 1.0);
                g.strokeRect(8, 8, 48, 48);
                for (let i = 16; i < 48; i += 8) {
                    g.beginPath(); g.moveTo(i, 8); g.lineTo(i, 56); g.strokePath();
                }
                g.generateTexture('bld_cage', 64, 64);
                g.clear();

                // bld_shrine texture
                g.fillStyle(0x78909c); g.fillRect(16, 16, 32, 40);
                g.fillStyle(0xffd700); g.fillCircle(32, 28, 6);
                g.fillStyle(0x455a64); g.fillRect(10, 48, 44, 16);
                g.generateTexture('bld_shrine', 64, 64);
                g.clear();

                // Load real sprite textures (overwrite vectors on load success)
                this.load.image('tile_grass', 'assets/tiles/grass1.png');
                this.load.image('tile_grass_var', 'assets/tiles/grass2.png');
                this.load.image('tile_grass_flower', 'assets/tiles/grass3.png');
                this.load.image('tile_dirt', 'assets/tiles/dirt1.png');
                
                this.load.image('env_tree', 'assets/tiles/forest.png');
                this.load.image('env_gold', 'assets/resources/gold.png');
                this.load.image('env_stone', 'assets/resources/stone.png');
                this.load.image('env_berry', 'assets/resources/food.png');
                
                this.load.image('bld_keep', 'assets/buildings/keep.png');
                this.load.image('bld_house', 'assets/buildings/house.png');
                this.load.image('bld_barracks', 'assets/buildings/barracks.png');
                this.load.image('bld_farm', 'assets/buildings/farm.png');
                this.load.image('bld_tower', 'assets/buildings/tower.png');
                this.load.image('bld_blacksmith', 'assets/buildings/blacksmith.png');
                this.load.image('bld_lumber_camp', 'assets/buildings/lumber.png');
                this.load.image('bld_mining_camp', 'assets/buildings/mining.png');
                this.load.image('bld_mill', 'assets/buildings/mill.png');
                this.load.image('bld_storehouse', 'assets/buildings/market.png');
                
                this.load.image('unit_villager', 'assets/units/villager.png');
                this.load.image('unit_militia', 'assets/units/spearman.png');
                this.load.image('unit_archer_player', 'assets/units/archer.png');
                this.load.image('unit_archer', 'assets/units/enemyArcher.png');

                this.load.image('unit_bandit', 'assets/units/swordsman.png');
                this.load.image('unit_raider', 'assets/units/raider.png');
                // Brute stays on the generated fallback texture above so preload never hits a missing file.
                this.load.image('unit_siege', 'assets/units/ram.png');
                this.load.image('unit_boss', 'assets/units/knight.png');

                window.gameInstance = this.scene.get('MainGame');
            }
            create() { this.scene.start('MainGame'); }
        }

        class MainGame extends Phaser.Scene {
            constructor() { super('MainGame'); }

            create() {
                window.gameInstance = this;
                this.terrainSprites = [];
                mapRNG = createSeededRNG(GameState.currentMap.seed);
                this.generateTerrain(); 
                
                this.cameras.main.setZoom(1);
                const centerIso = cartToIso(GRID_SIZE/2, GRID_SIZE/2);
                this.cameras.main.centerOn(centerIso.x, centerIso.y);

                this.setupInputHandling();
                
                this.ghostBuilding = this.add.sprite(0, 0, 'bld_house').setOrigin(0.5, 0.8).setAlpha(0.6).setVisible(false);
                this.ghostBuilding.depth = 10000; 
                this.ghostValid = false;
                
                this.rallyGraphics = this.add.graphics();
                
                GameState.fogGrid = [];
                this.fogGraphics = this.add.graphics();
                this.fogGraphics.depth = 20000;

                // Ambient lighting overlay
                this.ambientOverlay = this.add.rectangle(centerIso.x, centerIso.y, GRID_SIZE * TILE_W * 2, GRID_SIZE * TILE_H * 2, 0x111126).setOrigin(0.5);
                this.ambientOverlay.depth = 15000;
                this.ambientOverlay.setBlendMode(Phaser.BlendModes.MULTIPLY);
                this.ambientOverlay.setAlpha(0);

                window.showMainMenu();
            }

            getEntityById(id) {
                return GameState.entities.find(e => e.id === id);
            }

            isPointerActuallyOverUI(pointer) {
                const x = pointer && pointer.event ? pointer.event.clientX : pointer.x;
                const y = pointer && pointer.event ? pointer.event.clientY : pointer.y;
                if (x === undefined || y === undefined) return false;
                const elements = document.elementsFromPoint(x, y);
                for (const el of elements) {
                    if (!el) continue;

                    if (el.tagName === 'CANVAS' || el.id === 'game-container') continue;

                    const style = window.getComputedStyle(el);
                    if (style.display === 'none' || style.visibility === 'hidden' || style.pointerEvents === 'none') continue;

                    const overlay = el.closest('.full-overlay');
                    if (overlay && window.getComputedStyle(overlay).display !== 'none') return true;

                    if (el.closest('#top-bar')) return true;
                    if (el.closest('.hud-panel')) return true;
                    if (el.closest('#minimap-container')) return true;
                    if (el.closest('button,input,select,textarea,a')) return true;
                }
                return false;
            }

            // --- OBJECTIVE MANAGER & ENEMY BASE ---
            initObjectives() {
                document.getElementById('boss-ui').style.display = 'none';
                if(GameState.currentMode.id === 'skirmish') {
                    let campTile = this.getValidEdgeTile();
                    this.generateEnemyBase(campTile.x, campTile.y);
                } else if (GameState.currentMode.id === 'adventure') {
                    if (GameState.currentMission === 'mission_2') {
                        new RTSBuilding(this, 35, 15, 'cage', 'enemy', 1, 1, 150);
                        new RTSUnit(this, 34, 16, 'bandit', 'enemy');
                        new RTSUnit(this, 36, 14, 'bandit', 'enemy');
                    } else if (GameState.currentMission === 'mission_3') {
                        let spots = [{x: 10, y: 15}, {x: 40, y: 12}, {x: 25, y: 38}];
                        spots.forEach((spot, idx) => {
                            new RTSBuilding(this, spot.x, spot.y, 'enemy_hut', 'enemy', 1, 1, 300);
                            new RTSUnit(this, spot.x + 1, spot.y + 1, 'bandit', 'enemy');
                        });
                        new RTSBuilding(this, 25, 20, 'shrine', 'enemy', 1, 1, 200);
                        new RTSUnit(this, 24, 21, 'bandit', 'enemy');
                        new RTSUnit(this, 26, 19, 'bandit', 'enemy');
                    } else if (GameState.currentMission === 'mission_4') {
                        let campTile = { x: 38, y: 38 };
                        new RTSBuilding(this, campTile.x, campTile.y, 'keep', 'enemy', 3, 3, 2000);
                        new RTSBuilding(this, campTile.x - 2, campTile.y, 'enemy_tower', 'enemy', 1, 1, 700);
                        new RTSBuilding(this, campTile.x, campTile.y - 2, 'enemy_tower', 'enemy', 1, 1, 700);
                        new RTSBuilding(this, campTile.x - 3, campTile.y - 3, 'enemy_hut', 'enemy', 1, 1, 400);
                        new RTSBuilding(this, campTile.x - 1, campTile.y - 3, 'enemy_hut', 'enemy', 1, 1, 400);
                        new RTSUnit(this, campTile.x - 2, campTile.y - 2, 'boss', 'enemy');
                    }
                }
                this.updateObjectiveUI();
                this.triggerMissionIntro();
            }
            
            generateEnemyBase(cx, cy) {
                new RTSBuilding(this, cx, cy, 'bandit_camp', 'enemy', 2, 2, 1500);
                
                let hutSpots = [{x:cx-2, y:cy-2}, {x:cx+3, y:cy-2}, {x:cx-2, y:cy+3}, {x:cx+3, y:cy+3}];
                for(let i=0; i<3; i++) {
                    if(this.canUnitStandOnTile(hutSpots[i].x, hutSpots[i].y)) {
                        new RTSBuilding(this, hutSpots[i].x, hutSpots[i].y, 'enemy_hut', 'enemy', 1, 1, 400);
                    }
                }
                
                if(this.canUnitStandOnTile(cx, cy+4)) new RTSBuilding(this, cx, cy+4, 'enemy_tower', 'enemy', 1, 1, 600);
                
                for(let i=0; i<4; i++) {
                    let tx = Phaser.Math.Clamp(cx + Math.floor(Math.random()*5)-2, 0, GRID_SIZE-1);
                    let ty = Phaser.Math.Clamp(cy + Math.floor(Math.random()*5)-2, 0, GRID_SIZE-1);
                    new RTSUnit(this, tx, ty, 'bandit', 'enemy');
                }
            }

            getEnemyBaseStrength() {
                let camp = GameState.entities.find(e => e.type === 'bandit_camp' && !e.isDead);
                let huts = GameState.entities.filter(e => e.type === 'enemy_hut' && !e.isDead).length;
                if(!camp) return 0;
                return 1 + huts; 
            }

            updateEnemyBaseAI(time, delta) {
                let state = GameState.objectiveState;
                let camp = GameState.entities.find(e => (e.type === 'bandit_camp' || e.type === 'keep') && e.faction === 'enemy' && !e.isDead);
                if(!camp) return;
                
                let strength = this.getEnemyBaseStrength();
                let spawnInterval = 45 - (strength * 2); 
                if (GameState.timeElapsed > (state.campSpawns + 1) * spawnInterval) {
                    state.campSpawns++;
                    let raidSize = 2 + Math.floor(strength / 2) + Math.floor(state.campSpawns / 3);
                    let comp = [];
                    for(let i=0; i<raidSize; i++) {
                        let roll = Math.random();
                        if(roll < 0.4) comp.push('bandit');
                        else if(roll < 0.7) comp.push('raider');
                        else comp.push('archer');
                    }
                    this.spawnEnemyGroup(comp, {x: camp.cartX, y: camp.cartY});
                    this.showFloatingText(camp.cartX, camp.cartY, "Raid Sent!", "#ff0000");
                    VoiceManager.speak("Warning, the enemy has dispatched a raid!");
                }

                // AI Outpost Rebuilding: Every 90 seconds, reconstruct destroyed outer defenses
                if (!state.lastRebuildTime) state.lastRebuildTime = 0;
                if (time > state.lastRebuildTime + 90000) {
                    state.lastRebuildTime = time;
                    let huts = GameState.entities.filter(e => e.type === 'enemy_hut' && e.faction === 'enemy' && !e.isDead).length;
                    let towers = GameState.entities.filter(e => e.type === 'enemy_tower' && e.faction === 'enemy' && !e.isDead).length;
                    
                    if (huts < 3) {
                        let rx = camp.cartX + (Math.random() < 0.5 ? -2 : 3);
                        let ry = camp.cartY + (Math.random() < 0.5 ? -2 : 3);
                        if (this.canUnitStandOnTile(rx, ry)) {
                            new RTSBuilding(this, rx, ry, 'enemy_hut', 'enemy', 1, 1, 400);
                            this.showFloatingText(rx, ry, "AI Rebuilt Hut", "#ff5555");
                            VoiceManager.speak("The enemy is rebuilding their defenses.");
                        }
                    } else if (towers < 1) {
                        let rx = camp.cartX;
                        let ry = camp.cartY + 4;
                        if (this.canUnitStandOnTile(rx, ry)) {
                            new RTSBuilding(this, rx, ry, 'enemy_tower', 'enemy', 1, 1, 600);
                            this.showFloatingText(rx, ry, "AI Rebuilt Tower", "#ff5555");
                            VoiceManager.speak("The enemy is rebuilding their defense tower.");
                        }
                    }
                }
            }

            updateObjectives(delta) {
                if(GameState.gameOver || GameState.isPaused || GameState.isMenu) return;
                GameState.timeElapsed += delta / 1000;
                
                let mode = GameState.currentMode.id;
                let state = GameState.objectiveState;
                let time = GameState.timeElapsed;

                if (mode === 'survival') {
                    let nextMilestone = null;
                    if(time < 120) { nextMilestone = { t: 120, name: "Scout Attack", comp: ['bandit','bandit'] }; }
                    else if(time < 240) { nextMilestone = { t: 240, name: "Raider Attack", comp: ['bandit','raider','raider','bandit'] }; }
                    else if(time < 360) { nextMilestone = { t: 360, name: "Heavy Attack", comp: ['brute','bandit','bandit','archer','archer'] }; }
                    else if(time < 480) { nextMilestone = { t: 480, name: "Siege Attack", comp: ['siege','raider','raider','brute','archer'] }; }
                    else if(time < 600) { nextMilestone = { t: 600, name: "Final Assault", comp: ['boss','brute','siege','archer','raider','bandit','bandit'] }; }

                    if (nextMilestone) {
                        this.setObjectiveText("Survive the onslaught (10:00 limit)", `Next Wave in: ${formatTime(nextMilestone.t - time)}`);
                        if(time >= nextMilestone.t - 5 && !state.wavesSpawned.includes(nextMilestone.t)) {
                            state.wavesSpawned.push(nextMilestone.t);
                            this.prepareEnemyWave(nextMilestone.name, nextMilestone.comp);
                        }
                    } else {
                        let bossExists = GameState.entities.some(e => e.type === 'boss' && !e.isDead);
                        if(bossExists) this.setObjectiveText("Slay the Warlord!", "Defeat the boss to win!");
                        else triggerGameOver(true, "You survived the 10-minute onslaught and defeated the Warlord!");
                    }
                } 
                else if (mode === 'skirmish') {
                    let camp = GameState.entities.find(e => e.type === 'bandit_camp' && !e.isDead);
                    let boss = GameState.entities.find(e => e.type === 'boss' && !e.isDead);
                    
                    if (!camp && !boss && !state.bossTriggered) {
                        triggerGameOver(true, "The Bandit Threat is eliminated!");
                    } else if (camp && !state.bossTriggered) {
                        let hpPct = Math.round((camp.hp / camp.maxHp) * 100);
                        this.setObjectiveText("Destroy the Bandit Camp", `Camp Integrity: ${hpPct}%`);
                        
                        if (camp.hp <= camp.maxHp * 0.3) {
                            state.bossTriggered = true;
                            this.spawnEnemyGroup(['boss', 'brute', 'archer'], {x: camp.cartX, y: camp.cartY});
                            this.showFloatingText(camp.cartX, camp.cartY, "THE WARLORD APPEARS!", "#ff00ff");
                        }
                        
                        this.updateEnemyBaseAI(time, delta);
                    } else if (state.bossTriggered) {
                        if (!boss) {
                            triggerGameOver(true, "The Bandit Warlord has been slain!");
                        } else {
                            this.setObjectiveText("Defeat the Warlord", "The Warlord is attacking!");
                        }
                    }
                }
                else if (mode === 'adventure') {
                    let houses = GameState.entities.filter(e => e.type === 'house' && e.faction === 'player' && !e.isDead && !e.isFoundation).length;
                    let militia = GameState.entities.filter(e => e.type === 'militia' && e.faction === 'player' && !e.isDead).length;
                    let barracks = GameState.entities.filter(e => e.type === 'barracks' && e.faction === 'player' && !e.isDead && !e.isFoundation).length;

                    if (GameState.currentMission === 'mission_1') {
                        if (state.missionStep === 1) {
                            this.setObjectiveText("Defend the Duchy", `Build 2 Houses (${Math.min(houses, 2)}/2)`);
                            if (houses >= 2) state.missionStep = 2;
                        } else if (state.missionStep === 2) {
                            this.setObjectiveText("Defend the Duchy", `Train 3 Militia (${Math.min(militia, 3)}/3)`);
                            if (militia >= 3) state.missionStep = 3;
                        } else if (state.missionStep === 3) {
                            this.setObjectiveText("Defend the Duchy", "Prepare for imminent attack!");
                            if (!state.wavesSpawned.includes('adv_raid')) {
                                state.wavesSpawned.push('adv_raid');
                                this.prepareEnemyWave("QUEST RAID", ['bandit','bandit','raider','raider','brute']);
                            } else {
                                let enemies = GameState.entities.filter(e => e.faction === 'enemy' && !e.isDead).length;
                                if (enemies === 0 && time > 10) triggerGameOver(true, "Mission 1 Complete! The Duchy is safe.");
                            }
                        }
                    } else if (GameState.currentMission === 'mission_2') {
                        if (state.missionStep === 1) {
                            this.setObjectiveText("The Warlord Appears", `Build a Barracks (${Math.min(barracks, 1)}/1)`);
                            if (barracks >= 1) state.missionStep = 2;
                        } else if (state.missionStep === 2) {
                            this.setObjectiveText("The Warlord Appears", `Train 5 Militia (${Math.min(militia, 5)}/5)`);
                            if (militia >= 5) state.missionStep = 3;
                        } else if (state.missionStep === 3) {
                            this.setObjectiveText("The Warlord Appears", "Defeat the Warlord!");
                            if (!state.wavesSpawned.includes('boss_spawn')) {
                                state.wavesSpawned.push('boss_spawn');
                                this.prepareEnemyWave("WARLORD ARRIVES", ['boss', 'brute', 'brute', 'archer', 'archer']);
                            } else {
                                let boss = GameState.entities.find(e => e.type === 'boss' && !e.isDead);
                                if (!boss && time > 10) triggerGameOver(true, "Mission 2 Complete! Warlord Defeated.");
                            }
                        }
                    } else if (GameState.currentMission === 'mission_3') {
                        let keeps = GameState.entities.filter(e => e.type === 'keep' && e.faction === 'player' && !e.isDead && !e.isFoundation).length;
                        let enemyHuts = GameState.entities.filter(e => e.type === 'enemy_hut' && e.faction === 'enemy' && !e.isDead).length;
                        
                        if (state.missionStep === 1) {
                            this.setObjectiveText("Rebuild the Outpost", `Build a Keep (${Math.min(keeps, 1)}/1)`);
                            if (keeps >= 1) state.missionStep = 2;
                        } else if (state.missionStep === 2) {
                            this.setObjectiveText("Clear the Forest", `Destroy Enemy Huts (${Math.max(0, 3 - enemyHuts)}/3)`);
                            if (enemyHuts === 0 && time > 10) {
                                triggerGameOver(true, "Mission 3 Complete! The forest is cleared.");
                            }
                        }
                    } else if (GameState.currentMission === 'mission_4') {
                        let blacksmiths = GameState.entities.filter(e => e.type === 'blacksmith' && e.faction === 'player' && !e.isDead && !e.isFoundation).length;
                        let enemyKeep = GameState.entities.find(e => e.type === 'keep' && e.faction === 'enemy' && !e.isDead);
                        let techUpgraded = GameState.completedResearch.includes('forged_blades') || GameState.completedResearch.includes('padded_armor') || GameState.completedResearch.includes('bodkin_arrows');
                        
                        if (state.missionStep === 1) {
                            this.setObjectiveText("Prepare the Siege", `Build a Blacksmith (${Math.min(blacksmiths, 1)}/1)`);
                            if (blacksmiths >= 1) state.missionStep = 2;
                        } else if (state.missionStep === 2) {
                            this.setObjectiveText("Prepare the Siege", `Research an upgrade at Blacksmith (${techUpgraded ? '1' : '0'}/1)`);
                            if (techUpgraded) state.missionStep = 3;
                        } else if (state.missionStep === 3) {
                            this.setObjectiveText("Lay Siege", `Destroy the Bandit Keep!`);
                            if (!enemyKeep && time > 10) {
                                triggerGameOver(true, "Campaign Complete! You have crushed the Bandit fortress and won the war!");
                            }
                        }
                    }
                }
                else if (mode === 'sandbox') {
                    this.setObjectiveText("Sandbox Mode", "Build, expand, and experiment freely.");
                }
            }

            setObjectiveText(objTitle, progressText) {
                document.getElementById('obj-mode').innerText = GameState.currentMode.name;
                document.getElementById('obj-text').innerText = objTitle;
                document.getElementById('obj-progress').innerText = progressText;
            }

            updateObjectiveUI() {
                let time = GameState.timeElapsed || 0;
                document.getElementById('obj-mode').innerText = GameState.currentMode.name;
                if(GameState.currentMode.id === 'sandbox') {
                    this.setObjectiveText("Sandbox Mode", "Build, expand, and experiment freely.");
                } else {
                    document.getElementById('obj-text').innerText = "Resuming Objective...";
                }
            }

            updateBossUI(boss) {
                let ui = document.getElementById('boss-ui');
                let fill = document.getElementById('boss-hp-fill');
                if (boss && !boss.isDead) {
                    ui.style.display = 'flex';
                    let pct = Math.max(0, boss.hp / boss.maxHp) * 100;
                    fill.style.width = pct + '%';
                } else {
                    ui.style.display = 'none';
                }
            }

            prepareEnemyWave(name, compArray) {
                if(GameState.gameOver || GameState.isPaused || GameState.isMenu) return;
                let toast = document.getElementById('wave-toast');
                toast.innerText = `⚔️ ${name} INCOMING! ⚔️`;
                toast.style.display = 'block'; toast.style.opacity = '1';
                
                this.time.delayedCall(5000, () => {
                    toast.style.opacity = '0';
                    setTimeout(() => toast.style.display = 'none', 500);
                    let spawnOrigin = this.getValidEdgeTile();
                    this.spawnEnemyGroup(compArray, spawnOrigin);
                    this.cameras.main.shake(200, 0.005); 
                });
            }

            commandEnemyAssault(enemy) {
                let keep = this.getPlayerKeep();
                if (keep) {
                    enemy.commandAttackMove({x: keep.cartX, y: keep.cartY});
                } else {
                    let targets = GameState.entities.filter(e => e.faction === 'player' && !e.isDead);
                    if (targets.length > 0) {
                        let nearest = targets.sort((a,b) => Phaser.Math.Distance.Between(enemy.cartX, enemy.cartY, a.cartX, a.cartY) - Phaser.Math.Distance.Between(enemy.cartX, enemy.cartY, b.cartX, b.cartY))[0];
                        enemy.commandAttackMove({x: nearest.cartX, y: nearest.cartY});
                    }
                }
            }

            commandEnemyGroupAssault(enemies) {
                enemies.forEach(e => this.commandEnemyAssault(e));
            }

            spawnEnemyGroup(compArray, origin) {
                if(GameState.gameOver || GameState.isPaused || GameState.isMenu) return;
                let group = [];
                compArray.forEach(type => {
                    let tx = Phaser.Math.Clamp(origin.x + Math.floor(Math.random()*5)-2, 0, GRID_SIZE-1);
                    let ty = Phaser.Math.Clamp(origin.y + Math.floor(Math.random()*5)-2, 0, GRID_SIZE-1);
                    let u = new RTSUnit(this, tx, ty, type, 'enemy');
                    group.push(u);
                });
                this.commandEnemyGroupAssault(group);
            }

            getPlayerKeep() {
                return GameState.entities.find(e => e.faction === 'player' && e.type === 'keep' && !e.isDead);
            }

            getValidEdgeTile() {
                let edges = [];
                for(let i=0; i<GRID_SIZE; i++) {
                    if(GameState.gridMap[i][0] !== 2) edges.push({x:i, y:0});
                    if(GameState.gridMap[i][GRID_SIZE-1] !== 2) edges.push({x:i, y:GRID_SIZE-1});
                    if(GameState.gridMap[0][i] !== 2) edges.push({x:0, y:i});
                    if(GameState.gridMap[GRID_SIZE-1][i] !== 2) edges.push({x:GRID_SIZE-1, y:i});
                }
                return edges[Math.floor(Math.random() * edges.length)] || {x:0, y:0};
            }

            generateTerrain() {
                this.terrainSprites.forEach(s => s.destroy());
                this.terrainSprites = [];
                GameState.gridMap = [];
                
                let mapDef = GameState.currentMap;
                
                for(let x=0; x<GRID_SIZE; x++) {
                    GameState.gridMap[x] = [];
                    for(let y=0; y<GRID_SIZE; y++) {
                        let isDirt = (Math.sin(x*mapDef.dirtFreq) + Math.cos(y*mapDef.dirtFreq)) > 0.6;
                        GameState.gridMap[x][y] = 0; 
                        
                        let tileType = 'tile_grass';
                        if (isDirt) tileType = 'tile_dirt';
                        else {
                            let randGrass = mapRNG(); 
                            if(randGrass < 0.1) tileType = 'tile_grass_var';
                            else if(randGrass < 0.15) tileType = 'tile_grass_flower';
                        }
                        
                        let iso = cartToIso(x, y);
                        let tile = this.add.image(iso.x, iso.y, tileType).setOrigin(0.5, 0);
                        tile.depth = x + y - 100;
                        this.terrainSprites.push(tile);
                        
                        if(!isDirt && mapRNG() < 0.05) { 
                            let stone = this.add.image(iso.x, iso.y + 10, 'env_stone').setOrigin(0.5, 0.5);
                            stone.depth = x + y - 99;
                            this.terrainSprites.push(stone);
                        }
                    }
                }
            }

            spawnInitialResources() {
                let mapDef = GameState.currentMap;
                for(let x=0; x<GRID_SIZE; x++) {
                    for(let y=0; y<GRID_SIZE; y++) {
                        let isDirt = (Math.sin(x*mapDef.dirtFreq) + Math.cos(y*mapDef.dirtFreq)) > 0.6;
                        if(!isDirt) {
                            let rand = mapRNG(); 
                            if(rand < mapDef.trees) new ResourceNode(this, x, y, 'tree');
                            else if(rand < mapDef.trees + mapDef.berries) new ResourceNode(this, x, y, 'berry');
                        } else {
                            if(mapRNG() < mapDef.gold) new ResourceNode(this, x, y, 'gold');
                        }
                    }
                }
            }

            placeStartingUnit(type, preferredX, preferredY) {
                for(let r=0; r<10; r++) {
                    for(let i=-r; i<=r; i++) {
                        for(let j=-r; j<=r; j++) {
                            if(Math.abs(i)===r || Math.abs(j)===r) {
                                let tx = preferredX + i; let ty = preferredY + j;
                                if(tx >= 0 && tx < GRID_SIZE && ty >= 0 && ty < GRID_SIZE) {
                                    if(GameState.gridMap[tx][ty] !== 2) {
                                        let occupied = GameState.entities.some(e => !e.isDead && e.occupiesTile(tx, ty));
                                        if(!occupied) {
                                            new RTSUnit(this, tx, ty, type, 'player');
                                            return;
                                        }
                                    }
                                }
                            }
                        }
                    }
                }
            }

            verifyStartingUnits(cx, cy) {
                let villagers = GameState.entities.filter(e => e.faction === 'player' && e.type === 'villager' && !e.isDead).length;
                let militia = GameState.entities.filter(e => e.faction === 'player' && e.type === 'militia' && !e.isDead).length;
                
                while(villagers < 3) { this.placeStartingUnit('villager', cx, cy + 5); villagers++; }
                while(militia < 1) { this.placeStartingUnit('militia', cx + 3, cy + 5); militia++; }
                recalculatePopulation();
            }

            buildSettlement() {
                let cx = Math.floor(GRID_SIZE/2); let cy = Math.floor(GRID_SIZE/2);
                for(let i=-6; i<=6; i++){
                    for(let j=-6; j<=6; j++){
                        let e = GameState.entities.find(ent => ent.cartX===cx+i && ent.cartY===cy+j);
                        if(e) e.die();
                    }
                }
                new RTSBuilding(this, cx, cy, 'keep', 'player', 3, 3, 2000);
                new RTSBuilding(this, cx - 4, cy + 2, 'house', 'player', 1, 1, 300);
                
                this.placeStartingUnit('villager', cx - 2, cy + 4);
                this.placeStartingUnit('villager', cx, cy + 4);
                this.placeStartingUnit('villager', cx + 2, cy + 4); 
                this.placeStartingUnit('militia', cx + 4, cy + 4);

                this.verifyStartingUnits(cx, cy);
            }

            getBuildDuration(type) {
                const times = { house: 12, farm: 10, wall: 6, barracks: 18, tower: 20, blacksmith: 22, keep: 30, lumber_camp: 14, mill: 14, mining_camp: 14, storehouse: 18 };
                return times[type] || 15;
            }

            startBuildingCmd(type) {
                if(GameState.isMenu || GameState.isPaused) return;
                GameState.buildingMode = type;
                GameState.commandMode = null;
                this.ghostBuilding.setTexture('bld_' + type);
                this.ghostBuilding.setVisible(true);
                document.getElementById('build-toast').style.display = 'block';
            }
            
            startAgeUp() {
                let nextAge = GameState.currentAge + 1;
                let cost = AGE_COSTS[nextAge];
                if (!cost) return;
                
                if (GameState.resources.food < cost.food || GameState.resources.wood < (cost.wood||0) || GameState.resources.gold < (cost.gold||0)) {
                    showResourceWarning(); return;
                }
                
                GameState.resources.food -= (cost.food||0);
                GameState.resources.wood -= (cost.wood||0);
                GameState.resources.gold -= (cost.gold||0);
                
                let keep = this.getPlayerKeep();
                if(keep) {
                    let tTime = nextAge === 2 ? 30 : 60;
                    keep.trainingQueue.push({ type: 'age_up', timeRemaining: tTime, maxTime: tTime, ageTarget: nextAge });
                    showSysToast("Advancing to " + AGE_NAMES[nextAge]);
                    this.updateUIContext();
                }
            }

            completeAgeUp() {
                GameState.currentAge++;
                showSysToast("Reached " + AGE_NAMES[GameState.currentAge] + "!");
                updateUIGlobals();
                this.updateUIContext();
            }

            addTrainingToQueue(unitType) {
                if(GameState.isMenu || GameState.isPaused) return;
                let bld = GameState.selectedEntities[0];
                if(!bld || bld.isDead || bld.isFoundation || bld.faction !== 'player') return;
                
                let cost = TRAIN_COSTS[unitType];
                let totalPop = GameState.resources.pop + (GameState.resources.popReserved || 0);
                
                if(totalPop >= GameState.resources.maxPop) { showSysToast("Population limit reached."); return; }
                if(GameState.resources.food < (cost.food||0) || GameState.resources.gold < (cost.gold||0)) { showResourceWarning(); return; }
                
                GameState.resources.food -= (cost.food||0);
                GameState.resources.gold -= (cost.gold||0);
                
                let trainTime = (unitType === 'villager') ? 8 : (unitType === 'militia' ? 10 : 12);
                bld.trainingQueue.push({ type: unitType, timeRemaining: trainTime, maxTime: trainTime });
                
                GameState.resources.popReserved = (GameState.resources.popReserved || 0) + 1;
                showSysToast(unitType.toUpperCase() + " training started");
                this.updateUIContext();
            }

            addResearchToQueue(resType) {
                if(GameState.isMenu || GameState.isPaused) return;
                let bld = GameState.selectedEntities[0];
                if(!bld || bld.isDead || bld.isFoundation || bld.faction !== 'player') return;
                
                let cost = RESEARCH_COSTS[resType];
                if(GameState.resources.food < (cost.food||0) || GameState.resources.gold < (cost.gold||0) || GameState.resources.wood < (cost.wood||0)) { 
                    showResourceWarning(); return; 
                }
                
                GameState.resources.food -= (cost.food||0);
                GameState.resources.gold -= (cost.gold||0);
                GameState.resources.wood -= (cost.wood||0);
                
                let tTime = 25;
                bld.trainingQueue.push({ type: 'research_' + resType, timeRemaining: tTime, maxTime: tTime });
                showSysToast("Research started");
                this.updateUIContext();
            }
            
            applyResearch(rId) {
                if (rId === 'forged_blades') GameState.matchUpgrades.weapon = true;
                if (rId === 'padded_armor') GameState.matchUpgrades.armor = true;
                if (rId === 'bodkin_arrows') GameState.matchUpgrades.bodkin = true;

                GameState.entities.forEach(e => {
                    if(e.faction === 'player') {
                        if (rId === 'forged_blades' && (e.type === 'militia' || e.type === 'archer')) e.attackDmg += 3;
                        if (rId === 'padded_armor' && (e.type === 'militia' || e.type === 'archer')) { e.maxHp += 15; e.hp += 15; }
                        if (rId === 'bodkin_arrows' && e.type === 'archer') e.attackRange += 1;
                    }
                });
                this.updateUIContext();
            }

            cancelCurrentTraining() {
                let bld = GameState.selectedEntities[0];
                if(!bld || !bld.trainingQueue || bld.trainingQueue.length === 0) return;
                let firstItem = bld.trainingQueue.shift(); 
                if(!firstItem.type.startsWith('research_') && firstItem.type !== 'age_up') {
                    let cost = TRAIN_COSTS[firstItem.type];
                    GameState.resources.food += Math.floor((cost.food || 0) * 0.75);
                    GameState.resources.gold += Math.floor((cost.gold || 0) * 0.75);
                    GameState.resources.popReserved--;
                }
                this.updateUIContext();
            }
            
            cancelLastQueuedTraining() {
                let bld = GameState.selectedEntities[0];
                if(!bld || !bld.trainingQueue || bld.trainingQueue.length <= 1) return;
                let lastItem = bld.trainingQueue.pop(); 
                if(!lastItem.type.startsWith('research_') && lastItem.type !== 'age_up') {
                    let cost = TRAIN_COSTS[lastItem.type];
                    GameState.resources.food += Math.floor((cost.food || 0) * 0.75);
                    GameState.resources.gold += Math.floor((cost.gold || 0) * 0.75);
                    GameState.resources.popReserved--;
                }
                this.updateUIContext();
            }

            // --- JOB STATE MACHINE & FORMATIONS ---
            canUnitStandOnTile(x, y, ignoreUnit = null) {
                if (x < 0 || x >= GRID_SIZE || y < 0 || y >= GRID_SIZE) return false;
                if (GameState.gridMap[x][y] === 2) return false;
                let occupied = GameState.entities.some(e => {
                    if (e === ignoreUnit || e.isDead) return false;
                    let ex = Math.floor(e.cartX);
                    let ey = Math.floor(e.cartY);
                    let ew = e.gridWidth || 1;
                    let eh = e.gridHeight || 1;
                    return (x >= ex && x < ex + ew && y >= ey && y < ey + eh);
                });
                return !occupied;
            }

            getAdjacentFootprintTiles(entity) {
                let tiles = [];
                let ex = Math.floor(entity.cartX), ey = Math.floor(entity.cartY);
                let ew = entity.gridWidth, eh = entity.gridHeight;
                for (let i = -1; i <= ew; i++) {
                    for (let j = -1; j <= eh; j++) {
                        if (i >= 0 && i < ew && j >= 0 && j < eh) continue;
                        let tx = ex + i;
                        let ty = ey + j;
                        if (tx >= 0 && tx < GRID_SIZE && ty >= 0 && ty < GRID_SIZE) {
                            tiles.push({x: tx, y: ty});
                        }
                    }
                }
                return tiles;
            }

            isAdjacentToFootprint(unit, entity) {
                let ux = Math.round(unit.cartX), uy = Math.round(unit.cartY);
                let tiles = this.getAdjacentFootprintTiles(entity);
                return tiles.some(t => t.x === ux && t.y === uy);
            }

            findReachableAdjacentWorkTile(worker, targetEntity, reservedTiles = []) {
                let candidates = this.getAdjacentFootprintTiles(targetEntity);
                let valid = candidates.filter(t => 
                    this.canUnitStandOnTile(t.x, t.y, worker) && 
                    !reservedTiles.some(rt => rt.x === t.x && rt.y === t.y)
                );
                
                valid.sort((a, b) => {
                    let da = Phaser.Math.Distance.Between(worker.cartX, worker.cartY, a.x, a.y);
                    let db = Phaser.Math.Distance.Between(worker.cartX, worker.cartY, b.x, b.y);
                    return da - db;
                });

                for (let t of valid) {
                    if (Math.round(worker.cartX) === t.x && Math.round(worker.cartY) === t.y) return t;
                    let path = this.calculateAStar(Math.round(worker.cartX), Math.round(worker.cartY), t.x, t.y, true);
                    if (path.length > 0) return t;
                }
                return null;
            }

            calculatePathToWorkTile(unit, workTile) {
                return this.calculateAStar(Math.round(unit.cartX), Math.round(unit.cartY), workTile.x, workTile.y, false);
            }

            getFormationOffsets(unitCount) {
                let offsets = [{x:0, y:0}];
                let ring = 1;
                while(offsets.length < unitCount) {
                    for(let i = -ring; i <= ring; i++) {
                        for(let j = -ring; j <= ring; j++) {
                            if(Math.abs(i) === ring || Math.abs(j) === ring) offsets.push({x:i, y:j});
                        }
                    }
                    ring++;
                }
                return offsets.slice(0, unitCount);
            }

            findNearestWalkableFormationTile(x, y) {
                if (this.canUnitStandOnTile(x, y)) return {x, y};
                let offsets = this.getFormationOffsets(10);
                for(let o of offsets) {
                    let tx = x + o.x; let ty = y + o.y;
                    if(this.canUnitStandOnTile(tx, ty)) return {x: tx, y: ty};
                }
                return null;
            }

            assignFormationDestinations(units, targetTile, isAttackMove) {
                let offsets = this.getFormationOffsets(units.length);
                units.forEach((u, idx) => {
                    let dest = this.findNearestWalkableFormationTile(targetTile.x + offsets[idx].x, targetTile.y + offsets[idx].y);
                    if(dest) {
                        if (isAttackMove) u.commandAttackMove(dest);
                        else u.commandMove(this.calculatePathToWorkTile(u, dest));
                    }
                });
                if(isAttackMove) showSysToast("Attack Move Issued");
                else showSysToast("Moving in formation");
            }

            setRallyPoint(building, x, y) {
                building.rallyX = x; building.rallyY = y;
                this.createRallyMarker(building, x, y);
            }
            
            clearRallyPoint(building) {
                building.rallyX = null; building.rallyY = null;
                if(building.rallyMarker) { building.rallyMarker.destroy(); building.rallyMarker = null; }
            }

            createRallyMarker(building, x, y) {
                if(building.rallyMarker) building.rallyMarker.destroy();
                let iso = cartToIso(x, y);
                building.rallyMarker = this.add.text(iso.x, iso.y, '🚩', { fontSize: '20px' }).setOrigin(0.5, 1);
                building.rallyMarker.depth = x + y + 0.5;
                if (!GameState.selectedEntities.includes(building)) building.rallyMarker.visible = false;
            }

            moveTrainedUnitToRally(unit, building) {
                let dest = this.findNearestWalkableFormationTile(building.rallyX, building.rallyY);
                if(dest) unit.commandAttackMove(dest);
            }

            startAttackMoveCmd() {
                let military = GameState.selectedEntities.filter(e => e.faction === 'player' && (e.type === 'militia' || e.type === 'archer'));
                if(military.length > 0) {
                    GameState.commandMode = 'attack_move';
                    showSysToast("Attack Move: choose destination");
                }
            }

            startSetRallyCmd() {
                let bld = GameState.selectedEntities[0];
                if(bld && (bld.type === 'keep' || bld.type === 'barracks')) {
                    GameState.commandMode = 'set_rally';
                    showSysToast("Rally Point: click map");
                }
            }

            startBuildJob(unit, foundation, reservedTiles = []) {
                if (unit.type !== 'villager' || !foundation || !foundation.isFoundation) return false;
                unit.clearWorkOrder();
                let adj = this.findReachableAdjacentWorkTile(unit, foundation, reservedTiles);
                if (adj) {
                    unit.currentJob = { type: 'build', targetId: foundation.id, retryCount: 0, lastProgressTime: this.time.now, lastPositionX: unit.cartX, lastPositionY: unit.cartY, workTile: adj };
                    reservedTiles.push(adj);
                    unit.path = this.calculatePathToWorkTile(unit, adj);
                    unit.state = 'MOVING_TO_BUILD';
                    this.showFloatingText(unit.cartX, unit.cartY, "Moving to build", "#ffff00");
                    return true;
                } else {
                    this.showFloatingText(unit.cartX, unit.cartY, "No reachable build pos", "#ff0000");
                    unit.state = 'IDLE';
                    unit.currentJob = null;
                    return false;
                }
            }

            startGatherJob(unit, resource, reservedTiles = []) {
                if (unit.type !== 'villager' || !resource || resource.isDead) return false;
                unit.clearWorkOrder();
                let adj = this.findReachableAdjacentWorkTile(unit, resource, reservedTiles);
                if (adj) {
                    unit.currentJob = { type: 'gather', targetId: resource.id, resourceType: resource.type, workAreaX: resource.cartX, workAreaY: resource.cartY, retryCount: 0, lastProgressTime: this.time.now, lastPositionX: unit.cartX, lastPositionY: unit.cartY, workTile: adj };
                    reservedTiles.push(adj);
                    unit.path = this.calculatePathToWorkTile(unit, adj);
                    unit.state = 'MOVING_TO_RESOURCE';
                    this.showFloatingText(unit.cartX, unit.cartY, "Moving to gather", "#ffff00");
                    return true;
                } else {
                    this.showFloatingText(unit.cartX, unit.cartY, "No reachable gather pos", "#ff0000");
                    unit.state = 'IDLE';
                    unit.currentJob = null;
                    return false;
                }
            }

            startDropoffJob(unit, forceTarget = null) {
                if (unit.type !== 'villager' || unit.inventory.amount <= 0) return false;
                
                let dropoff = forceTarget || this.findNearestDropoff(unit, unit.inventory.type);
                if (!dropoff) {
                    this.showFloatingText(unit.cartX, unit.cartY, "No valid drop-off", "#ff0000");
                    unit.state = 'IDLE';
                    return false;
                }
                
                let prevResource = unit.currentJob ? unit.currentJob.resourceType : unit.inventory.type;
                let prevWorkX = unit.currentJob ? unit.currentJob.workAreaX : unit.cartX;
                let prevWorkY = unit.currentJob ? unit.currentJob.workAreaY : unit.cartY;
                
                unit.clearWorkOrder();
                let adj = this.findReachableAdjacentWorkTile(unit, dropoff, []);
                if (adj) {
                    unit.currentJob = { type: 'dropoff', targetId: dropoff.id, resourceType: prevResource, workAreaX: prevWorkX, workAreaY: prevWorkY, retryCount: 0, lastProgressTime: this.time.now, lastPositionX: unit.cartX, lastPositionY: unit.cartY, workTile: adj };
                    unit.path = this.calculatePathToWorkTile(unit, adj);
                    unit.state = 'MOVING_TO_DROPOFF';
                    this.showFloatingText(unit.cartX, unit.cartY, "Returning to drop-off", "#ffff00");
                    return true;
                } else {
                    this.showFloatingText(unit.cartX, unit.cartY, "No reachable drop-off pos", "#ff0000");
                    unit.state = 'IDLE';
                    unit.currentJob = null;
                    return false;
                }
            }

            handleWorkerStuck(unit, time) {
                unit.state = 'STUCK';
                this.showFloatingText(unit.cartX, unit.cartY, "Worker stuck", "#ff0000");
                unit.path = [];
                unit.currentJob = null;
            }

            cancelWorkerJob(unit, reason) {
                if (reason) this.showFloatingText(unit.cartX, unit.cartY, reason, "#ffaa00");
                unit.currentJob = null;
                unit.state = 'IDLE';
                unit.path = [];
            }

            updateWorkerJob(unit, time, delta) {
                let job = unit.currentJob;
                let target = this.getEntityById(job.targetId);

                if (unit.state.startsWith('MOVING_')) {
                    if (unit.path.length > 0) {
                        unit.moveAlongPath(delta);
                    }
                    
                    if (time > job.lastProgressTime + 1500) {
                        let moved = Phaser.Math.Distance.Between(unit.cartX, unit.cartY, job.lastPositionX, job.lastPositionY);
                        if (moved < 0.1) {
                            job.retryCount++;
                            if (job.retryCount >= 3) {
                                this.handleWorkerStuck(unit, time);
                                return;
                            } else {
                                this.showFloatingText(unit.cartX, unit.cartY, "Repathing...", "#ffaa00");
                                if (target) {
                                    let adj = this.findReachableAdjacentWorkTile(unit, target, []);
                                    if (adj) {
                                        job.workTile = adj;
                                        unit.path = this.calculatePathToWorkTile(unit, adj);
                                    }
                                }
                            }
                        }
                        job.lastProgressTime = time;
                        job.lastPositionX = unit.cartX;
                        job.lastPositionY = unit.cartY;
                    }

                    if (unit.path.length === 0) {
                        if (unit.state === 'MOVING_TO_BUILD') {
                            if (target && Math.round(unit.cartX) === job.workTile.x && Math.round(unit.cartY) === job.workTile.y) {
                                unit.state = 'BUILDING';
                            } else if (target) {
                                let adj = this.findReachableAdjacentWorkTile(unit, target, []);
                                if (adj) { job.workTile = adj; unit.path = this.calculatePathToWorkTile(unit, adj); }
                                else this.cancelWorkerJob(unit, "Path blocked");
                            } else {
                                this.cancelWorkerJob(unit, "Target missing");
                            }
                        } else if (unit.state === 'MOVING_TO_RESOURCE') {
                            if (target && Math.round(unit.cartX) === job.workTile.x && Math.round(unit.cartY) === job.workTile.y) {
                                unit.state = 'GATHERING';
                            } else if (target) {
                                let adj = this.findReachableAdjacentWorkTile(unit, target, []);
                                if (adj) { job.workTile = adj; unit.path = this.calculatePathToWorkTile(unit, adj); }
                                else this.cancelWorkerJob(unit, "Path blocked");
                            } else {
                                let nextRes = this.findNearestResourceNear(job.resourceType, job.workAreaX, job.workAreaY, 15);
                                if (nextRes) this.startGatherJob(unit, nextRes, []);
                                else this.cancelWorkerJob(unit, "No nearby resource left");
                            }
                        } else if (unit.state === 'MOVING_TO_DROPOFF') {
                            if (target && Math.round(unit.cartX) === job.workTile.x && Math.round(unit.cartY) === job.workTile.y) {
                                unit.state = 'DROPPING_OFF';
                            } else if (target) {
                                let adj = this.findReachableAdjacentWorkTile(unit, target, []);
                                if (adj) { job.workTile = adj; unit.path = this.calculatePathToWorkTile(unit, adj); }
                                else this.startDropoffJob(unit); 
                            } else {
                                this.startDropoffJob(unit); 
                            }
                        }
                    }
                } else if (unit.state === 'BUILDING') {
                    if (!target || !target.isFoundation) { this.cancelWorkerJob(unit, "Construction complete"); return; }
                    if (Math.round(unit.cartX) !== job.workTile.x || Math.round(unit.cartY) !== job.workTile.y) { unit.state = 'MOVING_TO_BUILD'; return; }
                    
                    unit.setFlipX(target.cartX < unit.cartX);
                    target.buildProgress += delta / 1000;
                    target.hp = Math.min(target.maxHp, target.hp + (target.maxHp * (delta / 1000) / target.buildMax));
                    target.updateFoundationOpacity();
                    
                    if(time % 400 < 50) this.spawnConstructionParticles(target);
                    if(time % 3000 < 50) {
                         let pct = Math.min(100, Math.ceil((target.buildProgress / target.buildMax) * 100));
                         this.showFloatingText(target.cartX, target.cartY, `Building... ${pct}%`, "#ffff00");
                         SoundSynth.playBuild();
                    }

                    if (target.buildProgress + 0.001 >= target.buildMax) {
                        target.isFoundation = false;
                        target.buildProgress = target.buildMax;
                        target.hp = target.maxHp;
                        target.setAlpha(1.0);
                        this.showFloatingText(target.cartX, target.cartY, "COMPLETED", "#00ff00");
                        showSysToast(getReadableBuildingName(target.type) + " COMPLETED");
                        recalculatePopulation();
                        this.cancelWorkerJob(unit, null);
                    }
                    if(GameState.selectedEntities.includes(target)) this.updateUIContext();
                } else if (unit.state === 'GATHERING') {
                    if (!target || target.isDead) { 
                        if(unit.inventory.amount > 0) {
                            this.startDropoffJob(unit);
                        } else {
                            let nextRes = this.findNearestResourceNear(job.resourceType, job.workAreaX, job.workAreaY, 15);
                            if (nextRes) this.startGatherJob(unit, nextRes, []);
                            else this.cancelWorkerJob(unit, "No nearby resource left");
                        }
                        return; 
                    }
                    if (Math.round(unit.cartX) !== job.workTile.x || Math.round(unit.cartY) !== job.workTile.y) { unit.state = 'MOVING_TO_RESOURCE'; return; }

                    unit.setFlipX(target.cartX < unit.cartX);
                    if (time > unit.lastAttackTime + 1000) {
                        let gathered = target.gather(3); 
                        unit.inventory.amount += gathered;
                        unit.inventory.type = target.type; 
                        unit.lastAttackTime = time;
                        
                        this.tweens?.add({ targets: unit, angle: (unit.flipX?20:-20), yoyo: true, duration: 150 });
                        if(GameState.selectedEntities.includes(unit)) this.updateUIContext(); 
                        
                        if (target.type === 'tree') SoundSynth.playChop();
                        else if (target.type === 'gold') SoundSynth.playMine();
                        else SoundSynth.playHit();
                        
                        if(unit.inventory.amount >= unit.inventory.max || target.hp <= 0) {
                            this.startDropoffJob(unit);
                        }
                    }
                } else if (unit.state === 'DROPPING_OFF') {
                    if (!target || target.isDead) { this.startDropoffJob(unit); return; }
                    if (Math.round(unit.cartX) !== job.workTile.x || Math.round(unit.cartY) !== job.workTile.y) { unit.state = 'MOVING_TO_DROPOFF'; return; }

                    let resMap = { 'tree': 'wood', 'berry': 'food', 'gold': 'gold' };
                    GameState.resources[resMap[unit.inventory.type]] += unit.inventory.amount;
                    this.showFloatingText(unit.cartX, unit.cartY, `+${unit.inventory.amount} ${getResourceDisplayName(unit.inventory.type)}`, '#00ff00');
                    SoundSynth.playCoins();
                    
                    unit.inventory.amount = 0; 
                    let savedType = unit.inventory.type;
                    unit.inventory.type = null;
                    updateUIGlobals();
                    if(GameState.selectedEntities.includes(unit)) this.updateUIContext();

                    let nextRes = this.findNearestResourceNear(job.resourceType, job.workAreaX, job.workAreaY, 15);
                    if (nextRes) {
                        this.startGatherJob(unit, nextRes, []);
                    } else {
                        this.cancelWorkerJob(unit, "No nearby resource left");
                    }
                }
            }

            renderTrainingQueueUI(building) {
                if (!building.trainingQueue || building.trainingQueue.length === 0) return '';
                let current = building.trainingQueue[0];
                let pct = Math.floor(((current.maxTime - current.timeRemaining) / current.maxTime) * 100);
                let qHtml = '';
                for (let i = 1; i < building.trainingQueue.length; i++) {
                    let uType = building.trainingQueue[i].type;
                    let icon = uType === 'villager' ? '👨‍🌾' : (uType === 'archer' ? '🏹' : '🗡️');
                    qHtml += `<div class="wc3-queue-box">${icon}</div>`;
                }
                
                let html = `
                    <div class="w-full mt-2 text-left bg-black bg-opacity-50 p-2 rounded border border-gray-700 pointer-events-auto">
                        <div class="text-xs text-yellow-500 font-bold mb-1">Training: ${current.type.toUpperCase()} - ${current.timeRemaining.toFixed(1)}s</div>
                        <div class="wc3-bar-bg">
                            <div class="wc3-bar-fill" style="width: ${pct}%"></div>
                            <div class="wc3-bar-shine"></div>
                        </div>
                        <div class="mt-1 flex gap-1 items-center">
                            ${qHtml}
                        </div>
                        <div class="flex gap-2 mt-2">
                            <button class="action-btn text-[10px] py-1 px-2 text-red-400 !m-0 !w-auto" onclick="window.gameInstance.cancelCurrentTraining()">Cancel Cur</button>
                            ${building.trainingQueue.length > 1 ? `<button class="action-btn text-[10px] py-1 px-2 text-red-400 !m-0 !w-auto" onclick="window.gameInstance.cancelLastQueuedTraining()">Cancel Last</button>` : ''}
                        </div>
                    </div>
                `;
                return html;
            }

            showFloatingText(cartX, cartY, text, color) {
                let iso = cartToIso(cartX, cartY);
                let t = this.add.text(iso.x, iso.y - 60, text, { 
                    fontSize: '18px', fill: color, fontStyle: 'bold', stroke: '#000', strokeThickness: 4 
                }).setOrigin(0.5);
                t.depth = 10000;
                this.tweens.add({ targets: t, y: iso.y - 100, alpha: 0, duration: 1500, ease: 'Power1', onComplete: () => t.destroy() });
            }

            spawnConstructionParticles(foundation) {
                let p = this.add.rectangle(foundation.x + (Math.random()*40-20), foundation.y - (Math.random()*20), 4, 4, 0xaaaaaa);
                p.depth = 10000;
                this.tweens.add({ targets: p, y: p.y - 30, alpha: 0, duration: 800, onComplete: () => p.destroy() });
            }

            updateBuilderAnimation(villager, time) {
                let bobOffset = Math.sin(time * 0.05) * 3;
                villager.y = cartToIso(villager.cartX, villager.cartY).y + bobOffset;
            }

            isValidDropoff(building, resourceType) {
                if(building.faction !== 'player' || building.isDead || building.isFoundation) return false;
                if(building.type === 'keep' || building.type === 'storehouse') return true;
                if(resourceType === 'tree' && building.type === 'lumber_camp') return true;
                if(resourceType === 'berry' && (building.type === 'mill' || building.type === 'farm')) return true;
                if(resourceType === 'gold' && building.type === 'mining_camp') return true;
                return false;
            }
            
            findNearestDropoff(worker, resourceType) {
                let best = null; let minDist = Infinity;
                GameState.entities.forEach(e => {
                    if(e instanceof RTSBuilding && this.isValidDropoff(e, resourceType)) {
                        let d = Phaser.Math.Distance.Between(worker.cartX, worker.cartY, e.cartX, e.cartY);
                        if(d < minDist) { minDist = d; best = e; }
                    }
                });
                return best;
            }

            findNearestResourceNear(type, x, y, maxRange) {
                let best = null; let minDist = Infinity;
                GameState.entities.forEach(e => {
                    if(e instanceof ResourceNode && e.type === type && !e.isDead) {
                        let d = Phaser.Math.Distance.Between(x, y, e.cartX, e.cartY);
                        if(d <= maxRange && d < minDist) { minDist = d; best = e; }
                    }
                });
                return best;
            }

            showErrorToast() {
                let toast = document.getElementById('error-toast');
                toast.style.display = 'block';
                this.time.delayedCall(1500, () => { toast.style.display = 'none'; });
            }

            getTopmostEntityUnderPointer(pointer) {
                let wp = this.cameras.main.getWorldPoint(pointer.x, pointer.y);
                let targetCart = isoToCart(wp.x, wp.y);
                let candidates = [];
                
                for (let i = GameState.entities.length - 1; i >= 0; i--) {
                    let e = GameState.entities[i];
                    if (!e.isDead && e.getBounds().contains(wp.x, wp.y)) candidates.push(e);
                }
                
                candidates.sort((a, b) => b.depth - a.depth);
                if(candidates.length > 0) return candidates[0];

                for (let e of GameState.entities) {
                    if (!e.isDead && e.occupiesTile(targetCart.x, targetCart.y)) return e;
                }
                return null;
            }

            getScreenSelectionRect(startX, startY, endX, endY) {
                return { x: Math.min(startX, endX), y: Math.min(startY, endY), width: Math.abs(startX - endX), height: Math.abs(startY - endY) };
            }

            selectUnitsInRectangle(screenRect) {
                GameState.selectedEntities.forEach(e => { if(e.deselect) e.deselect(); });
                GameState.selectedEntities = [];
                
                let tl = this.cameras.main.getWorldPoint(screenRect.x, screenRect.y);
                let br = this.cameras.main.getWorldPoint(screenRect.x + screenRect.width, screenRect.y + screenRect.height);
                let worldRect = new Phaser.Geom.Rectangle(Math.min(tl.x, br.x), Math.min(tl.y, br.y), Math.abs(br.x - tl.x), Math.abs(br.y - tl.y));

                GameState.entities.forEach(entity => {
                    if (entity.faction === 'player' && entity instanceof RTSUnit && !entity.isDead) {
                        let bounds = entity.getBounds();
                        if (Phaser.Geom.Intersects.RectangleToRectangle(worldRect, bounds)) GameState.selectedEntities.push(entity);
                    }
                });

                GameState.selectedEntities.forEach(e => { if(e.select) e.select(); });
                this.updateUIContext();
                if (GameState.selectedEntities.length > 0) {
                    this.playSelectionVoice(GameState.selectedEntities[0]);
                }
            }

            setupInputHandling() {
                this.isDraggingMap = false;
                this.isPointerDownForSelection = false;
                this.isBoxSelecting = false;
                this.dragStartX = 0; this.dragStartY = 0;
                const selectionBoxDiv = document.getElementById('selection-box');

                this.input.keyboard.on('keydown-ESC', () => {
                    if(GameState.isMenu) return; 
                    if(GameState.buildingMode || GameState.commandMode) {
                        GameState.buildingMode = null; 
                        GameState.commandMode = null;
                        this.ghostBuilding.setVisible(false);
                        document.getElementById('build-toast').style.display = 'none';
                        showSysToast("Command Cancelled");
                    } else {
                        if(GameState.isPaused) window.resumeGame();
                        else window.showPauseMenu();
                    }
                });

                // Attack-Move Hotkey (A)
                this.input.keyboard.on('keydown-A', () => {
                    if (GameState.isMenu || GameState.gameOver || GameState.isPaused) return;
                    this.startAttackMoveCmd();
                });

                // Spell Hotkeys Q, W, E
                this.input.keyboard.on('keydown-Q', () => {
                    if (GameState.isMenu || GameState.gameOver || GameState.isPaused) return;
                    let hero = GameState.entities.find(e => e instanceof HeroUnit && e.faction === 'player' && !e.isDead);
                    if (hero && hero.skills.heal.level > 0 && hero.mana >= hero.skills.heal.manaCost) {
                        GameState.commandMode = 'cast_heal';
                        showSysToast("Holy Light: Select friendly target");
                    }
                });
                this.input.keyboard.on('keydown-W', () => {
                    if (GameState.isMenu || GameState.gameOver || GameState.isPaused) return;
                    let hero = GameState.entities.find(e => e instanceof HeroUnit && e.faction === 'player' && !e.isDead);
                    if (hero && hero.skills.slam.level > 0 && hero.mana >= hero.skills.slam.manaCost) {
                        this.castThunderclap(hero);
                    }
                });
                this.input.keyboard.on('keydown-E', () => {
                    if (GameState.isMenu || GameState.gameOver || GameState.isPaused) return;
                    let hero = GameState.entities.find(e => e instanceof HeroUnit && e.faction === 'player' && !e.isDead);
                    if (hero && hero.skills.buff.level > 0 && hero.mana >= hero.skills.buff.manaCost) {
                        GameState.commandMode = 'cast_buff';
                        showSysToast("Inner Fire: Select friendly target");
                    }
                });

                // Control Groups 1-9
                GameState.controlGroups = GameState.controlGroups || {};
                GameState.lastGroupPressTime = GameState.lastGroupPressTime || {};
                GameState.lastGroupPressed = GameState.lastGroupPressed || null;

                for (let num = 1; num <= 9; num++) {
                    this.input.keyboard.on(`keydown-${num}`, (event) => {
                        if (GameState.isMenu || GameState.gameOver || GameState.isPaused) return;
                        
                        if (event.ctrlKey) {
                            GameState.controlGroups[num] = [...GameState.selectedEntities].filter(e => !e.isDead);
                            showSysToast(`Group ${num} created`);
                        } else {
                            let group = GameState.controlGroups[num] || [];
                            group = group.filter(e => !e.isDead);
                            GameState.controlGroups[num] = group;
                            
                            if (group.length > 0) {
                                GameState.selectedEntities.forEach(e => e.deselect && e.deselect());
                                GameState.selectedEntities = [...group];
                                GameState.selectedEntities.forEach(e => e.select && e.select());
                                this.updateUIContext();
                                
                                let now = this.time.now;
                                if (GameState.lastGroupPressed === num && now - GameState.lastGroupPressTime[num] < 300) {
                                    let avgX = 0; let avgY = 0;
                                    group.forEach(e => { avgX += e.cartX; avgY += e.cartY; });
                                    avgX /= group.length; avgY /= group.length;
                                    let iso = cartToIso(avgX, avgY);
                                    this.cameras.main.centerOn(iso.x, iso.y);
                                }
                                GameState.lastGroupPressTime[num] = now;
                                GameState.lastGroupPressed = num;
                            }
                        }
                    });
                }

                this.input.on('pointerdown', (pointer) => {
                    if(GameState.gameOver || GameState.isPaused || GameState.isMenu) return;
                    if(this.isPointerActuallyOverUI(pointer)) return;
                    
                    if(GameState.buildingMode) {
                        if(pointer.rightButtonDown()) {
                            GameState.buildingMode = null; this.ghostBuilding.setVisible(false);
                            document.getElementById('build-toast').style.display = 'none';
                        } else if(pointer.leftButtonDown()) {
                            if(this.ghostValid) {
                                let cost = BUILD_COSTS[GameState.buildingMode];
                                if(GameState.resources.wood >= cost.wood && GameState.resources.gold >= (cost.gold||0)) {
                                    GameState.resources.wood -= cost.wood;
                                    GameState.resources.gold -= (cost.gold||0);
                                    
                                    let cart = isoToCart(this.cameras.main.getWorldPoint(pointer.x, pointer.y).x, this.cameras.main.getWorldPoint(pointer.x, pointer.y).y);
                                    let bSize = 1;
                                    if(GameState.buildingMode === 'keep') bSize = 3;
                                    else if(GameState.buildingMode === 'blacksmith' || GameState.buildingMode === 'lumber_camp' || GameState.buildingMode === 'mining_camp' || GameState.buildingMode === 'mill' || GameState.buildingMode === 'storehouse' || GameState.buildingMode === 'bandit_camp') bSize = 2;
                                    
                                    let hp = 500;
                                    if(GameState.buildingMode==='house') hp=300;
                                    else if(GameState.buildingMode==='tower') hp=600;
                                    else if(GameState.buildingMode==='blacksmith' || GameState.buildingMode==='storehouse') hp=800;
                                    
                                    let b = new RTSBuilding(this, cart.x, cart.y, GameState.buildingMode, 'player', bSize, bSize, hp);
                                    b.isFoundation = true;
                                    b.buildProgress = 0;
                                    b.buildMax = this.getBuildDuration(GameState.buildingMode);
                                    b.hp = hp * 0.1; 
                                    b.updateFoundationOpacity();

                                    let reservedTiles = [];
                                    GameState.selectedEntities.forEach(u => {
                                        if (u.type === 'villager') this.startBuildJob(u, b, reservedTiles);
                                    });

                                    recalculatePopulation();
                                    GameState.buildingMode = null; this.ghostBuilding.setVisible(false);
                                    document.getElementById('build-toast').style.display = 'none';
                                } else showResourceWarning();
                            } else this.showErrorToast();
                        }
                        return;
                    }

                    if (GameState.commandMode === 'cast_heal' || GameState.commandMode === 'cast_buff') {
                        if (pointer.leftButtonDown() || pointer.rightButtonDown()) {
                            let wp = this.cameras.main.getWorldPoint(pointer.x, pointer.y);
                            let targetCart = isoToCart(wp.x, wp.y);
                            let clickedEntity = this.getTopmostEntityUnderPointer(pointer);
                            
                            let hero = GameState.entities.find(e => e instanceof HeroUnit && e.faction === 'player' && !e.isDead);
                            if (hero && clickedEntity && clickedEntity.faction === 'player' && !clickedEntity.isDead) {
                                if (GameState.commandMode === 'cast_heal') {
                                    this.castHolyLight(hero, clickedEntity);
                                } else if (GameState.commandMode === 'cast_buff') {
                                    this.castInnerFire(hero, clickedEntity);
                                }
                            } else {
                                showSysToast("Invalid spell target!");
                            }
                            GameState.commandMode = null;
                        }
                        return;
                    }

                    if (GameState.commandMode === 'attack_move') {
                        if(pointer.leftButtonDown() || pointer.rightButtonDown()) {
                            let wp = this.cameras.main.getWorldPoint(pointer.x, pointer.y);
                            let targetCart = isoToCart(wp.x, wp.y);
                            let units = GameState.selectedEntities.filter(e => e.faction === 'player' && (e.type === 'militia' || e.type === 'archer'));
                            if (units.length > 0) {
                                this.assignFormationDestinations(units, targetCart, true);
                                this.playCommandVoice(units, 'attack');
                            }
                            GameState.commandMode = null;
                        }
                        return;
                    }
                    
                    if (GameState.commandMode === 'set_rally') {
                        if(pointer.leftButtonDown() || pointer.rightButtonDown()) {
                            let wp = this.cameras.main.getWorldPoint(pointer.x, pointer.y);
                            let targetCart = isoToCart(wp.x, wp.y);
                            let bld = GameState.selectedEntities[0];
                            if (bld && bld.faction === 'player' && (bld.type === 'keep' || bld.type === 'barracks')) {
                                this.setRallyPoint(bld, targetCart.x, targetCart.y);
                                showSysToast("Rally point set");
                            }
                            GameState.commandMode = null;
                        }
                        return;
                    }

                    if (pointer.middleButtonDown() || (pointer.leftButtonDown() && this.input.keyboard.checkDown(this.input.keyboard.addKey('SPACE')))) {
                        this.isDraggingMap = true; this.dragStartX = pointer.x; this.dragStartY = pointer.y;
                    } 
                    else if (pointer.rightButtonDown()) {
                        if (GameState.selectedEntities.length > 0) {
                            let clickedEntity = this.getTopmostEntityUnderPointer(pointer);
                            
                            if (clickedEntity && clickedEntity.faction === 'enemy') {
                                GameState.selectedEntities.forEach(u => u.commandAttack && u.commandAttack(clickedEntity));
                                this.playCommandVoice(GameState.selectedEntities, 'attack');
                            } else if (clickedEntity && clickedEntity.faction === 'player' && clickedEntity.isFoundation) {
                                let reservedTiles = [];
                                GameState.selectedEntities.forEach(u => {
                                    if(u.type === 'villager') this.startBuildJob(u, clickedEntity, reservedTiles);
                                });
                                this.playCommandVoice(GameState.selectedEntities, 'build');
                            } else if (clickedEntity && clickedEntity instanceof ResourceNode) {
                                let reservedTiles = [];
                                GameState.selectedEntities.forEach(u => {
                                    if(u.type === 'villager') this.startGatherJob(u, clickedEntity, reservedTiles);
                                });
                                this.playCommandVoice(GameState.selectedEntities, 'gather');
                            } else if (clickedEntity && clickedEntity instanceof MapItem) {
                                GameState.selectedEntities.forEach(u => {
                                    if (u instanceof HeroUnit) this.startCollectItemJob(u, clickedEntity);
                                });
                                this.playCommandVoice(GameState.selectedEntities, 'move');
                            } else if (clickedEntity && this.isValidDropoff(clickedEntity, 'tree')) {
                                GameState.selectedEntities.forEach(u => {
                                    if (u.type === 'villager' && u.inventory.amount > 0 && this.isValidDropoff(clickedEntity, u.inventory.type)) {
                                        this.startDropoffJob(u, clickedEntity); 
                                    } else if (u.type === 'villager' && u.inventory.amount === 0 && clickedEntity.type === 'keep' && GameState.resources.food >= AGE_COSTS[GameState.currentAge+1]?.food) {
                                        // Simple right click keep logic doesn't age up, keep it clean
                                    }
                                });
                                this.playCommandVoice(GameState.selectedEntities, 'move');
                            } else {
                                let wp = this.cameras.main.getWorldPoint(pointer.x, pointer.y);
                                let targetCart = isoToCart(wp.x, wp.y);
                                if (targetCart.x >= 0 && targetCart.y >= 0 && targetCart.x < GRID_SIZE && targetCart.y < GRID_SIZE && GameState.gridMap[targetCart.x][targetCart.y] !== 2) {
                                    let units = GameState.selectedEntities.filter(e => e instanceof RTSUnit && e.faction === 'player');
                                    if(units.length > 1) {
                                        this.assignFormationDestinations(units, targetCart, false);
                                    } else if (units.length === 1) {
                                        units[0].commandMove(this.calculateAStar(Math.round(units[0].cartX), Math.round(units[0].cartY), targetCart.x, targetCart.y, false));
                                    }
                                    if (units.length > 0) {
                                        this.playCommandVoice(units, 'move');
                                    }
                                } else {
                                    this.showErrorToast();
                                }
                            }
                        }
                    }
                    else if (pointer.leftButtonDown()) {
                        this.dragStartX = pointer.x; this.dragStartY = pointer.y;
                        this.isPointerDownForSelection = true;
                        this.isBoxSelecting = false;
                    }
                });

                this.input.on('pointermove', (pointer) => {
                    if(GameState.isPaused || GameState.isMenu) return;
                    this.updateCursor(pointer);

                    if(GameState.buildingMode) {
                        let wp = this.cameras.main.getWorldPoint(pointer.x, pointer.y);
                        let cart = isoToCart(wp.x, wp.y);
                        let iso = cartToIso(cart.x, cart.y);
                        this.ghostBuilding.x = iso.x; this.ghostBuilding.y = iso.y;
                        
                        this.ghostValid = true;
                        let bWidth = 1;
                        if(GameState.buildingMode === 'keep') bWidth = 3;
                        else if(GameState.buildingMode === 'blacksmith' || GameState.buildingMode === 'lumber_camp' || GameState.buildingMode === 'mining_camp' || GameState.buildingMode === 'mill' || GameState.buildingMode === 'storehouse' || GameState.buildingMode === 'bandit_camp') bWidth = 2;
                        
                        let bHeight = bWidth;
                        for(let i=0; i<bWidth; i++) {
                            for(let j=0; j<bHeight; j++) {
                                let tx = cart.x + i; let ty = cart.y + j;
                                if (tx < 0 || ty < 0 || tx >= GRID_SIZE || ty >= GRID_SIZE || GameState.gridMap[tx][ty] === 2) {
                                    this.ghostValid = false;
                                } else {
                                    if (GameState.entities.some(e => !e.isDead && e.occupiesTile(tx, ty))) this.ghostValid = false;
                                }
                            }
                        }
                        this.ghostBuilding.setTint(this.ghostValid ? 0x00ff00 : 0xff0000);
                    }

                    if (this.isDraggingMap) {
                        this.cameras.main.scrollX -= (pointer.x - this.dragStartX) / this.cameras.main.zoom;
                        this.cameras.main.scrollY -= (pointer.y - this.dragStartY) / this.cameras.main.zoom;
                        this.dragStartX = pointer.x; this.dragStartY = pointer.y;
                    } 
                    else if (this.isPointerDownForSelection && !this.isPointerActuallyOverUI(pointer)) {
                        let dist = Phaser.Math.Distance.Between(this.dragStartX, this.dragStartY, pointer.x, pointer.y);
                        if (dist > 8) {
                            this.isBoxSelecting = true;
                            selectionBoxDiv.style.display = 'block';
                        }
                    }

                    if (this.isBoxSelecting) {
                        let w = pointer.x - this.dragStartX; let h = pointer.y - this.dragStartY;
                        selectionBoxDiv.style.width = Math.abs(w) + 'px'; selectionBoxDiv.style.height = Math.abs(h) + 'px';
                        selectionBoxDiv.style.left = (w < 0 ? pointer.x : this.dragStartX) + 'px'; selectionBoxDiv.style.top = (h < 0 ? pointer.y : this.dragStartY) + 'px';
                    }
                });

                this.input.on('pointerup', (pointer) => {
                    this.isDraggingMap = false;
                    
                    if (this.isPointerDownForSelection) {
                        this.isPointerDownForSelection = false;
                        selectionBoxDiv.style.display = 'none';

                        if (this.isBoxSelecting) {
                            this.isBoxSelecting = false;
                            let screenRect = this.getScreenSelectionRect(this.dragStartX, this.dragStartY, pointer.x, pointer.y);
                            this.selectUnitsInRectangle(screenRect);
                        } else {
                            if (!this.isPointerActuallyOverUI(pointer)) {
                                let topmost = this.getTopmostEntityUnderPointer(pointer);
                                GameState.selectedEntities.forEach(e => { if(e.deselect) e.deselect(); });
                                GameState.selectedEntities = topmost ? [topmost] : [];
                                GameState.selectedEntities.forEach(e => { if(e.select) e.select(); });
                                this.updateUIContext();
                                if (topmost) this.playSelectionVoice(topmost);
                            }
                        }
                    }
                });

                this.cursors = this.input.keyboard.createCursorKeys();
                this.input.on('wheel', (p, g, dx, dy, dz) => { 
                    if(!GameState.isMenu) this.cameras.main.setZoom(Phaser.Math.Clamp(this.cameras.main.zoom - (dy * 0.001), 0.5, 2)); 
                });
                this.input.mouse.disableContextMenu();
            }

            isPointerActuallyOverUI(pointer) {
                const x = pointer && pointer.event ? pointer.event.clientX : pointer.x;
                const y = pointer && pointer.event ? pointer.event.clientY : pointer.y;
                if (x === undefined || y === undefined) return false;
                const elements = document.elementsFromPoint(x, y);
                for (const el of elements) {
                    if (!el) continue;

                    if (el.tagName === 'CANVAS' || el.id === 'game-container') continue;

                    const style = window.getComputedStyle(el);
                    if (style.display === 'none' || style.visibility === 'hidden' || style.pointerEvents === 'none') continue;

                    const overlay = el.closest('.full-overlay');
                    if (overlay && window.getComputedStyle(overlay).display !== 'none') return true;

                    if (el.closest('#top-bar')) return true;
                    if (el.closest('.hud-panel')) return true;
                    if (el.closest('#minimap-container')) return true;
                    if (el.closest('button,input,select,textarea,a')) return true;
                }
                return false;
            }

            commandUnitsMove(targetCart) {
                let spiralOffsets = [
                    {x:0,y:0}, {x:1,y:0}, {x:0,y:1}, {x:-1,y:0}, {x:0,y:-1}, 
                    {x:1,y:1}, {x:-1,y:-1}, {x:1,y:-1}, {x:-1,y:1},
                    {x:2,y:0}, {x:0,y:2}, {x:-2,y:0}, {x:0,y:-2}
                ];
                
                let validDestinations = [];
                for(let offset of spiralOffsets) {
                    let tx = targetCart.x + offset.x; let ty = targetCart.y + offset.y;
                    if(tx >= 0 && tx < GRID_SIZE && ty >= 0 && ty < GRID_SIZE && GameState.gridMap[tx][ty] !== 2) {
                        validDestinations.push({x: tx, y: ty});
                    }
                }
                
                let i=0;
                GameState.selectedEntities.forEach(unit => {
                    if(unit instanceof RTSUnit && unit.faction === 'player') {
                        let dest = validDestinations[i % validDestinations.length];
                        let path = this.calculateAStar(Math.round(unit.cartX), Math.round(unit.cartY), dest.x, dest.y, false);
                        unit.commandMove(path);
                        i++;
                    }
                });
            }

            calculateAStar(startX, startY, endX, endY, allowAdjacentEnd) {
                if(GameState.gridMap[endX] && GameState.gridMap[endX][endY] === 2 && !allowAdjacentEnd) return [];
                let openSet = [{x: startX, y: startY, g: 0, f: 0, parent: null}];
                let closedSet = []; let path = []; let iterations = 0; 
                
                while(openSet.length > 0 && iterations < 500) {
                    iterations++;
                    let currIndex = 0;
                    for(let i=1; i<openSet.length; i++) { if(openSet[i].f < openSet[currIndex].f) currIndex = i; }
                    let current = openSet[currIndex];
                    
                    if(current.x === endX && current.y === endY || (allowAdjacentEnd && Math.abs(current.x-endX)<=1 && Math.abs(current.y-endY)<=1)) {
                        let temp = current;
                        while(temp.parent) { path.push({x: temp.x, y: temp.y}); temp = temp.parent; }
                        return path.reverse();
                    }
                    
                    openSet.splice(currIndex, 1); closedSet.push(current);
                    
                    let neighbors = [{x: current.x+1, y: current.y}, {x: current.x-1, y: current.y}, {x: current.x, y: current.y+1}, {x: current.x, y: current.y-1}];
                    
                    for(let neighbor of neighbors) {
                        if(neighbor.x < 0 || neighbor.x >= GRID_SIZE || neighbor.y < 0 || neighbor.y >= GRID_SIZE) continue;
                        if(GameState.gridMap[neighbor.x][neighbor.y] === 2 && !(allowAdjacentEnd && neighbor.x===endX && neighbor.y===endY)) continue; 
                        if(closedSet.find(n => n.x === neighbor.x && n.y === neighbor.y)) continue;
                        
                        let gScore = current.g + 1;
                        let existingNeighbor = openSet.find(n => n.x === neighbor.x && n.y === neighbor.y);
                        
                        if(!existingNeighbor) {
                            existingNeighbor = {x: neighbor.x, y: neighbor.y, parent: null};
                            openSet.push(existingNeighbor);
                        } else if(gScore >= existingNeighbor.g) continue;
                        
                        existingNeighbor.parent = current; existingNeighbor.g = gScore;
                        existingNeighbor.f = existingNeighbor.g + Math.abs(neighbor.x - endX) + Math.abs(neighbor.y - endY);
                    }
                }
                return path.reverse();
            }

            update(time, delta) {
                if(GameState.gameOver || GameState.isPaused || GameState.isMenu) return;
                
                this.updateDayNightCycle(time, delta);
                this.updateObjectives(delta);
                GameState.entities.forEach(e => { if(e.update) e.update(time, delta); });

                const camSpeed = 15;
                if (this.cursors.left.isDown) this.cameras.main.scrollX -= camSpeed;
                if (this.cursors.right.isDown) this.cameras.main.scrollX += camSpeed;
                if (this.cursors.up.isDown) this.cameras.main.scrollY -= camSpeed;
                if (this.cursors.down.isDown) this.cameras.main.scrollY += camSpeed;
                
                this.updateFogOfWar();
                if(time % 100 < 50) this.drawMinimap();
            }

            updateDayNightCycle(time, delta) {
                if (GameState.gameOver || GameState.isPaused || GameState.isMenu) return;

                GameState.dayNightTime += delta / 1000;
                const cycleDuration = 130; 
                GameState.dayNightTime %= cycleDuration;

                let t = GameState.dayNightTime;
                let currentPhase = 'day';
                let targetAlpha = 0;

                if (t < 60) {
                    currentPhase = 'day';
                    targetAlpha = 0;
                } else if (t < 75) {
                    currentPhase = 'sunset';
                    let pct = (t - 60) / 15;
                    targetAlpha = pct * 0.55;
                } else if (t < 115) {
                    currentPhase = 'night';
                    targetAlpha = 0.55;
                } else {
                    currentPhase = 'sunrise';
                    let pct = (t - 115) / 15;
                    targetAlpha = 0.55 * (1 - pct);
                }

                if (currentPhase !== GameState.dayNightCycle) {
                    GameState.dayNightCycle = currentPhase;
                    if (currentPhase === 'night') {
                        VoiceManager.speak("Night has fallen. Beware of bandits in the dark.");
                        showSysToast("NIGHT HAS FALLEN - Vision reduced");
                    } else if (currentPhase === 'day') {
                        VoiceManager.speak("Morning has broken. A new day begins.");
                        showSysToast("A NEW DAY BEGINS");
                    }
                }

                if (this.ambientOverlay) {
                    this.ambientOverlay.setAlpha(targetAlpha);
                }
            }

            updateCursor(pointer) {
                if (GameState.isPaused || GameState.isMenu || GameState.gameOver) {
                    document.getElementById('game-container').style.cursor = 'default';
                    return;
                }

                let cursorStyle = 'default';

                const CURSORS = {
                    sword: "url(\"data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='32' height='32' viewBox='0 0 32 32'><path d='M0,2 L2,0 L18,16 L16,18 Z' fill='%23e0e0e0' stroke='%23333' stroke-width='1'/><path d='M13,19 L19,13 L21,15 L15,21 Z' fill='%23ffd700' stroke='%23333' stroke-width='1'/><rect x='17' y='17' width='3' height='10' transform='rotate(-45 17 17)' fill='%238d6e63'/><circle cx='25' cy='25' r='2' fill='%23ffd700'/></svg>\") 0 2, auto",
                    attack: "url(\"data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='32' height='32' viewBox='0 0 32 32'><path d='M2,30 L30,2 L28,0 L0,28 Z' fill='%23ff3333' stroke='%23000' stroke-width='1'/><path d='M0,2 L2,0 L30,28 L28,30 Z' fill='%23ff3333' stroke='%23000' stroke-width='1'/></svg>\") 16 16, pointer",
                    gather: "url(\"data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='32' height='32' viewBox='0 0 32 32'><rect x='14' y='6' width='4' height='24' fill='%238d6e63' transform='rotate(45 16 16)'/><path d='M2,2 L14,10 L12,18 L2,10 Z' fill='%23ffd700' stroke='%23333' stroke-width='1'/></svg>\") 2 2, pointer",
                    build: "url(\"data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='32' height='32' viewBox='0 0 32 32'><rect x='14' y='6' width='4' height='24' fill='%238d6e63' transform='rotate(45 16 16)'/><rect x='2' y='2' width='12' height='8' fill='%239e9e9e' stroke='%23333' stroke-width='1'/><path d='M14,6 L18,6 L18,12 L14,12 Z' fill='%23757575'/></svg>\") 2 2, pointer"
                };

                if (GameState.buildingMode) {
                    cursorStyle = CURSORS.build;
                } else if (GameState.commandMode === 'attack_move') {
                    cursorStyle = CURSORS.attack;
                } else {
                    let hovered = this.getTopmostEntityUnderPointer(pointer);
                    if (hovered && !hovered.isDead) {
                        let isWorkerSelected = GameState.selectedEntities.some(e => e.faction === 'player' && e.type === 'villager');
                        if (hovered.faction === 'enemy') {
                            cursorStyle = CURSORS.attack;
                        } else if (hovered instanceof ResourceNode && isWorkerSelected) {
                            cursorStyle = CURSORS.gather;
                        } else if (hovered.faction === 'player' && hovered.isFoundation && isWorkerSelected) {
                            cursorStyle = CURSORS.build;
                        } else {
                            cursorStyle = CURSORS.sword;
                        }
                    } else {
                        cursorStyle = CURSORS.sword;
                    }
                }

                document.getElementById('game-container').style.cursor = cursorStyle;
            }

            playSelectionVoice(entity) {
                if (!VoiceManager.enabled || !window.speechSynthesis) return;

                if (!this.lastVoiceTime) this.lastVoiceTime = 0;
                let now = this.time.now;
                if (now < this.lastVoiceTime + 2500) return;

                let phrase = "";
                if (entity.faction === 'player') {
                    if (entity.type === 'hero') {
                        let lines = ["For the Duchy!", "Lead the way.", "My blade is ready.", "What is your command?"];
                        phrase = lines[Math.floor(Math.random() * lines.length)];
                    } else if (entity.type === 'villager') {
                        let lines = ["Ready to work.", "Yes, lord?", "Yes?", "What is it?"];
                        phrase = lines[Math.floor(Math.random() * lines.length)];
                    } else if (entity.type === 'militia') {
                        let lines = ["To battle!", "At your service.", "Yes, sir?", "Orders?"];
                        phrase = lines[Math.floor(Math.random() * lines.length)];
                    } else if (entity.type === 'archer') {
                        let lines = ["I'm ready.", "Locked and loaded.", "Target acquired.", "Yes?"];
                        phrase = lines[Math.floor(Math.random() * lines.length)];
                    }
                }

                if (phrase) {
                    this.lastVoiceTime = now;
                    VoiceManager.speak(phrase);
                }
            }

            playCommandVoice(entities, type) {
                if (!VoiceManager.enabled || !window.speechSynthesis) return;

                if (!this.lastVoiceTime) this.lastVoiceTime = 0;
                let now = this.time.now;
                if (now < this.lastVoiceTime + 2500) return;

                let hasHero = entities.some(e => e.type === 'hero');
                let hasMilitary = entities.some(e => e.type === 'militia' || e.type === 'archer');
                let hasVillager = entities.some(e => e.type === 'villager');

                let phrase = "";
                if (type === 'attack') {
                    if (hasHero) phrase = "They shall fall!";
                    else if (hasMilitary) phrase = "Attack!";
                    else if (hasVillager) phrase = "For the Duchy!";
                } else if (type === 'gather') {
                    phrase = "Right away.";
                } else if (type === 'build') {
                    phrase = "On it.";
                } else if (type === 'move') {
                    if (hasHero) {
                        let lines = ["Understood.", "Of course.", "I will lead the way."];
                        phrase = lines[Math.floor(Math.random() * lines.length)];
                    } else if (hasMilitary) {
                        let lines = ["Moving out.", "Understood.", "Yes, sir."];
                        phrase = lines[Math.floor(Math.random() * lines.length)];
                    } else if (hasVillager) {
                        let lines = ["Off I go.", "Right away.", "Yes, lord."];
                        phrase = lines[Math.floor(Math.random() * lines.length)];
                    }
                }

                if (phrase) {
                    this.lastVoiceTime = now;
                    VoiceManager.speak(phrase);
                }
            }

            showDialogueSequence(sequence, onCompleteCallback) {
                this.currentDialogueSequence = sequence;
                this.currentDialogueIndex = 0;
                this.dialogueCompleteCallback = onCompleteCallback;
                this.isDialogueActive = true;
                
                document.getElementById('ui-layer').style.display = 'none';
                document.getElementById('dialogue-panel').style.display = 'block';
                
                document.getElementById('cinematic-top-bar').style.height = '12vh';
                document.getElementById('cinematic-bottom-bar').style.height = '12vh';
                
                GameState.isPaused = true;
                
                this.renderDialogueStep();
            }

            renderDialogueStep() {
                if (!this.isDialogueActive || !this.currentDialogueSequence) return;
                
                if (this.currentDialogueIndex >= this.currentDialogueSequence.length) {
                    this.endDialogueSequence();
                    return;
                }
                
                let step = this.currentDialogueSequence[this.currentDialogueIndex];
                
                document.getElementById('dialogue-portrait').src = CharacterPortraits[step.portrait] || "";
                document.getElementById('dialogue-speaker').innerText = step.speaker;
                
                let textEl = document.getElementById('dialogue-text');
                textEl.innerText = "";
                let charIndex = 0;
                
                if (this.dialogueTypewriterInterval) clearInterval(this.dialogueTypewriterInterval);
                
                this.dialogueTypewriterInterval = setInterval(() => {
                    if (charIndex < step.text.length) {
                        textEl.innerText += step.text[charIndex];
                        charIndex++;
                    } else {
                        clearInterval(this.dialogueTypewriterInterval);
                    }
                }, 25);
                
                if (VoiceManager.enabled && step.text) {
                    VoiceManager.speak(step.text);
                }
            }

            advanceDialogue() {
                if (!this.isDialogueActive) return;
                
                let step = this.currentDialogueSequence[this.currentDialogueIndex];
                let textEl = document.getElementById('dialogue-text');
                
                if (textEl.innerText.length < step.text.length) {
                    if (this.dialogueTypewriterInterval) clearInterval(this.dialogueTypewriterInterval);
                    textEl.innerText = step.text;
                    return;
                }
                
                this.currentDialogueIndex++;
                this.renderDialogueStep();
            }

            endDialogueSequence() {
                this.isDialogueActive = false;
                if (this.dialogueTypewriterInterval) clearInterval(this.dialogueTypewriterInterval);
                
                document.getElementById('dialogue-panel').style.display = 'none';
                
                document.getElementById('cinematic-top-bar').style.height = '0vh';
                document.getElementById('cinematic-bottom-bar').style.height = '0vh';
                
                GameState.isPaused = false;
                document.getElementById('ui-layer').style.display = 'flex';
                
                if (this.dialogueCompleteCallback) {
                    let cb = this.dialogueCompleteCallback;
                    this.dialogueCompleteCallback = null;
                    cb();
                }
            }

            panCameraToTile(cartX, cartY, duration = 1500, zoomTarget = 1.0, callback) {
                let iso = cartToIso(cartX, cartY);
                this.cameras.main.pan(iso.x, iso.y, duration, 'Quad.easeInOut', false, (cam, progress) => {
                    if (progress === 1 && callback) {
                        callback();
                    }
                });
                this.cameras.main.zoomTo(zoomTarget, duration, 'Quad.easeInOut');
            }

            triggerMissionIntro() {
                if (GameState.currentMode.id !== 'adventure') return;
                
                if (GameState.currentMission === 'mission_1') {
                    let peasant = GameState.entities.find(e => e.faction === 'player' && e.type === 'villager');
                    let px = peasant ? peasant.cartX : GRID_SIZE/2 - 2;
                    let py = peasant ? peasant.cartY : GRID_SIZE/2 + 4;
                    
                    this.panCameraToTile(px, py, 1200, 1.25, () => {
                        this.showDialogueSequence([
                            { speaker: "Old Peasant", portrait: "peasant", text: "Sir Ivan! Ang mga bandido ay lumusob sa ating hilagang sakahan! Nangangailangan kami ng tulong!" },
                            { speaker: "Sir Ivan", portrait: "hero", text: "Huwag mabahala, peasant! Umatras kayo sa Keep. Militia, ihanda ang inyong mga sandata!" }
                        ], () => {
                            let keep = GameState.entities.find(e => e.faction === 'player' && e.type === 'keep' && !e.isDead);
                            let kx = keep ? keep.cartX : GRID_SIZE/2;
                            let ky = keep ? keep.cartY : GRID_SIZE/2;
                            this.panCameraToTile(kx, ky, 1000, 1.0);
                        });
                    });
                } 
                else if (GameState.currentMission === 'mission_2') {
                    let barracks = GameState.entities.find(e => e.faction === 'player' && e.type === 'barracks');
                    let bx = barracks ? barracks.cartX : GRID_SIZE/2 - 4;
                    let by = barracks ? barracks.cartY : GRID_SIZE/2 + 4;
                    
                    this.panCameraToTile(bx, by, 1200, 1.25, () => {
                        this.showDialogueSequence([
                            { speaker: "Advisor Eldrin", portrait: "advisor", text: "Sir Ivan, kailangan natin ng Barracks para makapagsanay ng hukbo. May ulat na ang Warlord mismo ay paparating!" },
                            { speaker: "Sir Ivan", portrait: "hero", text: "Ihanda ang mga depensa. Magsanay ng sapat na Militia at Archers para sa digmaan." }
                        ], () => {
                            let keep = GameState.entities.find(e => e.faction === 'player' && e.type === 'keep' && !e.isDead);
                            this.panCameraToTile(keep ? keep.cartX : GRID_SIZE/2, keep ? keep.cartY : GRID_SIZE/2, 1000, 1.0);
                        });
                    });
                }
                else if (GameState.currentMission === 'mission_3') {
                    this.panCameraToTile(10, 15, 1500, 1.25, () => {
                        this.showDialogueSequence([
                            { speaker: "Advisor Eldrin", portrait: "advisor", text: "Ang outpost na ito ay winasak ng mga bandido. Kung maitatayo natin muli ang Keep dito, mababawi natin ang mga minahan ng ginto." },
                            { speaker: "Sir Ivan", portrait: "hero", text: "Hatiin ang ating pwersa. Ipagtanggol ang mga manggagawa habang nililinis natin ang kagubatan." }
                        ], () => {
                            let keep = GameState.entities.find(e => e.faction === 'player' && e.type === 'keep' && !e.isDead);
                            this.panCameraToTile(keep ? keep.cartX : GRID_SIZE/2, keep ? keep.cartY : GRID_SIZE/2, 1000, 1.0);
                        });
                    });
                }
                else if (GameState.currentMission === 'mission_4') {
                    this.panCameraToTile(38, 38, 1500, 1.25, () => {
                        this.showDialogueSequence([
                            { speaker: "Sir Ivan", portrait: "hero", text: "Nariyan ang kuta ng Warlord. Napapalibutan ito ng matatayog na tore." },
                            { speaker: "Advisor Eldrin", portrait: "advisor", text: "Kailangan natin ng Blacksmith para mapatibay ang baluti ng ating mga kawal, at gamitin ang Siege Rams para basagin ang kanilang mga pader." },
                            { speaker: "Sir Ivan", portrait: "hero", text: "Para sa kaharian! Sugod!" }
                        ], () => {
                            let keep = GameState.entities.find(e => e.faction === 'player' && e.type === 'keep' && !e.isDead);
                            this.panCameraToTile(keep ? keep.cartX : GRID_SIZE/2, keep ? keep.cartY : GRID_SIZE/2, 1000, 1.0);
                        });
                    });
                }
            }

            updateUIContext() {
                let title = "Duchy of Biñan"; let desc = "Select a unit or building."; let stats = "";
                let cmdGrid = document.getElementById('command-grid');
                cmdGrid.innerHTML = '';

                if(GameState.selectedEntities.length === 1) {
                    let ent = GameState.selectedEntities[0];
                    title = getReadableBuildingName(ent.type);
                    desc = ent.faction === 'enemy' ? "Hostile Force" : (ent instanceof RTSBuilding ? "Player Structure" : "Player Unit");
                    
                    if(ent instanceof ResourceNode) { 
                        desc = "Resource Node"; stats = `<span>${getResourceDisplayName(ent.type)} Remaining: ${Math.round(ent.hp)} / ${ent.maxHp}</span>`; 
                    } else if(ent instanceof RTSBuilding) {
                        if (ent.isFoundation) {
                            let pct = Math.min(100, Math.ceil((ent.buildProgress / ent.buildMax) * 100));
                            desc = "Under Construction";
                            stats = `<span>Progress: ${pct}%</span> <span>❤️ HP: ${Math.round(ent.hp)}/${ent.maxHp}</span>`;
                            let builderAssigned = GameState.entities.some(e => e.faction === 'player' && e.type === 'villager' && e.currentJob && e.currentJob.type === 'build' && e.currentJob.targetId === ent.id);
                            stats += builderAssigned ? `<div class="w-full text-center mt-2 text-green-400">Builder Working...</div>` : `<div class="w-full text-center mt-2 text-red-400">No Builder Assigned</div>`;
                        } else {
                            stats = `<span>❤️ HP: ${Math.round(ent.hp)} / ${ent.maxHp}</span>`; 
                            if(ent.type === 'farm') stats += `<span>🌾 Generating Food</span>`;
                            
                            // Drop-off labels
                            if(ent.type === 'keep' || ent.type === 'storehouse') stats += `<div class="w-full text-center text-xs text-yellow-600 mt-1">Accepts: Wood / Food / Gold</div>`;
                            else if(ent.type === 'lumber_camp') stats += `<div class="w-full text-center text-xs text-yellow-600 mt-1">Accepts: Wood</div>`;
                            else if(ent.type === 'mining_camp') stats += `<div class="w-full text-center text-xs text-yellow-600 mt-1">Accepts: Gold</div>`;
                            else if(ent.type === 'mill') stats += `<div class="w-full text-center text-xs text-yellow-600 mt-1">Accepts: Food</div>`;

                            if(ent.rallyX !== null && ent.rallyY !== null) stats += `<div class="w-full text-center text-xs text-blue-400 mt-1">Rally Point Set</div>`;

                            if (ent.trainingQueue && ent.trainingQueue.length > 0) {
                                stats += this.renderTrainingQueueUI(ent);
                            }

                            if (ent.faction === 'player') {
                                let totalPop = GameState.resources.pop + (GameState.resources.popReserved || 0);
                                if (ent.type === 'keep') {
                                    let disabled = (GameState.resources.food < 50 || totalPop >= GameState.resources.maxPop) ? "disabled style='opacity:0.4'" : "";
                                    cmdGrid.innerHTML += `<button class="action-btn text-xs font-bold" onclick="window.gameInstance.addTrainingToQueue('villager')" ${disabled}><span class="text-xl mb-1">👨‍🌾</span>Train Villager<br><span class="text-[10px] text-yellow-500">50F (8s)</span></button>`;
                                    
                                    let hasHero = GameState.entities.some(e => e instanceof HeroUnit && e.faction === 'player' && !e.isDead);
                                    let heroDisabled = (hasHero || GameState.resources.food < 200 || GameState.resources.gold < 100 || totalPop >= GameState.resources.maxPop) ? "disabled style='opacity:0.4'" : "";
                                    cmdGrid.innerHTML += `<button class="action-btn text-xs font-bold" onclick="window.gameInstance.addTrainingToQueue('hero')" ${heroDisabled}><span class="text-xl mb-1">👑</span>Train Hero<br><span class="text-[10px] text-yellow-500">200F 100G (15s)</span></button>`;
                                    
                                    cmdGrid.innerHTML += `<button class="action-btn text-xs font-bold" onclick="window.gameInstance.startSetRallyCmd()"><span class="text-xl mb-1">🚩</span>Set Rally<br><span class="text-[10px] text-yellow-500">Point</span></button>`;
                                    
                                    if(GameState.currentAge < 3) {
                                        let nextAge = GameState.currentAge + 1;
                                        let costA = AGE_COSTS[nextAge];
                                        let disabledA = (GameState.resources.food < costA.food || GameState.resources.wood < (costA.wood||0) || GameState.resources.gold < (costA.gold||0)) ? "disabled style='opacity:0.4'" : "";
                                        let cTxt = `${costA.food}F ` + (costA.wood ? `${costA.wood}W` : `${costA.gold}G`);
                                        cmdGrid.innerHTML += `<button class="action-btn text-xs font-bold" onclick="window.gameInstance.startAgeUp()" ${disabledA}><span class="text-xl mb-1">🏰</span>Age Up<br><span class="text-[10px] text-yellow-500">${cTxt}</span></button>`;
                                    }
                                } else if (ent.type === 'barracks') {
                                    let disabledM = (GameState.resources.food < 50 || GameState.resources.gold < 20 || totalPop >= GameState.resources.maxPop) ? "disabled style='opacity:0.4'" : "";
                                    let disabledA = (GameState.resources.food < 40 || GameState.resources.gold < 30 || totalPop >= GameState.resources.maxPop) ? "disabled style='opacity:0.4'" : "";
                                    cmdGrid.innerHTML += `<button class="action-btn text-xs font-bold" onclick="window.gameInstance.addTrainingToQueue('militia')" ${disabledM}><span class="text-xl mb-1">🗡️</span>Train Militia<br><span class="text-[10px] text-yellow-500">50F 20G (10s)</span></button>`;
                                    
                                    if(GameState.currentAge >= 2) {
                                        cmdGrid.innerHTML += `<button class="action-btn text-xs font-bold" onclick="window.gameInstance.addTrainingToQueue('archer')" ${disabledA}><span class="text-xl mb-1">🏹</span>Train Archer<br><span class="text-[10px] text-yellow-500">40F 30G (12s)</span></button>`;
                                    }
                                    cmdGrid.innerHTML += `<button class="action-btn text-xs font-bold" onclick="window.gameInstance.startSetRallyCmd()"><span class="text-xl mb-1">🚩</span>Set Rally<br><span class="text-[10px] text-yellow-500">Point</span></button>`;
                                } else if (ent.type === 'blacksmith') {
                                    let wDis = (GameState.matchUpgrades.weapon || GameState.resources.food < 100 || GameState.resources.gold < 50) ? "disabled style='opacity:0.4'" : "";
                                    let aDis = (GameState.matchUpgrades.armor || GameState.resources.food < 100 || GameState.resources.gold < 50) ? "disabled style='opacity:0.4'" : "";
                                    let tDis = (GameState.matchUpgrades.tower || GameState.resources.wood < 150 || GameState.resources.gold < 100) ? "disabled style='opacity:0.4'" : "";
                                    
                                    if(!GameState.matchUpgrades.weapon) cmdGrid.innerHTML += `<button class="action-btn text-xs font-bold" onclick="window.gameInstance.addResearchToQueue('forged_blades')" ${wDis}><span class="text-xl mb-1">⚔️</span>Forged Blade<br><span class="text-[10px] text-yellow-500">100F 50G</span></button>`;
                                    if(!GameState.matchUpgrades.armor) cmdGrid.innerHTML += `<button class="action-btn text-xs font-bold" onclick="window.gameInstance.addResearchToQueue('padded_armor')" ${aDis}><span class="text-xl mb-1">🛡️</span>Padded Armor<br><span class="text-[10px] text-yellow-500">100F 50G</span></button>`;
                                    if(GameState.currentAge >= 3 && !GameState.matchUpgrades.bodkin) cmdGrid.innerHTML += `<button class="action-btn text-xs font-bold" onclick="window.gameInstance.addResearchToQueue('bodkin_arrows')" ${tDis}><span class="text-xl mb-1">🏹</span>Bodkin Arrow<br><span class="text-[10px] text-yellow-500">150W 100G</span></button>`;
                                }
                            }
                        }
                    } else { 
                        if (ent instanceof HeroUnit) {
                            stats = `<span>Level: ${ent.level}</span> <span>XP: ${ent.xp}/${ent.maxXp}</span> <span>Mana: ${Math.round(ent.mana)}/${ent.maxMana}</span> <span>❤️ HP: ${Math.round(ent.hp)}/${ent.maxHp}</span> <span>⚔️ ATK: ${ent.attackDmg}</span>`;
                            if (ent.skillPoints > 0) {
                                stats += `<div class="w-full text-yellow-400 font-bold mt-1 text-xs">Skill Points Available: ${ent.skillPoints}</div>`;
                            }
                            
                            let hLevel = ent.skills.heal.level;
                            let hCost = ent.skills.heal.manaCost;
                            let hReady = (ent.mana >= hCost) && (this.time.now > ent.skills.heal.lastCast + ent.skills.heal.cooldown);
                            let hDis = (!hReady || hLevel === 0) ? "disabled style='opacity:0.4'" : "";
                            let qLabel = hLevel === 0 ? "Learn Q" : `Holy Light<br><span class="text-[10px] text-yellow-500">${hCost}M</span>`;
                            let qOnclick = hLevel === 0 
                                ? (ent.skillPoints > 0 ? `window.gameInstance.learnHeroSkill('heal')` : '')
                                : `window.gameInstance.startCastSpellCmd('heal')`;
                            let qDisabledAttr = (hLevel === 0 && ent.skillPoints === 0) ? "disabled style='opacity:0.4'" : hDis;
                            cmdGrid.innerHTML += `<button class="action-btn text-xs font-bold" onclick="${qOnclick}" ${qDisabledAttr}><span class="text-xl mb-1">😇</span>${qLabel}</button>`;

                            let sLevel = ent.skills.slam.level;
                            let sCost = ent.skills.slam.manaCost;
                            let sReady = (ent.mana >= sCost) && (this.time.now > ent.skills.slam.lastCast + ent.skills.slam.cooldown);
                            let sDis = (!sReady || sLevel === 0) ? "disabled style='opacity:0.4'" : "";
                            let wLabel = sLevel === 0 ? "Learn W" : `Thunderclap<br><span class="text-[10px] text-yellow-500">${sCost}M</span>`;
                            let wOnclick = sLevel === 0
                                ? (ent.skillPoints > 0 ? `window.gameInstance.learnHeroSkill('slam')` : '')
                                : `window.gameInstance.castHeroInstantSpell('slam')`;
                            let wDisabledAttr = (sLevel === 0 && ent.skillPoints === 0) ? "disabled style='opacity:0.4'" : sDis;
                            cmdGrid.innerHTML += `<button class="action-btn text-xs font-bold" onclick="${wOnclick}" ${wDisabledAttr}><span class="text-xl mb-1">⚡</span>${wLabel}</button>`;

                            let bLevel = ent.skills.buff.level;
                            let bCost = ent.skills.buff.manaCost;
                            let bReady = (ent.mana >= bCost) && (this.time.now > ent.skills.buff.lastCast + ent.skills.buff.cooldown);
                            let bDis = (!bReady || bLevel === 0) ? "disabled style='opacity:0.4'" : "";
                            let eLabel = bLevel === 0 ? "Learn E" : `Inner Fire<br><span class="text-[10px] text-yellow-500">${bCost}M</span>`;
                            let eOnclick = bLevel === 0
                                ? (ent.skillPoints > 0 ? `window.gameInstance.learnHeroSkill('buff')` : '')
                                : `window.gameInstance.startCastSpellCmd('buff')`;
                            let eDisabledAttr = (bLevel === 0 && ent.skillPoints === 0) ? "disabled style='opacity:0.4'" : bDis;
                            cmdGrid.innerHTML += `<button class="action-btn text-xs font-bold" onclick="${eOnclick}" ${eDisabledAttr}><span class="text-xl mb-1">🔥</span>${eLabel}</button>`;

                            // Render inventory slots
                            stats += `<div class="w-full text-center text-xs text-yellow-600 mt-2 font-bold">INVENTORY:</div>`;
                            stats += `<div class="w-full flex justify-center gap-2 mt-1">`;
                            for (let i = 0; i < 3; i++) {
                                let item = ent.heroInventory[i];
                                if (item) {
                                    stats += `<button class="action-btn text-[10px] px-2 py-1" onclick="window.gameInstance.useHeroItem(${i})">${item === 'potion' ? '🧪 Potion' : '📖 Tome'}</button>`;
                                } else {
                                    stats += `<div class="border border-dashed border-gray-600 w-16 h-8 flex items-center justify-center text-[10px] text-gray-500">Empty</div>`;
                                }
                            }
                            stats += `</div>`;
                        } else {
                            stats = `<span>❤️ HP: ${Math.round(ent.hp)} / ${ent.maxHp}</span>`; 
                            if(ent.attackDmg) stats += `<span>⚔️ ATK: ${ent.attackDmg}</span>`; 
                            if(ent.inventory && ent.inventory.type) stats += `<span>🎒 Carry: ${ent.inventory.amount}/15 ${getResourceDisplayName(ent.inventory.type)}</span>`;
                            if(ent.currentJob) stats += `<span>🛠️ Job: ${ent.currentJob.type} ${ent.currentJob.resourceType ? getResourceDisplayName(ent.currentJob.resourceType) : ''}</span>`;
                        }

                        if (ent.faction === 'player') {
                            if (ent.type === 'villager') {
                                let houseDis = GameState.resources.wood < 50 ? "disabled style='opacity:0.4'" : "";
                                let barrxDis = GameState.resources.wood < 100 ? "disabled style='opacity:0.4'" : "";
                                let farmDis = GameState.resources.wood < 60 ? "disabled style='opacity:0.4'" : "";
                                let towerDis = GameState.resources.wood < 120 || GameState.resources.gold < 40 ? "disabled style='opacity:0.4'" : "";
                                let wallDis = GameState.resources.wood < 10 ? "disabled style='opacity:0.4'" : "";
                                let smithDis = GameState.resources.wood < 150 || GameState.resources.gold < 100 ? "disabled style='opacity:0.4'" : "";
                                let lumberDis = GameState.resources.wood < 80 ? "disabled style='opacity:0.4'" : "";
                                let millDis = GameState.resources.wood < 80 ? "disabled style='opacity:0.4'" : "";
                                let miningDis = GameState.resources.wood < 80 ? "disabled style='opacity:0.4'" : "";
                                let storeDis = GameState.resources.wood < 120 ? "disabled style='opacity:0.4'" : "";
                                
                                cmdGrid.innerHTML += `<button class="action-btn text-[10px] font-bold" onclick="window.gameInstance.startBuildingCmd('house')" ${houseDis}><span class="text-lg mb-1">🏠</span>House<br><span class="text-[8px] text-yellow-500">50W</span></button>`;
                                cmdGrid.innerHTML += `<button class="action-btn text-[10px] font-bold" onclick="window.gameInstance.startBuildingCmd('farm')" ${farmDis}><span class="text-lg mb-1">🌾</span>Farm<br><span class="text-[8px] text-yellow-500">60W</span></button>`;
                                cmdGrid.innerHTML += `<button class="action-btn text-[10px] font-bold" onclick="window.gameInstance.startBuildingCmd('lumber_camp')" ${lumberDis}><span class="text-lg mb-1">🪵</span>Lumber C.<br><span class="text-[8px] text-yellow-500">80W</span></button>`;
                                cmdGrid.innerHTML += `<button class="action-btn text-[10px] font-bold" onclick="window.gameInstance.startBuildingCmd('mill')" ${millDis}><span class="text-lg mb-1">🍞</span>Mill<br><span class="text-[8px] text-yellow-500">80W</span></button>`;
                                cmdGrid.innerHTML += `<button class="action-btn text-[10px] font-bold" onclick="window.gameInstance.startBuildingCmd('mining_camp')" ${miningDis}><span class="text-lg mb-1">⛏️</span>Mining C.<br><span class="text-[8px] text-yellow-500">80W</span></button>`;
                                cmdGrid.innerHTML += `<button class="action-btn text-[10px] font-bold" onclick="window.gameInstance.startBuildingCmd('storehouse')" ${storeDis}><span class="text-lg mb-1">📦</span>Storehouse<br><span class="text-[8px] text-yellow-500">120W</span></button>`;
                                cmdGrid.innerHTML += `<button class="action-btn text-[10px] font-bold" onclick="window.gameInstance.startBuildingCmd('wall')" ${wallDis}><span class="text-lg mb-1">🧱</span>Wall<br><span class="text-[8px] text-yellow-500">10W</span></button>`;
                                
                                if(GameState.currentAge >= 2) {
                                    cmdGrid.innerHTML += `<button class="action-btn text-[10px] font-bold" onclick="window.gameInstance.startBuildingCmd('barracks')" ${barrxDis}><span class="text-lg mb-1">⛺</span>Barracks<br><span class="text-[8px] text-yellow-500">100W</span></button>`;
                                    cmdGrid.innerHTML += `<button class="action-btn text-[10px] font-bold" onclick="window.gameInstance.startBuildingCmd('tower')" ${towerDis}><span class="text-lg mb-1">🗼</span>Tower<br><span class="text-[8px] text-yellow-500">120W 40G</span></button>`;
                                    cmdGrid.innerHTML += `<button class="action-btn text-[10px] font-bold" onclick="window.gameInstance.startBuildingCmd('blacksmith')" ${smithDis}><span class="text-lg mb-1">⚒️</span>Smithy<br><span class="text-[8px] text-yellow-500">150W 100G</span></button>`;
                                }
                            } else if (ent.type === 'militia' || ent.type === 'archer') {
                                cmdGrid.innerHTML += `<button class="action-btn text-[10px] font-bold" onclick="window.gameInstance.startAttackMoveCmd()"><span class="text-lg mb-1">⚔️</span>Attack<br><span class="text-[8px] text-yellow-500">Move</span></button>`;
                                
                                let aggActive = ent.stance === 'AGGRESSIVE' ? 'border-yellow-400 bg-yellow-950 bg-opacity-40' : '';
                                let defActive = ent.stance === 'DEFENSIVE' ? 'border-yellow-400 bg-yellow-950 bg-opacity-40' : '';
                                let stdActive = ent.stance === 'STAND_GROUND' ? 'border-yellow-400 bg-yellow-950 bg-opacity-40' : '';
                                
                                cmdGrid.innerHTML += `<button class="action-btn text-[10px] font-bold ${aggActive}" onclick="window.gameInstance.setUnitStance('AGGRESSIVE')"><span class="text-lg mb-1">⚔️</span>Aggressive</button>`;
                                cmdGrid.innerHTML += `<button class="action-btn text-[10px] font-bold ${defActive}" onclick="window.gameInstance.setUnitStance('DEFENSIVE')"><span class="text-lg mb-1">🛡️</span>Defensive</button>`;
                                cmdGrid.innerHTML += `<button class="action-btn text-[10px] font-bold ${stdActive}" onclick="window.gameInstance.setUnitStance('STAND_GROUND')"><span class="text-lg mb-1">🧱</span>Hold Stance</button>`;
                            }
                        }
                    }
                } else if(GameState.selectedEntities.length > 1) {
                    let vCount = GameState.selectedEntities.filter(e => e.type === 'villager').length;
                    let mCount = GameState.selectedEntities.filter(e => e.type === 'militia').length;
                    let aCount = GameState.selectedEntities.filter(e => e.type === 'archer').length;
                    title = "Group Selection"; 
                    desc = `${GameState.selectedEntities.length} units selected.`;
                    stats = `<span>👨‍🌾 Villagers: ${vCount}</span><span>🗡️ Militia: ${mCount}</span><span>🏹 Archers: ${aCount}</span>`;
                    
                    if (mCount > 0 || aCount > 0) {
                        cmdGrid.innerHTML += `<button class="action-btn text-[10px] font-bold" onclick="window.gameInstance.startAttackMoveCmd()"><span class="text-lg mb-1">⚔️</span>Attack<br><span class="text-[8px] text-yellow-500">Move</span></button>`;
                        cmdGrid.innerHTML += `<button class="action-btn text-[10px] font-bold" onclick="window.gameInstance.setUnitStance('AGGRESSIVE')"><span class="text-lg mb-1">⚔️</span>Aggressive</button>`;
                        cmdGrid.innerHTML += `<button class="action-btn text-[10px] font-bold" onclick="window.gameInstance.setUnitStance('DEFENSIVE')"><span class="text-lg mb-1">🛡️</span>Defensive</button>`;
                        cmdGrid.innerHTML += `<button class="action-btn text-[10px] font-bold" onclick="window.gameInstance.setUnitStance('STAND_GROUND')"><span class="text-lg mb-1">🧱</span>Hold Stance</button>`;
                    }
                }
                document.getElementById('ui-title').innerText = title; document.getElementById('ui-desc').innerText = desc; document.getElementById('ui-stats').innerHTML = stats;
            }

            drawMinimap() {
                const canvas = document.getElementById('minimap-canvas'); const ctx = canvas.getContext('2d');
                canvas.width = 200; canvas.height = 200;
                ctx.fillStyle = '#111'; ctx.fillRect(0, 0, canvas.width, canvas.height);
                
                let scaleX = canvas.width / GRID_SIZE; let scaleY = canvas.height / GRID_SIZE;
                for(let x=0; x<GRID_SIZE; x++) {
                    for(let y=0; y<GRID_SIZE; y++) {
                        let fogVal = (GameState.fogGrid && GameState.fogGrid[x]) ? GameState.fogGrid[x][y] : 2;
                        if (fogVal === 0) {
                            ctx.fillStyle = '#000000';
                        } else {
                            if(GameState.gridMap[x][y] === 0) ctx.fillStyle = (fogVal === 1) ? '#174019' : '#2e7d32'; 
                            else if(GameState.gridMap[x][y] === 1) ctx.fillStyle = (fogVal === 1) ? '#382721' : '#6d4c41'; 
                            else ctx.fillStyle = (fogVal === 1) ? '#0d3010' : '#1b5e20';
                        }
                        let mx = (x - y) * (scaleX/2) + (canvas.width/2); let my = (x + y) * (scaleY/2);
                        ctx.fillRect(mx, my, scaleX+0.5, scaleY+0.5); 
                    }
                }
                GameState.entities.forEach(e => {
                    let cx = Phaser.Math.Clamp(Math.round(e.cartX), 0, GRID_SIZE - 1);
                    let cy = Phaser.Math.Clamp(Math.round(e.cartY), 0, GRID_SIZE - 1);
                    let fogVal = (GameState.fogGrid && GameState.fogGrid[cx]) ? GameState.fogGrid[cx][cy] : 2;
                    
                    if (fogVal === 0) return;
                    if (e.faction === 'enemy' && e instanceof RTSUnit && fogVal !== 2) return;

                    ctx.fillStyle = e.faction === 'enemy' ? '#ff0000' : (e.faction==='player' ? '#4fc3f7' : '#fbc02d');
                    if(e instanceof RTSBuilding) ctx.fillStyle = e.faction === 'enemy' ? '#8b0000' : '#ffffff';
                    if(e.type==='tree' || e.type==='berry') ctx.fillStyle = '#1b5e20';
                    if(e.type==='bandit_camp') ctx.fillStyle = '#ff00ff'; 
                    if(e.type==='boss') ctx.fillStyle = '#ff00ff';
                    
                    let mx = (e.cartX - e.cartY) * (scaleX/2) + (canvas.width/2); let my = (e.cartX + e.cartY) * (scaleY/2);
                    let size = (e.type==='bandit_camp'||e.type==='boss') ? 5 : 3;
                    ctx.fillRect(mx-1, my-1, size, size);
                });

                let cam = this.cameras.main;
                let cw = cam.width / cam.zoom; let ch = cam.height / cam.zoom;
                let centerPoint = cam.getWorldPoint(cam.width/2, cam.height/2);
                let centerCart = isoToCart(centerPoint.x, centerPoint.y);
                let cx = (centerCart.x - centerCart.y) * (scaleX/2) + (canvas.width/2);
                let cy = (centerCart.x + centerCart.y) * (scaleY/2);
                
                let boxW = (cw / TILE_W) * scaleX;
                let boxH = (ch / TILE_H) * scaleY * 2; 
                
                ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 1;
                ctx.strokeRect(cx - boxW/2, cy - boxH/2, boxW, boxH);
            }

            updateFogOfWar() {
                if (GameState.isMenu || GameState.gameOver || GameState.isPaused) return;

                if (!GameState.fogGrid || GameState.fogGrid.length === 0) {
                    GameState.fogGrid = [];
                    for (let x = 0; x < GRID_SIZE; x++) {
                        GameState.fogGrid[x] = [];
                        for (let y = 0; y < GRID_SIZE; y++) {
                            GameState.fogGrid[x][y] = 0;
                        }
                    }
                }

                if (GameState.currentMode.id === 'sandbox') {
                    for (let x = 0; x < GRID_SIZE; x++) {
                        for (let y = 0; y < GRID_SIZE; y++) {
                            GameState.fogGrid[x][y] = 2;
                        }
                    }
                } else {
                    for (let x = 0; x < GRID_SIZE; x++) {
                        for (let y = 0; y < GRID_SIZE; y++) {
                            if (GameState.fogGrid[x][y] === 2) {
                                GameState.fogGrid[x][y] = 1;
                            }
                        }
                    }

                    GameState.entities.forEach(ent => {
                        if (ent.faction === 'player' && !ent.isDead) {
                            let visionRange = 6;
                            if (ent.type === 'keep') visionRange = 10;
                            else if (ent.type === 'tower') visionRange = 9;
                            else if (ent.type === 'archer') visionRange = 8;
                            else if (ent.type === 'house' || ent.type === 'barracks') visionRange = 7;

                            if (GameState.dayNightCycle === 'night') {
                                visionRange = Math.max(3, Math.round(visionRange * 0.8));
                            }

                            let cx = Math.round(ent.cartX);
                            let cy = Math.round(ent.cartY);

                            let startX = Math.max(0, cx - visionRange);
                            let endX = Math.min(GRID_SIZE - 1, cx + visionRange + ent.gridWidth - 1);
                            let startY = Math.max(0, cy - visionRange);
                            let endY = Math.min(GRID_SIZE - 1, cy + visionRange + ent.gridHeight - 1);

                            for (let x = startX; x <= endX; x++) {
                                for (let y = startY; y <= endY; y++) {
                                    let dx = x - (cx + (ent.gridWidth - 1) / 2);
                                    let dy = y - (cy + (ent.gridHeight - 1) / 2);
                                    if (dx*dx + dy*dy <= visionRange*visionRange) {
                                        GameState.fogGrid[x][y] = 2;
                                    }
                                }
                            }
                        }
                    });
                }

                GameState.entities.forEach(ent => {
                    let cx = Math.round(ent.cartX);
                    let cy = Math.round(ent.cartY);
                    cx = Phaser.Math.Clamp(cx, 0, GRID_SIZE - 1);
                    cy = Phaser.Math.Clamp(cy, 0, GRID_SIZE - 1);
                    let fogVal = GameState.fogGrid[cx][cy];

                    if (ent.faction === 'enemy') {
                        if (ent instanceof RTSUnit) {
                            let isVisible = (fogVal === 2);
                            ent.setVisible(isVisible);
                            if (ent.hpBar) ent.hpBar.visible = isVisible;
                            if (ent.hpBarBg) ent.hpBarBg.visible = isVisible;
                            if (ent.selectionRing) ent.selectionRing.visible = isVisible && GameState.selectedEntities.includes(ent);
                        } else if (ent instanceof RTSBuilding) {
                            let isVisible = (fogVal > 0);
                            ent.setVisible(isVisible);
                            if (ent.hpBar) ent.hpBar.visible = isVisible;
                            if (ent.hpBarBg) ent.hpBarBg.visible = isVisible;
                            if (ent.selectionRing) ent.selectionRing.visible = isVisible && GameState.selectedEntities.includes(ent);
                        }
                    } else if (ent.faction === 'neutral') {
                        let isVisible = (fogVal > 0);
                        ent.setVisible(isVisible);
                        if (ent.hpBar) ent.hpBar.visible = isVisible;
                        if (ent.hpBarBg) ent.hpBarBg.visible = isVisible;
                    }
                });

                if (this.fogGraphics) {
                    this.fogGraphics.clear();
                    for (let x = 0; x < GRID_SIZE; x++) {
                        for (let y = 0; y < GRID_SIZE; y++) {
                            let fogVal = GameState.fogGrid[x][y];
                            if (fogVal === 0) {
                                drawIsoDiamond(this.fogGraphics, x, y, 0x000000, 1.0);
                            } else if (fogVal === 1) {
                                drawIsoDiamond(this.fogGraphics, x, y, 0x000000, 0.5);
                            }
                        }
                    }
                }
            }

            learnHeroSkill(skillId) {
                let hero = GameState.selectedEntities[0];
                if (hero && hero instanceof HeroUnit && hero.skillPoints > 0) {
                    let skill = hero.skills[skillId];
                    if (skill && skill.level < skill.maxLevel) {
                        skill.level++;
                        hero.skillPoints--;
                        showSysToast(`Learned ${skill.name} Level ${skill.level}!`);
                        this.updateUIContext();
                    }
                }
            }

            startCastSpellCmd(skillId) {
                GameState.commandMode = 'cast_' + skillId;
                showSysToast(`Spell Mode: Click target to cast ${skillId === 'heal' ? 'Holy Light' : 'Inner Fire'}`);
            }

            castHeroInstantSpell(skillId) {
                let hero = GameState.selectedEntities[0];
                if (hero && hero instanceof HeroUnit) {
                    if (skillId === 'slam') {
                        this.castThunderclap(hero);
                    }
                }
            }

            castHolyLight(hero, target) {
                let skill = hero.skills.heal;
                if (hero.mana < skill.manaCost) return;
                
                let healAmount = skill.level * 75;
                target.hp = Math.min(target.maxHp, target.hp + healAmount);
                hero.mana -= skill.manaCost;
                skill.lastCast = this.time.now;
                
                SoundSynth.playSpell();
                let flash = this.add.rectangle(target.x, target.y - 15, 40, 60, 0x4fc3f7, 0.4);
                flash.depth = target.depth + 1;
                this.tweens.add({ targets: flash, alpha: 0, scaleY: 0.1, duration: 600, onComplete: () => flash.destroy() });
                
                this.showFloatingText(target.cartX, target.cartY, `+${healAmount} HP`, "#00ff00");
                this.updateUIContext();
            }

            castInnerFire(hero, target) {
                let skill = hero.skills.buff;
                if (hero.mana < skill.manaCost) return;
                
                let dmgBonus = skill.level * 5;
                target.attackDmg += dmgBonus;
                hero.mana -= skill.manaCost;
                skill.lastCast = this.time.now;
                
                SoundSynth.playSpell();
                let ring = this.add.ellipse(target.x, target.y, 40, 20, 0xff5722, 0.4);
                ring.depth = target.depth - 0.1;
                this.tweens.add({ targets: ring, alpha: 0, scaleX: 1.5, scaleY: 1.5, duration: 800, onComplete: () => ring.destroy() });
                
                this.showFloatingText(target.cartX, target.cartY, `Inner Fire! (+${dmgBonus} ATK)`, "#ffaa00");
                
                this.time.delayedCall(15000, () => {
                    if (target && !target.isDead) {
                        target.attackDmg -= dmgBonus;
                        this.showFloatingText(target.cartX, target.cartY, "Inner Fire Expired", "#ffaa00");
                    }
                });
                
                this.updateUIContext();
            }

            castThunderclap(hero) {
                let skill = hero.skills.slam;
                if (hero.mana < skill.manaCost) return;
                
                let damage = skill.level * 40;
                hero.mana -= skill.manaCost;
                skill.lastCast = this.time.now;
                
                SoundSynth.playSpell();
                this.cameras.main.shake(150, 0.008);
                
                let blast = this.add.ellipse(hero.x, hero.y, 20, 10, 0xffeb3b, 0.5);
                blast.depth = hero.depth - 0.1;
                this.tweens.add({ targets: blast, width: 240, height: 120, alpha: 0, duration: 400, onComplete: () => blast.destroy() });
                
                this.showFloatingText(hero.cartX, hero.cartY, "Thunderclap!", "#ffd700");
                
                GameState.entities.forEach(ent => {
                    if (ent.faction === 'enemy' && !ent.isDead) {
                        let d = Phaser.Math.Distance.Between(hero.cartX, hero.cartY, ent.cartX, ent.cartY);
                        if (d <= 3.5) {
                            ent.takeDamage(damage);
                        }
                    }
                });
                
                this.updateUIContext();
            }

            startCollectItemJob(hero, item) {
                hero.clearWorkOrder();
                hero.currentJob = { type: 'collect', targetId: item.id };
                hero.state = 'MOVING';
                hero.path = this.calculateAStar(Math.round(hero.cartX), Math.round(hero.cartY), item.cartX, item.cartY, item);
            }

            useHeroItem(index) {
                let hero = GameState.selectedEntities[0];
                if (hero && hero instanceof HeroUnit) {
                    let item = hero.heroInventory[index];
                    if (item) {
                        if (item === 'potion') {
                            hero.hp = Math.min(hero.maxHp, hero.hp + 100);
                            this.showFloatingText(hero.cartX, hero.cartY, "+100 HP", "#00ff00");
                        } else if (item === 'tome') {
                            hero.gainXp(50);
                            this.showFloatingText(hero.cartX, hero.cartY, "+50 XP", "#ffd700");
                        }
                        hero.heroInventory.splice(index, 1);
                        this.updateUIContext();
                    }
                }
            }

            setUnitStance(stance) {
                GameState.selectedEntities.forEach(ent => {
                    if (ent instanceof RTSUnit && ent.faction === 'player') {
                        ent.stance = stance;
                        // Reset guarding/aggressive scanning coordinates
                        ent.guardPosition = { x: Math.round(ent.cartX), y: Math.round(ent.cartY) };
                    }
                });
                this.updateUIContext();
                showSysToast("Stance set to: " + stance);
            }
        }
