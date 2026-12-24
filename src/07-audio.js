// =====================================================================
//  ELDORIA · áudio sintetizado (Web Audio) — efeitos e trilhas chiptune
//  Nenhum arquivo de som: tudo gerado em tempo real.
// =====================================================================
const Audio8 = (() => {
  const A = { ctx: null, master: null, mus: null, fx: null, track: null, timer: null, step: 0, next: 0, noise: null };
  const SCALES = { major: [0, 2, 4, 5, 7, 9, 11], minor: [0, 2, 3, 5, 7, 8, 10], dorian: [0, 2, 3, 5, 7, 9, 10], phryg: [0, 1, 3, 5, 7, 8, 10], harm: [0, 2, 3, 5, 7, 8, 11], lyd: [0, 2, 4, 6, 7, 9, 11] };
  const TR = {
    title: { bpm: 72, root: 50, sc: 'dorian', prog: [0, 5, 3, 4], lead: 'triangle', arp: 1, seed: 7, drums: 0, vol: 0.5 },
    vila: { bpm: 96, root: 55, sc: 'major', prog: [0, 3, 4, 0, 5, 3, 4, 4], lead: 'square', arp: 0, seed: 3, drums: 1, vol: 0.42 },
    campo: { bpm: 110, root: 57, sc: 'major', prog: [0, 4, 5, 3], lead: 'square', arp: 1, seed: 11, drums: 1, vol: 0.4 },
    cidade: { bpm: 104, root: 53, sc: 'lyd', prog: [0, 3, 0, 4, 5, 3, 1, 4], lead: 'square', arp: 0, seed: 21, drums: 1, vol: 0.4 },
    floresta: { bpm: 84, root: 52, sc: 'dorian', prog: [0, 6, 3, 4], lead: 'triangle', arp: 1, seed: 5, drums: 0, vol: 0.5 },
    montanha: { bpm: 92, root: 50, sc: 'minor', prog: [0, 5, 6, 4], lead: 'square', arp: 1, seed: 9, drums: 1, vol: 0.4 },
    corrompido: { bpm: 70, root: 48, sc: 'phryg', prog: [0, 1, 0, 6], lead: 'sawtooth', arp: 1, seed: 13, drums: 0, vol: 0.32 },
    masmorra: { bpm: 80, root: 45, sc: 'harm', prog: [0, 5, 0, 4], lead: 'triangle', arp: 1, seed: 17, drums: 0, vol: 0.46 },
    trem: { bpm: 126, root: 55, sc: 'major', prog: [0, 0, 3, 4, 0, 5, 3, 4], lead: 'square', arp: 1, seed: 43, drums: 1, vol: 0.36 },
    batalha: { bpm: 150, root: 52, sc: 'minor', prog: [0, 5, 6, 4], lead: 'square', arp: 1, seed: 23, drums: 2, vol: 0.38 },
    chefe: { bpm: 162, root: 47, sc: 'harm', prog: [0, 1, 5, 4], lead: 'sawtooth', arp: 1, seed: 29, drums: 2, vol: 0.34 },
    final: { bpm: 140, root: 45, sc: 'phryg', prog: [0, 1, 6, 4, 0, 1, 3, 4], lead: 'sawtooth', arp: 1, seed: 31, drums: 2, vol: 0.34 },
  };
  const mtof = (m) => 440 * Math.pow(2, (m - 69) / 12);
  A.unlock = function () {
    try {
      if (!A.ctx) {
        const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
        A.ctx = new AC();
        A.master = A.ctx.createGain(); A.master.connect(A.ctx.destination);
        A.mus = A.ctx.createGain(); A.mus.connect(A.master);
        A.fx = A.ctx.createGain(); A.fx.connect(A.master);
        const len = A.ctx.sampleRate * 0.5, b = A.ctx.createBuffer(1, len, A.ctx.sampleRate), d = b.getChannelData(0);
        for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
        A.noise = b;
        A.applyVol();
        if (A.want) { const w = A.want; A.want = null; A.music(w); }
      }
      if (A.ctx.state !== 'running') { const p = A.ctx.resume(); if (p && p.catch) p.catch(() => {}); }
    } catch (e) {}
  };
  // celular: com o jogo escondido, silêncio e nenhum gasto
  A.pausa = function (sim) { if (!A.ctx) return; if (!sim) { A.unlock(); return; } try { const p = A.ctx.suspend(); if (p && p.catch) p.catch(() => {}); } catch (e) {} };
  A.applyVol = function () {
    if (!A.ctx) return;
    const s = G.settings || { music: 0.6, sfx: 0.8 };
    A.mus.gain.value = s.music * 0.55; A.fx.gain.value = s.sfx * 0.7;
  };
  function tone(type, f, t0, dur, vol, dest, slide, a) {
    const o = A.ctx.createOscillator(), g = A.ctx.createGain();
    o.type = type; o.frequency.setValueAtTime(f, t0);
    if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(20, slide), t0 + dur);
    g.gain.setValueAtTime(0.0001, t0); g.gain.linearRampToValueAtTime(vol, t0 + (a || 0.008)); g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    o.connect(g); g.connect(dest || A.fx); o.start(t0); o.stop(t0 + dur + 0.02);
  }
  function noise(t0, dur, vol, hp, dest, lp) {
    const s = A.ctx.createBufferSource(), g = A.ctx.createGain(), f = A.ctx.createBiquadFilter();
    s.buffer = A.noise; f.type = lp ? 'lowpass' : 'highpass'; f.frequency.value = hp || 1000;
    g.gain.setValueAtTime(vol, t0); g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    s.connect(f); f.connect(g); g.connect(dest || A.fx); s.start(t0); s.stop(t0 + dur + 0.02);
  }
  const SFX = {
    click: (t) => tone('square', 880, t, 0.04, 0.05),
    move: (t) => tone('square', 660, t, 0.03, 0.035),
    confirm: (t) => { tone('square', 660, t, 0.06, 0.06); tone('square', 990, t + 0.05, 0.08, 0.06); },
    cancel: (t) => { tone('square', 440, t, 0.06, 0.05); tone('square', 330, t + 0.05, 0.08, 0.05); },
    error: (t) => tone('sawtooth', 140, t, 0.16, 0.06),
    blip: (t) => tone('square', 520 + Math.random() * 40, t, 0.025, 0.025),
    door: (t) => { noise(t, 0.12, 0.12, 400, null, 1); tone('triangle', 110, t, 0.15, 0.1, null, 70); },
    chest: (t) => { tone('square', 523, t, 0.08, 0.06); tone('square', 659, t + 0.08, 0.08, 0.06); tone('square', 784, t + 0.16, 0.08, 0.06); tone('square', 1047, t + 0.24, 0.2, 0.06); },
    item: (t) => { tone('triangle', 880, t, 0.08, 0.1); tone('triangle', 1320, t + 0.07, 0.14, 0.1); },
    coin: (t) => { tone('square', 988, t, 0.05, 0.05); tone('square', 1319, t + 0.05, 0.12, 0.05); },
    levelup: (t) => { [523, 659, 784, 1047, 784, 1047, 1319].forEach((f, i) => tone('square', f, t + i * 0.07, 0.12, 0.06)); },
    hit: (t) => { noise(t, 0.1, 0.25, 800); tone('square', 180, t, 0.08, 0.08, null, 60); },
    crit: (t) => { noise(t, 0.18, 0.35, 500); tone('sawtooth', 300, t, 0.2, 0.1, null, 50); tone('square', 1200, t + 0.02, 0.08, 0.05); },
    miss: (t) => noise(t, 0.14, 0.08, 3000),
    slash: (t) => noise(t, 0.12, 0.18, 2200),
    heal: (t) => { [660, 880, 1100, 1320].forEach((f, i) => tone('triangle', f, t + i * 0.06, 0.18, 0.07)); },
    magic: (t) => { tone('sine', 400, t, 0.35, 0.09, null, 1400); tone('triangle', 800, t + 0.05, 0.3, 0.05, null, 300); },
    fire: (t) => { noise(t, 0.4, 0.22, 300, null, 1); tone('sawtooth', 120, t, 0.35, 0.06, null, 60); },
    ice: (t) => { [1800, 2200, 1600, 2400].forEach((f, i) => tone('triangle', f, t + i * 0.04, 0.12, 0.05)); noise(t, 0.2, 0.06, 5000); },
    bolt: (t) => { noise(t, 0.25, 0.3, 1500); tone('square', 60, t, 0.3, 0.1, null, 40); },
    dark: (t) => { tone('sawtooth', 160, t, 0.5, 0.08, null, 50); tone('sine', 90, t, 0.5, 0.1); },
    holy: (t) => { [784, 988, 1175, 1568].forEach((f, i) => tone('sine', f, t + i * 0.03, 0.5, 0.06)); },
    buff: (t) => { tone('triangle', 523, t, 0.1, 0.07); tone('triangle', 784, t + 0.08, 0.16, 0.07); },
    debuff: (t) => { tone('triangle', 523, t, 0.1, 0.07); tone('triangle', 349, t + 0.08, 0.2, 0.07); },
    death: (t) => { tone('square', 300, t, 0.4, 0.07, null, 60); noise(t + 0.1, 0.3, 0.1, 600); },
    flee: (t) => { [800, 600, 400].forEach((f, i) => tone('square', f, t + i * 0.05, 0.06, 0.05)); },
    push: (t) => noise(t, 0.2, 0.15, 200, null, 1),
    save: (t) => { tone('sine', 660, t, 0.3, 0.08); tone('sine', 990, t + 0.1, 0.4, 0.06); },
    victory: (t) => { [523, 523, 523, 659, 784, 659, 784, 1047].forEach((f, i) => tone('square', f, t + [0, 0.12, 0.24, 0.36, 0.6, 0.84, 0.96, 1.08][i], i === 7 ? 0.6 : 0.11, 0.07)); },
    defeat: (t) => { [392, 370, 349, 330].forEach((f, i) => tone('triangle', f, t + i * 0.3, 0.32, 0.09)); },
    battle: (t) => { for (let i = 0; i < 8; i++) tone('square', 300 + i * 120, t + i * 0.035, 0.05, 0.05); },
    step: (t) => noise(t, 0.03, 0.03, 600, null, 1),
    apito: (t) => { for (const [a, d] of [[0, 0.22], [0.3, 0.75]]) for (const f of [622, 740, 932]) tone('triangle', f, t + a, d, 0.07, null, f * 0.97, 0.05); noise(t, 1, 0.03, 2500); },
    trilho: (t) => { noise(t, 0.05, 0.1, 500, null, 1); noise(t + 0.09, 0.05, 0.07, 700, null, 1); },
    sino: (t) => { for (const [f, v] of [[523, 0.12], [1046, 0.06], [1410, 0.04], [2093, 0.02]]) tone('sine', f, t, 1.8, v); },
  };
  A.sfx = function (n) {
    if (!A.ctx || A.ctx.state !== 'running') return;
    const f = SFX[n]; if (f) try { f(A.ctx.currentTime + 0.005); } catch (e) {}
  };
  // ---------- trilhas procedurais (semente fixa = sempre a mesma música) ----------
  function compose(T) {
    const r = G.mulberry32(T.seed), sc = SCALES[T.sc], bars = T.prog.length, steps = bars * 16;
    const deg = (d, oct) => T.root + 12 * oct + sc[((d % 7) + 7) % 7] + 12 * Math.floor(d / 7);
    const mel = [];
    let cur = 4;
    for (let b = 0; b < bars; b++) {
      const ch = T.prog[b], tones = [ch, ch + 2, ch + 4];
      for (let s = 0; s < 16; s++) {
        const strong = s % 4 === 0, play = strong ? r() < 0.85 : r() < 0.35;
        if (!play) { mel.push(null); continue; }
        if (strong) { const t = tones[Math.floor(r() * 3)]; cur = t + 7 * (r() < 0.3 ? 1 : 0); }
        else cur += r() < 0.5 ? 1 : -1;
        const len = strong ? (r() < 0.5 ? 4 : 2) : 1;
        mel.push({ m: deg(cur, 1), len });
      }
    }
    return { mel, steps, deg };
  }
  A.music = function (name) {
    if (A.track && A.track.name === name) return;
    if (!A.ctx) { A.want = name; return; }
    A.stopMusic();
    const T = TR[name]; if (!T) return;
    const c = compose(T);
    A.track = { name, T, c, step: 0, next: A.ctx.currentTime + 0.1, g: A.ctx.createGain() };
    A.track.g.gain.value = 0.0001; A.track.g.connect(A.mus);
    A.track.g.gain.linearRampToValueAtTime(T.vol, A.ctx.currentTime + 1.2);
    A.timer = setInterval(sched, 60);
  };
  A.stopMusic = function () {
    if (A.timer) clearInterval(A.timer); A.timer = null;
    if (A.track && A.ctx) { const g = A.track.g; g.gain.cancelScheduledValues(A.ctx.currentTime); g.gain.setValueAtTime(g.gain.value, A.ctx.currentTime); g.gain.linearRampToValueAtTime(0.0001, A.ctx.currentTime + 0.5); setTimeout(() => g.disconnect(), 700); }
    A.track = null;
  };
  function sched() {
    const tr = A.track; if (!tr || !A.ctx) return;
    const T = tr.T, dt = 60 / T.bpm / 4, out = tr.g, atraso = A.ctx.currentTime - tr.next;
    if (atraso > 1) { const n = Math.ceil(atraso / dt); tr.step += n; tr.next += n * dt; } // a página ficou parada: segue do ponto certo, sem tocar de uma vez tudo o que passou
    while (tr.next < A.ctx.currentTime + 0.25) {
      const s = tr.step % tr.c.steps, bar = Math.floor(s / 16), b16 = s % 16, ch = T.prog[bar], t = tr.next;
      const n = tr.c.mel[s];
      if (n) tone(T.lead, mtof(n.m), t, dt * n.len * 0.95, 0.07, out);
      if (b16 % 8 === 0) tone('triangle', mtof(tr.c.deg(ch, -1)), t, dt * 7.5, 0.16, out);
      if (b16 % 8 === 4 && T.drums !== 2) tone('triangle', mtof(tr.c.deg(ch + 4, -1)), t, dt * 3.5, 0.1, out);
      if (T.drums === 2 && b16 % 2 === 0) tone('triangle', mtof(tr.c.deg(ch, -1)), t, dt * 1.6, 0.14, out);
      if (T.arp) { const a = [ch, ch + 2, ch + 4, ch + 7][b16 % 4]; if (b16 % 2 === 1) tone('square', mtof(tr.c.deg(a, 0)), t, dt * 0.9, 0.025, out); }
      if (T.drums) {
        if (b16 % 8 === 0) { tone('sine', 120, t, 0.12, 0.3, out, 45); }
        if (b16 % 8 === 4) noise(t, 0.08, 0.1, 1800, out);
        if (T.drums === 2 && b16 % 2 === 1) noise(t, 0.03, 0.05, 6000, out);
        if (T.drums === 1 && b16 % 4 === 2) noise(t, 0.02, 0.03, 7000, out);
      }
      tr.step++; tr.next += dt;
    }
  }
  return A;
})();
G.A = Audio8;
