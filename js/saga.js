// The second half of the plot: long stories in the towns, read from the script in roteiro.js. Each step has somebody to talk to, something to do and an ending.
const Saga = (() => {
  const S = () => Game.S, E = id => World.get(id), ask = (...a) => UI.ask(...a), names = () => S().team, sub = t => t.replace(/\{time\}/g, names());
  // ---------- the script: "== arc | title", "@kind who | goal | options", lines "id: text", choices "? id: question / answer > reply", "--" splits before and after ----------
  const ARCS = Roteiro.trim().split(/^== /m).filter(Boolean).map(block => {
    const [head, ...rest] = block.split('\n'), [id, title, town] = head.split('|').map(s => s.trim()), steps = []; let st = null, part = null;
    for (let l of rest) {
      l = l.trim(); if (!l) continue; if (l[0] === '@') { const [h, goal, opt = ''] = l.slice(1).split('|').map(s => s.trim()), [k, who] = h.split(' '), o = {}; for (const p of opt.split(';')) { const i = p.indexOf('='); if (i > 0) o[p.slice(0, i).trim()] = p.slice(i + 1).trim(); } st = { k, who, goal, o, a: [], b: [], to: {} }; part = st.a; steps.push(st); continue; }
      if (l === '--') { part = st.b; continue; } if (l[0] === '>') { const i = l.indexOf(':'); st.to[l.slice(1, i).trim()] = l.slice(i + 1).trim().split(' // '); continue; }
      if (l[0] === '?' || l[0] === '!') { const i = l.indexOf(':'), P = l.slice(i + 1).split(' / '); part.push({ q: 1, need: l[0] === '!', id: l.slice(1, i).trim(), t: P[0].trim(), o: P.slice(1).map(s => { const [a, r = ''] = s.split(' > '), ok = a.trim()[0] === '*'; return { a: a.trim().replace(/^\*/, ''), r: r.trim(), ok }; }) }); continue; }
      const i = l.indexOf(':'), id = l.slice(0, i).trim(); part.push({ id, t: l.slice(i + 1).trim() });
    }
    return { id, title, town: town || null, steps };
  });
  const arcOf = id => ARCS.find(a => a.id === id), idx = id => ARCS.findIndex(a => a.id === id);

  // ---------- where the story is: S.sg = { a: arc, i: step, s: 0 to meet, 1 doing, 2 to tell, g: what was found, p: places } ----------
  function st8() { const s = S(); if (!s.sg) { const L = s.lg; s.sg = { a: 0, i: 0, s: 0, g: [], p: null, old: L && (L.top > 0 || Object.keys(L.done).length) ? 1 : 0 }; } return s.sg; }
  function mend(s) { const g = s.sg, ok = Number.isFinite; if (!g) return; if (!ok(g.a) || !ok(g.i)) { delete s.sg; return; } g.a = clamp(Math.floor(g.a), 0, ARCS.length); const A = ARCS[g.a], st = A && A.steps[g.i]; if (A && !st) { g.i = 0; g.s = 0; } if (!ok(g.s)) g.s = 0; if (!Array.isArray(g.g)) g.g = []; if (g.p && !Array.isArray(g.p)) g.p = null; if (st && g.s === 1 && ['acha', 'aros'].includes(st.k) && g.g.length >= +st.o.n) g.s = 2; } // see Game.mend
  const on = () => !!S() && !S().temp && S().ch >= 7 && !!S().flags.fim && !!ARCS[st8().a];
  const arc = () => ARCS[st8().a], cur = () => on() ? arc().steps[st8().i] : null, here = () => on() && arc().town === (S().town || null);
  const done = id => !!S() && st8().a > idx(id), free = id => st8().old || done(id);
  const stopped = () => { if (!on()) return false; const A = arc(), g = st8(); return A.id === 'golpe'; };
  const foe = st => st.k === 'time' ? Liga.team(st.o.time) : null, whoOf = st => st.k === 'time' ? foe(st).ids[0] : st.who, town = t => t ? Liga.TOWN[t].hue : 'Vila Aro';

  // ---------- places: every spot of the map one can walk to ----------
  let cache = {};
  function ground() {
    const k = World.here || S().town || 'vila', h = Game.hero, q = 16; if (cache[k] && cache[k].length > 60) return cache[k]; const seen = new Set(), pile = [[Math.round(h.x / q), Math.round(h.y / q)]], L = []; seen.add(pile[0].join());
    while (pile.length) { const [a, b] = pile.pop(); L.push([a * q, b * q]); for (const [c, d] of [[a + 1, b], [a - 1, b], [a, b + 1], [a, b - 1]]) { const n = c + ',' + d; if (!seen.has(n) && !World.solid(c * q, d * q, 9)) { seen.add(n); pile.push([c, d]); } } } return cache[k] = L;
  }
  function spread(n, near, max, gap = 190) { // far from one another, near a point if wanted
    const G = ground().filter(p => !near || hyp(p[0] - near.x, p[1] - near.y) < max), out = []; let g = gap; for (let t = 0; out.length < n && t < 4000; t++) { if (t % 300 === 299) g *= .8; const p = pick(G); if (p && out.every(q => hyp(p[0] - q[0], p[1] - q[1]) > g) && World.ents.every(e => hyp(p[0] - e.x, p[1] - e.y) > 34)) out.push(p); } return out;
  }
  function trackOf(n) { const h = Game.hero, G = ground(), out = []; let x = h.x, y = h.y, len = 0; for (let t = 0; out.length < n && t < 3000; t++) { const p = pick(G), d = hyp(p[0] - x, p[1] - y); if (d < 150 || d > 330 || out.some(q => hyp(p[0] - q[0], p[1] - q[1]) < 130)) continue; const W = World.path(x, y, p[0], p[1]); let l = 0, a = x, b = y; for (const w of W) { l += hyp(w[0] - a, w[1] - b); a = w[0]; b = w[1]; } if (hyp(a - p[0], b - p[1]) > 24 || l > d * 1.7) continue; len += l; out.push(p); [x, y] = p; } return [out, len]; }

  // ---------- who is needed on the scene ----------
  function cast() {
    if (!here()) return; if (!World.ents.some(e => e.saga)) moved = []; const st = cur(), g = st8(), W = whoOf(st), D = S().town && World.defs[S().town], base = E(W) || (D ? { x: D.spawn[0] + 150, y: D.spawn[1] } : { x: 1240, y: 930 }), need = new Set([W, ...st.a.concat(st.b).map(l => l.id)].filter(id => id && NAMES[id] && id !== 'eu' && id !== 'rebote')); if (st.k === 'esconde') for (const id of Object.keys(st.to)) need.delete(id);
    for (const id of need) { const e = E(id); if (e && e !== base && !e.follow && !e.dog && !e.saga && hyp(e.x - base.x, e.y - base.y) > 260) { moved.push({ ...e }); World.remove(id); } } let i = 0; const put = (id, x, y, o) => World.add(id, x, y, { anim: 'livre', saga: 1, ...o }); for (const id of need) if (!E(id)) { const G = ground().filter(p => { const d = hyp(p[0] - base.x, p[1] - base.y); return d > 34 && d < 130 && World.ents.every(e => e.follow || hyp(p[0] - e.x, p[1] - e.y) > 30); }), p = G.length ? G[(i++ * 37 + 11) % G.length] : [base.x + 40 + 34 * i, base.y + 20]; put(id, p[0], p[1]); }
    if ((st.k === 'esconde' || st.k === 'ronda') && g.s === 1) { const ids = Object.keys(st.to); if (st.k === 'esconde') { if (!g.p) { g.p = spread(ids.length, null, 0, 420); } ids.forEach((id, k) => { const p = g.p[k]; if (!p) return; const e = E(id); if (g.g.includes(id)) return; if (e && e.follow) return; if (e) World.remove(id); put(id, p[0], p[1], { anim: 'senta', fixed: 1 }); }); } else for (const id of ids) if (!E(id)) { const p = spread(1)[0]; if (p) put(id, p[0], p[1]); } }
  }
  const items = () => { const st = here() && cur(), g = on() && st8(); if (!st || st.k !== 'acha' || g.s !== 1) return []; if (!g.p) g.p = spread(+st.o.n, null, 0, 300); return g.p.map((p, i) => ({ k: st.o.item, x: p[0], y: p[1], s: st.o.item === 'flowers' ? .7 : .55, saga: i, leaf: 1 })).filter(o => !g.g.includes(o.saga)); };
  let moved = []; // people taken from their places for a scene go back afterwards
  function refresh() { for (const e of World.ents.filter(e => e.saga && !e.follow)) World.remove(e.id); for (const e of moved) if (!E(e.id)) World.add(e.id, e.x, e.y, { anim: e.anim, fixed: e.fixed, wander: e.wander, th: e.th }); moved = []; Game.items = Game.items.filter(o => o.saga == null).concat(items()); cast(); }
  function took(o) { const st = cur(), g = st8(); if (!st || o.saga == null || g.g.includes(o.saga)) return; g.g.push(o.saga); Snd.play('coin'); UI.toast(`${st.o.nome}: ${g.g.length} de ${st.o.n}`, st.o.item, 2200); if (g.g.length >= +st.o.n) told(); Game.save(); }
  function bucket() { const st = here() && cur(), g = on() && st8(); if (!st || st.k !== 'aros' || g.s !== 1) return; g.g.push(1); UI.toast(`Cestas: ${g.g.length} de ${st.o.n}`, 'bola', 1500); if (g.g.length >= +st.o.n) told(); Game.save(); }
  const beaten = st => st.k === 'time' && st8().s === 1 && st8().w != null && (S().wins[st.o.time] || 0) > st8().w; // won, but the game was closed before the end of the talk
  function told() { st8().s = 2; Snd.play('full'); }

  // ---------- what to do now ----------
  const place = id => { const e = E(id); return e ? { id, x: e.x, y: e.y } : { id }; };
  function goal() {
    const st = cur(); if (!st) return null; const g = st8(), A = arc(); if (!here()) { const t = A.town; if (t && !Liga.TOWN[t].open()) return Liga.hint(); return { txt: `Vá de ônibus: ${town(t)}`, ...place('juca') }; } const W = whoOf(st), n = `${g.g.length} de ${st.o.n || Object.keys(st.to).length}`;
    if (beaten(st)) return { txt: `Volte e fale com ${NAMES[W]}`, ...place(W) }; if (st.k === 'time' && g.s === 1 && !Liga.can(st.o.time)) { const h = Liga.hint(); if (h) return h; } if (g.s === 2) return { txt: `Volte e fale com ${NAMES[W]}`, ...place(W) };
    if (g.s === 1) { if (st.k === 'acha') { const L = Game.items.filter(o => o.saga != null).sort((a, b) => hyp(a.x - Game.hero.x, a.y - Game.hero.y) - hyp(b.x - Game.hero.x, b.y - Game.hero.y))[0]; return { txt: `${sub(st.goal)} (${n})`, ...(L && hyp(L.x - Game.hero.x, L.y - Game.hero.y) < 420 ? { x: L.x, y: L.y, spot: 1 } : {}) }; } if (st.k === 'aros') { const L = World.hoops.slice().sort((a, b) => hyp(a.x - Game.hero.x, a.y - Game.hero.y) - hyp(b.x - Game.hero.x, b.y - Game.hero.y))[0]; return { txt: `${sub(st.goal)} (${n})`, ...(L ? { x: L.x, y: L.y + 40, spot: 1 } : {}) }; } if (st.k === 'ronda') { const id = Object.keys(st.to).find(i => !g.g.includes(i)); return { txt: `${sub(st.goal)} (${n})`, ...place(id) }; } if (st.k === 'esconde') return { txt: `${sub(st.goal)} (${n})` }; }
    return { txt: sub(st.goal), ...place(W) };
  }
  function marks() { const st = here() && cur(); if (!st) return []; const g = st8(), W = whoOf(st); if (g.s === 1 && st.k === 'ronda') return Object.keys(st.to).filter(i => !g.g.includes(i)).map(i => [i, '!']); if (g.s === 1 && ['acha', 'aros', 'esconde'].includes(st.k)) return []; return [[W, '!']]; }
  const chapter = () => on() ? `${arc().title.split(':')[0]} · ${st8().i + 1} de ${arc().steps.length}` : null;

  // ---------- speaking ----------
  async function lines(L) {
    for (const l of L) {
      const id = l.id === '*' ? null : l.id; if (l.id === 'carta') { UI.hush(); const [n, t] = l.t.split(' :: '); await UI.prize({ title: 'CARTÃO-POSTAL', icon: 'i_gift', name: sub(n), text: sub(t) }); continue; } if (l.id === 'tela') { UI.hush(); const [n, t] = l.t.split(' :: '); await UI.card(sub(n), sub(t || '')); continue; } if (id && E(id)) { const e = E(id), h = Game.hero; if (!e.fixed) e.th = Math.atan2(h.y - e.y, h.x - e.x); }
      if (!l.q) { await UI.say(id, sub(l.t)); continue; } for (;;) { const O = l.o, i = await ask(id, sub(l.t), O.map(o => sub(o.a)), l.need ? undefined : O.length - 1); if (O[i].r) await UI.say(id, sub(O[i].r)); if (!l.need || O[i].ok) break; }
    }
  }
  // ---------- the person was spoken to ----------
  async function talk(id) {
    if (!here()) return false; const st = cur(), g = st8(), W = whoOf(st);
    if (g.s === 1 && (st.k === 'ronda' || st.k === 'esconde') && st.to[id] && !g.g.includes(id)) { for (const t of st.to[id]) await UI.say(id, sub(t)); UI.hush(); g.g.push(id); Snd.play('coin'); const e = E(id), n = Object.keys(st.to).length; if (e && st.k === 'esconde') { e.anim = 'livre'; e.fixed = 0; } UI.toast(`${NAMES[id]}: ${g.g.length} de ${n}`, 'heart', 1800); if (g.g.length >= n) { told(); if (!W || W === id) await finish(); } Game.save(); return true; }
    if (id !== W) return false; if (g.s === 2) { await finish(); return true; }
    if (g.s === 0) { await lines(st.a); g.g = []; g.p = null; if (st.k === 'fala') { await finish(); return true; } g.s = 1; if (st.k === 'time') g.w = S().wins[st.o.time] || 0; Game.save(); if (['acha', 'aros', 'ronda', 'esconde'].includes(st.k)) { UI.hush(); refresh(); UI.toast(sub(st.goal), 't_quest', 3200); return true; } }
    else if (['acha', 'aros', 'ronda', 'esconde'].includes(st.k)) return false;
    if (beaten(st)) { if (st.o.time === 'segundos' && !Liga.lg().top) await Liga.champion(); await finish(); return true; }
    if (st.k === 'time') { const n = () => S().wins[st.o.time] || 0, was = n(); await Liga.versus(st.o.time); if (n() > was && here() && cur() === st) await finish(); return true; }
    const i = await ask(id, pick(['Vamos lá?', 'Tudo pronto?', 'Pode ser agora?']), ['Valendo!', 'Já volto'], 1); if (i) return true; UI.hush(); if (await play(st)) { g.s = 2; Game.save(); await finish(); } return true;
  }
  const num = (o, k, d) => o[k] == null ? d : +o[k];
  async function play(st) {
    const o = st.o, W = whoOf(st), again = async t => { if (E(W)) await UI.say(W, t || pick(['Quase! Respira e tenta de novo.', 'Faltou pouquinho. De novo?', 'Agora você já sabe como é. Mais uma!'])); return false; };
    if (st.k === 'corre') {
      const [P, len] = trackOf(num(o, 'n', 9)); if (P.length < 4) return true; const fails = st8().f || 0, max = (len / 172 + P.length * .32) * (1.16 + fails * .12) + 1.5; let i = 0, t = 0; await UI.big('JÁ!', 500);
      const ok = await Game.open(() => new Promise(end => { Game.race = { marks: () => P.slice(i, i + 2).map((p, k) => ({ x: p[0], y: p[1], r: k ? 11 : 20, c: k ? '#ffffff' : '#ffd23f' })), txt: () => `Marcas: ${i} de ${P.length}. Tempo: ${Math.max(0, max - t).toFixed(1)} s`, at: () => P[i], step(dt) { t += dt; const p = P[i], h = Game.hero; if (hyp(p[0] - h.x, p[1] - h.y) < 27) { i++; Snd.play('coin'); World.puff(p[0], p[1] - 8, 12, ['#ffd23f', '#fff'], { up: 20 }); } if (i === P.length || t > max) { Game.race = null; end(i === P.length); } } }; }));
      Snd.play(ok ? 'win' : 'lose'); const h = Game.hero, e = E(W); if (e) { await UI.fade(true, 200); h.x = e.x + 24; h.y = e.y + 16; if (World.solid(h.x, h.y)) { h.x = e.x; h.y = e.y + 22; } Game.resetTrail(); World.camera(h.x, h.y - 20, 0, true); await UI.fade(false, 200); } if (!ok) { st8().f = fails + 1; return again(`Passou do tempo: ${i} de ${P.length} marcas. Segure para correr e corte caminho!`); } return true;
    }
    if (st.k === 'treino') { const F = { perto: [[7, 0], [7.4, -2], [7.4, 2], [6.4, -1], [6.4, 1]], meia: [[5.4, 0], [6, -2.3], [6, 2.3], [4.6, -1.5], [4.6, 1.5]], tres: [[3.5, 0], [4.5, -3.6], [4.5, 3.6], [3.7, -1.8], [3.7, 1.8]], mista: [[7, 0], [5.4, -1.8], [3.5, 0], [5.4, 1.8], [4.5, 3.6], [4.5, -3.6], [6.4, 0]] }, r = await Game.drill({ theme: o.quadra || S().town || 'praca', spots: F[o.de || 'meia'], need: +o.faz, balls: +o.em, title: o.nome || 'Cestas' }); return r.ok || (r.quit ? false : again(`${r.made} cestas. Precisa de ${o.faz}. De novo!`)); }
    if (st.k === 'enterra') { const L = Liga.lg(), was = L.dunk; L.dunk = 0; await Liga.dunks(); const v = L.dunk; L.dunk = Math.max(was, v); return v >= +o.nota || again(v ? `${v.toFixed(1)} pontos. Precisa de ${o.nota}. Varie as enterradas e faça a pose no alto!` : 'Ué, já desceu?'); }
    if (st.k === 'maquina') { const r = await Game.arcade(); return r.made >= +o.pontos || again(`${r.made} pontos. Precisa de ${o.pontos}!`); }
    if (st.k === 'jogo' || st.k === 'duelo') {
      const ids = o.ids ? o.ids.split(',') : [W], size = num(o, 'tam', ids.length), t = S().town, R = { ...(t && !o.quadra ? Towns.RULES[t] : {}) }; if (!await Liga.ready(size, W)) return false; for (const k of ['grav', 'drain', 'speed', 'grip', 'rest', 'reach']) if (o[k] != null) R[k] = +o[k]; if (o.molas) R.pads = [6.3, 0];
      const C = { id: `sg_${arc().id}_${st8().i}`, n: o.n || NAMES[ids[0]], ids, size, c1: o.c1 || '#6a6a86', c2: o.c2 || '#ffffff', theme: o.quadra || t || 'praca', v: num(o, 'v', 6), skill: num(o, 'sk', .5), to: num(o, 'ate', size === 1 ? 7 : 13), time: num(o, 'seg', size === 1 ? 110 : 130), coins: 40, xp: 90, court: R }; if (o.regra) await UI.card(sub(C.n), o.regra); let more = false; // the extra goal
      const r = await Game.match(C, { mods: { lead: o.deve ? -o.deve : num(o, 'lead', 0) }, on: r => { if (!r.win) return; st8().s = 2; if (o.extra) { const [, k, q] = o.extra.match(/([a-z0-9]+):(\d+)/); if (more = r.sum(k) >= +q) S().coins += 60; } } }); if (r.quit) return false; if (!r.win) return again(); if (o.extra) { if (more) UI.toast('Desafio extra cumprido: +60 moedas', 'trophy', 3600); else UI.toast('Desafio extra: ficou para a revanche', 't_quest', 2600); } return true;
    }
    return true;
  }
  async function finish() {
    const st = cur(), g = st8(), A = arc(); if (!st) return; if (here()) await lines(st.b); UI.hush(); const s = S(); g.i++; g.s = 0; g.g = []; g.p = g.w = null; g.f = 0; const up = Game.gain(35, 18); Snd.play('ok'); if (up) UI.toast(`Nível ${s.lv}! 2 pontos para usar no menu Time`, 't_status', 3600); let end = null; if (g.i >= A.steps.length) { g.a++; g.i = 0; end = A; } Game.save();
    if (end) { if (end.town && end.town !== 'lua') await Liga.towned(end.town); else if (end.id === 'golpe') { World.light = Story.light(); World.snapLight(); } Snd.play('win'); const nx = ARCS[g.a]; UI.hush(); await UI.card(end.title, nx ? 'Fim desta parte' : 'FIM', nx ? `A seguir: ${nx.title}` : `Todos os relógios andam. **${s.team}** jogou ${s.played} partidas e fez ${Object.keys(s.fr).length} amizades. Obrigado por jogar!`); } if (Game.mode === 'world') { refresh(); if (!end && here()) UI.toast(sub(cur().goal), 't_quest', 2600); }
  }
  return { ARCS, mend, on, cur, here, done, free, stopped, cast, items, took, bucket, goal, marks, chapter, talk, refresh, arc, state: st8, whoOf };
})();
