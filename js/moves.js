// Every movement of the game, as poses of the skeleton in rig.js. Each function fills a pose from the state `a`:
//  t: seconds in the move, T: its length, k: t/T, sp: speed (0 stopped, .45 walking, 1 running, 1.4 turbo), ph: leg phase (turns),
//  mf/ms: direction of the movement seen from the character (forward / right), h: hand with the ball (1 right, -1 left), bp: bounce phase, tm: clock
const Moves = (() => {
  const S = Math.sin, C = Math.cos, PI = Math.PI;
  const fresh = () => ({ hip: [0, 0, 31], lf: 0, ls: 0, tw: 0, yaw: 0, hy: 0, ht: 0, hd: [0, 0], fr: [1, 6, 0, 0], fl: [-1, -6, 0, 0], hr: [2, 12, 21], hl: [2, -12, 21], er: null, el: null, shr: [0, 0], shl: [0, 0], rot: 0, sx: 1, sy: 1, kn: 0, ball: null });
  const hand = (P, h, v) => { if (h > 0) P.hr = [v[0], v[1], v[2]]; else P.hl = [v[0], -v[1], v[2]]; };          // hand of side h; v[1] is outwards
  const foot = (P, h, v) => { if (h > 0) P.fr = [v[0], v[1], v[2], v[3] || 0]; else P.fl = [v[0], -v[1], v[2], v[3] || 0]; };
  const lift = (P, h, u, f = 0) => { if (h > 0) P.shr = [f, u]; else P.shl = [f, u]; };
  const key = (k, ...f) => { // key(k, [t0, v0], [t1, v1], ...) eased interpolation of numbers or vectors
    if (k <= f[0][0]) return f[0][1]; for (let i = 1; i < f.length; i++) if (k <= f[i][0]) { const q = smooth((k - f[i - 1][0]) / (f[i][0] - f[i - 1][0])), A = f[i - 1][1], B = f[i][1]; return Array.isArray(A) ? A.map((v, j) => lerp(v, B[j], q)) : lerp(A, B, q); } return f[f.length - 1][1]; };
  const bounce = p => { const q = ((p % 1) + 1) % 1; return 1 - Math.abs(q * 2 - 1) ** 1.7; };                  // 0 in the hand, 1 on the floor

  // ----- legs shared by almost everything -----
  // A planted foot goes back exactly as much as the body goes ahead: match.js moves the phase by distance / stride(). reach in units, duty = share of the turn with the foot down
  const reach = (q, ms) => lerp(10, 21, q) * (1 - .36 * Math.min(1, Math.abs(ms || 0))), duty = q => lerp(.6, .4, q), stride = (sp, ms) => { const q = clamp(sp, .07, 1.4) / 1.4; return 2 * reach(q, ms) * .019 / duty(q); };
  function tilt(P, a) { // weight: leans into the first step and into the turn, sits back to brake
    const f = clamp(a.ax || 0, -1.2, 1.2), r = clamp(a.ay || 0, -1.2, 1.2); P.lf += f > 0 ? f * .26 : f * .36; P.ls += r * .3; if (f < -.25) { const b = -f - .25; P.hip[2] -= 5.5 * b; P.fr[0] += 8 * b; P.fl[0] += 8 * b; } else P.hip[2] -= 2 * Math.max(f, Math.abs(r));
  }
  function legs(P, a, crouch = 0, wide = 0) {
    const v = a.sp || 0; if (v < .07) { P.fr = [1.5, 6 + wide, 0, 0]; P.fl = [-1.5, -6 - wide, 0, 0]; P.hip = [0, 0, 31 - crouch + S((a.tm || 0) * 2.7) * .55]; return; }
    const q = clamp(v, 0, 1.4) / 1.4, mf = a.mf ?? 1, ms = a.ms || 0, A = reach(q, ms), L = lerp(3, 14, q) * (1 - .5 * Math.abs(ms)), st = duty(q);
    const one = (p, side) => { p = ((p % 1) + 1) % 1; let d, u = 0, pi = 0; if (p < st) { const k = p / st; d = lerp(A, -A, k); if (k > .72) { pi = -(k - .72) * 2.6; u = (k - .72) * 5; } else if (k < .2) pi = (.2 - k) * 1.8; } else { const k = (p - st) / (1 - st); d = lerp(-A, A, smooth(k)); u = S(PI * k) * L * (k < .5 ? 1.25 : 1); pi = lerp(-.95, .35, k); } return [d * mf, side * (6 + wide) + d * ms, u, pi * Math.abs(mf) * (mf < 0 ? -.4 : 1)]; };
    P.fr = one(a.ph, 1); P.fl = one(a.ph + .5, -1); P.hip = [0, 0, 31 - crouch - q * 2.4 + Math.abs(S(a.ph * TAU + .5)) * lerp(.8, 3, q)]; P.lf = (.04 + .3 * q * q) * mf; P.ls = .12 * q * ms; P.tw = C(a.ph * TAU) * .22 * q * mf;
  }
  const swing = (P, a) => { const q = clamp(a.sp || 0, 0, 1.4) / 1.4, w = C(a.ph * TAU), u = lerp(21, 36, q), r = lerp(5, 15, q); if ((a.sp || 0) < .07) { const b = S((a.tm || 0) * 2.7) * .5; P.hr = [2, 12, 21 + b]; P.hl = [2, -12, 21 + b]; return; } P.hr = [-w * r + 3 * q, 12.5, u + Math.max(0, -w) * 7 * q]; P.hl = [w * r + 3 * q, -12.5, u + Math.max(0, w) * 7 * q]; };
  const M = {};
  // ----- walking about -----
  M.livre = (P, a) => { legs(P, a); swing(P, a); };
  M.pronto = (P, a) => { legs(P, a, 4, 2); if ((a.sp || 0) < .07) { P.lf = .16; P.hr = [11, 11, 32]; P.hl = [11, -11, 32]; } else swing(P, a); };
  // ----- dribble: standing, walking and in turbo -----
  M.drible = (P, a) => {
    const v = clamp(a.sp || 0, 0, 1.4), h = a.h || 1, b = bounce(a.bp || 0); legs(P, a, v < .07 ? 6 : 2.5, v < .07 ? 3 : 0); if (v < .07) P.lf = .2;
    const f = lerp(11, 22, v / 1.4), s = lerp(14.5, 12.5, v / 1.4), top = lerp(31, 36, v / 1.4), u = lerp(top, 5, b); P.ball = [f, s * h, u];
    hand(P, h, [f - 1, s - .5, Math.max(u + 6, lerp(top + 5, 27, b))]); P.tw += h * .14;
    if (v < .5) hand(P, -h, [12, 12, 35]); else { const w = C(a.ph * TAU) * h; hand(P, -h, [3 + w * 13, 13, 35 + Math.max(0, w) * 6]); }
  };
  M.segura = (P, a) => { legs(P, a, 4, 2); P.lf += .1; P.ball = [13, 0, 40]; P.hr = [12, 7, 39]; P.hl = [12, -7, 39]; };
  // ----- dribble moves -----
  M.cruza = (P, a) => { // crossover: low V in front of the body
    const k = a.k, h = a.h || 1; P.hip = [0, h * 5 * C(k * PI), 24]; P.lf = .34; P.ls = .26 * h * -C(k * PI) * -1 * (k < .5 ? 1 : -1) * .7; P.fr = [3, 14, k > .5 && h > 0 ? 3 : 0, 0]; P.fl = [3, -14, k > .5 && h < 0 ? 3 : 0, 0];
    const s = lerp(17, -17, smooth(k)) * h, u = 30 - S(k * PI) * 25; P.ball = [15, s, u]; hand(P, h, k < .4 ? [15, 15 * (1 - k), u + 6] : [13, 9, 30]); hand(P, -h, k > .5 ? [15, -s * h - 1, u + 6] : [13, 14, 33]); P.ht = -h * .1 * C(k * PI); P.tw = h * .35 * C(k * PI);
  };
  M.pernas = (P, a) => { // between the legs
    const k = a.k, h = a.h || 1; P.hip = [0, 0, 22.5]; P.lf = .4; foot(P, -h, [15, 6, 0]); foot(P, h, [-14, 7, 0, -.35]); const s = lerp(15, -15, smooth(k)) * h, u = 27 - S(k * PI) * 23; P.ball = [1, s, u];
    hand(P, h, k < .45 ? [3, 14 - k * 14, u + 6] : [6, 13, 30]); hand(P, -h, k > .5 ? [3, -s * h, u + 6] : [8, 15, 27]); P.tw = h * .3 * C(k * PI);
  };
  M.costas = (P, a) => { // behind the back
    const k = a.k, h = a.h || 1; legs(P, { ...a, sp: 1.1 }, 5, 3); P.lf = .1; const an = k * PI, s = C(an) * 16 * h, f = 6 - S(an) * 21, u = 25 - S(an) * 10; P.ball = [f, s, u];
    hand(P, h, k < .55 ? [f + 2, C(an) * 15, u + 5] : [-6, 11, 26]); hand(P, -h, k > .55 ? [f + 2, -C(an) * 15, u + 4] : [8, 14, 34]); P.tw = h * .5 * S(an); P.hy = 0;
  };
  M.giro = (P, a) => { const k = a.k, h = a.h || 1; legs(P, { ...a, sp: .75 }, 6, 3); P.yaw = -h * TAU * smooth(k); P.lf = .16; const u = 26 - Math.abs(S(k * TAU)) * 8; P.ball = [10, 12 * h, u]; hand(P, h, [10, 12, u + 6]); hand(P, -h, [11, 11, 38]); P.ht = h * .12; };
  M.recuo = (P, a) => { // step back
    const k = a.k, h = a.h || 1; P.hip = [-S(k * PI) * 4, 0, key(k, [0, 24], [.45, 32], [1, 25])]; P.lf = key(k, [0, .4], [.4, -.14], [1, .06]); foot(P, h, key(k, [0, [10, 7, 0, 0]], [.45, [16, 7, 7, .5]], [1, [3, 7, 0, 0]])); foot(P, -h, key(k, [0, [-6, 7, 0, 0]], [.45, [-12, 7, 5, -.5]], [1, [-3, 8, 0, 0]]));
    P.ball = key(k, [0, [14, 14 * h, 16]], [.4, [12, 8 * h, 34]], [1, [13, 2 * h, 42]]); const b = P.ball; hand(P, h, [b[0], b[1] * h + 4, b[2]]); hand(P, -h, k > .4 ? [b[0], -b[1] * h + 6, b[2] - 1] : [10, 14, 36]);
  };
  M.hesita = (P, a) => { const k = a.k, h = a.h || 1; P.hip = [0, 0, key(k, [0, 25], [.4, 33], [1, 25])]; P.lf = key(k, [0, .3], [.4, -.05], [1, .34]); P.fr = [6, 8, 0, 0]; P.fl = [-7, -8, 0, 0]; const u = key(k, [0, 20], [.45, 40], [1, 16]); P.ball = [13, 14 * h, u]; hand(P, h, [13, 14, u + 6]); hand(P, -h, [13, 13, key(k, [0, 34], [.4, 48], [1, 34])]); P.hd = [0, key(k, [0, 0], [.4, 2], [1, 0])]; };
  // ----- shooting -----
  const twoHands = (P, h, b, low = 3) => { P.ball = b; hand(P, h, [b[0] - 4, b[1] * h + 2.5, b[2] - 7]); hand(P, -h, [b[0] - 1, -b[1] * h + 7.5, b[2] - low]); };
  M.finta = (P, a) => { const k = a.k, h = a.h || 1; P.hip = [0, 0, key(k, [0, 25], [.4, 32.5], [1, 25])]; P.lf = key(k, [0, .22], [.4, -.02], [1, .24]); P.fr = [3, 7, k > .2 && k < .6 ? 1.5 : 0, k > .2 && k < .6 ? -.3 : 0]; P.fl = [-3, -7, 0, 0]; twoHands(P, h, key(k, [0, [13, 3 * h, 38]], [.4, [12, 3 * h, 109]], [.55, [12, 3 * h, 109]], [1, [14, 6 * h, 34]])); if (P.ball[2] > 70) { lift(P, 1, 4); lift(P, -1, 4); } };
  M.arremesso = (P, a) => { // gather (g < 1), rise, release (rel) and follow-through. fade: leaning back
    const h = a.h || 1, g = clamp(a.g ?? 1, 0, 1), fa = a.fade || 0, up = clamp((a.air || 0) * 5, 0, 1);
    P.hip = [0, 0, lerp(lerp(29, 23.5, g), 32, up)]; P.lf = lerp(lerp(.12, .24, g), -.02 - .3 * fa, up); const tuck = up * (a.rel ? .5 : 1); foot(P, h, [2 - 5 * tuck + fa * 9, 5.5, 1 * tuck, -.75 * up]); foot(P, -h, [-3 - 6 * tuck + fa * 12, 5.5, 3 * tuck, -.8 * up]);
    if (!a.rel) { twoHands(P, h, key(up, [0, [13, 4 * h, lerp(34, 46, g)]], [.35, [13, 4 * h, 74]], [1, [9, 4 * h, 115]])); if (P.ball[2] > 60) { lift(P, 1, 6 * up); lift(P, -1, 6 * up); } P.ht = -.07 * up; }
    else { const r = clamp(a.rt / .16, 0, 1), d = clamp((a.rt - .3) / .25, 0, 1); hand(P, h, key(d, [0, [lerp(8, 20, r), 4, lerp(110, 111, r) - r * 2]], [1, [12, 9, 60]])); hand(P, -h, key(d, [0, [lerp(8, 13, r), lerp(7, 15, r), lerp(106, 92, r)]], [1, [8, 12, 40]])); lift(P, 1, 6 * (1 - d)); lift(P, -1, 5 * (1 - d)); P.ht = -.06; }
  };
  M.bandeja = (P, a) => { // layup: knee of the ball side goes up, one hand reaches
    const k = a.k, h = a.h || 1, e = key(k, [0, 0], [.35, 1], [.8, 1], [1, .3]); P.hip = [0, 0, 32]; P.lf = lerp(.3, -.06, e); foot(P, h, [lerp(4, 9, e), 6, lerp(3, 19, e), -.5]); foot(P, -h, [lerp(-10, -5, e), 5, 0, -.9 * e]);
    const b = key(k, [0, [14, 6 * h, 40]], [.4, [18, 8 * h, 90]], [.62, [22, 7 * h, 116]]); if (!a.rel) { P.ball = b; hand(P, h, [b[0] - 2, b[1] * h + 1, b[2] - 8]); hand(P, -h, k < .35 ? [b[0], 6 - b[1] * h * .3, b[2] - 3] : [12, 13, 52]); } else { hand(P, h, [23, 7, 109]); hand(P, -h, [9, 14, 48]); } lift(P, h, 7 * e); P.ht = -.1 * e;
  };
  M.reversa = (P, a) => { M.bandeja(P, a); const h = a.h || 1, q = smooth(clamp((a.k - .25) / .5, 0, 1)); P.yaw = -h * PI * .8 * q; if (P.ball) P.ball = [lerp(P.ball[0], -6, q), P.ball[1], P.ball[2]]; hand(P, h, P.ball ? [P.ball[0], P.ball[1] * h + 1, P.ball[2] - 8] : [-8, 8, 109]); };
  M.gancho = (P, a) => { // hook shot: sideways, the arm draws an arc over the head
    const h = a.h || 1, k = a.k, up = clamp((a.air || 0) * 5, 0, 1); P.yaw = h * 1.15 * smooth(k * 3); P.hip = [0, 0, lerp(26, 32, up)]; P.ls = -.12 * h * up; foot(P, h, [6 * up, 7, 15 * up, -.5]); foot(P, -h, [-1, 5, 0, -.7 * up]); hand(P, -h, [10, 17, 50]);
    const an = key(k, [.05, -.5], [.55, 1.45], [.7, 1.75]), R = 47; if (!a.rel) { P.ball = [2, (6 + C(an) * R * .62) * h, 52 + S(an) * R * 1.3]; hand(P, h, [2, 5 + C(an) * R * .55, 45 + S(an) * R * 1.3]); } else hand(P, h, [4, -4, 108]); lift(P, h, 6 * up);
  };
  // ----- dunks: k 0..1 is the flight, the ball meets the rim at .7 -----
  const fly = (P, k, h, split) => { P.hip = [0, 0, 32]; const o = key(k, [0, 0], [.3, 1], [.7, 1], [1, .5]); if (split) { foot(P, -h, [lerp(4, 17, o), 6, lerp(2, 13, o), -.2]); foot(P, h, [lerp(-8, -17, o), 6, lerp(0, 9, o), -1.1]); } else { foot(P, h, [lerp(0, -9, o), 6, lerp(0, 14, o), -1]); foot(P, -h, [lerp(-6, -13, o), 6, lerp(0, 11, o), -1.1]); } return o; };
  M.crava1 = (P, a) => { const h = a.h || 1, k = a.k, o = fly(P, k, h); P.lf = key(k, [0, .2], [.45, -.2], [.72, .3], [1, .2]); const b = key(k, [0, [12, 8 * h, 40]], [.3, [2, 12 * h, 98]], [.5, [-13, 12 * h, 110]], [.7, [24, 5 * h, 102]]); if (!a.rel) P.ball = b; const v = a.rel ? [21, 5, key(k, [.7, 92], [.85, 72], [1, 66])] : [b[0] - 1, b[1] * h, b[2] - 7]; hand(P, h, v); hand(P, -h, [9, 15, lerp(38, 54, o)]); lift(P, h, 8 * o); P.ht = key(k, [0, 0], [.5, -.16], [.75, .1]); };
  M.crava2 = (P, a) => { const h = a.h || 1, k = a.k, o = fly(P, k, h); P.lf = key(k, [0, .22], [.45, -.26], [.72, .34], [1, .22]); const b = key(k, [0, [13, 0, 40]], [.3, [9, 0, 100]], [.5, [-10, 0, 114]], [.7, [24, 0, 102]]); if (!a.rel) P.ball = b; const v = a.rel ? [21, 0, key(k, [.7, 92], [.85, 74], [1, 68])] : b; P.hr = [v[0] - 2, v[1] + 6.5, v[2] - 3]; P.hl = [v[0] - 2, v[1] - 6.5, v[2] - 3]; lift(P, 1, 8 * o); lift(P, -1, 8 * o); P.ht = key(k, [0, 0], [.5, -.16], [.75, .12]); };
  M.moinho = (P, a) => { // windmill
    const h = a.h || 1, k = a.k, o = fly(P, k, h, true); P.lf = key(k, [0, .2], [.5, -.12], [.72, .3]); const an = key(k, [0, .1], [.12, -.9], [.7, -5.6]), R = 46; if (!a.rel) { P.ball = [C(an) * R * .8, 13 * h, 56 + S(an) * R * 1.2]; hand(P, h, [C(an) * R * .72, 12, 50 + S(an) * R * 1.16]); } else hand(P, h, [21, 6, key(k, [.7, 92], [.9, 68])]); hand(P, -h, [10, 15, 50]); lift(P, h, 6 * o); };
  M.giro360 = (P, a) => { M.crava2(P, a); P.yaw = -(a.h || 1) * TAU * smooth(clamp(a.k / .62, 0, 1)); };
  M.voo = (P, a) => { // the long glide with the ball held high
    const h = a.h || 1, k = a.k, o = fly(P, k, h, true); P.lf = key(k, [0, .25], [.4, .05], [.75, .3]); const b = key(k, [0, [12, 8 * h, 42]], [.25, [15, 11 * h, 110]], [.55, [13, 11 * h, 119]], [.7, [24, 6 * h, 102]]); if (!a.rel) P.ball = b; hand(P, h, a.rel ? [21, 6, key(k, [.7, 92], [.9, 68])] : [b[0] - 1, b[1] * h, b[2] - 8]); hand(P, -h, [-4, 21, 48]); lift(P, h, 9 * o); };
  M.aereo = (P, a) => { // alley-oop: hands go up empty, meet the ball, then slam
    const h = a.h || 1, k = a.k, o = fly(P, k, h); P.lf = key(k, [0, .1], [.5, -.18], [.74, .32]); const b = key(k, [0, [10, 0, 60]], [.35, [8, 0, 112]], [.55, [-5, 0, 115]], [.7, [24, 0, 102]]); if (!a.rel && a.has) P.ball = b; const v = a.rel ? [21, 0, key(k, [.7, 92], [.9, 70])] : b; P.hr = [v[0] - 2, 6.5, v[2] - 3]; P.hl = [v[0] - 2, -6.5, v[2] - 3]; lift(P, 1, 8 * o); lift(P, -1, 8 * o); };
  M.pendura = (P, a) => { const w = S(a.t * 9) * Math.exp(-a.t * 1.6) * .42; P.hip = [-8 - w * 14, 0, 34]; P.lf = .2 + w * .5; P.fr = [-14 - w * 34, 6, 6 + Math.abs(w) * 12, -1.1]; P.fl = [-18 - w * 40, -6, 9 + Math.abs(w) * 12, -1.2]; P.hr = [15, 5, 92]; P.hl = a.one ? [0, -15, 44] : [15, -5, 92]; lift(P, 1, 9); if (!a.one) lift(P, -1, 9); P.ht = -.05; };
  // ----- passing and catching -----
  const push = (P, a, from, to, sp) => { const k = a.k, q = smooth(clamp(k / .4, 0, 1)); legs(P, a, 5, 3); P.lf = lerp(.06, .3, q); const v = from.map((x, i) => lerp(x, to[i], q)); if (!a.rel) P.ball = v; P.hr = [v[0] - 2, sp + v[1], v[2] - 1]; P.hl = [v[0] - 2, -sp + v[1], v[2] - 1]; };
  M.passe = (P, a) => push(P, a, [11, 0, 43], [28, 0, 45], 6);
  M.picado = (P, a) => push(P, a, [11, 0, 40], [25, 0, 27], 6);
  M.alto = (P, a) => { push(P, a, [-2, 0, 112], [24, 0, 104], 7); lift(P, 1, 7); lift(P, -1, 7); };
  M.semolhar = (P, a) => { M.passe(P, a); P.hy = (a.h || 1) * 1.35; const k = smooth(clamp(a.k / .4, 0, 1)); hand(P, a.h || 1, [lerp(8, 26, k), lerp(8, 10, k), 40]); hand(P, -(a.h || 1), [8, 13, 34]); };
  M.pega = (P, a) => { legs(P, a, 4, 2); const k = smooth(clamp(a.k * 2, 0, 1)), f = lerp(19, 12, k); P.hr = [f, 6.5, 44]; P.hl = [f, -6.5, 44]; if (a.has) P.ball = [f + 2, 0, 44]; };
  M.pede = (P, a) => { legs(P, a, 2, 1); swing(P, a); const h = a.h || 1; hand(P, h, [8 + S(a.tm * 12) * 3, 9, 106 + S(a.tm * 12) * 4]); lift(P, h, 7); };
  // ----- moves of the new cities -----
  M.deslize = (P, a) => { // slide: a long low side step, the ball sweeps across the floor
    const k = a.k, h = a.h || 1, q = key(k, [0, 0], [.45, 1], [1, .25]), b = smooth(k); P.hip = [2, -h * 9 * q, key(k, [0, 26], [.4, 17], [1, 25])]; P.lf = .42; P.ls = h * .34 * q; foot(P, -h, [5, lerp(8, 25, q), k < .3 ? S(k / .3 * PI) * 5 : 0, 0]); foot(P, h, [-6, lerp(8, 17, q), 0, -.5 * q]);
    const s = lerp(17, -22, b) * h, u = 26 - S(clamp(k * 1.15, 0, 1) * PI) * 22; P.ball = [13, s, u]; hand(P, h, k < .4 ? [13, 15 * (1 - k), u + 6] : [8, 20, 32]); hand(P, -h, k > .4 ? [13, Math.max(8, -s * h), u + 6] : [11, 17, 27]); P.tw = -h * .3 * q; P.ht = h * .12 * q;
  };
  M.trovao = (P, a) => { // thunder: ball from the knees to behind the head, then everything comes down
    const h = a.h || 1, k = a.k, o = fly(P, k, h), f = key(k, [0, 1], [.2, 1], [.42, 0]); P.hip = [0, 0, 32 - 6 * f]; P.lf = key(k, [0, .62], [.2, .5], [.48, -.42], [.72, .62], [1, .3]); if (k > .3) { P.fr = [lerp(-9, 13, clamp((k - .55) / .15, 0, 1)), 11, 17 * o, -.8]; P.fl = [lerp(-13, 11, clamp((k - .55) / .15, 0, 1)), -11, 15 * o, -.8]; }
    const b = key(k, [0, [13, 0, 22]], [.18, [12, 0, 20]], [.36, [10, 0, 98]], [.52, [-17, 0, 106]], [.7, [25, 0, 101]]); if (!a.rel) P.ball = b; const v = a.rel ? [20, 0, key(k, [.7, 90], [.82, 58], [1, 50])] : b; P.hr = [v[0] - 2, 7, v[2] - 3]; P.hl = [v[0] - 2, -7, v[2] - 3]; lift(P, 1, 9 * o); lift(P, -1, 9 * o); P.ht = key(k, [0, .1], [.5, -.24], [.75, .2]);
  };
  M.corpo = (P, a) => { // with the ball: back to the marker, pushing. Without it: arms open, keeps the place
    const h = a.h || 1, w = S(a.tm * 9); legs(P, { ...a, sp: Math.min(a.sp || 0, .5), mf: a.has ? -(a.mf ?? 1) : a.mf, ms: a.has ? -(a.ms || 0) : a.ms }, 9, 9);
    if (a.has) { const b = bounce(a.bp || 0), u = lerp(27, 5, b); P.yaw = PI; P.lf = .3 - .06 * w; P.ball = [13, 15 * h, u]; hand(P, h, [12, 14, Math.max(u + 6, lerp(31, 24, b))]); hand(P, -h, [-3, 23, 40 + w * 2]); P.hy = -h * .7; }
    else { P.lf = -.12; P.hr = [-3, 26, 41 + w * 2]; P.hl = [-3, -26, 41 - w * 2]; P.ht = -.16; }
  };
  M.tabela = (P, a) => { push(P, a, [11, 0, 42], [27, 0, 43], 6); if (a.rel) { const h = a.h || 1, q = smooth(clamp((a.k - .4) / .35, 0, 1)); P.lf = .42; hand(P, h, [lerp(24, 20, q), lerp(7, 9, q), lerp(43, 98, q)]); lift(P, h, 6 * q); hand(P, -h, [lerp(24, -6, q), 12, lerp(43, 32, q)]); } }; // gives and asks for it back up high
  M.flutua = (P, a) => { // floater: jumps off one foot and pushes the ball up with an open hand
    const h = a.h || 1, up = clamp((a.air || 0) * 6, 0, 1), k = a.k; P.hip = [0, 0, lerp(26, 33, up)]; P.lf = lerp(.24, -.1, up); foot(P, h, [lerp(3, 11, up), 6, 20 * up, -.35 * up]); foot(P, -h, [lerp(-5, -4, up), 5, 0, -.95 * up]); const b = key(k, [0, [12, 7 * h, 42]], [.2, [10, 9 * h, 88]], [.34, [12, 7 * h, 121]]);
    if (!a.rel) { P.ball = b; hand(P, h, [b[0] - 1, b[1] * h, b[2] - 8]); hand(P, -h, [11, 11, lerp(40, 60, up)]); } else { const d = clamp((a.rt - .22) / .2, 0, 1); hand(P, h, [lerp(14, 11, d), 6, lerp(114, 58, d)]); hand(P, -h, [8, 15, lerp(56, 38, d)]); lift(P, h, 8 * (1 - d)); } if (!a.rel) lift(P, h, 8 * up); P.ht = -.12 * up;
  };
  M.eurostep = (P, a) => { // one wide step to a side, one to the other, and up
    const k = a.k, h = a.h || 1, d = (a.sd || 1); if (k >= .52) { M.bandeja(P, { ...a, k: (k - .52) / .48 }); return; } const one = k < .26, q = one ? k / .26 : (k - .26) / .26, e = S(q * PI), w = one ? d : -d; P.hip = [2, w * 6 * e, 26 - 3 * e]; P.lf = .3; P.ls = w * .42 * smooth(q * 1.6); foot(P, w, [lerp(-6, 13, smooth(q)), 6 + 13 * e, 7 * e, .2]); foot(P, -w, [lerp(12, -14, q), 7, 0, -.7 * q]);
    const s = one ? lerp(6 * h, 15 * d, smooth(q)) : lerp(15 * d, -15 * d, smooth(q)), u = 44 + e * 16; P.ball = [13, s, u]; P.hr = [12, s + 6, u - 1]; P.hl = [12, s - 6, u - 1]; P.tw = w * .3 * e; P.ht = -w * .15;
  };
  M.suspenso = (P, a) => { // double clutch: shows the ball, hides it at the waist and finishes with the other hand. a.c: progress of the change
    const h = a.h || 1, c = clamp(a.c || 0, 0, 1); P.hip = [0, 0, 32]; P.lf = key(c, [0, -.04], [.45, .34], [1, -.1]); P.ls = -h * .22 * S(c * PI); P.fr = [lerp(9, 2, c), 7, 15 + 8 * S(c * PI), -.9]; P.fl = [lerp(2, 9, c), -7, 15 + 8 * S(c * PI), -.9]; const b = key(c, [0, [20, 8 * h, 108]], [.45, [14, 0, 50]], [1, [20, -10 * h, 114]]);
    if (!a.rel) { P.ball = b; if (c < .5) { hand(P, h, [b[0] - 2, b[1] * h + 2, b[2] - 6]); hand(P, -h, [b[0], 6, Math.min(b[2], 60)]); } else { hand(P, -h, [b[0] - 2, -b[1] * h + 1, b[2] - 8]); hand(P, h, [10, 15, 50]); } } else { hand(P, -h, [23, 8, 109]); hand(P, h, [8, 16, 46]); } lift(P, c < .5 ? h : -h, 7); P.yaw = -h * .5 * smooth(c); P.ht = -.12;
  };
  M.fadeaway3 = (P, a) => { // hops back with the ball coming to the chest
    const k = a.k, h = a.h || 1, q = S(clamp(k, 0, 1) * PI); P.hip = [-3 * q, 0, key(k, [0, 23], [.4, 33], [1, 25])]; P.lf = key(k, [0, .42], [.35, -.3], [1, .12]); foot(P, h, [lerp(12, 3, k) + 7 * q, 7, 15 * q, .5 * q]); foot(P, -h, [lerp(-9, -3, k) - 2 * q, 7, 6 * q, -.8 * q]); const b = key(k, [0, [15, 14 * h, 14]], [.4, [14, 6 * h, 40]], [1, [13, 4 * h, 46]]); P.ball = b; hand(P, h, [b[0] - 1, b[1] * h + 4, b[2]]); hand(P, -h, k > .35 ? [b[0], -b[1] * h + 7, b[2] - 1] : [12, 17, 44]); P.ht = -.08 * q;
  };
  // ----- defence -----
  M.defesa = (P, a) => { legs(P, { ...a, sp: Math.min(a.sp || 0, .95) }, 9, 8); P.lf = .34; P.hr = [11, 23, 40 + S(a.tm * 7) * 2]; P.hl = [11, -23, 40 - S(a.tm * 7) * 2]; P.er = [-.3, .6, -1]; P.el = [-.3, .6, -1]; };
  M.contesta = (P, a) => { legs(P, a, 1, 4); P.lf = .04; P.hr = [12, 9, 110]; P.hl = [10, -11, 105 + S(a.tm * 14) * 2]; lift(P, 1, 6); lift(P, -1, 6); };
  M.roubo = (P, a) => { const h = a.h || 1, k = a.k; P.hip = [key(k, [0, 0], [.3, 7], [1, 2]), 0, key(k, [0, 26], [.3, 21], [1, 27])]; P.lf = key(k, [0, .3], [.3, .72], [1, .3]); foot(P, h, key(k, [0, [2, 9, 0, 0]], [.3, [21, 9, 0, .1]], [1, [6, 9, 0, 0]])); foot(P, -h, [-11, 9, 0, -.4]); hand(P, h, key(k, [0, [6, 16, 30]], [.22, [30, 14, 34]], [.45, [31, -12, 27]], [1, [10, 12, 32]])); hand(P, -h, [-4, 18, 38]); P.tw = -h * key(k, [0, -.2], [.4, .5], [1, 0]); };
  M.toco = (P, a) => { // block: one arm all the way up, then the swat
    const h = a.h || 1, up = clamp((a.air || 0) * 6, 0, 1), sw = a.hit ? clamp(a.ht2 / .14, 0, 1) : 0; P.hip = [0, 0, lerp(23, 32, up)]; P.lf = lerp(.3, .02, up) + sw * .3; foot(P, h, [-2 - 5 * up, 6, 2 * up, -.85 * up]); foot(P, -h, [2 - 11 * up, 6, 8 * up, -.9 * up]); hand(P, h, [lerp(lerp(8, 11, up), 26, sw), lerp(7, 2, sw), lerp(lerp(30, 118, up), 84, sw)]); hand(P, -h, [8, 15, lerp(28, 56, up)]); lift(P, h, 9 * up); P.ht = -.08 * up; };
  M.rebote = (P, a) => { const up = clamp((a.air || 0) * 6, 0, 1); P.hip = [0, 0, lerp(23, 32, up)]; P.lf = lerp(.24, 0, up); P.fr = [-3 * up, 7, 3 * up, -.8 * up]; P.fl = [-9 * up, -7, 7 * up, -.9 * up]; const u = lerp(36, 115, up); P.hr = [8, 7, u]; P.hl = [8, -7, u]; if (a.has) { P.ball = [9, 0, lerp(113, 44, clamp(a.hk || 0, 0, 1))]; P.hr = [8, 7, P.ball[2] - 1]; P.hl = [8, -7, P.ball[2] - 1]; } lift(P, 1, 8 * up); lift(P, -1, 8 * up); P.ht = -.1 * up; };
  // ----- losing balance -----
  M.tropeca = (P, a) => { const k = a.k, w = S(k * PI * 5) * (1 - k); legs(P, { ...a, sp: .5, ph: a.t * 3 }, 5, 4); P.lf = -.2 + w * .5; P.ls = w * .5; P.hr = [6 - w * 16, 19, 48 + w * 22]; P.hl = [6 + w * 16, -19, 48 - w * 22]; P.ht = w * .25; };
  M.queda = (P, a) => { // ankles broken: legs cross, falls sitting, stays, gets up
    const t = a.t, T = a.T || 1.3, f = smooth(clamp(t / .28, 0, 1)), up = smooth(clamp((t - (T - .3)) / .3, 0, 1)), q = f * (1 - up); P.hip = [-9 * q, 0, lerp(28, 9.5, q)]; P.lf = lerp(.2, -.42, q); P.fr = [lerp(5, 21, q), lerp(-3, 8, q), S(f * PI) * 14 * (1 - up), .5 * q]; P.fl = [lerp(-4, 19, q), lerp(4, -9, q), S(f * PI) * 9 * (1 - up), .5 * q]; P.hr = [lerp(6, -19, q), lerp(20, 13, q), lerp(54, 3, q)]; P.hl = [lerp(-4, -19, q), lerp(-20, -13, q), lerp(60, 3, q)]; P.er = P.el = [-1, .3, .2]; P.ht = S(t * 11) * .1 * q; P.hd = [-2 * q, 0]; };
  M.poster = (P, a) => { // knocked down by a dunk
    const t = a.t, T = a.T || 1.5, f = smooth(clamp(t / .36, 0, 1)), up = smooth(clamp((t - (T - .35)) / .35, 0, 1)), q = f * (1 - up); P.rot = 0; P.hip = [-6 * q, 0, lerp(28, 6.5, q)]; P.lf = lerp(0, -1.32, q); P.fr = [lerp(4, 25, q), 8, lerp(0, 7 + S(t * 9) * 2, q), .9 * q]; P.fl = [lerp(-3, 23, q), -8, lerp(0, 3, q), .8 * q]; P.hr = [lerp(4, -24, q), 24, lerp(50, 5, q)]; P.hl = [lerp(4, -24, q), -24, lerp(50, 5, q)]; P.hd = [-7 * q, -3 * q]; };
  M.cansado = (P, a) => { P.hip = [-5, 0, 27]; P.lf = .78 + S(a.tm * 5) * .03; P.fr = [2, 9, 0, 0]; P.fl = [0, -9, 0, 0]; P.hr = [9, 10, 17]; P.hl = [9, -10, 17]; P.hd = [2, -2 + S(a.tm * 5) * .8]; P.ht = .1; };
  M.triste = (P, a) => { legs(P, a, 1.5); P.lf += .24; P.hr = [6, 9, 19]; P.hl = [6, -9, 19]; P.shr = P.shl = [2, -2]; P.hd = [3, -3]; P.ht = .16; };
  M.gelado = (P) => { P.hip = [0, 0, 27]; P.lf = .2; P.fr = [8, 7, 0, 0]; P.fl = [-7, -7, 0, 0]; P.hr = [12, 15, 44]; P.hl = [6, -16, 50]; };
  // ----- celebrations -----
  M.soco = (P, a) => { const h = a.h || 1, j = Math.abs(S(a.t * 7)); P.hip = [0, 0, 31 + j]; P.fr = [2, 7, j * 6, -.4 * j]; P.fl = [-2, -7, j * 6, -.4 * j]; hand(P, h, [10, 13, 106 + j * 6]); lift(P, h, 6); hand(P, -h, [7, 14, 42]); P.ht = -.06; };
  M.bracos = (P, a) => { const j = Math.abs(S(a.t * 8)); P.hip = [0, 0, 30 + j * 2]; P.fr = [0, 8, j * 5, 0]; P.fl = [0, -8, j * 5, 0]; P.hr = [2, 30, 84 + j * 6]; P.hl = [2, -30, 84 + j * 6]; lift(P, 1, 5); lift(P, -1, 5); };
  M.muque = (P, a) => { const q = smooth(a.t * 5), b = S(a.t * 9) * 1.5; P.hip = [0, 0, 28]; P.fr = [0, 11, 0, 0]; P.fl = [0, -11, 0, 0]; P.hr = [6, lerp(12, 24, q), lerp(24, 72 + b, q)]; P.hl = [6, -lerp(12, 24, q), lerp(24, 72 + b, q)]; P.er = P.el = [0, 1, -.35]; P.ls = S(a.t * 4.5) * .1; P.ht = S(a.t * 4.5) * .1; };
  M.tres = (P, a) => { const q = smooth(a.t * 5); legs(P, a, 1, 1); P.hr = [lerp(4, 22, q), lerp(12, 13, q), lerp(24, 70, q)]; P.hl = [lerp(4, 22, q), -lerp(12, 13, q), lerp(24, 70, q)]; P.er = P.el = [.2, 1, .2]; P.lf = -.06; P.ht = S(a.t * 5) * .07; };
  M.dorme = (P, a) => { const q = smooth(a.t * 4); P.hip = [0, 0, 30]; P.hr = [10, 21, lerp(24, 56, q)]; P.hl = [12, 15 * q - 12 * (1 - q), lerp(24, 54, q)]; P.er = [0, 1, -.6]; P.ht = .3 * q; P.ls = .08 * q; P.hd = [0, -1.5 * q + S(a.t * 3)]; };
  M.danca = (P, a) => { const w = S(a.t * 8), v = C(a.t * 8); P.hip = [0, w * 5, 27 + Math.abs(v) * 3]; P.ls = w * .24; P.fr = [2, 9, Math.max(0, w) * 6, 0]; P.fl = [2, -9, Math.max(0, -w) * 6, 0]; P.hr = [12, 14 + w * 6, 50 + w * 22]; P.hl = [12, -14 + w * 6, 50 - w * 22]; P.ht = w * .16; P.tw = w * .3; };
  M.aviao = (P, a) => { legs(P, { ...a, sp: Math.max(.9, a.sp || 0), ph: a.t * 2.4, mf: 1, ms: 0 }); const w = S(a.t * 5) * .28; P.ls = w; P.hr = [0, 31, 48 - w * 34]; P.hl = [0, -31, 48 + w * 34]; };
  M.frio = (P, a) => { const q = smooth(a.t * 5), r = S(a.t * 16) * 1.3; P.hip = [0, 0, 29]; P.hr = [14 + r, lerp(12, -5, q), lerp(24, 44, q)]; P.hl = [15, lerp(-12, -4, q), lerp(24, 36, q)]; P.ht = .06; P.ls = -.06; };
  M.cruzados = (P, a) => { const q = smooth(a.t * 5), n = Math.max(0, S(a.t * 6)); P.fr = [1, 9, 0, 0]; P.fl = [-1, -9, 0, 0]; P.hr = [12, lerp(12, -8, q), lerp(22, 40, q)]; P.hl = [13, -lerp(12, -8, q), lerp(22, 38, q)]; P.er = P.el = [.2, 1, -.7]; P.hd = [n * 1.5, -n * 1.5]; P.ht = n * .06; };
  M.toca = (P, a) => { const h = a.h || 1, k = a.k, q = S(clamp(k, 0, 1) * PI); P.hip = [0, 0, 31 + q * 2]; P.fr = [3 + q * 5, 6, 0, 0]; P.fl = [-3, -6, q * 2, -.4 * q]; hand(P, h, [lerp(5, 24, q), 10, lerp(26, 82, q)]); lift(P, h, 6 * q); P.lf = .12 * q; };
  M.mortal = (P, a) => { const k = smooth(clamp(a.t / .8, 0, 1)); P.rot = -TAU * k; const q = S(k * PI); P.hip = [0, 0, 31 + q * 34]; P.fr = [6 * q, 6, q * 48, 0]; P.fl = [4 * q, -6, q * 46, 0]; P.hr = [10, 11, 34 + q * 28]; P.hl = [10, -11, 34 + q * 28]; };
  // ----- life in the village -----
  M.acena = (P, a) => { legs(P, a); swing(P, a); P.hr = [6, 22 + S(a.tm * 11) * 5, 80]; lift(P, 1, 5); P.er = [0, 1, -.3]; P.ht = S(a.tm * 5) * .05; };
  M.fala = (P, a) => { legs(P, a); const w = S(a.tm * 5), v = S(a.tm * 3.1 + 1); P.hr = [12 + w * 3, 13, 38 + w * 7]; P.hl = v > .2 ? [12, -13, 36 + v * 8] : [3, -12, 22]; P.ht = S(a.tm * 4) * .05; P.hd = [0, Math.abs(S(a.tm * 6)) * .8]; };
  M.pensa = (P, a) => { legs(P, a); P.hr = [17, 3, 51]; P.er = [.2, .5, -1]; P.hl = [12, 4, 34]; P.el = [.2, 1, -.6]; P.ht = .12; P.hd = [0, S(a.tm * 1.6)]; };
  M.senta = (P, a) => { P.hip = [-3, 0, 17]; P.lf = .06 + S(a.tm * 2) * .02; P.fr = [12, 6, 0, 0]; P.fl = [13, -6, 0, 0]; P.hr = [11, 8, 21]; P.hl = [11, -8, 21]; };
  M.dedo = (P, a) => { legs(P, a); swing(P, a); const h = a.h || 1, w = S(a.tm * 3) * 1.4; hand(P, h, [13 + w, 13, 58]); P.ball = [13 + w * 1.3, 13 * h, 72]; P.spin = 1; P.ht = h * .07; };
  M.braco = (P, a) => { legs(P, a); swing(P, a); const h = a.h || 1; P.ball = [3, 14 * h, 33]; hand(P, h, [9, 17, 28]); };
  M.oferece = (P, a) => { legs(P, a); const q = smooth(clamp((a.t ?? 1) * 4, 0, 1)); P.hr = [lerp(4, 22, q), 6, lerp(24, 42, q)]; P.hl = [lerp(4, 22, q), -6, lerp(24, 42, q)]; P.lf = .1; };
  M.susto = (P, a) => { const j = Math.max(0, S(clamp((a.t ?? 0) * 6, 0, PI))); P.hip = [-2, 0, 31]; P.fr = [2, 7, j * 5, 0]; P.fl = [-2, -7, j * 5, 0]; P.hr = [10, 20, 60]; P.hl = [10, -20, 60]; P.lf = -.14; P.hd = [0, j * 2]; };
  M.torce = (P, a) => { const j = Math.abs(S(a.tm * 6 + (a.of || 0))); P.hip = [0, 0, 30 + j]; P.fr = [0, 7, j * 6, 0]; P.fl = [0, -7, j * 6, 0]; P.hr = [6, 24, 66 + j * 22]; P.hl = [6, -24, 66 + j * 22]; };
  M.ri = (P, a) => { legs(P, a); const j = Math.abs(S(a.tm * 9)); P.hip[2] += j * 1.4; P.lf = -.08; P.hr = [13, 5, 34 + j]; P.hl = [13, -5, 33 + j]; P.ht = -.1; P.hd = [0, j]; };
  M.aponta = (P, a) => { legs(P, a); const q = smooth(clamp((a.t ?? 1) * 5, 0, 1)); P.hr = [lerp(4, 31, q), 7, lerp(24, 50, q)]; P.hl = [2, -14, 27]; P.lf = .08 * q; };

  const NUM = ['lf', 'ls', 'tw', 'yaw', 'hy', 'ht', 'rot', 'sx', 'sy', 'kn'], VEC = ['hip', 'hd', 'fr', 'fl', 'hr', 'hl', 'shr', 'shl'];
  function make(name, a) { const P = fresh(); (M[name] || M.livre)(P, a); if (a.ax || a.ay) tilt(P, a); return P; }
  // Between two poses; turns made by a move (yaw, rot) are not mixed.
  function blend(A, B, k) { if (!A || k >= 1) return B; for (const n of NUM) if (n !== 'yaw' && n !== 'rot') B[n] = lerp(A[n], B[n], k); for (const n of VEC) { const p = A[n], q = B[n]; for (let i = 0; i < q.length; i++) q[i] = lerp(p[i], q[i], k); } if (A.ball && B.ball) for (let i = 0; i < 3; i++) B.ball[i] = lerp(A.ball[i], B.ball[i], k); return B; }
  return { make, blend, list: M, bounce, stride };
})();
