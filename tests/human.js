// Plays as a person would (reaction time, timing errors) against each rival crew: node tests/human.js [games] [finger error in s] [only this crew] [solo]
const fs = require('fs'), path = require('path'), vm = require('vm');
const load = f => fs.readFileSync(path.join(__dirname, '..', 'js', f), 'utf8');
const ctx = vm.createContext({ console, Math, performance, document: {}, self: {} });
vm.runInContext(['art.js', 'moves.js', 'match.js'].map(load).join('\n') + '\nthis.Match = Match; this.hyp = hyp;', ctx);
const { Match, hyp } = ctx, C = Match.C, [N = 24, err = .045, only = -1, solo = 0] = process.argv.slice(2).map(Number), gauss = () => { let s = 0; for (let i = 0; i < 6; i++) s += Math.random(); return (s - 3) / .707; };
const all = { pernas: 1, costas: 1, giro: 1, recuo: 1, hesita: 1, gancho: 1, reversa: 1, moinho: 1, giro360: 1, voo: 1 }, st = v => ({ sht: v, spd: v, def: v, dnk: v });
const side = (n, v, sk, ids) => ({ name: 'T', skill: sk, players: Array.from({ length: n }, (_, k) => ({ id: 'x' + k, name: 'P' + k, st: st(v), look: {}, moves: all, bond: 2 })) });
const CREWS = [['Esquina', 2, 5, 4, .22, 11, 120], ['Mare', 3, 6, 5, .4, 15, 150], ['Brasa', 3, 6, 6, .52, 15, 150], ['Geada', 3, 7, 7, .62, 17, 160], ['Realeza', 3, 8, 8, .74, 21, 180],
  ['Cafe (vale)', 3, 5, 3.6, .14, 13, 130, { grav: .74, reach: .35 }], ['Quadrilha (arraial)', 3, 6.5, 5.9, .4, 13, 130, { drain: 1.5, rest: .7, speed: .98 }], ['Algodao (parque)', 3, 7.5, 7.4, .6, 13, 130, { pads: [6.3, 0], rest: .8 }], ['Insonia (neon)', 3, 8.7, 8.8, .77, 17, 150, { speed: 1.09, rest: .84, grip: 1.15 }], ['Segundos (lua)', 3, 9.3, 9.4, .84, 21, 180, { grav: .42, reach: 1.3, rest: .86 }],
  ['Historia: Espera no Vale', 3, 5.5, 4.6, .26, 13, 130, { grav: .74, reach: .35, speed: .86 }], ['Historia: sobremesa', 3, 7, 6.8, .52, 15, 150, { drain: 1.7, rest: .7 }, 4], ['Historia: 18h01', 3, 8.3, 8, .62, 17, 160, { pads: [6.3, 0], rest: .8 }], ['Historia: 59 segundos', 3, 8.4, 6.8, .46, 16, 59, {}, 2], ['Historia: Expresso', 3, 9.2, 9, .76, 17, 150, { speed: 1.12, rest: .84, grip: 1.15 }, 3], ['Historia: Ponteiros', 3, 9.8, 9.8, .86, 21, 200, {}]];
function person(m, M) { // the inputs of somebody playing
  const I = { x: 0, y: 0, a: 0, b: 0, c: 0, t: 0, f: 0 }, u = m.user, B = m.ball; if (!u || m.phase !== 'live') { M.hold = 0; return I; } const team = u.team, d = m.dHoop(u), hx = m.hoopX(team), to = (x, y) => { const dx = x - u.x, dy = y - u.y, l = hyp(dx, dy) || 1; if (l > .2) { I.x = dx / l; I.y = dy / l; } return l; };
  if (m.sync[team] >= 100 && Math.random() < .02) I.f = 1;
  if (B.own === u) {
    if (M.who !== u.i || !M.plan || m.t > M.until) { M.who = u.i; M.until = m.t + 2.5 + Math.random() * 2; M.plan = ['drive', 'drive', 'three', 'mid', 'pass', 'pass'][Math.floor(Math.random() * 6)]; M.err = gauss() * err; M.wait = m.t + .25; if (m.shotClock < 4) M.plan = 'mid'; }
    if (u.act === 'shot') { I.a = !u.rel && u.t - u.tg < m.SHOT.ideal + M.err ? 1 : 0; return I; } if (m.t < M.wait) return I;
    const near = m.foes(u).reduce((q, f) => Math.min(q, hyp(f.x - u.x, f.y - u.y)), 9);
    if (M.plan === 'pass') { const q = m.bestMate(u); if (q) { I.b = 1; M.plan = null; return I; } M.plan = 'drive'; }
    if (M.plan === 'drive') { const f = m.foes(u).find(q => hyp(q.x - u.x, q.y - u.y) < 1.5 && Math.abs(q.x - hx) < Math.abs(u.x - hx)); to(hx, f ? u.y + (u.y > f.y ? 2 : -2) : 0); I.t = u.stam > 20 && d < 9 ? 1 : 0; if (near < 1.3 && Math.random() < .03) I.c = 1; if (d < 2.6) I.a = 1; }
    if (M.plan === 'three') { if (d > 6.9) to(hx, u.y * .8); else if (d < 6.1) M.plan = 'drive'; else I.a = 1; }
    if (M.plan === 'mid') { if (d > 4) to(hx, u.y * .6); else I.a = 1; }
  } else if (m.poss !== team || (!B.own && B.st !== 'pass')) {
    const h = B.own; if (!h) { const L = B.z > 1.7 || B.st === 'shot' ? m.landing() : B; to(L.x, L.y); I.t = 1; if (B.st !== 'pass' && hyp(B.x - u.x, B.y - u.y) < 1.1 && B.z > 2 && B.z < 3 && B.vz < 0 && Math.random() < .15) I.a = 1; return I; }
    const gx = -m.dir[team] * C.HX, e = hyp(gx - h.x, h.y) || 1; if (to(h.x + (gx - h.x) / e * 1.1, h.y - h.y / e * 1.1) > 2) I.t = 1; const dd = hyp(h.x - u.x, h.y - u.y);
    if (dd < 1.35 && m.t > (M.st || 0)) { M.st = m.t + .7 + Math.random(); I.b = 1; } if (['shot', 'lay', 'dunk'].includes(h.act) && !h.rel) { if (!M.jt) M.jt = m.t + .16 + Math.random() * .12; if (m.t > M.jt && dd < 2 && !M.jd) { I.a = 1; M.jd = 1; } } else { M.jt = 0; M.jd = 0; }
  }
  return I;
}
CREWS.forEach(([name, n, a, b, sk, to, time, court, lead], ci) => {
  if (only >= 0 && ci !== only) return; const S = { w: 0, f: 0, ag: 0, len: 0, bad: 0, stuck: 0 }, E = {}, U = { g: 0, n: 0 }, s = { pts: 0, ast: 0, stl: 0, blk: 0, dnk: 0, reb: 0 };
  for (let g = 0; g < N; g++) { let last = 0; const M = {}, m = Match.create({ teams: [side(n, a, .5), side(n, b, sk)], to, time, court, first: g % 2, solo: !!solo, easy: 1, ev: (k, d) => { E[k] = (E[k] || 0) + 1; if (['shot', 'basket', 'dunk'].includes(k)) last = m ? m.t : 0; if (k === 'shot' && d.p.user && d.perf) { U.n++; if (d.perf === 'green') U.g++; } } });
    if (lead) m.score[1] = lead;
    while (!m.over && m.t < 500) { m.step(1 / 60, person(m, M)); if (m.t - last > 30) { S.stuck++; console.log('  stuck', m.phase, m.ball.st, m.ball.own?.act, m.user?.act, m.t.toFixed(0)); break; } for (const p of m.players) if (!isFinite(p.x + p.y + p.z)) S.bad++; }
    S.f += m.score[0]; S.ag += m.score[1]; S.w += m.winner === 0; S.len += m.t; const u = m.players[0]; for (const k in s) s[k] += u.s[k]; }
  console.log(`${name} ${n}x${n}: person wins ${(S.w / N * 100).toFixed(0)}%, ${(S.f / N).toFixed(1)} x ${(S.ag / N).toFixed(1)}, ${(S.len / N).toFixed(0)} s, greens ${(U.g / U.n * 100).toFixed(0)}% of ${(U.n / N).toFixed(1)}, hero ${Object.entries(s).map(([k, v]) => k + ' ' + (v / N).toFixed(1)).join(' ')}, ankles ${((E.ankle || 0) / N).toFixed(1)}, fire ${((E.fire || 0) / N).toFixed(1)}, stuck ${S.stuck}, bad ${S.bad}`);
});
