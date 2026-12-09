"""Remove the 1-px light rim some company character cut-outs carry (user 2026-12-09: "캐릭터 테두리 흰색 배경 깔끔하게 안따졌어"):
the outermost opaque ring is brighter than the body (white matte left from the cut-out). Drop that ring, bleed the body colour outward,
then feather the edge so it is anti-aliased. Only touches images whose outer ring is clearly lighter than the ring inside it.
uv run --with pillow --with numpy python tools/defringe.py assets/img/chars/*.webp assets/f/*.webp [--dry]"""
import sys
import numpy as np
from PIL import Image, ImageFilter

def rings(al):
    m = Image.fromarray(((al > 0) * 255).astype('uint8'))
    e1 = np.array(m.filter(ImageFilter.MinFilter(3))) > 0
    e2 = np.array(m.filter(ImageFilter.MinFilter(5))) > 0
    return (al > 0) & ~e1, e1 & ~e2, e1

def bleed(rgb, solid, n=6):
    col = rgb * solid[..., None]; w = solid.astype(float)
    for _ in range(n):
        sc = sum(np.roll(np.roll(col, dy, 0), dx, 1) for dy in (-1, 0, 1) for dx in (-1, 0, 1))
        sw = sum(np.roll(np.roll(w, dy, 0), dx, 1) for dy in (-1, 0, 1) for dx in (-1, 0, 1))
        new = (w == 0) & (sw > 0)
        col[new] = sc[new] / sw[new, None]; w[new] = 1
    return col

dry = '--dry' in sys.argv
for f in [a for a in sys.argv[1:] if not a.startswith('--')]:
    im = Image.open(f).convert('RGBA'); a = np.array(im).astype(float); rgb, al = a[..., :3], a[..., 3]
    r1, r2, core = rings(al)
    if r1.sum() == 0 or r2.sum() == 0: continue
    lum = rgb.mean(axis=2); l1, l2, a1 = lum[r1].mean(), lum[r2].mean(), al[r1].mean()
    fix = a1 > 150 and l1 - l2 > 25
    print(f'{f:40} ring1 lum {l1:5.1f} alpha {a1:5.1f} · ring2 lum {l2:5.1f} → {"FIX" if fix else "ok"}')
    if not fix or dry: continue
    solid = core & (al > 250)
    col = bleed(rgb, solid)
    soft = np.array(Image.fromarray((core * 255).astype('uint8')).filter(ImageFilter.GaussianBlur(0.9))).astype(float)
    na = np.where(core, np.maximum(soft, al * core), soft * 0.6)
    na = np.minimum(na, al)
    out = np.dstack([np.where(solid[..., None], rgb, col), na]).clip(0, 255).astype('uint8')
    Image.fromarray(out, 'RGBA').save(f, 'WEBP', quality=92, method=6)
