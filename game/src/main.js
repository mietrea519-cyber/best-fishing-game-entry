// Lanternwater Ledger — main loop and state. You fish one dusk at a time:
// cast, hook, fight, log it, sell it, upgrade, and chase the Lantern King.
'use strict';

(function () {
  const canvas = document.getElementById('lake');
  const ctx = canvas.getContext('2d');
  const params = new URLSearchParams(location.search);
  const seed = Number(params.get('seed')) || (Date.now() % 100000);
  const shot = params.get('shot');

  const game = {
    rng: LW.makeRng(seed),
    time: 0,
    day: 1,
    dayPhase: 0.08,          // 0 = 16:30, 1 = 20:30
    weather: 'clear',
    weatherT: 45,
    spot: 0,
    zone: 1,
    phase: 'idle',           // idle | charging | casting | waiting | fight | caught | dayend
    charge: 0, chargeDir: 1,
    cast: null, bobber: null, biteIn: 0, nibbles: 0, biteState: 'waiting', biteWindow: 0,
    fight: null, lastCatch: null, caughtT: 0,
    holding: false,
    panel: null,             // null | log | shop
    coins: 40, earnedToday: 0,
    catchCount: 0, lostCount: 0,
    basket: [], log: [], bestCatch: null, speciesSeen: {},
    gear: { rod: 0, lure: 0, bait: 0 },
    message: '', messageT: 0,
    particles: [], ripples: [], rain: [], stars: [], pines: [],
    rodTipNow: LW.ROD_TIP,
  };

  // fixed scenery scatter from its own seed so it never reshuffles mid-day
  const scenery = LW.makeRng(20261213);
  for (let i = 0; i < 130; i++) game.stars.push({ x: scenery.range(0, 1280), y: scenery.range(0, 330), r: scenery.range(1, 2.6) });
  for (let x = -10; x < 1290; x += scenery.range(26, 58)) {
    if (x > 330 && x < 430) continue; // keep the cast lane clear
    game.pines.push({ x: x, h: scenery.range(46, 104) });
  }
  for (let i = 0; i < 110; i++) game.rain.push({ x: Math.random() * 1280, y: Math.random() * 720 });

  function startNewDay() {
    game.day++;
    game.dayPhase = 0.04;
    game.earnedToday = 0;
    game.catchCount = 0;
    game.lostCount = 0;
    game.log = [];
    game.phase = 'idle';
    game.panel = null;
    game.weather = game.rng.chance(0.3) ? 'rain' : 'clear';
    game.message = 'Day ' + game.day + ' on Lanternwater — goal ' + LW.DAY_GOAL + ' coins by dark.';
    game.messageT = 3.2;
  }

  const actions = {
    press: function press() {
      if (game.panel) return;
      if (game.phase === 'idle') LW.beginCharge(game);
      else if (game.phase === 'waiting') LW.strikeHook(game);
      else if (game.phase === 'dayend') startNewDay();
    },
    release: function release() {
      if (game.phase === 'charging') LW.releaseCast(game);
    },
    togglePanel: function togglePanel(name) {
      if (game.phase === 'fight' || game.phase === 'charging') return;
      game.panel = game.panel === name ? null : name;
    },
    chooseSpot: function chooseSpot(i) {
      if (game.phase !== 'idle') {
        game.message = 'Finish this cast before moving spots.';
        game.messageT = 1.8;
        return;
      }
      game.spot = i;
      game.message = LW.SPOTS[i].name + ' — ' + LW.SPOTS[i].note;
      game.messageT = 2.6;
    },
    handleClick: function handleClick(x, y) {
      // spot tabs
      for (let i = 0; i < 3; i++) {
        if (x >= 14 + i * 196 && x <= 14 + i * 196 + 186 && y >= 80 && y <= 120) {
          actions.chooseSpot(i); return true;
        }
      }
      if (x >= 1010 && x <= 1138 && y >= 80 && y <= 120) { actions.togglePanel('log'); return true; }
      if (x >= 1146 && x <= 1266 && y >= 80 && y <= 120) { actions.togglePanel('shop'); return true; }
      if (game.panel) {
        if (x >= 688 && x <= 1244 && y >= 86 && y <= 646) {
          if (game.panel === 'shop') {
            for (const btn of LW.shopButtons(game)) {
              if (x >= btn.x && x <= btn.x + btn.w && y >= btn.y && y <= btn.y + btn.h) {
                if (btn.id === 'sell') LW.sellBasket(game);
                else LW.buyGear(game, btn.id.split(':')[1]);
                return true;
              }
            }
          }
          return true; // clicks inside a panel do not cast
        }
        game.panel = null;
        return true;
      }
      if (game.phase === 'dayend') { startNewDay(); return true; }
      return false;
    },
  };

  LW.attachInput(canvas, game, actions);

  function update(dt) {
    game.time += dt;
    game.messageT = Math.max(0, game.messageT - dt);

    if (!shot && game.phase !== 'dayend') {
      game.dayPhase += dt / LW.DAY_LENGTH;
      if (game.dayPhase >= 1) {
        game.dayPhase = 1;
        game.phase = 'dayend';
        game.panel = null;
        LW.audio.dayEnd();
      }
    }
    game.weatherT -= dt;
    if (game.weatherT <= 0 && !shot) {
      game.weatherT = game.rng.range(35, 70);
      game.weather = game.weather === 'rain' ? 'clear' : (game.rng.chance(0.4) ? 'rain' : 'clear');
      if (game.weather === 'rain') { game.message = '🌧 Rain rolls in — the deep fish stir.'; game.messageT = 2.4; }
    }
    if (game.weather === 'rain') {
      for (const drop of game.rain) {
        drop.y += 620 * dt; drop.x -= 130 * dt;
        if (drop.y > LW.WATER_Y + 40) {
          if (game.rng.chance(0.12)) LW.spawnRipple(game, drop.x, LW.WATER_Y + game.rng.range(6, 90));
          drop.y = -20; drop.x = game.rng.range(0, 1400);
        }
      }
    }

    // screenshot poses hold their staged state; only ambient motion runs
    if (shot) { /* staged */ }
    else if (game.phase === 'charging') LW.updateCharge(game, dt);
    else if (game.phase === 'casting') LW.updateCastFlight(game, dt);
    else if (game.phase === 'waiting') LW.updateWaiting(game, dt);
    else if (game.phase === 'fight') LW.updateFight(game, dt, game.holding);
    else if (game.phase === 'caught') {
      game.caughtT -= dt;
      if (game.caughtT <= 0 && !shot) game.phase = 'idle';
    }

    for (const p of game.particles) {
      p.t += dt; p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 640 * dt;
    }
    game.particles = game.particles.filter(function (p) { return p.t < p.life; });
    for (const r of game.ripples) { r.t += dt; r.r += 46 * dt; }
    game.ripples = game.ripples.filter(function (r) { return r.t < 1.4; });
  }

  // ---- screenshot poses (?shot=cover|cast|log|shop) -----------------------
  function seedDemoDay() {
    const demo = [
      { id: 'ember', kg: 0.84 }, { id: 'saffron', kg: 1.92 }, { id: 'velvet', kg: 0.41 },
      { id: 'inkspot', kg: 1.35 }, { id: 'moonveil', kg: 2.68 }, { id: 'copper', kg: 4.1 },
      { id: 'aurora', kg: 3.24 },
    ];
    const clocks = ['19:42', '19:18', '18:57', '18:31', '17:58', '17:24', '16:51'];
    demo.forEach(function (d, i) {
      const species = LW.SPECIES.find(function (s) { return s.id === d.id; });
      const value = Math.round(d.kg * species.coinsPerKg);
      const fish = { species: species, kg: d.kg, value: value, trophy: d.id === 'copper' };
      game.basket.push(fish);
      game.log.push({
        name: species.name, rarity: species.rarity, kg: d.kg, value: value,
        trophy: fish.trophy, clock: clocks[i], spot: LW.SPOTS[game.spot].name,
      });
      game.speciesSeen[d.id] = true;
    });
    game.catchCount = 7;
    game.coins = 186;
    game.earnedToday = 142;
    game.bestCatch = { name: 'Copperback', kg: 4.1, value: 139 };
    game.gear = { rod: 1, lure: 1, bait: 0 };
  }

  if (shot) {
    seedDemoDay();
    game.dayPhase = 0.72;
    game.spot = 1;
    if (shot === 'cover') {
      const species = LW.SPECIES.find(function (s) { return s.id === 'aurora'; });
      game.phase = 'fight';
      game.zone = 1;
      game.bobber = { x: 820, y: LW.WATER_Y + 30, dip: 1 };
      game.fight = {
        fish: { species: species, kg: 4.6, value: 212, trophy: true },
        distance: 38, tension: 71, state: 'surge', stateT: 9,
        jumpT: 0.42, jumpPhase: 0.4, x: 812, y: LW.WATER_Y - 62, reelClickT: 0,
      };
      game.holding = true;
      LW.spawnSplash(game, 812, LW.WATER_Y + 8, 34, 1.3);
      game.message = '';
    } else if (shot === 'cast') {
      game.dayPhase = 0.34;
      game.phase = 'waiting';
      game.zone = 2;
      game.bobber = { x: 1015, y: LW.WATER_Y + 38, dip: 0.4 };
      game.biteState = 'waiting';
      game.biteIn = 999;
      LW.spawnRipple(game, 1015, LW.WATER_Y + 40);
      LW.spawnRipple(game, 1015, LW.WATER_Y + 40);
      game.message = 'Cast into The Deep — wait for the bite…';
      game.messageT = 99;
    } else if (shot === 'log') {
      game.panel = 'log';
      game.phase = 'idle';
    } else if (shot === 'shop') {
      game.panel = 'shop';
      game.phase = 'idle';
      game.coins = 342;
    }
    // advance a little so particles/ripples are mid-motion in the still
    for (let i = 0; i < 26; i++) update(1 / 60);
    if (shot === 'cover') { game.fight.jumpT = 0.42; game.fight.y = LW.WATER_Y - 52; game.fight.tension = 71; game.fight.distance = 38; }
  } else {
    game.message = 'Day 1 on Lanternwater — earn ' + LW.DAY_GOAL + ' coins before dark.';
    game.messageT = 3.4;
  }

  let last = performance.now();
  function frame(now) {
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    update(dt);
    LW.render(ctx, game);
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
})();
