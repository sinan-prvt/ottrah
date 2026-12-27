// Every word, price, colour and bottle choice on the site lives here.
export const brand = {
  name: 'OTTRAH', sub: 'Parfums',
  email: 'hello@example.com',
  manifesto: ['WE GATHER', 'WE SIMMER', 'WE WAIT', 'WE REMEMBER'],
  currency: '₹',
};

// Footer credit. It stays hidden until both are filled in; the link must be a https://www.linkedin.com/ address.
export const maker = { name: 'Mohamed Sinann', url: 'https://www.linkedin.com/in/mohamedsinann/' };

// shape: pebble | slab | tower | drum | moon      cap: orb | cube | column | disc | dome
// stock (label paper): cream | dark | tint
export const scents = [
  { slug: 'mitti-rain', name: ['Mitti', 'Rain'], family: ['Earthy', 'Mineral'], price: 7200,
    line: 'The first drop on dust.', text: 'Baked river clay, broken open by the season’s first rain.',
    story: ['The ground holds its breath all summer.', 'Then one drop lands, and the whole field exhales.', 'We bottled the exhale.'],
    notes: [['Wet slate', 'Ginger leaf', 'Ozone'], ['Baked clay', 'Lotus', 'Khus root'], ['Sandalwood', 'Moss', 'Warm stone']],
    shape: 'drum', cap: 'disc', capMat: 'stone', stock: 'cream', liquid: '#c77a4a', leaf: '#2f6b5c', bloom: '#fff6ea', paper: '#e3edea', seal: '#0d4a4e', wall: '#b5d3cc' },
  { slug: 'kesar-smoke', name: ['Kesar', 'Smoke'], family: ['Spicy', 'Resinous'], price: 9400,
    line: 'Gold thread, slow fire.', text: 'Saffron warmed over coals until it turns to leather and honey.',
    story: ['A pinch of red thread, worth more than its weight.', 'It meets the coal and gives up its gold.', 'What stays is warmth, and a little smoke.'],
    notes: [['Saffron', 'Pink pepper', 'Orange peel'], ['Honey', 'Rose', 'Ember'], ['Benzoin', 'Suede', 'Guaiac']],
    shape: 'pebble', cap: 'orb', capMat: 'wood', stock: 'tint', liquid: '#e08a1e', leaf: '#3d5a3a', bloom: '#fffdf6', paper: '#ebe9f2', seal: '#2b2a63', wall: '#f1c98f' },
  { slug: 'neem-shade', name: ['Neem', 'Shade'], family: ['Green', 'Bitter'], price: 6800,
    line: 'Noon, under the old tree.', text: 'Crushed leaf, cool bark and the hush of a courtyard at midday.',
    story: ['Everything outside is white with heat.', 'Under the tree the air is green and slow.', 'Sit. Nobody is looking for you.'],
    notes: [['Neem leaf', 'Bitter lime', 'Mint'], ['Galbanum', 'Fig leaf', 'White tea'], ['Cedar bark', 'Vetiver', 'Musk']],
    shape: 'slab', cap: 'cube', capMat: 'marble', stock: 'cream', liquid: '#6f9a3a', leaf: '#3f6b30', bloom: '#ffffff', paper: '#e8efdf', seal: '#1f4a2c', wall: '#c5dba8' },
  { slug: 'rose-ember', name: ['Rose', 'Ember'], family: ['Floral', 'Smoky'], price: 8900,
    line: 'A garden, after the fire.', text: 'Damask rose picked at dawn, laid on charred cedar.',
    story: ['Four in the morning, the petals still shut.', 'By six they are in the copper still.', 'By night, only the ember remembers.'],
    notes: [['Dawn rose', 'Raspberry', 'Clove'], ['Rose absolute', 'Geranium', 'Incense'], ['Charred cedar', 'Oud', 'Labdanum']],
    shape: 'tower', cap: 'cube', capMat: 'lacquer', stock: 'dark', liquid: '#c42a5c', leaf: '#4f2a45', bloom: '#f59ab5', paper: '#f3e6ec', seal: '#6a1844', wall: '#f0bccb' },
  { slug: 'khus-dusk', name: ['Khus', 'Dusk'], family: ['Woody', 'Cool'], price: 7600,
    line: 'Water poured over roots.', text: 'Wet vetiver screens breathing into a darkening room.',
    story: ['Someone soaks the grass screens at five.', 'The wind walks through them and comes in cool.', 'The lamps can wait.'],
    notes: [['Cucumber', 'Lime zest', 'Cardamom'], ['Vetiver', 'Orris', 'River reed'], ['Smoked root', 'Oakmoss', 'Amberwood']],
    shape: 'drum', cap: 'column', capMat: 'lacquer', stock: 'dark', liquid: '#3f7fa8', leaf: '#2f5a6b', bloom: '#f4f8ff', paper: '#e4ebf3', seal: '#17375e', wall: '#b4cbe4' },
  { slug: 'sandal-milk', name: ['Sandal', 'Milk'], family: ['Creamy', 'Woody'], price: 9800,
    line: 'Skin, but softer.', text: 'Mysore-style sandalwood stirred into warm almond milk.',
    story: ['Stone, water, wood. Turn by turn.', 'A pale paste gathers, cool on the wrist.', 'It smells like someone you trust.'],
    notes: [['Almond', 'Pear skin', 'Cardamom'], ['Sandalwood', 'Jasmine', 'Rice milk'], ['Tonka', 'Cashmere', 'White musk']],
    shape: 'slab', cap: 'cube', capMat: 'stone', stock: 'cream', liquid: '#ecd3ad', leaf: '#6a5a80', bloom: '#ffffff', paper: '#efe9f3', seal: '#4b2a5a', wall: '#dccbe6' },
  { slug: 'chai-monsoon', name: ['Chai', 'Monsoon'], family: ['Spicy', 'Milky'], price: 6900,
    line: 'Steam on a rainy window.', text: 'Black tea, crushed ginger and tin-roof rain.',
    story: ['The street is a river again.', 'Two glasses, too hot to hold.', 'Stay until it stops.'],
    notes: [['Ginger', 'Black tea', 'Bergamot'], ['Cinnamon', 'Milk steam', 'Nutmeg'], ['Tobacco leaf', 'Vanilla', 'Wet wood']],
    shape: 'moon', cap: 'dome', capMat: 'brass', stock: 'tint', liquid: '#a5481a', leaf: '#7a4522', bloom: '#fff1d6', paper: '#f6e8dd', seal: '#7a3413', wall: '#f2bd8f' },
  { slug: 'leather-noon', name: ['Leather', 'Noon'], family: ['Leather', 'Smoky'], price: 9200,
    line: 'Warm hands, long roads.', text: 'A saddle left in the sun, birch tar and a dry wind.',
    story: ['The road goes white at midday.', 'Hide, buckle, dust, a cigarette put out.', 'You arrive smelling of the journey.'],
    notes: [['Bergamot', 'Juniper', 'Black tea'], ['Leather', 'Birch tar', 'Iris'], ['Patchouli', 'Amber', 'Dry hay']],
    shape: 'pebble', cap: 'column', capMat: 'brass', stock: 'cream', liquid: '#c9661f', leaf: '#2f6470', bloom: '#ffffff', paper: '#e5eef0', seal: '#0f4f63', wall: '#f3cf86' },
  { slug: 'fig-linen', name: ['Fig', 'Linen'], family: ['Green', 'Lactonic'], price: 6500,
    line: 'Washing day, open windows.', text: 'Split figs, sun-dried cotton and a green breeze.',
    story: ['Sheets snap on the line like sails.', 'A fig splits, and nobody picks it up.', 'Nothing happened. It was perfect.'],
    notes: [['Fig leaf', 'Green mandarin', 'Basil'], ['Fig milk', 'Cotton', 'Violet'], ['Blond wood', 'Coconut husk', 'Musk']],
    shape: 'moon', cap: 'orb', capMat: 'marble', stock: 'cream', liquid: '#7b5ab0', leaf: '#56658f', bloom: '#ffffff', paper: '#e9ebf5', seal: '#3b3f78', wall: '#c9cff0' },
  { slug: 'oud-midnight', name: ['Oud', 'Midnight'], family: ['Woody', 'Animalic'], price: 12800,
    line: 'The last lamp in the house.', text: 'Aged agarwood, dark plum and burnt sugar.',
    story: ['A tree is wounded, and answers with resin.', 'It takes forty years to finish the sentence.', 'Read it slowly, in the dark.'],
    notes: [['Dark plum', 'Black pepper', 'Davana'], ['Aged oud', 'Night rose', 'Incense'], ['Burnt sugar', 'Castoreum accord', 'Ebony']],
    shape: 'tower', cap: 'orb', capMat: 'wood', stock: 'dark', liquid: '#6a1c56', leaf: '#43285e', bloom: '#d9b7f0', paper: '#e9e4f0', seal: '#2a1246', wall: '#b9a3dc' },
];

export const sizes = [{ ml: 15, k: 0.4 }, { ml: 50, k: 1 }, { ml: 100, k: 1.7 }];

// Pictures are rendered from the site's own bottles by studio.html.
export const stills = [
  { id: 'clay-hour', name: 'Clay hour', tag: 'Noon' }, { id: 'red-cloth', name: 'Blue silk', tag: 'Dusk' },
  { id: 'courtyard', name: 'Courtyard', tag: 'Noon' }, { id: 'last-ember', name: 'Last ember', tag: 'Smoke' },
  { id: 'deep-water', name: 'Deep water', tag: 'Still' }, { id: 'milk-skin', name: 'Milk skin', tag: 'Still' },
  { id: 'tin-roof', name: 'Tin roof', tag: 'Smoke' }, { id: 'long-road', name: 'Long road', tag: 'Dusk' },
  { id: 'open-window', name: 'Open window', tag: 'Noon' }, { id: 'one-lamp', name: 'One lamp', tag: 'Smoke' },
  { id: 'gold-thread', name: 'Gold thread', tag: 'Dusk' }, { id: 'two-roses', name: 'Two of us', tag: 'Still' },
];
export const stillTags = ['All', 'Noon', 'Dusk', 'Still', 'Smoke'];
