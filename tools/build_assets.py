"""Builds the sprite pack of Basket Time from the Rally Pixel art (python3 build_assets.py <rally folder>)."""
import sys, json, os
from PIL import Image, ImageDraw
import numpy as np
SRC, OUT = sys.argv[1], os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
# chin: where the head ends, in % of the standing height. hair: how far down long hair may go (front, back).
HEADS = dict(tuca=(57,), breno=(51.5,), nina=(51.5, 64, 60), zara=(54.5, 60, 60), lia=(54.5, 59, 70), beto=(50.5, 55, 52), davi=(51,), kenji=(57,), jade=(57, 62, 62), mila=(57.5, 61, 62),
    ravi=(52,), bento=(50.5,), flor=(55.5, 59, 59), caio=(54.5,), kai=(51.5, 55, 55), sora=(57.5, 61, 62), toni=(51.5,), bruma=(51.5,), neblina=(55.5, 59, 59), fogareu=(55.5,), gael=(55.5,),
    rafa=(51.5,), otavio=(57.5,), cinza=(50.5,), bia=(54.5, 58, 66), lurdes=(55.5, 59, 59), lojista=(55.5, 62, 59), coco=(54.5,), bel=(55.5, 62, 59), iara=(57, 65, 63), oto=(55.5,), pipo=(57,),
    p2=(55.5,), vito=(67,), tome=(59.5,), monge=(47.5,), ze=(51.5,), guarda=(52,), rosa=(54.5, 60, 60), teo=(52.5,), duda=(51.5, 72, 60), ume=(57, 65, 63), pepe=(52,), lis=(54.5, 58, 60), marta=(52.5, 66, 62))
quant = lambda im, n: im.quantize(n, method=Image.Quantize.FASTOCTREE, dither=0)
hexc = lambda c: '#%02x%02x%02x' % tuple(int(v) for v in c[:3])
def ball(d, cx, cy, r):
    N = int(r*2+5); o = Image.new('RGBA', (N, N)); q = ImageDraw.Draw(o); c = N/2; M = Image.new('L', (N, N)); ImageDraw.Draw(M).ellipse([c-r, c-r, c+r, c+r], fill=255)
    q.rectangle([0, 0, N, N], fill='#ef7a22'); q.ellipse([c-r*.7, c-r*.8, c+r*.1, c-r*.1], fill='#ffa24a')
    k = '#6b2c08'; w = max(1, round(r/12)); q.line([0, c, N, c], fill=k, width=w); q.line([c, 0, c, N], fill=k, width=w)
    q.ellipse([c-r*2.2, c-r, c-r*.45, c+r], outline=k, width=w); q.ellipse([c+r*.45, c-r, c+r*2.2, c+r], outline=k, width=w)
    d.ellipse([cx-r-2, cy-r-2, cx+r+2, cy+r+2], fill='#2a1608'); d._image.paste(o, (int(cx-c), int(cy-c)), M)
def components(mask):
    """Keeps the largest 8-connected blob of a boolean mask."""
    h, w = mask.shape; lab = np.zeros((h, w), int); n = 0; best = (0, 0)
    for y in range(h):
        for x in range(w):
            if mask[y, x] and not lab[y, x]:
                n += 1; st = [(y, x)]; lab[y, x] = n; c = 0
                while st:
                    j, i = st.pop(); c += 1
                    for dj in (-1, 0, 1):
                        for di in (-1, 0, 1):
                            q, r = j+dj, i+di
                            if 0 <= q < h and 0 <= r < w and mask[q, r] and not lab[q, r]: lab[q, r] = n; st.append((q, r))
                best = max(best, (c, n))
    return lab == best[1]
def head(im, box, chin, hair, back):
    """Cuts the head (and long hair) out of a full-body frame. Returns the image and its neck point."""
    a = np.array(im); H = box[3]-box[1]; cy = int(round(box[1]+H*chin/100)); al = a[:, :, 3] > 90; keep = al.copy(); keep[cy:] = False
    row = al[int(box[1]+H*.60):int(box[1]+H*.68)]; xs = np.where(row)[1]; ax = float(xs.mean())
    if hair:
        y0, y1 = int(box[1]+H*(.32 if back else .38)), cy-1; rgb = a[:, :, :3].astype(int); pal = []
        for y in range(y0, y1):
            line = np.where(al[y])[0]
            if not len(line): continue
            l, r = line[0], line[-1]; w = r-l
            for x in line:
                p = rgb[y, x]; side = x < l+w*.2 or x > r-w*.2
                skin = p[0] > 175 and p[0]-p[2] > 45 and p[1] > 120
                if (back or side) and not (skin and not back) and p.sum() > 90: pal.append(tuple(p//12))
        pal = np.array([q for q in set(pal)])*12+6; ymax = int(box[1]+H*hair/100); hm = np.zeros_like(al)
        for y in range(cy, min(ymax, a.shape[0])):
            for x in np.where(al[y])[0]:
                p = rgb[y, x]; off = abs(x-ax)/H
                if (off < .12 if not back else off > (.13 if hair > 64 else .32)): continue
                if len(pal) and np.abs(pal-p).sum(1).min() < 34: hm[y, x] = True
        grow = hm.copy()     # the dark outline next to the hair goes with it
        for dy in (-1, 0, 1):
            for dx in (-1, 0, 1): grow |= np.roll(np.roll(hm, dy, 0), dx, 1)
        dark = (rgb.sum(2) < 130) & al; lim = np.zeros_like(al); lim[cy:ymax+1] = True
        keep |= (hm | (grow & dark)) & lim
    keep = components(keep); a[~keep] = 0; ys, xs = np.where(keep); x0, x1, y0, y1 = xs.min(), xs.max()+1, ys.min(), ys.max()+1
    return Image.fromarray(a[y0:y1, x0:x1]), round(float(ax-x0), 1), int(cy-y0)
info = {}; tiles = []
for c, z in HEADS.items():
    im = Image.open(f'{SRC}/assets/chars/{c}.png').convert('RGBA'); S = im.width // 5
    cell = lambda k: im.crop((k % 5*S, k//5*S, k % 5*S+S, k//5*S+S))
    C = {k: cell(i) for k, i in (('f', 0), ('b', 4), ('s', 6))}; b = C['f'].getbbox(); H = b[3]-b[1]; a = np.array(C['f']).astype(int)
    r = a[int(b[1]+H*.3):int(b[1]+H*.55), S//2-int(H*.2):S//2+int(H*.2)].reshape(-1, 4)
    r = r[[bool(p[3] > 200 and p[0] > 120 and p[0] > p[2]+35 and p[0] > p[1]+8 and p[1] > p[2]) for p in r]]
    info[c] = dict(u=round(H/100, 2), skin=hexc(np.median(r, 0)))
    for k in 'fbs':
        t, ax, ay = head(C[k], C[k].getbbox(), z[0], (z[2 if k == 'b' else 1] if len(z) > 1 else None), k == 'b')
        tiles.append((c, k, t, ax, ay))
tiles.sort(key=lambda t: -t[2].height); W = 1024; x = y = rowh = 0; place = []
for c, k, t, ax, ay in tiles:
    if x+t.width+1 > W: x, y, rowh = 0, y+rowh+1, 0
    info[c][k] = [x, y, t.width, t.height, ax, ay]; place.append((t, x, y)); x += t.width+1; rowh = max(rowh, t.height)
A = Image.new('RGBA', (W, y+rowh))
for t, x, y in place: A.paste(quant(t, 56).convert('RGBA'), (x, y))
A.save(f'{OUT}/assets/heads.png', optimize=True)
P = ['autumn','bench','bin','burstO','bush','cherry','fan1','fan2','fan3','fan4','fan5','fan6','fence','flood','flowers','fountain','hedge','lamp',
     'palm','palm2','pine','rock','signpost','snowtree','stands','statue','tree','tree2','tree4','umbrella','vend','i_bottleB','i_chest','i_coin','i_gem',
     'i_gift','i_leaf','e_shoes','trophy','t_bond','t_map','t_opts','t_quest','t_status','t_equip','f_acad','f_arena','f_boutique','f_c2','f_c3','f_c4','f_cabin',
     'f_cafe','f_casa5','f_hotel','f_kiosk','f_loja','f_lurdes','f_templo']
SIGN = {'f_loja': (48, 32, 10), 'f_boutique': (48, 32, 10), 'f_acad': (109, 39, 12), 'f_hotel': (109, 39, 12), 'f_templo': (109, 39, 12)}
ims = []
for p in P:
    im = Image.open(f'{SRC}/assets/hr/{p}.png').convert('RGBA')
    if p in SIGN:   # the crossed rackets on the fronts give way to a basketball; the wall behind them is rebuilt from the same row
        x, y, r = SIGN[p]; big = im.width > 200; px = im.load(); src = im.copy().load()
        for j in range(22, 58) if big else range(21, 51):
            for i in range(86, 134) if big else range(29, 70):
                if big and j < 34 and abs(i-109) > 13+(j-22)*1.7: continue
                px[i, j] = src[(38+(i-86) % 24) if big else (12+(i-29) % 17), j]
        d = ImageDraw.Draw(im)
        if not big: d.rounded_rectangle([x-19, y-14, x+19, y+15], 4, fill='#fff3cf', outline='#7a3a12', width=2)
        ball(d, x, y+1, r)
    if p == 'trophy':   # the green tennis ball of the cup becomes a basketball
        q = np.array(im).astype(int); g = (q[:, :, 1] > q[:, :, 0]*1.02) & (q[:, :, 3] > 0); ys, xs = np.where(g); o = q.copy(); q[g] = np.stack([o[g][:, 1], (o[g][:, 0]*.45+o[g][:, 1]*.35).astype(int), o[g][:, 2]//2, o[g][:, 3]], 1); im = Image.fromarray(q.clip(0, 255).astype('uint8'))
        ball(ImageDraw.Draw(im), int(np.median(xs)), int(np.median(ys)), 9)
    ims.append((p, im))
ims.sort(key=lambda t: -t[1].height); W = 1024; x = y = rowh = 0; at = {}
for p, im in ims:
    if x+im.width+2 > W: x, y, rowh = 0, y+rowh+2, 0
    at[p] = [x, y, im.width, im.height]; x += im.width+2; rowh = max(rowh, im.height)
A = Image.new('RGBA', (W, y+rowh))
for p, im in ims: A.alpha_composite(im, tuple(at[p][:2]))
A.save(f'{OUT}/assets/atlas.png', optimize=True)
open(f'{OUT}/js/sprites.js', 'w').write('// Generated by tools/build_assets.py: where each sprite is.\nconst SPR = ' + json.dumps(dict(heads=info, at=at), indent=0).replace('\n', '') + ';\n')
# logo, in the lettering of Rally Pixel
F = {'B': '11110,11011,11011,11110,11011,11011,11110', 'E': '11111,11000,11000,11110,11000,11000,11111', 'S': '01111,11000,11000,01110,00011,00011,11110',
     'T': '11111,00100,00100,00100,00100,00100,00100', 'A': '01110,11011,11011,11111,11011,11011,11011', 'K': '11011,11011,11110,11100,11110,11011,11011',
     'I': '111,010,010,010,010,010,111', 'M': '1100011,1110111,1111111,1101011,1100011,1100011,1100011'}
U = 10; L = Image.new('RGBA', (620, 230)); m = {}
for row, word in enumerate(['BASKET', 'TIME']):
    px = set(); cx = 0
    for ch in word:
        g = F[ch].split(',')
        for j, r in enumerate(g):
            for i, v in enumerate(r):
                if v == '1': px.add((cx+i, j))
        cx += len(g[0])+1
    m[row] = px
d = ImageDraw.Draw(L)
for row in (0, 1):
    ox, oy = 30, 20+row*100; R = lambda i, j, c, dx=0, dy=0: d.rectangle([ox+i*U+dx, oy+j*U+dy, ox+i*U+U-1+dx, oy+j*U+U-1+dy], fill=c)
    for i, j in m[row]:
        for a in (-1, 0, 1, 2):
            for b in (-1, 0, 1, 2): R(i, j, '#0e1748', a*U*.9, b*U*.9)
for row in (0, 1):
    ox, oy = 30, 20+row*100
    top, bot = ((255, 210, 90), (245, 130, 35)) if row == 0 else ((110, 190, 255), (40, 110, 235))
    for i, j in m[row]:
        c = tuple(int(top[k]+(bot[k]-top[k])*j/6) for k in range(3))
        if (i, j-1) not in m[row]: c = (255, 246, 214)
        d.rectangle([ox+i*U, oy+j*U, ox+i*U+U-1, oy+j*U+U-1], fill=c)
b = Image.new('RGBA', (60, 60)); ball(ImageDraw.Draw(b), 30, 30, 26); L.alpha_composite(b.resize((120, 120), 0), (395, 60))
L.crop(L.getbbox()).save(f'{OUT}/assets/logo.png', optimize=True)
