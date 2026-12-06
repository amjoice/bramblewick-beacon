// The two painted scenes of Bramblewick Beacon and everything in them
// that answers back. Each hotspot names itself for the cursor, says where
// Wren stands to use it, and handles the three verbs. The lamp room holds
// the whole night's work; the gallery outside holds the bell and the sea.

import { giveItem, takeItem, hasItem } from './world.js';
import { say, marrowTalk, catTalk, logbookText } from './dialogue.js';

function roomHotspots() {
  return [
    { id: 'lens', name: 'great lens', x: 392, y: 58, w: 176, h: 196, standX: 480, standY: 330 },
    { id: 'crank', name: 'brass crank', x: 596, y: 232, w: 86, h: 74, standX: 630, standY: 344 },
    { id: 'logbook', name: 'logbook', x: 700, y: 252, w: 118, h: 44, standX: 748, standY: 350 },
    { id: 'marrow', name: 'Old Marrow', x: 116, y: 196, w: 132, h: 150, standX: 282, standY: 356 },
    { id: 'cat', name: 'Biscuit the cat', x: 452, y: 330, w: 116, h: 62, standX: 500, standY: 392 },
    { id: 'kettle', name: 'kettle', x: 56, y: 268, w: 76, h: 62, standX: 150, standY: 360 },
    { id: 'fishplate', name: 'smoked fish', x: 140, y: 282, w: 72, h: 34, standX: 190, standY: 360 },
    { id: 'toolbox', name: 'toolbox', x: 776, y: 330, w: 88, h: 48, standX: 800, standY: 392 },
    { id: 'shelf', name: 'oil can', x: 296, y: 128, w: 64, h: 52, standX: 330, standY: 330 },
    { id: 'chart', name: 'ferry chart', x: 238, y: 84, w: 112, h: 84, standX: 300, standY: 330 },
    { id: 'door', name: 'door to the gallery', x: 872, y: 150, w: 72, h: 196, standX: 852, standY: 360 },
  ];
}

function galleryHotspots() {
  return [
    { id: 'bell', name: 'fog bell', x: 640, y: 96, w: 150, h: 150, standX: 700, standY: 350 },
    { id: 'bellrope', name: 'bell rope', x: 700, y: 240, w: 34, h: 110, standX: 712, standY: 360 },
    { id: 'lensout', name: 'great lens', x: 96, y: 84, w: 190, h: 190, standX: 240, standY: 350 },
    { id: 'ferry', name: 'the ferry', x: 330, y: 236, w: 190, h: 64, standX: 420, standY: 360 },
    { id: 'doorin', name: 'door to the lamp room', x: 24, y: 168, w: 64, h: 178, standX: 110, standY: 360 },
  ];
}

export function hotspotsFor(scene) {
  return scene === 'gallery' ? galleryHotspots() : roomHotspots();
}

export function hotspotAt(scene, x, y) {
  const list = hotspotsFor(scene);
  for (let i = list.length - 1; i >= 0; i -= 1) {
    const h = list[i];
    if (x >= h.x && x <= h.x + h.w && y >= h.y && y <= h.y + h.h) return h;
  }
  return null;
}

// Runs one verb on one hotspot. Returns a dialogue script to show, and
// may change the world. Sound cues are named in the result for main.js.
export function interact(world, spot, verb, item) {
  const f = world.flags;
  const done = (script, sound) => ({ script, sound: sound || null });

  if (item) return useItem(world, spot, item);

  switch (spot.id) {
    case 'lens':
      if (verb === 'look') {
        if (f.lampLit) return done(say('Wren', 'The great lens throws a clean white beam over the fog. Beautiful.'));
        if (f.cleanedLens) return done(say('Wren', 'Clean glass, shutter open. One strike of the lamp and she\u2019ll shine.'));
        if (f.shutterOpen) return done(say('Wren', 'Shutter\u2019s open but the lens is black with soot. It needs a proper cloth.'));
        return done(say('Wren', 'The great lens, dark behind its shutter. The crank beside it opens the shutter.'));
      }
      if (verb === 'talk') return done(say('Wren', '“Shine for me tonight, old girl.” The lens says nothing. Rude.'));
      if (f.cleanedLens && f.shutterOpen && !f.lampLit) {
        f.lampLit = true;
        return done(say('Wren', 'The lamp catches — and the whole room turns gold. One job done!'), 'chime');
      }
      if (!f.shutterOpen) return done(say('Wren', 'The shutter is shut fast. The crank has to move first.'));
      return done(say('Wren', 'Soot, thick as felt. Bare hands won\u2019t shift it — I need the lens cloth.'));
    case 'crank':
      if (verb === 'look') return done(say('Wren', f.oiledCrank ? 'The crank turns sweetly now, slick with oil.' : 'A brass crank, green at the edges. It has not moved in weeks.'));
      if (verb === 'talk') return done(say('Wren', '“Turn.” The crank declines.'));
      if (!f.oiledCrank) return done(say('Wren', 'It groans and refuses. Seized solid — it wants oil before muscle.'), 'squeak');
      if (!f.shutterOpen) {
        f.shutterOpen = true;
        return done(say('Wren', 'Round she goes! The shutter slides open over the sooty lens.'), 'squeak');
      }
      return done(say('Wren', 'The shutter is already open. The lens still wants cleaning.'));
    case 'logbook':
      if (verb === 'talk') return done(say('Wren', '“Anything to confess?” The logbook keeps its secrets in writing.'));
      return done(logbookText(world));
    case 'marrow':
      if (verb === 'look') return done(say('Wren', 'Old Marrow, forty years a keeper, now mostly beard and opinions.'));
      if (verb === 'use') return done(say('Wren', 'Poke him? No. He bites. Talk to him instead.'));
      return done(marrowTalk(world));
    case 'cat':
      if (verb === 'look') return done(say('Wren', f.fedCat ? 'Biscuit, full of fish and forgiveness.' : 'Biscuit, enthroned on the rug like she pays rent. Something lumpy is under her.'));
      if (verb === 'talk') return done(catTalk(world), 'meow');
      if (!f.fedCat) return done(say('Wren', 'She will not be moved. Not by hands, not by logic. Food, maybe.'), 'meow');
      if (!hasItem(world, 'clapper') && !f.clapperFitted) {
        giveItem(world, 'clapper');
        return done(say('Wren', 'Under the rug — the spare clapper! Cold, heavy, perfect.'), 'chime');
      }
      return done(say('Wren', 'Biscuit purrs. The rug holds no more secrets.'), 'purr');
    case 'kettle':
      if (verb === 'look') return done(say('Wren', 'The kettle, full and cold. Marrow likes his tea strong enough to stand a spoon in.'));
      if (verb === 'talk') return done(say('Wren', '“Boil.” It waits for the stove, like a professional.'));
      if (!f.kettleBoiled) {
        f.kettleBoiled = true;
        giveItem(world, 'teacup');
        return done(say('Wren', 'The kettle sings, the tea steeps dark. A cup for Marrow might loosen his memory.'), 'whistle');
      }
      return done(say('Wren', 'The kettle is empty. One good cup was all tonight needed.'));
    case 'fishplate':
      if (verb === 'look') return done(say('Wren', 'A smoked fish on a tin plate. Marrow\u2019s supper — and the reason Biscuit is in disgrace.'));
      if (verb === 'talk') return done(say('Wren', 'The fish has nothing to say. It has seen things, though.'));
      if (f.tookFish) return done(say('Wren', 'The plate is empty. The fish has a new purpose.'));
      f.tookFish = true;
      giveItem(world, 'fish');
      return done(say('Wren', 'Borrowing Marrow\u2019s supper. For the ferry. For justice. For the cat.'));
    case 'toolbox':
      if (verb === 'look') return done(say('Wren', f.toolboxOpen ? 'The toolbox, open. Spanners, rags, and one very clean cloth.' : 'A green toolbox, padlocked. Keepers keep their cloths in here.'));
      if (verb === 'talk') return done(say('Wren', '“Open up.” The padlock is unmoved by rhetoric.'));
      if (!f.toolboxOpen) return done(say('Wren', 'Locked. The key lives in Marrow\u2019s pocket, and Marrow lives for tea.'));
      if (!hasItem(world, 'cloth') && !f.cleanedLens) {
        giveItem(world, 'cloth');
        return done(say('Wren', 'The lens cloth — soft, clean, exactly what the great lens wants.'), 'chime');
      }
      return done(say('Wren', 'Nothing else in here the night requires.'));
    case 'shelf':
      if (verb === 'look') return done(say('Wren', 'A shelf of tins and twine. The brass oil can is the useful one.'));
      if (verb === 'talk') return done(say('Wren', 'The shelf says nothing. Shelves are like that.'));
      if (hasItem(world, 'oilcan') || f.oiledCrank) return done(say('Wren', 'The shelf has given what it had to give.'));
      giveItem(world, 'oilcan');
      return done(say('Wren', 'Oil can, half full. The crank is about to have a better night.'));
    case 'chart':
      if (verb === 'talk') return done(say('Wren', '“Where\u2019s the ferry?” The chart answers in pencil: Skerry Maid, dawn, forty souls.'));
      return done(say('Wren', 'The ferry chart: Skerry Maid threads the skerries at dawn, steering by our bell. Forty souls. No pressure.'));
    case 'door':
      world.scene = 'gallery';
      return done(say('Wren', 'Out onto the gallery. Fog, sea, and the silent bell.'));
    case 'doorin':
      world.scene = 'lamp';
      return done(say('Wren', 'Back inside, where the tea is warm and the cat is smug.'));
    case 'bell':
      if (verb === 'look') return done(say('Wren', f.clapperFitted ? 'The fog bell, whole again, waiting for one good pull.' : 'The fog bell, hollow and tongueless. Its clapper is gone.'));
      if (verb === 'talk') return done(say('Wren', '“Ring.” The bell, lacking a tongue, cannot. Yet.'));
      return done(say('Wren', 'Better to pull the rope. That is what ropes are for.'));
    case 'bellrope':
      if (verb === 'look') return done(say('Wren', 'The bell rope, tarred and stiff. One pull should carry for miles — with a clapper.'));
      if (verb === 'talk') return done(say('Wren', '“Pull yourself.” The rope declines.'));
      if (!f.clapperFitted) return done(say('Wren', 'Thud. A bell without a clapper is just a hat.'), 'thud');
      if (!f.bellRung) {
        f.bellRung = true;
        return done(say('Wren', 'TOLL! The bell speaks over the water — and far off, the ferry answers with her light.'), 'bell');
      }
      return done(say('Wren', 'Toll again, for luck. The ferry is already turning for home.'), 'bell');
    case 'lensout':
      if (verb === 'look') return done(say('Wren', f.lampLit ? 'From outside, the lens is a small sun in the fog.' : 'The lens from outside: a dark eye, waiting.'));
      return done(say('Wren', 'The working parts are inside. The view is out here.'));
    case 'ferry':
      if (verb === 'look') return done(say('Wren', 'Skerry Maid\u2019s lights, feeling through the fog toward our rocks. She needs the bell.'));
      return done(say('Wren', '“Steer by us!” Too far to hear. The bell will carry.'));
    default:
      return done(say('Wren', 'Nothing answers there.'));
  }
}

function useItem(world, spot, item) {
  const f = world.flags;
  const done = (script, sound) => ({ script, sound: sound || null });
  if (item === 'oilcan' && spot.id === 'crank') {
    f.oiledCrank = true;
    takeItem(world, 'oilcan');
    return done(say('Wren', 'Oil on the spindle, oil on the teeth. The crank sighs and turns a quarter. Now turn it properly.'), 'squeak');
  }
  if (item === 'teacup' && spot.id === 'marrow') {
    takeItem(world, 'teacup');
    f.gaveTea = true;
    f.hasKey = true;
    giveItem(world, 'brasskey');
    const extra = f.accusedMarrow ? ' And… apology accepted. Mostly.' : '';
    f.accusedMarrow = false;
    return done(say('Old Marrow', 'Tea! Strong enough to file a report. Here — toolbox key. And Wren… the spare clapper is under the rug. I hid it after the fish incident.' + extra), 'chime');
  }
  if (item === 'brasskey' && spot.id === 'toolbox') {
    f.toolboxOpen = true;
    takeItem(world, 'brasskey');
    return done(say('Wren', 'The padlock clicks open. Inside: the lens cloth, folded like a flag.'), 'click');
  }
  if (item === 'cloth' && spot.id === 'lens') {
    if (!f.shutterOpen) return done(say('Wren', 'The shutter is still shut. Open it with the crank first.'));
    f.cleanedLens = true;
    takeItem(world, 'cloth');
    return done(say('Wren', 'Round and round until the glass sings clear. Now strike the lamp.'), 'chime');
  }
  if (item === 'fish' && spot.id === 'cat') {
    takeItem(world, 'fish');
    f.fedCat = true;
    return done(say('Biscuit', 'MRRP! (Tribute accepted. The rug — and everything under it — is yours.)'), 'purr');
  }
  if (item === 'clapper' && (spot.id === 'bell' || spot.id === 'bellrope')) {
    f.clapperFitted = true;
    takeItem(world, 'clapper');
    return done(say('Wren', 'The clapper hangs true in the bell. One pull of the rope, Wren. One good pull.'), 'chime');
  }
  if (item === 'fish' && spot.id === 'marrow') {
    return done(say('Old Marrow', 'That\u2019s MY supper you\u2019re waving. Feed the thief with it if you must — she sits on the spare, remember.'));
  }
  return done(say('Wren', 'That does not belong there. The story will say where it belongs.'));
}
