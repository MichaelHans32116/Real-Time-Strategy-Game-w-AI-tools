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
OUTLINE = (18, 14, 22, 255)     # near-black w/ a violet undertone (shared cool dark)

# ----------------------------------------------------------------------------
# palette / ramps
# ----------------------------------------------------------------------------
def _clamp(v, a=0.0, b=1.0): return max(a, min(b, v))

def ramp(h, s, l, n=5, spread=0.26, hue_shift=0.07):
    """5-stop ramp dark->light. Shadows rotate hue toward blue (0.62) & darken;
    highlights rotate toward yellow (0.13) & brighten."""
    out = []
    for i in range(n):
        t = (i / (n - 1)) * 2 - 1                 # -1 (dark) .. +1 (light)
        L = _clamp(l + t * spread)
        # hue shift: toward cool when dark, toward warm when light
        target = 0.62 if t < 0 else 0.13
        H = h + (target - h) * abs(t) * hue_shift
        S = _clamp(s * (1.0 - 0.12 * t))          # desaturate highlights slightly
        r, g, b = colorsys.hls_to_rgb(H % 1.0, L, S)
        out.append((int(r * 255), int(g * 255), int(b * 255), 255))
    return out

# master material ramps (hue, sat, light)
RAMPS = {
    "skin":    ramp(0.06, 0.45, 0.62),
    "skin2":   ramp(0.05, 0.40, 0.50),
    "leather": ramp(0.075, 0.55, 0.34),
    "wood":    ramp(0.083, 0.60, 0.32),
    "iron":    ramp(0.60, 0.10, 0.52, spread=0.30),
    "steel":   ramp(0.60, 0.06, 0.66, spread=0.30),
    "gold":    ramp(0.12, 0.85, 0.52, spread=0.30),
    "cloth_blue": ramp(0.60, 0.62, 0.48),
    "cloth_red":  ramp(0.99, 0.62, 0.46),
    "cloth_amber":ramp(0.10, 0.70, 0.50),
    "grass":   ramp(0.28, 0.45, 0.42, spread=0.16),
    "grass2":  ramp(0.30, 0.40, 0.38, spread=0.16),
    "dirt":    ramp(0.085, 0.45, 0.40, spread=0.16),
    "ash":     ramp(0.66, 0.06, 0.34, spread=0.18),
    "stone":   ramp(0.63, 0.05, 0.55, spread=0.22),
    "roof":    ramp(0.99, 0.50, 0.40),
    "thatch":  ramp(0.11, 0.55, 0.45),
    "water":   ramp(0.56, 0.55, 0.42, spread=0.20),
    "foliage": ramp(0.32, 0.50, 0.34, spread=0.18),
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
                if n > 0.86: idx = min(4, idx + 1)
                elif n < 0.14: idx = max(0, idx - 1)
                c.px(x, y, rmp[idx])
    # darker south edges for tile separation / faux depth lip
    for x in range(w):
        for y in range(h):
            u = abs((x - cx) / hw) + abs((y - cy) / hh)
            if 0.86 <= u <= 1.0 and y >= cy:
                c.px(x, y, rmp[0])
    if detail == "trees":
        for _ in range(2):
            tx = cx + rng.range(-12, 12); ty = cy + rng.range(-4, 4)
            c.line(tx, ty, tx, ty - 6, RAMPS["wood"][1], 1)
            c.blob(tx, ty - 9, 4, RAMPS["foliage"][3], rng, 0.3)
            c.blob(tx - 1, ty - 8, 3, RAMPS["foliage"][2], rng, 0.3)
    if detail == "gold":
        for _ in range(5):
            gx = cx + rng.range(-10, 10); gy = cy + rng.range(-3, 4)
            c.px(gx, gy, RAMPS["gold"][3]); c.px(gx, gy - 1, RAMPS["gold"][4])
            c.px(gx + 1, gy, RAMPS["gold"][2])
    return c

# ----------------------------------------------------------------------------
# UNIT SKELETON (front-facing humanoid, parametrized by class + team + phase)
# ----------------------------------------------------------------------------
UW, UH = 26, 34
def gen_unit(cls, team="blue", phase=0.0, moving=False, seed=7):
    c = Cvs(UW, UH)
    rng = RNG(seed + hash(cls) % 1000)
    cx = UW // 2
    cloth = RAMPS[TEAM[team]]
    # per-unit tiny jitter
    jit = int(rng.range(-1, 1.001))
    footY = 31
    bob = -1 if (moving and abs(math.sin(phase)) > 0.6) else 0
    swing = math.sin(phase) * (2.2 if moving else 0.0)

    # ground shadow (under everything)
    for x in range(UW):
        for y in range(UH):
            nx = (x - cx) / 7.0; ny = (y - (footY + 1)) / 2.6
            if nx * nx + ny * ny <= 1.0:
                c.px(x, y, (0, 0, 0, 70))

    # legs (leather), animated
    lo = int(swing); ro = -int(swing)
    legc = RAMPS["leather"]
    c.rect_shaded(cx - 4, 24 + bob, cx - 1, 30 + lo, legc)
    c.rect_shaded(cx + 1, 24 + bob, cx + 4, 30 + ro, legc)
    # feet
    c.rect_shaded(cx - 5, 29 + lo, cx - 1, 31 + lo, RAMPS["wood"])
    c.rect_shaded(cx + 1, 29 + ro, cx + 5, 31 + ro, RAMPS["wood"])

    # torso (team cloth)
    c.disc_shaded(cx, 19 + bob, 6, cloth, squash=1.25)
    c.rect_shaded(cx - 5, 16 + bob, cx + 6, 24 + bob, cloth)
    # belt
    for x in range(cx - 5, cx + 6): c.px(x, 23 + bob, RAMPS["leather"][1])

    # arms
    armc = cloth
    c.rect_shaded(cx - 7, 16 + bob, cx - 5, 23 + bob, armc)
    c.rect_shaded(cx + 5, 16 + bob, cx + 7, 23 + bob, armc)
    # hands
    c.disc_shaded(cx - 6, 23 + bob, 1.6, RAMPS["skin"])
    c.disc_shaded(cx + 6, 23 + bob, 1.6, RAMPS["skin"])

    # head + neck
    c.rect_shaded(cx - 1, 13 + bob, cx + 2, 15 + bob, RAMPS["skin2"])
    c.disc_shaded(cx, 10 + bob, 4, RAMPS["skin"])

    # ---- class-specific kit ----
    if cls == "villager":
        # straw hat + tool (hoe)
        for x in range(cx - 5, cx + 6):
            yy = 8 + bob + abs(x - cx) // 3
            c.px(x, yy, RAMPS["thatch"][2]); c.px(x, yy - 1, RAMPS["thatch"][3])
        hx = cx + 8
        c.line(hx, 14 + bob, hx, 26, RAMPS["wood"][2], 1)
        c.line(hx, 14 + bob, hx + 2, 15 + bob, RAMPS["iron"][3], 1)
    elif cls == "spearman":
        # helmet, round shield, long spear
        c.disc_shaded(cx, 9 + bob, 4.2, RAMPS["iron"], squash=0.9)
        for x in range(cx - 4, cx + 5): c.px(x, 12 + bob, RAMPS["iron"][1])
        # shield on left arm
        c.disc_shaded(cx - 7, 20 + bob, 3.4, cloth)
        c.disc_shaded(cx - 7, 20 + bob, 1.4, RAMPS["steel"])
        # spear (right)
        sx = cx + 7
        c.line(sx, 4, sx, 30, RAMPS["wood"][2], 1)
        c.line(sx, 3, sx, 7, RAMPS["steel"][4], 1)
        c.px(sx - 1, 6, RAMPS["steel"][3]); c.px(sx + 1, 6, RAMPS["steel"][3])
    elif cls == "archer":
        # hood + bow arc
        c.disc_shaded(cx, 9 + bob, 4.3, RAMPS["foliage"], squash=1.0)
        bx = cx + 7
        for i in range(-6, 7):
            yy = 18 + bob + i
            xx = bx + int(3 * math.cos(i / 7 * math.pi / 2))
            c.px(xx, yy, RAMPS["wood"][2])
        c.line(bx + 3, 12 + bob, bx + 3, 24 + bob, RAMPS["steel"][4], 1)  # string
    elif cls == "knight":
        # bulk + plumed helm + sword; steel body
        c.disc_shaded(cx, 19 + bob, 6.6, RAMPS["steel"], squash=1.25)
        c.rect_shaded(cx - 6, 16 + bob, cx + 7, 24 + bob, RAMPS["steel"])
        c.disc_shaded(cx, 9 + bob, 4.4, RAMPS["steel"], squash=0.9)
        for x in range(cx - 2, cx + 3): c.px(x, 5 + bob, cloth[3])   # plume
        c.px(cx, 4 + bob, cloth[4])
        sx = cx + 8
        c.line(sx, 8, sx, 26, RAMPS["steel"][4], 1)
        c.line(sx - 2, 12, sx + 2, 12, RAMPS["gold"][3], 1)         # crossguard

    outline(c)
    return c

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
    classes = ["villager", "spearman", "archer", "knight"]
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

    with open(os.path.join(ASSETS, "manifest.json"), "w") as f:
        json.dump(manifest, f, indent=2)

    # ---- contact sheet (scaled 5x, dark bg) for eyeballing ----
    from PIL import Image, ImageDraw
    S = 5
    pad = 10
    cols = []
    # row of tiles
    tile_row = list(tile_imgs.items())
    unit_row = [(f"{cls} blue", unit_imgs[(cls,'blue')]) for cls in classes]
    unit_row_r = [(f"{cls} red", unit_imgs[(cls,'red')]) for cls in classes]
    Wc = 1180; Hc = 620
    canvas = Image.new("RGBA", (Wc, Hc), (26, 24, 32, 255))
    d = ImageDraw.Draw(canvas)
    d.text((pad, 6), "ASHFALL  -  generated sprites (5x)", fill=(230, 210, 150, 255))
    x = pad; y = 28
    d.text((pad, y), "TILES", fill=(150,170,200,255)); y += 14
    for name, img in tile_row:
        big = img.resize((img.width*S, img.height*S), Image.NEAREST)
        canvas.alpha_composite(big, (x, y))
        d.text((x, y + big.height + 2), name, fill=(200,200,210,255))
        x += big.width + pad
    y += TILE_H*S + 40; x = pad
    d.text((pad, y), "UNITS  (idle x2, walk x6)   BLUE", fill=(150,170,200,255)); y += 14
    for label, img in unit_row:
        big = img.resize((img.width*S, img.height*S), Image.NEAREST)
        canvas.alpha_composite(big, (x, y))
        d.text((x, y + big.height + 2), label, fill=(200,200,210,255))
        x += big.width + pad
    y += UH*S + 32; x = pad
    d.text((pad, y), "RED", fill=(150,170,200,255)); y += 14
    for label, img in unit_row_r:
        big = img.resize((img.width*S, img.height*S), Image.NEAREST)
        canvas.alpha_composite(big, (x, y))
        x += big.width + pad
    canvas.convert("RGB").save(os.path.join(ASSETS, "_preview_contact.png"))
    print("OK ->", os.path.join(ASSETS, "_preview_contact.png"))
    print("tiles:", manifest["tiles"])
    print("units:", list(manifest["units"].keys()), "x", teams)

if __name__ == "__main__":
    build()
