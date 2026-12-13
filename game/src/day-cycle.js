// One day on the lake: three minutes from late afternoon to full dusk.
// The sky, the light on the water and the fish all follow the clock.
'use strict';

LW.DAY_LENGTH = 180; // seconds of fishing per day
LW.DAY_GOAL = 320;   // coins of earnings that make a good day

LW.SPOTS = [
  { name: 'Lantern Dock', note: 'Steady commons, close to home.' },
  { name: 'Reed Narrows', note: 'Aurora Pike hunt the reeds.' },
  { name: 'Sunken Chapel', note: 'Deep water. Old, heavy things.' },
];

// phase 0..1 across the day -> sky palette stops
LW.skyPalette = function skyPalette(phase) {
  const stops = [
    { at: 0.0, top: '#7fb2dd', mid: '#cfe3ee', low: '#f7dfae', sun: '#fff3c4', waterTop: '#4d8fa8', waterDeep: '#1d4e63' },
    { at: 0.45, top: '#5d7fc0', mid: '#e8b07e', low: '#ffb37a', sun: '#ffd98a', waterTop: '#3f7d9b', waterDeep: '#173f57' },
    { at: 0.75, top: '#33406e', mid: '#b85c6e', low: '#ff9a5c', sun: '#ffb347', waterTop: '#2c5f7d', waterDeep: '#122f47' },
    { at: 1.0, top: '#141c3d', mid: '#3a3566', low: '#7a4a63', sun: '#ff9a5c', waterTop: '#1e4460', waterDeep: '#0b2136' },
  ];
  let a = stops[0], b = stops[stops.length - 1];
  for (let i = 0; i < stops.length - 1; i++) {
    if (phase >= stops[i].at && phase <= stops[i + 1].at) { a = stops[i]; b = stops[i + 1]; break; }
  }
  const t = (phase - a.at) / Math.max(0.0001, b.at - a.at);
  const mix = function (hexA, hexB) {
    const pa = [1, 3, 5].map(function (i) { return parseInt(hexA.substr(i, 2), 16); });
    const pb = [1, 3, 5].map(function (i) { return parseInt(hexB.substr(i, 2), 16); });
    return 'rgb(' + pa.map(function (v, i) { return Math.round(LW.lerp(v, pb[i], t)); }).join(',') + ')';
  };
  const out = {};
  for (const key of ['top', 'mid', 'low', 'sun', 'waterTop', 'waterDeep']) out[key] = mix(a[key], b[key]);
  out.sunY = LW.lerp(120, 428, Math.pow(phase, 1.15));
  out.sunX = LW.lerp(880, 1030, phase);
  out.dusk = phase > 0.62;
  out.stars = LW.clamp((phase - 0.7) / 0.3, 0, 1);
  return out;
};

LW.clockLabel = function clockLabel(phase) {
  const minutes = Math.floor(LW.lerp(16 * 60 + 30, 20 * 60 + 30, phase));
  const h = Math.floor(minutes / 60), m = minutes % 60;
  return h + ':' + (m < 10 ? '0' : '') + m;
};
