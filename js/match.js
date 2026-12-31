// The basketball engine: rules, ball physics, actions and AI. It draws nothing (see court.js), so it also runs in Node for tests.
// Court axes, in metres: x along the court (hoops at both ends), y towards the camera, z up. dir[team] = side attacked (+1 right).
const Match = (() => {
  const H = 1 / 240; // step of the ball: the prediction in aim() and the real flight must use the same one
  const C = { HL: 11, HW: 5.6, HX: 9.5, RZ: 3, RR: .31, BR: .155, BX: 9.98, G: 9.8, PG: 12.5, U: .019 * 1.08, UF: .019, R3: 5.9, C3: 4.9 };
  const DRIB = { // seconds, stamina, speed forward / to the side of the new hand, does the ball change hands
    cruza: { T: .34, st: 9, f: 1.2, s: 3.9, sw: 1 }, pernas: { T: .38, st: 8, f: -1.7, s: 1.2, sw: 1 }, costas: { T: .4, st: 11, f: 4.6, s: 2.5, sw: 1 },
    giro: { T: .5, st: 14, f: 4.3, s: 2.9, sw: 0 }, recuo: { T: .38, st: 12, f: -5.6, s: 0, sw: 0 }, hesita: { T: .34, st: 7, f: .5, s: 0, sw: 0 },
    deslize: { T: .44, st: 16, f: .9, s: 6.4, sw: 1 }, fadeaway3: { T: .3, st: 15, f: -5.8, s: 0, sw: 0 }
  };
  const SHOT = { ideal: .30, max: .5, vz: 3.75 };       // the best moment of a jump shot, counted from take-off
  const STILL = new Set(['muque', 'dorme', 'danca', 'frio', 'cruzados', 'bracos', 'soco', 'mortal', 'gelado']), DOWN = new Set(['stumble', 'fall', 'poster']);
  const gauss = () => { let s = 0; for (let i = 0; i < 6; i++) s += Math.random(); return (s - 3) / .707; };
  const angd = (a, b) => { let d = (b - a) % TAU; if (d > Math.PI) d -= TAU; if (d < -Math.PI) d += TAU; return d; };
  const dist = (a, b) => hyp(a.x - b.x, a.y - b.y);

  function create(cfg) {
    const m = {
      cfg, mode: cfg.mode || 'match', t: 0, clock: cfg.time ?? 120, to: cfg.to || 0, score: [0, 0], sync: [cfg.sync || 0, 0], fire: [0, 0], fireT: [0, 0], dir: [1, -1], poss: cfg.first ?? 0, hunter: [null, null], cutter: [null, null], shotClock: 14, phase: 'live', pt: 0,
      players: [], ball: { x: 0, y: 0, z: 1, vx: 0, vy: 0, vz: 0, st: 'loose', own: null, last: null, a: 0, spin: 0, shot: null, pass: null, age: 0 }, user: null, target: null, gold: false, slow: 1, slowT: 0, stop: 0, shake: 0, safe: 0, over: false, winner: -1, net: [0, 0], netAt: [-9, -9], hist: [], assist: null, buzzer: false, inp: {}, prev: {}, log: [], locked: false, streak: [0, 0], touched: 0
    };
    const ct = m.court = { grip: 1, rest: .74, drain: 1, speed: 1, grav: 1, reach: 0, pads: null, ...(cfg.court || {}) }, ev = (k, d = {}) => { cfg.ev && cfg.ev(k, d, m); };
    const learned = cfg.learned || {};

    cfg.teams.forEach((T, team) => T.players.forEach((q, k) => {
      const p = {
        i: m.players.length, k, team, id: q.id, name: q.name, look: q.look, st: q.st, perk: q.perk || '', bond: q.bond || 0, num: q.num, user: false, moves: q.moves || null,
        x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0, th: 0, hand: 1, stam: 100, tired: 0, act: 'move', t: 0, T: 0, ph: k * .3, sp: 0, mf: 1, ms: 0, lx: 0, ly: 0, bp: 0, hold: 0, anim: null, at: 0, wx: 0, wy: 0, turbo: false, stance: false, hands: 0, cd: 0, dcd: 0, boost: 0, fadeT: 0, got: -9,
        ai: { next: rnd(.3), plan: null, spot: k, spotT: 0, react: 0, bite: 0, jit: rnd(TAU) }, man: null, s: { pts: 0, ast: 0, reb: 0, stl: 0, blk: 0, m: 0, a: 0, m3: 0, dnk: 0, ank: 0 }
      };
      p.run = (4.25 + .165 * p.st.spd) * ct.speed; p.handle = p.st.spd * .6 + p.st.sht * .4; m.players.push(p);
    }));
    const B = m.ball, P = m.players, mates = p => P.filter(q => q.team === p.team && q !== p), foes = p => P.filter(q => q.team !== p.team), hoopX = team => m.dir[team] * C.HX;
    const lift = cfg.auto ? 0 : 1, skillOf = team => { const k = cfg.teams[team].skill ?? .5; return team === (cfg.userTeam ?? 0) ? clamp(k, 0, 1) : clamp(k + lift * .1 * Math.min(1, k * 1.6) + clamp((m.score[1 - team] - m.score[team]) * .012, -.1, .08), 0, 1.25); }; // rivals of a person play a bit above their number: people read the court better than the computer
    const easy = cfg.easy ?? 1;                                                        // size of the green window for the person playing

    // ---------- helpers ----------
    const dHoop = (p, team = p.team) => hyp(hoopX(team) - p.x, p.y), is3 = (x, y, team) => hyp(hoopX(team) - x, y) > C.R3 || Math.abs(y) > C.C3;
    function set(p, act, T = 0) { p.clutch = 0; p.cq = false; p.lag = 0; p.cl = false; p.act = act; p.t = 0; p.T = T; p.anim = null; p.rel = false; p.rt = 0; p.hit = false; }
    function cele(p, name, T = 1.3) { if (p.act === 'move' && p.z <= 0) { p.anim = name; p.at = 0; p.aT = T; } }
    function contest(p, x = p.x, y = p.y) { // 0 open .. 1 smothered
      let c = 0; const hx = hoopX(p.team), dh = hyp(hx - x, y) || 1;
      for (const q of foes(p)) { if (DOWN.has(q.act)) continue; const d = hyp(q.x - x, q.y - y); if (d > 1.9) continue; const front = ((hx - x) * (q.x - x) + (0 - y) * (q.y - y)) / (dh * (d || 1)); let f = clamp((1.8 - d) / 1.15, 0, 1) * (front > -.2 ? 1 : .45); f *= q.z > .15 || q.hands > 0 ? 1 : .5; f *= .72 + .035 * q.st.def; c = Math.max(c, f); }
      if (p.perk.includes('frio')) c *= .45; if (p.moves && p.moves.frio) c *= .75; if (p.fadeT > 0) c *= .55; if (m.t - (p.posted ?? -9) < .5) c *= .72; if (p.act === 'float') c *= .5; if (p.clutch && p.act === 'lay') c *= .5; return clamp(c, 0, 1);
    }
    const falloff = d => d < 3 ? 1 : d < 6 ? lerp(1, .9, (d - 3) / 3) : d < 7.6 ? lerp(.9, .72, (d - 6) / 1.6) : d < 11 ? lerp(.72, .3, (d - 7.6) / 3.4) : clamp(.3 - (d - 11) * .04, .06, .3);
    function green(p, d, c) { // half width of the perfect window, in seconds
      let g = .026 + .0042 * p.st.sht; g *= falloff(d) * (1 - .5 * c) * easy; if (m.fire[p.team] > 0) g *= 1.75; if (m.t - p.got < .9) g *= 1.15; if (p.perk.includes('tres') && d > 5.6) g *= 1.3; if (p.perk.includes('decisivo') && m.clock < 30) g *= 1.3; if (m.t < (p.f3 || 0)) g *= m.shotClock < 5 || (cfg.time && m.clock < 8) ? 1.4 : 1.05; return g;
    }
    function odds(p, d, c, team = p.team) { // chance of a shot by the computer
      const base = d < 1.6 ? .82 : d < 3 ? lerp(.82, .66, (d - 1.6) / 1.4) : d < 6.2 ? lerp(.66, .53, (d - 3) / 3.2) : d < 7.6 ? lerp(.53, .4, (d - 6.2) / 1.4) : clamp(.4 - (d - 7.6) * .11, .03, .4);
      return clamp(base * (1 - .62 * c) * (.74 + .042 * p.st.sht) * lerp(.84, 1.14, skillOf(team)) + (m.fire[team] > 0 ? .16 : 0) + (p.perk.includes('tres') && d > 5.6 ? .07 : 0) + (m.t < (p.f3 || 0) ? m.shotClock < 5 || m.clock < 8 ? .09 : .02 : 0) + (p.perk.includes('decisivo') && m.clock < 30 ? .08 : 0), .02, .97);
    }
    const sync = (team, v, p) => { if (m.fire[team] > 0 || m.mode !== 'match') return; if (p && p.perk.includes('maestro')) v *= 1.3; const was = m.sync[team]; m.sync[team] = clamp(was + v * (cfg.teams[team].sync ?? 1), 0, 100); if (was < 100 && m.sync[team] >= 100) ev('syncFull', { team }); };
    function hype(team) { if (m.sync[team] < 100 || m.fire[team] > 0 || m.phase === 'over') return false; m.sync[team] = 0; m.fireT[team] = m.fire[team] = 12 + (P.some(q => q.team === team && q.perk.includes('cha')) ? 3 : 0); m.stop = .45; ev('fire', { team }); return true; }

    // ---------- where the ball is while somebody holds it ----------
    function poseOf(p) {
      const c0 = Math.cos(p.th), s0 = Math.sin(p.th), a = { ax: p.act === 'move' && p.z <= 0 ? p.lx * c0 + p.ly * s0 : 0, ay: p.act === 'move' && p.z <= 0 ? p.ly * c0 - p.lx * s0 : 0, tm: m.t + p.i * 1.7, t: p.t, T: p.T, k: p.T ? clamp(p.t / p.T, 0, 1) : 0, sp: p.sp, ph: p.ph, mf: p.mf, ms: p.ms, h: p.hand, bp: p.bp }, has = B.own === p;
      switch (p.act) {
        case 'shot': a.g = clamp(p.t / p.tg, 0, 1); a.air = Math.max(0, p.t - p.tg); a.rel = p.rel; a.rt = p.rt; a.fade = p.fade; return ['arremesso', a];
        case 'fake': return ['finta', a];
        case 'lay': a.rel = p.rel; a.sd = p.sd; if (p.clutch) { a.c = (p.t - p.clutch) / .26; a.h = -p.hand; return ['suspenso', a]; } return [p.kind, a];
        case 'float': a.rel = p.rel; a.air = Math.max(0, p.t - .1); return ['flutua', a];
        case 'hook': a.rel = p.rel; a.air = Math.max(0, p.t - .14); return ['gancho', a];
        case 'dunk': a.rel = p.rel; a.has = has; return [p.kind, a];
        case 'hang': a.one = p.kind === 'crava1' || p.kind === 'moinho'; return ['pendura', a];
        case 'drib': a.h = p.h0; return [p.kind, a];
        case 'pass': a.rel = p.rel; return [p.kind, a];
        case 'steal': return ['roubo', a];
        case 'block': a.air = p.t; a.hit = p.hit; a.ht2 = p.rt; return ['toco', a];
        case 'reb': a.air = p.t; a.has = has; a.hk = p.rt / .25; return ['rebote', a];
        case 'stumble': return ['tropeca', a];
        case 'fall': return ['queda', a];
        case 'poster': return ['poster', a];
      }
      if (p.post > 0) { a.has = has; return ['corpo', a]; }
      if (has) return [p.hold > 0 ? 'segura' : 'drible', a];
      if (p.anim) return [p.anim, { ...a, t: p.at, k: clamp(p.at / (p.aT || 1), 0, 1) }];
      if (p.tired > 0) return ['cansado', a];
      if (p.hands > 0) return ['contesta', a];
      if (p.call > 0) return ['pede', a];
      if (p.stance) return ['defesa', a];
      return [m.phase === 'live' ? 'pronto' : 'livre', a];
    }
    function heldAt(p) { const [n, a] = poseOf(p), Q = Moves.make(n, a), b = Q.ball || [12, 0, 44], th = p.th + Q.yaw, c = Math.cos(th), s = Math.sin(th); return [p.x + (b[0] * c - b[1] * s) * C.UF, p.y + (b[0] * s + b[1] * c) * C.UF, p.z + Math.max(b[2] * C.U, C.BR)]; }
    function stick(p) { const v = heldAt(p); B.vx = (v[0] - B.x) * 30; B.vy = (v[1] - B.y) * 30; B.x = v[0]; B.y = v[1]; B.z = v[2]; }

    // ---------- free ball ----------
    function near(b, q) { // contact with the board (a rectangle facing the court) and the rim (a circle)
      const s = b.x > 0 ? 1 : -1, bx = s * C.BX, ny = clamp(b.y, -.92, .92), nz = clamp(b.z, C.RZ - .12, C.RZ + 1), dx = b.x - bx, dy = b.y - ny, dz = b.z - nz, d = Math.sqrt(dx * dx + dy * dy + dz * dz);
      if (d < C.BR && d > 1e-5) { const n = [dx / d, dy / d, dz / d], v = b.vx * n[0] + b.vy * n[1] + b.vz * n[2]; if (v < 0) { const e = 1.6; b.vx -= e * v * n[0]; b.vy -= e * v * n[1]; b.vz -= e * v * n[2]; q.board = true; q.hit = Math.max(q.hit || 0, -v); } b.x = bx + n[0] * C.BR; b.y = ny + n[1] * C.BR; b.z = nz + n[2] * C.BR; }
      const hx = s * C.HX, rx = b.x - hx, ry = b.y, r = hyp(rx, ry) || 1e-5, qx = hx + rx / r * C.RR, qy = ry / r * C.RR, ex = b.x - qx, ey = b.y - qy, ez = b.z - C.RZ, e = Math.sqrt(ex * ex + ey * ey + ez * ez), R = C.BR + .012;
      if (e < R && e > 1e-5) { const n = [ex / e, ey / e, ez / e], v = b.vx * n[0] + b.vy * n[1] + b.vz * n[2]; if (v < 0) { const k = 1.52; b.vx -= k * v * n[0]; b.vy -= k * v * n[1]; b.vz -= k * v * n[2]; q.rim = true; q.hit = Math.max(q.hit || 0, -v); } b.x = qx + n[0] * R; b.y = qy + n[1] * R; b.z = C.RZ + n[2] * R; }
    }
    function fly(b, dt, q) { // one small step. Returns the side of the hoop when the ball goes in
      b.vz -= C.G * dt; const z0 = b.z; b.x += b.vx * dt; b.y += b.vy * dt; b.z += b.vz * dt; if (b.z > C.RZ - .5 && Math.abs(b.x) > C.HX - 1) near(b, q);
      if (z0 >= C.RZ && b.z < C.RZ) { const s = b.x > 0 ? 1 : -1; if (hyp(b.x - s * C.HX, b.y) < C.RR - .02) return s; } return 0;
    }
    function launch(x, y, z, tx, ty, tz, T) { return { x, y, z, vx: (tx - x) / T, vy: (ty - y) / T, vz: (tz - z + .5 * C.G * T * T) / T }; }
    function aim(x, y, z, s, make, clean, hi = 1) { // tries offsets until the simulated ball does what was decided
      const hx = s * C.HX, d = hyp(hx - x, y), T = clamp((.6 + d * .105) * hi, .66, 1.95); let best = null;
      for (let i = 0; i < 26; i++) {
        let ox, oy; if (make && (clean || i > 16)) { ox = rnd(-.03, .03); oy = rnd(-.03, .03); } else { const a = rnd(TAU), r = make ? rnd(.08, .24) : rnd(.2, .5 + d * .012); ox = Math.cos(a) * r; oy = Math.sin(a) * r * .8; }
        const v = launch(x, y, z, hx + ox, oy, C.RZ, T), b = { ...v }, q = {}; let got = 0; for (let k = 0; k < 680 && !got && (b.z > 2.2 || b.vz > 0); k++) got = fly(b, H, q); /* until it scores or drops */
        if (!!got === !!make && (make ? clean ? !q.rim : true : q.rim || q.board)) return { ...v, rim: !!q.rim }; if (!!got === !!make) best = { ...v, rim: !!q.rim };
      }
      return best || launch(x, y, z, hx + (make ? 0 : .55 * -s), make ? 0 : .3, C.RZ, T);
    }
    function landing() { const b = { x: B.x, y: B.y, z: B.z, vx: B.vx, vy: B.vy, vz: B.vz }, q = {}; let t = 0; while (t < 2.4 && (b.z > 1.7 || b.vz > 0)) { fly(b, 1 / 60, q); if (Math.abs(b.y) > C.HW + .4) b.vy *= -.5; t += 1 / 60; } return { x: clamp(b.x, -C.HL, C.HL), y: clamp(b.y, -C.HW, C.HW), t }; }

    // ---------- possession ----------
    function own(p, how = '') {
      const before = B.own, from = B.last; B.own = p; B.st = 'held'; B.pass = null; B.age = 0; const shot = B.shot; B.shot = null; p.hold = how === 'pick' ? 0 : .13; p.got = how === 'pass' ? m.t : -9; p.hands = 0; p.call = 0; p.bp = 0; B.last = p; m.touched = m.t;
      if (how !== 'pass') m.assist = null;
      if (m.poss !== p.team || how === 'start') { m.poss = p.team; m.shotClock = 14; m.pland = null; match(); for (const q of P) { q.ai.plan = null; q.ai.next = m.t + rnd(.05, .3); q.anim = null; } if (how !== 'start') ev('turn', { p }); }
      else if (how === 'reb') m.shotClock = Math.max(m.shotClock, 9);
      if (how === 'reb' && shot !== undefined) { p.s.reb++; ev('reb', { p }); } if (how === 'pick' || how === 'pass') ev('catch', { p });
      pickUser(); if (how === 'pass' && p.team !== uT && !cfg.auto && !cfg.solo && m.user && m.t - (m.swT || 0) > .6) { const u = m.user, c = mates(p)[0] && P.filter(q => q.team === uT && !DOWN.has(q.act)).sort((a, b) => dist(a, p) - dist(b, p))[0]; if (c && c !== u && u.act === 'move' && dist(u, p) > 3.4 && dist(c, p) < dist(u, p) - 1.6) { u.user = false; m.user = c; c.user = true; m.swT = m.t; } } // the pass went away: the one marking the receiver
      return before || from;
    }
    function loose(vx, vy, vz) { B.own = null; B.st = 'loose'; B.pass = null; B.shot = null; B.vx = vx; B.vy = vy; B.vz = vz; B.age = 0; m.pland = null; }
    function match() { // who marks whom: the pairing with the smallest total distance
      const D = P.filter(q => q.team !== m.poss), O = P.filter(q => q.team === m.poss); if (D.length !== O.length) { D.forEach(q => { q.man = O[0]; }); return; } let best = 1e9, ans = null;
      const go = (i, used, c, arr) => { if (c >= best) return; if (i === D.length) { best = c; ans = arr.slice(); return; } O.forEach((o, j) => { if (!(used >> j & 1)) { arr[i] = o; go(i + 1, used | 1 << j, c + dist(D[i], o) ** 1.3, arr); } }); }; go(0, 0, 0, []); D.forEach((q, i) => { q.man = ans[i]; });
    }
    const uT = cfg.userTeam ?? 0;
    function pickUser(force) {
      if (cfg.auto) return; const mine = P.filter(q => q.team === uT); let u = m.user && mine.includes(m.user) ? m.user : mine[0];
      if (cfg.solo) u = mine[0]; else if (m.gg && m.gg.a.team === uT && B.own === m.gg.b) u = m.gg.a; else if (B.own && B.own.team === uT) u = B.own; else if (force || (B.own && B.own.team !== uT && m.lastPoss !== m.poss)) { const f = B.own || B; u = mine.slice().sort((a, b) => (dist(a, f) + (DOWN.has(a.act) ? 9 : 0)) - (dist(b, f) + (DOWN.has(b.act) ? 9 : 0)))[0]; }
      m.lastPoss = m.poss; if (m.user !== u) { if (m.user) m.user.user = false; m.user = u; m.swT = m.t; } u.user = true;
    }

    // ---------- actions ----------
    const face = (p, x, y, now) => { const a = Math.atan2(y - p.y, x - p.x); if (now) p.th = a; else p.fx = a; }, canAct = p => p.act === 'move' && p.tired <= 0;
    function shoot(p) {
      if (!canAct(p) || B.own !== p) return; const hx = hoopX(p.team), s = m.dir[p.team], d = dHoop(p), vh = (p.vx * (hx - p.x) + p.vy * -p.y) / (d || 1), fire = m.fire[p.team] > 0, L = p.moves || learned;
      const turbo = p.turbo && (p.stam > 8 || fire), reach = 2.05 + .19 * p.st.dnk + (fire ? 1 : 0) + clamp(vh - 4, 0, 2) * .22 + (p.moves && p.moves.voo ? .3 : 0) + ct.reach + (m.t - (p.pad ?? -9) < .55 ? 1.5 : 0);
      const w = hyp(p.wx, p.wy) || 1, dirx = (hx - p.x) / (d || 1), diry = -p.y / (d || 1), into = (p.wx * dirx + p.wy * diry) / w, side = (p.wx * -diry + p.wy * dirx) / w, wall = foes(p).some(q => !DOWN.has(q.act) && dist(p, q) < 2.3 && ((q.x - p.x) * dirx + (q.y - p.y) * diry) > .2), post = m.t - (p.posted ?? -9) < .35;
      if (L.fadeaway3 && into < -.5 && hyp(p.wx, p.wy) > .4 && d > 4.7 && d < 8.6 && p.stam > 12 && p.dcd <= 0 && s * p.x > -1 && drib(p, 'fadeaway3')) { p.hop = true; p.vz = 1.7 * ct.grav; return; }
      if (L.eurostep && wall && d > 2.1 && d < 4.6 && vh > 1.6 && into > .15 && Math.abs(side) > .42 && p.stam > 10) return euro(p, d, side);
      if (d < reach && d > .5 && p.st.dnk >= 3 && turbo && vh > 1.2 && s * p.x < C.HX + .1) return dunk(p, d);
      if (L.flutua && wall && d > 2 && d < 4.5 && vh > 1.2 && contest(p) > .12) return floater(p);
      if (post && d < 2.7) return L.gancho && d < 2.2 ? hook(p) : layup(p, d);
      if (d < 1.35 && vh < 1.6 && L.gancho && contest(p) > .25) return hook(p);
      const wants = p.user && hyp(p.wx, p.wy) > .4 && (p.wx * (hx - p.x) - p.wy * p.y) / (d || 1) > .5; if (p.user && p.st.dnk >= 7 && d < reach * .7 && d > .5 && vh > 3.2 && s * p.x < C.HX + .1 && contest(p) < .3) return dunk(p, d); // nobody in the way: slams without asking for the sprint
      if (d < 1.5 || (d < 3.1 && vh > 1.7) || (d < 2.4 && wants)) return layup(p, d);
      set(p, 'shot'); p.tg = .13; p.fade = 0; face(p, hx, 0, true); const back = (p.wx * (p.x - hx) + p.wy * p.y) / (d || 1); if ((back > .5 && hyp(p.wx, p.wy) > .4) || p.fadeT > 0) p.fade = 1; p.pd = d; p.pc = 0; p.held = true; ev('gather', { p });
    }
    function release(p) { // the ball leaves the hand in a jump shot
      if (p.rel || B.own !== p) return; const d = dHoop(p), c = p.pc = contest(p), air = p.t - p.tg, err = air - SHOT.ideal, g = green(p, d, c), three = is3(p.x, p.y, p.team), s = m.dir[p.team]; let make, perf = '';
      if (p.user && !cfg.auto && !p.auto) { const e = Math.abs(err); if (e <= g) { make = true; perf = 'green'; } else { const k = clamp((e - g) / .12, 0, 1); make = Math.random() < lerp(.72, .05, k) * falloff(d) * (1 - .5 * c) * (.86 + .025 * p.st.sht); perf = k < .3 ? 'quase' : err < 0 ? 'cedo' : 'tarde'; } }
      else { make = Math.random() < odds(p, d, c); perf = make && Math.random() < .4 ? 'green' : ''; }
      if (cfg.rig) make = cfg.rig(p, make, perf); fire1(p, make, perf, three ? 3 : 2, { c, d }); p.rel = true; p.rt = 0;
    }
    function fire1(p, make, perf, pts, x) {
      const s = m.dir[p.team], v = aim(B.x, B.y, Math.max(B.z, 1.6), s, make, perf === 'green' || (make && Math.random() < .35), x.float ? 1.32 : 1); Object.assign(B, { x: v.x, y: v.y, z: v.z, vx: v.vx, vy: v.vy, vz: v.vz, own: null, st: 'shot', age: 0, last: p, acc: 0 }); B.shot = { p, team: p.team, pts, make, perf, t: m.t, hit: false, ...x }; p.s.a++; m.pland = null; ev('shot', { p, perf, c: x.c, d: x.d, pts });
    }
    function fake(p) { set(p, 'fake', .42); ev('fake', { p }); for (const q of foes(p)) if (!q.user && dist(p, q) < 2.1 && q.act === 'move' && Math.random() < lerp(.75, .22, skillOf(q.team))) { q.ai.jump = m.t + rnd(.1, .2); q.ai.fooled = true; } }
    function layup(p, d) {
      const hx = hoopX(p.team), s = m.dir[p.team], L = p.moves || learned, past = s * p.x > C.HX - .35; set(p, 'lay', .6); p.kind = (past || (L.reversa && Math.random() < .35 && Math.abs(p.y) > .8)) ? 'reversa' : 'bandeja'; p.hand = (p.y > 0 ? 1 : -1) * s; p.x0 = p.x; p.y0 = p.y;
      p.x1 = past ? hx + s * .15 : hx - s * clamp(d * .3, .42, .62); p.y1 = Math.abs(p.y) < .3 ? p.y : clamp(p.y * .3, -.55, .55); if (d < .9) { p.x1 = p.x; p.y1 = p.y; } p.up = .72 + .03 * p.st.dnk; face(p, hx, 0, true); ev('jump', { p });
    }
    function floater(p) { set(p, 'float', .64); p.air = false; face(p, hoopX(p.team), 0, true); p.stam = Math.max(0, p.stam - 6); ev('jump', { p }); }
    function euro(p, d, side) { // two wide steps, then the lay-up: the marker goes to the first one
      layup(p, d); const hx = hoopX(p.team), nx = p.y / (d || 1), ny = (hx - p.x) / (d || 1), sg = Math.sign(side) || 1; set(p, 'lay', .92); p.kind = 'eurostep'; p.sd = sg; p.x0 = p.x; p.y0 = p.y; p.ex = [nx * sg, ny * sg]; p.stam = Math.max(0, p.stam - 10); face(p, hx, 0, true); p.sd = Math.sign(-Math.sin(p.th) * p.ex[0] + Math.cos(p.th) * p.ex[1]) || 1;
      for (const q of foes(p)) if (!DOWN.has(q.act) && q.act === 'move' && dist(p, q) < 1.9 && Math.random() < clamp(.62 + .03 * (p.handle - q.st.def), .3, .85)) { q.slowed = .5; q.vx += p.ex[0] * 2.6; q.vy += p.ex[1] * 2.6; } }
    function hook(p) { set(p, 'hook', .66); face(p, hoopX(p.team), 0, true); p.hand = p.y > 0 ? -1 : 1; ev('jump', { p }); }
    function clutch(p) { // in the air, before the ball leaves: the other hand finishes
      if (p.act !== 'lay' || p.rel || p.clutch || B.own !== p || p.z < .12 || p.stam < 6) return; p.clutch = p.t; p.hand = -p.hand; p.stam = Math.max(0, p.stam - 10); ev('clutch', { p });
    }
    const DUNKS = ['crava1', 'crava2', 'moinho', 'giro360', 'voo'];
    function dunk(p, d, oop) {
      const s = m.dir[p.team], L = p.moves || learned, open = foes(p).every(q => dist(p, q) > 1.7); let K = ['crava1', 'crava2']; if (L.moinho && (d > 1.8 || open)) K.push('moinho', 'moinho'); if (L.giro360 && (open || m.fire[p.team] > 0)) K.push('giro360', 'giro360'); if (L.voo && d > 2.7) K = ['voo', 'voo', 'voo', 'moinho']; if (L.trovao && !oop && d < (p.user ? 2.7 : 3.2) && p.stam > 26 && !open && (p.user || Math.random() < .6)) K = ['trovao'];
      set(p, 'dunk', oop ? .62 : .62 + d * .055); p.ok = p.oopOk = false; p.kind = oop ? 'aereo' : pick(K); p.x0 = p.x; p.y0 = p.y; p.x1 = s * (C.HX - .5); p.y1 = clamp(p.y * .06, -.12, .12); p.up = 1.16; p.th = Math.atan2(p.y1 - p.y, p.x1 - p.x); p.hand = (p.y > 0 ? 1 : -1) * s; if (p.kind === 'trovao') { p.T += .1; p.stam = Math.max(0, p.stam - 12); } p.stam = Math.max(0, p.stam - 12); ev('dunkUp', { p, d });
    }
    // pass: picks who, how, and sends the ball
    const laneFree = (a, b) => { let w = 9; const dx = b.x - a.x, dy = b.y - a.y, l = dx * dx + dy * dy || 1; for (const q of foes(a)) { if (DOWN.has(q.act)) continue; const t = ((q.x - a.x) * dx + (q.y - a.y) * dy) / l; if (t < .06 || t > 1.02) continue; w = Math.min(w, hyp(q.x - a.x - dx * t, q.y - a.y - dy * t)); } return w; };
    function bestMate(p, x = 0, y = 0) { // by the direction of the stick, or the best placed one
      let best = null, bs = -1e9; const l = hyp(x, y); for (const q of mates(p)) { if (DOWN.has(q.act)) continue; const dx = q.x - p.x, dy = q.y - p.y, d = hyp(dx, dy) || 1; let v; if (l > .35) v = (dx * x + dy * y) / (d * l) * 3 - d * .03; else v = odds(q, dHoop(q), contest(q)) * (is3(q.x, q.y, q.team) ? 3 : 2) + Math.min(1.2, laneFree(p, q)) * .5 - (d > 11 ? .6 : 0); if (v > bs) { bs = v; best = q; } } return best;
    }
    const canOop = (p, q) => { const d = dHoop(q), s = m.dir[q.team]; return q.act === 'move' && q.st.dnk >= 4 && d < 4.3 && d > .7 && s * q.x < C.HX - .1 && dist(p, q) > 1.8 && foes(q).every(f => dist(f, q) > .75 || hyp(hoopX(q.team) - f.x, f.y) > d); };
    function pass(p, q, o = {}) {
      if (!canAct(p) || B.own !== p || !q) return false; const d = dist(p, q), w = laneFree(p, q), fire = m.fire[p.team] > 0; let k = 'passe'; p.gg = !!o.gg; if (o.oop) k = 'alto'; else if (o.gg) k = 'tabela'; else if (d > 8.5) k = 'alto'; else if (w < .8 && d < 6.5) k = 'picado'; else if ((fire || Math.random() < .2) && Math.abs(angd(p.th, Math.atan2(q.y - p.y, q.x - p.x))) > .5 && d < 6) k = 'semolhar';
      set(p, 'pass', .28); p.kind = k; p.to = q; p.oop = !!o.oop; if (k !== 'semolhar') face(p, q.x, q.y, true); else p.hand = angd(p.th, Math.atan2(q.y - p.y, q.x - p.x)) > 0 ? 1 : -1; if (!q.user) q.call = 0; return true;
    }
    function give(p) { // `tabela`: the one who can give the ball back at once
      const d = dHoop(p); if (!(p.moves || learned).tabela || d < 3 || d > 9.5 || p.stam < 14 || cfg.solo) return null; return mates(p).filter(q => !DOWN.has(q.act) && q.act === 'move' && dist(p, q) < 8 && dist(p, q) > 1.2 && laneFree(p, q) > .55).sort((a, b) => dHoop(a) + dist(a, p) * .3 - dHoop(b) - dist(b, p) * .3)[0] || null;
    }
    function throwIt(p) {
      const q = p.to; p.rel = true; B.own = null; B.st = 'pass'; B.age = 0; B.last = p; B.shot = null; const d = dist(p, q); let T = d / (p.kind === 'alto' ? 10 : p.kind === 'picado' ? 10.5 : 13) + .05;
      const ps = B.pass = { from: p, to: q, x0: B.x, y0: B.y, z0: B.z, t: 0, T, kind: p.kind, d, tried: new Set(), oop: false };
      if (p.oop && canOop(p, q)) { const s = m.dir[q.team], dq = dHoop(q); ps.oop = true; ps.T = Math.max(.42, T, dq / 6.2 * .55 + .2); const K = .4; ps.wait = Math.max(0, ps.T - (.62 + dq * .045) * K); ps.x1 = lerp(q.x, s * (C.HX - .5), .5); ps.y1 = q.y * .45; ps.z1 = 3.2; ps.dq = dq; }
      ev('pass', { p, q, oop: ps.oop, kind: p.kind }); if (p.gg) { p.gg = false; m.gg = { a: p, b: q, t: m.t }; p.boost = 1.2; for (const e of foes(p)) if (e.act === 'move' && dist(e, p) < 2.4 && Math.random() < .7) e.slowed = .55; /* the marker looks at the ball */ p.stam = Math.max(0, p.stam - 10); set(p, 'move'); return; } m.gg = null; if (p.team === uT && !cfg.solo && !cfg.auto) { m.user.user = false; m.user = q; q.user = true; m.swT = m.t; }
    }
    function drib(p, kind) {
      const D = DRIB[kind]; if (!D || !canAct(p) || B.own !== p || p.dcd > 0 || p.stam < D.st * .5) return false; const spam = m.t - (p.lastD ?? -9) < .9; p.lastD = m.t; set(p, 'drib', D.T); p.kind = kind; p.h0 = p.hand; if (D.sw) p.hand = -p.hand; p.stam = Math.max(0, p.stam - D.st * (m.fire[p.team] > 0 ? 0 : 1)); p.hold = 0; const hx = hoopX(p.team); p.dth = hyp(p.vx, p.vy) > 1 && kind !== 'recuo' && kind !== 'fadeaway3' ? Math.atan2(p.vy, p.vx) : Math.atan2(-p.y, hx - p.x); if (kind !== 'costas') p.th = p.dth; p.side = D.sw ? p.hand : -p.hand; ev('drib', { p, kind });
      for (const q of foes(p)) { // does the defender lose balance?
        const d = dist(p, q); if (d > 1.9 || DOWN.has(q.act) || q.z > .1) continue; const lunge = q.act === 'steal' && q.t < .3, rush = hyp(q.vx, q.vy) > q.run * 1.05; let c = .06 + .028 * (p.handle - q.st.def) + (lunge ? .55 : 0) + (rush ? .16 : 0) + (q.stam < 25 ? .1 : 0) + (m.fire[p.team] > 0 ? .2 : 0) - (spam ? .12 : 0) + (kind === 'recuo' && rush ? .1 : 0) + (kind === 'deslize' ? .09 : 0) - (kind === 'fadeaway3' ? .04 : 0); if (!p.user && !cfg.auto) c *= lerp(.4, .9, skillOf(p.team));
        if (Math.random() < c) { const big = Math.random() < (lunge ? .5 : .3); set(q, big ? 'fall' : 'stumble', big ? 1.35 : .72); q.th = Math.atan2(p.y - q.y, p.x - q.x); p.s.ank++; sync(p.team, big ? 14 : 7, p); if (big) { m.slowT = .5; m.slow = .4; } ev('ankle', { p, q, big }); }
      } return true;
    }
    function steal(p) { if (!canAct(p) || p.cd > 0) return; set(p, 'steal', .46); const h = B.own; if (h) { face(p, h.x, h.y, true); p.hand = angd(p.th, Math.atan2(B.y - p.y, B.x - p.x)) > 0 ? 1 : -1; } p.stam = Math.max(0, p.stam - 6); ev('reach', { p }); }
    function jump(p) { if (!canAct(p)) return; const air = B.st === 'loose' || (B.st === 'shot' && (B.vz < 0 || B.age > .45)); set(p, air ? 'reb' : 'block'); p.blk = false; p.vz = 3.55 + .1 * p.st.dnk + (air ? 0 : .02 * p.st.def); if (m.t - (p.pad ?? -9) < .3) p.vz *= 1.4; const f = B.own || B, d = hyp(f.x - p.x, f.y - p.y); if (d > .05) face(p, f.x, f.y, true); const l = clamp(d - .35, 0, 1.7) * (air ? 1.5 : 1.25); p.vx = p.vx * .4 + Math.cos(p.th) * l; p.vy = p.vy * .4 + Math.sin(p.th) * l; ev('jump', { p }); }

    // ---------- the person playing ----------
    function control(p, I, prev, dt) {
      let A = I.a && !prev.a, Bb = I.b && !prev.b, Cc = I.c && !prev.c; const l = hyp(I.x || 0, I.y || 0), up = !I.a && prev.a; p.turbo = !!I.t; p.stance = false; p.keep = !!I.a; if (A && p.act === 'lay' && (p.moves || learned).suspenso) { p.cq = true; A = false; } const off = m.poss === p.team, busy = !canAct(p) || (B.st === 'pass' && B.pass.to === p); if (busy) { if (A) p.buf = ['a', m.t]; if (Bb && (B.own === p || B.st === 'pass')) p.buf = ['b', m.t]; if (Cc && (B.own === p || B.st === 'pass')) p.buf = ['c', m.t]; }
      if (l > .18) { const k = clamp(l, .35, 1); p.wx = I.x / l * k; p.wy = I.y / l * k; p.idle = 0; } else { p.wx = p.wy = 0; p.idle = (p.idle || 0) + dt; }
      if (p.buf && !busy) { const [k, t] = p.buf; p.buf = null; if (m.t - t < (B.own === p && p.got > t ? .7 : .3)) { if (k === 'b') Bb = true; else if (k === 'c') Cc = true; else if (I.a || (B.own === p && dHoop(p) < 2.9)) A = true; } } // pressed a little early: happens as soon as it can
      if (I.f && !prev.f) hype(p.team);
      if (B.own === p) {
        m.target = bestMate(p, p.wx, p.wy);
        if (A) { p.wantA = 0; shoot(p); p.auto = !!cfg.tap; p.ai.err = gauss() * .03; } else if (I.a && p.act === 'drib' && p.kind === 'recuo' && p.t > p.T * .6) { p.wantA = 1; }
        if (p.act === 'move' && p.wantA && I.a) { p.wantA = 0; shoot(p); }
        if (p.act === 'shot' && p.auto && !p.rel) { if (p.t - p.tg >= SHOT.ideal + p.ai.err) release(p); } else if (p.act === 'shot' && !p.rel && !I.a) { if (p.t < p.tg) fake(p); else release(p); }
        if (Bb) { const q = m.target, d = dHoop(p), G = I.t && l > .4 && q && !canOop(p, q) && (p.wx * (hoopX(p.team) - p.x) - p.wy * p.y) / (l * d) > .5 ? give(p) : null; if (G) pass(p, G, { gg: true }); else if (q) pass(p, q, { oop: canOop(p, q) && (I.t || !is3(q.x, q.y, q.team)) }); else drib(p, 'hesita'); }
        if (Cc) drib(p, moveFor(p, p.wx, p.wy));
      } else {
        m.target = null;
        if (off && B.own) { if (Bb) { p.call = .8; const h = B.own; if (!h.user && h.act === 'move') { h.ai.plan = null; h.ai.askT = m.t + .15; h.ai.ask = p; } ev('call', { p }); } if (A && B.st === 'pass') p.quick = true; }
        else { if (A) jump(p); if (Bb) { if (B.st === 'loose' && B.z < 1.6) p.dive = .4; steal(p); } if (Cc && !cfg.solo) { const mine = mates(p).filter(q => !DOWN.has(q.act)).sort((a, b) => dist(a, B) - dist(b, B)); if (mine[0]) { p.user = false; m.user = mine[0]; mine[0].user = true; m.swT = m.t; ev('switch', { p: mine[0] }); } } }
        if (!off && p.idle > .12 && p.act === 'move') assist(p, dt); else if (!off && B.own && !p.turbo && p.act === 'move' && dist(p, B.own) < 3.2) { p.stance = true; face(p, B.own.x, B.own.y); } if (off && m.gg && m.gg.a === p && p.idle > .05 && p.act === 'move') go(p, hoopX(p.team) - m.dir[p.team] * .8, Math.sign(p.y || 1) * .5, 1, true, .4); else if (p.idle > .05 && B.st === 'pass' && B.pass.to === p && !B.pass.oop) meet(p);
      }
      if (up) p.held = false;
    }
    function moveFor(p, x, y) { // which dribble a direction asks for
      const L = p.moves || learned, l = hyp(x, y), run = p.tb || p.sp > 1.05; if (l < .3) return L.pernas ? 'pernas' : 'cruza'; const d = dHoop(p) || 1, f = (x * (hoopX(p.team) - p.x) - y * p.y) / (l * d); if (f < -.45) return L.recuo ? 'recuo' : L.pernas ? 'pernas' : 'cruza';
      if (f > .6) { const k = run ? [L.giro && 'giro', L.hesita && 'hesita'] : [L.hesita && 'hesita', L.giro && 'giro']; return k.find(Boolean) || 'cruza'; } p.hand = (hoopX(p.team) - p.x) * y + p.y * x > 0 ? -1 : 1; return run && L.costas ? 'costas' : L.deslize && p.stam > 24 && foes(p).some(q => !DOWN.has(q.act) && dist(p, q) < 2.3) ? 'deslize' : 'cruza';
    }
    function assist(p) { defend(p, true); }

    // ---------- the computer ----------
    const SPOTS = { topo: [6.9, 0], alaE: [5.7, -4.3], alaD: [5.7, 4.3], cantoE: [1.1, -5.15], cantoD: [1.1, 5.15], poteE: [.75, -2.1], poteD: [.75, 2.1], cotE: [4, -2.1], cotD: [4, 2.1] };
    const spotAt = (k, team) => { const s = m.dir[team]; return [s * (C.HX - SPOTS[k][0]), SPOTS[k][1]]; };
    function go(p, x, y, k = 1, turbo = false, stop = .15) { const dx = x - p.x, dy = y - p.y, d = hyp(dx, dy); if (d < stop) { p.wx = p.wy = 0; p.turbo = false; if (stop < .5) apart(p); if (hyp(p.wx, p.wy) < .22) p.wx = p.wy = 0; return d; } const q = k * clamp(d / .7, .25, 1); p.wx = dx / d * q; p.wy = dy / d * q; p.turbo = turbo && p.stam > 12; apart(p); return d; }
    function apart(p) { // team mates open space for each other, going around instead of bumping
      if (B.own === p || p.solo) return; let x = p.wx, y = p.wy; for (const q of P) { if (q === p || q.team !== p.team || DOWN.has(q.act)) continue; const dx = p.x - q.x, dy = p.y - q.y, d = hyp(dx, dy) || .01, R = 2.3; if (d > R) continue; const f = (R - d) / R * .9, side = Math.sign(dx * p.wy - dy * p.wx) || (p.k > q.k ? 1 : -1); x += dx / d * f + dy / d * -side * f * .5; y += dy / d * f + dx / d * side * f * .5; } const l = hyp(x, y); if (l > 1) { x /= l; y /= l; } p.wx = x; p.wy = y;
    }
    function think(p, dt) {
      const ai = p.ai, off = m.poss === p.team; if (p.act !== 'move') { if (p.act === 'shot' && !p.rel && p.t - p.tg >= SHOT.ideal + ai.err) release(p); return; }
      if (ai.jump && m.t > ai.jump) { ai.jump = 0; const h = B.own; if (m.poss !== p.team && ((h && dist(p, h) < 2.3) || (B.st === 'shot' && B.vz > 0) || ai.fooled)) { ai.fooled = false; jump(p); return; } ai.fooled = false; }
      if (m.phase !== 'live') { idle(p); return; }
      if (!B.own && B.st !== 'pass') { hunt(p); return; }
      if (B.st === 'pass' && B.pass.to === p) { if (!B.pass.oop) meet(p); return; }
      p.solo = false; if (off && m.gg) { const G = m.gg, a = G.a; if (p === a) { go(p, hoopX(p.team) - m.dir[p.team] * .8, Math.sign(p.y || 1) * .5, 1, true, .4); return; } if (p === G.b && B.own === p) { p.wx = p.wy = 0; face(p, a.x, a.y); if (canOop(p, a) || laneFree(p, a) > (m.t - G.t > .85 ? .18 : .42) && (dHoop(a) < 5.6 || m.t - G.t > .6)) pass(p, a, { oop: canOop(p, a) }); return; } } if (off) { if (B.own === p) handler(p, dt); else offBall(p); } else defend(p);
    }
    function meet(p) { // goes to the ball instead of waiting for it, unless already running to the rim
      const hx = hoopX(p.team), dh = dHoop(p) || 1, in_ = (p.vx * (hx - p.x) - p.vy * p.y) / dh; if (in_ > 2.2) { p.wx = p.vx / p.run; p.wy = p.vy / p.run; const l = hyp(p.wx, p.wy); if (l > 1) { p.wx /= l; p.wy /= l; } return; } const dx = B.x - p.x, dy = B.y - p.y, d = hyp(dx, dy) || 1, th3 = is3(p.x, p.y, p.team) && !is3(p.x + dx / d * .7, p.y + dy / d * .7, p.team), k = th3 || dh < 2.5 ? 0 : d > 1.6 ? laneFree(B.pass.from, p) < 1.2 ? .6 : .25 : .1; /* a shooter keeps the feet behind the line */ p.wx = dx / d * k; p.wy = dy / d * k; p.turbo = false; p.back = true; face(p, B.x, B.y);
    }
    function idle(p) { const s = m.dir[p.team], back = m.next === p.team ? .2 : -.35; go(p, s * back * C.HL + (p.k - 1) * 1.2, (p.k - (P.length / 2 - 1) / 2) * 2.6, .55); p.stance = false; }
    function hunt(p) { // the ball is free: go for it, or get into position
      const L = m.pland && m.t - m.plt < .12 ? m.pland : (m.plt = m.t, m.pland = B.st === 'shot' || B.z > 1.8 ? landing() : { x: B.x + B.vx * .25, y: B.y + B.vy * .25, t: 0 }), d = hyp(L.x - p.x, L.y - p.y), rank = P.filter(q => q !== p && q.team === p.team && !DOWN.has(q.act) && hyp(L.x - q.x, L.y - q.y) < d + (m.hunter[p.team] === q ? .7 : m.hunter[p.team] === p ? -.7 : -.01) && (!q.user || cfg.auto || hyp(L.x - q.x, L.y - q.y) < 1.1 || q.wx * (L.x - q.x) + q.wy * (L.y - q.y) > .2)).length; p.stance = false; p.hands = 0; p.solo = rank === 0; if (!rank) m.hunter[p.team] = p; /* one goes, the others take position */
      if (B.st === 'shot' && B.age < .3 && B.shot.team !== p.team) { p.wx *= .9; p.wy *= .9; return; }
      if (rank < 2 && (!rank || d < 5)) { if (!rank) go(p, L.x, L.y, 1, d > 1.6 || B.z < 1.6, .1); else { const s = Math.sign(L.x) || 1, y = Math.sign(p.y - L.y || 1), hot = B.z > 1.8 || B.st === 'shot'; go(p, hot ? clamp(L.x - s * .9, -C.HX, C.HX) : L.x - s * 1.7, L.y + y * (hot ? 1.5 : 1.3), .9, d > 3, .2); face(p, B.x, B.y); p.back = d < 3; } const hz = B.z - p.z; if (!p.user && p.z <= 0 && B.vz < 0 && hz > 2.3 && hz < 3.15 && hyp(B.x + B.vx * .2 - p.x, B.y + B.vy * .2 - p.y) < .95 && Math.random() < lerp(.05, .2, skillOf(p.team))) jump(p); }
      else { const s = m.dir[p.team], ours = m.poss === p.team; if (ours && s * L.x > 2) { const g = spotAt(p.y > 0 ? 'alaD' : 'alaE', p.team); go(p, g[0], g[1], .8, false, .3); } else go(p, -s * 3.5 + (p.k - 1) * 1.3, (p.k - 1) * 2.4, .9, s * p.x > 2, .3); face(p, B.x, B.y); p.back = Math.abs(p.x - B.x) < 8; }
    }
    function handler(p, dt) {
      const ai = p.ai, s = m.dir[p.team], sk = skillOf(p.team), hx = hoopX(p.team), d = dHoop(p), T = P.filter(q => q.team === p.team); p.stance = false; let nd = null, n1 = 9; for (const q of foes(p)) { const e = dist(p, q); if (e < n1 && !DOWN.has(q.act)) { n1 = e; nd = q; } }
      if (ai.ask && m.t > ai.askT) { const q = ai.ask; ai.ask = null; if (laneFree(p, q) > .5) { pass(p, q, { oop: canOop(p, q) }); return; } }
      if (s * p.x < 1.2) { // bring the ball up the court
        const ahead = foes(p).filter(q => s * (q.x - p.x) > -.4 && Math.abs(q.y - p.y) < 3.2).length; let ty = clamp(p.y * .8 + Math.sin(ai.jit) * 1.6, -3.6, 3.6); if (nd && n1 < 2 && s * (nd.x - p.x) > 0) { ty = p.y + (p.y > nd.y ? 1.5 : -1.5); if (n1 < 1.35 && Math.random() < dt * 1.6 * (.4 + sk)) drib(p, Math.random() < .5 ? 'cruza' : 'costas'); } go(p, p.x + s * 3, clamp(ty, -C.HW + .4, C.HW - .4), 1, !ahead || n1 < 1.5); for (const q of mates(p)) if (s * q.x > 2 && s * q.x > s * p.x + 4 && laneFree(p, q) > 1.6 && Math.random() < dt * 1.4 * sk) { pass(p, q, { oop: canOop(p, q) }); return; } return;
      }
      { const q = m.cutter[p.team]; if (q && q !== p && q.ai.cut > m.t && dHoop(q) < 4.2 && Math.random() < dt * 4 * sk && laneFree(p, q) > 1.15 && contest(q) < .25) { pass(p, q, { oop: canOop(p, q) && sk > .3 }); return; } } // sees who is cutting
      if (m.t < ai.next && ai.plan) return follow(p, ai.plan, nd, n1, dt); ai.next = m.t + rnd(lerp(.5, .26, sk), lerp(.8, .45, sk));
      const c = contest(p), three = is3(p.x, p.y, p.team), left = m.shotClock, last = m.clock < 4 && m.clock > 0, V = []; const q0 = odds(p, d, c) * (three ? 3 : 2) * (d > 8 ? .7 : 1), lane = laneFree(p, { x: hx, y: 0, team: p.team });
      const bar = lerp(.1, 1.02, clamp((left - 1) / 9, 0, 1)); V.push(['shoot', q0 - bar + (last ? 2 : 0) + (d < 2.4 && c < .5 ? .7 : 0)]);
      V.push(['drive', (lane > 1.15 ? .5 : lane > .7 ? .16 : -.08) + (p.st.spd + p.st.dnk - 10) * .025 + (p.stam > 40 ? .05 : -.25) - (d < 2 ? .4 : 0)]);
      for (const q of mates(p)) { if (DOWN.has(q.act)) continue; const w = laneFree(p, q), dq = dHoop(q), oop = canOop(p, q) && sk > .3, v = oop ? 1.75 : odds(q, dq, contest(q)) * (is3(q.x, q.y, q.team) ? 3 : 2); if (dist(p, q) > 12 || (q.ai.cut > m.t && w < 1)) continue; V.push([oop ? 'oop' : 'pass', (v - bar * .9) * .8 + (w > 1 ? .12 : w > .6 ? -.08 : -.6) + (c > .6 ? .2 : 0) - (m.t - (p.got || -9) < .5 ? .1 : 0), q]); }
      V.push(['hold', .06 + (left > 9 ? .2 : 0) + (c < .3 ? 0 : -.1)]); for (const v of V) v[1] += gauss() * lerp(.24, .09, sk); V.sort((a, b) => b[1] - a[1]); const [k, , q] = V[0];
      if ((left < 3.5 || last) && d > 4.7 && d < 8.4 && c > .2 && (p.moves || learned).fadeaway3 && p.stam > 15) { p.wx = -(hx - p.x) / d; p.wy = p.y / d; ai.err = gauss() * .03; shoot(p); return; }
      if (left < 1.4 || last && m.clock < 1.2) { ai.err = 0; p.turbo = d < 4; shoot(p); return; }
      if (k === 'shoot') { ai.err = gauss() * .03; if (n1 < 1.5 && c > .35 && d > 2.6 && Math.random() < .3 * sk) { fake(p); ai.next = m.t + .45; ai.plan = { k: 'drive', y: 0 }; } else shoot(p); }
      else if (k === 'pass') { const G = d < 8.5 && d > 3.5 && n1 < 2 && p.stam > 30 && Math.random() < .3 * sk ? give(p) : null; pass(p, G || q, { gg: !!G }); } else if (k === 'oop') pass(p, q, { oop: true });
      else if (k === 'drive') { ai.plan = { k: 'drive', post: (p.moves || learned).corpo && d < 7 && p.st.def + p.st.dnk > 12 && p.stam > 40 && Math.random() < .3, side: nd ? (p.y > nd.y ? 1 : -1) * (Math.random() < .25 ? -1 : 1) : 0 }; ai.next = m.t + rnd(.6, 1); if (n1 < 1.8 && Math.random() < .35 + .4 * sk) drib(p, pick(['cruza', (p.moves || learned).deslize ? 'deslize' : 'cruza', 'costas', 'giro', 'hesita'])); }
      else { const a = pick(['topo', 'alaE', 'alaD', 'cotE', 'cotD']), g = spotAt(a, p.team); ai.plan = { k: 'to', x: lerp(p.x, g[0], .5), y: lerp(p.y, g[1], .5) }; if (n1 < 1.4 && Math.random() < .3) drib(p, Math.random() < .35 && sk > .5 ? 'recuo' : 'pernas'); }
    }
    function follow(p, plan, nd, n1, dt) {
      const hx = hoopX(p.team), d = dHoop(p); if (plan.k === 'to') { go(p, plan.x, plan.y, .6); return; } if (plan.post && d < 5 && n1 < 1.4 && p.stam > 8) { go(p, hx, 0, .8); if (d < 2.1) shoot(p); return; } let tx = hx, ty = 0; if (nd && n1 < 1.9 && hyp(hx - nd.x, nd.y) < d) { tx = p.x + (hx - p.x) / d * 1.5; ty = clamp(p.y - p.y / d * 1.5 + (plan.side || 1) * 1.35, -C.HW + .5, C.HW - .5); }
      go(p, tx, ty, 1, true, .05); const ready = d < (p.st.dnk >= 5 ? 2.2 + .16 * p.st.dnk : 2.4); if (ready) { p.ai.err = 0; p.turbo = Math.random() < clamp((p.st.dnk - 3) * .085, 0, .7) + (m.fire[p.team] > 0 ? .3 : 0); if (!p.turbo && d > 2.7) return; shoot(p); } else if ((p.moves || learned).flutua && d < 4.3 && d > 2.1 && n1 < 1.7 && contest(p) > .15 && (p.vx * (hx - p.x) - p.vy * p.y) / d > 1.4 && Math.random() < dt * 3 * skillOf(p.team)) { p.turbo = false; p.ai.err = 0; shoot(p); } else if (n1 < 1.2 && Math.random() < dt * 1.3 * skillOf(p.team)) drib(p, pick(['costas', 'giro', 'cruza']));
    }
    function offBall(p) {
      const ai = p.ai, h = B.own || (B.pass && B.pass.to), s = m.dir[p.team]; p.stance = false; if (!h || h === p) return; if (m.t > ai.spotT) {
        const n = P.length / 2, open = Object.keys(SPOTS).filter(k => { const [x, y] = spotAt(k, p.team); return hyp(x - h.x, y - h.y) > 3 && mates(p).every(q => q === h || !q.ai.spot || hyp(spotAt(q.ai.spot in SPOTS ? q.ai.spot : 'topo', p.team)[0] - x, spotAt(q.ai.spot in SPOTS ? q.ai.spot : 'topo', p.team)[1] - y) > 2.6); });
        const W = k => { const [x, y] = spotAt(k, p.team); let v = rnd(1); v += Math.min(2, ...foes(p).map(q => hyp(q.x - x, q.y - y))) * .35; if (k.startsWith('ala') || k.startsWith('canto')) v += .5 + (p.st.sht - 5) * .06 + (k[0] === 'c' ? .2 : 0); if (k.startsWith('pote')) v += (p.st.dnk - 6) * .07 - (dHoop(h) < 5 ? .8 : 0); v -= hyp(p.x - x, p.y - y) * .04; if (y * h.y < 0) v += .25; return v; }; open.sort((a, b) => W(b) - W(a)); ai.spot = open[0] || 'topo'; ai.spotT = m.t + rnd(2, 4.2); ai.moved = m.t;
      }
      const hd = dHoop(h), near = Math.min(...foes(p).map(q => DOWN.has(q.act) ? 9 : dist(p, q))), front = s * h.x > -.5, mate = m.cutter[p.team], run_ = B.own === h && (h.vx * (hoopX(p.team) - h.x) - h.vy * h.y) / (hd || 1);
      ai.mk = near < 1.25 || laneFree(h, p) < .55 ? (ai.mk || 0) + 1 / 60 : 0; if (ai.mk > .9 && m.t - (ai.moved || 0) > 1.1) { ai.mk = 0; ai.spotT = 0; } // marked for too long: another place
      if (front && !(mate && mate !== p && mate.ai.cut > m.t) && m.t > (ai.cutW || 0) && ai.cut < m.t && dHoop(p) > 3 && hd > 2.6 && Math.random() < (laneFree(p, { x: hoopX(p.team), y: 0 }) > 1.15 ? .75 : .06) * (.5 + skillOf(p.team)) / 60) { ai.cut = m.t + 1.25; ai.cutW = m.t + 4; m.cutter[p.team] = p; } // the way to the rim is free
      if (run_ > 2 && hd < 5.5 && ai.cut < m.t && dHoop(p) < 4.6) { const g = spotAt((p.y || p.k - 1) > 0 ? 'cantoD' : 'cantoE', p.team); go(p, g[0], g[1], 1, true, .3); return; } // leaves the lane to who is driving
      let [x, y] = spotAt(ai.spot in SPOTS ? ai.spot : 'topo', p.team); if (ai.cut > m.t) { x = hoopX(p.team) - s * .9; y = Math.sign(p.y || 1) * .8; go(p, x, y, 1, true, .4); if (dHoop(p) < 3 && contest(p) < .3) p.call = Math.max(p.call || 0, .3); return; }
      const fast = s * p.x < 1; if (go(p, x, y, fast ? 1 : .8, fast || dist(p, { x, y }) > 5, .35) < .5) { face(p, h.x, h.y); if (contest(p) < .15 && dHoop(p) < 8) p.call = Math.max(p.call || 0, .25); }
    }
    function lagged(q, sec) { const H = m.hist, i = Math.max(0, H.length - 1 - Math.round(sec * 60)); return H[i] ? H[i][q.i] : q; }
    function defend(p, soft) {
      const sk = soft ? .5 : skillOf(p.team), ai = p.ai, h = B.own, gx = -m.dir[p.team] * C.HX; let man = p.man && p.man.team !== p.team ? p.man : foes(p)[0]; if (!man) return; p.hands = Math.max(0, p.hands);
      const ho = h || (B.pass && B.pass.to) || man, guard = q => foes(q).filter(f => !DOWN.has(f.act)).sort((a, b) => dist(a, q) - dist(b, q))[0]; const hd = hyp(gx - ho.x, ho.y); let help = false;
      if (ho !== man && hd < 5.6) { const g = P.find(q => q.team === p.team && q.man === ho); const beaten = !g || DOWN.has(g.act) || hyp(gx - g.x, g.y) > hd + .25 || dist(g, ho) > 2.4; if (beaten) { const near = P.filter(q => q.team === p.team && q !== g && !DOWN.has(q.act)).sort((a, b) => dist(a, ho) - dist(b, ho))[0]; help = near === p; } if (help) ai.hlp = m.t + .25; else if (m.t < (ai.hlp || 0)) help = true; }
      let fast_ = false; const t = help ? ho : man, L = lagged(t, lerp(.34, .13, sk)), d = hyp(gx - L.x, L.y) || 1; let x, y;
      if (t === ho) { const gap = help ? 1 : clamp(lerp(1.75, 1.2, sk) - (d < 3 ? .3 : 0) + (d > 7 ? (d - 7) * .4 : 0), .8, 2.8); x = L.x + (gx - L.x) / d * gap; y = L.y - L.y / d * gap; if (m.safe > 0 && -m.dir[p.team] * L.x < 0) { x = -m.dir[p.team] * 1.5; y = L.y * .5; } }
      else if (t.ai.cut > m.t && Math.random() < .5 + sk * .5) { const k = lerp(.5, .3, clamp(sk, 0, 1)); x = lerp(t.x, gx, k); y = lerp(t.y, 0, k); fast_ = true; } // goes along with who cuts, on the side of the rim
      else { const k = clamp(.22 + (hyp(L.x - ho.x, L.y - ho.y) - 3) * .03, .16, .42); x = lerp(L.x, gx, k); y = lerp(L.y, 0, k); x = lerp(x, ho.x, .12); y = lerp(y, ho.y, .12); if (-m.dir[p.team] * L.x < -1) x = -m.dir[p.team] * Math.max(2, 9 - 3 * p.k); }
      const e = hyp(x - p.x, y - p.y), dm = dist(p, t); go(p, x, y, 1, e > (soft ? 2.4 : fast_ ? .8 : 1.7), .12); p.stance = dm < 3 && t === ho; if (dm < 3.2) face(p, t.x, t.y); else if (!p.turbo && e < 3.5) { p.back = true; face(p, ho.x, ho.y); }
      if (soft) return;
      if (h && dist(p, h) < 2.2) { // reactions to a shot, steals
        const up = (h.act === 'shot' && !h.rel) || (h.act === 'lay' && h.t < .3) || (h.act === 'dunk' && h.t < h.T * .5) || h.act === 'hook' || h.act === 'float';
        if (up && h.shotId && ai.saw !== h.shotId) { ai.saw = h.shotId; if (Math.random() < lerp(.34, .82, sk) * (h.act === 'dunk' ? .7 : 1)) ai.jump = m.t + clamp(lerp(.27, .15, sk) + gauss() * .08, .05, .5) * (h.act === 'shot' ? 1 : .8); else p.hands = .5; }
        const ex = B.own && h.act === 'move' && dist(p, h) < 1.25 && m.safe <= 0 && p.cd <= 0 ? lerp(.12, .75, sk) * (p.perk.includes('ladrao') ? 1.4 : 1) * (.6 + .06 * p.st.def) : 0; if (ex && Math.random() < ex / 60) steal(p);
      }
    }

    // ---------- each step of an action ----------
    function act(p, dt) {
      p.t += dt; p.cd = Math.max(0, p.cd - dt); p.dcd = Math.max(0, p.dcd - dt); p.hold = Math.max(0, p.hold - dt); p.hands = Math.max(0, p.hands - dt); p.call = Math.max(0, (p.call || 0) - dt); p.boost = Math.max(0, p.boost - dt); p.fadeT = Math.max(0, p.fadeT - dt); p.dive = Math.max(0, (p.dive || 0) - dt); if (p.anim) { p.at += dt; if (p.at > p.aT) p.anim = null; } if (p.rel || p.hit) p.rt += dt;
      const has = B.own === p, end = () => set(p, 'move'), free = !['shot', 'lay', 'dunk', 'hang', 'hook', 'block', 'reb'].includes(p.act);
      switch (p.act) {
        case 'shot': if (p.t < p.tg) { p.vx *= 1 - 7 * dt; p.vy *= 1 - 7 * dt; } else { if (!p.air) { p.air = true; p.vz = SHOT.vz; const k = p.fade ? -1.5 : 0, hx = hoopX(p.team), d = p.pd || 1; p.vx = p.vx * .35 + (hx - p.x) / d * k; p.vy = p.vy * .35 - p.y / d * k; ev('jump', { p }); } p.pc = contest(p); if (!p.rel && has && p.t - p.tg > SHOT.max) release(p); if (p.z <= 0 && p.t - p.tg > .2) { p.air = false; if (has) release(p); p.t > p.tg + .66 && end(); } } break;
        case 'fake': p.vx *= 1 - 6 * dt; p.vy *= 1 - 6 * dt; if (p.t > p.T) end(); break;
        case 'float': { p.vx *= 1 - 2.2 * dt; p.vy *= 1 - 2.2 * dt; if (p.t > .1) { if (!p.air) { p.air = true; p.vz = 3.35; } if (!p.rel && has && p.t > .3) { const c = contest(p), d = dHoop(p), mk = Math.random() < clamp(lerp(.8, .6, clamp((d - 2) / 2.5, 0, 1)) * (1 - .34 * c) + (p.st.sht - 6) * .02 + (m.fire[p.team] > 0 ? .1 : 0), .12, .95) * (p.user || cfg.auto ? 1 : lerp(.86, 1, skillOf(p.team))); fire1(p, cfg.rig ? cfg.rig(p, mk, '') : mk, '', 2, { c, d, float: true }); p.rel = true; p.rt = 0; } if (p.z <= 0 && p.t > .34) { p.air = false; end(); } } break; }
        case 'lay': { if (p.cq && !p.clutch) clutch(p); if (p.clutch) { const q = p.t - p.clutch; if (q < .26) p.lag = q * .8; } const k = (p.t - (p.lag || 0)) / p.T, q = clamp(k, 0, 1); p.x = lerp(p.x0, p.x1, 1 - (1 - q) ** 1.5); p.y = lerp(p.y0, p.y1, 1 - (1 - q) ** 1.5); p.z = p.up * 4 * q * (1 - q); if (p.kind === 'eurostep') { const j = clamp((k - .5) / .5, 0, 1), e = clamp(k / .5, 0, 1), sw = (e < .5 ? Math.sin(e * Math.PI) : Math.sin(e * Math.PI) - (1 - Math.abs(e * 4 - 3)) * 1.45) * 1.05 * (1 - j); p.x = lerp(p.x0, p.x1, k < 1 ? .25 * e + .75 * smooth(clamp((k - .1) / .75, 0, 1)) : 1) + p.ex[0] * sw; p.y = lerp(p.y0, p.y1, k < 1 ? .25 * e + .75 * smooth(clamp((k - .1) / .75, 0, 1)) : 1) + p.ex[1] * sw; p.y = clamp(p.y, -C.HW, C.HW); p.z = p.up * 4 * j * (1 - j); } if (!p.rel && has && k > (p.kind === 'eurostep' ? .78 : .58)) { const c = contest(p), d = dHoop(p), o = clamp(.93 - .5 * c + (p.st.sht + p.st.dnk - 10) * .012 + (m.fire[p.team] > 0 ? .1 : 0) + (p.kind === 'reversa' ? .06 : 0) - (p.clutch ? .06 : 0), .15, .98) * (p.user || cfg.auto ? 1 : lerp(.86, 1, skillOf(p.team))); let mk = Math.random() < o; if (cfg.rig) mk = cfg.rig(p, mk, ''); fire1(p, mk, '', 2, { c, d, lay: true }); p.rel = true; p.rt = 0; } if (k >= 1) { p.z = 0; p.vx = p.vy = 0; if (B.own === p) p.hold = .1; end(); }
          else if (!p.user && has && !p.rel && !p.clutch && p.z > .25 && (p.moves || learned).suspenso && !p.cl && foes(p).some(q => q.act === 'block' && q.z > .1 && dist(p, q) < 1.6)) { p.cl = true; if (Math.random() < .25 + .5 * skillOf(p.team)) clutch(p); } break; }
        case 'hook': { const a = p.t - .14; if (a > 0) { if (!p.air) { p.air = true; p.vz = 3.3; } if (!p.rel && has && a > .26) { const c = contest(p) * .45, d = dHoop(p), mk = Math.random() < clamp(.84 - .4 * c + (p.st.sht - 5) * .015, .2, .96); fire1(p, mk, '', 2, { c, d, hook: true }); p.rel = true; p.rt = 0; } if (p.z <= 0 && a > .2) { p.air = false; end(); } } p.vx *= 1 - 6 * dt; p.vy *= 1 - 6 * dt; break; }
        case 'dunk': { const k = p.t / p.T, q = clamp(k / .7, 0, 1), e = smooth(q) * .35 + q * .65; p.x = lerp(p.x0, p.x1, e); p.y = lerp(p.y0, p.y1, e); p.z = p.up * Math.sin(clamp(k / .7, 0, 1) * Math.PI * .5) ** .8; p.th += angd(p.th, m.dir[p.team] > 0 ? 0 : Math.PI) * dt * 9;
          if (!p.rel && k >= .7) { if (has || p.oopOk) slam(p); else { p.rel = true; } } if (k > .7) { p.x = p.x1; p.y = p.y1; if (k > .92) { if (p.ok) { set(p, 'hang', .5); } else { p.vz = 0; set(p, 'move'); p.falling = true; } } } break; }
        case 'hang': p.z = Math.max(p.z - dt * .12, 0); if (p.t > p.T) { p.vz = -.5; set(p, 'move'); p.falling = true; } break;
        case 'pass': p.vx *= 1 - 4 * dt; p.vy *= 1 - 4 * dt; if (!p.rel && has && p.t > p.T * .36) { stick(p); throwIt(p); } if (p.t > p.T) end(); break;
        case 'drib': { const D = DRIB[p.kind], k = p.t / D.T, e = 1 - k * .45, c = Math.cos(p.dth), s = Math.sin(p.dth), sd = D.s * p.side * (p.kind === 'giro' ? Math.cos(k * 2.2) + .2 : 1), sp = (.86 + .02 * p.st.spd) * ct.speed, run = ['recuo', 'pernas', 'fadeaway3', 'deslize'].includes(p.kind) ? 1 : .55 + .45 * clamp(hyp(p.vx, p.vy) / 4, 0, 1); p.vx = (c * D.f * run - s * sd) * e * sp; p.vy = (s * D.f * run + c * sd) * e * sp; if (p.t > D.T) { p.bp = .05; p.dcd = .08; if (p.kind === 'deslize') p.dcd = .3; if (p.kind === 'recuo' || p.kind === 'fadeaway3') p.fadeT = .55; if (p.kind === 'fadeaway3') { p.f3 = m.t + .9; if (p.hop) { p.hop = false; if (!p.user || p.keep) { p.boost = 0; end(); p.wx = p.wy = 0; if (has) { shoot(p); p.auto = !!cfg.tap; } break; } } } p.boost = p.kind === 'hesita' ? .7 : .45; end(); } break; }
        case 'steal': { const go2 = p.t < .2 ? 3.2 : .4; p.vx = lerp(p.vx, Math.cos(p.th) * go2, dt * 12); p.vy = lerp(p.vy, Math.sin(p.th) * go2, dt * 12); if (!p.tried && p.t > .07 && p.t < .27) grab(p); if (p.t > p.T) { p.tried = false; end(); if (!p.won) { p.cd = p.user ? .28 : .7; p.slowed = .32; } p.won = false; } break; }
        case 'block': case 'reb': if (p.z <= 0 && p.t > .12) { p.vx *= .3; p.vy *= .3; p.slowed = .12; p.blk = false; end(); } break;
        case 'stumble': case 'fall': case 'poster': p.vx *= 1 - 5 * dt; p.vy *= 1 - 5 * dt; if (p.act === 'stumble') { p.vx += Math.cos(p.th + 2.6) * dt * 5; p.vy += Math.sin(p.th + 2.6) * dt * 5; } if (p.t > p.T) end(); break;
      }
      if (p.act === 'move') { p.tried = false; p.won = false; if (p.falling && p.z <= 0) { p.falling = false; ev('land', { p }); } }
    }
    function slam(p) {
      p.rel = true; p.rt = 0; const c = contest(p), blk = foes(p).filter(q => q.act === 'block' && q.z > .2 && dist(p, q) < 1.15).sort((a, b) => dist(a, p) - dist(b, p))[0]; let ok = true;
      if (blk && Math.random() < clamp(.3 + .055 * (blk.st.def - p.st.dnk) + (blk.perk.includes('muralha') ? .12 : 0) - (m.fire[p.team] > 0 ? .25 : 0) - (p.kind === 'trovao' ? .16 : 0), .05, .75)) { ok = false; blk.hit = true; blk.rt = 0; blk.s.blk++; sync(blk.team, 18, blk); m.stop = .1; m.shake = .5; B.x = p.x1; B.y = p.y1; B.z = 3.3; loose(-m.dir[p.team] * rnd(3, 5), rnd(-2.5, 2.5), rnd(1, 3)); B.last = blk; ev('block', { p: blk, q: p, dunk: true }); }
      else if (!blk && c > .75 && Math.random() < .12) { ok = false; B.x = p.x1; B.z = 3.3; B.y = 0; loose(-m.dir[p.team] * rnd(3, 5.5), rnd(-2, 2), rnd(3, 5)); ev('rimout', { p }); }
      p.ok = ok; p.oopOk = false; if (!ok) return; const s = m.dir[p.team], down = foes(p).filter(q => !DOWN.has(q.act) && dist(p, q) < 1.25 && q.z < 1); p.s.a++; B.own = null; B.shot = { p, team: p.team, pts: 2, make: true, perf: '', t: m.t, dunk: p.kind, c, oop: p.kind === 'aereo' }; B.st = 'shot'; B.x = s * C.HX; B.y = 0; B.z = C.RZ - .02; B.vx = 0; B.vy = 0; B.vz = -5.5; B.last = p; B.age = 0;
      if (down.length && (p.st.dnk >= 5 || m.fire[p.team] > 0)) { const q = down[0]; set(q, 'poster', 1.55); q.th = s > 0 ? Math.PI : 0; q.vx = -s * 2.4; q.vy = (q.y - p.y) * 1.5 || rnd(-1, 1); q.vz = 0; q.z = 0; m.poster = { p, q }; } m.stop = .07; m.shake = 1; if (p.kind === 'trovao') { m.shake = 1.7; m.stop = .11; for (const q of foes(p)) if (dist(p, q) < 3 && !DOWN.has(q.act)) q.dizzy = 1.3; } m.slowT = .42; m.slow = .35; ev('dunk', { p, kind: p.kind, poster: down[0], oop: p.kind === 'aereo' }); scored(s);
    }
    function grab(p) { // a hand reaches for the ball
      const h = B.own; if (B.st === 'loose' && B.z < 1.7 && dist(p, B) < 1) { p.tried = true; p.won = true; own(p, 'pick'); return; } if (!h || h.team === p.team || m.safe > 0) return; if (!['move', 'drib', 'fake'].includes(h.act) && !(h.kind === 'eurostep' && h.act === 'lay' && h.t < .42)) { if (h.act === 'shot' && h.t < h.tg && dist(p, h) < .9) { /* strips happen before the jump */ } else return; }
      const hx = p.x + Math.cos(p.th) * .5, hy = p.y + Math.sin(p.th) * .5, d = hyp(B.x - hx, B.y - hy); if (d > .62) return; p.tried = true; const b = Moves.bounce(h.bp), side = Math.sign(angd(h.th, Math.atan2(p.y - h.y, p.x - h.x))) === h.hand;
      let c = .2 + .034 * (p.st.def - h.handle) + .3 * b + (side ? .12 : -.06) + (p.perk.includes('ladrao') ? .12 : 0) + (p.user ? .05 : 0) - (h.act === 'drib' ? .3 : 0) - (m.fire[h.team] > 0 ? .2 : 0) + (h.hold > 0 ? -.1 : 0) - (h.post > 0 ? .2 : 0) + (h.act === 'lay' ? .06 : 0); if (p.user && easy > 1.1) c += .12;
      if (Math.random() < c) { p.won = true; p.s.stl++; sync(p.team, 14, p); ev('steal', { p, q: h }); h.slowed = .35; h.dcd = .3; if (Math.random() < .68) { own(p, 'steal'); p.act = 'move'; p.boost = .9; m.stop = .05; } else { const a = p.th + rnd(-.7, .7) + Math.PI * (Math.random() < .5 ? 1 : 0); loose(Math.cos(a) * 3.4, Math.sin(a) * 3.4, 2); B.last = p; } } else { p.slowed = .4; ev('miss', { p }); }
    }

    function post(p, dt) { // `corpo`: walks into the marker near the rim, or keeps the place while the ball is in the air
      p.post = Math.max(0, (p.post || 0) - dt); if (!(p.moves || learned).corpo || p.act !== 'move' || p.turbo || p.z > 0 || p.tired > 0 || p.stam < 5 || m.phase !== 'live') return; const l = hyp(p.wx, p.wy);
      if (B.own === p) { const d = dHoop(p), hx = hoopX(p.team), ux = (hx - p.x) / (d || 1), uy = -p.y / (d || 1); if (d > 5.2 || d < .9 || l < .35 || (p.wx * ux + p.wy * uy) / l < .4) return; if (!foes(p).some(q => !DOWN.has(q.act) && dist(p, q) < 1.15 && (q.x - p.x) * ux + (q.y - p.y) * uy > 0)) return; if (!(p.post > 0)) { if (hyp(p.vx, p.vy) > 3) return; p.pt = 0; } p.post = .2; p.pt += dt; if (p.pt > .3) p.posted = m.t; } // a quick bump on the way to the rim is not a post-up
      else if (!B.own && B.st !== 'pass' && (B.z > 1.9 || B.st === 'shot') && Math.abs(p.x) > C.HX - 3.6 && Math.abs(p.y) < 3.4 && p.x * B.x > 0 && l < .75 && foes(p).some(q => dist(p, q) < 1.3)) p.post = .2;
      if (p.post > 0) p.stam = Math.max(0, p.stam - 13 * dt);
    }
    // ---------- body: speed, facing, collisions ----------
    function body(p, dt) {
      const has = B.own === p, fire = m.fire[p.team] > 0; p.slowed = Math.max(0, (p.slowed || 0) - dt); p.tired = Math.max(0, p.tired - dt); p.dizzy = Math.max(0, (p.dizzy || 0) - dt); post(p, dt);
      if (p.act === 'move') {
        const l = hyp(p.wx, p.wy), turbo = p.turbo && l > .5 && (p.stam > 0 || fire) && p.tired <= 0; let v = p.run * (turbo ? 1.36 : 1) * (has ? .93 : 1) * (p.stance && !turbo ? p.user ? .95 : .86 : 1) * (p.boost > 0 ? 1.12 : 1) * (fire ? 1.06 : 1) * (p.slowed > 0 ? .4 : 1) * (p.tired > 0 ? .35 : 1) * (p.hold > 0 ? .55 : 1) * (p.dizzy > 0 ? .62 : 1) * (p.post > 0 ? .5 : 1); if ((m.locked && p.user) || (p.anim && STILL.has(p.anim))) v = 0;
        if (turbo && !fire) { p.stam -= (p.perk.includes('folego') ? 13 : 21) * dt * ct.drain * (p.team ? 1 : cfg.fit || 1) * (1.12 - .02 * p.st.spd); if (p.stam <= 0) { p.stam = 0; p.tired = p.user ? .55 : .3; } } else p.stam = Math.min(100, p.stam + (l < .2 ? 19 : 12) * dt); p.tb = turbo;
        const tx = p.wx * v, ty = p.wy * v, dx = tx - p.vx, dy = ty - p.vy, d = hyp(dx, dy), sp0 = hyp(p.vx, p.vy), to = (p.vx * p.wx + p.vy * p.wy) / (l || 1), a = (20 + 1.8 * p.st.spd) * (l < .1 ? 1.15 : to < 0 ? 1.5 : sp0 < p.run * .5 ? 1.35 : sp0 > p.run * .95 ? .62 : 1) * ct.grip * dt; /* quick first step, hard brake, and the sprint builds up */ if (d > 1e-4) { const k = Math.min(1, a / d); p.vx += dx * k; p.vy += dy * k; if (d > 6.5 && k < 1 && p.z <= 0 && m.t - (p.sq || -9) > .9) { p.sq = m.t; ev('squeak', { p }); } }
        const sp = hyp(p.vx, p.vy); let g = p.th; if (p.fx != null && (p.stance || p.back || sp < 1.2 || p.anim)) g = p.fx; else if (sp > .5) g = Math.atan2(p.vy, p.vx); else if (has) g = Math.atan2(-p.y, hoopX(p.team) - p.x); if (p.anim && (p.anim === 'tres' || STILL.has(p.anim))) g = Math.PI / 2; p.th += clamp(angd(p.th, g), -14 * dt, 14 * dt); p.fx = null;
      } else if (p.act !== 'drib') p.stam = Math.min(100, p.stam + 6 * dt);
      if (!['lay', 'dunk', 'hang'].includes(p.act)) { p.x += p.vx * dt; p.y += p.vy * dt; if (p.z > 0 || p.vz > 0) { p.vz -= C.PG * ct.grav * dt; p.z += p.vz * dt; if (p.z <= 0) { p.z = 0; p.vz = 0; } } }
      const lim = p.act === 'dunk' || p.act === 'hang' ? 99 : 0; if (!lim) { p.x = clamp(p.x, -C.HL - .2, C.HL + .2); p.y = clamp(p.y, -C.HW - .1, C.HW + .1); }
      if (dt > 0) { const k = 1 - Math.exp(-dt * 11), n = 1 / (dt * 34); p.lx += (clamp((p.vx - (p.ux || 0)) * n, -1.3, 1.3) - p.lx) * k; p.ly += (clamp((p.vy - (p.uy || 0)) * n, -1.3, 1.3) - p.ly) * k; p.ux = p.vx; p.uy = p.vy; }
      const sp = hyp(p.vx, p.vy); p.sp = clamp(sp / p.run, 0, 1.45); const ph0 = p.ph; if (p.act === 'move' || p.act === 'pass' || p.act === 'drib') { p.ph += sp * dt / Moves.stride(p.sp, p.ms); const c = Math.cos(p.th), s = Math.sin(p.th); if (sp > .3) { const k = 1 - Math.exp(-dt * 18); p.mf += (clamp((p.vx * c + p.vy * s) / sp, -1, 1) - p.mf) * k; p.ms += (clamp((-p.vx * s + p.vy * c) / sp, -1, 1) - p.ms) * k; } if (Math.floor(ph0 * 2) !== Math.floor(p.ph * 2) && sp > 2) ev('step', { p }); }
      if (has && p.act === 'move' && p.hold <= 0) { const b0 = p.bp; p.bp += dt * lerp(1.75, 2.7, clamp(p.sp / 1.36, 0, 1)); if (b0 % 1 < .5 && p.bp % 1 >= .5) ev('bounce', { p }); }
    }
    function collide() {
      for (let i = 0; i < P.length; i++) for (let j = i + 1; j < P.length; j++) { const a = P[i], b = P[j]; if (['lay', 'dunk', 'hang'].includes(a.act) || ['lay', 'dunk', 'hang'].includes(b.act) || Math.abs(a.z - b.z) > .9) continue; const dx = b.x - a.x, dy = b.y - a.y, d = hyp(dx, dy) || .01, R = DOWN.has(a.act) || DOWN.has(b.act) ? .45 : a.team === b.team ? .86 : .76; if (d < R) { const e = (R - d) / 2, nx = dx / d, ny = dy / d, wa = a.post > 0 ? .08 : a.stance ? .3 : 1, wb = b.post > 0 ? .08 : b.stance ? .3 : 1, s = wa + wb; a.x -= nx * e * 2 * wa / s; a.y -= ny * e * 2 * wa / s; b.x += nx * e * 2 * wb / s; b.y += ny * e * 2 * wb / s; if (a.team !== b.team) for (const [p, k] of [[a, 1], [b, -1]]) if (B.own === p && !(p.post > 0)) { const v = (p.vx * nx + p.vy * ny) * k; if (v > 0) { p.vx -= nx * v * k * .75; p.vy -= ny * v * k * .75; if (v > 3 && m.t - (p.bump || -9) > .5) { p.bump = m.t; ev('bump', { p }); } } } } }
    }

    // ---------- the ball ----------
    function ballStep(dt) {
      B.age += dt; B.a += (B.st === 'held' ? hyp(B.vx, B.vy) * .4 : 7) * dt * (B.vx < 0 ? -1 : 1);
      if (B.own) { stick(B.own); // an opponent up in the air may swat it before it leaves the hand
        const h = B.own; if (['shot', 'lay', 'hook', 'float'].includes(h.act) && h.z > .12) swat(h); return; }
      if (B.st === 'pass') return passStep(dt);
      const q = {}; B.acc = Math.min((B.acc || 0) + dt, .1); while (B.acc >= H) { B.acc -= H;
        const s = fly(B, H, q); if (s) { if (B.st === 'shot' || B.st === 'loose') { if (scored(s)) { B.vx *= .2; B.vy *= .2; B.vz = Math.max(B.vz, -4.2) * .8; } } }
        if (B.z < C.BR) { B.z = C.BR; const v = -B.vz; B.vz = v > .7 ? v * ct.rest : 0; B.vx *= .84; B.vy *= .84; if (v > 1) ev('floor', { v }); if (B.st === 'shot') { B.st = 'loose'; } }
        if (Math.abs(B.x) > C.HL + .7) { B.x = Math.sign(B.x) * (C.HL + .7); B.vx *= -.5; } if (Math.abs(B.y) > C.HW + .6) { B.y = Math.sign(B.y) * (C.HW + .6); B.vy *= -.5; }
      }
      if (q.rim || q.board) { if (B.shot && !B.shot.hit) { B.shot.hit = true; } ev(q.rim ? 'rim' : 'board', { v: q.hit }); m.netAt[B.x > 0 ? 1 : 0] = m.t - .5; if (B.st === 'shot' && B.shot && !B.shot.make) B.st = 'loose', B.wasShot = B.shot; m.pland = null; }
      if (B.st === 'shot' && B.vz > -1 && B.age < .5) swat(null);
      if (m.phase === 'live' && B.st === 'loose' || (m.phase === 'live' && B.st === 'shot' && B.shot && !B.shot.make && B.vz < 0)) take();
    }
    function swat(h) { // blocks
      const sh = h || (B.shot && B.shot.p); if (!sh || (B.shot && B.shot.dunk)) return; for (const p of P) { if (p.team === sh.team || p.act !== 'block' || p.blk || p.z < .1) continue; const x = p.x + Math.cos(p.th) * .22, y = p.y + Math.sin(p.th) * .22, z = p.z + 2.38, d = Math.sqrt((B.x - x) ** 2 + (B.y - y) ** 2 + ((B.z - z) * .7) ** 2), R = (p.user ? .54 : .27) + .014 * p.st.def + (p.perk.includes('muralha') ? .14 : 0) - (sh.fade ? .14 : 0) - (sh.act === 'float' ? .2 : 0) - (sh.clutch ? .22 : 0) - (m.t - (sh.posted ?? -9) < 1 ? .1 : 0); if (d < R) {
        p.blk = true; if (m.fire[sh.team] > 0 && Math.random() < .4) continue; p.hit = true; p.rt = 0; p.s.blk++; sync(p.team, 15, p); if (!B.shot) sh.s.a++; const s = m.dir[sh.team], catchIt = Math.random() < .2 + .02 * p.st.def; m.stop = .09; m.shake = .45; if (h) h.rel = true; ev('block', { p, q: sh }); if (catchIt) { p.act = 'reb'; p.rt = 0; own(p, 'blk'); } else { loose(-s * rnd(2.5, 5), rnd(-2.6, 2.6), rnd(.6, 2.4)); B.last = p; } return; } }
    }
    function take() { // somebody reaches the free ball
      if (cfg.noTake) return;
      let best = null, bd = 9; const far = B.age > 1.5 ? .22 : 0; /* a ball that stopped in the very corner is out of reach otherwise */ for (const p of P) { if (DOWN.has(p.act) || ['shot', 'dunk', 'hang', 'lay', 'pass', 'hook', 'float'].includes(p.act)) continue; if (B.last === p && B.age < .22) continue; const d = dist(p, B), top = p.z + (p.act === 'reb' || p.act === 'block' ? 2.5 : 1.75), low = p.act === 'reb' ? .9 : 0; const mag = p.perk.includes('rebote') && (B.wasShot || B.shot) ? .16 : 0, box = p.post > 0 ? .12 : 0; if (d < (p.act === 'reb' ? .66 : p.dive > 0 ? .85 : .56) + mag + far + box && B.z < top && B.z > p.z + low - .2) { const v = d - (p.act === 'reb' ? .25 : 0) - .015 * p.st.def - mag - box; if (v < bd) { bd = v; best = p; } } }
      if (best) { const reb = B.wasShot || (B.shot && !B.shot.make); B.wasShot = null; best.rt = 0; own(best, reb ? 'reb' : 'pick'); if (best.act === 'reb') { best.rel = false; best.hit = true; } if (reb) sync(best.team, 3, best); }
    }
    function passStep(dt) {
      const ps = B.pass, q = ps.to; ps.t += dt; if (ps.oop) return oopStep(ps, q);
      const k = clamp(ps.t / ps.T, 0, 1), cx = q.x + Math.cos(q.th) * .25, cy = q.y + Math.sin(q.th) * .25, z1 = q.z + 1.02; B.x = lerp(ps.x0, cx, k); B.y = lerp(ps.y0, cy, k); B.z = ps.kind === 'picado' ? (k < .58 ? lerp(ps.z0, C.BR, k / .58) : lerp(C.BR, z1, smooth((k - .58) / .42))) : lerp(ps.z0, z1, k) + Math.sin(k * Math.PI) * (ps.kind === 'alto' ? 1.1 + ps.d * .05 : .12); if (ps.kind === 'picado' && !ps.bnc && k > .58) { ps.bnc = true; ev('floor', { v: 4 }); } B.vx = (cx - ps.x0) / ps.T; B.vy = (cy - ps.y0) / ps.T;
      for (const p of foes(q)) { if (ps.tried.has(p) || DOWN.has(p.act) || p.z > .5) continue; const d = dist(p, B); if (d < .56 && B.z < p.z + 2.15 && k > .08 && k < .97) { ps.tried.add(p); let c = .16 + .045 * p.st.def + (p.user ? .12 : 0) + (p.act === 'steal' ? .3 : 0) - (ps.kind === 'picado' ? .1 : 0) - (ps.from.perk.includes('maestro') ? .12 : 0) - ps.from.bond * .015; if (m.fire[q.team] > 0) c = 0; if (Math.random() < c) { p.s.stl++; sync(p.team, 12, p); ev('steal', { p, q: ps.from, cut: true }); if (Math.random() < .75) { own(p, 'cut'); p.boost = .8; } else { loose(rnd(-3, 3), rnd(-3, 3), 2); B.last = p; } return; } } }
      if (k >= 1) { if (DOWN.has(q.act)) { loose(B.vx * .4, B.vy * .4, 1); return; } if (['reb', 'block'].includes(q.act)) set(q, 'move'); m.assist = { p: ps.from, q, t: m.t }; own(q, 'pass'); m.assist = { p: ps.from, q, t: m.t }; if (q.quick) { q.quick = false; } }
    }
    function oopStep(ps, q) { // the receiver runs up and the two meet in the air
      if (!ps.up && ps.t >= ps.wait) { if (q.act !== 'move') { ps.oop = false; ps.T = ps.t + .3; ps.x0 = B.x; ps.y0 = B.y; ps.z0 = B.z; return; } ps.up = true; dunk(q, ps.dq, true); q.T = (ps.T - ps.t) / .4; ps.x1 = lerp(q.x0, q.x1, .5); ps.y1 = lerp(q.y0, q.y1, .5); }
      if (!ps.up) { const hx = hoopX(q.team), d = dHoop(q); q.vx = (hx - q.x) / d * 3.4; q.vy = -q.y / d * 3.4; q.x += q.vx / 60 * .5; q.y += q.vy / 60 * .5; }
      const k = clamp(ps.t / ps.T, 0, 1); let ex = ps.x1, ey = ps.y1, ez = 3.35; if (k > .6 && ps.up) { const h = heldAt(q); ex = lerp(ex, h[0], (k - .6) / .4); ey = lerp(ey, h[1], (k - .6) / .4); ez = lerp(ez, h[2], (k - .6) / .4); } B.x = lerp(ps.x0, ex, k); B.y = lerp(ps.y0, ey, k); B.z = lerp(ps.z0, ez, k) + Math.sin(k * Math.PI) * .9; B.vx = (ex - ps.x0) / ps.T; B.vy = (ey - ps.y0) / ps.T;
      for (const p of foes(q)) { if (ps.tried.has(p) || DOWN.has(p.act)) continue; if (dist(p, B) < .6 && B.z < p.z + 2.35) { ps.tried.add(p); if (Math.random() < .3 + .03 * p.st.def) { p.s.stl++; sync(p.team, 12, p); ev('steal', { p, q: ps.from, cut: true }); loose(rnd(-3, 3), rnd(-3, 3), 1); B.last = p; return; } } }
      if (k >= 1) { m.assist = { p: ps.from, q, t: m.t }; const as = m.assist; own(q, 'oop'); m.assist = as; q.oopOk = true; }
    }

    // ---------- points and time ----------
    function scored(s) {
      const team = m.dir[0] === s ? 0 : 1, sh = B.shot; m.netAt[s > 0 ? 1 : 0] = m.t; m.net[s > 0 ? 1 : 0] = sh && sh.hit ? .6 : 1; if (m.phase !== 'live' || B.done === m.touched) return true; B.done = m.touched; const pts = sh && sh.team === team ? sh.pts : 2, p = sh && sh.team === team ? sh.p : null; if (m.mode !== 'match') { ev('basket', { p, pts, team, sh }); if (p) { p.s.pts += pts; p.s.m++; } B.st = 'loose'; return true; }
      m.score[team] += pts; m.streak[team] += pts; m.streak[1 - team] = 0; let as = null; if (p) { p.s.pts += pts; p.s.m++; if (pts === 3) p.s.m3++; if (sh.dunk) p.s.dnk++; if (m.assist && m.assist.q === p && m.assist.p !== p && m.t - m.assist.t < 3.6) { as = m.assist.p; as.s.ast++; } } sync(team, 9 + (as ? 8 + as.bond : 0) + (sh && sh.perf === 'green' ? 5 : 0) + (sh && sh.dunk ? 6 : 0) + (sh && sh.oop ? 10 : 0), as || p); m.assist = null;
      m.phase = 'scored'; m.pt = 0; m.next = 1 - team; B.st = 'loose'; B.shot = null; B.last = p; m.lastSh = sh; ev('basket', { p, pts, team, as, sh, gold: m.gold });
      if ((m.to && m.score[team] >= m.to) || m.gold || (m.clock <= 0 && cfg.time)) finishSoon(); return true;
    }
    function finishSoon() { if (m.score[0] === m.score[1]) { m.gold = true; m.buzzer = false; ev('gold'); return; } m.ending = true; }
    function finish() { m.phase = 'over'; m.over = true; m.pt = 0; m.winner = m.score[0] > m.score[1] ? 0 : 1; B.shot = null; for (const p of P) { set(p, 'move'); p.wx = p.wy = 0; p.stance = false; p.fx = Math.PI / 2; } ev('end', { winner: m.winner }); }
    function restart() { // after a basket the other side picks the ball up under the hoop and comes out playing
      m.phase = 'live'; m.shotClock = 14; m.safe = 1.7; const T = P.filter(p => p.team === m.next), p = T.slice().sort((a, b) => dist(a, B) - dist(b, B))[0]; if (DOWN.has(p.act) || p.act !== 'move') set(p, 'move'); p.z = 0; p.anim = null; B.done = null; m.poss = 1 - m.next; own(p, 'start'); m.touched = m.t; p.hold = .25; ev('inbound', { p });
    }
    function rules(dt) {
      m.pt += dt; m.safe = Math.max(0, m.safe - dt); for (const k of [0, 1]) if (m.fire[k] > 0) { m.fire[k] -= dt; if (m.fire[k] <= 0) { m.fire[k] = 0; ev('fireEnd', { team: k }); } }
      if (m.mode !== 'match' || m.phase === 'over') return;
      if (m.phase === 'scored') { if (m.ending) { if (m.pt > 1.7) finish(); return; } const T = P.filter(p => p.team === m.next).sort((a, b) => dist(a, B) - dist(b, B))[0]; if (T && T.act === 'move' && m.pt > .35) { go(T, B.x, B.y, 1, true, .3); T.cp = true; } if (m.pt > .8 && T && ((dist(T, B) < .9 && B.z < 1.6) || m.pt > 2.6)) { if (m.pt > 2.6 && dist(T, B) > 2.5) { T.x = clamp(B.x, -C.HX, C.HX); T.y = B.y; } restart(); } return; }
      if (cfg.time && !m.gold) { const was = m.clock; m.clock = Math.max(0, m.clock - dt); if (Math.ceil(was) !== Math.ceil(m.clock) && m.clock < 5 && m.clock > 0) ev('tick', {}); if (m.clock <= 0) { if (B.st === 'shot' && B.shot && (B.vz > 0 || B.z > 2)) { m.buzzer = true; m.slowT = .1; m.slow = .55; return; } if (['shot', 'dunk', 'lay', 'hook', 'float'].includes(B.own?.act) && B.own.z > .05) { m.buzzer = true; return; } ev('buzzer'); if (m.score[0] === m.score[1]) { m.gold = true; m.buzzer = false; ev('gold'); } else finish(); return; } }
      if (B.own || B.st === 'pass') m.shotClock -= dt; if (B.own && m.shotClock <= 0 && !['shot', 'dunk', 'lay', 'hook', 'float'].includes(B.own.act)) { const q = foes(B.own).sort((a, b) => dist(a, B) - dist(b, B))[0], l = B.own; if (l.act !== 'move') set(l, 'move'); ev('late', { p: l }); m.next = q.team; if (q.act !== 'move') set(q, 'move'); own(q, 'late'); m.safe = 1; }
    }

    // ---------- the main step ----------
    function step(dt, I = {}) {
      dt = Math.min(dt, 1 / 30); if (m.stop > 0) { m.stop -= dt; for (const k in m.prev) if (!I[k]) m.prev[k] = 0; return; } /* a button pressed during the freeze still counts after it */ if (m.slowT > 0) { m.slowT -= dt; dt *= m.slow; } m.t += dt; m.shake = Math.max(0, m.shake - dt * 2.4);
      m.hist.push(P.map(p => ({ x: p.x, y: p.y }))); if (m.hist.length > 26) m.hist.shift();
      if (B.own && (B.own.act === 'shot' || B.own.act === 'lay' || B.own.act === 'dunk' || B.own.act === 'hook' || B.own.act === 'float')) { if (!B.own.shotId || B.own.sid !== B.own.act + B.own.s.a) { B.own.sid = B.own.act + B.own.s.a; B.own.shotId = m.t; } } else if (B.own) B.own.shotId = 0;
      if (!cfg.auto && m.user && m.phase === 'live') { // keeps control near the ball when the person is doing nothing
        const u = m.user, f = B.own || B; if (!cfg.solo && m.poss !== uT && B.st !== 'pass' && m.t - (m.swT || 0) > .8 && (DOWN.has(u.act) || (dist(u, f) > 5 && (u.idle || 0) > .25) || dist(u, f) > 8.5)) pickUser(true);
        if (!cfg.solo && !B.own && B.st === 'loose' && m.t - (m.swT || 0) > .5) { const L = m.pland || B, mine = P.filter(q => q.team === uT && !DOWN.has(q.act)).sort((a, b) => dist(a, L) - dist(b, L)); if (mine[0] && mine[0] !== u && dist(u, L) > dist(mine[0], L) + 1.6) { u.user = false; m.user = mine[0]; mine[0].user = true; m.swT = m.t; } }
      }
      if (m.gg && (m.poss !== m.gg.a.team || m.phase !== 'live' || m.t - m.gg.t > 1.7 || DOWN.has(m.gg.a.act) || (B.own && B.own !== m.gg.b && B.own !== m.gg.a) || (!B.own && B.st !== 'pass'))) { m.gg = null; if (B.own) pickUser(); }
      if (ct.pads) for (const p of P) if (p.z <= 0) for (const s of [-1, 1]) if (hyp(p.x - s * ct.pads[0], p.y - ct.pads[1]) < .85) { if (m.t - (p.pad ?? -9) > 1 && p.sp > .3) ev('pad', { p }); p.pad = m.t; }
      m.odd = !m.odd; for (let i = 0; i < P.length; i++) { const p = P[m.odd ? i : P.length - 1 - i]; /* nobody always decides last */ p.cp = false; p.back = false; if (m.phase === 'over') continue; if (p.user && !cfg.auto && m.phase === 'live') control(p, I, m.prev, dt); else if (cfg.brain && cfg.brain(p, dt, m)) { /* a script moves this one */ } else if (cfg.auto || !p.user) think(p, dt); else idle(p); }
      m.prev = { ...I }; if (!m.user || m.phase !== 'live') m.target = null; for (const T of [0, 1]) if (m.sync[T] >= 100 && (T !== uT || cfg.auto) && m.phase === 'live' && Math.random() < dt) hype(T);
      rules(dt); if (m.phase === 'over') { for (const p of P) { p.t += dt; if (p.anim) { p.at += dt; } body(p, dt); } ballStep(dt); return; }
      for (const p of P) act(p, dt); for (const p of P) body(p, dt); collide(); ballStep(dt); if (cfg.tick) cfg.tick(m, dt);
    }
    // ---------- start ----------
    function place() { const n = P.length / 2; for (const p of P) { const s = m.dir[p.team], back = -s * (p.team === m.poss ? 2 + p.k * 1.6 : 0) + (p.team === m.poss ? 0 : -s * 4.6 - s * p.k * .8); p.x = back; p.y = n === 1 ? 0 : (p.k - (n - 1) / 2) * 3; p.th = s > 0 ? 0 : Math.PI; } }
    place(); if (m.mode === 'match') { const f = P.find(p => p.team === m.poss); m.poss = 1 - m.poss; own(f, 'start'); m.safe = 1; }
    Object.assign(m, { step, poseOf, heldAt, own, loose, set, cele, shoot, release, pass, drib, steal, jump, dunk, layup, hype, contest, green, dHoop, is3, hoopX, bestMate, canOop, go, foes, mates, pickUser, finish, landing, defend, SHOT, addSync: sync, fly(b, dt) { let s = 0; for (let n = Math.max(1, Math.round(dt / H)); n > 0; n--) { const v = fly(b, H, {}); if (v) s = v; if (b.z < C.BR) { b.z = C.BR; break; } } return s; } });
    if (cfg.mode === 'livre') pickUser();
    return m;
  }
  return { create, C, DRIB, SHOT, angd };
})();
if (typeof module !== 'undefined') module.exports = Match;
