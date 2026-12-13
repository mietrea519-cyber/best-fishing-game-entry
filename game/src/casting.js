// Casting and waiting: hold to charge, release to throw. Where the bobber
// lands decides the depth zone; then patience, nibbles, and the real bite.
'use strict';

LW.WATER_Y = 452;
LW.ROD_TIP = { x: 318, y: 300 };
LW.ZONES = [
  { name: 'Shallows', from: 430, to: 660 },
  { name: 'Open Water', from: 660, to: 930 },
  { name: 'The Deep', from: 930, to: 1210 },
];

LW.zoneForX = function zoneForX(x) {
  for (let i = 0; i < LW.ZONES.length; i++) {
    if (x >= LW.ZONES[i].from && x < LW.ZONES[i].to) return i;
  }
  return x < LW.ZONES[0].from ? 0 : 2;
};

// Begin a cast charge. Power sweeps up and, if held too long, back down —
// timing the release is the skill.
LW.beginCharge = function beginCharge(game) {
  game.phase = 'charging';
  game.charge = 0;
  game.chargeDir = 1;
};

LW.updateCharge = function updateCharge(game, dt) {
  game.charge += game.chargeDir * dt * 0.85;
  if (game.charge >= 1) { game.charge = 1; game.chargeDir = -1; }
  if (game.charge <= 0) { game.charge = 0; game.chargeDir = 1; }
};

LW.releaseCast = function releaseCast(game) {
  const power = game.charge;
  const targetX = LW.lerp(470, 1180, Math.pow(power, 0.92));
  game.cast = {
    t: 0, dur: 0.75 + power * 0.45,
    fromX: LW.ROD_TIP.x, fromY: LW.ROD_TIP.y,
    toX: targetX, toY: LW.WATER_Y + 14 + power * 26,
    x: LW.ROD_TIP.x, y: LW.ROD_TIP.y, power: power,
  };
  game.phase = 'casting';
  LW.audio.castWhoosh();
};

LW.updateCastFlight = function updateCastFlight(game, dt) {
  const c = game.cast;
  c.t += dt / c.dur;
  const t = Math.min(1, c.t);
  c.x = LW.lerp(c.fromX, c.toX, t);
  const arc = Math.sin(t * Math.PI) * (150 + c.power * 130);
  c.y = LW.lerp(c.fromY, c.toY, t) - arc;
  if (c.t >= 1) {
    game.phase = 'waiting';
    game.bobber = { x: c.toX, y: c.toY, dip: 0 };
    game.zone = LW.zoneForX(c.toX);
    scheduleBite(game);
    LW.spawnSplash(game, c.toX, LW.WATER_Y + 6, 16, 1);
    LW.spawnRipple(game, c.toX, c.toY);
    LW.audio.splash();
    game.message = 'Cast into ' + LW.ZONES[game.zone].name + ' — wait for the bite…';
    game.messageT = 2.4;
  }
};

// Bite timing: better bait and rain shorten the wait. A few false nibbles
// may tease first; striking at a nibble scares the fish off.
function scheduleBite(game) {
  const bait = game.gear.bait;
  const rainBonus = game.weather === 'rain' ? 0.65 : 1;
  game.biteIn = game.rng.range(2.2, 6.5) * (1 - bait * 0.13) * rainBonus;
  game.nibbles = game.rng.int(0, 2);
  game.biteState = 'waiting'; // waiting | nibble | bite
  game.biteWindow = 0;
}

LW.updateWaiting = function updateWaiting(game, dt) {
  game.bobber.dip = Math.max(0, game.bobber.dip - dt * 3);
  if (game.biteState === 'bite') {
    game.biteWindow -= dt;
    game.bobber.dip = 1;
    if (game.biteWindow <= 0) {
      game.phase = 'idle';
      game.message = 'It slipped the hook… cast again.';
      game.messageT = 2.2;
      LW.spawnRipple(game, game.bobber.x, game.bobber.y);
    }
    return;
  }
  game.biteIn -= dt;
  if (game.biteIn <= 0) {
    if (game.nibbles > 0) {
      game.nibbles--;
      game.biteState = 'nibble';
      game.bobber.dip = 0.55;
      LW.audio.plip();
      LW.spawnRipple(game, game.bobber.x, game.bobber.y);
      game.biteIn = game.rng.range(0.9, 2.2);
      game.biteState = 'waiting';
    } else {
      game.biteState = 'bite';
      game.biteWindow = 0.85 + game.gear.bait * 0.22;
      LW.audio.biteAlert();
      LW.spawnSplash(game, game.bobber.x, LW.WATER_Y + 4, 8, 0.7);
    }
  }
};

// The player strikes (click / SPACE) while waiting.
LW.strikeHook = function strikeHook(game) {
  if (game.biteState === 'bite') {
    LW.startFight(game);
  } else {
    game.phase = 'idle';
    game.message = 'Too eager — you scared it off. Cast again.';
    game.messageT = 2.2;
    LW.spawnSplash(game, game.bobber.x, LW.WATER_Y + 4, 10, 0.8);
  }
};
