// Small sequencer (same idea as Rally Pixel) plus the sounds of the court. Starts after the first touch or key.
const Snd = (() => {
  let ac, out, nb, track = null, step = 0, next = 0, muted = false;
  try { muted = localStorage.getItem('cesta-mute') === '1'; } catch (e) {}
  const T = {
    vila: { bpm: 98, sw: 1, lead: [72,0,0,76,0,79,76,0,74,0,72,0,69,0,0,0,72,0,0,76,0,81,79,0,76,0,74,0,72,0,0,0], bass: [48,0,0,48,0,0,55,0,45,0,0,45,0,0,52,0,41,0,0,41,0,0,48,0,43,0,0,43,0,55,47,0], drum: 'k-h-s-hkk-h-s-h-' },
    jogo: { bpm: 112, sw: 1, lead: [0,0,67,0,70,0,72,0,0,70,0,67,0,0,65,0,0,0,67,0,70,0,75,0,74,0,72,0,70,0,67,0], bass: [36,0,0,36,0,0,43,41,36,0,0,36,39,0,41,0,36,0,0,36,0,0,43,41,44,0,44,0,43,0,43,0], drum: 'k-hhs-hkk-hks-hh' },
    final: { bpm: 122, sw: 0, lead: [64,0,67,0,71,0,72,71,67,0,64,0,62,0,64,0,69,0,72,0,76,0,77,76,72,0,71,0,69,0,71,0], bass: [40,0,40,52,0,40,0,40,43,0,43,55,0,43,0,43,45,0,45,57,0,45,0,45,47,0,47,59,0,47,0,47], drum: 'k-hks-hhk-hks-hs' }
  };
  const hz = n => 440 * Math.pow(2, (n - 69) / 12), on = () => ac && ac.state === 'running';
  function tone(f, t, d, type, v, f2) { const o = ac.createOscillator(), g = ac.createGain(); o.type = type; o.frequency.setValueAtTime(f, t); if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + d); g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.0001, t + d); o.connect(g); g.connect(out); o.start(t); o.stop(t + d + .02); }
  function noise(t, f, d, v, q = 1, a = .002, type = 'bandpass') { const s = ac.createBufferSource(), b = ac.createBiquadFilter(), g = ac.createGain(); s.buffer = nb; b.type = type; b.frequency.value = f; b.Q.value = q; g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(v, t + a); g.gain.exponentialRampToValueAtTime(.0001, t + a + d); s.connect(b); b.connect(g); g.connect(out); s.start(t, Math.random()); s.stop(t + a + d + .02); }
  function init() {
    if (!ac) { const C = window.AudioContext || window.webkitAudioContext; if (!C) return; ac = new C(); out = ac.createGain(); out.gain.value = muted ? 0 : .5; out.connect(ac.destination); nb = ac.createBuffer(1, ac.sampleRate * 2, ac.sampleRate); const a = nb.getChannelData(0); for (let i = 0; i < a.length; i++) a[i] = Math.random() * 2 - 1; setInterval(tick, 60); }
    if (ac.state !== 'running') ac.resume().catch(() => {});
  }
  function tick() {
    if (!on() || !track || document.hidden) return; const S = T[track], sp = 60 / S.bpm / 4 * 1;
    if (next < ac.currentTime) next = ac.currentTime + .03;
    while (next < ac.currentTime + .2) {
      const i = step % 32, t = next + (S.sw && i % 2 ? sp * .22 : 0), d = S.drum[i % 16];
      if (S.lead[i]) { tone(hz(S.lead[i]), t, sp * 2.2, 'square', .035); if (track !== 'vila') tone(hz(S.lead[i] + 12), t, sp, 'square', .01); }
      if (S.bass[i]) tone(hz(S.bass[i]), t, sp * 1.8, 'triangle', .15);
      if (d === 'k') tone(120, t, .13, 'sine', .3, 42); if (d === 's') noise(t, 1900, .1, .09, .6); if (d === 'h') noise(t, 8000, .03, .025, 1);
      step++; next += sp;
    }
  }
  const fx = {
    dribble: v => tone(150, ac.currentTime, .07, 'sine', .22 * (v || 1), 70), step: () => noise(ac.currentTime, 500, .04, .02),
    pass: () => noise(ac.currentTime, 900, .1, .07), catch: () => tone(220, ac.currentTime, .05, 'triangle', .14, 120),
    shoot: () => tone(330, ac.currentTime, .12, 'triangle', .06, 520), green: () => [0, .06].forEach((d, i) => tone(i ? 1318 : 988, ac.currentTime + d, .16, 'square', .05)),
    swish: () => { noise(ac.currentTime, 3200, .28, .16, .7, .03); }, rim: () => { tone(620, ac.currentTime, .22, 'square', .05, 560); tone(935, ac.currentTime, .3, 'triangle', .1, 900); },
    dunk: () => { tone(90, ac.currentTime, .4, 'sine', .5, 35); noise(ac.currentTime, 400, .3, .3, .5); tone(520, ac.currentTime + .03, .5, 'triangle', .1, 490); },
    block: () => { noise(ac.currentTime, 700, .12, .35, .8); tone(170, ac.currentTime, .15, 'square', .08, 80); }, steal: () => { tone(500, ac.currentTime, .07, 'square', .05, 900); noise(ac.currentTime, 1500, .06, .1); },
    squeak: () => tone(1700 + Math.random() * 500, ac.currentTime, .06, 'sine', .035, 2500), fall: () => tone(300, ac.currentTime, .35, 'triangle', .14, 70),
    whistle: () => { for (let k = 0; k < 2; k++) { tone(2350, ac.currentTime + k * .14, .12, 'square', .03, 2420); } }, buzzer: () => { tone(155, ac.currentTime, .8, 'sawtooth', .12, 150); tone(157, ac.currentTime, .8, 'square', .06); },
    cheer: v => noise(ac.currentTime, 1100, 1.1, .1 * (v || 1), .35, .12), coin: () => { tone(988, ac.currentTime, .06, 'square', .05); tone(1318, ac.currentTime + .06, .2, 'square', .05); },
    ui: () => tone(660, ac.currentTime, .05, 'square', .035), ok: () => { tone(660, ac.currentTime, .06, 'square', .04); tone(880, ac.currentTime + .06, .1, 'square', .04); }, talk: () => tone(420 + Math.random() * 160, ac.currentTime, .03, 'square', .018),
    friend: () => [72, 76, 79, 84, 88].forEach((n, i) => tone(hz(n), ac.currentTime + i * .09, .25, 'square', .05)), win: () => [72, 76, 79, 84, 79, 84, 88].forEach((n, i) => tone(hz(n), ac.currentTime + i * .12, .28, 'square', .055)),
    lose: () => [67, 65, 63, 60].forEach((n, i) => tone(hz(n), ac.currentTime + i * .2, .3, 'triangle', .12)), fire: () => { noise(ac.currentTime, 600, .9, .2, .4, .25); [60, 67, 72, 79].forEach((n, i) => tone(hz(n), ac.currentTime + i * .07, .4, 'sawtooth', .035)); }
  };
  return { init, play: (k, v) => { if (on() && !muted) fx[k](v); }, music: k => { if (track !== k) { track = k; step = 0; } }, get muted() { return muted; },
    mute(m) { muted = m; if (out) out.gain.value = m ? 0 : .5; try { localStorage.setItem('cesta-mute', m ? '1' : '0'); } catch (e) {} } };
})();
