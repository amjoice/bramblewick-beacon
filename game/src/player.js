// Wren, the apprentice keeper. A click on the floor sends her walking at
// once — no waiting, no pathfinding maze — and a double click makes her
// hurry, the way the old adventures did it. She stops at the walk-to point
// of whatever she was sent to use, faces it, and only then does the verb
// fire, so walking and using always feel connected.

export function createPlayer() {
  return {
    x: 430,
    y: 372,
    tx: 430,
    ty: 372,
    face: 1,
    walking: false,
    hurry: false,
    bob: 0,
    pending: null,
    speed: 210,
  };
}

export function walkTo(player, x, y, hurry, pending) {
  player.tx = clamp(x, 60, 900);
  player.ty = clamp(y, 300, 410);
  player.hurry = Boolean(hurry);
  player.pending = pending || null;
  player.walking = true;
}

export function updatePlayer(player, dt) {
  if (!player.walking) return false;
  const dx = player.tx - player.x;
  const dy = player.ty - player.y;
  const dist = Math.hypot(dx, dy);
  const step = player.speed * (player.hurry ? 1.9 : 1) * dt;
  if (dist <= Math.max(4, step)) {
    player.x = player.tx;
    player.y = player.ty;
    player.walking = false;
    player.bob = 0;
    return true;
  }
  player.x += (dx / dist) * step;
  player.y += (dy / dist) * step;
  if (Math.abs(dx) > 2) player.face = dx > 0 ? 1 : -1;
  player.bob += dt * (player.hurry ? 14 : 9);
  return false;
}

export function clamp(v, lo, hi) {
  return Math.max(lo, Math.min(hi, v));
}
