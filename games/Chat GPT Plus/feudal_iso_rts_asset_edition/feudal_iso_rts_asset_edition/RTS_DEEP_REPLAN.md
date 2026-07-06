# Feudal Iso Kingdoms - Deep Replan

Date: 2026-07-06

## Research Read

The target should move away from "wave defense prototype" and toward a compact old-school RTS: readable base, meaningful economy, enemy pressure, and campaign-style objectives.

### Reference Lessons

- Age of Empires II: Definitive Edition
  - Official learn-to-play material frames the game around multiple ways to play: campaigns, skirmish, multiplayer, custom games.
  - Campaigns are scenario chains with story, varied objectives, and large battles.
  - Civilizations matter because each has bonuses, unique units, and technology tree differences.
  - Takeaway: our modes need different rules and objective structures, not just different starting resources.

- Warcraft III: Reforged
  - Official page emphasizes legendary campaigns, 62 missions, four races, unique strategies, units, abilities, and champions.
  - Takeaway: add one hero/champion layer and make each kingdom feel like more than a stat color.

- StarCraft II
  - Official page emphasizes clear race identity, story/versus/co-op/custom modes, and approachable mode variety.
  - Blizzard's co-op notes describe objective-based scenarios, commander identity, random mission selection, difficulty choice, and commander progression.
  - Takeaway: campaign/survival can borrow objective-based missions and commander-style kingdom perks without needing full multiplayer.

- OpenRA
  - Official project messaging highlights modern RTS expectations: attack-move, stances, production queues, hotkeys, fog of war, veterancy, custom maps, and sidebar usability.
  - Takeaway: prioritize controls/readability before adding more units.

- 0 A.D.
  - Current official release notes highlight faction identity and flexible economies, including a semi-nomadic faction design.
  - Takeaway: kingdom identity should alter play patterns, not only numbers.

## Current Build Assessment

### Already Strong

- Classic menu direction is much better than brochure-style copy.
- Asset pack exists for terrain, buildings, units, resources, and source sheets.
- Core economy exists: food, wood, gold, villagers, drop-off logic, farms, houses, barracks, market.
- Combat loop exists: melee, ranged projectiles, towers, siege waves, damage classes.
- Age/tech system exists with practical upgrades.
- Audio layer exists: procedural music/SFX plus voice barks.
- New control layer exists: stances and shift-queued orders.

### Biggest Gaps

- Modes are mostly parameter presets; they do not yet feel like different games.
- Enemy is still a wave spawner, not an opponent with economy, scouting, production, and retreats.
- Campaign is not yet campaign-like: no chapter map, scenario scripts, named characters, or mission-specific objectives.
- Map feels small because the start area is dense and there is no exploration/fog/expansion pressure.
- Production is too instant; no queues, rally points, training progress, or worker construction time.
- Unit control is missing key RTS comfort: attack-move, control groups, idle worker alert, rally points, patrol/guard.
- Visual readability still needs work: silhouettes, selected health bars, attack range, building footprint, blocked tiles, and damage/death feedback.
- Kingdoms are mostly passive bonuses; they need one defining unit, tech, or power each.
- Save/load is a single browser save plus export; it lacks save slots and campaign progression.

## New Direction

Working title direction: "Feudal Iso Kingdoms: Crownfall Chapters"

Core promise: a 12-18 minute browser RTS match with AoE-style economy, Warcraft-style hero flavor, OpenRA-style controls, and StarCraft-style objective pressure.

Do not chase massive unit counts yet. Win through clarity, pressure, and identity.

## Phase 2 - Controls, Readability, and Real RTS Comfort

Goal: make the current game feel good under the mouse before adding deeper content.

Tasks:
- Add attack-move command and button/hotkey.
- Add control groups `1-4`.
- Add rally points for Keep and Barracks.
- Add production queues with progress bars instead of instant unit spawn.
- Add idle villager alert and click-to-cycle.
- Add selected unit health bars and clearer damage/death feedback.
- Add building footprint preview with blocked-tile highlights.
- Add range circles for towers/archers while selected.
- Add minimap pings for waves, idle workers, and attacks.

Gate:
- Player can select, command, queue, train, rally, and respond to attacks without reading instructions.

## Phase 3 - Bigger Map and Exploration Pressure

Goal: fix the "map is small" feeling without only increasing grid size.

Tasks:
- Split the map into named regions: village core, forest edge, gold ridge, ford/river, enemy border, ruins.
- Add fog of war and explored memory.
- Add 2-3 expansion sites with high-value resource clusters.
- Add neutral camps/ruins that reward scouting.
- Add terrain readability: roads, cliffs/blocked water, bridges/fords, buildable clearings.
- Rebalance camera start and minimap so the world feels larger immediately.

Gate:
- Player has a reason to scout, expand, defend routes, and care about map control.

## Phase 4 - Enemy Base AI

Goal: replace "timer enemies" with an opponent that looks alive.

Tasks:
- Give enemy a base, workers, resource income, barracks, and simple tech pacing.
- Add AI states: opening economy, scout, defend, raid, push, retreat, rebuild.
- Add composition response: train more skirmishers vs archers, spearmen vs knights, siege vs towers.
- Keep wave pressure as a neutral threat only in Survival, not as the main skirmish AI.
- Add difficulty personalities: Story turtle, Standard balanced, Hard raider.

Gate:
- In Skirmish, the enemy can win by building an army and attacking the player's economy, not just by spawned waves.

## Phase 5 - Campaign Chapters

Goal: make Campaign actually feel like Warcraft/AoE campaign selection.

Tasks:
- Add chapter select map with locked/unlocked mission nodes.
- Add 4 first chapters:
  - Chapter 1: Rebuild the village and survive first raid.
  - Chapter 2: Secure the gold ridge and destroy a bandit camp.
  - Chapter 3: Escort a caravan across the ford.
  - Chapter 4: Siege the rival keep.
- Add short dialogue panels with portraits before/after objectives.
- Add mission scripting: triggers, reinforcements, named enemies, optional objectives.
- Add rewards between missions: unlock kingdom tech, hero skill, or starting resource bonus.

Gate:
- Campaign has a reason to continue after one match.

## Phase 6 - Kingdom Identity and Hero Layer

Goal: make the kingdom choice feel like a race/faction choice.

Tasks:
- Give each kingdom one signature technology and one signature unit or power.
- Add one player champion unit with leveling and 2 active abilities.
- Keep hero limited so it improves flavor without turning into an RPG.
- Add kingdom-specific UI banner, color, and short music motif.

Gate:
- France, Denmark, England, Japan, etc. should change what the player wants to build first.

## Phase 7 - Asset and Audio Pass

Goal: remove remaining "AI asset sheet" feeling through consistency and feedback.

Tasks:
- Normalize sprite scale, outline, shadows, and team-color marks.
- Add 4-direction or 8-direction idle/move/attack frames for main units.
- Add building construction stages and rubble/death states.
- Add real music stems or richer procedural layers for menu, calm economy, battle, and victory.
- Replace generic TTS lines with short faction-flavored barks where browser voice quality allows.
- Add SFX for gather, train complete, building placed, attack impact, death, alert, victory.

Gate:
- Screenshot should read as a deliberate retro RTS, not mixed generated assets.

## Phase 8 - Persistence and Polish

Goal: make it feel like a game you return to.

Tasks:
- Add save slots with mission name, kingdom, age, score, timestamp.
- Add profile progression: unlocked chapters, best survival wave, best skirmish score.
- Add settings: volume sliders, speech toggle, graphics scale, hotkey reference.
- Add performance budget pass: object pooling, path cache review, minimap throttling, culling.
- Add browser smoke tests for menu, start, selection, queue, training, save/load.

Gate:
- The game can survive repeated play sessions without feeling fragile.

## Immediate Next Sprint

Best next implementation order:

1. Attack-move and control groups.
2. Production queue/rally points.
3. Idle villager alert.
4. Fog of war plus larger-feeling regions.
5. First enemy base AI skeleton.

Reason:
- These five directly answer the user's complaints: gameplay feels weak, map feels small, and modes do not yet have depth.
- They also build on systems already present, so the work has less risk than jumping straight into new art or campaign cinematics.

## Non-Goals For Now

- Do not add multiplayer yet.
- Do not add dozens of units yet.
- Do not rebuild the engine in Phaser or another framework mid-contest.
- Do not chase huge maps until fog, regions, and expansion pressure make the current map feel purposeful.
- Do not add more menu copy; make the UI act like a game instead of explaining the game.

## Source Links

- Age of Empires II game modes and campaigns: https://www.ageofempires.com/learn-to-play/civilizations-game-modes-aoe2/
- Age of Empires II controls/resources: https://www.ageofempires.com/learn-to-play/control-resources-aoe2/
- Warcraft III: Reforged official page: https://warcraft3.blizzard.com/en-us/
- StarCraft II official page: https://starcraft2.blizzard.com/en-us/
- StarCraft II Co-op Missions official article: https://news.blizzard.com/en-us/article/19930660/legacy-of-the-void-features-co-op-missions
- OpenRA official page: https://www.openra.net/
- OpenRA about page: https://www.openra.net/about/
- 0 A.D. official page: https://play0ad.com/
