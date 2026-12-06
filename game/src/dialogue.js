// What people say at Bramblewick Beacon. Old Marrow is the heart of it:
// he remembers whether Wren accused him of hiding the bell's clapper,
// whether she brought him tea, and whether Biscuit has been fed, and his
// lines change to match. Dialogue returns a small script — a speaker, a
// line, and sometimes choices — that the renderer types out letter by
// letter and the player advances with a click or the space bar.

export function say(speaker, text, choices) {
  return { speaker, text, choices: choices || null, shown: 0, done: false };
}

export function marrowTalk(world) {
  const f = world.flags;
  if (f.won) {
    return say('Old Marrow', 'Lamp lit, bell rung, ferry safe. Best apprentice this rock ever had, Wren.');
  }
  if (f.gaveTea && f.hasKey) {
    return say('Old Marrow', 'Key\u2019s yours, tea\u2019s mine. Now mind Biscuit — she\u2019s sitting on more than the rug.', [
      { label: 'Where is the clapper, really?', action: 'marrowClapper' },
      { label: 'Tell me about the ferry.', action: 'marrowFerry' },
      { label: 'Back to work.', action: 'close' },
    ]);
  }
  if (f.accusedMarrow) {
    return say('Old Marrow', 'Come to accuse me again, have you? Forty years I kept this light. Forty!', [
      { label: 'Sorry, Marrow. I was wrong to say it.', action: 'marrowSorry' },
      { label: 'The clapper, Marrow. Where?', action: 'marrowClapper' },
      { label: 'Back to work.', action: 'close' },
    ]);
  }
  return say('Old Marrow', 'Fog\u2019s thick as soup and the lamp\u2019s dark. Ferry comes at dawn, Wren. Dawn!', [
    { label: 'What happened to the lamp?', action: 'marrowLamp' },
    { label: 'What happened to the bell?', action: 'marrowBell' },
    { label: 'You hid the clapper, didn\u2019t you?', action: 'marrowAccuse' },
    { label: 'Back to work.', action: 'close' },
  ]);
}

export function marrowChoice(world, action) {
  const f = world.flags;
  switch (action) {
    case 'marrowLamp':
      return say('Old Marrow', 'Shutter crank\u2019s seized and the lens is sooted black. Oil, elbow, cloth. In that order.');
    case 'marrowBell':
      return say('Old Marrow', 'Clapper\u2019s gone from the bell. Gone! Ask that cat where things go in this house.');
    case 'marrowAccuse':
      f.accusedMarrow = true;
      return say('Old Marrow', 'Me? ME? I polished that bell with my own sleeve! Ask Biscuit, she steals everything.');
    case 'marrowSorry':
      f.accusedMarrow = false;
      return say('Old Marrow', 'Hmph. Well. Apology noted. Still cold in here, mind. Kettle\u2019s on the stove.');
    case 'marrowClapper':
      if (f.gaveTea) {
        return say('Old Marrow', 'All right, all right. I hid the spare under the rug after Biscuit stole my fish. Petty? Yes. Sorry? A bit.');
      }
      return say('Old Marrow', 'Wouldn\u2019t you like to know. My throat\u2019s dry as the chart cupboard, that\u2019s all I\u2019ll say.');
    case 'marrowFerry':
      return say('Old Marrow', 'Ferry Skerry Maid, forty souls aboard, no fog horn of her own. She steers by our bell. Our bell, Wren.');
    default:
      return null;
  }
}

export function catTalk(world) {
  if (world.flags.fedCat) {
    return say('Biscuit', 'Purr. (The rug is yours. The fish was excellent. We are even.)');
  }
  return say('Biscuit', 'Mrrp. (I sit on this rug. I have always sat on this rug. Bring tribute.)');
}

export function logbookText(world) {
  world.flags.readLogbook = true;
  return say('Logbook', '“Nov 9 — Shutter crank seized again. Lens sooted. M. hid the spare clapper ‘where the thief sits’. B. stole the fish. Ferry at dawn.”');
}

export const OPENING_LINE =
  'Fog on the water, lamp gone dark, and the dawn ferry steering by a silent bell. One night to fix it all, Wren.';
