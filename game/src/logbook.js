// The ledger itself: every catch written down with its weight and worth,
// so the day can be read back at a glance. Drawn as a paper panel.
'use strict';

LW.basketValue = function basketValue(game) {
  return game.basket.reduce(function (sum, f) { return sum + f.value; }, 0);
};

LW.drawLogbook = function drawLogbook(ctx, game) {
  const x = 688, y = 86, w = 556, h = 560;
  LW.panel(ctx, x, y, w, h, '📖  Catch Log — Day ' + game.day);
  ctx.textAlign = 'left';
  let ly = y + 78;
  ctx.font = '600 15px Georgia, serif';
  ctx.fillStyle = '#8a7a5c';
  ctx.fillText('TIME', x + 28, ly);
  ctx.fillText('FISH', x + 96, ly);
  ctx.fillText('WEIGHT', x + 356, ly);
  ctx.fillText('WORTH', x + 452, ly);
  ly += 12;
  ctx.strokeStyle = 'rgba(138,122,92,.45)';
  ctx.beginPath(); ctx.moveTo(x + 24, ly); ctx.lineTo(x + w - 24, ly); ctx.stroke();
  ly += 30;

  if (game.log.length === 0) {
    ctx.font = 'italic 18px Georgia, serif';
    ctx.fillStyle = '#6b5d45';
    ctx.fillText('Nothing yet. The lake is patient; be patient back.', x + 28, ly + 10);
  }
  const rows = game.log.slice(0, 11);
  for (const entry of rows) {
    ctx.font = '16px Georgia, serif';
    ctx.fillStyle = '#8a7a5c';
    ctx.fillText(entry.clock, x + 28, ly);
    ctx.fillStyle = '#3d3425';
    ctx.font = '600 17px Georgia, serif';
    const shownName = (entry.trophy ? '★ ' : '') + entry.name;
    const nameWidth = ctx.measureText(shownName).width;
    ctx.fillText(shownName, x + 96, ly);
    ctx.font = 'italic 13px Georgia, serif';
    ctx.fillStyle = '#977f57';
    ctx.fillText(entry.rarity, x + 96 + nameWidth + 12, ly);
    ctx.font = '16px Georgia, serif';
    ctx.fillStyle = '#3d3425';
    ctx.fillText(entry.kg.toFixed(2) + ' kg', x + 356, ly);
    ctx.fillStyle = '#9a6b12';
    ctx.font = '700 16px Georgia, serif';
    ctx.fillText(entry.value + ' c', x + 452, ly);
    ly += 34;
  }
  if (game.log.length > 11) {
    ctx.font = 'italic 14px Georgia, serif';
    ctx.fillStyle = '#8a7a5c';
    ctx.fillText('…and ' + (game.log.length - 11) + ' earlier entries', x + 28, ly);
    ly += 26;
  }

  const footY = y + h - 96;
  ctx.strokeStyle = 'rgba(138,122,92,.45)';
  ctx.beginPath(); ctx.moveTo(x + 24, footY - 18); ctx.lineTo(x + w - 24, footY - 18); ctx.stroke();
  ctx.font = '17px Georgia, serif';
  ctx.fillStyle = '#3d3425';
  const seen = Object.keys(game.speciesSeen).length;
  ctx.fillText('Caught today: ' + game.catchCount + '    Species found: ' + seen + ' / ' + LW.SPECIES.length, x + 28, footY + 8);
  if (game.bestCatch) {
    ctx.fillText('Best catch: ' + game.bestCatch.name + ' — ' + game.bestCatch.kg.toFixed(2) + ' kg (' + game.bestCatch.value + ' c)', x + 28, footY + 36);
  }
  ctx.font = '700 19px Georgia, serif';
  ctx.fillStyle = '#9a6b12';
  ctx.fillText('Basket worth ' + LW.basketValue(game) + ' c   ·   Earned today ' + game.earnedToday + ' c / ' + LW.DAY_GOAL + ' c goal', x + 28, footY + 68);
};
