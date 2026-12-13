// Tiny WebAudio synth: no audio files, every sound is drawn from oscillators
// and filtered noise — cast whoosh, splash, reel clicks, catch jingle.
'use strict';

LW.audio = (function () {
  let ctx = null;
  let muted = false;

  function ensureContext() {
    if (!ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (AC) ctx = new AC();
    }
    if (ctx && ctx.state === 'suspended') ctx.resume();
    return ctx;
  }

  function tone(freq, dur, type, gain, slideTo, delay) {
    if (muted || !ensureContext()) return;
    const t0 = ctx.currentTime + (delay || 0);
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = type || 'sine';
    osc.frequency.setValueAtTime(freq, t0);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
    g.gain.setValueAtTime(gain || 0.12, t0);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    osc.connect(g).connect(ctx.destination);
    osc.start(t0); osc.stop(t0 + dur + 0.02);
  }

  function noiseBurst(dur, filterFreq, gain, delay) {
    if (muted || !ensureContext()) return;
    const t0 = ctx.currentTime + (delay || 0);
    const len = Math.max(1, Math.floor(ctx.sampleRate * dur));
    const buffer = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
    const src = ctx.createBufferSource(); src.buffer = buffer;
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass'; filter.frequency.value = filterFreq;
    const g = ctx.createGain(); g.gain.value = gain;
    src.connect(filter).connect(g).connect(ctx.destination);
    src.start(t0);
  }

  return {
    unlock: ensureContext,
    toggleMute: function () { muted = !muted; return muted; },
    castWhoosh: function () { noiseBurst(0.35, 1400, 0.10); tone(320, 0.3, 'sine', 0.03, 720); },
    splash: function () { noiseBurst(0.28, 700, 0.16); tone(190, 0.18, 'sine', 0.06, 90); },
    plip: function () { tone(660, 0.09, 'sine', 0.05, 420); },
    biteAlert: function () { tone(1180, 0.12, 'triangle', 0.14); tone(1560, 0.16, 'triangle', 0.12, null, 0.09); },
    reelClick: function () { noiseBurst(0.03, 3200, 0.05); },
    strain: function () { tone(98, 0.16, 'sawtooth', 0.035, 82); },
    snap: function () { noiseBurst(0.12, 2600, 0.18); tone(880, 0.25, 'square', 0.05, 140); },
    catchJingle: function (rare) {
      const notes = rare ? [523, 659, 784, 1047, 1319] : [523, 659, 784];
      notes.forEach(function (n, i) { tone(n, 0.22, 'triangle', 0.12, null, i * 0.09); });
    },
    coin: function () { tone(1320, 0.1, 'square', 0.05); tone(1760, 0.18, 'square', 0.05, null, 0.07); },
    buy: function () { tone(784, 0.12, 'triangle', 0.1); tone(1047, 0.2, 'triangle', 0.1, null, 0.08); },
    dayEnd: function () { [392, 523, 659].forEach(function (n, i) { tone(n, 0.4, 'sine', 0.1, null, i * 0.16); }); },
  };
})();
