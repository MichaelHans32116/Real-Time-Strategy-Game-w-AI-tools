#!/usr/bin/env python3
"""
Ashfall — AI sprite generator (v0.1)
=====================================
Every game image is produced HERE, in code, by this script. No diffusion model,
no external art. The look comes from three disciplines (per the art research):
  1) ONE master palette; every material is a 5-stop HSL ramp (shadows shift hue
     toward cool+dark, highlights toward warm+light -- never a plain darken).
  2) ONE fixed light direction (top-left) -> consistent 3-band cel shading.
  3) A selective 1px outline for unit-vs-terrain readability.
Output: individual PNGs under assets/, a manifest.json, and a scaled contact
sheet (_preview_contact.png) so the art can be eyeballed and iterated.

Usage:  python tools/gen_assets.py
"""
import os, json, math, colorsys
import numpy as np

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
ASSETS = os.path.join(ROOT, "assets")
LIGHT = (-0.7, -0.7)            # light travels toward lower-right; upper-left is lit

# ---------------------------------------------------------------------------
# MASTER PALETTE — unified golden-hour lighting for cohesion (the #1 lever for
# "crafted, not generated"). Each material is a single mid RGB; one shared warm
# KEY light tints every highlight and one shared cool AMBIENT tints every shadow,
# so the whole set reads as ONE dusk-lit scene. Terrain is muted on purpose so
# the vivid team colours pop (StarCraft/AoE2 readability rule).
# ---------------------------------------------------------------------------
KEY   = (255, 231, 166)         # warm key light (golden hour)
SHADE = (46, 44, 82)            # cool ambient shadow (blue-violet)
OUTLINE = (26, 22, 42, 255)     # dark cool outline (a deep SHADE)

def _cl(x): return int(max(0, min(255, round(x))))
def _mix(a, b, t): return tuple(a[i] + (b[i] - a[i]) * t for i in range(3))

def ramp(base, dark=0.50, light=0.42, cool=0.36, warm=0.46, n=5):
    """5-stop ramp: cool-tinted shadow -> base mid -> warm-tinted highlight.
    `base` is the material's mid RGB. Shared KEY/SHADE give unified lighting."""
    out = []
    for i in range(n):
        t = (i / (n - 1)) * 2 - 1                       # -1 shadow .. +1 highlight
        if t <= 0:
            k = -t
            c = _mix(base, SHADE, cool * k)             # tint toward ambient
            c = tuple(ch * (1 - dark * k) for ch in c)  # and darken
        else:
            k = t
            c = _mix(base, KEY, warm * 0.55 * k)        # tint toward key light
            c = tuple(ch + (255 - ch) * (light * k) for ch in c)  # lift highlight
        out.append((_cl(c[0]), _cl(c[1]), _cl(c[2]), 255))
    return out

# material mid-tones, hand-tuned to harmonise around the shared golden-hour light
RAMPS = {
    "skin":       ramp((226, 172, 132)),
    "skin2":      ramp((198, 142, 106)),
    "leather":    ramp((142, 98, 58)),
    "wood":       ramp((124, 86, 52)),
    "iron":       ramp((120, 128, 148), dark=0.48, light=0.50),
    "steel":      ramp((172, 182, 200), dark=0.44, light=0.50),
    "gold":       ramp((228, 178, 74),  light=0.50),
    "cloth_blue": ramp((60, 110, 208),  light=0.46),    # vivid team colours pop
    "cloth_red":  ramp((202, 58, 58),   light=0.46),
    "cloth_amber":ramp((216, 150, 56),  light=0.46),
    "grass":      ramp((106, 138, 74),  dark=0.42, light=0.34, cool=0.30),
    "grass2":     ramp((92, 124, 64),   dark=0.42, light=0.34, cool=0.30),
    "dirt":       ramp((156, 114, 70),  dark=0.42, light=0.32),
    "ash":        ramp((92, 88, 104),   dark=0.44, light=0.32),
    "stone":      ramp((118, 126, 148), dark=0.44, light=0.40),
    "roof":       ramp((160, 74, 60)),
    "thatch":     ramp((204, 164, 94)),
    "water":      ramp((54, 122, 158),  dark=0.40, light=0.46, cool=0.24),
    "foliage":    ramp((74, 114, 66),   dark=0.44, light=0.36, cool=0.30),
}
TEAM = {"blue": "cloth_blue", "red": "cloth_red", "amber": "cloth_amber"}

# ----------------------------------------------------------------------------
# tiny pixel canvas (numpy RGBA, straight-alpha)
# ----------------------------------------------------------------------------
class Cvs:
    def __init__(self, w, h):
        self.w, self.h = w, h
        self.a = np.zeros((h, w, 4), np.float32)   # r,g,b,a  0..255

    def _blend(self, x, y, rgba):
        if x < 0 or y < 0 or x >= self.w or y >= self.h: return
        sr, sg, sb, sa = rgba; sa /= 255.0
        if sa <= 0: return
        d = self.a[y, x]
        da = d[3] / 255.0
        oa = sa + da * (1 - sa)
        if oa <= 0: return
        for i, sc in enumerate((sr, sg, sb)):
            self.a[y, x, i] = (sc * sa + d[i] * da * (1 - sa)) / oa
        self.a[y, x, 3] = oa * 255.0

    def px(self, x, y, rgba): self._blend(int(x), int(y), rgba)

    def disc_shaded(self, cx, cy, r, rmp, light=LIGHT, squash=1.0):
        lx, ly = light
        for y in range(int(cy - r - 1), int(cy + r * squash + 2)):
            for x in range(int(cx - r - 1), int(cx + r + 2)):
                nx = (x - cx) / r
                ny = (y - cy) / (r * squash)
                d = nx * nx + ny * ny
                if d > 1.0: continue
                lvl = -(nx * lx + ny * ly)          # upper-left bright
                self.px(x, y, _band(rmp, lvl, edge=d))

    def rect_shaded(self, x0, y0, x1, y1, rmp, light=LIGHT, vert=False):
        for y in range(int(y0), int(y1)):
            for x in range(int(x0), int(x1)):
                if vert:
                    t = (y - y0) / max(1, (y1 - y0)) * 2 - 1
                    lvl = -t * 0.9
                else:
                    t = (x - x0) / max(1, (x1 - x0)) * 2 - 1
                    lvl = -t                        # left bright
                self.px(x, y, _band(rmp, lvl))

    def line(self, x0, y0, x1, y1, rgba, w=1):
        n = int(max(abs(x1 - x0), abs(y1 - y0))) + 1
        for i in range(n + 1):
            t = i / max(1, n)
            x = x0 + (x1 - x0) * t; y = y0 + (y1 - y0) * t
            for ox in range(w):
                for oy in range(w):
                    self.px(x + ox, y + oy, rgba)

    def blob(self, cx, cy, r, rgba, rng, jag=0.0):
        for y in range(int(cy - r - 1), int(cy + r + 2)):
            for x in range(int(cx - r - 1), int(cx + r + 2)):
                dx, dy = x - cx, y - cy
                rr = r * (1 - jag * rng.random())
                if dx * dx + dy * dy <= rr * rr:
                    self.px(x, y, rgba)

    def fill_poly(self, pts, rgba):
        xs = [p[0] for p in pts]; ys = [p[1] for p in pts]
        x0 = int(max(0, min(xs))); x1 = int(min(self.w - 1, max(xs)))
        y0 = int(max(0, min(ys))); y1 = int(min(self.h - 1, max(ys)))
        n = len(pts)
        for y in range(y0, y1 + 1):
            for x in range(x0, x1 + 1):
                inside = False; j = n - 1
                for i in range(n):
                    xi, yi = pts[i]; xj, yj = pts[j]
                    if ((yi > y) != (yj > y)) and \
                       (x < (xj - xi) * (y - yi) / (yj - yi + 1e-9) + xi):
                        inside = not inside
                    j = i
                if inside: self.px(x, y, rgba)

def _band(rmp, lvl, edge=0.0):
    """map a lightness level -1..1 to a 5-stop ramp, with a soft rim keep."""
    if lvl > 0.55:   c = rmp[4]
    elif lvl > 0.18: c = rmp[3]
    elif lvl > -0.18:c = rmp[2]
    elif lvl > -0.55:c = rmp[1]
    else:            c = rmp[0]
    return c

def outline(cvs, col=OUTLINE):
    a = cvs.a
    mask = a[:, :, 3] > 20
    nb = np.zeros_like(mask)
    nb[1:, :]  |= mask[:-1, :]
    nb[:-1, :] |= mask[1:, :]
    nb[:, 1:]  |= mask[:, :-1]
    nb[:, :-1] |= mask[:, 1:]
    edge = nb & (~mask)
    ys, xs = np.where(edge)
    for y, x in zip(ys, xs):
        a[y, x] = col

def to_img(cvs):
    from PIL import Image
    arr = np.clip(cvs.a, 0, 255).astype(np.uint8)
    return Image.fromarray(arr, "RGBA")

# ----------------------------------------------------------------------------
# seeded rng (mulberry32-ish, matches the JS engine determinism idea)
# ----------------------------------------------------------------------------
class RNG:
    def __init__(self, seed): self.s = seed & 0xFFFFFFFF
    def random(self):
        self.s = (self.s + 0x6D2B79F5) & 0xFFFFFFFF
        t = self.s
        t = (t ^ (t >> 15)) * (t | 1) & 0xFFFFFFFF
        t ^= t + ((t ^ (t >> 7)) * (t | 61) & 0xFFFFFFFF) & 0xFFFFFFFF
        t &= 0xFFFFFFFF
        return ((t ^ (t >> 14)) & 0xFFFFFFFF) / 4294967296.0
    def range(self, a, b): return a + (b - a) * self.random()

# ----------------------------------------------------------------------------
# ISO TILE
# ----------------------------------------------------------------------------
TILE_W, TILE_H = 64, 32
def gen_tile(material, seed=1, detail=None):
    w, h = TILE_W, TILE_H + 6
    c = Cvs(w, h)
    rmp = RAMPS[material]
    cx, cy = w / 2, TILE_H / 2 + 1
    rng = RNG(seed)
    hw, hh = TILE_W / 2, TILE_H / 2
    for y in range(h):
        for x in range(w):
            u = abs((x - cx) / hw) + abs((y - cy) / hh)
            if u <= 1.0:
                # base + subtle top-left lighting + noise texture
                lvl = -((x - cx) / hw + (y - cy) / hh) * 0.35
                n = rng.random()
                idx = 2
                if lvl > 0.35: idx = 3
                if lvl < -0.35: idx = 1
                if n > 0.90: idx = min(4, idx + 1)
                elif n < 0.10: idx = max(0, idx - 1)
                c.px(x, y, rmp[idx])
    # darker south edges for tile separation / faux depth lip
    for x in range(w):
        for y in range(h):
            u = abs((x - cx) / hw) + abs((y - cy) / hh)
            if 0.86 <= u <= 1.0 and y >= cy:
                c.px(x, y, rmp[0])
    if detail == "trees":
        for tx, ty in [(cx - 9, cy + 3), (cx + 8, cy - 1)]:
            tx += rng.range(-2, 2)
            c.line(tx, ty, tx, ty - 8, RAMPS["wood"][2], 2)          # trunk
            c.line(tx - 1, ty, tx - 1, ty - 7, RAMPS["wood"][0], 1)  # trunk shade
            fol = RAMPS["foliage"]
            c.blob(tx, ty - 13, 6, fol[1], rng, 0.35)                # canopy base/shadow
            c.blob(tx - 1, ty - 14, 5, fol[2], rng, 0.30)
            c.blob(tx - 2, ty - 15, 4, fol[3], rng, 0.25)            # top-left highlight
            c.blob(tx - 3, ty - 16, 2, fol[4], rng, 0.2)
    if detail == "gold":
        for _ in range(5):
            gx = cx + rng.range(-10, 10); gy = cy + rng.range(-3, 4)
            c.px(gx, gy, RAMPS["gold"][3]); c.px(gx, gy - 1, RAMPS["gold"][4])
            c.px(gx + 1, gy, RAMPS["gold"][2])
    return c

# ----------------------------------------------------------------------------
# UNIT SKELETON (front-facing humanoid, parametrized by class + team + phase)
# ----------------------------------------------------------------------------
UW, UH = 26, 36
def gen_unit(cls, team="blue", phase=0.0, moving=False, seed=7):
    """Front-facing humanoid. Torso/head are shaded volumes; limbs are 2px lines
    that swing with `phase` for a clearly readable stride."""
    c = Cvs(UW, UH)
    rng = RNG(seed + (hash(cls) & 0x3FF))
    cx = UW // 2
    cloth = RAMPS[TEAM[team]]

    amp = 3.4 if moving else 0.0
    stride = math.sin(phase) * amp                 # +: left leg forward
    armsw = -stride * 0.8
    # body bobs twice per stride cycle (up when legs pass center)
    bob = -1 if (moving and abs(math.cos(phase)) > 0.55) else 0

    headY = 10 + bob
    shoulderY = 16 + bob
    hipY = 25 + bob
    footY = 33

    # ground shadow
    for x in range(UW):
        for y in range(UH):
            nx = (x - cx) / 7.5; ny = (y - (footY + 1)) / 2.6
            if nx * nx + ny * ny <= 1.0:
                c.px(x, y, (0, 0, 0, 66))

    legc, legd = RAMPS["leather"][2], RAMPS["leather"][0]
    boot = RAMPS["wood"][1]
    # back leg (darker), then front leg (lighter) on top
    def leg(off, col, foot):
        fx = cx + off
        c.line(cx - 1 + (1 if off > 0 else -1) * 0.0, hipY, fx, footY, col, 2)
        c.px(fx - 1, footY, foot); c.px(fx, footY, foot); c.px(fx + 1, footY, foot)
    leg(int(-stride), legd, boot)                  # back
    leg(int(stride), legc, boot)                   # front

    # torso (team cloth) — a shaded rounded mass
    c.rect_shaded(cx - 4, shoulderY, cx + 5, hipY + 1, cloth)
    c.disc_shaded(cx, shoulderY + 4, 5, cloth, squash=1.15)
    c.disc_shaded(cx, shoulderY - 1, 4, cloth, squash=1.0)   # shoulders
    for x in range(cx - 4, cx + 5): c.px(x, hipY - 1, RAMPS["leather"][1])  # belt

    # arms (lines), counter-swinging; back arm first
    def arm(sx_off, sw, shade):
        hx = cx + sx_off + int(sw)
        col = cloth[shade]
        c.line(cx + sx_off, shoulderY, hx, hipY - 1, col, 2)
        c.disc_shaded(hx, hipY - 1, 1.5, RAMPS["skin"])       # hand
        return hx
    back_hand = arm(5, -armsw, 1)
    # (front arm drawn after head-kit so weapons sit correctly)

    # neck + head
    c.rect_shaded(cx - 1, headY + 3, cx + 2, headY + 5, RAMPS["skin2"])
    c.disc_shaded(cx, headY, 4, RAMPS["skin"])
    # simple face shadow (brow)
    c.px(cx - 1, headY, RAMPS["skin2"][1]); c.px(cx + 1, headY, RAMPS["skin2"][1])

    front_hand = arm(-5, armsw, 3)

    # ---- class-specific kit ----
    if cls == "villager":
        # straw hat (wide brim + crown)
        for x in range(cx - 6, cx + 7):
            yy = headY - 2 + abs(x - cx) // 4
            c.px(x, yy, RAMPS["thatch"][3]); c.px(x, yy + 1, RAMPS["thatch"][2])
        c.disc_shaded(cx, headY - 3, 2.4, RAMPS["thatch"], squash=0.8)
        # hoe held in front hand
        hx = front_hand
        c.line(hx, hipY - 2, hx - 2, headY + 2, RAMPS["wood"][2], 1)
        c.line(hx - 2, headY + 2, hx - 4, headY + 2, RAMPS["iron"][3], 1)
    elif cls == "spearman":
        c.disc_shaded(cx, headY - 1, 4.2, RAMPS["iron"], squash=0.85)   # helm
        for x in range(cx - 4, cx + 5): c.px(x, headY + 2, RAMPS["iron"][1])
        c.px(cx, headY - 5, RAMPS["steel"][4])                          # helm point
        # round shield on back hand
        c.disc_shaded(back_hand, hipY - 3, 3.6, cloth)
        c.disc_shaded(back_hand, hipY - 3, 1.5, RAMPS["steel"])
        # spear in front hand (long diagonal)
        sx = front_hand
        c.line(sx, footY - 1, sx - 3, 3, RAMPS["wood"][2], 1)
        c.line(sx - 3, 3, sx - 4, 8, RAMPS["steel"][4], 1)
        c.px(sx - 2, 6, RAMPS["steel"][3])
    elif cls == "archer":
        c.disc_shaded(cx, headY - 1, 4.2, RAMPS["foliage"], squash=1.0)  # hood
        for x in range(cx - 3, cx + 4): c.px(x, headY + 3, RAMPS["foliage"][1])
        bx = front_hand
        for i in range(-7, 8):                                           # bow arc
            yy = shoulderY + 6 + i
            xx = bx + 1 + int(3 * math.cos(i / 8 * math.pi / 2))
            c.px(xx, yy, RAMPS["wood"][3]); c.px(xx - 1, yy, RAMPS["wood"][1])
        c.line(bx + 3, shoulderY - 1, bx + 3, hipY + 3, RAMPS["steel"][4], 1)
    elif cls == "knight":
        # heavy iron plate body, brighter steel helm to catch the light
        c.rect_shaded(cx - 5, shoulderY, cx + 6, hipY + 1, RAMPS["iron"])
        c.disc_shaded(cx, shoulderY + 4, 5.5, RAMPS["iron"], squash=1.15)
        c.disc_shaded(cx, shoulderY - 1, 4.4, RAMPS["iron"], squash=1.0)
        # gold trim across the chest for a knightly, expensive read
        for x in range(cx - 4, cx + 5): c.px(x, shoulderY + 6, RAMPS["gold"][3])
        c.disc_shaded(cx, headY - 1, 4.2, RAMPS["steel"], squash=0.85)   # helm
        for x in range(cx - 2, cx + 3): c.px(x, headY - 4, cloth[3])     # plume base
        c.px(cx, headY - 6, cloth[4]); c.px(cx + 1, headY - 5, cloth[3])
        # sword in front hand
        sx = front_hand
        c.line(sx, hipY, sx - 1, headY - 2, RAMPS["steel"][4], 1)
        c.line(sx - 3, headY + 2, sx + 1, headY + 2, RAMPS["gold"][3], 1)  # guard
    elif cls == "marshal":
        # flowing team cape hanging behind (side drapes)
        for side in (-1, 1):
            c.fill_poly([(cx+side*4, shoulderY-1),(cx+side*9, footY-2),
                         (cx+side*5, footY-2),(cx+side*2, shoulderY-1)], cloth[1])
        # golden plate armour
        c.rect_shaded(cx-5, shoulderY, cx+6, hipY+1, RAMPS["gold"])
        c.disc_shaded(cx, shoulderY+4, 5.6, RAMPS["gold"], squash=1.15)
        c.disc_shaded(cx, shoulderY-1, 4.5, RAMPS["gold"], squash=1.0)
        for x in range(cx-4, cx+5): c.px(x, shoulderY+6, cloth[3])       # team sash
        # crowned steel helm
        c.disc_shaded(cx, headY-1, 4.3, RAMPS["steel"], squash=0.85)
        for dx in (-3, 0, 3):
            c.px(cx+dx, headY-5, RAMPS["gold"][4]); c.px(cx+dx, headY-4, RAMPS["gold"][3])
        # great sword raised
        sx = front_hand
        c.line(sx, hipY, sx+2, headY-9, RAMPS["steel"][4], 2)
        c.line(sx+2, headY-9, sx+3, headY-12, RAMPS["steel"][3], 1)
        c.line(sx-2, headY-1, sx+5, headY-1, RAMPS["gold"][3], 1)         # crossguard
        c.px(sx+3, headY-13, (255, 244, 200, 230))                       # gleam

    outline(c)
    return c

# ----------------------------------------------------------------------------
# ISO BUILDINGS  (neutral-coloured; the engine stamps a team flag on top)
# ----------------------------------------------------------------------------
BLD_W, BLD_H = 76, 92
BASE_Y = 74                      # where the footprint sits on the tile

def _shadow(c, cx, cy, rw, rh):
    for y in range(int(cy-rh-1), int(cy+rh+2)):
        for x in range(int(cx-rw-1), int(cx+rw+2)):
            nx=(x-cx)/rw; ny=(y-cy)/rh
            if nx*nx+ny*ny <= 1.0: c.px(x,y,(0,0,0,60))

def iso_box(c, cx, cyb, hw, hh, H, wall, top=None):
    """Draw an isometric cuboid; base diamond centred at (cx,cyb), height H."""
    top = top if top is not None else wall
    L=(cx-hw,cyb); R=(cx+hw,cyb); B=(cx,cyb+hh)
    Lr=(cx-hw,cyb-H); Rr=(cx+hw,cyb-H); Tr=(cx,cyb-hh-H); Br=(cx,cyb+hh-H)
    c.fill_poly([R,B,Br,Rr], wall[1])          # right wall (shadow)
    c.fill_poly([L,B,Br,Lr], wall[3])          # left wall (lit)
    c.fill_poly([Tr,Rr,Br,Lr], top[4])         # top face (brightest)
    return dict(Tr=Tr,Rr=Rr,Br=Br,Lr=Lr,top=cyb-hh-H)

def gen_building(kind):
    c = Cvs(BLD_W, BLD_H); cx = BLD_W//2; rng = RNG(hash(kind)&0xFFFF)
    if kind == "farm":
        _shadow(c, cx, BASE_Y+2, 30, 15)
        # soil diamond
        hw,hh=30,15
        for y in range(BASE_Y-hh, BASE_Y+hh+1):
            for x in range(cx-hw, cx+hw+1):
                if abs((x-cx)/hw)+abs((y-BASE_Y)/hh) <= 1.0:
                    c.px(x,y, RAMPS["dirt"][1 if (x+y)%2 else 2])
        # wheat rows
        for row in range(-2,3):
            for t in range(-9,10):
                x = cx + t*2; y = BASE_Y + row*4 + (t%2)
                if abs((x-cx)/hw)+abs((y-BASE_Y)/hh) <= 0.9:
                    c.px(x,y-2, RAMPS["thatch"][3]); c.px(x,y-1, RAMPS["thatch"][2])
                    c.px(x,y, RAMPS["foliage"][2])
        outline(c); return c
    _shadow(c, cx, BASE_Y+2, 30, 15)
    if kind == "house":
        iso_box(c, cx, BASE_Y, 20, 10, 15, RAMPS["leather"])
        iso_box(c, cx, BASE_Y-15, 22, 11, 9, RAMPS["roof"])       # roof
        c.fill_poly([(cx-6,BASE_Y+6),(cx-1,BASE_Y+9),(cx-1,BASE_Y-1),(cx-6,BASE_Y-4)],
                    RAMPS["wood"][0])                              # door
    elif kind == "lumber_camp":
        iso_box(c, cx-4, BASE_Y, 15, 8, 13, RAMPS["wood"])
        iso_box(c, cx-4, BASE_Y-13, 17, 9, 6, RAMPS["roof"])
        for i in range(3):                                        # log stack
            ly = BASE_Y+2 - i*3
            iso_box(c, cx+16, ly, 9, 4, 4, RAMPS["wood"])
            c.disc_shaded(cx+25, ly-2, 2, RAMPS["wood"], squash=1.2)
    elif kind == "barracks":
        iso_box(c, cx, BASE_Y, 24, 12, 20, RAMPS["stone"])
        iso_box(c, cx, BASE_Y-20, 26, 13, 10, RAMPS["wood"])      # upper storey
        iso_box(c, cx, BASE_Y-30, 27, 13, 7, RAMPS["roof"])
        c.fill_poly([(cx-7,BASE_Y+7),(cx,BASE_Y+11),(cx,BASE_Y-2),(cx-7,BASE_Y-6)],
                    RAMPS["wood"][0])
    elif kind == "tower":
        iso_box(c, cx, BASE_Y, 14, 7, 44, RAMPS["stone"])
        # battlements
        for dx in (-14,-4,4,14):
            iso_box(c, cx+dx, BASE_Y-44, 4, 2, 6, RAMPS["stone"])
        iso_box(c, cx, BASE_Y-50, 12, 6, 6, RAMPS["roof"])
        c.px(cx, BASE_Y-58, RAMPS["gold"][3])
    elif kind == "keep":
        iso_box(c, cx, BASE_Y, 28, 14, 34, RAMPS["stone"])
        # corner turrets
        for dx in (-28,28):
            iso_box(c, cx+dx, BASE_Y, 8, 4, 44, RAMPS["stone"])
            iso_box(c, cx+dx, BASE_Y-44, 9, 4, 5, RAMPS["roof"])
        # battlement crown
        for dx in range(-24,25,8):
            iso_box(c, cx+dx, BASE_Y-34, 3, 2, 6, RAMPS["stone"])
        # gate
        c.fill_poly([(cx-8,BASE_Y+8),(cx,BASE_Y+12),(cx,BASE_Y-6),(cx-8,BASE_Y-10)],
                    RAMPS["wood"][1])
        for x in range(cx-8,cx): c.px(x, BASE_Y-2 + (x-cx+8)//2, RAMPS["gold"][3])
    outline(c); return c

# ----------------------------------------------------------------------------
# RESOURCE NODES + ICONS
# ----------------------------------------------------------------------------
def gen_node(kind):
    c = Cvs(44, 50); cx = 22; rng = RNG(hash(kind)&0xFFFF)
    _shadow(c, cx, 44, 12, 5)
    if kind == "tree":
        c.line(cx, 44, cx, 26, RAMPS["wood"][2], 3)
        c.line(cx-1, 44, cx-1, 27, RAMPS["wood"][0], 1)
        fol = RAMPS["foliage"]
        c.blob(cx, 22, 11, fol[0], rng, 0.28)
        c.blob(cx-1, 20, 9, fol[1], rng, 0.26)
        c.blob(cx-2, 18, 7, fol[2], rng, 0.24)
        c.blob(cx-3, 15, 4, fol[3], rng, 0.2)
        c.blob(cx-4, 13, 2, fol[4], rng, 0.15)
    elif kind == "bush":
        g = RAMPS["grass2"]
        c.blob(cx, 40, 9, g[0], rng, 0.3); c.blob(cx-1, 38, 7, g[1], rng, 0.28)
        c.blob(cx-2, 36, 5, g[3], rng, 0.24)
        for _ in range(7):
            bx=cx+rng.range(-7,7); by=38+rng.range(-5,4)
            c.px(bx,by, RAMPS["cloth_red"][3]); c.px(bx,by-1, RAMPS["cloth_red"][4])
    elif kind == "gold":
        s = RAMPS["stone"]
        c.disc_shaded(cx-4, 40, 7, s, squash=0.9)
        c.disc_shaded(cx+6, 42, 5, s, squash=0.9)
        c.disc_shaded(cx+1, 36, 6, s, squash=0.9)
        for _ in range(9):
            gx=cx+rng.range(-9,9); gy=39+rng.range(-6,5)
            c.px(gx,gy, RAMPS["gold"][3]); c.px(gx,gy-1, RAMPS["gold"][4])
    elif kind == "stone":
        s = RAMPS["stone"]
        c.disc_shaded(cx-5, 41, 7, s, squash=0.9)
        c.disc_shaded(cx+5, 42, 6, s, squash=0.9)
        c.disc_shaded(cx, 37, 7, s, squash=0.9)
    outline(c); return c

def gen_icon(kind):
    c = Cvs(20, 20); cx=10; rng=RNG(hash(kind)&0xFF)
    if kind == "food":                                   # red apple
        c.disc_shaded(10, 12, 6, RAMPS["cloth_red"])
        c.line(10, 6, 11, 3, RAMPS["wood"][1], 1)
        c.blob(12, 4, 2, RAMPS["foliage"][3], rng, 0.1)
    elif kind == "wood":                                 # log
        c.rect_shaded(3, 7, 17, 13, RAMPS["wood"], vert=True)
        c.disc_shaded(16, 10, 3.2, RAMPS["leather"])
        c.disc_shaded(16, 10, 1.6, RAMPS["wood"])
    elif kind == "gold":                                 # coin
        c.disc_shaded(10, 10, 7, RAMPS["gold"])
        c.disc_shaded(10, 10, 4.5, RAMPS["gold"], light=(0.6,0.6))
        c.px(7,7, (255,255,255,220)); c.px(8,7,(255,255,255,160))
    outline(c); return c

# ----------------------------------------------------------------------------
# build + preview
# ----------------------------------------------------------------------------
def ensure(*p):
    d = os.path.join(ASSETS, *p)
    os.makedirs(d, exist_ok=True); return d

def build():
    from PIL import Image
    manifest = {"tiles": [], "units": {}}
    ensure("tiles"); ensure("units")

    # tiles
    tiles = {"grass": ("grass", None), "grass_tree": ("grass2", "trees"),
             "dirt": ("dirt", None), "ash": ("ash", None),
             "stone": ("stone", None), "gold": ("dirt", "gold"),
             "water": ("water", None)}
    tile_imgs = {}
    for name, (mat, det) in tiles.items():
        img = to_img(gen_tile(mat, seed=hash(name) & 0xFFFF, detail=det))
        img.save(os.path.join(ASSETS, "tiles", name + ".png"))
        tile_imgs[name] = img; manifest["tiles"].append(name)

    # units: idle(2) + walk(6) sheet per class per team
    classes = ["villager", "spearman", "archer", "knight", "marshal"]
    teams = ["blue", "red"]
    unit_imgs = {}
    FR = 8
    for cls in classes:
        manifest["units"][cls] = {"frameW": UW, "frameH": UH, "idle": 2, "walk": 6}
        for team in teams:
            sheet = Image.new("RGBA", (UW * FR, UH), (0, 0, 0, 0))
            frames = []
            frames.append(gen_unit(cls, team, 0.0, False, seed=11))
            frames.append(gen_unit(cls, team, math.pi, False, seed=11))
            for k in range(6):
                ph = k / 6 * 2 * math.pi
                frames.append(gen_unit(cls, team, ph, True, seed=11))
            for i, fr in enumerate(frames):
                sheet.alpha_composite(to_img(fr), (i * UW, 0))
            fn = f"{cls}_{team}.png"
            sheet.save(os.path.join(ASSETS, "units", fn))
            unit_imgs[(cls, team)] = sheet

    # buildings (neutral; engine stamps team flag)
    ensure("buildings")
    manifest["buildings"] = {"frameW": BLD_W, "frameH": BLD_H, "anchorY": BASE_Y, "list": []}
    bld_imgs = {}
    for kind in ["keep", "house", "farm", "barracks", "lumber_camp", "tower"]:
        img = to_img(gen_building(kind))
        img.save(os.path.join(ASSETS, "buildings", kind + ".png"))
        bld_imgs[kind] = img; manifest["buildings"]["list"].append(kind)

    # resource nodes
    ensure("nodes")
    manifest["nodes"] = []
    node_imgs = {}
    for kind in ["tree", "bush", "gold", "stone"]:
        img = to_img(gen_node(kind))
        img.save(os.path.join(ASSETS, "nodes", kind + ".png"))
        node_imgs[kind] = img; manifest["nodes"].append(kind)

    # HUD icons
    ensure("icons")
    manifest["icons"] = []
    icon_imgs = {}
    for kind in ["food", "wood", "gold"]:
        img = to_img(gen_icon(kind))
        img.save(os.path.join(ASSETS, "icons", kind + ".png"))
        icon_imgs[kind] = img; manifest["icons"].append(kind)

    with open(os.path.join(ASSETS, "manifest.json"), "w") as f:
        json.dump(manifest, f, indent=2)

    # ---- contact sheet (dark bg, flow layout) for eyeballing ----
    from PIL import Image, ImageDraw
    MAXW, PAD, LBL = 1120, 12, 14
    # items: (label, PIL image, scale)
    items = [("TILES", None, 0)]
    for name, img in tile_imgs.items():
        items.append((name, img, 3))
    items.append(("UNITS  idle x2 . walk x6   (blue / red)", None, 0))
    for cls in classes:
        items.append((f"{cls} blue", unit_imgs[(cls, "blue")], 4))
        items.append((f"{cls} red",  unit_imgs[(cls, "red")],  4))
    items.append(("BUILDINGS", None, 0))
    for k, img in bld_imgs.items(): items.append((k, img, 3))
    items.append(("NODES  +  ICONS", None, 0))
    for k, img in node_imgs.items(): items.append((k, img, 4))
    for k, img in icon_imgs.items(): items.append((k, img, 5))

    # measure a flow layout
    rows, cur, cw, ch = [], [], 0, 0
    def flush():
        nonlocal cur, cw, ch
        if cur: rows.append((cur, ch)); cur, cw, ch = [], 0, 0
    for label, img, s in items:
        if img is None:
            flush(); rows.append(("H:" + label, 0)); continue
        w, h = img.width * s, img.height * s
        if cw + w + PAD > MAXW: flush()
        cur.append((label, img, s, w, h)); cw += w + PAD; ch = max(ch, h)
    flush()

    Wc = MAXW + PAD
    Hc = 34
    for row, rh in rows:
        Hc += 20 if isinstance(row, str) else (rh + LBL + 10)
    canvas = Image.new("RGBA", (Wc, Hc), (24, 22, 30, 255))
    d = ImageDraw.Draw(canvas)
    d.text((PAD, 8), "ASHFALL — generated sprites", fill=(232, 212, 150, 255))
    y = 30
    for row, rh in rows:
        if isinstance(row, str):
            d.text((PAD, y + 4), row[2:], fill=(150, 172, 205, 255)); y += 20; continue
        x = PAD
        for label, img, s, w, h in row:
            big = img.resize((w, h), Image.NEAREST)
            canvas.alpha_composite(big, (x, y))
            d.text((x, y + h + 2), label, fill=(198, 198, 210, 255))
            x += w + PAD
        y += rh + LBL + 10
    canvas.convert("RGB").save(os.path.join(ASSETS, "_preview_contact.png"))
    print("OK ->", os.path.join(ASSETS, "_preview_contact.png"), f"({Wc}x{Hc})")
    print("tiles:", manifest["tiles"])
    print("units:", list(manifest["units"].keys()), "x", teams)

if __name__ == "__main__":
    build()
