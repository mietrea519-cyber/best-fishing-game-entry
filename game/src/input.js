// Keyboard and mouse: hold/release is the whole grammar of the game —
// charge a cast, strike at the bite, reel against the fight.
'use strict';

LW.attachInput = function attachInput(canvas, game, actions) {
  function toGameCoords(event) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: (event.clientX - rect.left) * (canvas.width / rect.width),
      y: (event.clientY - rect.top) * (canvas.height / rect.height),
    };
  }

  function pressDown(x, y) {
    LW.audio.unlock();
    if (actions.handleClick(x, y)) return;
    game.holding = true;
    actions.press();
  }
  function pressUp() {
    game.holding = false;
    actions.release();
  }

  canvas.addEventListener('mousedown', function (e) {
    const p = toGameCoords(e);
    pressDown(p.x, p.y);
  });
  window.addEventListener('mouseup', pressUp);
  canvas.addEventListener('touchstart', function (e) {
    e.preventDefault();
    const t = e.touches[0];
    const p = toGameCoords(t);
    pressDown(p.x, p.y);
  }, { passive: false });
  window.addEventListener('touchend', pressUp);

  window.addEventListener('keydown', function (e) {
    if (e.repeat) return;
    const key = e.key.toLowerCase();
    if (key === ' ' || key === 'enter') {
      e.preventDefault();
      LW.audio.unlock();
      game.holding = true;
      actions.press();
    } else if (key === 'l') actions.togglePanel('log');
    else if (key === 'b') actions.togglePanel('shop');
    else if (key === 'm') {
      const muted = LW.audio.toggleMute();
      game.message = muted ? 'Sound off' : 'Sound on';
      game.messageT = 1.4;
    } else if (key === '1' || key === '2' || key === '3') {
      actions.chooseSpot(Number(key) - 1);
    } else if (key === 'escape') game.panel = null;
  });
  window.addEventListener('keyup', function (e) {
    if (e.key === ' ' || e.key === 'Enter') {
      game.holding = false;
      actions.release();
    }
  });
};
