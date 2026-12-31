// The body of every character. A small 3D skeleton (f = forward, s = to the character's right, u = up, in units where a
// character is about 100 tall) is posed by moves.js, projected for any facing angle and painted pixel by pixel,
// in the same outlined style as the heads. The heads come from assets/heads.png (front, back and side).
const Rig = (() => {
  const W = 190, H = 210, CX = 95, CY = 174, KY = .42, LINE = 1.15, VS = 1.08;
  let heads = {}, small, sg, I, P32, x0, y0, x1, y1;
  const rgb = h => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
  const pack = c => (255 << 24 | clamp(c[2], 0, 255) << 16 | clamp(c[1], 0, 255) << 8 | clamp(c[0], 0, 255)) >>> 0;
  const mix = (a, b, t) => [0, 1, 2].map(i => a[i] + (b[i] - a[i]) * t);
  const OUTC = pack(rgb('#1a1830')), tones = {};
  const tone = h => tones[h] || (tones[h] = (c => [pack(mix(c, [255, 248, 220], .3)), pack(c), pack(mix(c.map(v => v * .7), [44, 30, 110], .18))])(rgb(h)));

  function init(img) {
    const c = Art.cv(img.width, img.height), g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(img, 0, 0);
    for (const id in SPR.heads) { const h = SPR.heads[id], o = heads[id] = { u: h.u, skin: h.skin }; for (const k of 'fbs') { const [x, y, w, hh, ax, ay] = h[k]; o[k] = { w, h: hh, ax, ay, px: new Uint32Array(g.getImageData(x, y, w, hh).data.buffer.slice(0)) }; } }
    small = Art.cv(W, H); sg = small.getContext('2d', { willReadFrequently: true }); I = sg.createImageData(W, H); P32 = new Uint32Array(I.data.buffer);
  }
  // A new person from an existing head: o.dye = [hue, saturation, light] for hair and hat, o.turn = hue shift, o.skin = colour
  function variant(id, base, o) {
    const B = heads[base], q = SPR.heads[base], H2 = heads[id] = { u: B.u, skin: o.skin || B.skin }, s0 = rgb(B.skin), s1 = rgb(o.skin || B.skin), R = s1.map((v, i) => v / s0[i]);
    for (const k of 'fbs') { const h = B[k], px = new Uint32Array(h.px); for (let i = 0; i < px.length; i++) { const c = px[i], A = c >>> 24; if (A < 90) continue; let r = c & 255, g = c >> 8 & 255, b = c >> 16 & 255; const mx = Math.max(r, g, b), mn = Math.min(r, g, b), d = mx - mn, l = (mx + mn) / 510, sat = mx ? d / mx : 0; let h1 = d ? mx === r ? ((g - b) / d + 6) % 6 : mx === g ? (b - r) / d + 2 : (r - g) / d + 4 : 0; h1 *= 60;
      const skin = h1 > 8 && h1 < 44 && sat > .16 && sat < .74 && l > .26; if (skin) { if (o.skin) { r *= R[0]; g *= R[1]; b *= R[2]; } } else if (mx > 46 && !(sat < .12 && l > .9)) { let S = l > .98 ? 0 : d / 255 / (1 - Math.abs(2 * l - 1) || 1), L = l, hh = h1; if (o.dye) { hh = o.dye[0]; S = o.dye[1]; L = clamp(.5 + (l - .5) * .9 + (o.dye[2] || 0), .05, .95); } else hh = (h1 + (o.turn || 0) + 360) % 360; const C = (1 - Math.abs(2 * L - 1)) * clamp(S, 0, 1), X = C * (1 - Math.abs(hh / 60 % 2 - 1)), m = L - C / 2, f = [[C, X, 0], [X, C, 0], [0, C, X], [0, X, C], [X, 0, C], [C, 0, X]][Math.floor(hh / 60) % 6]; r = (f[0] + m) * 255; g = (f[1] + m) * 255; b = (f[2] + m) * 255; }
      px[i] = (A << 24 | clamp(b, 0, 255) << 16 | clamp(g, 0, 255) << 8 | clamp(r, 0, 255)) >>> 0; } H2[k] = { ...h, px }; }
    H2.box = q; H2.pic = k => { const h = H2[k], c = Art.cv(h.w, h.h), g = c.getContext('2d'), I2 = g.createImageData(h.w, h.h); new Uint32Array(I2.data.buffer).set(h.px); g.putImageData(I2, 0, 0); return c; };
  }
  const headPic = (id, k) => { if (!heads[id] && api.maker) api.maker(id); return pic0(id, k); }, pic0 = (id, k) => heads[id] && heads[id].pic ? [heads[id].pic(k), heads[id].box[k], heads[id].u] : null;
  // ---------- painting ----------
  function grow(ax, ay, bx, by) { if (ax < x0) x0 = ax; if (ay < y0) y0 = ay; if (bx > x1) x1 = bx; if (by > y1) y1 = by; }
  // Union of tapered capsules with one outline around it. seg: [ax, ay, ra, bx, by, rb, tones, hem tones, where the hem starts]
  function limb(S, sole, noLine) {
    let ax = 1e9, ay = 1e9, bx = -1e9, by = -1e9;
    for (const s of S) { const r = Math.max(s[2], s[5]) + 2; ax = Math.min(ax, s[0] - r, s[3] - r); bx = Math.max(bx, s[0] + r, s[3] + r); ay = Math.min(ay, s[1] - r, s[4] - r); by = Math.max(by, s[1] + r, s[4] + r); }
    ax = Math.max(0, ax | 0); ay = Math.max(0, ay | 0); bx = Math.min(W - 1, Math.ceil(bx)); by = Math.min(H - 1, Math.ceil(by)); if (ax > bx || ay > by) return; grow(ax, ay, bx, by);
    const n = S.length, D = S.map(s => { const dx = s[3] - s[0], dy = s[4] - s[1]; return [dx, dy, 1 / (dx * dx + dy * dy || 1)]; });
    for (let y = ay; y <= by; y++) for (let x = ax; x <= bx; x++) {
      const px = x + .5, py = y + .5; let best = 1e9, bi = 0, nx = 0, ny = 0, bt = 0;
      for (let i = 0; i < n; i++) { const s = S[i], d = D[i]; let t = ((px - s[0]) * d[0] + (py - s[1]) * d[1]) * d[2]; t = t < 0 ? 0 : t > 1 ? 1 : t; const r = s[2] + (s[5] - s[2]) * t, qx = px - s[0] - d[0] * t, qy = py - s[1] - d[1] * t, q = Math.sqrt(qx * qx + qy * qy) - r; if (q < best) { best = q; bi = i; nx = qx / r; ny = qy / r; bt = t; } }
      if (best <= 0) { const l = -(nx * .5 + ny * .72), sg0 = S[bi], p = sg0[7] && bt > sg0[8] && hemPix(sg0, px, py) ? sg0[7] : sg0[6]; P32[y * W + x] = sole && ny > .42 ? sole[1] : l > .46 ? p[0] : l < -.42 ? p[2] : p[1]; }
      else if (best <= LINE && !noLine) P32[y * W + x] = OUTC;
    }
  }

  const FONT = ['111101101101111', '010110010010111', '111001111100111', '111001011001111', '101101111001001', '111100111001111', '111100111101111', '111001010010010', '111101111101111', '111101111001111'];
  const hemPix = (s, x, y) => { const dx = s[3] - s[0], dy = s[4] - s[1], l = Math.sqrt(dx * dx + dy * dy) || 1; return ((x - s[0]) * dx + (y - s[1]) * dy) / l > l + s[5] * .28; }; // last strip of a capsule
  // Trunk along the axis (ax,ay)->(bx,by), half width wa -> wb. paint(a, b, l) returns the colour.
  function trunk(ax, ay, bx, by, wa, wb, paint, noTop) {
    const L = hyp(bx - ax, by - ay) || 1, ux = (bx - ax) / L, uy = (by - ay) / L, m = Math.max(wa, wb) + 3;
    const X0 = Math.max(0, Math.min(ax, bx) - m | 0), X1 = Math.min(W - 1, Math.ceil(Math.max(ax, bx) + m)), Y0 = Math.max(0, Math.min(ay, by) - m | 0), Y1 = Math.min(H - 1, Math.ceil(Math.max(ay, by) + m)); grow(X0, Y0, X1, Y1);
    for (let y = Y0; y <= Y1; y++) for (let x = X0; x <= X1; x++) {
      const px = x + .5 - ax, py = y + .5 - ay, al = px * ux + py * uy, b = -px * uy + py * ux, a = al / L; let w = wa + (wb - wa) * clamp(a, 0, 1); if (a < .16) { const k = (.16 - a) / .16; w *= Math.sqrt(Math.max(0, 1 - k * k * .55)); }
      const d = Math.max(Math.abs(b) - w, -al, al - L);
      if (d <= 0) { const bb = b / w * (uy < 0 ? -1 : 1), l = -(bb * .62 + (a - .45) * .5); P32[y * W + x] = paint(a, -bb, l > .36 ? 0 : l < -.34 ? 2 : 1, -b); }
      else if (d <= LINE && !(noTop && al < 0)) P32[y * W + x] = OUTC;
    }
  }
  function headAt(h, px, py, flip, tilt) {
    const w = h.w, hh = h.h, R = Math.ceil(hyp(w, hh)); let X0, X1, Y0, Y1; const ca = Math.cos(tilt), sa = Math.sin(tilt);
    if (Math.abs(tilt) < .03) { X0 = Math.round(px - (flip ? w - h.ax : h.ax)); Y0 = Math.round(py - h.ay); X1 = X0 + w - 1; Y1 = Y0 + hh - 1;
      grow(X0, Y0, X1, Y1); for (let y = 0; y < hh; y++) { const Y = Y0 + y; if (Y < 0 || Y >= H) continue; for (let x = 0; x < w; x++) { const c = h.px[y * w + (flip ? w - 1 - x : x)], X = X0 + x; if (c >>> 24 > 90 && X >= 0 && X < W) P32[Y * W + X] = c | 0xff000000; } } return; }
    X0 = Math.max(0, px - R | 0); X1 = Math.min(W - 1, px + R | 0); Y0 = Math.max(0, py - R | 0); Y1 = Math.min(H - 1, py + R * .5 | 0); grow(X0, Y0, X1, Y1);
    for (let Y = Y0; Y <= Y1; Y++) for (let X = X0; X <= X1; X++) { const dx = X + .5 - px, dy = Y + .5 - py; let sx = dx * ca + dy * sa; const sy = -dx * sa + dy * ca; if (flip) sx = -sx; const ix = Math.floor(sx + h.ax), iy = Math.floor(sy + h.ay); if (ix < 0 || iy < 0 || ix >= w || iy >= hh) continue; const c = h.px[iy * w + ix]; if (c >>> 24 > 90) P32[Y * W + X] = c | 0xff000000; }
  }
  // ---------- looks (clothes) ----------
  // top: tank | tee | long | coat | dress; bottom: shorts | pants | skirt
  function look(o) {
    if (!heads[o.id] && api.maker) api.maker(o.id); const h = heads[o.id], z = { id: o.id, top: 'tee', c1: '#ffffff', c2: '#c9d6e6', bottom: 'shorts', b1: '#2a3a6a', b2: '#1a2448', sock: '#ffffff', s1: '#f4f4f4', s2: '#e2453c', num: null, band: null, sleeve: null, tall: 1, wide: 1, ...o }; z.tall = z.tall || 1; z.wide = z.wide || 1;
    const T = {}; for (const k of ['c1', 'c2', 'b1', 'b2', 'sock', 's1', 's2']) T[k] = tone(z[k]); T.skin = tone(z.skin || h.skin); T.band = z.band && tone(z.band); T.sleeve = z.sleeve && tone(z.sleeve); T.numc = tone(z.numc || z.c2); z.T = T; z.u = h.u; z.key = JSON.stringify(o); return z;
  }
  const norm = v => { const l = Math.sqrt(v[0] * v[0] + v[1] * v[1] + v[2] * v[2]) || 1; return [v[0] / l, v[1] / l, v[2] / l]; };
  function ik(A, B, l, pole, max) { // middle joint of a two-bone limb (both bones of length l), stretching if it must
    const d = [B[0] - A[0], B[1] - A[1], B[2] - A[2]]; let D = Math.sqrt(d[0] * d[0] + d[1] * d[1] + d[2] * d[2]) || .01; if (D > l * 2 * max) { const k = l * 2 * max / D; B = [A[0] + d[0] * k, A[1] + d[1] * k, A[2] + d[2] * k]; D = l * 2 * max; d[0] *= k; d[1] *= k; d[2] *= k; }
    const n = [d[0] / D, d[1] / D, d[2] / D], h = Math.sqrt(Math.max(0, l * l - D * D / 4)), k = pole[0] * n[0] + pole[1] * n[1] + pole[2] * n[2], p = norm([pole[0] - n[0] * k, pole[1] - n[1] * k, pole[2] - n[2] * k]);
    return [[A[0] + d[0] / 2 + p[0] * h, A[1] + d[1] / 2 + p[1] * h, A[2] + d[2] / 2 + p[2] * h], B];
  }
  // Paints look L in pose P facing th (radians: 0 right, PI/2 towards the camera) into the small canvas.
  let S, ct, st, rc, rs, pivX, pivY, PP;
  const flat = (f, s, u) => { const X = f * ct - s * st, Y = f * st + s * ct; let x = X, y = -u + Y * KY; if (PP.rot) { const dx = x - pivX, dy = y - pivY; x = pivX + dx * rc - dy * rs; y = pivY + dx * rs + dy * rc; } return [CX + x * PP.sx * S, CY + y * PP.sy * S, Y]; };
  function setup(L, P, th) { S = L.u; PP = P; const a = th + P.yaw; ct = Math.cos(a); st = Math.sin(a); rc = Math.cos(P.rot); rs = Math.sin(P.rot); const h = P.hip; pivX = h[0] * ct - h[1] * st; pivY = -h[2] + (h[0] * st + h[1] * ct) * KY; }
  function paint(L, P, th) {
    if (x1 >= x0) for (let y = y0; y <= y1; y++) P32.fill(0, y * W + x0, y * W + x1 + 1);
    x0 = W; y0 = H; x1 = -1; y1 = -1; setup(L, P, th);
    const T = L.T, tl = L.tall * VS, wd = L.wide * S, leg = 16.4 * tl, arm = 14.6 * tl, front = Math.abs(st), h = [P.hip[0], P.hip[1], P.hip[2] * tl];
    const TL = 19.6 * tl, nk = [h[0] + Math.sin(P.lf) * TL, h[1] + Math.sin(P.ls) * TL, h[2] + Math.cos(P.lf) * Math.cos(P.ls) * TL];
    const sw = 9.6 * L.wide, tc = Math.cos(P.tw), ts = Math.sin(P.tw), sh = k => [nk[0] - ts * sw * k + (k > 0 ? P.shr : P.shl)[0], nk[1] + tc * sw * k, nk[2] - 3.2 + (k > 0 ? P.shr : P.shl)[1]];
    const F = v => flat(v[0], v[1], v[2]);
    // legs
    const legs = [[1, P.fr], [-1, P.fl]].map(([k, ft]) => {
      const a = [h[0], h[1] + 4.6 * k * L.wide, h[2] - 1], pit = ft[3] || 0, an = [ft[0] - Math.sin(-pit) * 2, ft[1], ft[2] * tl + 4 + Math.max(0, -Math.sin(pit)) * 5], [kn, fo] = ik(a, an, leg, [1, .12 * k + (P.kn || 0) * k, .1], 1.08);
      const cp = Math.cos(pit), sp = Math.sin(pit), toe = [fo[0] + 7.4 * cp, fo[1] + .8 * k, fo[2] + 7.4 * sp - .6], heel = [fo[0] - 2.2 * cp, fo[1], fo[2] - 2.2 * sp - .4];
      return { a: F(a), kn: F(kn), fo: F(fo), toe: F(toe), heel: F(heel), d: F(kn)[2] + F(fo)[2] };
    }).sort((p, q) => p.d - q.d);
    const arms = [[1, P.hr, P.er], [-1, P.hl, P.el]].map(([k, hd, ep]) => { const a = sh(k), [el, ha] = ik(a, [hd[0], hd[1], hd[2] * tl], arm, ep ? [ep[0], ep[1] * k, ep[2]] : hd[2] > 70 ? [.5, 1.1 * k, .1] : [-.8, .75 * k, -.5], 2.2), pa = F(a), pe = F(el), ph = F(ha); return { a: pa, e: pe, h: ph, d: (pe[2] + ph[2] * 1.6) / 2.6 - (pa[2] * .35), up: ha[2] > nk[2] + 6, high: ha[2] > nk[2] + 34, k }; });
    const drawArm = A => {
      const r = 3.5 * wd, mx = (p, q, t) => [lerp(p[0], q[0], t), lerp(p[1], q[1], t)], skin = T.skin, seg = []; const long = L.top === 'long' || L.top === 'coat', c = long ? T.c1 : T.sleeve && A.k === (L.sleeveSide || 1) ? T.sleeve : skin;
      seg.push([A.a[0], A.a[1], r * 1.08, A.e[0], A.e[1], r * .98, c]); const w1 = mx(A.e, A.h, .8); seg.push([A.e[0], A.e[1], r * .98, w1[0], w1[1], r * .86, c]);
      seg.push([A.h[0], A.h[1], r * 1.14, A.h[0] + (A.h[0] - A.e[0]) * .06, A.h[1] + (A.h[1] - A.e[1]) * .06, r * 1.05, skin]);
      if (T.band) { const b0 = mx(A.e, A.h, .62), b1 = mx(A.e, A.h, .78); seg.push([b0[0], b0[1], r * 1.06, b1[0], b1[1], r * 1.06, T.band]); }
      limb(seg);
      if (L.top === 'tee' || L.top === 'dress') { const s1 = mx(A.a, A.e, .62); limb([[A.a[0], A.a[1], r * 1.42, s1[0], s1[1], r * 1.5, L.top === 'dress' ? T.c2 : T.c1]]); }
    };
    const drawLeg = q => {
      const r = 3.9 * wd, long = L.bottom === 'pants', mx = (p, r2, t) => [lerp(p[0], r2[0], t), lerp(p[1], r2[1], t)], so = mx(q.kn, q.fo, .52), c = long ? T.b1 : T.skin;
      limb([[q.kn[0], q.kn[1], r * (long ? 1.25 : 1), so[0], so[1], r * (long ? 1.2 : .94), c], [so[0], so[1], r * (long ? 1.2 : 1), q.fo[0], q.fo[1], r * (long ? 1.15 : .95), long ? T.b1 : T.sock]]);
      limb([[q.heel[0], q.heel[1], 3.7 * wd, q.toe[0], q.toe[1], 3.3 * wd, T.s1], [q.fo[0], q.fo[1] - 1.4 * S, 3.5 * wd, q.fo[0], q.fo[1], 3.5 * wd, T.s2]], T.sock);
      if (L.bottom !== 'skirt' && L.top !== 'dress') { const e = long ? q.kn : mx(q.a, q.kn, .72); limb([[q.a[0], q.a[1], 5.9 * wd, e[0], e[1], (long ? 5 : 6.3) * wd, T.b1, long ? null : T.b2, .7]]); }
      else limb([[q.a[0], q.a[1], 4.2 * wd, q.kn[0], q.kn[1], 4 * wd, T.skin]]);
    };
    arms.filter(a => a.d < -1.5).forEach(drawArm); legs.forEach(drawLeg);
    const pn = F(nk), pl = F([h[0], h[1], h[2] + 1]), wT = lerp(7.4, 10.4, front) * wd, wB = lerp(6.6, 8.6, front) * wd;
    { const a = F([h[0], h[1] + 4 * L.wide, h[2] - .5]), b = F([h[0], h[1] - 4 * L.wide, h[2] - .5]); if (L.bottom !== 'skirt' && L.top !== 'dress') limb([[a[0], a[1], 5.6 * wd, b[0], b[1], 5.6 * wd, T.b1]], null, true);
      else { const w = F([h[0], h[1], h[2] + 2]), q = F([h[0] - Math.sin(P.lf) * 3, h[1], h[2] - 13]), c = L.top === 'dress' ? T.c1 : T.b1, c2 = L.top === 'dress' ? T.c2 : T.b2; trunk(w[0], w[1], q[0], q[1], wB * .95, wB * 1.45, (A, B, t) => A > .86 ? c2[t] : (Math.floor((B + 1) * 3.5) % 2 && t === 1 && A > .3 ? c[2] : c[t]), true); } }
    const back = st < -.35, chest = st > .35, cs = L.num == null || (!back && !chest) ? 0 : Math.max(1, Math.round(1.5 * S * L.wide)), num = String(L.num ?? ''), nw = num.length * 3 * cs + (num.length - 1) * cs, len = hyp(pl[0] - pn[0], pl[1] - pn[1]), nh = 5 * cs, shift = ct * 3.4 * S * (back ? -1 : 1);
    trunk(pn[0], pn[1], pl[0], pl[1], wT, wB, (a, b, t, bp) => {
      const ab = Math.abs(b), dress = L.top === 'dress';
      if (!back && a < .17 && Math.abs(b - ct * .45) < .42 * (1 - a / .2)) return T.skin[t];
      if (cs) { const X = Math.floor(bp - shift + nw / 2), Y = Math.floor(a * len - len * .56 + nh / 2); if (X >= 0 && X < nw && Y >= 0 && Y < nh) { const d = Math.floor(X / (4 * cs)), q = Math.floor((X - d * 4 * cs) / cs); if (q < 3 && FONT[num[d]][Math.floor(Y / cs) * 3 + q] === '1') return T.numc[1]; } }
      if (L.top === 'tank' && (a > .9 || ab > .84 || (a < .1 && ab < .62))) return T.c2[t];
      if (L.top === 'coat' && chest) { if (Math.abs(ab - .32) < .1 && Math.floor(a * 8) % 2) return T.c2[1]; if (ab < .06) return T.c1[2]; }
      if (L.top === 'long' && chest && Math.abs(b - ct * .5) < .07) return T.c2[1];
      if (L.top === 'tee') { if (a > .45 && a < .62 && L.stripe) return T.c2[t]; if (a < .09 && ab < .6) return T.c2[t]; }
      if (dress && a > .84) return T.c2[t]; return T.c1[t];
    });
    arms.filter(a => a.d >= -1.5 && (a.high || (a.d < 4 && !a.up))).forEach(drawArm);
    // head
    const hy = th + P.yaw + P.hy, q = ((hy / TAU * 360) % 360 + 360) % 360, H1 = heads[L.id], kind = q > 58 && q < 122 ? 'f' : q > 238 && q < 302 ? 'b' : 's', flip = kind === 's' && (q <= 90 || q >= 270);
    const hp = F([nk[0] + P.hd[0] + Math.sin(P.lf) * 2, nk[1], nk[2] - 2.6 + P.hd[1]]); headAt(H1[kind], hp[0], hp[1], flip, P.rot + P.ht * (flip || kind !== 's' ? 1 : -1));
    arms.filter(a => a.d >= -1.5 && !a.high && (a.d >= 4 || a.up)).forEach(drawArm);
  }
  function flush(tint, amt) { const w = x1 - x0 + 1, h = y1 - y0 + 1; sg.clearRect(0, 0, W, H); if (w < 1) return; sg.putImageData(I, 0, 0, x0, y0, w, h); if (tint) { sg.globalCompositeOperation = 'source-atop'; sg.globalAlpha = amt; sg.fillStyle = tint; sg.fillRect(x0, y0, w, h); sg.globalAlpha = 1; sg.globalCompositeOperation = 'source-over'; } }
  // Draws with the feet at x,y; H1 is the size on screen of a 100-unit character.
  function draw(g, L, P, x, y, H1, th, o = {}) {
    paint(L, P, th); flush(o.tint, o.amt); const k = H1 / 100 / L.u, w = x1 - x0 + 1, h = y1 - y0 + 1; if (w < 1) return;
    if (o.alpha != null) g.globalAlpha = o.alpha; g.drawImage(small, x0, y0, w, h, x + (x0 - CX) * k, y + (y0 - CY) * k, w * k, h * k); if (o.alpha != null) g.globalAlpha = 1;
  }
  // Where a point of the pose falls on screen, relative to the feet (same scale as draw). Returns [x, y, depth].
  function at(L, P, th, H1, v) { setup(L, P, th); const p = flat(v[0], v[1], v[2] * L.tall * VS), k = H1 / 100 / L.u; return [(p[0] - CX) * k, (p[1] - CY) * k, p[2]]; }
  // Frames kept for people walking in the village.
  const cache = new Map();
  function frame(L, key, P, th) {
    const k = L.key + key; let c = cache.get(k); if (c) return c; paint(L, P(), th); flush(); const w = Math.max(1, x1 - x0 + 1), h = Math.max(1, y1 - y0 + 1), q = Art.cv(w, h); q.getContext('2d').drawImage(small, x0, y0, w, h, 0, 0, w, h);
    c = { c: q, ox: x0 - CX, oy: y0 - CY, u: L.u }; if (cache.size > 900) cache.delete(cache.keys().next().value); cache.set(k, c); return c;
  }
  const drawFrame = (g, f, x, y, H1) => { const k = H1 / 100 / f.u; g.drawImage(f.c, x + f.ox * k, y + f.oy * k, f.c.width * k, f.c.height * k); };
  const api = { init, variant, headPic, look, draw, at, frame, drawFrame, maker: null, get cacheSize() { return cache.size; } }; return api;
})();
