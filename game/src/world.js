// The story state of Bramblewick Beacon: who Wren is, what she carries,
// and what she has already done tonight. Old Marrow reads these flags, so
// he remembers an accusation, a kindness and a fed cat. Every puzzle is
// solved from something the story told the player — the logbook, Marrow's
// grumble, Biscuit's stolen supper — never by trying every object on
// every other object.

export const ITEMS = {
  oilcan: { name: 'oil can', hint: 'A brass oil can, half full.' },
  teacup: { name: 'cup of tea', hint: 'Strong tea, still steaming.' },
  brasskey: { name: 'brass key', hint: 'The toolbox key, warm from Marrow\u2019s pocket.' },
  cloth: { name: 'lens cloth', hint: 'A soft cloth for the great lens.' },
  fish: { name: 'smoked fish', hint: 'Marrow\u2019s supper. Biscuit\u2019s treasure.' },
  clapper: { name: 'clapper', hint: 'The spare clapper: iron, heavy, and exactly bell-shaped.' },
};

export function createWorld() {
  return {
    scene: 'lamp',
    verb: 'use',
    selectedItem: null,
    inventory: [],
    flags: {
      readLogbook: false,
      accusedMarrow: false,
      gaveTea: false,
      hasKey: false,
      toolboxOpen: false,
      oiledCrank: false,
      shutterOpen: false,
      cleanedLens: false,
      lampLit: false,
      fedCat: false,
      clapperFitted: false,
      bellRung: false,
      won: false,
      kettleBoiled: false,
      tookFish: false,
    },
    hintsUsed: 0,
    moves: 0,
    startedAt: 0,
  };
}

export function hasItem(world, id) {
  return world.inventory.includes(id);
}

export function giveItem(world, id) {
  if (!hasItem(world, id)) world.inventory.push(id);
}

export function takeItem(world, id) {
  world.inventory = world.inventory.filter((x) => x !== id);
  if (world.selectedItem === id) world.selectedItem = null;
}

export function goalDone(world) {
  return world.flags.lampLit && world.flags.bellRung;
}

export function hintFor(world) {
  const f = world.flags;
  if (!f.readLogbook) return 'Read the logbook on the desk. Tonight\u2019s troubles are written down.';
  if (!hasItem(world, 'oilcan') && !f.oiledCrank) return 'The crank is stiff. Something on the shelf would loosen it.';
  if (!f.oiledCrank) return 'Oil the brass crank, then turn it.';
  if (!f.shutterOpen) return 'Turn the oiled crank to open the shutter.';
  if (!f.gaveTea) return 'Marrow knows more than he says. A hot drink loosens tongues.';
  if (!f.toolboxOpen) return 'The brass key Marrow gave you fits the toolbox.';
  if (!f.cleanedLens) return 'Clean the great lens with the cloth from the toolbox.';
  if (!f.lampLit) return 'Strike the lamp now the lens is clean.';
  if (!f.fedCat) return 'Biscuit guards the rug. She can be bribed — smell the stove.';
  if (!f.clapperFitted && !hasItem(world, 'clapper')) return 'Look under the rug where Biscuit was sitting.';
  if (!f.clapperFitted) return 'Carry the clapper out to the bell on the gallery.';
  if (!f.bellRung) return 'Pull the bell rope. The ferry is listening.';
  return 'Dawn is coming. You did it.';
}
