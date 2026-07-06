// rng.js — deterministic seeded PRNG (mulberry32). Shared with the asset generator's idea.
function makeRNG(seed){
  let s = seed >>> 0;
  return function(){
    s = (s + 0x6D2B79F5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
// range + int helpers bound to a generator
function rngRange(r, a, b){ return a + (b - a) * r(); }
function rngInt(r, a, b){ return Math.floor(a + (b - a + 1) * r()); }
function rngPick(r, arr){ return arr[Math.floor(r() * arr.length)]; }
