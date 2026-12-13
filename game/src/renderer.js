// All drawing: dusk sky, animated water, the boat and angler, line, bobber,
// fish (silhouette underwater, full colour when it leaps), HUD and panels.
'use strict';

LW.roundRect = function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
};

LW.panel = function panel(ctx, x, y, w, h, title) {
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,.45)';
  ctx.shadowBlur = 24; ctx.shadowOffsetY = 8;
  ctx.fillStyle = '#f6ecd4';
  LW.roundRect(ctx, x, y, w, h, 14); ctx.fill();
  ctx.restore();
  ctx.strokeStyle = '#c9b183'; ctx.lineWidth = 2;
  LW.roundRect(ctx, x, y, w, h, 14); ctx.stroke();
  ctx.fillStyle = '#4a3a20';
  ctx.font = '700 26px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.fillText(title, x + 28, y + 44);
  ctx.font = '15px Georgia, serif';
  ctx.fillStyle = '#977f57';
  ctx.textAlign = 'right';
  ctx.fillText('click ✕ or press key to close', x + w - 24, y + 42);
  ctx.textAlign = 'left';
};

LW.spawnSplash = function spawnSplash(game, x, y, count, power) {
  for (let i = 0; i < count; i++) {
    game.particles.push({
      x: x + game.rng.range(-8, 8), y: y,
      vx: game.rng.range(-70, 70) * power, vy: game.rng.range(-190, -60) * power,
      life: game.rng.range(0.35, 0.8), t: 0, r: game.rng.range(1.6, 3.6),
    });
  }
};

LW.spawnRipple = function spawnRipple(game, x, y) {
  game.ripples.push({ x: x, y: y, r: 6, t: 0 });
};

function drawSky(ctx, game, sky) {
  const grad = ctx.createLinearGradient(0, 0, 0, LW.WATER_Y);
  grad.addColorStop(0, sky.top); grad.addColorStop(0.62, sky.mid); grad.addColorStop(1, sky.low);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 1280, LW.WATER_Y);

  if (sky.stars > 0) {
    ctx.fillStyle = 'rgba(255,250,230,' + (0.85 * sky.stars) + ')';
    for (const star of game.stars) {
      const tw = 0.6 + 0.4 * Math.sin(game.time * 2 + star.x);
      ctx.globalAlpha = sky.stars * tw;
      ctx.fillRect(star.x, star.y, star.r, star.r);
    }
    ctx.globalAlpha = 1;
    // moon, clear of the HUD tabs
    ctx.beginPath(); ctx.arc(566, 212, 27, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(246,240,214,' + (0.35 + 0.65 * sky.stars) + ')'; ctx.fill();
    ctx.fillStyle = 'rgba(210,200,170,.55)';
    ctx.beginPath(); ctx.arc(556, 204, 5, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(574, 222, 4, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(562, 226, 3, 0, Math.PI * 2); ctx.fill();
  }

  // sun with glow, sinking toward the water
  const glow = ctx.createRadialGradient(sky.sunX, sky.sunY, 8, sky.sunX, sky.sunY, 190);
  glow.addColorStop(0, 'rgba(255,214,140,.85)');
  glow.addColorStop(1, 'rgba(255,180,90,0)');
  ctx.fillStyle = glow;
  ctx.fillRect(sky.sunX - 200, sky.sunY - 200, 400, 400);
  ctx.beginPath(); ctx.arc(sky.sunX, sky.sunY, 40, 0, Math.PI * 2);
  ctx.fillStyle = sky.sun; ctx.fill();

  // layered hills and pine silhouettes
  drawHill(ctx, game, 356, '#3d5a6b', 0.55, 26);
  drawHill(ctx, game, 402, '#2c4552', 0.8, 18);
  ctx.fillStyle = '#22383f';
  for (const pine of game.pines) drawPine(ctx, pine.x, 452, pine.h);
}

function drawHill(ctx, game, baseY, colour, alpha, amp) {
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.fillStyle = colour;
  ctx.beginPath();
  ctx.moveTo(0, LW.WATER_Y);
  for (let x = 0; x <= 1280; x += 32) {
    ctx.lineTo(x, baseY - Math.abs(Math.sin(x * 0.004 + baseY)) * amp - Math.sin(x * 0.011) * 8);
  }
  ctx.lineTo(1280, LW.WATER_Y);
  ctx.closePath(); ctx.fill();
  ctx.restore();
}

function drawPine(ctx, x, baseY, h) {
  ctx.fillRect(x - 2, baseY - h * 0.18, 4, h * 0.18);
  for (let i = 0; i < 3; i++) {
    const w = h * (0.42 - i * 0.1), y = baseY - h * (0.14 + i * 0.26);
    ctx.beginPath();
    ctx.moveTo(x - w / 2, y); ctx.lineTo(x + w / 2, y); ctx.lineTo(x, y - h * 0.34);
    ctx.closePath(); ctx.fill();
  }
}

function drawWater(ctx, game, sky) {
  const grad = ctx.createLinearGradient(0, LW.WATER_Y, 0, 720);
  grad.addColorStop(0, sky.waterTop); grad.addColorStop(1, sky.waterDeep);
  ctx.fillStyle = grad;
  ctx.fillRect(0, LW.WATER_Y, 1280, 720 - LW.WATER_Y);

  // sun glitter path
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  for (let i = 0; i < 46; i++) {
    const y = LW.WATER_Y + 8 + i * 5.6;
    const spread = 26 + i * 4.2;
    const wob = Math.sin(game.time * 2.2 + i * 1.7) * spread * 0.5;
    const len = 14 + ((i * 37) % 40);
    ctx.strokeStyle = 'rgba(255,196,110,' + Math.max(0, 0.5 - i * 0.01) + ')';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(sky.sunX + wob - len / 2, y);
    ctx.lineTo(sky.sunX + wob + len / 2, y);
    ctx.stroke();
  }
  ctx.restore();

  // moving wavelets
  ctx.strokeStyle = 'rgba(220,240,250,.28)';
  ctx.lineWidth = 2;
  for (let row = 0; row < 7; row++) {
    const y = LW.WATER_Y + 22 + row * 34;
    ctx.beginPath();
    for (let x = 0; x <= 1280; x += 26) {
      const yy = y + Math.sin(x * 0.02 + game.time * (1.4 + row * 0.22) + row * 2) * 3;
      if (x === 0) ctx.moveTo(x, yy); else ctx.lineTo(x, yy);
    }
    ctx.stroke();
  }

  // depth zone markers along the bottom
  ctx.font = '600 14px Georgia, serif';
  ctx.textAlign = 'center';
  LW.ZONES.forEach(function (zone, i) {
    const cx = (zone.from + zone.to) / 2;
    ctx.fillStyle = game.zone === i && (game.phase === 'waiting' || game.phase === 'fight')
      ? 'rgba(255,217,138,.95)' : 'rgba(200,225,240,.45)';
    ctx.fillText('· ' + zone.name + ' ·', cx, 700);
  });
  ctx.textAlign = 'left';

  // ripples
  for (const r of game.ripples) {
    ctx.strokeStyle = 'rgba(230,245,255,' + Math.max(0, 0.55 - r.t * 0.5) + ')';
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.ellipse(r.x, r.y, r.r, r.r * 0.28, 0, 0, Math.PI * 2); ctx.stroke();
  }

  if (game.weather === 'rain') {
    ctx.strokeStyle = 'rgba(200,225,245,.5)';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    for (const drop of game.rain) {
      ctx.moveTo(drop.x, drop.y);
      ctx.lineTo(drop.x - 4, drop.y + 15);
    }
    ctx.stroke();
  }
}

function drawBoatAndAngler(ctx, game) {
  const bob = Math.sin(game.time * 1.6) * 3;
  const bx = 128, by = LW.WATER_Y + 34 + bob;
  ctx.save();
  ctx.translate(bx, by);
  // hull
  ctx.fillStyle = '#6e4525';
  ctx.beginPath();
  ctx.moveTo(-118, -16); ctx.lineTo(150, -16); ctx.lineTo(112, 30); ctx.lineTo(-78, 30);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#8a5a30';
  ctx.fillRect(-118, -26, 268, 12);
  ctx.strokeStyle = 'rgba(60,36,16,.6)'; ctx.lineWidth = 2;
  for (let i = 0; i < 3; i++) {
    ctx.beginPath(); ctx.moveTo(-104 + i * 8, -4 + i * 11); ctx.lineTo(132 - i * 12, -4 + i * 11); ctx.stroke();
  }
  // lantern on the bow — the lake's namesake
  const flicker = 0.85 + 0.15 * Math.sin(game.time * 9) * Math.sin(game.time * 5.3);
  const lampGlow = ctx.createRadialGradient(138, -58, 2, 138, -58, 62);
  lampGlow.addColorStop(0, 'rgba(255,205,110,' + 0.75 * flicker + ')');
  lampGlow.addColorStop(1, 'rgba(255,180,80,0)');
  ctx.fillStyle = lampGlow;
  ctx.fillRect(70, -126, 136, 136);
  ctx.strokeStyle = '#4a3a20'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(132, -26); ctx.lineTo(138, -74); ctx.stroke();
  ctx.fillStyle = '#ffd98a';
  LW.roundRect(ctx, 128, -76, 20, 26, 5); ctx.fill();
  ctx.strokeStyle = '#4a3a20'; ctx.lineWidth = 2;
  LW.roundRect(ctx, 128, -76, 20, 26, 5); ctx.stroke();
  // basket of fish
  ctx.fillStyle = '#a87c46';
  ctx.beginPath();
  ctx.moveTo(-96, -26); ctx.lineTo(-48, -26); ctx.lineTo(-56, 2); ctx.lineTo(-88, 2);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = 'rgba(80,55,25,.7)';
  for (let i = 0; i < 3; i++) {
    ctx.beginPath(); ctx.moveTo(-94 + i * 3, -18 + i * 8); ctx.lineTo(-50 - i * 3, -18 + i * 8); ctx.stroke();
  }
  if (game.basket.length > 0) {
    ctx.fillStyle = '#cfe0ea';
    ctx.beginPath(); ctx.ellipse(-72, -30, 17, 7, -0.4, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath();
    ctx.moveTo(-88, -30); ctx.lineTo(-102, -40); ctx.lineTo(-100, -22); ctx.closePath(); ctx.fill();
  }
  ctx.restore();

  // angler
  const ax = 196, ay = LW.WATER_Y - 6 + bob;
  ctx.save();
  ctx.translate(ax, ay);
  ctx.strokeStyle = '#33404f'; ctx.lineWidth = 13; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(0, -52); ctx.lineTo(26, -6); ctx.stroke();   // legs
  ctx.beginPath(); ctx.moveTo(0, -52); ctx.lineTo(-8, -4); ctx.stroke();
  ctx.strokeStyle = '#b85c1e'; ctx.lineWidth = 17;
  ctx.beginPath(); ctx.moveTo(0, -52); ctx.lineTo(8, -104); ctx.stroke();  // coat
  ctx.fillStyle = '#e8b48c';
  ctx.beginPath(); ctx.arc(12, -122, 15, 0, Math.PI * 2); ctx.fill();      // head
  ctx.fillStyle = '#7a4a21';                                                // hat
  ctx.beginPath(); ctx.ellipse(12, -133, 26, 6, 0, 0, Math.PI * 2); ctx.fill();
  LW.roundRect(ctx, -2, -152, 28, 20, 6); ctx.fill();
  ctx.strokeStyle = '#e8b48c'; ctx.lineWidth = 9;
  ctx.beginPath(); ctx.moveTo(8, -96); ctx.lineTo(52, -78); ctx.stroke();  // arms to rod
  ctx.beginPath(); ctx.moveTo(8, -88); ctx.lineTo(40, -66); ctx.stroke();
  ctx.restore();

  // rod, bending under tension
  const bend = game.phase === 'fight' ? game.fight.tension / 100 * 46
    : game.phase === 'charging' ? game.charge * 18 : 6;
  const handX = ax + 48, handY = ay - 74;
  ctx.strokeStyle = '#5a3d1e'; ctx.lineWidth = 4.5; ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(handX - 26, handY + 16);
  ctx.quadraticCurveTo(handX + 66, handY - 66 + bend * 0.4, LW.ROD_TIP.x, LW.ROD_TIP.y + bend);
  ctx.stroke();
  game.rodTipNow = { x: LW.ROD_TIP.x, y: LW.ROD_TIP.y + bend };
}

LW.drawFishShape = function drawFishShape(ctx, x, y, size, species, angle, silhouette, flip) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle || 0);
  if (flip) ctx.scale(-1, 1);
  if (species.glow && !silhouette) {
    const glow = ctx.createRadialGradient(0, 0, 4, 0, 0, size * 1.9);
    glow.addColorStop(0, 'rgba(255,211,77,.75)');
    glow.addColorStop(1, 'rgba(255,180,60,0)');
    ctx.fillStyle = glow;
    ctx.fillRect(-size * 2, -size * 2, size * 4, size * 4);
  }
  const body = silhouette ? 'rgba(10,32,48,.72)' : species.body;
  const fin = silhouette ? 'rgba(10,32,48,.72)' : species.fin;
  const len = size * (species.eel ? 2.6 : 1.9);
  const hgt = size * (species.eel ? 0.34 : 0.72);
  // tail
  ctx.fillStyle = fin;
  ctx.beginPath();
  ctx.moveTo(-len / 2, 0);
  ctx.lineTo(-len / 2 - size * 0.55, -hgt * 0.75);
  ctx.lineTo(-len / 2 - size * 0.42, 0);
  ctx.lineTo(-len / 2 - size * 0.55, hgt * 0.75);
  ctx.closePath(); ctx.fill();
  // body
  ctx.fillStyle = body;
  ctx.beginPath();
  ctx.ellipse(0, 0, len / 2, hgt / 2, 0, 0, Math.PI * 2);
  ctx.fill();
  // dorsal + pectoral fins
  ctx.fillStyle = fin;
  ctx.beginPath();
  ctx.moveTo(-size * 0.3, -hgt / 2 + 2);
  ctx.quadraticCurveTo(size * 0.15, -hgt / 2 - size * 0.42, size * 0.42, -hgt / 2 + 4);
  ctx.closePath(); ctx.fill();
  ctx.beginPath();
  ctx.ellipse(size * 0.08, hgt * 0.22, size * 0.34, size * 0.15, 0.7, 0, Math.PI * 2);
  ctx.fill();
  if (!silhouette) {
    if (species.stripes) {
      ctx.strokeStyle = 'rgba(255,255,255,.5)'; ctx.lineWidth = size * 0.09;
      for (let i = -1; i <= 1; i++) {
        ctx.beginPath();
        ctx.moveTo(i * size * 0.42, -hgt * 0.4);
        ctx.quadraticCurveTo(i * size * 0.42 + size * 0.16, 0, i * size * 0.42, hgt * 0.4);
        ctx.stroke();
      }
    }
    if (species.spots) {
      ctx.fillStyle = 'rgba(20,30,40,.55)';
      const spots = [[-0.5, -0.12], [-0.1, 0.14], [0.3, -0.16], [0.05, -0.2], [-0.35, 0.18]];
      for (const s of spots) {
        ctx.beginPath(); ctx.arc(s[0] * size, s[1] * size, size * 0.09, 0, Math.PI * 2); ctx.fill();
      }
    }
    // gill + eye + mouth
    ctx.strokeStyle = 'rgba(0,0,0,.25)'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(len * 0.3, 0, hgt * 0.36, -1.1, 1.1); ctx.stroke();
    ctx.fillStyle = '#16222e';
    ctx.beginPath(); ctx.arc(len * 0.36, -hgt * 0.14, Math.max(2.4, size * 0.07), 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#fff';
    ctx.beginPath(); ctx.arc(len * 0.38, -hgt * 0.18, Math.max(1, size * 0.028), 0, Math.PI * 2); ctx.fill();
    if (species.crown) {
      ctx.fillStyle = '#ffd34d';
      ctx.strokeStyle = '#b8860b'; ctx.lineWidth = 1.6;
      const cx = len * 0.3, cy = -hgt / 2 - size * 0.3;
      ctx.beginPath();
      ctx.moveTo(cx - size * 0.3, cy + size * 0.22);
      ctx.lineTo(cx - size * 0.3, cy - size * 0.1);
      ctx.lineTo(cx - size * 0.12, cy + size * 0.06);
      ctx.lineTo(cx, cy - size * 0.24);
      ctx.lineTo(cx + size * 0.12, cy + size * 0.06);
      ctx.lineTo(cx + size * 0.3, cy - size * 0.1);
      ctx.lineTo(cx + size * 0.3, cy + size * 0.22);
      ctx.closePath(); ctx.fill(); ctx.stroke();
    }
  }
  ctx.restore();
};

function drawLineAndBobber(ctx, game) {
  const tip = game.rodTipNow || LW.ROD_TIP;
  ctx.strokeStyle = 'rgba(245,248,250,.85)';
  ctx.lineWidth = 1.6;
  if (game.phase === 'casting' && game.cast) {
    ctx.beginPath(); ctx.moveTo(tip.x, tip.y); ctx.lineTo(game.cast.x, game.cast.y); ctx.stroke();
    drawBobber(ctx, game.cast.x, game.cast.y, 0);
  } else if (game.phase === 'waiting' && game.bobber) {
    const dipY = game.bobber.y + game.bobber.dip * 12 + Math.sin(game.time * 2.6) * 2.5;
    ctx.beginPath();
    ctx.moveTo(tip.x, tip.y);
    ctx.quadraticCurveTo((tip.x + game.bobber.x) / 2, Math.max(tip.y, dipY) + 46, game.bobber.x, dipY);
    ctx.stroke();
    drawBobber(ctx, game.bobber.x, dipY, game.bobber.dip);
    if (game.biteState === 'bite') {
      const pulse = 1 + Math.sin(game.time * 14) * 0.16;
      ctx.save();
      ctx.translate(game.bobber.x, dipY - 58);
      ctx.scale(pulse, pulse);
      ctx.fillStyle = '#ffcf4d';
      ctx.beginPath(); ctx.arc(0, 0, 24, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#b85c1e'; ctx.lineWidth = 3; ctx.stroke();
      ctx.fillStyle = '#7a3c08';
      ctx.font = '900 34px Georgia, serif';
      ctx.textAlign = 'center';
      ctx.fillText('!', 0, 12);
      ctx.restore();
      ctx.textAlign = 'left';
    }
  } else if (game.phase === 'fight' && game.fight) {
    const f = game.fight;
    const mouthX = f.x - 52, mouthY = Math.min(f.y - 6, LW.WATER_Y + 16);
    ctx.strokeStyle = f.tension > 80 ? 'rgba(255,120,90,.95)' : 'rgba(245,248,250,.9)';
    ctx.lineWidth = f.tension > 80 ? 2.2 : 1.6;
    ctx.beginPath();
    ctx.moveTo(tip.x, tip.y);
    const sag = (100 - f.tension) * 0.35;
    ctx.quadraticCurveTo((tip.x + mouthX) / 2, (tip.y + mouthY) / 2 + sag, mouthX, mouthY);
    ctx.stroke();
  } else if (game.phase === 'charging') {
    const swing = game.charge * 0.5;
    ctx.beginPath();
    ctx.moveTo(tip.x, tip.y);
    ctx.lineTo(tip.x + Math.sin(swing) * 60, tip.y + 44);
    ctx.stroke();
    drawBobber(ctx, tip.x + Math.sin(swing) * 60, tip.y + 50, 0);
  }
}

function drawBobber(ctx, x, y, dip) {
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = '#e8e2d2';
  ctx.beginPath(); ctx.arc(0, 0, 9, 0, Math.PI); ctx.fill();
  ctx.fillStyle = '#d23c2e';
  ctx.beginPath(); ctx.arc(0, 0, 9, Math.PI, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = 'rgba(60,40,20,.5)'; ctx.lineWidth = 1.4;
  ctx.beginPath(); ctx.arc(0, 0, 9, 0, Math.PI * 2); ctx.stroke();
  ctx.fillStyle = '#ffd98a';
  ctx.fillRect(-1.5, -20 - dip * 2, 3, 12);
  ctx.restore();
}

function drawFightFish(ctx, game) {
  if (game.phase !== 'fight' || !game.fight) return;
  const f = game.fight;
  const size = 30 + Math.min(34, f.fish.kg * 7);
  const leaping = f.jumpT > 0;
  // head toward the boat: it is being drawn in, tail thrashing away
  const angle = leaping ? Math.cos(f.jumpPhase * Math.PI) * 0.7 : Math.sin(game.time * 3) * 0.08;
  const shiver = f.state === 'telegraph' ? Math.sin(game.time * 60) * 2.4 : 0;
  LW.drawFishShape(ctx, f.x + shiver, f.y, size, f.fish.species, angle, !leaping, true);
  if (f.state === 'telegraph') {
    ctx.fillStyle = '#ffd34d';
    ctx.font = '900 26px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('⚠ it is about to surge!', f.x, LW.WATER_Y - 26);
    ctx.textAlign = 'left';
  }
}

function drawParticles(ctx, game) {
  ctx.fillStyle = 'rgba(235,248,255,.9)';
  for (const p of game.particles) {
    ctx.globalAlpha = Math.max(0, 1 - p.t / p.life);
    ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2); ctx.fill();
  }
  ctx.globalAlpha = 1;
}

function drawHud(ctx, game) {
  // top bar
  ctx.fillStyle = 'rgba(16,24,46,.72)';
  LW.roundRect(ctx, 14, 12, 1252, 58, 12); ctx.fill();
  ctx.fillStyle = '#ffd98a';
  ctx.font = '700 25px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.fillText('🏮 Lanternwater Ledger', 32, 50);
  ctx.font = '600 18px Georgia, serif';
  ctx.fillStyle = '#e8eef7';
  const items = [
    'Day ' + game.day + ' · ' + LW.clockLabel(game.dayPhase),
    (game.weather === 'rain' ? '🌧 Rain' : '🌤 Clear'),
    '🐟 Caught: ' + game.catchCount,
    '🧺 Basket: ' + LW.basketValue(game) + ' c',
    '🪙 ' + game.coins + ' c',
    'Goal ' + game.earnedToday + '/' + LW.DAY_GOAL + ' c',
  ];
  let hx = 392;
  for (const item of items) {
    ctx.fillText(item, hx, 49);
    hx += ctx.measureText(item).width + 30;
  }
  // day progress + goal progress thin bars
  ctx.fillStyle = 'rgba(255,255,255,.18)';
  LW.roundRect(ctx, 32, 60, 300, 5, 3); ctx.fill();
  ctx.fillStyle = '#ffb37a';
  LW.roundRect(ctx, 32, 60, 300 * game.dayPhase, 5, 3); ctx.fill();

  // spot tabs
  LW.SPOTS.forEach(function (spot, i) {
    const x = 14 + i * 196, y = 80;
    ctx.fillStyle = game.spot === i ? 'rgba(184,92,30,.92)' : 'rgba(16,24,46,.6)';
    LW.roundRect(ctx, x, y, 186, 40, 9); ctx.fill();
    ctx.fillStyle = '#fff3da';
    ctx.font = '600 16px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText((i + 1) + ' · ' + spot.name, x + 93, y + 26);
    ctx.textAlign = 'left';
  });

  // log / shop buttons
  const buttons = [{ id: 'log', label: '📖 Logbook (L)', x: 1010 }, { id: 'shop', label: '🏮 Shop (B)', x: 1146 }];
  for (const b of buttons) {
    ctx.fillStyle = game.panel === b.id ? 'rgba(184,92,30,.92)' : 'rgba(16,24,46,.6)';
    LW.roundRect(ctx, b.x, 80, b.id === 'log' ? 128 : 120, 40, 9); ctx.fill();
    ctx.fillStyle = '#fff3da';
    ctx.font = '600 15px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText(b.label, b.x + (b.id === 'log' ? 64 : 60), 106);
    ctx.textAlign = 'left';
  }

  // centre message
  if (game.messageT > 0 && game.message) {
    ctx.font = '700 24px Georgia, serif';
    const w = ctx.measureText(game.message).width + 44;
    ctx.fillStyle = 'rgba(16,24,46,.78)';
    LW.roundRect(ctx, 640 - w / 2, 132, w, 46, 12); ctx.fill();
    ctx.fillStyle = '#ffe9bd';
    ctx.textAlign = 'center';
    ctx.fillText(game.message, 640, 163);
    ctx.textAlign = 'left';
  }

  if (game.phase === 'idle' && !game.panel) {
    ctx.font = '600 20px Georgia, serif';
    ctx.fillStyle = 'rgba(255,243,218,.92)';
    ctx.textAlign = 'center';
    const pulse = 0.75 + 0.25 * Math.sin(game.time * 3);
    ctx.globalAlpha = pulse;
    ctx.fillText('Hold mouse / SPACE to charge your cast — release to throw', 760, 196);
    ctx.globalAlpha = 1;
    ctx.textAlign = 'left';
  }

  if (game.phase === 'charging') {
    const x = 470, y = 150, w = 420, h = 30;
    ctx.fillStyle = 'rgba(16,24,46,.8)';
    LW.roundRect(ctx, x - 14, y - 40, w + 28, h + 66, 12); ctx.fill();
    ctx.fillStyle = '#ffe9bd';
    ctx.font = '700 18px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('CAST POWER — release to throw!', 640, y - 14);
    const grad = ctx.createLinearGradient(x, 0, x + w, 0);
    grad.addColorStop(0, '#8fe3a8'); grad.addColorStop(0.55, '#ffd34d'); grad.addColorStop(1, '#ff7a4d');
    ctx.fillStyle = 'rgba(255,255,255,.16)';
    LW.roundRect(ctx, x, y, w, h, 8); ctx.fill();
    ctx.fillStyle = grad;
    if (game.charge > 0.01) { LW.roundRect(ctx, x, y, w * game.charge, h, 8); ctx.fill(); }
    ctx.font = '600 15px Georgia, serif';
    ctx.fillStyle = '#cfe0ea';
    const zone = LW.zoneForX(LW.lerp(470, 1180, Math.pow(game.charge, 0.92)));
    ctx.fillText('Landing zone: ' + LW.ZONES[zone].name, 640, y + h + 22);
    ctx.textAlign = 'left';
  }

  if (game.phase === 'fight' && game.fight) drawFightMeter(ctx, game);
  if (game.phase === 'caught' && game.lastCatch) drawCatchCard(ctx, game);
  if (game.phase === 'dayend') drawDayEnd(ctx, game);
}

function drawFightMeter(ctx, game) {
  const f = game.fight;
  const x = 400, y = 138, w = 560, h = 96;
  ctx.fillStyle = 'rgba(16,24,46,.82)';
  LW.roundRect(ctx, x, y, w, h, 14); ctx.fill();
  ctx.strokeStyle = f.state === 'surge' ? '#ff7a4d' : 'rgba(255,217,138,.5)';
  ctx.lineWidth = 2;
  LW.roundRect(ctx, x, y, w, h, 14); ctx.stroke();

  ctx.fillStyle = '#ffe9bd';
  ctx.font = '700 19px Georgia, serif';
  ctx.textAlign = 'left';
  const stateLabel = { calm: 'Steady… reel!', telegraph: '⚠ Surge coming — ease off!', surge: '💥 SURGING! Let it run!', tired: '😮‍💨 Tired — reel hard!' }[f.state];
  ctx.fillText('🎣 ' + f.fish.species.name + ' on the line', x + 20, y + 30);
  ctx.textAlign = 'right';
  ctx.fillStyle = f.state === 'surge' || f.state === 'telegraph' ? '#ffb37a' : '#8fe3a8';
  ctx.fillText(stateLabel, x + w - 20, y + 30);
  ctx.textAlign = 'left';

  // tension bar
  const bx = x + 20, bw = w - 40;
  ctx.font = '600 14px Georgia, serif';
  ctx.fillStyle = '#cfe0ea';
  ctx.fillText('LINE TENSION', bx, y + 54);
  ctx.fillStyle = 'rgba(255,255,255,.16)';
  LW.roundRect(ctx, bx, y + 60, bw, 16, 8); ctx.fill();
  const tGrad = ctx.createLinearGradient(bx, 0, bx + bw, 0);
  tGrad.addColorStop(0, '#8fe3a8'); tGrad.addColorStop(0.6, '#ffd34d'); tGrad.addColorStop(0.85, '#ff7a4d'); tGrad.addColorStop(1, '#e83a2e');
  ctx.fillStyle = tGrad;
  if (f.tension > 1) { LW.roundRect(ctx, bx, y + 60, bw * f.tension / 100, 16, 8); ctx.fill(); }
  ctx.fillStyle = '#fff';
  ctx.font = '700 14px Georgia, serif';
  ctx.fillText(Math.round(f.tension) + '%', bx + bw - 44, y + 54);
  // distance readout
  ctx.fillStyle = '#cfe0ea';
  ctx.font = '600 14px Georgia, serif';
  ctx.fillText('Distance: ' + f.distance.toFixed(0) + ' m   ·   Hold SPACE / mouse to reel', bx, y + 92 - 2);
}

function drawCatchCard(ctx, game) {
  const fish = game.lastCatch;
  const x = 430, y = 120, w = 500, h = 210;
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,.5)'; ctx.shadowBlur = 26; ctx.shadowOffsetY = 8;
  ctx.fillStyle = '#f6ecd4';
  LW.roundRect(ctx, x, y, w, h, 16); ctx.fill();
  ctx.restore();
  ctx.strokeStyle = LW.RARITY_COLOUR[fish.species.rarity]; ctx.lineWidth = 4;
  LW.roundRect(ctx, x, y, w, h, 16); ctx.stroke();
  ctx.textAlign = 'center';
  ctx.fillStyle = '#977f57';
  ctx.font = '700 16px Georgia, serif';
  ctx.fillText((fish.trophy ? '★ TROPHY CATCH ★' : 'CAUGHT!') + '  ·  #' + game.catchCount + ' today', 680, y + 36);
  LW.drawFishShape(ctx, 680, y + 96, 44 + Math.min(30, fish.kg * 5), fish.species, -0.06, false);
  ctx.fillStyle = '#3d3425';
  ctx.font = '700 30px Georgia, serif';
  ctx.fillText(fish.species.name, 680, y + 162);
  ctx.font = '600 18px Georgia, serif';
  ctx.fillStyle = '#6b5d45';
  ctx.fillText(fish.kg.toFixed(2) + ' kg · ' + fish.species.rarity + ' · worth ' + fish.value + ' coins', 680, y + 190);
  ctx.textAlign = 'left';
}

function drawDayEnd(ctx, game) {
  ctx.fillStyle = 'rgba(10,16,34,.66)';
  ctx.fillRect(0, 0, 1280, 720);
  const x = 340, y = 130, w = 600, h = 430;
  ctx.fillStyle = '#f6ecd4';
  LW.roundRect(ctx, x, y, w, h, 18); ctx.fill();
  ctx.strokeStyle = '#c9b183'; ctx.lineWidth = 2;
  LW.roundRect(ctx, x, y, w, h, 18); ctx.stroke();
  ctx.textAlign = 'center';
  ctx.fillStyle = '#4a3a20';
  ctx.font = '700 36px Georgia, serif';
  ctx.fillText('🌙 Day ' + game.day + ' — the ledger closes', 640, y + 62);
  const met = game.earnedToday >= LW.DAY_GOAL;
  ctx.font = '600 21px Georgia, serif';
  ctx.fillStyle = '#3d3425';
  const lines = [
    'Fish caught: ' + game.catchCount + '   ·   Lines snapped: ' + game.lostCount,
    'Earned: ' + game.earnedToday + ' coins ' + (met ? '— goal met! 🎉' : 'of ' + LW.DAY_GOAL + ' goal'),
    'Basket still worth: ' + LW.basketValue(game) + ' coins',
    game.bestCatch ? 'Best catch: ' + game.bestCatch.name + ' (' + game.bestCatch.kg.toFixed(2) + ' kg)' : 'No best catch yet',
    'Species found: ' + Object.keys(game.speciesSeen).length + ' / ' + LW.SPECIES.length,
  ];
  lines.forEach(function (line, i) { ctx.fillText(line, 640, y + 122 + i * 40); });
  ctx.fillStyle = '#b85c1e';
  LW.roundRect(ctx, 640 - 150, y + h - 92, 300, 56, 12); ctx.fill();
  ctx.fillStyle = '#fff8e6';
  ctx.font = '700 22px Georgia, serif';
  ctx.fillText('Start Day ' + (game.day + 1) + ' →', 640, y + h - 56);
  ctx.textAlign = 'left';
}

LW.render = function render(ctx, game) {
  const sky = LW.skyPalette(game.dayPhase);
  drawSky(ctx, game, sky);
  drawWater(ctx, game, sky);
  drawBoatAndAngler(ctx, game);
  drawFightFish(ctx, game);
  drawLineAndBobber(ctx, game);
  drawParticles(ctx, game);
  // fireflies rise off the reeds as dusk deepens
  if (sky.dusk) {
    for (let i = 0; i < 26; i++) {
      const fx = 360 + ((i * 173) % 880) + Math.sin(game.time * 0.9 + i * 2.4) * 22;
      const fy = LW.WATER_Y - 26 - ((i * 57) % 120) + Math.cos(game.time * 1.3 + i) * 12;
      const glowA = 0.35 + 0.4 * (0.5 + 0.5 * Math.sin(game.time * 2.6 + i * 1.9));
      ctx.fillStyle = 'rgba(255,224,130,' + glowA + ')';
      ctx.beginPath(); ctx.arc(fx, fy, 2.6, 0, Math.PI * 2); ctx.fill();
    }
  }
  drawHud(ctx, game);
  if (game.panel === 'log') LW.drawLogbook(ctx, game);
  if (game.panel === 'shop') LW.drawShop(ctx, game);
};
