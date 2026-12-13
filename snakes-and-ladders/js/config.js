export const PLAYER_PRESETS = [
  {
    id: 0,
    defaultName: 'Ruby',
    color: '#ff5e6c',
    hex: 0xff5e6c,
    key: 'Q',
    code: 'KeyQ',
    emoji: '🦊',
    shape: 'fox',
  },
  {
    id: 1,
    defaultName: 'Cobalt',
    color: '#4cc9f0',
    hex: 0x4cc9f0,
    key: 'V',
    code: 'KeyV',
    emoji: '🦉',
    shape: 'owl',
  },
  {
    id: 2,
    defaultName: 'Emerald',
    color: '#2fd68c',
    hex: 0x2fd68c,
    key: 'M',
    code: 'KeyM',
    emoji: '🐸',
    shape: 'frog',
  },
  {
    id: 3,
    defaultName: 'Amber',
    color: '#f6c453',
    hex: 0xf6c453,
    key: 'P',
    code: 'KeyP',
    emoji: '🦁',
    shape: 'lion',
  },
];

export const ITEMS = {
  shield: {
    id: 'shield',
    name: 'Snake Shield',
    icon: '🛡️',
    desc: 'Auto-escape the next snake without playing its trial!',
    passive: true,
  },
  loaded: {
    id: 'loaded',
    name: 'Loaded Die',
    icon: '🎯',
    desc: 'Pick your exact roll (1–6) this turn.',
    passive: false,
  },
  double: {
    id: 'double',
    name: 'Double Dice',
    icon: '🎲',
    desc: 'Roll two dice and move the combined total!',
    passive: false,
  },
  swap: {
    id: 'swap',
    name: 'Position Swap',
    icon: '🔄',
    desc: 'Trade board positions with another player before rolling.',
    passive: false,
  },
};

export const ITEM_POOL = ['shield', 'loaded', 'double', 'swap'];

export const SPECIAL_META = {
  shield: { icon: '🛡️', label: 'SHIELD', color: '#4cc9f0', hex: 0x2682a8 },
  chaos: { icon: '❓', label: 'CHAOS', color: '#f6c453', hex: 0xb67b1f },
  party: { icon: '⭐', label: 'PARTY', color: '#b57bff', hex: 0x7642b8 },
  duel: { icon: '⚔️', label: 'DUEL', color: '#ff5e6c', hex: 0xb53445 },
};

export const BOARDS = {
  100: {
    size: 100,
    grid: 10,
    ladders: [
      { start: 4, end: 25, tier: 1 },
      { start: 13, end: 46, tier: 2 },
      { start: 33, end: 49, tier: 1 },
      { start: 42, end: 63, tier: 1 },
      { start: 50, end: 69, tier: 1 },
      { start: 62, end: 81, tier: 2 },
      { start: 74, end: 92, tier: 2 },
    ],
    snakes: [
      { head: 27, tail: 5, tier: 1, colorA: '#e04f5f', colorB: '#6a1322' },
      { head: 40, tail: 3, tier: 2, colorA: '#9b5de5', colorB: '#3b1566' },
      { head: 43, tail: 18, tier: 1, colorA: '#f15bb5', colorB: '#6d164a' },
      { head: 54, tail: 31, tier: 1, colorA: '#ff7b00', colorB: '#6e2e00' },
      { head: 66, tail: 45, tier: 1, colorA: '#2ec4b6', colorB: '#0c4d47' },
      { head: 76, tail: 58, tier: 1, colorA: '#e63946', colorB: '#590d14' },
      { head: 89, tail: 53, tier: 2, colorA: '#8ac926', colorB: '#2a4a09' },
      { head: 97, tail: 61, tier: 3, colorA: '#ff2e63', colorB: '#4a061c' },
      { head: 99, tail: 78, tier: 3, colorA: '#ffbe0b', colorB: '#4a2b00' },
    ],
    specials: {
      11: 'shield',
      37: 'shield',
      68: 'shield',
      86: 'shield',
      16: 'chaos',
      48: 'chaos',
      72: 'chaos',
      91: 'chaos',
      22: 'party',
      56: 'party',
      83: 'party',
      29: 'duel',
      60: 'duel',
      88: 'duel',
    },
  },
  64: {
    size: 64,
    grid: 8,
    ladders: [
      { start: 3, end: 21, tier: 1 },
      { start: 12, end: 30, tier: 1 },
      { start: 24, end: 42, tier: 2 },
      { start: 35, end: 53, tier: 2 },
      { start: 44, end: 59, tier: 2 },
    ],
    snakes: [
      { head: 19, tail: 6, tier: 1, colorA: '#e04f5f', colorB: '#6a1322' },
      { head: 32, tail: 14, tier: 1, colorA: '#9b5de5', colorB: '#3b1566' },
      { head: 47, tail: 26, tier: 2, colorA: '#ff7b00', colorB: '#6e2e00' },
      { head: 56, tail: 36, tier: 2, colorA: '#2ec4b6', colorB: '#0c4d47' },
      { head: 62, tail: 40, tier: 3, colorA: '#ff2e63', colorB: '#4a061c' },
    ],
    specials: {
      9: 'shield',
      38: 'shield',
      15: 'chaos',
      49: 'chaos',
      28: 'party',
      52: 'party',
      22: 'duel',
      45: 'duel',
    },
  },
};

export function getTileGridCoords(tileNumber, gridSize) {
  const zeroBased = Math.max(0, Math.min(gridSize * gridSize - 1, tileNumber - 1));
  const row = Math.floor(zeroBased / gridSize);
  const colInRow = zeroBased % gridSize;
  const col = row % 2 === 0 ? colInRow : gridSize - 1 - colInRow;
  return { row, col };
}
