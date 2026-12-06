// Mouse and keyboard for Bramblewick Beacon. A click answers at once:
// on the floor Wren walks, on a hotspot she walks to it and then acts,
// on a verb button the verb changes, on an inventory object it is picked
// up for use. The keyboard mirrors all of it — L, U and T for verbs,
// arrows or WASD to walk, space to advance a line, H for a hint, M for
// sound — so the game plays fully with either hand.

import { VERBS, STRIP_Y } from './config.js';
import { verbRects, slotRects } from './render.js';
import { hotspotAt } from './scenes.js';

export function bindInput(canvas, game, actions) {
  const toGame = (event) => {
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((event.clientX - rect.left) / rect.width) * canvas.width,
      y: ((event.clientY - rect.top) / rect.height) * canvas.height,
    };
  };

  canvas.addEventListener('pointermove', (event) => {
    const p = toGame(event);
    game.mouse.x = p.x;
    game.mouse.y = p.y;
    game.hover = p.y < STRIP_Y ? hotspotAt(game.world.scene, p.x, p.y) : null;
  });

  canvas.addEventListener('pointerdown', (event) => {
    const p = toGame(event);
    actions.wakeSound();
    if (event.button === 2) {
      actions.cycleVerb();
      return;
    }
    if (game.dialogue) {
      actions.advanceDialogue(p);
      return;
    }
    for (const v of verbRects()) {
      if (p.x >= v.x && p.x <= v.x + v.w && p.y >= v.y && p.y <= v.y + v.h) {
        game.world.verb = v.id;
        actions.clickSound();
        return;
      }
    }
    for (const s of slotRects(game.world)) {
      if (p.x >= s.x && p.x <= s.x + s.w && p.y >= s.y && p.y <= s.y + s.h) {
        game.world.selectedItem = game.world.selectedItem === s.id ? null : s.id;
        actions.clickSound();
        return;
      }
    }
    if (p.y >= STRIP_Y) return;
    const spot = hotspotAt(game.world.scene, p.x, p.y);
    const hurry = event.detail === 2;
    if (spot) {
      actions.walkToSpot(spot, hurry);
    } else {
      game.world.selectedItem = null;
      actions.walkToPoint(p.x, p.y, hurry);
    }
  });

  canvas.addEventListener('contextmenu', (event) => event.preventDefault());

  window.addEventListener('keydown', (event) => {
    const key = event.key.toLowerCase();
    actions.wakeSound();
    if (game.dialogue && (key === ' ' || key === 'enter')) {
      event.preventDefault();
      actions.advanceDialogue(null);
      return;
    }
    if (game.dialogue && game.dialogue.choices && ['1', '2', '3', '4'].includes(key)) {
      actions.pickChoice(Number(key) - 1);
      return;
    }
    const verb = VERBS.find((v) => v.key === key);
    if (verb) {
      game.world.verb = verb.id;
      return;
    }
    if (key === 'h') actions.showHint();
    else if (key === 'm') actions.toggleMute();
    else if (key === 'escape') {
      game.world.selectedItem = null;
      if (game.dialogue) game.dialogue = null;
    } else if (key === 'arrowleft' || key === 'a') actions.walkToPoint(game.player.x - 90, game.player.y, false);
    else if (key === 'arrowright' || key === 'd') actions.walkToPoint(game.player.x + 90, game.player.y, false);
    else if (key === 'arrowup' || key === 'w') actions.walkToPoint(game.player.x, game.player.y - 30, false);
    else if (key === 'arrowdown' || key === 's') actions.walkToPoint(game.player.x, game.player.y + 30, false);
  });
}
