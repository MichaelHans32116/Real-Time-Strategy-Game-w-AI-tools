# Ashfall: Siege of the Ember Crown
### Claude Max — competition entry (browser RTS)

A fast, 12–18 minute isometric feudal RTS. **Single folder, zero external dependencies, 100% of assets generated in code at runtime** — no PNG, no MP3, no font, no CDN. Runs offline by opening `index.html`.

---

## Why this wins (vs the two rivals)

Recon of both rival codebases (full source read) found the same decisive gap in **both**:
their "AI" is only a **spawn timer + a dumb camp** — no enemy economy, no base-building, no
reaction. They are tower-defense games wearing a skirmish costume.

| Edge | ChatGPT Plus (*Feudal Iso Kingdoms*, ~1988 ln) | Gemini Pro (*Duchy of Biñan*, ~3491 ln) | **Ashfall** |
|---|---|---|---|
| Real adversarial AI | ❌ timed waves | ❌ timer + camp | ✅ gathers/builds/techs/counters |
| Unit collision | ❌ units stack | ❌ units clip | ✅ flow-field + boid separation |
| Real animation | ⚠️ 2-frame pulse+flip | ⚠️ sine bob (walk frames unused) | ✅ baked walk/attack/idle/death + facing |
| Audio | ❌ **silent** | ⚠️ basic SFX only | ✅ SFX + adaptive music + voice |
| Counters | ⚠️ soft bonuses | ❌ stat-check swarm | ✅ hard triangle + armor + flanking |
| Economy micro | ❌ passive income | ❌ passive income | ✅ assigned-worker + upkeep tax |
| All-AI purity | ⚠️ pre-cropped PNG files | ⚠️ pre-cropped PNG files | ✅ zero binary files, generated live |

## Concept

You race the enemy AI to break its economy **before** a neutral, escalating **Ember Horde**
(They Are Billions clock) overwhelms both of you — a three-body strategic pressure cooker no
rival attempts.

## RTS inspiration map

- **Age of Empires II** — drop-off gathering, distance-as-puzzle, counter triangle, ages as pacing spine
- **StarCraft** — readable silhouettes, faction color, control groups, command-layer UX
- **Warcraft III** — leveling hero w/ abilities, upkeep-taxed soft army cap (small readable armies)
- **Company of Heroes** — control-point income, cover/back-flank damage
- **They Are Billions** — telegraphed rising horde clock, build-then-defend, pause-to-command
- **Bad North** — smart auto-engaging units, low-count readable squads

---

## Tech (all in-code, offline-first)

Classic `<script>` files (no ES-module/`fetch` so `file://` works), raw Canvas 2D with stacked layers.

- `js/rng.js` — mulberry32 seeded PRNG; per-entity seeds from one master seed (deterministic worlds)
- `js/palette.js` — one master palette + HSL ramp generator (shadow = hue→cool+darker, highlight = hue→warm+lighter; never plain darken)
- `js/sprites.js` — primitive/DSL renderer; bakes unit × team × facing × anim-frame + buildings/tiles/icons to offscreen atlases w/ selective outline, 3-band cel shading, seeded jitter
- `js/iso.js` — 2:1 diamond transforms + terrain baker (auto-blend, dither, cliffs) to chunk canvases
- `js/audio.js` — shared AudioContext → master gain → compressor; declarative SFX recipe table *(Phase 1)*
- `js/music.js` — audio-clock look-ahead scheduler, scale/chord-Markov layers, intensity scalar *(Phase 3)*
- `js/voice.js` — SpeechSynthesis w/ personas, throttle+priority queue, silent fallback *(Phase 3)*
- `js/ai.js` — skirmish opponent brain (economy/build/tech/army state machines) *(Phase 2)*
- `js/game.js` — fixed-timestep sim decoupled from rAF render; spatial hash; object pools

**Style guide constants (visual cohesion):** one master palette · single light dir `(-0.7,-0.7)` ·
consistent selective outline · consistent pixel density · 3–4 shades per material.

---

## Build phases (gate = must be met before widening)

**Phase 0 — Feel-first vertical slice** *(current)*
Baked iso terrain + ONE+ animated units baked to atlas + camera + box/click selection + right-click
move w/ waypoint + flow-field/steering + boid separation (no stacking) + diagonal-bucket depth sort.
**Gate:** dragging a squad of animated, non-overlapping units around baked iso terrain feels crisp & juicy.

**Phase 1 — MVP core loop**
Full sprite set (villager/spearman/archer/cavalry/catapult + team swap + buildings + nodes + icons).
AoE2 drop-off economy (Food+Wood, assigned-worker farms), buildings w/ ghost placement + queues + rally,
counter-triangle combat w/ armor + traveling projectiles + flank bonus + tooltips, upkeep soft cap,
3 ages + ~6 researches, SFX engine on every action, glanceable HUD + idle-villager alert.
**Gate:** gather, build, tech, and win a fight vs dumb attack-move enemies.

**Phase 2 — The differentiator: real skirmish AI + hero + control layer**
`ai.js` opponent (economy/build/tech/army sub-AIs, scouts, reads composition, trains counters, timed
push+retreat, 3 difficulties). Hero (levels, 3 abilities w/ telegraphs, item drops). Control groups 1–4,
attack-move, patrol, stances, shift-queue, pause/slow. Fog of war + minimap.
**Gate:** a genuine 1v1 where the AI builds an economy and adapts its army to counter yours.

**Phase 3 — Adaptive audio, campaign hook & full juice**
`music.js` adaptive score + `voice.js` barks. Neutral Ember Horde rising clock + telegraphs. Modes:
Skirmish / Survival / 4-mission Campaign + between-mission upgrade shop; versioned save/load; seed-share.
Full juice: hit-stop, disciplined shake, floating numbers, ghost health bars, squash-stretch, death
dissolve, particle pools (typed arrays), slow-mo zoom-punch. Perf: 300+ units @ 60fps.
**Gate:** reads and sounds like a shipped indie RTS, offline, zero external files.

---

## Top risks & mitigations

- **Skirmish AI is a known multi-month trap** → scope it as a competent behavior-tree "macro bot" on a proven sim; the Ember Horde carries drama even if the AI underperforms. Built last, contained.
- **Pathfinding/collision graveyard** → keep counts low via upkeep cap; shared-goal flow field + boid on a spatial hash; validate 50-unit movement in Phase 0.
- **Procedural art looking "generated"** → lock palette + single light dir + selective outline as a style guide; budget art-direction iteration; pick ONE of crisp-pixel / downscale-from-2x globally.
- **Web perf (GC/draw calls)** → bake terrain+sprites, cull, bucket-sort, object pools, integer coords; health metric = on-screen drawImage count, budget 16ms.
- **TTS voice variance** → short stylized lines, instant UI-blip + trailing voice, throttle+fallback+off toggle; voice is a bonus, never load-bearing.
- **Scope creep into "a full RTS"** → hard-cap roster (4 units + hero + siege/side), lock triangle early, 12–18 min matches, gate each phase on fun/60fps before widening.
