// Turf Trail data: heroes, world tour, missions and leagues. All characters are original.
window.TT = window.TT || {};

// feature = the little detail drawn on top of the cube. ability = hero power (Epic+).
TT.HEROES = [
  // Common
  {id:'cubey',  name:'Cubey',   rar:'common', body:'#ffd23f', face:'#5a3e00', feature:'none',     cost:0},
  {id:'lime',   name:'Lime',    rar:'common', body:'#8be04e', face:'#2d5a0f', feature:'leaf',     cost:500},
  {id:'blush',  name:'Blush',   rar:'common', body:'#ff9ecb', face:'#6b1f45', feature:'cheeks',   cost:500},
  {id:'sky',    name:'Sky',     rar:'common', body:'#5ec8ff', face:'#0b3f63', feature:'none',     cost:500},
  {id:'ember',  name:'Ember',   rar:'common', body:'#ff7b3a', face:'#5c1d00', feature:'flame',    cost:800},
  {id:'grape',  name:'Grape',   rar:'common', body:'#9b6bff', face:'#2e0f73', feature:'leaf',     cost:800},
  {id:'icecube',name:'Ice Cube',rar:'common', body:'#c9f1ff', face:'#1c5b75', feature:'shine',    cost:1200},
  {id:'dice',   name:'Dice',    rar:'common', body:'#ffffff', face:'#222',    feature:'dots',     cost:1200},
  // Rare
  {id:'fox',    name:'Fox',     rar:'rare', body:'#ff8a2b', face:'#3b1800', feature:'pointy',   accent:'#fff3e6', cost:3000},
  {id:'frog',   name:'Frog',    rar:'rare', body:'#4ccf5c', face:'#0d3d14', feature:'frogeyes', accent:'#eaffd9', cost:3000},
  {id:'panda',  name:'Panda',   rar:'rare', body:'#f4f4f4', face:'#111',    feature:'roundears',accent:'#222', patches:true, cost:3000},
  {id:'tiger',  name:'Tiger',   rar:'rare', body:'#ffa531', face:'#2b1400', feature:'pointy',   accent:'#2b1400', stripes:true, cost:3500},
  {id:'penguin',name:'Penguin', rar:'rare', body:'#263245', face:'#fff',    feature:'beak',     accent:'#ffffff', cost:3500},
  {id:'bee',    name:'Bumble',  rar:'rare', body:'#ffd000', face:'#1d1d1d', feature:'antenna',  accent:'#1d1d1d', stripes:true, cost:3500},
  {id:'owl',    name:'Hoot',    rar:'rare', body:'#a06a3c', face:'#2a1505', feature:'tufts',    accent:'#f7e2c4', bigeyes:true, cost:4000},
  {id:'koala',  name:'Koala',   rar:'rare', body:'#a9b1bd', face:'#20252d', feature:'roundears',accent:'#e8ecf1', cost:4000},
  {id:'sheep',  name:'Woolly',  rar:'rare', body:'#fbf6ec', face:'#3a2d22', feature:'fluff',    accent:'#3a2d22', cost:4000},
  {id:'chick',  name:'Chirp',   rar:'rare', body:'#fff06a', face:'#5a4a00', feature:'beak',     accent:'#ff9d1c', cost:4000},
  // Epic (one ability)
  {id:'lion',   name:'Leo',     rar:'epic', body:'#ffc44d', face:'#4a2600', feature:'mane',     accent:'#c96a12', cost:9000,  ab:['speed']},
  {id:'turtle', name:'Shelly',  rar:'epic', body:'#5bbf7a', face:'#123b20', feature:'shell',    accent:'#2f7d48', cost:9000,  ab:['shield']},
  {id:'octo',   name:'Inky',    rar:'epic', body:'#ff6fa3', face:'#5a0f2f', feature:'tentacles',accent:'#ff9ec2', cost:9000,  ab:['bigstart']},
  {id:'cactus', name:'Prickles',rar:'epic', body:'#38b36a', face:'#0e3b20', feature:'spikes',   accent:'#ff77b0', cost:10000, ab:['magnet']},
  {id:'rocket', name:'Blast',   rar:'epic', body:'#eaeef5', face:'#1f2a44', feature:'fins',     accent:'#ff4b4b', cost:12000, ab:['speed']},
  {id:'shark',  name:'Chomp',   rar:'epic', body:'#6f8fb3', face:'#15253a', feature:'fin',      accent:'#ffffff', teeth:true, cost:12000, ab:['shield']},
  // Legendary (two abilities)
  {id:'dragon', name:'Sparky',  rar:'legendary', body:'#7b5cff', face:'#1b0f4d', feature:'horns', accent:'#ffd447', cost:25000, ab:['speed','shield']},
  {id:'king',   name:'Royal',   rar:'legendary', body:'#ffdf6b', face:'#5c3b00', feature:'crown', accent:'#ff4d6d', cost:25000, ab:['bigstart','magnet']},
  {id:'star',   name:'Nova',    rar:'legendary', body:'#2b2d6e', face:'#fff5b3', feature:'sparkle',accent:'#ffe45c', cost:30000, ab:['speed','magnet']},
  {id:'angel',  name:'Halo',    rar:'legendary', body:'#f3fbff', face:'#3a5370', feature:'halo',  accent:'#ffd84d', wings:true, cost:30000, ab:['shield','bigstart']}
];
TT.RARITY = {
  common:{name:'Common',col:'#3fb6ff',weight:60},
  rare:{name:'Rare',col:'#ffb300',weight:28},
  epic:{name:'Epic',col:'#d94dff',weight:9},
  legendary:{name:'Legendary',col:'#ff5fa2',weight:3}
};
TT.ABILITIES = {
  speed:{name:'Speedy',desc:'Moves 12% faster',ic:'»'},
  shield:{name:'Shield',desc:'Survives one trail cut per game',ic:'◈'},
  bigstart:{name:'Big Start',desc:'Starts with much bigger land',ic:'▣'},
  magnet:{name:'Coin Magnet',desc:'+50% coins after each game',ic:'¢'}
};

// Adventure map: each land has a land target for one solo game (or a team win).
TT.CONTINENTS = [
  {name:'Sunny Meadows', need:0,  countries:['Clover Patch','Daisy Hill','Buttercup Bend','Honey Hollow','Tulip Trail','Breezy Field','Pebble Pond','Sunflower Top']},
  {name:'Candy Coast',   need:6,  countries:['Gumdrop Bay','Taffy Pier','Sprinkle Sands','Lolly Lagoon','Fudge Cove','Jelly Reef','Mint Point','Sugar Dunes']},
  {name:'Frosty Peaks',  need:12, countries:['Snowball Slope','Icicle Ridge','Mitten Pass','Igloo Flats','Sleet Summit','Frost Fang','Powder Bowl','Glacier Gate']},
  {name:'Jungle Vines',  need:18, countries:['Banana Grove','Parrot Perch','Vine Swing','Mango Marsh','Tiki Falls','Fern Gully','Coco Canopy','Drum Hollow']},
  {name:'Lava Rocks',    need:24, countries:['Ember Steps','Magma Moat','Cinder Cliff','Smoke Stack','Ash Plains','Blaze Bridge','Crater Cup','Spark Spire']},
  {name:'Starry Sky',    need:30, countries:['Moon Dock','Comet Lane','Nebula Nook','Orbit Ring','Stardust Rise','Meteor Mile','Galaxy Gate','Cosmo Crown']}
];
TT.countryTarget = i => Math.min(55, 12 + i * 1); // % of the map needed, grows slowly

TT.DAILY = [
  {id:'play3',   text:'Play 3 games',                      goal:3,  key:'games',    reward:150},
  {id:'cap20',   text:'Capture 20% in one game',           goal:20, key:'bestPct',  reward:300},
  {id:'kill2',   text:'Knock out 2 opponents',             goal:2,  key:'kills',    reward:300},
  {id:'steal10', text:'Steal 10% land from opponents',     goal:10, key:'stolen',   reward:450},
  {id:'edge6',   text:'Glide along the edge for 6 seconds', goal:6, key:'edge',     reward:400},
  {id:'top3',    text:'Finish in the top 3',               goal:1,  key:'top3',     reward:250},
  {id:'surv120', text:'Survive 2 minutes in one game',     goal:120,key:'bestSurv', reward:350},
  {id:'loops',   text:'Close 15 loops',                    goal:15, key:'loops',    reward:300}
];
TT.LIFETIME = [
  {id:'games',  text:'Play games',            tiers:[10,50,150,400],    key:'games',     reward:[500,1500,3000,6000]},
  {id:'kills',  text:'Knock out opponents',   tiers:[10,100,400,1250],  key:'kills',     reward:[500,1500,3000,6000]},
  {id:'ctry',   text:'Clear lands',    tiers:[5,15,30,48],       key:'countries', reward:[800,2000,4000,8000]},
  {id:'heroes', text:'Collect heroes',        tiers:[5,10,20,28],       key:'heroes',    reward:[800,2000,5000,10000]},
  {id:'wins',   text:'Win games',             tiers:[5,25,75,200],      key:'wins',      reward:[600,1800,3600,7500]}
];
TT.LEAGUES = [
  {name:'Bronze',  at:0,    col:'#d9773a'},
  {name:'Silver',  at:300,  col:'#8fb8e8'},
  {name:'Gold',    at:900,  col:'#ffb21f'},
  {name:'Platinum',at:2000, col:'#3fd8c8'},
  {name:'Diamond', at:4000, col:'#5aa8ff'},
  {name:'Elite',   at:8000, col:'#b66bff'}
];
TT.BOT_NAMES = ['Zippy','Pixel','Nugget','Bolt','Mango','Rascal','Turbo','Pebble','Waffle','Comet','Biscuit','Noodle','Sprout','Gizmo','Maple','Rocket','Peanut','Blaze','Dash','Tofu','Jelly','Scout','Ziggy','Bean'];
