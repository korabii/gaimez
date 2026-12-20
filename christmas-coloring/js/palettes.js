/**
 * Normal (Classic) and Sparkly (Glitter) color palettes for kids.
 */

export const NORMAL_COLORS = [
  { id: 'santa-red',    name: 'Santa Red',    hex: '#e53935' },
  { id: 'candy-pink',   name: 'Candy Pink',   hex: '#ff6fa5' },
  { id: 'carrot',       name: 'Carrot Orange',hex: '#fb8c00' },
  { id: 'star-gold',    name: 'Star Gold',    hex: '#ffb300' },
  { id: 'sunny-yellow', name: 'Sunny Yellow', hex: '#ffe14d' },
  { id: 'holly-green',  name: 'Holly Green',  hex: '#2ea44f' },
  { id: 'pine-green',   name: 'Pine Green',   hex: '#19693b' },
  { id: 'mint',         name: 'Peppermint',   hex: '#4cd3a9' },
  { id: 'frost-blue',   name: 'Frost Blue',   hex: '#4fc3f7' },
  { id: 'royal-blue',   name: 'Winter Blue',  hex: '#2b6be6' },
  { id: 'berry-purple', name: 'Berry Purple', hex: '#8e44ad' },
  { id: 'lavender',     name: 'Sugar Plum',   hex: '#b989f7' },
  { id: 'gingerbread',  name: 'Gingerbread',  hex: '#a86234' },
  { id: 'warm-peach',   name: 'Warm Peach',   hex: '#ffcda8' },
  { id: 'snow-white',   name: 'Snow White',   hex: '#ffffff' },
  { id: 'coal-dark',    name: 'Coal Black',   hex: '#323846' },
];

export const SPARKLY_COLORS = [
  {
    id: 'sparkle-ruby',
    name: 'Ruby Glitter',
    sparkly: true,
    hex: '#e0244a',
    flecks: ['#ff9eb5', '#ffffff', '#ffd1dc', '#b30f32', '#ff4d73'],
    twinkle: '#fff0f5',
    swatch: 'linear-gradient(135deg, #ff5e7e 0%, #d91c43 50%, #ff99b2 100%)',
  },
  {
    id: 'sparkle-fairy',
    name: 'Fairy Pink',
    sparkly: true,
    hex: '#ff5ea8',
    flecks: ['#ffd4eb', '#ffffff', '#ff99cc', '#d63384', '#ffe8f5'],
    twinkle: '#ffffff',
    swatch: 'linear-gradient(135deg, #ff99cc 0%, #f04296 50%, #ffd6eb 100%)',
  },
  {
    id: 'sparkle-rosegold',
    name: 'Rose Gold',
    sparkly: true,
    hex: '#e89687',
    flecks: ['#fff1e6', '#ffffff', '#f7c5b8', '#c46a5c', '#ffe0a3'],
    twinkle: '#fff7eb',
    swatch: 'linear-gradient(135deg, #ffd1c4 0%, #db7f70 50%, #ffe6b8 100%)',
  },
  {
    id: 'sparkle-gold',
    name: 'Golden Starlight',
    sparkly: true,
    hex: '#f5b800',
    flecks: ['#fff7b3', '#ffffff', '#ffe066', '#cc8400', '#ffea99'],
    twinkle: '#fffbe0',
    swatch: 'linear-gradient(135deg, #fff099 0%, #e69d00 50%, #ffeb80 100%)',
  },
  {
    id: 'sparkle-emerald',
    name: 'Emerald Tinsel',
    sparkly: true,
    hex: '#1ca65c',
    flecks: ['#a8f5c7', '#ffffff', '#5ce69b', '#0d6e3a', '#d4ffea'],
    twinkle: '#e8fff2',
    swatch: 'linear-gradient(135deg, #6ef0a6 0%, #138548 50%, #b8ffd6 100%)',
  },
  {
    id: 'sparkle-mint',
    name: 'Mint Frost',
    sparkly: true,
    hex: '#2ad1b2',
    flecks: ['#c4fff3', '#ffffff', '#7df2dc', '#148f77', '#e6fff9'],
    twinkle: '#ffffff',
    swatch: 'linear-gradient(135deg, #8ff7e4 0%, #1cb396 50%, #d4fff7 100%)',
  },
  {
    id: 'sparkle-ice',
    name: 'Ice Princess',
    sparkly: true,
    hex: '#30a7f5',
    flecks: ['#cceeff', '#ffffff', '#80d4ff', '#166ec4', '#e8f8ff'],
    twinkle: '#ffffff',
    swatch: 'linear-gradient(135deg, #99ddff 0%, #1d87d9 50%, #d9f3ff 100%)',
  },
  {
    id: 'sparkle-galaxy',
    name: 'Midnight Galaxy',
    sparkly: true,
    hex: '#3c50cc',
    flecks: ['#b8c8ff', '#ffffff', '#7fa1ff', '#1e2878', '#ffe885'],
    twinkle: '#fff7c2',
    swatch: 'linear-gradient(135deg, #7c96ff 0%, #2a399e 50%, #c9b3ff 100%)',
  },
  {
    id: 'sparkle-plum',
    name: 'Sugar Plum',
    sparkly: true,
    hex: '#9a4ce6',
    flecks: ['#e5ccff', '#ffffff', '#c78cff', '#6424a8', '#ffd6f5'],
    twinkle: '#f7ebff',
    swatch: 'linear-gradient(135deg, #d199ff 0%, #7d32cc 50%, #f0ccff 100%)',
  },
  {
    id: 'sparkle-copper',
    name: 'Copper Bell',
    sparkly: true,
    hex: '#dc7234',
    flecks: ['#ffd6b3', '#ffffff', '#ffa966', '#9e4314', '#ffebcc'],
    twinkle: '#fff2e0',
    swatch: 'linear-gradient(135deg, #ffb880 0%, #bf571d 50%, #ffe0b8 100%)',
  },
  {
    id: 'sparkle-silver',
    name: 'Silver Snow',
    sparkly: true,
    hex: '#bac7d9',
    flecks: ['#ffffff', '#eef5ff', '#92a5bd', '#dce8f7', '#fff8d6'],
    twinkle: '#ffffff',
    swatch: 'linear-gradient(135deg, #eef4fc 0%, #98aac2 50%, #ffffff 100%)',
  },
  {
    id: 'sparkle-rainbow',
    name: 'Rainbow Magic',
    sparkly: true,
    rainbow: true,
    hex: '#ff6b9d',
    flecks: ['#ffffff', '#ffe866', '#7ef7c9', '#8cd3ff', '#ffa6e2'],
    twinkle: '#ffffff',
    swatch: 'linear-gradient(135deg, #ff5e7e 0%, #ffcb47 25%, #4ce08a 50%, #4cb8ff 75%, #c57bff 100%)',
  },
];

export const BRUSH_SIZES = [
  { id: 'small',  label: 'Small',  radius: 10 },
  { id: 'medium', label: 'Medium', radius: 22 },
  { id: 'jumbo',  label: 'Jumbo',  radius: 38 },
];

export function hexToRgb(hex) {
  const clean = hex.replace('#', '');
  const n = parseInt(clean, 16);
  return {
    r: (n >> 16) & 255,
    g: (n >> 8) & 255,
    b: n & 255,
  };
}

export function hslToHex(h, s, l) {
  const sNorm = s / 100;
  const lNorm = l / 100;
  const k = (n) => (n + h / 30) % 12;
  const a = sNorm * Math.min(lNorm, 1 - lNorm);
  const f = (n) => lNorm - a * Math.max(-1, Math.min(k(n) - 3, Math.min(9 - k(n), 1)));
  const toHex = (x) => Math.round(255 * x).toString(16).padStart(2, '0');
  return `#${toHex(f(0))}${toHex(f(8))}${toHex(f(4))}`;
}
