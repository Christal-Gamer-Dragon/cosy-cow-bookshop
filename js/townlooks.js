// Town looks: a matching wallpaper and floor for each business and town building. Each pair unlocks in
// the apartment when its place opens (or its town project is finished). The patterns are in style.css.
// No imports here, so data.js can list them without a loop.
export const TOWN_LOOKS = [
  { town: 'bakery', place: 'the Bakery', unlockText: 'Buy your first bake at the Bakery', wall: { id: 'tl-croissant', name: 'Croissant wallpaper' }, floor: { id: 'tl-flourtile', name: 'Flour dust tiles' } },
  { town: 'cart', place: 'the Pastry cart', unlockText: 'Open the Pastry cart', wall: { id: 'tl-piestripe', name: 'Cherry pie stripes' }, floor: { id: 'tl-lattice', name: 'Pie crust lattice' } },
  { town: 'pets', place: 'the Pet Shop', unlockText: 'Open the Pet Shop', wall: { id: 'tl-paws', name: 'Paw print wallpaper' }, floor: { id: 'tl-kibble', name: 'Kibble tiles' } },
  { town: 'yarn', place: 'the Woolly Nook', unlockText: 'Open the Woolly Nook', wall: { id: 'tl-yarnballs', name: 'Yarn ball wallpaper' }, floor: { id: 'tl-knit', name: 'Knitted floor' } },
  { town: 'market', place: 'the Farmers Market', unlockText: 'Open the Farmers Market', wall: { id: 'tl-veggies', name: 'Veggie patch wallpaper' }, floor: { id: 'tl-crate', name: 'Market crate boards' } },
  { town: 'club', place: 'the Book club', unlockText: 'Start the Book club', wall: { id: 'tl-openbooks', name: 'Open book wallpaper' }, floor: { id: 'tl-clubcarpet', name: 'Reading club carpet' } },
  { town: 'van', place: 'the Library van', unlockText: 'Open the Little library van', wall: { id: 'tl-roadmap', name: 'Road trip map' }, floor: { id: 'tl-roadstripe', name: 'Road stripe floor' } },
  { town: 'fountain', place: 'Fountain square', unlockText: 'Build Fountain square', wall: { id: 'tl-splash', name: 'Fountain splash wallpaper' }, floor: { id: 'tl-cobbles', name: 'Town square cobbles' } },
  { town: 'tea', place: 'the tea house', unlockText: 'Build The tea house', wall: { id: 'tl-teacups', name: 'Teacup wallpaper' }, floor: { id: 'tl-matcha', name: 'Matcha tiles' } },
  { town: 'library', place: 'the Library annex', unlockText: 'Build the Library annex', wall: { id: 'tl-spines', name: 'Book spine wallpaper' }, floor: { id: 'tl-readparquet', name: 'Reading room parquet' } },
  { town: 'bandstand', place: 'the Park bandstand', unlockText: 'Build the Park bandstand', wall: { id: 'tl-notes', name: 'Music note wallpaper' }, floor: { id: 'tl-whiteboards', name: 'Painted bandstand boards' } },
  { town: 'clock', place: 'the Clock tower', unlockText: 'Build the Clock tower', wall: { id: 'tl-clockwork', name: 'Clockwork wallpaper' }, floor: { id: 'tl-belltiles', name: 'Bell tower tiles' } },
  { town: 'theatre', place: 'the Grand theatre', unlockText: 'Build the Grand theatre', wall: { id: 'tl-velvet', name: 'Velvet curtain wallpaper' }, floor: { id: 'tl-stage', name: 'Stage boards' } },
  { town: 'bookwing', place: 'the Bookshop wing', unlockText: 'Build the Bookshop wing', wall: { id: 'tl-ribbon', name: 'Ribbon and bow wallpaper' }, floor: { id: 'tl-rosemarble', name: 'Rose marble' } },
  { town: 'glasshouse', place: 'the Botanical glasshouse', unlockText: 'Build the Botanical glasshouse', wall: { id: 'tl-panes', name: 'Glasshouse panes' }, floor: { id: 'tl-terracotta', name: 'Terracotta tiles' } },
  { town: 'wheel', place: 'the Big wheel', unlockText: 'Build the Big wheel', wall: { id: 'tl-fairlights', name: 'Fairground lights' }, floor: { id: 'tl-candyboards', name: 'Candy stripe boards' } },
  { town: 'hall', place: 'the Grand hall', unlockText: 'Build the Grand hall', wall: { id: 'tl-golddamask', name: 'Gold damask wallpaper' }, floor: { id: 'tl-marblechecker', name: 'Marble checker' } },
];
const SHOPS = {
  bakery: (s) => ((s.bakery && s.bakery.total) || 0) > 0,
  cart: (s) => !!(s.ovens && (s.ovens.open || s.ovens.retired)), // kept after the ovens closed
  pets: (s) => !!(s.pshop && s.pshop.opened),
  yarn: (s) => !!(s.yarn && s.yarn.open),
  market: (s) => !!(s.market && s.market.open),
  club: (s) => !!(s.club && s.club.open),
  van: (s) => !!(s.van && s.van.open),
};
// Open when its business is open, or when its town project (town.js) is built.
export const townLookOpen = (s, key) => (SHOPS[key] ? SHOPS[key](s) : !!(s.town && s.town.built && s.town.built[key]));
export const TOWN_WALLS = TOWN_LOOKS.map((l) => ({ id: l.wall.id, name: l.wall.name, hearts: 0, town: l.town, unlockText: l.unlockText }));
export const TOWN_FLOORS = TOWN_LOOKS.map((l) => ({ id: l.floor.id, name: l.floor.name, hearts: 0, town: l.town, unlockText: l.unlockText }));
