// The dockside shop: sell the basket, then reinvest in rod, lure and bait.
// Each track has three tiers above the starting gear.
'use strict';

LW.GEAR_TRACKS = [
  { key: 'rod', icon: '🎣', title: 'Rod', tiers: ['Willow Switch', 'Split-Cane Rod', 'Carbon Lantern Rod', 'Aurora-Flex Rod'],
    prices: [90, 240, 520], effect: 'Less tension while reeling; pulls fish in faster.' },
  { key: 'lure', icon: '🪝', title: 'Lure', tiers: ['Bent Spoon', 'Ember Spinner', 'Moonveil Jig', 'Lantern-King Lure'],
    prices: [80, 220, 480], effect: 'Rarer species take an interest.' },
  { key: 'bait', icon: '🪱', title: 'Bait', tiers: ['Garden Worms', 'Honey Grubs', 'Dusk Moths', 'Starlight Paste'],
    prices: [60, 170, 380], effect: 'Bites come sooner; hook window widens.' },
];

LW.shopButtons = function shopButtons(game) {
  // Returns clickable rectangles; renderer draws them, input hit-tests them.
  const buttons = [];
  const x = 688, y = 86, w = 556;
  buttons.push({ id: 'sell', x: x + 28, y: y + 64, w: w - 56, h: 52 });
  LW.GEAR_TRACKS.forEach(function (track, i) {
    buttons.push({ id: 'buy:' + track.key, x: x + w - 168, y: y + 150 + i * 118, w: 140, h: 46 });
  });
  return buttons;
};

LW.sellBasket = function sellBasket(game) {
  const value = LW.basketValue(game);
  if (value <= 0) return false;
  game.coins += value;
  game.earnedToday += value;
  game.basket = [];
  LW.audio.coin();
  game.message = 'Sold the basket for ' + value + ' coins.';
  game.messageT = 2.4;
  return true;
};

LW.buyGear = function buyGear(game, key) {
  const track = LW.GEAR_TRACKS.find(function (t) { return t.key === key; });
  const level = game.gear[key];
  if (level >= 3) return false;
  const price = track.prices[level];
  if (game.coins < price) {
    game.message = 'Not enough coins for the ' + track.tiers[level + 1] + ' yet.';
    game.messageT = 2.2;
    return false;
  }
  game.coins -= price;
  game.gear[key] = level + 1;
  LW.audio.buy();
  game.message = 'Bought the ' + track.tiers[level + 1] + '!';
  game.messageT = 2.4;
  return true;
};

LW.drawShop = function drawShop(ctx, game) {
  const x = 688, y = 86, w = 556, h = 560;
  LW.panel(ctx, x, y, w, h, '🏮  Dockside Shop');
  ctx.textAlign = 'left';

  // Sell basket row
  const value = LW.basketValue(game);
  const sell = LW.shopButtons(game)[0];
  ctx.fillStyle = value > 0 ? '#2e7d4f' : '#9aa48f';
  LW.roundRect(ctx, sell.x, sell.y, sell.w, sell.h, 10); ctx.fill();
  ctx.fillStyle = '#fff8e6';
  ctx.font = '700 20px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText(value > 0
    ? 'Sell basket — ' + game.basket.length + ' fish for ' + value + ' coins'
    : 'Basket is empty — catch something first', x + w / 2, sell.y + 34);
  ctx.textAlign = 'left';

  LW.GEAR_TRACKS.forEach(function (track, i) {
    const rowY = y + 150 + i * 118;
    const level = game.gear[track.key];
    ctx.font = '30px Georgia, serif';
    ctx.fillText(track.icon, x + 28, rowY + 34);
    ctx.font = '700 19px Georgia, serif';
    ctx.fillStyle = '#3d3425';
    ctx.fillText(track.title + ': ' + track.tiers[level], x + 76, rowY + 22);
    // tier pips
    for (let p = 0; p < 4; p++) {
      ctx.beginPath();
      ctx.arc(x + 84 + p * 22, rowY + 44, 7, 0, Math.PI * 2);
      ctx.fillStyle = p <= level ? '#d98a1f' : 'rgba(138,122,92,.3)';
      ctx.fill();
    }
    ctx.font = 'italic 15px Georgia, serif';
    ctx.fillStyle = '#6b5d45';
    ctx.fillText(track.effect, x + 76, rowY + 76);
    if (level < 3) {
      ctx.font = '15px Georgia, serif';
      ctx.fillStyle = '#8a7a5c';
      ctx.fillText('Next: ' + track.tiers[level + 1], x + 76, rowY + 98);
      const btn = LW.shopButtons(game)[i + 1];
      const afford = game.coins >= track.prices[level];
      ctx.fillStyle = afford ? '#b85c1e' : '#a89a80';
      LW.roundRect(ctx, btn.x, btn.y, btn.w, btn.h, 10); ctx.fill();
      ctx.fillStyle = '#fff8e6';
      ctx.font = '700 18px Georgia, serif';
      ctx.textAlign = 'center';
      ctx.fillText('Buy · ' + track.prices[level] + ' c', btn.x + btn.w / 2, btn.y + 30);
      ctx.textAlign = 'left';
    } else {
      ctx.font = '700 16px Georgia, serif';
      ctx.fillStyle = '#2e7d4f';
      ctx.fillText('★ Finest gear on the lake', x + w - 240, rowY + 40);
    }
  });

  ctx.font = '700 19px Georgia, serif';
  ctx.fillStyle = '#9a6b12';
  ctx.fillText('Purse: ' + game.coins + ' coins    ·    Earned today: ' + game.earnedToday + ' / ' + LW.DAY_GOAL + ' c', x + 28, y + h - 28);
};
