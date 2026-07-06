// iso.js — 2:1 isometric transforms + sprite metrics (must match tools/gen_assets.py)
const TILE_W = 64, TILE_H = 32;            // diamond footprint
const TILE_IMG_W = 64, TILE_IMG_H = 38;    // tile png size (extra 6px lip)
const TILE_CX = 32, TILE_CY = 17;          // diamond center inside tile png
const UNIT_W = 26, UNIT_H = 36;            // unit frame size
const UNIT_ANCHOR_X = 13, UNIT_ANCHOR_Y = 33; // foot point inside unit frame
const UNIT_IDLE = 2, UNIT_WALK = 6;        // frames per sheet: [0,1]=idle, [2..7]=walk

// grid(col,row) -> iso pixel offset (relative to tile 0,0 center)
function cartToIso(col, row){
  return { x: (col - row) * (TILE_W / 2), y: (col + row) * (TILE_H / 2) };
}
// iso pixel offset -> fractional grid
function isoToCart(ix, iy){
  return {
    col: (ix / (TILE_W / 2) + iy / (TILE_H / 2)) / 2,
    row: (iy / (TILE_H / 2) - ix / (TILE_W / 2)) / 2
  };
}
