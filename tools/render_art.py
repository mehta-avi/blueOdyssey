"""Renders the site's seascapes in the Blue Odyssey palette.  python tools/render_art.py [hero passage morning]   (needs numpy, pillow)"""
import sys
import numpy as np
from PIL import Image, ImageDraw, ImageFilter
from pathlib import Path
OUT = Path(__file__).parent.parent / "site" / "assets"
H = lambda s: np.array([int(s[i:i+2], 16) for i in (1, 3, 5)], float) / 255
smooth = lambda a, b, x: (lambda t: t*t*(3-2*t))(np.clip((x-a)/(b-a), 0, 1))

PALETTE = ["#30383d", "#536b7b", "#899ba9", "#d0cbc1", "#eae5dc", "#f5f3ef"]   # graphite, slate, dusty, greige, linen, porcelain
LUM = np.array([.2126, .7152, .0722])
def to_palette(f):
    """Every tone in the picture becomes a point on the brand ramp, so no other hue can appear."""
    cols = np.array([H(c) for c in PALETTE]); l = f@LUM
    return np.stack([np.interp(l, cols@LUM, cols[:, c]) for c in range(3)], -1)

def noise1(x, rng, n=4096):
    v = rng.random(n); i = np.floor(x).astype(int); f = x-i; f = f*f*(3-2*f)
    return v[i % n]*(1-f) + v[(i+1) % n]*f
def noise2(x, y, rng, n=512):
    v = rng.random((n, n)).astype(np.float32)
    i, j = np.floor(x).astype(int), np.floor(y).astype(int); f, g = x-i, y-j
    f = f*f*(3-2*f); g = g*g*(3-2*g); i, i2, j, j2 = i % n, (i+1) % n, j % n, (j+1) % n
    return (v[j, i]*(1-f)+v[j, i2]*f)*(1-g) + (v[j2, i]*(1-f)+v[j2, i2]*f)*g
def fbm1(x, rng, o=8, g=.5):
    return sum(g**k*(noise1(x*2**k, rng)-.5) for k in range(o))
def fbm2(x, y, rng, o=5):
    return sum(.5**k*(noise2(x*2**k, y*2**k, rng)-.5) for k in range(o))

def scene(name, W, Ht, horizon, sky, haze, near, sea, layers, seed, sun, glow, boat, amp=1., q=86):
    if sys.argv[1:] and name not in sys.argv[1:]: return
    rng = np.random.default_rng(seed)
    hy = int(Ht*horizon); asp = W/Ht
    yy, xx = np.mgrid[0:hy, 0:W].astype(np.float32)
    u, v = xx/Ht, yy/hy
    # sky: vertical blend, low sun glow, long thin cloud
    stops = np.array([s for s, _ in sky]); cols = np.array([H(c) for _, c in sky])
    img = np.stack([np.interp(v, stops, cols[:, c]) for c in range(3)], -1)
    cl = fbm2(u*1.6+3, v*7+u*.5, rng, 6)
    img += (smooth(.0, .5, cl)*.05*smooth(0, .3, v)*(1-smooth(.75, 1, v)))[..., None]*H(glow)
    img -= (smooth(.05, .5, -cl)*.015)[..., None]
    d = np.hypot((u-sun[0]*asp)*.8, (v-sun[1])*1.1)
    img += (np.exp(-(d/.42)**2)*.26)[..., None]*(H(glow)-img*.4)
    # ridges, far to near, each fading into mist at its foot
    n = len(layers)
    for k, (base, height, freq, tilt) in enumerate(layers):
        t = k/(n-1); x = np.arange(W)/Ht
        p = fbm1(x*freq+k*37.3, rng, 9, .47)
        p = np.sqrt(p*p+.0011)*-1.3+.42 + .35*fbm1(x*freq*.5+k*11, rng, 3)
        if isinstance(tilt, tuple):                       # an island: (center, half-width)
            env = np.exp(-np.abs((x/asp-tilt[0])/tilt[1])**2.6); p = p*.75+.2
        else: env = 1+tilt*(x/asp-.5)*2
        top = 1-base-height*amp*np.clip(p, 0, None)*np.clip(env, 0, None)
        edge = np.clip((v-top[None])*hy/1.4+.5, 0, 1)
        col = H(haze)*(1-t**1.15)+H(near)*t**1.15
        depth = np.clip((v-top[None])/(1-top[None]+1e-4), 0, 1)
        r = fbm2(u*freq*5+v*3+k*9, v*freq*3.4-u*2.4, rng, 6)
        lit = (np.roll(r, -3, 1)-np.roll(r, 3, 1))*1.5 + r*.22
        tex = np.clip(lit, -.35, .45)*(.12+.28*t)*(1-depth*.6)
        c = col*(1+tex[..., None])
        mist = smooth(.15, 1.05, depth)*(.72-.42*t)
        c = c*(1-mist[..., None]) + (H(haze)*.98)[None, None]*mist[..., None]
        img = img*(1-edge[..., None]) + c*edge[..., None]
        fog = np.exp(-((v-(1-base*.5))/.05)**2)*smooth(-.1, .35, fbm2(u*1.8+k*5, v*9, rng, 4))*.35*(1-t)
        img = img*(1-fog[..., None])+H(haze)*fog[..., None]
    img = np.clip(img, 0, 1)
    # sea: mirrored scene, broken by swell that widens toward the viewer
    sh = Ht-hy
    yy, xx = np.mgrid[0:sh, 0:W].astype(np.float32); s = yy/sh; persp = 1/(s*1.0+.035)
    a = fbm2(xx/Ht*5*persp**.55+9, persp*26, rng, 4); b = fbm2(xx/Ht*2.2*persp**.35+50, persp*9, rng, 4)
    w = a*.65+b*.6
    sy = np.clip(hy-2-(yy*.78 + w*sh*(.05+.5*s)), 0, hy-1).astype(int)
    sx = np.clip(xx+b*W*.016*s, 0, W-1).astype(int)
    ref = img[sy, sx]
    m = np.clip(.16+.8*s**.62, 0, 1)
    water = ref*(1-m[..., None]) + H(sea)*m[..., None]
    water *= (1+np.clip(w, -.5, .5)*(.08+.20*s))[..., None]
    path = np.exp(-((xx/W-sun[0])/(.035+.16*s))**2)
    sp = smooth(.16, .46, a+b*.45)*path*(1-s)**1.1
    water += (sp*.34)[..., None]*H(glow)
    water += (np.exp(-s*70)*.12)[..., None]*H(haze)
    full = np.concatenate([img, np.clip(water, 0, 1)], 0)
    im = Image.fromarray((np.clip(full, 0, 1)*255).astype(np.uint8))
    if boat: im = draw_boat(im, *boat, W, Ht)
    f = np.asarray(im).astype(np.float32)/255
    f = to_palette(f)
    g = rng.normal(0, 1, (Ht, W)); g = (g+np.roll(g, 1, 0)+np.roll(g, 1, 1))/1.7
    f += (g*.006)[..., None]
    Image.fromarray((np.clip(f, 0, 1)*255).astype(np.uint8)).save(OUT/f"{name}.jpg", quality=q, optimize=True, progressive=True)
    print(name, (OUT/f"{name}.jpg").stat().st_size//1024, "KB")

def curve(p0, c, p1, n=24):
    t = np.linspace(0, 1, n)[:, None]; p0, c, p1 = map(np.array, (p0, c, p1))
    return [tuple(q) for q in (1-t)**2*p0+2*t*(1-t)*c+t*t*p1]
def draw_boat(im, bx, by, size, sail, shade, hull, W, Ht):
    S = 4; h = int(size*Ht); w = int(h*.9); L = Image.new("RGBA", (w*S, int(h*1.06)*S)); d = ImageDraw.Draw(L)
    P = lambda x, y: (x*w*S, y*h*S); C = lambda a, b, c: curve(P(*a), P(*b), P(*c))
    d.polygon(C((.50, .02), (.70, .42), (.83, .80))+C((.83, .80), (.66, .835), (.515, .82)), fill=sail)       # mainsail
    d.polygon(C((.50, .02), (.60, .42), (.63, .825))+[P(.515, .82)], fill=shade)                              # shaded luff
    d.polygon(C((.485, .10), (.36, .50), (.15, .81))+C((.15, .81), (.32, .80), (.475, .84)), fill=sail)       # jib
    d.line([P(.5, 0), P(.5, .90)], fill=hull, width=int(.009*h*S)+1)
    d.polygon(C((.10, .875), (.5, .915), (.91, .865))+C((.91, .865), (.86, .965), (.74, 1.0))+C((.74, 1), (.4, 1.02), (.24, .985))+[P(.10, .875)], fill=hull)
    L = L.resize((w, int(h*1.06)), Image.LANCZOS)
    x0, y0 = int(bx*W-w/2), int(by*Ht-h)
    R = np.asarray(L.transpose(Image.FLIP_TOP_BOTTOM)).astype(np.float32); rh = R.shape[0]
    rng = np.random.default_rng(4); out = np.zeros_like(R)
    off = (fbm1(np.arange(rh)*.22, rng, 3)*w*.12*np.linspace(.2, 1.5, rh)).astype(int)
    for r in range(rh): out[r] = np.roll(R[r], off[r], 0)
    out[..., 3] *= np.linspace(.62, .0, rh)[:, None]
    rf = Image.fromarray(out.astype(np.uint8)).filter(ImageFilter.GaussianBlur(h*.006))
    im = im.convert("RGBA"); im.alpha_composite(rf, (x0, y0+int(h*.955))); im.alpha_composite(L, (x0, y0))
    return im.convert("RGB")

if __name__ == "__main__":
    scene("hero", 2880, 1800, .66,
          [(0, "#899ba9"), (.42, "#b9bcba"), (.74, "#d8d3c9"), (1, "#dcd7cd")], "#d0cbc1", "#536b7b", "#899ba9",
          [(.002, .16, 2.2, (.36, .17)), (.002, .30, 1.9, (.74, .20)), (.002, .17, 2.4, (.10, .15)), (.002, .25, 2.0, (1.02, .13))],
          21, (.34, .95), "#f5f3ef", (.655, .80, .21, "#f5f3ef", "#d0cbc1", "#30383d"))
    scene("passage", 1400, 1800, .60,
          [(0, "#b9bcba"), (.5, "#d6d1c7"), (1, "#eae5dc")], "#d0cbc1", "#536b7b", "#899ba9",
          [(.004, .56, 1.6, .5), (.004, .48, 1.9, -.6), (.004, .40, 2.4, .9), (.004, .3, 2.2, -1.2)],
          8, (.55, .6), "#f5f3ef", (.60, .735, .20, "#f7f4ee", "#d0cbc1", "#30383d"))
    scene("morning", 2600, 1400, .56,
          [(0, "#b9bcba"), (.45, "#d0cbc1"), (.8, "#eae5dc"), (1, "#f5f3ef")], "#d9d4ca", "#899ba9", "#a8b0b4",
          [(.002, .16, 1.8, (.30, .2)), (.002, .2, 2.0, (.02, .16)), (.002, .2, 1.9, (.97, .14))],
          33, (.60, .95), "#f5f3ef", None)
