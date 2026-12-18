"""Turn Codex's full-size cookie images into the web textures in public/img/3d.

    python scripts/textures.py "<path to INTERACTION>/gj-cookies-3d"

The source folder holds textures/ and cutouts/ as briefed in INTERACTION/interaction.md (Phase 1). Originals stay
there (they are 60 MB); only the web-sized files are committed. Run it again whenever an image is redone.
"""
import sys
from pathlib import Path

import numpy as np
from PIL import Image

SRC = Path(sys.argv[1])
OUT = Path(__file__).resolve().parent.parent / 'public' / 'img' / '3d'
FLAVOURS = sorted(p.stem[7:-5] for p in (SRC / 'cutouts').glob('cookie-*-hero.png'))


def save(im, name, q=86):
    im.save(OUT / name, 'WEBP', quality=q, method=6, exact=True)  # exact: keep the colours under transparent pixels
    print(f'{name:32} {im.size[0]}x{im.size[1]} {(OUT / name).stat().st_size // 1024} KB')


def bleed(im):
    """Copy the colours at the cookie's edge outwards under the transparent area (alpha is kept), so texels sampled at
    the edge, and the blurred mip levels, are crust rather than the black behind the cutout."""
    from PIL import ImageFilter
    a = np.asarray(im.convert('RGBA'), float)
    rgb, known = a[..., :3].copy(), a[..., 3] > 230
    blur = lambda x, r: np.asarray(Image.fromarray(np.clip(x, 0, 255).astype('uint8')).filter(ImageFilter.GaussianBlur(r)), float)
    for r in [2, 4, 8, 16, 32, 64]:
        k = known.astype(float) * 255
        den = blur(k, r) / 255
        num = np.stack([blur(rgb[..., c] * known, r) for c in range(3)], -1)
        new = ~known & (den > 0.02)
        rgb[new] = num[new] / den[new][:, None]
        known |= new
    return Image.fromarray(np.dstack([np.clip(rgb, 0, 255), a[..., 3]]).astype('uint8'), 'RGBA')


def circle(im, size):
    """Resize and cut to a true circle, 20/2048 of the width inside the edge (what components/three/cookie.js maps)."""
    im = im.convert('RGBA').resize((size, size), Image.LANCZOS)
    y, x = np.mgrid[0:size, 0:size]
    r = np.hypot(x - (size - 1) / 2, y - (size - 1) / 2) / (size / 2 * (1 - 40 / 2048))
    a = np.asarray(im)[..., 3].astype(float) * np.clip((1 - r) * size / 3, 0, 1)
    im.putalpha(Image.fromarray(a.astype('uint8')))
    return im


def trim(im, pad=8):
    box = im.getchannel('A').point(lambda v: 255 if v > 8 else 0).getbbox()
    return im.crop((max(0, box[0] - pad), max(0, box[1] - pad), box[2] + pad, box[3] + pad))


OUT.mkdir(parents=True, exist_ok=True)
P3 = SRC / 'phase3'  # Phase 3: bigger, more real cookies for the large hero; used instead of Phase 1 where present
for f in FLAVOURS:
    newer = (P3 / f'cookie-{f}-top.png').exists()
    top = Image.open(P3 / f'cookie-{f}-top.png' if newer else SRC / 'textures' / f'cookie-{f}-top.png')
    full = bleed(circle(top, 1536 if newer else 1024))
    save(full, f'cookie-{f}-top.webp', 72 if newer else 74)
    save(full.resize((1024, 1024), Image.LANCZOS), f'cookie-{f}-top-m.webp', 72)  # phones: a third of the bytes
    bottom = P3 / f'cookie-{f}-bottom.png' if (P3 / f'cookie-{f}-bottom.png').exists() else SRC / 'textures' / f'cookie-{f}-bottom.png'
    save(bleed(Image.open(bottom).convert('RGBA').resize((512, 512), Image.LANCZOS)), f'cookie-{f}-bottom.webp', 78)
    height = P3 / f'cookie-{f}-height.png'
    source = Image.open(height) if height.exists() else full
    h = source.convert('L').resize((512, 512), Image.LANCZOS)
    h.save(OUT / f'cookie-{f}-height.webp', 'WEBP', quality=90, method=6)
    print(f'cookie-{f}-height.webp', h.size)
    hero = trim(Image.open(SRC / 'cutouts' / f'cookie-{f}-hero.png').convert('RGBA'))
    hero.thumbnail((800, 800), Image.LANCZOS)
    save(hero, f'cookie-{f}-hero.webp', 84)
    hero.thumbnail((512, 512), Image.LANCZOS)
    save(hero, f'cookie-{f}-card.webp', 80)


# The share image (app/opengraph-image.jpg, twitter-image.jpg): Codex's background with the logo and words set here,
# in the brand's Poppins from the build's font cache (run `npm run build` or `npm run dev` once first).
bg = SRC / 'photos' / 'og-background.png'
if bg.exists():
    from PIL import ImageDraw, ImageFont
    root = OUT.parent.parent.parent

    def font(name, size):
        files = (root / '.next' / 'static' / 'media').glob('*.woff2')
        for f in sorted(files, key=lambda f: not f.name.endswith('.p.woff2')):  # .p = the Latin subset; others lack A-Z
            if ImageFont.truetype(str(f), 10).getname()[0] == name:
                return ImageFont.truetype(str(f), size)
        raise SystemExit(f'font {name!r} not in .next/static/media: run the dev server or a build first')

    og = Image.open(bg).convert('RGB').resize((1200, 630), Image.LANCZOS)
    g = Image.open(root / 'public' / 'img' / 'gj-mark.webp').convert('RGBA')
    g = g.resize((round(g.width * 72 / g.height), 72), Image.LANCZOS)
    og.paste(g, (62, 52), g)
    d = ImageDraw.Draw(og)
    d.text((122, 58), 'GuptaJees', font=font('Bricolage Grotesque 96pt ExtraBold', 34), fill='#FBEFDC')
    d.text((123, 100), 'SHIMLA WALE', font=font('Poppins SemiBold', 14), fill='#F29111')
    big, mid, small = font('Poppins ExtraBold', 96), font('Poppins SemiBold', 34), font('Poppins SemiBold', 20)
    d.text((60, 200), 'BAKED IN', font=big, fill='#FBEFDC')
    d.text((60, 296), 'SHIMLA.', font=big, fill='#FFB34D')
    d.text((64, 486), '  ·  '.join(FLAVOURS).upper(), font=small, fill='#C9AE92')
    for name in ['opengraph-image.jpg', 'twitter-image.jpg']:  # JPEG: WhatsApp skips previews much over 300 KB
        og.save(root / 'app' / name, quality=86, optimize=True, progressive=True)
    print('share image', og.size)
