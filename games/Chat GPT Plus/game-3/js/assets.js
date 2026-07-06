// assets.js — loads the AI-generated PNGs (no fetch, so file:// works). Hardcoded
// manifest mirrors tools/gen_assets.py output.
const Assets = (function(){
  const TILE_NAMES = ["grass","grass_tree","dirt","ash","stone","gold","water"];
  const CLASSES = ["villager","spearman","archer","knight","marshal"];
  const TEAMS = ["blue","red"];
  const BUILDINGS = ["keep","house","farm","barracks","lumber_camp","tower"];
  const NODES = ["tree","bush","gold","stone"];
  const ICONS = ["food","wood","gold"];

  const tiles = {}, units = {}, buildings = {}, nodes = {}, icons = {};
  let total = 0, done = 0, failed = 0, onDone = null, onProgress = null;

  function load(cb, prog){
    onDone = cb; onProgress = prog;
    const list = [];
    TILE_NAMES.forEach(n => list.push([tiles, n, `assets/tiles/${n}.png`]));
    CLASSES.forEach(c => TEAMS.forEach(t => list.push([units, `${c}_${t}`, `assets/units/${c}_${t}.png`])));
    BUILDINGS.forEach(n => list.push([buildings, n, `assets/buildings/${n}.png`]));
    NODES.forEach(n => list.push([nodes, n, `assets/nodes/${n}.png`]));
    ICONS.forEach(n => list.push([icons, n, `assets/icons/${n}.png`]));
    total = list.length;
    list.forEach(([store, key, src]) => {
      const img = new Image();
      img.onload  = () => { store[key] = img; tick(key); };
      img.onerror = () => { failed++; store[key] = null; tick(key + " (missing)"); };
      img.src = src;
    });
  }
  function tick(label){
    done++;
    if (onProgress) onProgress(done/total, label);
    if (done >= total && onDone){ const f = onDone; onDone = null; f(failed); }
  }

  return {
    load,
    tile: n => tiles[n],
    unit: (cls, team) => units[`${cls}_${team}`],
    building: n => buildings[n],
    node: n => nodes[n],
    icon: n => icons[n],
    TILE_NAMES, CLASSES, TEAMS, BUILDINGS, NODES, ICONS,
    // building frame metrics (match gen_assets.py)
    BLD_W: 76, BLD_H: 92, BLD_ANCHOR_Y: 74,
    NODE_W: 44, NODE_H: 50, NODE_ANCHOR_Y: 44,
    get failed(){ return failed; }
  };
})();
