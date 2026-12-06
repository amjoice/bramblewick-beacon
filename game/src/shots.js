// Screenshot setups for Bramblewick Beacon. A shot query puts the real
// game into a real moment — mid-puzzle in the lamp room, out on the
// gallery, mid-conversation with Marrow, and at dawn — freezes the clock
// at a fixed time, and flags the page ready so the screenshot driver can
// capture exactly what a player would see. Nothing here draws anything;
// it only arranges the state the renderer already knows how to paint.

import { giveItem } from './world.js';
import { say, marrowTalk } from './dialogue.js';
import { hotspotAt } from './scenes.js';

export function shotFromQuery(search) {
  const params = new URLSearchParams(search);
  return params.get('shot');
}

export function applyShot(game, name) {
  const { world, player } = game;
  game.frozenTime = 3.25;
  game.shotMode = true;

  if (name === 'cover') {
    world.scene = 'lamp';
    world.verb = 'use';
    giveItem(world, 'brasskey');
    giveItem(world, 'fish');
    world.flags.readLogbook = true;
    world.flags.gaveTea = true;
    world.flags.hasKey = true;
    world.flags.oiledCrank = true;
    world.flags.shutterOpen = true;
    world.flags.tookFish = true;
    player.x = 430;
    player.y = 372;
    player.tx = 430;
    player.ty = 372;
    game.dialogue = say('Old Marrow', 'Key\u2019s yours, tea\u2019s mine. Now mind Biscuit — she\u2019s sitting on more than the rug.');
    game.dialogue.shown = game.dialogue.text.length;
    game.dialogue.done = true;
    game.mouse = { x: 640, y: 268 };
    game.hover = hotspotAt('lamp', 640, 268);
  } else if (name === 'gallery') {
    world.scene = 'gallery';
    world.verb = 'look';
    giveItem(world, 'clapper');
    giveItem(world, 'cloth');
    world.flags.shutterOpen = true;
    world.flags.cleanedLens = true;
    world.flags.lampLit = true;
    world.flags.fedCat = true;
    player.x = 560;
    player.y = 368;
    player.tx = 560;
    player.ty = 368;
    game.dialogue = say('Wren', 'Lamp lit, clapper in hand. One pull and the ferry hears us.');
    game.dialogue.shown = game.dialogue.text.length;
    game.dialogue.done = true;
    game.mouse = { x: 713, y: 160 };
    game.hover = hotspotAt('gallery', 713, 160);
  } else if (name === 'talk') {
    world.scene = 'lamp';
    world.verb = 'talk';
    giveItem(world, 'teacup');
    giveItem(world, 'fish');
    world.flags.readLogbook = true;
    world.flags.kettleBoiled = true;
    world.flags.tookFish = true;
    player.x = 282;
    player.y = 356;
    player.tx = 282;
    player.ty = 356;
    player.face = -1;
    game.dialogue = marrowTalk(world);
    game.dialogue.shown = game.dialogue.text.length;
    game.dialogue.done = true;
    game.mouse = { x: 340, y: 300 };
    game.hover = null;
  } else if (name === 'dawn') {
    world.scene = 'gallery';
    world.verb = 'use';
    // Everything has been used by dawn: oil, tea, key, cloth, fish, clapper.
    world.inventory = [];
    world.flags.shutterOpen = true;
    world.flags.cleanedLens = true;
    world.flags.lampLit = true;
    world.flags.fedCat = true;
    world.flags.clapperFitted = true;
    world.flags.bellRung = true;
    world.flags.won = true;
    player.x = 700;
    player.y = 360;
    player.tx = 700;
    player.ty = 360;
    game.dialogue = say('Old Marrow', 'Lamp lit, bell rung, ferry safe. Best apprentice this rock ever had, Wren.');
    game.dialogue.shown = game.dialogue.text.length;
    game.dialogue.done = true;
    game.mouse = { x: 713, y: 300 };
  }
  return game;
}
