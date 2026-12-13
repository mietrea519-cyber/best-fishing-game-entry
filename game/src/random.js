// Seeded randomness: every day on the lake can be replayed from its seed,
// which also makes the screenshot poses deterministic.
'use strict';
window.LW = window.LW || {};

LW.makeRng = function makeRng(seed) {
  let state = (seed >>> 0) || 1;
  function nextFloat() {
    state ^= state << 13; state >>>= 0;
    state ^= state >> 17;
    state ^= state << 5; state >>>= 0;
    return state / 4294967296;
  }
  return {
    float: nextFloat,
    range: function range(lo, hi) { return lo + nextFloat() * (hi - lo); },
    int: function int(lo, hi) { return lo + Math.floor(nextFloat() * (hi - lo + 1)); },
    pick: function pick(list) { return list[Math.floor(nextFloat() * list.length)]; },
    chance: function chance(p) { return nextFloat() < p; },
  };
};

LW.clamp = function clamp(v, lo, hi) { return Math.max(lo, Math.min(hi, v)); };
LW.lerp = function lerp(a, b, t) { return a + (b - a) * t; };
