// The fight: reel to bring the fish in, but tension is the price. Fish surge
// in telegraphed bursts — reeling through a surge snaps the line.
'use strict';

LW.startFight = function startFight(game) {
  const sky = LW.skyPalette(game.dayPhase);
  const fish = LW.rollFish(game.rng, {
    zone: game.zone, spot: game.spot, dusk: sky.dusk,
    lureLevel: game.gear.lure, weather: game.weather,
  });
  game.fight = {
    fish: fish,
    distance: 62 + fish.species.strength * 30, // metres of line out
    tension: 18,
    state: 'calm',        // calm | telegraph | surge | tired
    stateT: game.rng.range(1.2, 2.4),
    jumpT: 0, jumpPhase: 0,
    x: game.bobber.x, y: game.bobber.y + 46,
    reelClickT: 0,
  };
  game.phase = 'fight';
  game.message = 'Hooked! Hold to reel — ease off when it surges!';
  game.messageT = 2.6;
  LW.spawnSplash(game, game.bobber.x, LW.WATER_Y + 4, 22, 1.2);
};

LW.updateFight = function updateFight(game, dt, reeling) {
  const f = game.fight;
  const strength = f.fish.species.strength;
  const rod = game.gear.rod;

  // Fish behaviour cycle: calm -> telegraph (shiver) -> surge -> tired.
  f.stateT -= dt;
  if (f.stateT <= 0) {
    if (f.state === 'calm') { f.state = 'telegraph'; f.stateT = 0.55; }
    else if (f.state === 'telegraph') {
      f.state = 'surge'; f.stateT = game.rng.range(0.8, 1.5) * (0.7 + strength * 0.5);
      if (game.rng.chance(0.55)) { f.jumpT = 0.7; LW.spawnSplash(game, f.x, LW.WATER_Y + 6, 18, 1.1); LW.audio.splash(); }
    }
    else if (f.state === 'surge') { f.state = 'tired'; f.stateT = game.rng.range(1.4, 2.4); }
    else { f.state = 'calm'; f.stateT = game.rng.range(1.0, 2.2); }
  }

  const surging = f.state === 'surge';
  const tired = f.state === 'tired';

  if (reeling) {
    const pull = (tired ? 17 : 11) + rod * 2.2;
    f.distance -= pull * dt * (surging ? 0.25 : 1);
    const strainRate = (surging ? 46 : tired ? 7 : 19) * (0.55 + strength * 0.6) * (1 - rod * 0.14);
    f.tension += strainRate * dt;
    f.reelClickT -= dt;
    if (f.reelClickT <= 0) { LW.audio.reelClick(); f.reelClickT = 0.09; }
    if (f.tension > 78 && game.rng.chance(dt * 6)) LW.audio.strain();
  } else {
    f.tension -= 34 * dt;
    if (surging) f.distance += (7 + strength * 7) * dt; // it runs with slack line
    else if (!tired) f.distance += 1.6 * dt;
  }
  f.tension = LW.clamp(f.tension, 0, 100);
  f.distance = LW.clamp(f.distance, 0, 120);

  // Fish position follows distance: closer = nearer the boat, and it leaps.
  const targetX = LW.lerp(400, 1150, f.distance / 110);
  f.x = LW.lerp(f.x, targetX, Math.min(1, dt * 2.2));
  if (f.jumpT > 0) {
    f.jumpT -= dt;
    f.jumpPhase = 1 - Math.max(0, f.jumpT) / 0.7;
    f.y = LW.WATER_Y + 30 - Math.sin(f.jumpPhase * Math.PI) * 120;
  } else {
    f.y = LW.WATER_Y + 44 + Math.sin(game.time * 2.4) * 7;
  }
  if (game.rng.chance(dt * (surging ? 14 : 3))) {
    LW.spawnSplash(game, f.x + game.rng.range(-26, 26), LW.WATER_Y + 8, 3, 0.55);
  }

  if (f.tension >= 100) {
    game.phase = 'idle';
    game.fight = null;
    game.lostCount++;
    game.message = 'SNAP! The line gave way. The one that got away…';
    game.messageT = 2.8;
    LW.audio.snap();
    return;
  }
  if (f.distance <= 1.5) LW.landFish(game);
};

LW.landFish = function landFish(game) {
  const fish = game.fight.fish;
  game.fight = null;
  game.phase = 'caught';
  game.caughtT = 2.6;
  game.lastCatch = fish;
  game.catchCount++;
  game.basket.push(fish);
  game.log.unshift({
    name: fish.species.name, rarity: fish.species.rarity, kg: fish.kg,
    value: fish.value, trophy: fish.trophy, clock: LW.clockLabel(game.dayPhase),
    spot: LW.SPOTS[game.spot].name,
  });
  if (!game.bestCatch || fish.kg > game.bestCatch.kg) {
    game.bestCatch = { name: fish.species.name, kg: fish.kg, value: fish.value };
  }
  if (!game.speciesSeen[fish.species.id]) game.speciesSeen[fish.species.id] = true;
  LW.spawnSplash(game, 392, LW.WATER_Y + 2, 30, 1.4);
  LW.audio.catchJingle(LW.RARITY_ORDER[fish.species.rarity] >= 2);
  game.message = '';
};
