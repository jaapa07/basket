// Plays computer x computer matches without drawing anything: node tests/sim.js [games] [size] [skillA] [skillB]
const fs = require('fs'), path = require('path'), vm = require('vm');
const load = f => fs.readFileSync(path.join(__dirname, '..', 'js', f), 'utf8');
const ctx = vm.createContext({ console, Math, performance, document: {}, self: {} });
vm.runInContext(['art.js', 'moves.js', 'match.js'].map(load).join('\n') + '\nthis.Match = Match;', ctx);
const { Match } = ctx, [N = 40, n = 3, sa = .5, sb = .5] = process.argv.slice(2).map(Number);
const st = v => ({ sht: v, spd: v, def: v, dnk: v }), team = (sk, v) => ({ name: 'T', skill: sk, players: Array.from({ length: n }, (_, k) => ({ id: 'x' + k, name: 'P' + k, st: st(v), look: {}, moves: { pernas: 1, costas: 1, giro: 1, recuo: 1, hesita: 1, gancho: 1, reversa: 1, moinho: 1, giro360: 1, voo: 1 } })) });
const E = {}, S = { pts: [0, 0], win: [0, 0], len: 0, gold: 0 }, K = {}; let stuck = 0, bad = 0; const t0 = Date.now(); let steps = 0;
for (let g = 0; g < N; g++) {
  let lastE = 0; const m = Match.create({ auto: true, teams: [team(sa, 5), team(sb, 5)], to: 21, time: 150, first: g % 2, ev: (k, d) => { E[k] = (E[k] || 0) + 1; if (k === 'shot' || k === 'dunk' || k === 'basket') lastE = m ? m.t : 0; if (k === 'basket' && d.sh) { const q = d.sh.dunk ? 'dunk' : d.sh.lay ? 'lay' : d.sh.hook ? 'hook' : 'j' + d.sh.pts; (K[q] = K[q] || [0, 0])[0]++; } if (k === 'shot') { const q = m.ball.shot.lay ? 'lay' : m.ball.shot.hook ? 'hook' : 'j' + d.pts; (K[q] = K[q] || [0, 0])[1]++; } if (k === 'dunk') (K.dunk = K.dunk || [0, 0])[1]++; } });
  while (!m.over && m.t < 600) { m.step(1 / 60); steps++; if (m.t - lastE > 30) { stuck++; console.log('STUCK', JSON.stringify({ sc: m.shotClock, clock: m.clock, gold: m.gold, end: m.ending, poss: m.poss, stop: m.stop, team: m.ball.own?.team, tired: m.ball.own?.tired, w: [m.ball.own?.wx, m.ball.own?.wy], plan: m.ball.own?.ai.plan, v: [m.ball.own?.vx, m.ball.own?.slowed], late: E.late }), m.phase, m.ball.st, m.ball.own?.act, m.t.toFixed(1), m.ball.x.toFixed(1), m.ball.y.toFixed(1), m.ball.z.toFixed(1)); break; } for (const p of m.players) if (!isFinite(p.x + p.y + p.z + p.th) || p.z < -.01 || p.z > 3) { bad++; } if (!isFinite(m.ball.x + m.ball.z)) { bad++; console.log('NaN ball', m.ball.st); break; } }
  S.pts[0] += m.score[0]; S.pts[1] += m.score[1]; if (m.over) S.win[m.winner]++; S.len += m.t; if (m.gold) S.gold++;
}
console.log(`${N} games ${n}x${n}: points ${(S.pts[0] / N).toFixed(1)} x ${(S.pts[1] / N).toFixed(1)}, wins ${S.win}, ${(S.len / N).toFixed(0)} s each, golden ${S.gold}, stuck ${stuck}, bad ${bad}, ${(steps / (Date.now() - t0) * 1000 / 60).toFixed(0)}x real time`);
for (const k in K) console.log(' ', k, `${K[k][0]}/${K[k][1]}`, (K[k][0] / K[k][1] * 100).toFixed(0) + '%', 'per game', (K[k][1] / N).toFixed(1));
console.log(' per game:', ['pass', 'steal', 'block', 'reb', 'ankle', 'drib', 'fire', 'late', 'turn', 'fake', 'squeak'].map(k => k + ' ' + ((E[k] || 0) / N).toFixed(1)).join(', '));
