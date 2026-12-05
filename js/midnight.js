// Blue-black versions of the Katrina Collection. Each piece is the purple original with its
// purples and plums swapped for inky navy and moonlit blue; pink hearts and gold candlelight stay.
const MAP = {
  '#1d1626': '#0b1020', '#2e2236': '#141b2e', '#2a1f33': '#121a2c', '#3a2540': '#18213a', '#3d2b4d': '#1c2944',
  '#2b2450': '#101a3a', '#4a2a66': '#1d2d5c', '#4a3a4f': '#243045', '#4a3a5a': '#26365a', '#5b3580': '#243f7c',
  '#6b3f8f': '#2d4a8c', '#6b4f9a': '#35589e', '#7a5a96': '#45679e', '#8a7a9f': '#6c7f9f', '#b79ad6': '#8eaadc',
  '#b9a3ec': '#9ab6ec', '#c9b6f2': '#a9c0ee', '#d58ad6': '#7fa6e6', '#d8b8ff': '#b4ceff', '#e8d3ff': '#d0e0ff',
  '#f3eaff': '#e8f0ff',
};
const RE = new RegExp(Object.keys(MAP).join('|'), 'gi');

export function bluify(svg) {
  return svg
    .replace(RE, (m) => MAP[m.toLowerCase()])
    // Give gradients, patterns and clips their own ids so both versions can sit in one room.
    .replace(/id="([\w-]+)"/g, 'id="$1-bb"')
    .replace(/url\(#([\w-]+)\)/g, 'url(#$1-bb)');
}

export const BLUE = ' (blue-black)';
