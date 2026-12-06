// Bramblewick Beacon — boot and main loop. Wren the apprentice has one
// foggy night to relight the lamp and ring the bell before the dawn ferry
// reaches the rocks. This file wires the world, the player, the scenes,
// the dialogue and the renderer together, advances the typewriter text,
// and checks the win the moment both jobs are done.

import { VIEW_W, VIEW_H } from './config.js';
import { createWorld, hintFor, goalDone } from './world.js';
import { createPlayer, walkTo, updatePlayer } from './player.js';
import { interact } from './scenes.js';
import { say, marrowChoice, OPENING_LINE } from './dialogue.js';
import { drawFrame } from './render.js';
import { bindInput } from './input.js';
import { SoundKit } from './audio.js';
import { shotFromQuery, applyShot } from './shots.js';

const canvas = document.getElementById('game');
canvas.width = VIEW_W;
canvas.height = VIEW_H;
const ctx = canvas.getContext('2d');
const status = document.getElementById('status');

const game = {
  world: createWorld(),
  player: createPlayer(),
  dialogue: say('Wren', OPENING_LINE),
  hover: null,
  mouse: { x: 480, y: 270 },
  frozenTime: null,
  shotMode: false,
};
const sound = new SoundKit();
game.world.startedAt = performance.now();

function announce(text) {
  if (status) status.textContent = text;
}

function playCue(cue) {
  if (!cue) return;
  if (cue === 'bell') sound.bell();
  else if (cue === 'thud') sound.dullThud();
  else if (cue === 'meow') sound.meow();
  else if (cue === 'purr') sound.purr();
  else if (cue === 'whistle') sound.whistle();
  else if (cue === 'squeak') sound.squeak();
  else if (cue === 'click') sound.click();
  else if (cue === 'chime') sound.chime();
}

function showScript(script, cue) {
  if (script) {
    game.dialogue = script;
    announce(`${script.speaker}: ${script.text}`);
  }
  playCue(cue);
  if (goalDone(game.world) && !game.world.flags.won) {
    game.world.flags.won = true;
    sound.bell();
    setTimeout(() => sound.chime(), 400);
  }
}

function firePending() {
  const pending = game.player.pending;
  game.player.pending = null;
  if (!pending) return;
  const { spot, verb, item } = pending;
  const result = interact(game.world, spot, verb, item);
  showScript(result.script, result.sound);
  if (spot.id === 'door' || spot.id === 'doorin') {
    game.player.x = spot.id === 'door' ? 120 : 840;
    game.player.y = 360;
    game.player.tx = game.player.x;
    game.player.ty = 360;
    game.hover = null;
  }
}

const actions = {
  wakeSound() {
    if (!game.shotMode) sound.wake();
  },
  clickSound() {
    sound.click();
  },
  cycleVerb() {
    const order = ['look', 'use', 'talk'];
    const i = order.indexOf(game.world.verb);
    game.world.verb = order[(i + 1) % order.length];
    sound.click();
  },
  walkToSpot(spot, hurry) {
    game.world.moves += 1;
    walkTo(game.player, spot.standX, spot.standY, hurry, {
      spot,
      verb: game.world.verb,
      item: game.world.selectedItem,
    });
  },
  walkToPoint(x, y, hurry) {
    walkTo(game.player, x, y, hurry, null);
  },
  advanceDialogue(point) {
    const d = game.dialogue;
    if (!d) return;
    if (!d.done) {
      d.shown = d.text.length;
      d.done = true;
      return;
    }
    if (d.choices) {
      if (point) {
        const idx = choiceIndexAt(point, d.choices.length);
        if (idx >= 0) actions.pickChoice(idx);
      }
      return;
    }
    game.dialogue = null;
  },
  pickChoice(idx) {
    const d = game.dialogue;
    if (!d || !d.choices || !d.choices[idx]) return;
    const action = d.choices[idx].action;
    game.dialogue = null;
    if (action === 'close') return;
    const next = marrowChoice(game.world, action);
    if (next) showScript(next, null);
  },
  showHint() {
    if (game.dialogue) return;
    game.world.hintsUsed += 1;
    showScript(say('Wren', hintFor(game.world)), null);
  },
  toggleMute() {
    const muted = sound.toggleMute();
    showScript(say('Wren', muted ? 'Sound off. The fog is quieter already.' : 'Sound on. Hear that sea?'), null);
  },
};

function choiceIndexAt(point, count) {
  const boxH = count * 24 + 14;
  const top = 432 - boxH - 8;
  if (point.x < 300 || point.x > 660 || point.y < top || point.y > top + boxH) return -1;
  const idx = Math.floor((point.y - top - 4) / 24);
  return idx >= 0 && idx < count ? idx : -1;
}

bindInput(canvas, game, actions);

const shotName = shotFromQuery(window.location.search);
if (shotName) {
  applyShot(game, shotName);
  drawFrame(ctx, game, game.frozenTime);
  window.__shotReady = true;
} else {
  let last = performance.now();
  const frame = (now) => {
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    const t = now / 1000;
    if (updatePlayer(game.player, dt)) firePending();
    const d = game.dialogue;
    if (d && !d.done) {
      d.shown += dt * 55;
      if (d.shown >= d.text.length) {
        d.shown = d.text.length;
        d.done = true;
      }
    }
    drawFrame(ctx, game, t);
    requestAnimationFrame(frame);
  };
  requestAnimationFrame(frame);
}
