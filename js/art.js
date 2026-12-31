// Shared helpers: numbers, sprites from the atlas, the ball, and small pixel drawings that are not in the atlas.
const TAU = Math.PI * 2, clamp = (v, a, b) => v < a ? a : v > b ? b : v, lerp = (a, b, t) => a + (b - a) * t, hyp = Math.hypot;
const rnd = (a = 1, b) => b === undefined ? Math.random() * a : a + Math.random() * (b - a), pick = a => a[Math.floor(Math.random() * a.length)];
const smooth = t => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); }, seeded = s => () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
const Art = (() => {
  const own = {};            // canvases drawn by code, by name
  let atlas = null, heads = null;
  async function image(url) { // fetched as a blob so its pixels can be read
    const r = await fetch(url); if (!r.ok) throw new Error(url); const b = await r.blob();
    if (self.createImageBitmap) try { return await createImageBitmap(b); } catch (e) {}
    return new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = URL.createObjectURL(b); });
  }
  async function load(progress) {
    let n = 0; const step = p => p.then(v => { progress(++n / 2); return v; });
    [atlas, heads] = await Promise.all([step(image('assets/atlas.png')), step(image('assets/heads.png'))]);
    Rig.init(heads); drawOwn(); if (typeof Towns !== 'undefined') Towns.people();
  }
  const cv = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
  const size = k => own[k] ? [own[k].width, own[k].height] : [SPR.at[k][2], SPR.at[k][3]];
  // sprite with its base centred at x,y
  function spr(g, k, x, y, s = 1, flip) {
    const o = own[k], a = o ? [0, 0, o.width, o.height] : SPR.at[k], w = a[2] * s, h = a[3] * s, im = o || atlas;
    if (flip) { g.save(); g.translate(x, 0); g.scale(-1, 1); g.drawImage(im, a[0], a[1], a[2], a[3], -w / 2, y - h, w, h); g.restore(); }
    else g.drawImage(im, a[0], a[1], a[2], a[3], x - w / 2, y - h, w, h);
  }
  // ---- the ball: 8 rotation frames drawn pixel by pixel ----
  const B = 22, balls = [];
  let tint = null; const hex = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)), memo = {};
  function skin(b) { if (tint === b) return; tint = b; balls.length = 0; makeBalls(); }
  function ballOf(b) { if (!memo[b[0]]) { const was = tint, keep = balls.slice(); tint = b; balls.length = 0; makeBalls(); memo[b[0]] = balls[0]; tint = was; balls.length = 0; balls.push(...keep); } return memo[b[0]]; }
  function makeBalls() {
    const K = tint ? tint.slice(1, 5).map(hex) : [[255, 176, 92], [240, 126, 38], [200, 88, 24], [96, 38, 12]];
    for (let f = 0; f < 8; f++) {
      const c = cv(B, B), g = c.getContext('2d'), I = g.createImageData(B, B), r = B / 2 - 1.2, a = f / 8 * Math.PI, ca = Math.cos(a), sa = Math.sin(a);
      for (let y = 0; y < B; y++) for (let x = 0; x < B; x++) {
        const px = x + .5 - B / 2, py = y + .5 - B / 2, d = hyp(px, py), i = (y * B + x) * 4; if (d > r + 1) continue;
        let col; if (d > r) col = [42, 20, 10];
        else { const u = px * ca + py * sa, v = -px * sa + py * ca, seam = Math.abs(u) < .75 || Math.abs(v) < .75 || Math.abs(hyp(u - r * 1.25, v) - r * .85) < .7 || Math.abs(hyp(u + r * 1.25, v) - r * .85) < .7, l = -(px * .5 + py * .75) / r;
          col = seam ? K[3] : l > .5 ? K[0] : l > -.25 ? K[1] : K[2]; }
        I.data[i] = col[0]; I.data[i + 1] = col[1]; I.data[i + 2] = col[2]; I.data[i + 3] = 255;
      }
      g.putImageData(I, 0, 0); balls.push(c);
    }
  }
  function ball(g, x, y, r, a = 0, hot, t = 0) {
    if (hot) for (let i = 0; i < 7; i++) { const q = (t * 2.2 + i / 7) % 1; g.fillStyle = q < .3 ? '#ffe27a' : q < .6 ? '#ff9a2c' : '#ff4a1c'; const s = r * (1.15 - q); g.fillRect(x + Math.sin(i * 2.4 + t * 9) * r * .8 - s / 2, y - r * .3 - q * r * 2.8 - s / 2, s, s); }
    const f = ((Math.floor(a / Math.PI * 8) % 8) + 8) % 8, d = r * 2 * B / (B - 2.4); g.drawImage(balls[f], x - d / 2, y - d / 2, d, d);
  }
  const shadow = (g, x, y, r, a = .28) => { g.fillStyle = `rgba(8,14,40,${a})`; g.beginPath(); g.ellipse(x, y, r, r * .36, 0, 0, TAU); g.fill(); };
  // ---- pixel drawings from text: one letter per pixel ----
  const PAL = { o: '#1a1830', k: '#3a2415', c: '#d98a3c', C: '#f0ac5c', d: '#a9622a', w: '#fff', p: '#ff9aa8', r: '#e2453c', R: '#a82a2a', y: '#ffd23f', Y: '#c98a16', b: '#2f6be6', B: '#1a3f9c', g: '#9aa6b8', G: '#5b6478', e: '#58c04a', E: '#2f8a3a', n: '#c9d6e6' };
  function text(name, rows, pal = PAL) { const c = cv(Math.max(...rows.map(r => r.length)), rows.length), g = c.getContext('2d'); rows.forEach((r, y) => [...r].forEach((ch, x) => { if (ch !== '.' && ch !== ' ') { g.fillStyle = pal[ch]; g.fillRect(x, y, 1, 1); } })); own[name] = c; return c; }
  function drawOwn() {
    makeBalls(); own.bola = (() => { const c = cv(26, 26); c.getContext('2d').drawImage(balls[0], 2, 2); return c; })();
    // Rebote, the caramel dog
    text('dog0', ['..................oo....', '.................occoo..', '.oo.............occccoo.', 'oCco............occwoco.', '.oco............occccpoo', '.occo..........occccccco', '..occoooooooooocccccooo.', '..occccccccccccccccco...', '...occccccccccccccrro...', '...occccccccccccccdo....', '...occcdddddddccccdo....', '...occoo......occoco....', '...oco.oo.....oco.oo....', '...oco.oo.....oco.oo....', '...oco.oo.....oco.oo....', '...ooo.oo.....ooo.oo....']);
    text('dog1', ['..................oo....', '.................occoo..', '..oo............occccoo.', '.oCco...........occwoco.', '.oco............occccpoo', '.occo..........occccccco', '..occoooooooooocccccooo.', '..occccccccccccccccco...', '...occccccccccccccrro...', '...occccccccccccccdo....', '...occcdddddddccccdo....', '..occo.oo....occo.oco...', '..oco...oo...oco...oco..', '.oco.....oo.oco.....oco.', '.oo......oo.oo.......oo.', '........................']);
    text('dogs', ['..........oo....', '.........occoo..', '........occccoo.', '........occwoco.', '........occccpoo', '.......occcccccO', '......occccccoo.', '.....occccrro...', '....occcccdo....', '...occccccco....', 'oo.occcccoco....', 'ocooccccocco....', 'occocccco.oco...', '.oooccdoo.oco...', '...occcccoocoo..', '...oooooooooooo.'].map(r => r.replace('O', 'o')));
    text('cone', ['....oo....', '...occo...', '...orro...', '..orrrro..', '..owwwwo..', '..orrrro..', '.orrrrrro.', '.owwwwwwo.', 'oorrrrrroo', 'orrrrrrrro', 'oooooooooo'], { o: '#3a1408', r: '#ff7a2a', w: '#fff', c: '#ffb06a' });
    text('figu', ['oooooooooooooo', 'oyyyyyyyyyyyyo', 'oywwwwwwwwwwyo', 'oywbbbbbbbbwyo', 'oywbbccccbbwyo', 'oywbbccccbbwyo', 'oywbbbccbbbwyo', 'oywbrrrrrrbwyo', 'oywrrrrrrrrwyo', 'oywrrwrrwrrwyo', 'oywwwwwwwwwwyo', 'oywYYYYYYYYwyo', 'oywwwwwwwwwwyo', 'oyyyyyyyyyyyyo', 'oooooooooooooo'], { ...PAL, b: '#5fb8ff' });
    text('heart', ['.oo...oo.', 'orroo rro'.replace(' ', 'o'), 'orwrrrrro', 'orrrrrrro', '.orrrrro.', '..orrro..', '...oro...', '....o....'], { o: '#5a1030', r: '#ff5a86', w: '#ffd0dc' });
    text('xmark', ['rr......rr', 'rrr....rrr', '.rrr..rrr.', '..rrrrrr..', '...rrrr...', '..rrrrrr..', '.rrr..rrr.', 'rrr....rrr', 'rr......rr'], { r: '#ff4a3c' });
    for (const [k, a, b, d] of [['gearA', '#ffd23f', '#c98a16', '#fff0a8'], ['gearB', '#5fb8ff', '#2a62c8', '#c6e8ff'], ['gearC', '#ff7a5a', '#b5342a', '#ffc2b0'], ['gearD', '#a8e4ee', '#4a92b0', '#eafcff']]) {
      const c = cv(30, 30), g = c.getContext('2d'); for (let y = 0; y < 30; y++) for (let x = 0; x < 30; x++) { const px = x - 14.5, py = y - 14.5, r = hyp(px, py), an = Math.atan2(py, px), R = 10.5 + (Math.cos(an * 8) > .1 ? 3 : 0); let col = null; if (r < R + 1.2 && r > 3) col = '#1a1830'; if (r < R && r > 4.2) col = -(px + py * 1.4) > 6 ? d : r > R - 2.4 || r < 5.8 ? b : a; if (col) { g.fillStyle = col; g.fillRect(x, y, 1, 1); } } own[k] = c;
    }
    { // street hoop seen from the front
      const c = cv(46, 74), g = c.getContext('2d'), R = (x, y, w, h, col) => { g.fillStyle = col; g.fillRect(x, y, w, h); };
      R(20, 30, 6, 44, '#1a1830'); R(21, 30, 4, 43, '#6d7a92'); R(21, 30, 1, 43, '#a9b6cc'); R(15, 70, 16, 4, '#1a1830'); R(16, 71, 14, 2, '#6d7a92');
      R(3, 1, 40, 28, '#1a1830'); R(4, 2, 38, 26, '#f4f8ff'); R(4, 24, 38, 4, '#c6d2e6'); R(15, 9, 16, 13, '#e2453c'); R(17, 11, 12, 11, '#f4f8ff');
      R(14, 25, 18, 3, '#7a1f12'); R(15, 25, 16, 2, '#ff6a2a'); g.fillStyle = '#fff'; for (let i = 0; i < 9; i++) { g.fillRect(16 + (i > 4 ? 0 : i), 28 + i, 1, 1); g.fillRect(29 - (i > 4 ? 0 : i) , 28 + i, 1, 1); } for (let y = 0; y < 4; y++) for (let x = 0; x < 5; x++) g.fillRect(17 + y * .5 + x * 3 - (x > 2 ? y * .5 : 0), 29 + y * 3, 1, 2);
      own.aro = c;
    }
    { // arcade hoop machine
      const c = cv(38, 62), g = c.getContext('2d'), R = (x, y, w, h, col) => { g.fillStyle = col; g.fillRect(x, y, w, h); };
      R(0, 0, 38, 62, '#1a1830'); R(1, 1, 36, 60, '#b5342a'); R(1, 1, 3, 60, '#e2624a'); R(4, 3, 30, 9, '#ffd23f'); R(6, 5, 26, 5, '#7a1f12'); for (let i = 0; i < 6; i++) R(7 + i * 4, 6, 3, 3, i % 2 ? '#fff' : '#ff9a2c'); R(5, 14, 28, 24, '#16205a'); R(11, 16, 16, 11, '#f4f8ff'); R(15, 20, 8, 6, '#e2453c'); R(16, 21, 6, 4, '#f4f8ff'); R(13, 26, 12, 2, '#ff6a2a'); R(14, 28, 10, 5, '#dfe8ff88'); R(3, 40, 32, 9, '#0e1748'); g.drawImage(balls[0], 6, 38, 10, 10); g.drawImage(balls[2], 17, 39, 10, 10); R(6, 52, 26, 6, '#7a1f12'); R(8, 53, 5, 4, '#ffd23f');
      own.fliper = c;
    }
  }
  // ---- data URLs used by the interface ----
  const urls = {};
  function icon(k) { if (!urls[k]) { const [w, h] = size(k), c = cv(w, h); spr(c.getContext('2d'), k, w / 2, h); urls[k] = c.toDataURL(); } return urls[k]; }
  function face(id, view = 'f') { const k = view + ':' + id; if (!urls[k]) { const V = Rig.headPic(id, view), h = V ? { u: V[2] } : SPR.heads[id], a = V ? [0, 0, ...V[1].slice(2)] : h[view], n = Math.round(56 * h.u), c = cv(n, n); c.getContext('2d').drawImage(V ? V[0] : heads, a[0], a[1], a[2], a[3], Math.round(n / 2 - a[4]), Math.round(n - a[5] - 1), a[2], a[3]); urls[k] = c.toDataURL(); } return urls[k]; }
  return { skin, ballOf, load, spr, size, ball, shadow, icon, face, own, cv, text, get atlas() { return atlas; } };
})();
