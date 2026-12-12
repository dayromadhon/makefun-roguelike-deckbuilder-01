// data.js — every card, enemy, relic and event in Wick & Warden.
// Card fx keys: dmg hits block draw energy vuln weak burn poison str heal all
//               ink (next attack +N) thorns regen exhaust selfDmg gold weakenAll
export const ELEMENTS = {
  Ember: { glyph: '🔥', grad: 'linear-gradient(160deg,#7a2408,#d95d1e 55%,#ffb02e)' },
  Tide:  { glyph: '🌊', grad: 'linear-gradient(160deg,#063a5e,#1288b8 55%,#7adcf2)' },
  Ink:   { glyph: '🖋', grad: 'linear-gradient(160deg,#1a1030,#4a2a7a 55%,#9a6ad8)' },
  Paper: { glyph: '📜', grad: 'linear-gradient(160deg,#6b5320,#c9a44d 55%,#f2e2ae)' },
};
// [id, name, cost, type, rarity, element, text, fx, upgradedText, upgradedFx]
const C = (id,name,cost,type,rarity,el,text,fx,ut,ufx)=>({id,name,cost,type,rarity,el,text,fx,ut,ufx});
export const CARDS = [
  C('lantern-strike','Lantern Strike',1,'Attack','common','Ember','Deal 7 damage.',{dmg:7},'Deal 10 damage.',{dmg:10}),
  C('tide-lash','Tide Lash',1,'Attack','common','Tide','Deal 6 damage. Draw 1 card.',{dmg:6,draw:1},'Deal 8 damage. Draw 1 card.',{dmg:8,draw:1}),
  C('paper-shield','Paper Shield',1,'Skill','common','Paper','Gain 8 Block.',{block:8},'Gain 11 Block.',{block:11}),
  C('ink-dart','Ink Dart',0,'Attack','common','Ink','Deal 4 damage.',{dmg:4},'Deal 6 damage.',{dmg:6}),
  C('ember-spark','Ember Spark',1,'Attack','common','Ember','Deal 5 damage. Apply 2 Burn.',{dmg:5,burn:2},'Deal 7 damage. Apply 3 Burn.',{dmg:7,burn:3}),
  C('soggy-tome','Soggy Tome',2,'Attack','common','Paper','Deal 12 damage.',{dmg:12},'Deal 16 damage.',{dmg:16}),
  C('second-wind','Second Wind',1,'Skill','common','Tide','Gain 5 Block. Draw 2 cards.',{block:5,draw:2},'Gain 7 Block. Draw 2 cards.',{block:7,draw:2}),
  C('salt-ward','Salt Ward',1,'Skill','common','Paper','Gain 6 Block. Apply 1 Weak.',{block:6,weak:1},'Gain 9 Block. Apply 1 Weak.',{block:9,weak:1}),
  C('quill-stab','Quill Stab',1,'Attack','common','Ink','Deal 5 damage. Apply 1 Vulnerable.',{dmg:5,vuln:1},'Deal 7 damage. Apply 2 Vulnerable.',{dmg:7,vuln:2}),
  C('wick-trim','Trim the Wick',0,'Skill','common','Ember','Gain 1 Energy. Exhaust.',{energy:1,exhaust:1},'Gain 2 Energy. Exhaust.',{energy:2,exhaust:1}),
  C('floodgate','Floodgate',2,'Attack','uncommon','Tide','Deal 9 damage to ALL enemies.',{dmg:9,all:1},'Deal 13 damage to ALL enemies.',{dmg:13,all:1}),
  C('burning-index','Burning Index',1,'Attack','uncommon','Ember','Deal 4 damage twice. Apply 1 Burn.',{dmg:4,hits:2,burn:1},'Deal 5 damage twice. Apply 2 Burn.',{dmg:5,hits:2,burn:2}),
  C('marginalia','Marginalia',1,'Skill','uncommon','Ink','Your next Attack deals +6 damage. Draw 1.',{ink:6,draw:1},'Your next Attack deals +9 damage. Draw 1.',{ink:9,draw:1}),
  C('origami-crane','Origami Crane',1,'Skill','uncommon','Paper','Gain 7 Block. Gain 1 Strength.',{block:7,str:1},'Gain 10 Block. Gain 1 Strength.',{block:10,str:1}),
  C('brine-rot','Brine Rot',1,'Skill','uncommon','Tide','Apply 4 Poison.',{poison:4},'Apply 6 Poison.',{poison:6}),
  C('candlewall','Candlewall',2,'Skill','uncommon','Ember','Gain 14 Block. Apply 1 Burn to ALL.',{block:14,burn:1,all:1},'Gain 18 Block. Apply 2 Burn to ALL.',{block:18,burn:2,all:1}),
  C('undertow','Undertow',2,'Attack','uncommon','Tide','Deal 11 damage. Apply 2 Weak.',{dmg:11,weak:2},'Deal 14 damage. Apply 2 Weak.',{dmg:14,weak:2}),
  C('black-ink','Black Ink',1,'Skill','uncommon','Ink','Apply 2 Vulnerable and 2 Weak.',{vuln:2,weak:2},'Apply 3 Vulnerable and 2 Weak.',{vuln:3,weak:2}),
  C('paper-storm','Paper Storm',1,'Attack','uncommon','Paper','Deal 3 damage 3 times.',{dmg:3,hits:3},'Deal 4 damage 3 times.',{dmg:4,hits:3}),
  C('deep-breath','Deep Breath',0,'Skill','uncommon','Tide','Draw 2 cards. Exhaust.',{draw:2,exhaust:1},'Draw 3 cards. Exhaust.',{draw:3,exhaust:1}),
  C('stoke','Stoke the Flame',1,'Power','uncommon','Ember','Gain 2 Strength.',{str:2},'Gain 3 Strength.',{str:3}),
  C('thorn-bindings','Thorn Bindings',1,'Power','uncommon','Paper','Gain 3 Thorns (attackers take 3).',{thorns:3},'Gain 5 Thorns.',{thorns:5}),
  C('tide-memory','Tide Memory',1,'Power','uncommon','Tide','Regenerate 2 HP each turn.',{regen:2},'Regenerate 3 HP each turn.',{regen:3}),
  C('searing-verdict','Searing Verdict',2,'Attack','rare','Ember','Deal 18 damage. Apply 3 Burn.',{dmg:18,burn:3},'Deal 24 damage. Apply 4 Burn.',{dmg:24,burn:4}),
  C('leviathan-page','Leviathan Page',3,'Attack','rare','Tide','Deal 26 damage.',{dmg:26},'Deal 34 damage.',{dmg:34}),
  C('grand-illumination','Grand Illumination',2,'Skill','rare','Ember','Gain 2 Energy. Draw 3 cards. Exhaust.',{energy:2,draw:3,exhaust:1},'Gain 2 Energy. Draw 4 cards. Exhaust.',{energy:2,draw:4,exhaust:1}),
  C('iron-cover','Iron Cover',2,'Skill','rare','Paper','Gain 20 Block.',{block:20},'Gain 27 Block.',{block:27}),
  C('final-chapter','The Final Chapter',3,'Attack','rare','Ink','Deal 14 damage to ALL. Apply 2 Vulnerable to ALL.',{dmg:14,all:1,vuln:2},'Deal 18 damage to ALL. Apply 3 Vulnerable to ALL.',{dmg:18,all:1,vuln:3}),
  C('phoenix-ink','Phoenix Ink',2,'Skill','rare','Ember','Heal 10 HP. Exhaust.',{heal:10,exhaust:1},'Heal 15 HP. Exhaust.',{heal:15,exhaust:1}),
  C('archivists-fury','Archivist’s Fury',1,'Power','rare','Ink','Gain 3 Strength. Lose 3 HP.',{str:3,selfDmg:3},'Gain 4 Strength. Lose 3 HP.',{str:4,selfDmg:3}),
  C('storm-lantern','Storm Lantern',2,'Power','rare','Ember','At turn start, deal 4 damage to ALL.',{storm:4},'At turn start, deal 6 damage to ALL.',{storm:6}),
  C('drowned-choir','Drowned Choir',2,'Skill','rare','Tide','Apply 5 Poison to ALL enemies.',{poison:5,all:1},'Apply 7 Poison to ALL enemies.',{poison:7,all:1}),
  C('gilded-margin','Gilded Margin',0,'Skill','uncommon','Paper','Gain 30 Gold. Exhaust.',{gold:30,exhaust:1},'Gain 45 Gold. Exhaust.',{gold:45,exhaust:1}),
  C('riptide-combo','Riptide Combo',1,'Attack','uncommon','Tide','Deal 5 damage. Gain 1 Energy.',{dmg:5,energy:1},'Deal 7 damage. Gain 1 Energy.',{dmg:7,energy:1}),
  C('ashen-veil','Ashen Veil',1,'Skill','common','Ember','Gain 6 Block. Apply 1 Burn to ALL.',{block:6,burn:1,all:1},'Gain 8 Block. Apply 2 Burn to ALL.',{block:8,burn:2,all:1}),
  C('calligrapher','Calligrapher’s Hand',2,'Skill','rare','Ink','Your next Attack deals +14. Draw 2.',{ink:14,draw:2},'Your next Attack deals +20. Draw 2.',{ink:20,draw:2}),
];
export const cardById = id => CARDS.find(c => c.id === id);
export const STARTER_DECKS = {
  warden: ['lantern-strike','lantern-strike','lantern-strike','lantern-strike','paper-shield','paper-shield','paper-shield','ember-spark','salt-ward','soggy-tome'],
  tidewitch: ['tide-lash','tide-lash','tide-lash','ink-dart','ink-dart','paper-shield','paper-shield','second-wind','quill-stab','brine-rot'],
};
export const CLASSES = {
  warden: { name:'The Lantern Warden', hp:74, desc:'Keeper of the last dry shelf. Burns ink-beasts back with Ember and Paper, hiding behind shields of pressed vellum.', stats:'74 HP · Ember + Paper · starts with Brass Lantern' },
  tidewitch: { name:'The Tide-Witch', hp:64, desc:'She reads the flood like a book. Tide and Ink cards draw, poison and drown — fragile, but the deck never stops moving.', stats:'64 HP · Tide + Ink · starts with Tide Pearl' },
};
// Enemy moves cycle in order; kind: atk | multi | def | buff | debuff
const E = (id,name,hp,art,tier,moves)=>({id,name,hp,art,tier,moves});
export const ENEMIES = [
  E('ink-squid','Ink Squid',30,'squid','normal',[{k:'atk',v:7},{k:'debuff',v:1,label:'Ink Spray: Weak'},{k:'atk',v:9}]),
  E('paper-golem','Paper Golem',42,'golem','normal',[{k:'atk',v:8},{k:'def',v:10},{k:'atk',v:11}]),
  E('shelf-eel','Shelf Eel',26,'eel','normal',[{k:'multi',v:3,h:2},{k:'atk',v:7},{k:'multi',v:3,h:3}]),
  E('dust-moth','Dust Moth',24,'moth','normal',[{k:'debuff',v:1,label:'Dust: Vulnerable'},{k:'atk',v:6},{k:'buff',v:2,label:'+2 Strength'}]),
  E('catalog-crab','Catalog Crab',38,'crab','normal',[{k:'def',v:8},{k:'atk',v:9},{k:'atk',v:9}]),
  E('drowned-scribe','Drowned Scribe',34,'ghost','normal',[{k:'atk',v:8},{k:'buff',v:2,label:'+2 Strength'},{k:'multi',v:4,h:2}]),
  E('binding-wraith','Binding Wraith',52,'ghost','elite',[{k:'atk',v:12},{k:'debuff',v:1,label:'Chill: Weak'},{k:'multi',v:5,h:2},{k:'buff',v:3,label:'+3 Strength'}]),
  E('tome-ogre','Tome Ogre',78,'golem','elite',[{k:'atk',v:14},{k:'def',v:14},{k:'atk',v:17}]),
  E('flood-hydra','Flood Hydra',66,'hydra','elite',[{k:'multi',v:4,h:3},{k:'atk',v:13},{k:'buff',v:2,label:'+2 Strength'}]),
  E('index-leviathan','The Index Leviathan',150,'leviathan','boss',[{k:'atk',v:15},{k:'multi',v:5,h:3},{k:'buff',v:3,label:'+3 Strength'},{k:'atk',v:20},{k:'def',v:18}]),
  E('first-archivist','The First Archivist',190,'archivist','boss',[{k:'debuff',v:1,label:'Redact: Weak'},{k:'multi',v:6,h:3},{k:'atk',v:22},{k:'buff',v:3,label:'+3 Strength'},{k:'atk',v:17},{k:'def',v:22}]),
];
export const RELICS = [
  {id:'brass-lantern',name:'Brass Lantern',glyph:'🏮',desc:'+1 Energy on the first turn of each combat.'},
  {id:'tide-pearl',name:'Tide Pearl',glyph:'🔮',desc:'Draw 1 extra card on the first turn of each combat.'},
  {id:'ember-heart',name:'Ember Heart',glyph:'❤️‍🔥',desc:'Your Burn applies +1 stack.'},
  {id:'paper-crane',name:'Paper Crane',glyph:'🕊',desc:'Start each combat with 5 Block.'},
  {id:'inkwell',name:'Bottomless Inkwell',glyph:'🖋',desc:'Your first Attack each combat deals +4 damage.'},
  {id:'goldfish',name:'Golden Koi',glyph:'🐠',desc:'Gain 30% more Gold.'},
  {id:'wax-seal',name:'Wax Seal',glyph:'🔴',desc:'Heal 3 HP after each combat.'},
  {id:'anchor',name:'Pocket Anchor',glyph:'⚓',desc:'+12 Max HP (heal 12 now).'},
  {id:'spectacles',name:'Reading Spectacles',glyph:'👓',desc:'Shop prices are 25% lower.'},
  {id:'storm-bell',name:'Storm Bell',glyph:'🔔',desc:'Start each combat with 1 Strength.'},
  {id:'moon-bookmark',name:'Moon Bookmark',glyph:'🌙',desc:'Whenever your discard reshuffles, draw 1 extra card.'},
  {id:'coral-key',name:'Coral Key',glyph:'🗝',desc:'Treasure rooms also grant 60 Gold.'},
];
export const EVENTS = [
  {title:'The Whispering Shelf',text:'A shelf of drowned letters whispers your name. One envelope is still dry, sealed with black wax.',
   choices:[{label:'Open it — gain a random Rare card, lose 6 HP',fx:{rareCard:1,hp:-6}},{label:'Leave it sealed — heal 8 HP',fx:{hp:8}}]},
  {title:'A Merchant of Margins',text:'A crab in a waistcoat sells annotations from the margins of famous books. “First one’s free, keeper.”',
   choices:[{label:'Take the free note — upgrade a random card',fx:{upgrade:1}},{label:'Buy his whole satchel — 50 Gold for a Relic',fx:{gold:-50,relic:1}}]},
  {title:'The Flooded Chapel',text:'Candles burn underwater here, patient and blue. The water is warm. Something below is listening.',
   choices:[{label:'Pray — heal 14 HP',fx:{hp:14}},{label:'Drink deep — +6 Max HP, lose 8 HP',fx:{maxhp:6,hp:-8}}]},
  {title:'Ink Fountain',text:'A fountain of living ink. Dip a card in and it comes out… sharper. Dip your hand in and it comes out marked.',
   choices:[{label:'Dip a card — upgrade a random card',fx:{upgrade:1}},{label:'Dip your hand — gain 70 Gold, take 5 damage',fx:{gold:70,hp:-5}}]},
];
