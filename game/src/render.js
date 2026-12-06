// Everything the player sees at Bramblewick Beacon, painted with canvas
// shapes: the lamp room with its great lens as the focal point, the foggy
// gallery outside, Wren in her yellow oilskin, Old Marrow in his chair,
// Biscuit on the rug, and the dialogue line plus inventory strip that
// frame every screenshot. Silhouettes first, detail second, so the game
// reads at a glance even shrunk small.

import { VIEW_W, SCENE_H, DIALOG_Y, DIALOG_H, STRIP_Y, STRIP_H, PALETTE, VERBS } from './config.js';
import { scatterPoints } from './random.js';
import { ITEMS } from './world.js';

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
}

function ellipse(ctx, x, y, rx, ry) {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
}

export function drawFrame(ctx, game, t) {
  const { world, player, hover, dialogue, mouse } = game;
  if (world.scene === 'gallery') drawGallery(ctx, world, t);
  else drawLampRoom(ctx, world, t);
  if (hover && !dialogue) drawHotspotGlow(ctx, hover, t);
  drawWren(ctx, player, t);
  drawDialogue(ctx, dialogue, world);
  drawStrip(ctx, world, mouse);
  if (world.flags.won) drawDawn(ctx, t);
  drawCursor(ctx, world, mouse, hover);
}

function drawLampRoom(ctx, world, t) {
  const f = world.flags;
  const wall = ctx.createLinearGradient(0, 0, 0, SCENE_H);
  wall.addColorStop(0, PALETTE.wallDeep);
  wall.addColorStop(1, PALETTE.wallLight);
  ctx.fillStyle = wall;
  ctx.fillRect(0, 0, VIEW_W, SCENE_H);

  // Round window with moon and sea, left of the lens.
  ctx.save();
  ellipse(ctx, 150, 108, 74, 74);
  ctx.clip();
  ctx.fillStyle = '#0d2036';
  ctx.fillRect(60, 20, 190, 190);
  ctx.fillStyle = PALETTE.moon;
  ellipse(ctx, 176, 72, 20, 20);
  ctx.fill();
  ctx.fillStyle = PALETTE.seaDeep;
  ctx.fillRect(60, 128, 190, 80);
  ctx.strokeStyle = PALETTE.seaFoam;
  ctx.lineWidth = 2;
  for (let i = 0; i < 4; i += 1) {
    ctx.beginPath();
    const y = 140 + i * 14 + Math.sin(t * 1.4 + i) * 2;
    ctx.moveTo(70, y);
    ctx.quadraticCurveTo(150, y - 6, 240, y);
    ctx.stroke();
  }
  ctx.restore();
  ctx.strokeStyle = PALETTE.brassDark;
  ctx.lineWidth = 8;
  ellipse(ctx, 150, 108, 74, 74);
  ctx.stroke();

  // The great lens: the focal point of the room.
  const lit = f.lampLit;
  const glow = ctx.createRadialGradient(480, 156, 10, 480, 156, lit ? 320 : 130);
  glow.addColorStop(0, lit ? 'rgba(255,217,122,0.85)' : 'rgba(160,190,220,0.20)');
  glow.addColorStop(1, 'rgba(255,217,122,0)');
  ctx.fillStyle = glow;
  ctx.fillRect(120, 0, 720, 340);
  ctx.fillStyle = '#20262e';
  rr(ctx, 388, 52, 184, 208, 18);
  ctx.fill();
  ctx.strokeStyle = PALETTE.brass;
  ctx.lineWidth = 5;
  rr(ctx, 388, 52, 184, 208, 18);
  ctx.stroke();
  if (f.shutterOpen) {
    ctx.fillStyle = f.cleanedLens || lit ? '#ffe9a8' : '#4d4232';
    ellipse(ctx, 480, 156, 74, 88);
    ctx.fill();
    ctx.strokeStyle = 'rgba(120,90,30,0.7)';
    ctx.lineWidth = 3;
    for (let i = -2; i <= 2; i += 1) {
      ctx.beginPath();
      ctx.ellipse(480, 156, 74 - Math.abs(i) * 8, 88 - Math.abs(i) * 10, 0, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.fillStyle = lit ? '#fff6d8' : '#8a7a55';
    ellipse(ctx, 480, 156, 26, 34);
    ctx.fill();
  } else {
    ctx.fillStyle = '#39424e';
    rr(ctx, 404, 68, 152, 176, 12);
    ctx.fill();
    ctx.strokeStyle = '#20262e';
    ctx.lineWidth = 4;
    for (let i = 1; i < 5; i += 1) {
      ctx.beginPath();
      ctx.moveTo(404, 68 + i * 36);
      ctx.lineTo(556, 68 + i * 36);
      ctx.stroke();
    }
    // A brass hand-wheel on the shutter, so it reads as a shutter.
    ctx.strokeStyle = PALETTE.brass;
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.arc(480, 156, 30, 0, Math.PI * 2);
    ctx.stroke();
    for (let i = 0; i < 4; i += 1) {
      const a = (Math.PI / 2) * i + 0.4;
      ctx.beginPath();
      ctx.moveTo(480, 156);
      ctx.lineTo(480 + Math.cos(a) * 30, 156 + Math.sin(a) * 30);
      ctx.stroke();
    }
    ctx.fillStyle = PALETTE.brass;
    ellipse(ctx, 480, 156, 7, 7);
    ctx.fill();
  }
  ctx.fillStyle = PALETTE.brass;
  rr(ctx, 452, 262, 56, 16, 6);
  ctx.fill();

  // Ferry chart on the wall.
  ctx.fillStyle = PALETTE.paper;
  rr(ctx, 240, 86, 108, 80, 4);
  ctx.fill();
  ctx.strokeStyle = '#7a5c2e';
  ctx.lineWidth = 3;
  rr(ctx, 240, 86, 108, 80, 4);
  ctx.stroke();
  ctx.strokeStyle = '#3f6d8e';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(252, 146);
  ctx.quadraticCurveTo(294, 106, 336, 138);
  ctx.stroke();
  ctx.fillStyle = '#c0392b';
  ellipse(ctx, 336, 138, 5, 5);
  ctx.fill();
  ctx.fillStyle = '#5a4632';
  ctx.font = 'bold 9px Georgia, serif';
  ctx.fillText('SKERRY MAID', 256, 102);

  // Shelf with the oil can.
  ctx.fillStyle = '#3a2a1a';
  ctx.fillRect(282, 176, 92, 10);
  if (!world.inventory.includes('oilcan') && !f.oiledCrank) drawOilCan(ctx, 322, 142, 1);

  // Floor boards and the rug Biscuit rules.
  const floor = ctx.createLinearGradient(0, 300, 0, SCENE_H);
  floor.addColorStop(0, PALETTE.floorLight);
  floor.addColorStop(1, PALETTE.floorDark);
  ctx.fillStyle = floor;
  ctx.fillRect(0, 300, VIEW_W, SCENE_H - 300);
  ctx.strokeStyle = 'rgba(30,18,8,0.5)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 7; i += 1) {
    ctx.beginPath();
    ctx.moveTo(0, 316 + i * 18);
    ctx.lineTo(VIEW_W, 316 + i * 18);
    ctx.stroke();
  }
  ctx.fillStyle = '#7e2f35';
  ellipse(ctx, 510, 382, 170, 42);
  ctx.fill();
  ctx.strokeStyle = '#d9a441';
  ctx.lineWidth = 4;
  ellipse(ctx, 510, 382, 150, 34);
  ctx.stroke();
  ellipse(ctx, 510, 382, 96, 20);
  ctx.stroke();

  // Stove, kettle and the famous fish.
  ctx.fillStyle = '#232a33';
  rr(ctx, 40, 306, 170, 86, 8);
  ctx.fill();
  ctx.fillStyle = '#151b22';
  ctx.fillRect(40, 306, 170, 18);
  drawKettle(ctx, 84, 286, t, f.kettleBoiled);
  ctx.fillStyle = 'rgba(255,140,40,0.85)';
  ellipse(ctx, 84, 356, 22, 10 + Math.sin(t * 7) * 2);
  ctx.fill();

  // Desk with the logbook.
  ctx.fillStyle = '#4a3220';
  rr(ctx, 688, 292, 156, 66, 6);
  ctx.fill();
  ctx.fillStyle = '#5f4129';
  ctx.fillRect(688, 292, 156, 14);
  ctx.fillStyle = '#6d2f2f';
  rr(ctx, 706, 262, 104, 32, 4);
  ctx.fill();
  ctx.fillStyle = PALETTE.paper;
  rr(ctx, 714, 268, 88, 20, 2);
  ctx.fill();
  ctx.fillStyle = '#5a4632';
  ctx.font = 'bold 11px Georgia, serif';
  ctx.fillText('LOGBOOK', 728, 282);

  // Toolbox, tucked clear of the door.
  ctx.fillStyle = '#2e5d46';
  rr(ctx, 776, 330, 88, 48, 8);
  ctx.fill();
  ctx.fillStyle = '#234a37';
  ctx.fillRect(776, 330, 88, 13);
  ctx.fillStyle = PALETTE.brass;
  rr(ctx, 808, 342, 24, 18, 3);
  ctx.fill();

  // The brass crank.
  drawCrank(ctx, 640, 268, f.oiledCrank ? Math.sin(t * 0.8) * 0.15 : 0.6);

  // Door to the gallery.
  ctx.fillStyle = '#2b1d12';
  rr(ctx, 874, 152, 68, 192, 8);
  ctx.fill();
  ctx.strokeStyle = PALETTE.brassDark;
  ctx.lineWidth = 3;
  rr(ctx, 874, 152, 68, 192, 8);
  ctx.stroke();
  ctx.fillStyle = PALETTE.brass;
  ellipse(ctx, 886, 252, 6, 6);
  ctx.fill();
  ctx.fillStyle = PALETTE.uiText;
  ctx.font = 'bold 10px Georgia, serif';
  ctx.fillText('GALLERY', 882, 172);

  drawMarrow(ctx, t);
  // The fish sits on the stove plate in front of Marrow's chair, so it
  // is painted after him or the chair would swallow it.
  if (!f.tookFish) drawFish(ctx, 196, 296, 1.1);
  if (!f.fedCat) drawCat(ctx, 510, 366, t, true);
  else drawCat(ctx, 640, 392, t, false);
}

function drawGallery(ctx, world, t) {
  const f = world.flags;
  const sky = ctx.createLinearGradient(0, 0, 0, SCENE_H);
  sky.addColorStop(0, '#0d2036');
  sky.addColorStop(0.6, '#1c3a54');
  sky.addColorStop(1, '#2c5878');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, VIEW_W, SCENE_H);
  ctx.fillStyle = '#e8f0f8';
  scatterPoints(7, 60, 0, 0, VIEW_W, 180).forEach((p) => {
    ctx.globalAlpha = 0.35 + 0.4 * Math.abs(Math.sin(t * 0.7 + p.x));
    ellipse(ctx, p.x, p.y, p.r, p.r);
    ctx.fill();
  });
  ctx.globalAlpha = 1;
  ctx.fillStyle = PALETTE.moon;
  ellipse(ctx, 850, 62, 30, 30);
  ctx.fill();

  // Sea and drifting fog.
  ctx.fillStyle = PALETTE.seaDeep;
  ctx.fillRect(0, 252, VIEW_W, 120);
  ctx.strokeStyle = PALETTE.seaFoam;
  ctx.lineWidth = 2;
  for (let i = 0; i < 5; i += 1) {
    ctx.beginPath();
    const y = 268 + i * 18;
    ctx.moveTo(0, y + Math.sin(t * 1.2 + i * 1.7) * 3);
    ctx.quadraticCurveTo(480, y - 8, VIEW_W, y + Math.cos(t + i) * 3);
    ctx.stroke();
  }
  ctx.fillStyle = 'rgba(200,218,232,0.20)';
  for (let i = 0; i < 4; i += 1) {
    const fx = ((t * 14 * (i + 1)) % (VIEW_W + 320)) - 160;
    ellipse(ctx, fx, 210 + i * 26, 180, 20);
    ctx.fill();
  }

  // The ferry, feeling through the fog — big enough to read at a glance.
  const fx = 430 + Math.sin(t * 0.25) * 10;
  ctx.fillStyle = '#101c28';
  ctx.beginPath();
  ctx.moveTo(fx - 118, 292);
  ctx.lineTo(fx + 118, 292);
  ctx.lineTo(fx + 88, 318);
  ctx.lineTo(fx - 88, 318);
  ctx.closePath();
  ctx.fill();
  ctx.fillRect(fx - 58, 258, 116, 34);
  ctx.fillRect(fx - 20, 240, 40, 18);
  ctx.fillStyle = '#ffd97a';
  for (let i = 0; i < 6; i += 1) {
    const blink = f.bellRung ? 1 : 0.45 + 0.4 * Math.sin(t * 2 + i);
    ctx.globalAlpha = blink;
    ellipse(ctx, fx - 44 + i * 18, 275, 5, 5);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
  ctx.fillStyle = '#eef3f8';
  ctx.font = 'bold 11px Georgia, serif';
  ctx.fillText('SKERRY MAID', fx - 38, 310);

  // Balcony floor and railing.
  ctx.fillStyle = '#3c4654';
  ctx.fillRect(0, 372, VIEW_W, 60);
  ctx.fillStyle = '#242e3a';
  ctx.fillRect(0, 330, VIEW_W, 10);
  for (let x = 16; x < VIEW_W; x += 48) ctx.fillRect(x, 330, 7, 44);

  // The lens from outside, left.
  ctx.fillStyle = '#20262e';
  rr(ctx, 100, 88, 182, 182, 16);
  ctx.fill();
  ctx.strokeStyle = PALETTE.brass;
  ctx.lineWidth = 5;
  rr(ctx, 100, 88, 182, 182, 16);
  ctx.stroke();
  ctx.fillStyle = f.lampLit ? '#ffe9a8' : '#43536b';
  ellipse(ctx, 191, 179, 68, 76);
  ctx.fill();
  if (f.lampLit) {
    const beam = ctx.createLinearGradient(191, 179, VIEW_W, 240);
    beam.addColorStop(0, 'rgba(255,233,168,0.5)');
    beam.addColorStop(1, 'rgba(255,233,168,0)');
    ctx.fillStyle = beam;
    ctx.beginPath();
    ctx.moveTo(191, 150);
    ctx.lineTo(VIEW_W, 196);
    ctx.lineTo(VIEW_W, 292);
    ctx.lineTo(191, 208);
    ctx.closePath();
    ctx.fill();
  }

  // The fog bell on its post, right.
  ctx.fillStyle = '#4a3220';
  ctx.fillRect(700, 196, 16, 140);
  ctx.fillRect(648, 110, 130, 12);
  ctx.fillStyle = f.clapperFitted ? '#c9932f' : '#8a6d2f';
  ctx.beginPath();
  ctx.moveTo(672, 196);
  ctx.quadraticCurveTo(676, 128, 713, 122);
  ctx.quadraticCurveTo(750, 128, 754, 196);
  ctx.lineTo(764, 210);
  ctx.lineTo(662, 210);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#6e5218';
  ctx.lineWidth = 3;
  ctx.stroke();
  if (f.clapperFitted) {
    ctx.fillStyle = '#3a3f47';
    ellipse(ctx, 713, 216, 9, 12);
    ctx.fill();
  }
  ctx.strokeStyle = '#c9b48a';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(713, 122);
  ctx.quadraticCurveTo(718, 280, 712, 348);
  ctx.stroke();

  // Door back inside, with a warm round window.
  ctx.fillStyle = '#2b1d12';
  rr(ctx, 26, 170, 60, 176, 8);
  ctx.fill();
  ctx.strokeStyle = PALETTE.brassDark;
  ctx.lineWidth = 3;
  rr(ctx, 26, 170, 60, 176, 8);
  ctx.stroke();
  ctx.fillStyle = '#ffd97a';
  ellipse(ctx, 56, 216, 13, 13);
  ctx.fill();
  ctx.strokeStyle = PALETTE.brassDark;
  ctx.lineWidth = 3;
  ellipse(ctx, 56, 216, 13, 13);
  ctx.stroke();
  ctx.fillStyle = PALETTE.brass;
  ellipse(ctx, 74, 262, 5, 5);
  ctx.fill();
}

function drawOilCan(ctx, x, y, s) {
  ctx.fillStyle = PALETTE.brass;
  rr(ctx, x - 12 * s, y, 24 * s, 30 * s, 4 * s);
  ctx.fill();
  ctx.fillStyle = PALETTE.brassDark;
  ctx.beginPath();
  ctx.moveTo(x + 8 * s, y);
  ctx.lineTo(x + 22 * s, y - 14 * s);
  ctx.lineTo(x + 26 * s, y - 10 * s);
  ctx.lineTo(x + 12 * s, y + 2 * s);
  ctx.closePath();
  ctx.fill();
}

function drawKettle(ctx, x, y, t, boiled) {
  ctx.fillStyle = '#5b6a7a';
  ellipse(ctx, x, y + 16, 30, 22);
  ctx.fill();
  ctx.fillStyle = '#39424e';
  ctx.fillRect(x - 8, y - 10, 16, 8);
  ctx.beginPath();
  ctx.moveTo(x + 24, y + 8);
  ctx.lineTo(x + 40, y - 2);
  ctx.lineTo(x + 42, y + 4);
  ctx.lineTo(x + 26, y + 14);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#5b6a7a';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.arc(x, y + 4, 24, Math.PI, 0);
  ctx.stroke();
  if (boiled) {
    ctx.fillStyle = 'rgba(230,240,250,0.75)';
    for (let i = 0; i < 3; i += 1) {
      ellipse(ctx, x - 6 + i * 6 + Math.sin(t * 3 + i) * 3, y - 18 - i * 8, 5 + i * 2, 4 + i);
      ctx.fill();
    }
  }
}

function drawFish(ctx, x, y, s) {
  ctx.fillStyle = '#d8dee6';
  ellipse(ctx, x, y, 26 * s, 9 * s);
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(x - 24 * s, y);
  ctx.lineTo(x - 38 * s, y - 10 * s);
  ctx.lineTo(x - 38 * s, y + 10 * s);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#101827';
  ellipse(ctx, x + 16 * s, y - 2 * s, 2.5 * s, 2.5 * s);
  ctx.fill();
}

function drawCrank(ctx, x, y, angle) {
  // Mounting plate first, so the crank reads as machinery, not a stick.
  ctx.fillStyle = '#20262e';
  rr(ctx, x - 40, y - 40, 80, 80, 10);
  ctx.fill();
  ctx.strokeStyle = PALETTE.brassDark;
  ctx.lineWidth = 3;
  rr(ctx, x - 40, y - 40, 80, 80, 10);
  ctx.stroke();
  ctx.strokeStyle = PALETTE.brassDark;
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.moveTo(x - 32, y);
  ctx.lineTo(x + 32, y);
  ctx.stroke();
  const hx = x + Math.cos(angle) * 32;
  const hy = y + Math.sin(angle) * 32;
  ctx.strokeStyle = PALETTE.brass;
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.lineTo(hx, hy);
  ctx.stroke();
  ctx.fillStyle = '#6b4a2c';
  ellipse(ctx, hx, hy, 11, 11);
  ctx.fill();
  ctx.fillStyle = PALETTE.brass;
  ellipse(ctx, x, y, 12, 12);
  ctx.fill();
}

function drawMarrow(ctx, t) {
  // Armchair.
  ctx.fillStyle = '#5d3a4a';
  rr(ctx, 108, 212, 142, 140, 18);
  ctx.fill();
  ctx.fillStyle = '#4a2d3a';
  rr(ctx, 108, 300, 142, 52, 12);
  ctx.fill();
  // Seated keeper: coat, beard, cap, pipe smoke.
  ctx.fillStyle = PALETTE.marrowCoat;
  ctx.beginPath();
  ctx.moveTo(146, 344);
  ctx.quadraticCurveTo(150, 258, 180, 252);
  ctx.quadraticCurveTo(212, 258, 216, 344);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = PALETTE.skin;
  ellipse(ctx, 181, 238, 22, 24);
  ctx.fill();
  ctx.fillStyle = PALETTE.beard;
  ctx.beginPath();
  ctx.moveTo(162, 244);
  ctx.quadraticCurveTo(181, 292, 200, 244);
  ctx.quadraticCurveTo(181, 258, 162, 244);
  ctx.fill();
  ctx.fillStyle = '#334155';
  rr(ctx, 158, 210, 46, 14, 6);
  ctx.fill();
  ctx.fillStyle = '#101827';
  ellipse(ctx, 173, 236, 3, 3);
  ctx.fill();
  ellipse(ctx, 189, 236, 3, 3);
  ctx.fill();
  ctx.strokeStyle = 'rgba(220,230,240,0.7)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(196, 252);
  ctx.quadraticCurveTo(204 + Math.sin(t * 2) * 3, 232, 200, 214);
  ctx.stroke();
  ctx.fillStyle = '#7e2f35';
  rr(ctx, 150, 312, 64, 34, 6);
  ctx.fill();
}

function drawCat(ctx, x, y, t, onRug) {
  const flick = Math.sin(t * 3.2) * 6;
  ctx.strokeStyle = PALETTE.catOrange;
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.moveTo(x + 34, y + 8);
  ctx.quadraticCurveTo(x + 58, y - 6 + flick, x + 52, y - 22 + flick);
  ctx.stroke();
  ctx.fillStyle = PALETTE.catOrange;
  ellipse(ctx, x, y, 42, 20);
  ctx.fill();
  ellipse(ctx, x - 34, y - 12, 18, 15);
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(x - 46, y - 22);
  ctx.lineTo(x - 42, y - 34);
  ctx.lineTo(x - 34, y - 24);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(x - 28, y - 24);
  ctx.lineTo(x - 20, y - 34);
  ctx.lineTo(x - 16, y - 20);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = PALETTE.catCream;
  ellipse(ctx, x - 30, y - 8, 10, 7);
  ctx.fill();
  ctx.fillStyle = '#101827';
  ellipse(ctx, x - 40, y - 14, 2.5, 3.5);
  ctx.fill();
  ellipse(ctx, x - 26, y - 14, 2.5, 3.5);
  ctx.fill();
  if (onRug) {
    ctx.fillStyle = 'rgba(16,24,39,0.35)';
    ellipse(ctx, x + 4, y + 14, 34, 8);
    ctx.fill();
  }
}

function drawWren(ctx, player, t) {
  const { x, y, face, walking, bob } = player;
  const lift = walking ? Math.abs(Math.sin(bob)) * 4 : Math.sin(t * 2) * 1.2;
  const top = y - 96 - lift;
  // Lantern glow in her hand.
  const glow = ctx.createRadialGradient(x + face * 30, top + 52, 4, x + face * 30, top + 52, 90);
  glow.addColorStop(0, 'rgba(255,217,122,0.55)');
  glow.addColorStop(1, 'rgba(255,217,122,0)');
  ctx.fillStyle = glow;
  ctx.fillRect(x - 100, top - 40, 200, 180);
  // Legs.
  ctx.strokeStyle = '#243447';
  ctx.lineWidth = 9;
  const swing = walking ? Math.sin(bob) * 12 : 0;
  ctx.beginPath();
  ctx.moveTo(x - 6, y - 26 - lift);
  ctx.lineTo(x - 8 + swing, y);
  ctx.moveTo(x + 6, y - 26 - lift);
  ctx.lineTo(x + 8 - swing, y);
  ctx.stroke();
  // Yellow oilskin coat — the silhouette that reads across the room.
  ctx.fillStyle = PALETTE.wrenCoat;
  ctx.beginPath();
  ctx.moveTo(x - 24, y - 18 - lift);
  ctx.quadraticCurveTo(x - 20, top + 34, x, top + 30);
  ctx.quadraticCurveTo(x + 20, top + 34, x + 24, y - 18 - lift);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = PALETTE.wrenCoatDark;
  ctx.fillRect(x - 3, top + 34, 6, 44);
  // Scarf, head, bob hair.
  ctx.fillStyle = PALETTE.scarf;
  rr(ctx, x - 13, top + 24, 26, 10, 5);
  ctx.fill();
  ctx.fillStyle = PALETTE.skin;
  ellipse(ctx, x, top + 12, 14, 15);
  ctx.fill();
  ctx.fillStyle = PALETTE.hair;
  ctx.beginPath();
  ctx.arc(x, top + 10, 15, Math.PI * 0.95, Math.PI * 2.05);
  ctx.fill();
  ctx.fillRect(x - 15, top + 8, 6, 16);
  ctx.fillRect(x + 9, top + 8, 6, 16);
  ctx.fillStyle = '#101827';
  ellipse(ctx, x + face * 6, top + 13, 2.2, 2.8);
  ctx.fill();
  // Arm and lantern.
  ctx.strokeStyle = PALETTE.wrenCoatDark;
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.moveTo(x + face * 14, top + 42);
  ctx.lineTo(x + face * 28, top + 54);
  ctx.stroke();
  ctx.fillStyle = '#20262e';
  rr(ctx, x + face * 28 - 8, top + 50, 16, 20, 3);
  ctx.fill();
  ctx.fillStyle = PALETTE.lampGlow;
  rr(ctx, x + face * 28 - 5, top + 54, 10, 12, 2);
  ctx.fill();
}

function drawHotspotGlow(ctx, spot, t) {
  ctx.save();
  ctx.strokeStyle = `rgba(255,217,122,${0.65 + 0.3 * Math.sin(t * 5)})`;
  ctx.lineWidth = 3;
  ctx.setLineDash([8, 6]);
  rr(ctx, spot.x, spot.y, spot.w, spot.h, 10);
  ctx.stroke();
  ctx.restore();
}

function wrapText(ctx, text, maxWidth) {
  const words = text.split(' ');
  const lines = [];
  let line = '';
  for (const w of words) {
    const test = line ? `${line} ${w}` : w;
    if (ctx.measureText(test).width > maxWidth && line) {
      lines.push(line);
      line = w;
    } else line = test;
  }
  if (line) lines.push(line);
  return lines;
}

function drawDialogue(ctx, dialogue, world) {
  ctx.fillStyle = PALETTE.uiBar;
  ctx.fillRect(0, DIALOG_Y, VIEW_W, DIALOG_H);
  ctx.fillStyle = PALETTE.uiEdge;
  ctx.fillRect(0, DIALOG_Y, VIEW_W, 2);
  if (!dialogue) {
    ctx.fillStyle = PALETTE.uiDim;
    ctx.font = '15px Georgia, serif';
    const goal = world.flags.won
      ? 'Dawn. The ferry is safe.'
      : 'Click the floor to walk. Click a thing to use it. The ferry comes at dawn.';
    ctx.fillText(goal, 18, DIALOG_Y + 29);
    return;
  }
  ctx.fillStyle = PALETTE.lampGlow;
  ellipse(ctx, 26, DIALOG_Y + 23, 10, 10);
  ctx.fill();
  ctx.fillStyle = '#101827';
  ctx.font = 'bold 11px Georgia, serif';
  ctx.fillText(dialogue.speaker.slice(0, 1), 22, DIALOG_Y + 27);
  ctx.fillStyle = PALETTE.uiText;
  ctx.font = 'bold 13px Georgia, serif';
  ctx.fillText(dialogue.speaker, 44, DIALOG_Y + 17);
  ctx.font = '15px Georgia, serif';
  const visible = dialogue.text.slice(0, Math.floor(dialogue.shown));
  const lines = wrapText(ctx, visible, 880);
  lines.slice(0, 1).forEach((ln, i) => ctx.fillText(ln, 44, DIALOG_Y + 36 + i * 16));
  if (lines.length > 1) {
    ctx.fillStyle = PALETTE.uiDim;
    ctx.font = '12px Georgia, serif';
    ctx.fillText('▸', 930, DIALOG_Y + 36);
  }
  if (dialogue.choices && dialogue.done) {
    const boxH = dialogue.choices.length * 24 + 14;
    ctx.fillStyle = 'rgba(10,18,32,0.92)';
    rr(ctx, 300, DIALOG_Y - boxH - 8, 360, boxH, 10);
    ctx.fill();
    ctx.strokeStyle = PALETTE.uiEdge;
    ctx.lineWidth = 2;
    rr(ctx, 300, DIALOG_Y - boxH - 8, 360, boxH, 10);
    ctx.stroke();
    ctx.font = '14px Georgia, serif';
    dialogue.choices.forEach((c, i) => {
      ctx.fillStyle = PALETTE.choice;
      ctx.fillText(`${i + 1}. ${c.label}`, 316, DIALOG_Y - boxH + 16 + i * 24);
    });
  }
}

export function verbRects() {
  return VERBS.map((v, i) => ({ ...v, x: 14 + i * 92, y: STRIP_Y + 10, w: 82, h: 42 }));
}

export function slotRects(world) {
  return world.inventory.map((id, i) => ({ id, x: 306 + i * 112, y: STRIP_Y + 16, w: 104, h: 42 }));
}

function drawStrip(ctx, world, mouse) {
  ctx.fillStyle = '#0a1424';
  ctx.fillRect(0, STRIP_Y, VIEW_W, STRIP_H);
  ctx.fillStyle = PALETTE.uiEdge;
  ctx.fillRect(0, STRIP_Y, VIEW_W, 2);
  for (const v of verbRects()) {
    const active = world.verb === v.id;
    ctx.fillStyle = active ? PALETTE.brass : '#16263e';
    rr(ctx, v.x, v.y, v.w, v.h, 8);
    ctx.fill();
    ctx.fillStyle = active ? '#101827' : PALETTE.uiText;
    ctx.font = 'bold 15px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText(v.label, v.x + v.w / 2, v.y + 27);
    ctx.textAlign = 'left';
  }
  ctx.fillStyle = PALETTE.uiDim;
  ctx.font = 'bold 10px Georgia, serif';
  ctx.fillText('INVENTORY', 306, STRIP_Y + 12);
  const slots = slotRects(world);
  if (slots.length === 0) {
    ctx.fillStyle = PALETTE.uiDim;
    ctx.font = 'italic 13px Georgia, serif';
    ctx.fillText('— empty pockets —', 306, STRIP_Y + 42);
  }
  for (const s of slots) {
    const picked = world.selectedItem === s.id;
    ctx.fillStyle = picked ? '#3a2f14' : '#16263e';
    rr(ctx, s.x, s.y, s.w, s.h, 8);
    ctx.fill();
    ctx.strokeStyle = picked ? PALETTE.lampGlow : PALETTE.uiEdge;
    ctx.lineWidth = picked ? 3 : 2;
    rr(ctx, s.x, s.y, s.w, s.h, 8);
    ctx.stroke();
    drawItemIcon(ctx, s.id, s.x + 20, s.y + 21);
    ctx.fillStyle = PALETTE.uiText;
    ctx.font = '12px Georgia, serif';
    const name = ITEMS[s.id].name;
    ctx.fillText(name.length > 12 ? name.slice(0, 12) : name, s.x + 38, s.y + 25);
  }
  ctx.fillStyle = PALETTE.uiDim;
  ctx.font = '12px Georgia, serif';
  ctx.fillText('H hint · M sound', 820, STRIP_Y + 26);
  ctx.fillText(world.selectedItem ? `Use ${ITEMS[world.selectedItem].name} with…` : 'Click an object, then a thing', 820, STRIP_Y + 44);
}

function drawItemIcon(ctx, id, x, y) {
  if (id === 'oilcan') drawOilCan(ctx, x, y - 8, 0.8);
  else if (id === 'fish') drawFish(ctx, x, y, 0.7);
  else if (id === 'teacup') {
    ctx.fillStyle = '#eef3f8';
    rr(ctx, x - 10, y - 6, 18, 14, 3);
    ctx.fill();
    ctx.strokeStyle = '#eef3f8';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(x + 10, y + 1, 5, -1, 1);
    ctx.stroke();
  } else if (id === 'brasskey') {
    ctx.strokeStyle = PALETTE.brass;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(x - 6, y, 7, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + 14, y);
    ctx.moveTo(x + 10, y);
    ctx.lineTo(x + 10, y + 6);
    ctx.stroke();
  } else if (id === 'cloth') {
    ctx.fillStyle = '#b8d4e8';
    rr(ctx, x - 11, y - 9, 22, 18, 4);
    ctx.fill();
    ctx.strokeStyle = '#7fa8c8';
    ctx.lineWidth = 2;
    ctx.strokeRect(x - 7, y - 5, 14, 10);
  } else if (id === 'clapper') {
    ctx.fillStyle = '#3a3f47';
    ellipse(ctx, x, y + 2, 8, 11);
    ctx.fill();
    ctx.fillRect(x - 2, y - 14, 4, 8);
  }
}

function drawDawn(ctx, t) {
  const grad = ctx.createLinearGradient(0, 0, 0, SCENE_H);
  grad.addColorStop(0, 'rgba(255,180,90,0.10)');
  grad.addColorStop(1, 'rgba(255,140,60,0.22)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, VIEW_W, SCENE_H);
  ctx.fillStyle = '#fff6d8';
  ctx.font = 'bold 34px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('DAWN — THE FERRY IS SAFE', VIEW_W / 2, 64);
  ctx.font = '16px Georgia, serif';
  ctx.fillText('Lamp lit · Bell rung · Biscuit forgiven', VIEW_W / 2, 90);
  ctx.textAlign = 'left';
}

function drawCursor(ctx, world, mouse, hover) {
  const { x, y } = mouse;
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = 'rgba(255,217,122,0.95)';
  ctx.strokeStyle = '#101827';
  ctx.lineWidth = 2;
  if (world.verb === 'look') {
    ellipse(ctx, 0, 0, 13, 8);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#101827';
    ellipse(ctx, 0, 0, 4, 4);
    ctx.fill();
  } else if (world.verb === 'talk') {
    rr(ctx, -12, -9, 24, 16, 6);
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(-4, 7);
    ctx.lineTo(-8, 14);
    ctx.lineTo(3, 7);
    ctx.closePath();
    ctx.fill();
  } else {
    ctx.beginPath();
    ctx.moveTo(-3, -12);
    ctx.lineTo(10, 4);
    ctx.lineTo(3, 5);
    ctx.lineTo(7, 13);
    ctx.lineTo(3, 15);
    ctx.lineTo(-2, 7);
    ctx.lineTo(-9, 12);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }
  ctx.restore();
  if (hover) {
    ctx.font = 'bold 14px Georgia, serif';
    const label = world.selectedItem
      ? `${ITEMS[world.selectedItem].name} → ${hover.name}`
      : `${world.verb} ${hover.name}`;
    const w = ctx.measureText(label).width + 16;
    const lx = Math.min(x + 16, VIEW_W - w - 8);
    const ly = Math.max(y - 34, 6);
    ctx.fillStyle = 'rgba(10,18,32,0.92)';
    rr(ctx, lx, ly, w, 24, 6);
    ctx.fill();
    ctx.fillStyle = PALETTE.choice;
    ctx.fillText(label, lx + 8, ly + 17);
  }
}
