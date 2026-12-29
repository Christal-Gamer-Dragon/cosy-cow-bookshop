// Sprinkle & Stack, the decorating café in Buttercup Bay: every plate, piece and topping you can
// build with, and what cows can wish for. Drawings are in sweetart.js, the screens in sweetshop.js.
//
// A dish is { k: kind, p: plate id, l: pieces in the order they went on }. A piece is an id, or
// { i: id, x, y, b } for a topping you can drag (y counts from the top of the food, or from the
// plate when b is 1).
import { hotelSeason } from './hotelseason.js?v=202612290040';

export const KINDS = {
  cake: { name: 'Cake', what: 'Stack sponges and fillings, then ice it', icon: '🎂', main: 'sponge', tabs: ['plate', 'sponge', 'fill', 'coat', 'drip', 'sprinkle', 'deco', 'extra'] },
  cupcake: { name: 'Cupcake', what: 'Pick a case and swirl on the frosting', icon: '🧁', main: 'cup', tabs: ['plate', 'case', 'cup', 'frost', 'drip', 'sprinkle', 'deco', 'extra'] },
  ice: { name: 'Ice cream', what: 'Cones, sundaes and up to 4 scoops', icon: '🍨', main: 'scoop', tabs: ['plate', 'cone', 'scoop', 'drip', 'sprinkle', 'deco', 'extra'] },
  sand: { name: 'Sandwich', what: 'Bread, greens, sauce and tall fillings', icon: '🥪', main: 'layer', tabs: ['plate', 'bread', 'layer', 'green', 'spread', 'pick'] },
  pizza: { name: 'Pizza', what: 'Sauce it, cheese it, scatter toppings', icon: '🍕', main: 'ptop', flat: 1, tabs: ['plate', 'crust', 'psauce', 'pcheese', 'ptop', 'pick'] },
  cookie: { name: 'Cookie', what: 'A giant cookie to ice and pipe', icon: '🍪', main: 'shape', flat: 1, tabs: ['plate', 'shape', 'dough', 'glaze', 'pipe', 'sprinkle', 'deco', 'extra'] },
  taco: { name: 'Taco', what: 'Fill a shell to the brim', icon: '🌮', main: 'tfill', tabs: ['plate', 'shell', 'tfill', 'salsa', 'dust', 'pick'] },
};
// What a dish cannot go out without, and what to call each when it is missing.
const MUST = { cake: ['sponge'], cupcake: ['case', 'cup', 'frost'], ice: ['cone', 'scoop'], sand: ['bread', 'layer'], pizza: ['crust', 'psauce'], cookie: ['shape', 'dough'], taco: ['shell', 'tfill'] };
const CALLED = { plate: 'a plate', sponge: 'a sponge', case: 'a paper case', cup: 'a cake', frost: 'some frosting', cone: 'a base', scoop: 'a scoop', bread: 'some bread', layer: 'a filling', crust: 'a crust', psauce: 'some sauce', shape: 'a cookie shape', dough: 'some dough', glaze: 'some icing', shell: 'a shell', tfill: 'a filling' };
// how: one = one at a time (tap again to take it off), stack = each tap adds another on top,
// free = toppings you can add several of and drag about.
// needs: a piece from one of these has to be there first.
export const CATS = {
  plate: { name: 'Plate', how: 'one', tip: 'First, choose a plate.' },
  sponge: { name: 'Sponge', how: 'stack', max: 4, tip: 'Tap to stack up to 4 sponges.' },
  fill: { name: 'Filling', how: 'stack', max: 4, needs: ['sponge'], tip: 'Spread a filling on top, then add another sponge.' },
  coat: { name: 'Icing', how: 'one', needs: ['sponge'], tip: 'Ice the whole cake, with a slice cut out to show the layers. Skip it for a naked cake.' },
  case: { name: 'Case', how: 'one', tip: 'Pick a paper case.' },
  cup: { name: 'Cake', how: 'one', needs: ['case'], tip: 'Which cake goes in the case?' },
  frost: { name: 'Frosting', how: 'stack', max: 3, needs: ['cup'], tip: 'Tap to swirl up to 3 frostings, one on the other.' },
  cone: { name: 'Base', how: 'one', tip: 'A cone, a bowl or a tall glass?' },
  scoop: { name: 'Scoops', how: 'stack', max: 4, needs: ['cone'], tip: 'Tap to pile up to 4 scoops.' },
  drip: { name: 'Sauce', how: 'one', needs: ['sponge', 'frost', 'scoop'], tip: 'Pour a sauce over the top.' },
  sprinkle: { name: 'Sprinkles', how: 'one', needs: ['sponge', 'frost', 'scoop', 'dough'], tip: 'Shake something over it.' },
  deco: { name: 'Toppings', how: 'free', needs: ['sponge', 'frost', 'scoop', 'dough'], tip: 'Add as many as you like, and drag them where you want them.' },
  extra: { name: 'Extras', how: 'free', needs: ['sponge', 'frost', 'scoop', 'dough'], tip: 'The finishing touch. Drag to move, or into the bin.' },
  bread: { name: 'Bread', how: 'one', tip: 'Pick a bread. The lid goes on by itself when you finish.' },
  layer: { name: 'Fillings', how: 'stack', needs: ['bread'], tip: 'Tap to pile them up, in any order.' },
  green: { name: 'Greens', how: 'stack', needs: ['bread'], tip: 'Something crunchy and green.' },
  spread: { name: 'Sauce', how: 'stack', needs: ['bread'], tip: 'A good dollop of sauce.' },
  pick: { name: 'Extras', how: 'free', needs: ['layer', 'green', 'spread', 'psauce', 'tfill'], tip: 'Picks for the top and little sides for the plate. Drag to move.' },
  crust: { name: 'Crust', how: 'one', tip: 'Roll out a crust.' },
  psauce: { name: 'Sauce', how: 'one', needs: ['crust'], tip: 'Spread a sauce to the edges.' },
  pcheese: { name: 'Cheese', how: 'one', needs: ['psauce'], tip: 'Melt some cheese over it, or leave it off.' },
  ptop: { name: 'Toppings', how: 'stack', max: 4, needs: ['psauce'], tip: 'Each tap scatters a handful. Up to 4 handfuls fit.' },
  shape: { name: 'Shape', how: 'one', tip: 'Choose a cookie cutter.' },
  dough: { name: 'Dough', how: 'one', needs: ['shape'], tip: 'Which dough will you bake?' },
  glaze: { name: 'Icing', how: 'one', needs: ['dough'], tip: 'Flood the top with smooth icing.' },
  pipe: { name: 'Piping', how: 'one', needs: ['glaze'], tip: 'Pipe a pattern on the icing.' },
  shell: { name: 'Shell', how: 'one', tip: 'Pick a shell for your taco.' },
  tfill: { name: 'Fillings', how: 'stack', max: 5, needs: ['shell'], tip: 'Tap to fill it up, with up to 5 fillings.' },
  salsa: { name: 'Salsa', how: 'one', needs: ['tfill'], tip: 'Drizzle a sauce along the top.' },
  dust: { name: 'Sprinkle', how: 'one', needs: ['tfill'], tip: 'A last little sprinkle.' },
};
export const SAND_MAX = 8; // fillings, greens and sauces together
export const FREE_MAX = 12; // toppings and extras together

// id, category, name, price, dishes made before it unlocks, colour, second colour, what cows call it
const P = (id, cat, name, price, at, c, c2 = '', tags = '') => ({ id, cat, name, price, at, c, c2, tags: tags ? tags.split(' ') : [] });
export const PIECES = [
  // plates
  P('p-cream', 'plate', 'Cream china', 20, 0, '#fffaf0', '#ead9c4'), P('p-ging', 'plate', 'Pink gingham', 30, 0, '#ffe3ec', '#ff9fbf', 'pink'),
  P('p-daisy', 'plate', 'Daisy meadow', 40, 0, '#dff3e4', '#fff', 'floral green'), P('p-cow', 'plate', 'Cow patches', 40, 0, '#ffffff', '#7a5a4e'),
  P('p-dots', 'plate', 'Blue polka dots', 50, 0, '#cfe6fb', '#fff', 'blue'), P('p-board', 'plate', 'Little wood board', 50, 0, '#dca56a', '#b87f48'),
  P('p-berry', 'plate', 'Strawberry patch', 60, 3, '#fff6f8', '#f2607c', 'fruity'), P('p-shell', 'plate', 'Pearly shell', 80, 6, '#ffe6dc', '#f3b8a4'),
  P('p-rain', 'plate', 'Rainbow rim', 90, 10, '#fff', '#ff8fa3', 'rainbow'), P('p-stand', 'plate', 'Mint cake stand', 120, 14, '#c9efdf', '#8fd0b8', 'green'),
  P('p-stars', 'plate', 'Night sky', 140, 20, '#4f4a86', '#ffe08a', 'sparkly'), P('p-gold', 'plate', 'Gold lace', 200, 30, '#fffdf4', '#e2b04a', 'sparkly'),
  // cake
  P('s-van', 'sponge', 'Vanilla sponge', 60, 0, '#f7dc9c', '#e9bd6c'), P('s-choc', 'sponge', 'Chocolate sponge', 70, 0, '#96644a', '#74482f', 'choc'),
  P('s-straw', 'sponge', 'Strawberry sponge', 80, 0, '#ffb7c8', '#f08fa8', 'pink fruity'), P('s-lemon', 'sponge', 'Lemon sponge', 80, 0, '#fff0a0', '#f0d25c', 'fruity'),
  P('s-velvet', 'sponge', 'Red velvet', 100, 4, '#d0566a', '#ad3d54', 'choc'), P('s-blue', 'sponge', 'Blueberry sponge', 100, 8, '#b7a9ee', '#8d7bd4', 'fruity blue'),
  P('s-matcha', 'sponge', 'Matcha sponge', 120, 12, '#bcd98d', '#95b862', 'green'), P('s-rain', 'sponge', 'Rainbow sponge', 160, 18, '#ffc2cf', '#ff8fa3', 'rainbow'),
  P('f-cream', 'fill', 'Whipped cream', 30, 0, '#fffdf6', '#eadfcf', 'creamy'), P('f-jam', 'fill', 'Strawberry jam', 35, 0, '#e8506c', '#c23853', 'fruity'),
  P('f-butter', 'fill', 'Pink buttercream', 40, 0, '#ffc4d6', '#f39ab6', 'pink creamy'), P('f-ganache', 'fill', 'Chocolate ganache', 45, 0, '#6f4632', '#523122', 'choc'),
  P('f-curd', 'fill', 'Lemon curd', 45, 5, '#ffdf57', '#ebc02f', 'fruity'), P('f-caramel', 'fill', 'Salted caramel', 55, 9, '#e09a4a', '#bd7a30', ''),
  P('f-berry', 'fill', 'Berries and cream', 70, 15, '#fff7f2', '#e8506c', 'fruity creamy'),
  P('c-white', 'coat', 'Vanilla cloud', 90, 0, '#fffaf0', '#eadcc8', 'creamy'), P('c-pink', 'coat', 'Rose buttercream', 100, 0, '#ffc9d9', '#f3a0ba', 'pink creamy'),
  P('c-choc', 'coat', 'Chocolate fudge', 110, 0, '#8a5a42', '#6b412c', 'choc'), P('c-mint', 'coat', 'Mint cream', 110, 0, '#c3ecd8', '#93cfb3', 'green creamy'),
  P('c-lav', 'coat', 'Lavender icing', 130, 7, '#d9cbf7', '#b49fe6', 'floral'), P('c-sky', 'coat', 'Seaside blue', 130, 11, '#bfe2f8', '#8cc2e6', 'blue'),
  P('c-ombre', 'coat', 'Sunset ombré', 180, 22, '#ffd29a', '#ff9fb6', 'pink'),
  // cupcakes
  P('w-pink', 'case', 'Pink case', 15, 0, '#ffb0c8', '#ee85a6', 'pink'), P('w-blue', 'case', 'Blue stripes', 15, 0, '#a9d3f3', '#fff', 'blue'),
  P('w-mint', 'case', 'Mint case', 15, 0, '#a9dfc6', '#7fc4a5', 'green'), P('w-brown', 'case', 'Bakery brown', 15, 0, '#c9976b', '#a87548'),
  P('w-dots', 'case', 'Butter dots', 25, 4, '#ffe08a', '#fff'), P('w-cow', 'case', 'Cow patches', 30, 8, '#fff', '#7a5a4e'), P('w-gold', 'case', 'Gold foil', 60, 16, '#f3c95f', '#d79f33', 'sparkly'),
  P('u-van', 'cup', 'Vanilla', 40, 0, '#f7dc9c', '#e9bd6c'), P('u-choc', 'cup', 'Chocolate', 45, 0, '#96644a', '#74482f', 'choc'),
  P('u-straw', 'cup', 'Strawberry', 50, 0, '#ffb7c8', '#f08fa8', 'pink fruity'), P('u-carrot', 'cup', 'Carrot', 50, 0, '#dc9a58', '#b9773a'),
  P('u-blue', 'cup', 'Blueberry', 60, 6, '#b7a9ee', '#8d7bd4', 'fruity blue'), P('u-velvet', 'cup', 'Red velvet', 70, 12, '#d0566a', '#ad3d54', 'choc'),
  P('r-van', 'frost', 'Vanilla swirl', 40, 0, '#fffaf0', '#e6d6c0', 'creamy'), P('r-pink', 'frost', 'Strawberry swirl', 45, 0, '#ffc0d3', '#f094b1', 'pink fruity creamy'),
  P('r-choc', 'frost', 'Chocolate swirl', 45, 0, '#96644a', '#74482f', 'choc creamy'), P('r-mint', 'frost', 'Mint swirl', 50, 0, '#bfebd6', '#8ccdb0', 'green creamy'),
  P('r-sky', 'frost', 'Bubblegum swirl', 55, 5, '#bcdff8', '#8abfe6', 'blue creamy'), P('r-lem', 'frost', 'Lemon swirl', 55, 9, '#fff0a0', '#eccf5a', 'fruity creamy'),
  P('r-lav', 'frost', 'Lavender swirl', 65, 14, '#d9cbf7', '#b49fe6', 'floral creamy'),
  // ice cream
  P('n-cone', 'cone', 'Waffle cone', 30, 0, '#edbb78', '#c88d48'), P('n-glass', 'cone', 'Sundae glass', 50, 0, '#dff1fb', '#a9d3ea'),
  P('n-bowl', 'cone', 'Pink bowl', 40, 0, '#ffc0d3', '#f094b1', 'pink'), P('n-wbowl', 'cone', 'Waffle bowl', 60, 4, '#edbb78', '#c88d48'),
  P('n-choc', 'cone', 'Dipped cone', 60, 10, '#edbb78', '#74482f', 'choc'), P('n-boat', 'cone', 'Banana boat', 90, 16, '#fff0a0', '#e9c95a', 'fruity'),
  P('i-van', 'scoop', 'Vanilla bean', 40, 0, '#fff3cf', '#e8cf95', 'creamy'), P('i-straw', 'scoop', 'Strawberry', 45, 0, '#ffb3c7', '#e8728f', 'pink fruity'),
  P('i-choc', 'scoop', 'Chocolate', 45, 0, '#9b6a50', '#74482f', 'choc'), P('i-mint', 'scoop', 'Mint choc chip', 50, 0, '#bdeed8', '#6f4632', 'green choc'),
  P('i-cookie', 'scoop', 'Cookies and cream', 55, 4, '#f6f0ea', '#5d4a44', 'creamy'), P('i-mango', 'scoop', 'Mango', 55, 7, '#ffc766', '#f0a23c', 'fruity'),
  P('i-blue', 'scoop', 'Blueberry ripple', 60, 11, '#cdc2f5', '#7c69c8', 'fruity blue'), P('i-pist', 'scoop', 'Pistachio', 65, 15, '#cfe0a0', '#9db865', 'green'),
  P('i-candy', 'scoop', 'Cotton candy', 80, 21, '#bfe0fa', '#ffb3d1', 'pink blue'),
  // sauces and sprinkles for anything sweet
  P('d-straw', 'drip', 'Strawberry sauce', 30, 0, '#ee5a78', '#c93f5d', 'fruity'), P('d-choc', 'drip', 'Chocolate sauce', 30, 0, '#6f4632', '#523122', 'choc'),
  P('d-caramel', 'drip', 'Caramel', 35, 0, '#e09a4a', '#bd7a30'), P('d-white', 'drip', 'White chocolate', 40, 0, '#fff6e2', '#e3d2b5', 'choc creamy'),
  P('d-honey', 'drip', 'Meadow honey', 45, 5, '#ffc84a', '#e0a020'), P('d-blue', 'drip', 'Blueberry sauce', 50, 9, '#7c69c8', '#5d4ca6', 'fruity blue'),
  P('d-pink', 'drip', 'Pink glaze', 55, 13, '#ff9fc0', '#ee7aa2', 'pink'), P('d-star', 'drip', 'Starlight glaze', 120, 25, '#6a62b8', '#ffe9a8', 'sparkly blue'),
  P('k-rain', 'sprinkle', 'Rainbow sprinkles', 20, 0, '#ff8fa3', '#8fd3c0', 'rainbow'), P('k-choc', 'sprinkle', 'Chocolate curls', 25, 0, '#74482f', '#96644a', 'choc'),
  P('k-pearl', 'sprinkle', 'Sugar pearls', 30, 0, '#ffffff', '#ffd9e6', 'sparkly'), P('k-heart', 'sprinkle', 'Candy hearts', 30, 0, '#ff8fb1', '#ffc4d6', 'pink'),
  P('k-nut', 'sprinkle', 'Toasted nuts', 30, 6, '#d9a463', '#b87f48'), P('k-star', 'sprinkle', 'Golden stars', 50, 12, '#ffd45c', '#ffe9a8', 'sparkly'),
  P('k-petal', 'sprinkle', 'Rose petals', 50, 17, '#ffa9bf', '#ffd0dc', 'floral pink'),
  P('t-straw', 'deco', 'Strawberry', 25, 0, '#f2506c', '', 'fruity'), P('t-cherry', 'deco', 'Cherry', 20, 0, '#d93a55', '', 'fruity'),
  P('t-blue', 'deco', 'Blueberries', 25, 0, '#6f7fd0', '', 'fruity blue'), P('t-cream', 'deco', 'Cream dollop', 20, 0, '#fffdf6', '', 'creamy'),
  P('t-mint', 'deco', 'Mint leaf', 15, 0, '#7cc576', '', 'green'), P('t-mallow', 'deco', 'Marshmallows', 20, 0, '#fff', '#ffc4d6', 'pink'),
  P('t-orange', 'deco', 'Orange slice', 25, 3, '#ffb04a', '', 'fruity'), P('t-cookie', 'deco', 'Choc chip cookie', 35, 5, '#e3ae6c', '', 'choc'),
  P('t-mac', 'deco', 'Macaron', 45, 7, '#c9b2f0', ''), P('t-daisy', 'deco', 'Sugar daisy', 40, 9, '#fff', '', 'floral'),
  P('t-kiss', 'deco', 'Meringue kiss', 40, 11, '#ffd6e4', '', 'pink creamy'), P('t-rose', 'deco', 'Icing rose', 60, 13, '#ff9fbb', '', 'floral pink'),
  P('t-shell', 'deco', 'Sugar shell', 60, 18, '#ffd2c2', ''), P('t-gem', 'deco', 'Candy gem', 90, 24, '#9fd8f5', '', 'sparkly blue'),
  P('e-candle', 'extra', 'Birthday candle', 20, 0, '#ff9fbf', '#fff'), P('e-wafer', 'extra', 'Wafer curl', 30, 0, '#edbb78', '#c88d48'),
  P('e-umb', 'extra', 'Paper umbrella', 35, 0, '#ff8fb1', '#ffe08a', 'pink'), P('e-choc', 'extra', 'Chocolate bar', 40, 0, '#74482f', '', 'choc'),
  P('e-flag', 'extra', 'Little flag', 35, 4, '#8fd3c0', '', 'green'), P('e-heart', 'extra', 'Heart topper', 45, 8, '#ff6f91', '', 'pink'),
  P('e-cow', 'extra', 'Sugar cow', 80, 10, '#fff', ''), P('e-bunt', 'extra', 'Mini bunting', 90, 15, '#ffd36e', '', 'rainbow'), P('e-spark', 'extra', 'Sparkler', 100, 20, '#ffe08a', '', 'sparkly'),
  // sandwiches (all veggie, of course)
  P('b-white', 'bread', 'Farmhouse white', 30, 0, '#fff0d2', '#dca262'), P('b-bun', 'bread', 'Sesame bun', 35, 0, '#f0b566', '#d08d3f'),
  P('b-brown', 'bread', 'Seeded brown', 35, 0, '#d9ab78', '#a06d40'), P('b-bagel', 'bread', 'Bagel', 40, 0, '#e2a45c', '#c07f38'),
  P('b-crois', 'bread', 'Croissant', 55, 5, '#f0b866', '#cd8a3c'), P('b-pretz', 'bread', 'Pretzel bun', 60, 10, '#a8623a', '#804524'), P('b-rose', 'bread', 'Beetroot bun', 70, 17, '#e58aa4', '#c4627f', 'pink'),
  P('l-cheese', 'layer', 'Cheddar', 25, 0, '#ffc94d', '#e8a92c', 'cheesy'), P('l-tom', 'layer', 'Tomato', 20, 0, '#f0604f', '#ffb0a0', 'veggie'),
  P('l-egg', 'layer', 'Fried egg', 30, 0, '#fffdf6', '#ffc02e'), P('l-cuc', 'layer', 'Cucumber', 20, 0, '#d5efb0', '#5fa854', 'veggie green'),
  P('l-moz', 'layer', 'Mozzarella', 35, 3, '#fffbee', '#e6dcc6', 'cheesy'), P('l-avo', 'layer', 'Avocado', 40, 5, '#d4e58a', '#6f9f4a', 'green'),
  P('l-pep', 'layer', 'Roast peppers', 35, 8, '#f58a3c', '#e8552f', 'veggie'), P('l-mush', 'layer', 'Mushrooms', 35, 11, '#efe0cc', '#b58f6c', 'veggie'),
  P('l-fal', 'layer', 'Falafel', 45, 14, '#b9803f', '#8d5c2a'), P('l-berry', 'layer', 'Strawberry slices', 45, 19, '#ff6f86', '#ffd0d8', 'pink'),
  P('g-let', 'green', 'Lettuce', 15, 0, '#9bd672', '#6fb04c', 'green'), P('g-rock', 'green', 'Rocket', 20, 0, '#6fb055', '#4c8a3c', 'green'),
  P('g-spin', 'green', 'Spinach', 20, 0, '#58a05a', '#3b7b45', 'green'), P('g-cress', 'green', 'Cress', 20, 4, '#b4df86', '#7dbb55', 'green'), P('g-purp', 'green', 'Red cabbage', 25, 9, '#b98ad6', '#8e5bb0', 'veggie'),
  P('h-mayo', 'spread', 'Mayonnaise', 15, 0, '#fff8dc', '#e6d9ae', 'creamy'), P('h-ketch', 'spread', 'Tomato ketchup', 15, 0, '#e8483c', '#c2332a'),
  P('h-must', 'spread', 'Honey mustard', 20, 0, '#f3bf36', '#d19c1a'), P('h-pesto', 'spread', 'Basil pesto', 25, 3, '#8fb94a', '#6a9330', 'green'),
  P('h-hum', 'spread', 'Houmous', 25, 7, '#ecd2a0', '#cdab70', 'creamy'), P('h-beet', 'spread', 'Beetroot dip', 30, 13, '#e8679a', '#c04a7a', 'pink'),
  P('x-olive', 'pick', 'Olive pick', 15, 0, '#8fae4c', '', 'veggie'), P('x-flag', 'pick', 'Cow flag', 20, 0, '#fff', ''),
  P('x-crisp', 'pick', 'Crisps', 25, 0, '#ffd36e', ''), P('x-cherry', 'pick', 'Cherry tomatoes', 25, 0, '#f0604f', '', 'veggie'),
  P('x-pickle', 'pick', 'Pickle', 25, 4, '#8fbf5a', '', 'green veggie'), P('x-chips', 'pick', 'Cone of chips', 45, 8, '#ffd36e', ''),
  P('x-basil', 'pick', 'Basil sprig', 15, 0, '#6db56a', '', 'green'), P('x-lime', 'pick', 'Lime wedge', 15, 0, '#a5d65c', '', 'green fruity'),
  P('x-dip', 'pick', 'Garlic dip', 30, 6, '#fffaf0', '', 'creamy'), P('x-guac', 'pick', 'Guacamole pot', 40, 10, '#b5d46a', '', 'green creamy'), P('x-chilli', 'pick', 'Little chilli', 20, 14, '#e8483c', '', 'spicy'),
  P('x-soup', 'pick', 'Tomato soup', 60, 12, '#f0774f', '', 'veggie'), P('x-daisy', 'pick', 'Edible daisy', 40, 16, '#fff', '', 'floral'),
  // pizza (veggie too)
  P('z-class', 'crust', 'Classic', 40, 0, '#efc07a', '#cf9148'), P('z-whole', 'crust', 'Wholemeal', 45, 0, '#cf9c66', '#a06d40'),
  P('z-heart', 'crust', 'Heart-shaped', 60, 0, '#efc07a', '#cf9148', 'pink'), P('z-stuff', 'crust', 'Cheesy stuffed', 70, 6, '#f3c983', '#cf9148', 'cheesy'),
  P('z-beet', 'crust', 'Beetroot', 70, 11, '#eb9db3', '#c4627f', 'pink'), P('z-char', 'crust', 'Starry night', 90, 18, '#6b6490', '#474168', 'sparkly'),
  P('y-tom', 'psauce', 'Tomato sauce', 25, 0, '#e2553f', '#c23d2b'), P('y-pesto', 'psauce', 'Pesto sauce', 30, 0, '#9cc255', '#769b38', 'green'),
  P('y-white', 'psauce', 'Creamy white sauce', 30, 0, '#fff3d8', '#e6d4ac', 'creamy'), P('y-bbq', 'psauce', 'Smoky sauce', 35, 7, '#9a4a2c', '#74331c', 'spicy'), P('y-pink', 'psauce', 'Pink beet sauce', 40, 13, '#f088ae', '#cf5f88', 'pink'),
  P('m-moz', 'pcheese', 'Melted mozzarella', 40, 0, '#fff0bd', '#f0cd7c', 'cheesy'), P('m-ched', 'pcheese', 'Golden cheddar', 40, 0, '#ffcf63', '#eba83a', 'cheesy'),
  P('m-blobs', 'pcheese', 'Mozzarella pools', 50, 4, '#fffbee', '#eadfc4', 'cheesy creamy'), P('m-rain', 'pcheese', 'Rainbow cheese', 90, 16, '#fff0bd', '#ff8fa3', 'cheesy rainbow'),
  P('o-tom', 'ptop', 'Cherry tomatoes', 25, 0, '#f0604f', '#ff9a86', 'veggie'), P('o-mush', 'ptop', 'Mushrooms', 25, 0, '#f3e4cf', '#b58f6c', 'veggie'),
  P('o-pep', 'ptop', 'Pepper rings', 25, 0, '#7cc05a', '#f5b53c', 'veggie green'), P('o-olive', 'ptop', 'Black olives', 25, 0, '#4a4152', '#8d8398', ''),
  P('o-basil', 'ptop', 'Basil leaves', 20, 0, '#5fae5f', '#3b7b45', 'green'), P('o-corn', 'ptop', 'Sweetcorn', 25, 3, '#ffd84a', '#e8b42c', 'veggie'),
  P('o-pine', 'ptop', 'Pineapple', 30, 5, '#ffe163', '#e5b52e', 'fruity'), P('o-onion', 'ptop', 'Red onion', 25, 8, '#d79be0', '#a05bb0', 'veggie'),
  P('o-art', 'ptop', 'Broccoli', 30, 10, '#7cbc5c', '#528f3e', 'veggie green'), P('o-egg', 'ptop', 'Tiny eggs', 45, 14, '#fffdf6', '#ffc02e', ''),
  P('o-chil', 'ptop', 'Chilli slices', 30, 17, '#e8483c', '#ffd9a8', 'spicy'), P('o-flow', 'ptop', 'Edible flowers', 60, 22, '#c9a5f0', '#ffd36e', 'floral'),
  // cookies
  P('q-round', 'shape', 'Round', 20, 0, '#eec287', '#c9914e'), P('q-heart', 'shape', 'Heart', 25, 0, '#eec287', '#c9914e'), P('q-star', 'shape', 'Star', 25, 0, '#eec287', '#c9914e'),
  P('q-cow', 'shape', 'Cow', 40, 0, '#eec287', '#c9914e'), P('q-flower', 'shape', 'Flower', 30, 4, '#eec287', '#c9914e', 'floral'), P('q-bear', 'shape', 'Teddy', 40, 9, '#eec287', '#c9914e'), P('q-book', 'shape', 'Storybook', 50, 13, '#eec287', '#c9914e'),
  P('a-van', 'dough', 'Vanilla sugar', 30, 0, '#f2cd8e', '#cf9a54'), P('a-chip', 'dough', 'Chocolate chip', 35, 0, '#e8b876', '#bd8443', 'choc'),
  P('a-choc', 'dough', 'Double chocolate', 40, 0, '#8d5d45', '#64402c', 'choc'), P('a-ging', 'dough', 'Gingerbread', 40, 3, '#cb8446', '#9c5f2b', 'spicy'),
  P('a-straw', 'dough', 'Strawberry', 45, 8, '#ffb9c8', '#e6859d', 'pink fruity'), P('a-match', 'dough', 'Matcha', 50, 15, '#bcd58b', '#8fae5b', 'green'),
  P('j-white', 'glaze', 'Snow white', 30, 0, '#fffdf8', '#e4dacd', 'creamy'), P('j-pink', 'glaze', 'Candy pink', 30, 0, '#ffb3cb', '#ee86a8', 'pink'),
  P('j-blue', 'glaze', 'Sky blue', 30, 0, '#aedaf6', '#7db8de', 'blue'), P('j-mint', 'glaze', 'Fresh mint', 30, 0, '#b5e8cf', '#83c7a7', 'green'),
  P('j-choc', 'glaze', 'Dark chocolate', 35, 2, '#6f4632', '#523122', 'choc'), P('j-lem', 'glaze', 'Lemon yellow', 35, 7, '#ffec8e', '#e8c94e', 'fruity'), P('j-lav', 'glaze', 'Lavender', 40, 12, '#d4c3f6', '#ae97e2', 'floral'),
  P('v-dots', 'pipe', 'Polka dots', 20, 0, '#fff'), P('v-strip', 'pipe', 'Candy stripes', 20, 0, '#fff', '#ff7fa3', 'pink'), P('v-face', 'pipe', 'Happy face', 30, 0, '#5a3e36'),
  P('v-heart', 'pipe', 'Little hearts', 30, 0, '#ff6f91', '', 'pink'), P('v-zig', 'pipe', 'Zigzags', 30, 5, '#ffd45c'), P('v-cow', 'pipe', 'Cow patches', 35, 8, '#7a5a4e'),
  P('v-ging', 'pipe', 'Gingham', 45, 11, '#ffffff', '#ff9fbf', 'pink'), P('v-lace', 'pipe', 'Lace and pearls', 60, 19, '#fff', '', 'sparkly'),
  // tacos
  P('ta-corn', 'shell', 'Crunchy corn', 30, 0, '#f7c95c', '#d99c30'), P('ta-soft', 'shell', 'Soft flour', 30, 0, '#f8e6c4', '#d8b483'),
  P('ta-spin', 'shell', 'Spinach', 40, 0, '#a9cf78', '#7ba34c', 'green'), P('ta-blue', 'shell', 'Blue corn', 45, 5, '#8f9fda', '#6273b5', 'blue'),
  P('ta-beet', 'shell', 'Beetroot', 45, 10, '#f096b4', '#c9658a', 'pink'), P('ta-waf', 'shell', 'Waffle', 60, 16, '#edbb78', '#c88d48'),
  P('tf-bean', 'tfill', 'Smoky beans', 25, 0, '#a5533a', '#7a3826', 'spicy'), P('tf-let', 'tfill', 'Shredded lettuce', 15, 0, '#9bd672', '#6fb04c', 'green'),
  P('tf-chee', 'tfill', 'Grated cheese', 25, 0, '#ffc94d', '#e8a92c', 'cheesy'), P('tf-tom', 'tfill', 'Diced tomato', 20, 0, '#f0604f', '#ffb0a0', 'veggie'),
  P('tf-corn', 'tfill', 'Sweetcorn', 25, 0, '#ffd84a', '#e8b42c', 'veggie'), P('tf-avo', 'tfill', 'Avocado', 40, 4, '#d4e58a', '#6f9f4a', 'green'),
  P('tf-rice', 'tfill', 'Tomato rice', 25, 6, '#ffb877', '#ef8f45', 'spicy'), P('tf-pep', 'tfill', 'Pepper strips', 30, 8, '#f58a3c', '#7cc05a', 'veggie'),
  P('tf-cauli', 'tfill', 'Crispy cauliflower', 40, 12, '#f1cf92', '#cf9c4e', 'veggie spicy'), P('tf-cab', 'tfill', 'Purple cabbage', 25, 15, '#b98ad6', '#8e5bb0', 'veggie'), P('tf-mango', 'tfill', 'Mango cubes', 40, 20, '#ffc04f', '#f09a2c', 'fruity'),
  P('sa-cream', 'salsa', 'Soured cream', 20, 0, '#fffdf6', '#e3d8c6', 'creamy'), P('sa-red', 'salsa', 'Tomato salsa', 20, 0, '#e2452f', '#b9301f', 'spicy'),
  P('sa-guac', 'salsa', 'Guacamole', 30, 0, '#a9cb5c', '#7da03a', 'green'), P('sa-chip', 'salsa', 'Smoky pink mayo', 30, 9, '#ff9f8c', '#e27862', 'pink spicy'), P('sa-lime', 'salsa', 'Lime cream', 35, 13, '#dcf29a', '#abc95c', 'green creamy'),
  P('du-herb', 'dust', 'Coriander', 10, 0, '#6db56a', '#4c8a3c', 'green'), P('du-onion', 'dust', 'Pink onions', 15, 0, '#f3a6cf', '#cf6ca2', 'pink'),
  P('du-chee', 'dust', 'Crumbled cheese', 20, 0, '#fffbee', '#e6dcc6', 'cheesy'), P('du-chil', 'dust', 'Chilli flakes', 15, 7, '#e8483c', '#b9301f', 'spicy'), P('du-petal', 'dust', 'Flower petals', 40, 18, '#c9a5f0', '#ffd36e', 'floral'),
];
// Seasonal pieces: ten for each season, in the pantry only while that season lasts. They need no dishes
// to unlock, and a dish made with one keeps it for good. Drawings are in sweetseason.js.
const Q = (season, ...a) => ({ ...P(...a), season });
export const SEASONAL = [
  Q('winter', 'p-snow', 'plate', 'Snowflake china', 80, 0, '#d3e8f8', '#a3c6e4', 'blue sparkly'), Q('winter', 's-ging', 'sponge', 'Gingerbread sponge', 90, 0, '#c98a4e', '#9c5f2b', 'spicy'),
  Q('winter', 'r-pepp', 'frost', 'Peppermint swirl', 60, 0, '#fff4f4', '#ea6a80', 'pink creamy'), Q('winter', 'i-cane', 'scoop', 'Candy cane', 65, 0, '#fff2f2', '#ea6a80', 'pink creamy'),
  Q('winter', 'k-snow', 'sprinkle', 'Snowflake sprinkles', 45, 0, '#fff', '#a3c6e4', 'sparkly blue'), Q('winter', 't-holly', 'deco', 'Sugar holly', 45, 0, '#5fae6a', '', 'green fruity'),
  Q('winter', 'e-cane', 'extra', 'Candy cane stick', 50, 0, '#e8506c', '', 'pink'), Q('winter', 'e-snow', 'extra', 'Little snowcow', 90, 0, '#fff', '', 'blue'),
  Q('winter', 'q-tree', 'shape', 'Winter tree', 45, 0, '#eec287', '#c9914e'), Q('winter', 'x-cran', 'pick', 'Cranberry pot', 40, 0, '#c22f4b', '', 'fruity'),
  Q('spring', 'p-blos', 'plate', 'Cherry blossom', 80, 0, '#fff3f7', '#f5bdd0', 'floral pink'), Q('spring', 's-blos', 'sponge', 'Blossom sponge', 90, 0, '#ffd6e2', '#f2a5bf', 'floral pink'),
  Q('spring', 'r-prim', 'frost', 'Primrose swirl', 60, 0, '#fff6c2', '#ecd377', 'floral creamy'), Q('spring', 'i-rhub', 'scoop', 'Rhubarb and custard', 65, 0, '#ffe9a6', '#f07f9b', 'fruity pink'),
  Q('spring', 'k-blos', 'sprinkle', 'Blossom sprinkles', 45, 0, '#ffc1d6', '#fff', 'floral pink'), Q('spring', 't-egg', 'deco', 'Speckled eggs', 45, 0, '#bfe3f5', '', 'choc blue'),
  Q('spring', 'e-bun', 'extra', 'Sugar bunny', 90, 0, '#fff', ''), Q('spring', 'e-tulip', 'extra', 'Sugar tulips', 60, 0, '#ff9fc0', '', 'floral pink'),
  Q('spring', 'q-egg', 'shape', 'Spring egg', 45, 0, '#eec287', '#c9914e'), Q('spring', 'x-rad', 'pick', 'Baby radishes', 40, 0, '#f05a86', '', 'veggie pink'),
  Q('summer', 'p-melon', 'plate', 'Watermelon', 80, 0, '#ff8f9d', '#63b86a', 'fruity green'), Q('summer', 's-peach', 'sponge', 'Peach sponge', 90, 0, '#ffcf9e', '#f2a066', 'fruity'),
  Q('summer', 'r-melon', 'frost', 'Watermelon swirl', 60, 0, '#ff9fae', '#e2607a', 'pink fruity creamy'), Q('summer', 'i-sun', 'scoop', 'Sunshine sorbet', 65, 0, '#ffd45c', '#ff9a3c', 'fruity'),
  Q('summer', 'k-sea', 'sprinkle', 'Seaside sprinkles', 45, 0, '#7fd0e8', '#ffd84a', 'blue'), Q('summer', 't-melon', 'deco', 'Watermelon wedge', 45, 0, '#ff6b7d', '', 'fruity pink'),
  Q('summer', 'e-lolly', 'extra', 'Ice lolly', 60, 0, '#ff7f97', '', 'fruity'), Q('summer', 'e-sun', 'extra', 'Happy sun', 70, 0, '#ffd84a', ''),
  Q('summer', 'q-sun', 'shape', 'Sunshine', 45, 0, '#eec287', '#c9914e'), Q('summer', 'x-corn', 'pick', 'Corn on the cob', 40, 0, '#ffd84a', '', 'veggie'),
  Q('fall', 'p-leaf', 'plate', 'Maple leaves', 80, 0, '#fff3df', '#e8b47c'), Q('fall', 's-pump', 'sponge', 'Pumpkin sponge', 90, 0, '#f0a050', '#c9742c', 'spicy'),
  Q('fall', 'r-pump', 'frost', 'Pumpkin spice swirl', 60, 0, '#ffb366', '#dd8030', 'spicy creamy'), Q('fall', 'i-tapp', 'scoop', 'Toffee apple', 65, 0, '#f0c078', '#c8483c', 'fruity'),
  Q('fall', 'k-leaf', 'sprinkle', 'Falling leaves', 45, 0, '#e8733a', '#f2b33c'), Q('fall', 't-pump', 'deco', 'Sugar pumpkin', 45, 0, '#f28a35', ''),
  Q('fall', 'e-apple', 'extra', 'Toffee apple stick', 60, 0, '#d9374c', '', 'fruity'), Q('fall', 'e-ghost', 'extra', 'Little ghost', 90, 0, '#fff', ''),
  Q('fall', 'q-pump', 'shape', 'Pumpkin', 45, 0, '#eec287', '#c9914e'), Q('fall', 'x-psoup', 'pick', 'Pumpkin soup', 60, 0, '#f7a03c', '', 'veggie'),
];
export const inSeason = (season = hotelSeason()) => SEASONAL.filter((p) => p.season === season);
const BY = Object.fromEntries([...PIECES, ...SEASONAL].map((p) => [p.id, p]));
export const piece = (id) => BY[id] || null;
// The season's own pieces come first. extra: ids to list as well (an order may still wish for one).
export const inCat = (cat, extra = []) => { const now = hotelSeason(); return [...SEASONAL.filter((p) => p.season === now || extra.includes(p.id)), ...PIECES].filter((p) => p.cat === cat); };
export const idOf = (x) => (typeof x === 'string' ? x : x.i);
export const ofCat = (d, cat) => d.l.map(idOf).map(piece).filter((p) => p && p.cat === cat);
export const allPieces = (d) => [d.p, ...d.l.map(idOf)].map(piece).filter(Boolean);
export const costOf = (d) => allPieces(d).reduce((t, p) => t + p.price, 0);
export const newDish = (k) => ({ k, p: '', l: [] });

const catLocked = (d, cat) => { const n = CATS[cat].needs; return !!n && !n.some((c) => ofCat(d, c).length); };
// Why a tab cannot be used yet, or '' when it can.
export function whyNot(d, cat) {
  if (cat !== 'plate' && !d.p) return 'Choose a plate first.';
  if (catLocked(d, cat)) { const n = CATS[cat].needs.find((c) => KINDS[d.k].tabs.includes(c)); return `Add ${CALLED[n] || 'something'} first.`; }
  return '';
}
// The first thing still missing before it can be served: { cat, name }, or null when it is ready.
export function missing(d) {
  const c = !d.p ? 'plate' : MUST[d.k].find((x) => !ofCat(d, x).length && !(x === 'layer' && ofCat(d, 'green').length));
  return c ? { cat: c, name: CALLED[c] } : null;
}
export const ready = (d) => !missing(d);
const isSand = (p) => ['layer', 'green', 'spread'].includes(p.cat);
const isFree = (p) => CATS[p.cat].how === 'free';
// Taking a piece away takes away whatever was standing on it (no scoops without a cone).
function tidy(d) { let n; do { n = d.l.length; d.l = d.l.filter((x) => !catLocked(d, piece(idOf(x)).cat)); } while (d.l.length !== n); return d; }

// Put a piece on. Returns '' when it went on (or came off), or why it could not.
export function addPiece(d, id, spot) {
  const p = piece(id); if (!p) return 'No such piece.';
  const why = whyNot(d, p.cat); if (why) return why;
  if (p.cat === 'plate') { d.p = id; return ''; }
  const C = CATS[p.cat];
  if (C.how === 'one') {
    const at = d.l.findIndex((x) => piece(idOf(x)).cat === p.cat);
    if (at < 0) d.l.push(id); else if (d.l[at] === id) { d.l.splice(at, 1); tidy(d); } else d.l[at] = id;
    return '';
  }
  if (C.how === 'free') {
    if (d.l.filter((x) => isFree(piece(idOf(x)))).length >= FREE_MAX) return `That's plenty! ${FREE_MAX} toppings is the most that fit.`;
    d.l.push({ i: id, ...spot }); return '';
  }
  if (p.cat === 'fill') { // a filling goes on a sponge, so a second one in a row swaps with the first
    const cake = d.l.map((x, i) => [piece(idOf(x)), i]).filter(([q]) => q.cat === 'sponge' || q.cat === 'fill'); const [top, i] = cake[cake.length - 1];
    if (top.cat === 'fill') { d.l[i] = id; return ''; }
  }
  if (isSand(p)) { if (d.l.map(idOf).map(piece).filter(isSand).length >= SAND_MAX) return 'That sandwich is as tall as it goes!'; } else if (ofCat(d, p.cat).length >= C.max) return `${C.max} is the most that fit.`;
  d.l.push(id); return '';
}
export function undo(d) { if (d.l.length) { d.l.pop(); tidy(d); } else d.p = ''; }
export function dropAt(d, i) { d.l.splice(i, 1); tidy(d); }

// ---------- what cows wish for ----------
export const TAGS = { fruity: 'something fruity', choc: 'something chocolatey', creamy: 'something creamy', floral: 'something with flowers', sparkly: 'something sparkly', cheesy: 'something cheesy', veggie: 'crunchy veggies', rainbow: 'something rainbow', spicy: 'something spicy' };
const COLOURS = { pink: 'pink', blue: 'blue', green: 'green' };
const COUNTS = { sponge: ['sponges', 2, 4], frost: ['swirls of frosting', 2, 3], scoop: ['scoops', 2, 4], layer: ['fillings', 2, 4], ptop: ['handfuls of toppings', 2, 4], tfill: ['fillings', 2, 5], deco: ['toppings', 2, 4] };
// Which pieces each kind of order can ask for by name, and what it counts.
const ASK = {
  cake: { n: 'sponge', mid: ['fill', 'coat'], end: ['drip', 'sprinkle', 'deco', 'extra'] }, cupcake: { n: 'frost', mid: ['case', 'frost'], end: ['drip', 'sprinkle', 'deco', 'extra'] },
  ice: { n: 'scoop', mid: ['cone'], end: ['drip', 'sprinkle', 'deco', 'extra'] }, sand: { n: 'layer', mid: ['bread', 'green', 'spread'], end: ['pick'] },
  pizza: { n: 'ptop', mid: ['crust', 'psauce', 'pcheese'], end: ['pick'] }, cookie: { n: 'deco', mid: ['dough', 'glaze'], end: ['pipe', 'sprinkle', 'extra'] }, taco: { n: 'tfill', mid: ['shell', 'salsa'], end: ['dust', 'pick'] },
};
const CAT_ORDER = ['plate', 'crust', 'psauce', 'pcheese', 'ptop', 'shape', 'dough', 'glaze', 'pipe', 'shell', 'tfill', 'salsa', 'dust', 'sponge', 'fill', 'coat', 'case', 'cup', 'frost', 'cone', 'scoop', 'bread', 'layer', 'green', 'spread', 'drip', 'sprinkle', 'deco', 'extra', 'pick'];
export function wishText(w) {
  if (w.t === 'id') { const p = piece(w.v); if (!p) return ''; const c = { plate: ' plate', coat: ' icing', cup: ' cake', scoop: ' scoop', case: ' case', crust: ' crust', shape: ' shape', dough: ' dough', glaze: ' icing', pipe: ' piping', shell: ' shell' }[p.cat] || ''; if (/board|stand|china/.test(p.name)) return p.name; return p.name + (c && !p.name.toLowerCase().includes(c.trim()) ? c : ''); }
  if (w.t === 'n') return `${w.n} ${COUNTS[w.v][0]}`;
  if (w.t === 'col') return `${w.n} ${COLOURS[w.v]} things`;
  return TAGS[w.v];
}
export function wishMet(d, w) {
  if (w.t === 'id') return allPieces(d).some((p) => p.id === w.v);
  if (w.t === 'n') return ofCat(d, w.v).length >= w.n;
  return allPieces(d).filter((p) => p.tags.includes(w.v)).length >= (w.n || 1);
}
// Three wishes (four once you have made a few), using only pieces you have unlocked.
// About half the orders swap one of those for something from the season.
export const SEASON_WISH = 0.5;
export function makeWishes(k, made, r = Math.random, season = hotelSeason()) {
  const pick = (a) => a[Math.floor(r() * a.length)];
  const open = PIECES.filter((p) => KINDS[k].tabs.includes(p.cat) && p.at <= made); const again = open.filter((p) => CATS[p.cat].how !== 'one');
  const item = (cat) => ({ t: 'id', v: pick(open.filter((p) => p.cat === cat)).id });
  const main = KINDS[k].main; const out = [item(main)];
  const { n: count, mid, end } = ASK[k]; const [, lo, hi] = COUNTS[count];
  const cols = Object.keys(COLOURS).filter((t) => again.some((p) => p.tags.includes(t)));
  const tags = Object.keys(TAGS).filter((t) => again.some((p) => p.tags.includes(t)) && !piece(out[0].v).tags.includes(t));
  const pool = [
    () => ({ t: 'n', v: count, n: lo + Math.floor(r() * (Math.min(hi, lo + (made > 8 ? 2 : 1)) - lo + 1)) }),
    () => (tags.length ? { t: 'tag', v: pick(tags) } : item('plate')),
    () => (cols.length ? { t: 'col', v: pick(cols), n: made > 8 ? 3 : 2 } : item('plate')),
    () => item('plate'),
    () => item(pick(mid)),
    () => item(pick(end)),
  ];
  const want = made >= 6 ? 4 : 3;
  while (out.length < want && pool.length) out.push(pool.splice(Math.floor(r() * pool.length), 1)[0]());
  if (r() < SEASON_WISH) {
    // Never two wishes for the same single spot, or for more pieces than fit.
    const busy = out.slice(0, -1).filter((w) => w.t === 'id').map((w) => piece(w.v).cat);
    const fits = inSeason(season).filter((p) => KINDS[k].tabs.includes(p.cat) && CATS[p.cat].how !== 'stack' && !busy.includes(p.cat));
    if (fits.length) out[out.length - 1] = { t: 'id', v: pick(fits).id };
  }
  const place = (w) => (w.t === 'id' ? CAT_ORDER.indexOf(piece(w.v).cat) : w.t === 'n' ? CAT_ORDER.indexOf(w.v) + 0.5 : 50);
  return out.filter((w, i) => out.findIndex((x) => x.t === w.t && x.v === w.v) === i).sort((a, b) => place(a) - place(b));
}
// An order for something whose season is over can't be made any more.
export const outOfSeason = (wishes, season = hotelSeason()) => wishes.some((w) => w.t === 'id' && piece(w.v).season && piece(w.v).season !== season);
// A name for a dish, from its main piece.
export function dishName(d) {
  const m = ofCat(d, KINDS[d.k].main); if (!m.length) return KINDS[d.k].name;
  const top = d.k === 'cake' ? ofCat(d, 'coat')[0] || m[0] : d.k === 'cupcake' ? ofCat(d, 'frost').slice(-1)[0] || m[0] : m[0];
  const base = top.name.replace(/ (sponge|swirl|icing|buttercream|cream|fudge)$/i, '');
  const fancy = ['Dream', 'Delight', 'Cloud', 'Surprise', 'Special', 'Daydream', 'Wonder']; const n = d.l.length + m.length * 3 + base.length;
  return `${base}${d.k === 'cookie' ? ' Cookie' : ''} ${fancy[n % fancy.length]}`;
}
