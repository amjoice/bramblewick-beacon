// Bramblewick Beacon — fixed layout and palette shared by every module.
// The play field is a 960 by 540 canvas. The painted scene takes the top
// 432 rows, the dialogue line sits under it, and the verb buttons plus the
// inventory strip close the bottom, so a screenshot always shows the scene,
// a spoken line and the objects being carried at once.

export const VIEW_W = 960;
export const VIEW_H = 540;
export const SCENE_H = 432;
export const DIALOG_Y = 432;
export const DIALOG_H = 46;
export const STRIP_Y = 478;
export const STRIP_H = 62;

export const VERBS = [
  { id: 'look', label: 'LOOK', key: 'l' },
  { id: 'use', label: 'USE', key: 'u' },
  { id: 'talk', label: 'TALK', key: 't' },
];

export const PALETTE = {
  ink: '#101827',
  wallDeep: '#17384a',
  wallLight: '#24536b',
  floorDark: '#4a3220',
  floorLight: '#6b4a2c',
  brass: '#d9a441',
  brassDark: '#9a6b1f',
  lampGlow: '#ffd97a',
  moon: '#dfe9f5',
  seaDeep: '#12344d',
  seaFoam: '#7fb3c8',
  wrenCoat: '#f2b705',
  wrenCoatDark: '#c98f04',
  scarf: '#c0392b',
  skin: '#f0c297',
  hair: '#2b2118',
  marrowCoat: '#5d6d5a',
  beard: '#cfd4d6',
  catOrange: '#e07b39',
  catCream: '#f6e3c5',
  paper: '#f3e9d2',
  uiBar: '#0e1a2b',
  uiEdge: '#2c4a6b',
  uiText: '#eef3f8',
  uiDim: '#9db4c8',
  choice: '#ffe9a8',
};
