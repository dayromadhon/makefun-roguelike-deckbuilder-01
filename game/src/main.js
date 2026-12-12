// main.js — Wick & Warden: game state, combat engine and every screen.
// Screens: title -> map -> (combat | rest | shop | event | treasure) -> reward
//          -> boss -> next act / victory, or death. Two acts, 12 floors each.
import { CARDS, cardById, STARTER_DECKS, CLASSES, ENEMIES, RELICS, EVENTS, ELEMENTS } from './data.js';
import { backdrop, creature, hero } from './art.js';
import { makeRng, generateMap, NODE_META, FLOORS } from './map.js';
import { initAudio, toggleMute, isMuted, sfx } from './audio.js';

document.getElementById('bg').innerHTML = backdrop();
const app = document.getElementById('app');
const hud = document.getElementById('hud');
const overlay = document.getElementById('overlay');
const tip = document.getElementById('tooltip');

let S = null;          // run state
let selected = -1;     // hand index awaiting a target
let busy = false;      // enemy turn in progress
let floaters = [];     // transient damage numbers {x,y,text,cls,still}
let logLines = [];

const $ = s => document.querySelector(s);
const esc = s => String(s).replace(/[&<>"]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
function shuffle(a, rng) { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rng() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
function log(msg) { logLines.unshift(msg); logLines = logLines.slice(0, 7); }
function floater(x, y, text, cls = '', still = false) { floaters.push({ x, y, text, cls, still }); }
const hasRelic = id => S.relics.includes(id);
const relicById = id => RELICS.find(r => r.id === id);

/* ================= run setup ================= */
function newRun(cls, seed) {
  const rng = makeRng(seed);
  S = {
    screen: 'map', cls, seed, rng, act: 1, floor: -1, node: -1,
    map: generateMap(rng, 1), visited: new Set(),
    hp: CLASSES[cls].hp, maxhp: CLASSES[cls].hp, gold: 80,
    deck: STARTER_DECKS[cls].map(id => ({ id, up: false })),
    relics: [cls === 'warden' ? 'brass-lantern' : 'tide-pearl'],
    combat: null, reward: null, shop: null, event: null, restMode: null,
    stats: { kills: 0, floors: 0, cardsPlayed: 0, started: Date.now() },
    banner: '',
  };
  logLines = []; floaters = []; selected = -1; busy = false;
}
function gainGold(n) { const g = Math.round(n * (hasRelic('goldfish') ? 1.3 : 1)); S.gold += g; return g; }
function heal(n) { S.hp = Math.min(S.maxhp, S.hp + n); }
function randomRelic() {
  const pool = RELICS.filter(r => !S.relics.includes(r.id));
  if (!pool.length) { gainGold(60); return null; }
  const r = pool[Math.floor(S.rng() * pool.length)];
  S.relics.push(r.id);
  if (r.id === 'anchor') { S.maxhp += 12; heal(12); }
  return r;
}
function draftCards(n) {
  const out = [], seen = new Set();
  while (out.length < n) {
    const r = S.rng();
    const rarity = r < 0.55 ? 'common' : r < 0.87 ? 'uncommon' : 'rare';
    const pool = CARDS.filter(c => c.rarity === rarity && !seen.has(c.id));
    const c = pool[Math.floor(S.rng() * pool.length)];
    seen.add(c.id); out.push(c.id);
  }
  return out;
}

/* ================= map travel ================= */
function openNodes() {
  if (S.floor < 0) return S.map[0].map((_, i) => i);
  return S.map[S.floor][S.node].next;
}
function travel(floor, idx) {
  if (floor !== S.floor + 1 || !openNodes().includes(idx)) return;
  initAudio(); sfx.click();
  S.floor = floor; S.node = idx; S.stats.floors++;
  S.visited.add(floor + ':' + idx);
  const type = S.map[floor][idx].type;
  if (type === 'battle' || type === 'elite' || type === 'boss') startCombat(type);
  else if (type === 'rest') { S.screen = 'rest'; S.restMode = null; }
  else if (type === 'shop') openShop();
  else if (type === 'event') { S.screen = 'event'; S.event = EVENTS[Math.floor(S.rng() * EVENTS.length)]; }
  else if (type === 'treasure') {
    const r = randomRelic();
    const g = hasRelic('coral-key') ? gainGold(60) : 0;
    S.screen = 'treasure'; S.treasure = { relic: r, gold: g }; sfx.coin();
  }
  render();
}
function toMap(banner = '') {
  S.screen = 'map'; S.combat = null; S.banner = banner; selected = -1; render();
}

/* ================= combat ================= */
function pickEnemies(kind) {
  const scale = 1 + (S.act - 1) * 0.45 + Math.max(0, S.floor) * 0.035;
  const mk = def => ({
    ...def, maxhp: Math.round(def.hp * scale), hp: Math.round(def.hp * scale),
    block: 0, str: 0, vuln: 0, weak: 0, burn: 0, poison: 0,
    moveIdx: Math.floor(S.rng() * def.moves.length), hit: false,
  });
  if (kind === 'boss') return [mk(ENEMIES.find(e => e.id === (S.act === 1 ? 'index-leviathan' : 'first-archivist')))];
  if (kind === 'elite') {
    const elites = ENEMIES.filter(e => e.tier === 'elite');
    const list = [mk(elites[Math.floor(S.rng() * elites.length)])];
    if (S.act === 2) list.push(mk(ENEMIES[Math.floor(S.rng() * 6)]));
    return list;
  }
  const normals = ENEMIES.filter(e => e.tier === 'normal');
  const count = S.floor < 2 ? 1 : (S.rng() < 0.55 ? 2 : 1);
  return Array.from({ length: count }, () => mk(normals[Math.floor(S.rng() * normals.length)]));
}
function startCombat(kind) {
  const draw = shuffle(S.deck.map(c => ({ ...c })), S.rng);
  S.combat = {
    kind, enemies: pickEnemies(kind), turn: 0, energy: 3, maxEnergy: 3,
    block: hasRelic('paper-crane') ? 5 : 0,
    str: hasRelic('storm-bell') ? 1 : 0, thorns: 0, regen: 0, storm: 0, ink: 0,
    draw, hand: [], discard: [], exhausted: [], firstAttack: true,
  };
  S.screen = 'combat'; logLines = [];
  log(kind === 'boss' ? '⚠ Something vast turns a page…' : kind === 'elite' ? '☠ An elite guardian rises!' : 'The water stirs — battle!');
  startPlayerTurn();
}
function intentOf(e) { return e.moves[e.moveIdx % e.moves.length]; }
function intentText(e) {
  const m = intentOf(e);
  if (m.k === 'atk') return { cls: '', text: `⚔ Attack ${Math.max(0, Math.floor((m.v + e.str) * (e.weak ? 0.75 : 1)))}` };
  if (m.k === 'multi') return { cls: '', text: `⚔ ${Math.max(0, Math.floor((m.v + e.str) * (e.weak ? 0.75 : 1)))} × ${m.h} hits` };
  if (m.k === 'def') return { cls: 'def', text: `🛡 Defend +${m.v}` };
  if (m.k === 'buff') return { cls: 'buff', text: `⬆ ${m.label}` };
  return { cls: 'debuff', text: `⬇ ${m.label}` };
}
function drawCards(n) {
  const c = S.combat;
  for (let i = 0; i < n; i++) {
    if (!c.draw.length) {
      if (!c.discard.length) return;
      c.draw = shuffle(c.discard, S.rng); c.discard = [];
      log('Discard reshuffled into the deck.');
      if (hasRelic('moon-bookmark')) n++; // draw 1 extra after reshuffle
    }
    if (c.hand.length < 10) c.hand.push(c.draw.pop());
  }
}
function startPlayerTurn() {
  const c = S.combat;
  c.turn++; c.block = c.turn === 1 ? c.block : 0;
  c.energy = c.maxEnergy + (c.turn === 1 && hasRelic('brass-lantern') ? 1 : 0);
  if (c.regen) { heal(c.regen); floater(240, 300, '+' + c.regen, 'heal'); }
  // Burn and Poison tick at the start of your turn.
  for (const e of c.enemies) {
    if (e.hp <= 0) continue;
    if (e.burn) { damageEnemy(e, e.burn, true); e.burn--; log(`${e.name} burns for ${e.burn + 1}.`); }
    if (e.poison) { damageEnemy(e, e.poison, true); e.poison--; log(`${e.name} takes ${e.poison + 1} poison.`); }
  }
  if (checkCombatEnd()) return;
  if (c.storm) c.enemies.filter(e => e.hp > 0).forEach(e => damageEnemy(e, c.storm, true));
  if (checkCombatEnd()) return;
  drawCards(5 + (c.turn === 1 && hasRelic('tide-pearl') ? 1 : 0));
  S.banner = `Turn ${c.turn} — your move`;
}
function enemyPos(i, total) {
  const xs = total === 1 ? [880] : total === 2 ? [760, 1010] : [660, 880, 1100];
  return { x: xs[i] - 110, y: 118 };
}
function damageEnemy(e, amount, pierce = false) {
  if (e.hp <= 0) return;
  let dmg = amount;
  if (!pierce && e.vuln) dmg = Math.floor(dmg * 1.5);
  const idx = S.combat.enemies.indexOf(e), pos = enemyPos(idx, S.combat.enemies.length);
  if (!pierce && e.block) {
    const absorbed = Math.min(e.block, dmg); e.block -= absorbed; dmg -= absorbed;
    if (absorbed) floater(pos.x + 80, pos.y + 30, '🛡' + absorbed, 'block');
  }
  e.hp -= dmg; e.hit = true;
  if (dmg > 0) floater(pos.x + 96, pos.y + 6, '-' + dmg, '');
  if (e.hp <= 0) { S.stats.kills++; log(`${e.name} dissolves into ink.`); }
}
function damagePlayer(amount) {
  const c = S.combat;
  let dmg = amount;
  if (c.block) { const a = Math.min(c.block, dmg); c.block -= a; dmg -= a; if (a) floater(215, 250, '🛡' + a, 'block'); }
  if (dmg > 0) { S.hp -= dmg; floater(228, 216, '-' + dmg, 'hurt'); sfx.hurt(); }
  log(dmg > 0 ? `You take ${dmg} damage.` : 'Your Block holds!');
}
const needsTarget = fx => !fx.all && (fx.dmg || fx.vuln || fx.weak || fx.burn || fx.poison);
function clickCard(i) {
  if (busy || !S.combat) return;
  initAudio();
  const inst = S.combat.hand[i], def = cardById(inst.id);
  const fx = inst.up ? def.ufx : def.fx;
  if (def.cost > S.combat.energy) { log('Not enough Energy for ' + def.name + '.'); render(); return; }
  const alive = S.combat.enemies.filter(e => e.hp > 0);
  if (needsTarget(fx) && alive.length > 1) {
    selected = selected === i ? -1 : i;
    S.banner = selected >= 0 ? `Choose a target for ${def.name}` : `Turn ${S.combat.turn} — your move`;
    render(); return;
  }
  playCard(i, alive[0]);
}
function clickEnemy(i) {
  if (selected < 0 || busy) return;
  const e = S.combat.enemies[i];
  if (e.hp <= 0) return;
  const idx = selected; selected = -1;
  playCard(idx, e);
}
function playCard(i, target) {
  const c = S.combat, inst = c.hand[i], def = cardById(inst.id);
  const fx = inst.up ? def.ufx : def.fx;
  c.energy -= def.cost; c.hand.splice(i, 1); S.stats.cardsPlayed++;
  sfx.card();
  log(`You play ${def.name}${inst.up ? '+' : ''}.`);
  const targets = fx.all ? c.enemies.filter(e => e.hp > 0) : (target ? [target] : []);
  if (fx.dmg) {
    let base = fx.dmg + c.str;
    if (c.ink) { base += c.ink; c.ink = 0; }
    if (c.firstAttack && hasRelic('inkwell')) base += 4;
    c.firstAttack = false;
    for (const t of targets) for (let h = 0; h < (fx.hits || 1); h++) if (t.hp > 0) damageEnemy(t, base);
    sfx.hit();
  }
  for (const t of targets) {
    if (t.hp <= 0) continue;
    if (fx.vuln) t.vuln += fx.vuln;
    if (fx.weak) t.weak += fx.weak;
    if (fx.burn) t.burn += fx.burn + (hasRelic('ember-heart') ? 1 : 0);
    if (fx.poison) t.poison += fx.poison;
  }
  if (fx.block) { c.block += fx.block; floater(215, 250, '🛡+' + fx.block, 'block'); sfx.block(); }
  if (fx.str) { c.str += fx.str; sfx.power(); }
  if (fx.thorns) c.thorns += fx.thorns;
  if (fx.regen) c.regen += fx.regen;
  if (fx.storm) c.storm += fx.storm;
  if (fx.ink) c.ink += fx.ink;
  if (fx.energy) c.energy += fx.energy;
  if (fx.heal) { heal(fx.heal); floater(228, 216, '+' + fx.heal, 'heal'); }
  if (fx.selfDmg) S.hp -= fx.selfDmg;
  if (fx.gold) { gainGold(fx.gold); sfx.coin(); }
  if (fx.draw) drawCards(fx.draw);
  (fx.exhaust || def.type === 'Power' ? c.exhausted : c.discard).push(inst);
  if (S.hp <= 0) return die();
  if (!checkCombatEnd()) render();
}
function checkCombatEnd() {
  if (!S.combat || S.combat.enemies.some(e => e.hp > 0)) return false;
  const kind = S.combat.kind;
  if (hasRelic('wax-seal')) heal(3);
  const gold = gainGold(kind === 'boss' ? 120 : kind === 'elite' ? 55 : 18 + Math.floor(S.rng() * 16));
  sfx.victory();
  if (kind === 'boss') {
    if (S.act === 1) {
      S.act = 2; S.floor = -1; S.node = -1; S.visited = new Set();
      S.map = generateMap(S.rng, 2); heal(Math.round(S.maxhp * 0.35));
      const r = randomRelic();
      toMap(`Act I cleared! +${gold} gold${r ? ' · relic: ' + r.name : ''} — the water rises…`);
    } else { S.screen = 'victory'; S.combat = null; render(); }
    return true;
  }
  S.reward = { gold, cards: draftCards(3), relic: kind === 'elite' ? randomRelic() : null, kind };
  S.screen = 'reward'; S.combat = null; selected = -1;
  render();
  return true;
}
async function endTurn() {
  if (busy || !S.combat) return;
  initAudio(); busy = true; selected = -1;
  const c = S.combat;
  c.discard.push(...c.hand); c.hand = [];
  S.banner = 'Enemy turn…'; render();
  for (const e of c.enemies) {
    if (e.hp <= 0) continue;
    await new Promise(r => setTimeout(r, 520));
    const m = intentOf(e);
    e.block = 0;
    if (m.k === 'atk' || m.k === 'multi') {
      const per = Math.max(0, Math.floor((m.v + e.str) * (e.weak ? 0.75 : 1)));
      for (let h = 0; h < (m.h || 1); h++) {
        damagePlayer(per);
        if (c.thorns && e.hp > 0) damageEnemy(e, c.thorns, true);
        if (S.hp <= 0) { busy = false; return die(); }
      }
      log(`${e.name} attacks for ${per}${m.h ? ' × ' + m.h : ''}.`);
    } else if (m.k === 'def') { e.block += m.v; log(`${e.name} defends (+${m.v} Block).`); }
    else if (m.k === 'buff') { e.str += m.v; log(`${e.name}: ${m.label}.`); }
    else { // debuff: weakens your next attacks via negative strength
      c.str -= 1; log(`${e.name}: ${m.label} — your Strength falls by 1.`);
    }
    e.moveIdx++;
    if (e.vuln) e.vuln--;
    if (e.weak) e.weak--;
    render();
    if (checkCombatEnd()) { busy = false; return; }
  }
  busy = false;
  startPlayerTurn();
  render();
}
function die() { S.screen = 'death'; S.combat = null; sfx.defeat(); render(); }

/* ================= rooms ================= */
function openShop() {
  const disc = hasRelic('spectacles') ? 0.75 : 1;
  S.shop = {
    cards: draftCards(3).map(id => ({ id, price: Math.round((cardById(id).rarity === 'rare' ? 130 : cardById(id).rarity === 'uncommon' ? 85 : 55) * disc), sold: false })),
    relicPrice: Math.round(150 * disc), relicSold: false, healPrice: Math.round(45 * disc), removePrice: Math.round(60 * disc), removing: false,
  };
  S.screen = 'shop';
}
function shopBuyCard(i) {
  const item = S.shop.cards[i];
  if (item.sold || S.gold < item.price) return;
  S.gold -= item.price; item.sold = true;
  S.deck.push({ id: item.id, up: false }); sfx.coin(); render();
}
function eventChoice(i) {
  const fx = S.event.choices[i].fx, notes = [];
  if (fx.hp) { fx.hp > 0 ? heal(fx.hp) : (S.hp += fx.hp); notes.push((fx.hp > 0 ? '+' : '') + fx.hp + ' HP'); }
  if (fx.maxhp) { S.maxhp += fx.maxhp; notes.push('+' + fx.maxhp + ' Max HP'); }
  if (fx.gold) { if (fx.gold > 0) gainGold(fx.gold); else S.gold = Math.max(0, S.gold + fx.gold); notes.push(fx.gold + ' gold'); }
  if (fx.rareCard) { const rares = CARDS.filter(c => c.rarity === 'rare'); const c = rares[Math.floor(S.rng() * rares.length)]; S.deck.push({ id: c.id, up: false }); notes.push('gained ' + c.name); }
  if (fx.upgrade) { const pool = S.deck.filter(c => !c.up); if (pool.length) { const c = pool[Math.floor(S.rng() * pool.length)]; c.up = true; notes.push('upgraded ' + cardById(c.id).name); } }
  if (fx.relic) { const r = randomRelic(); if (r) notes.push('relic: ' + r.name); }
  if (S.hp <= 0) return die();
  toMap(S.event.title + ': ' + (notes.join(' · ') || 'nothing happens.'));
}

/* ================= rendering ================= */
function cardHTML(inst, cls = '', onclick = '') {
  const def = cardById(inst.id), el = ELEMENTS[def.el];
  const rar = def.rarity === 'rare' ? '★' : def.rarity === 'uncommon' ? '◆' : '●';
  return `<div class="card ${def.rarity} ${def.type === 'Power' ? 'power' : ''} ${cls}" ${onclick ? `onclick="${onclick}"` : ''} data-tip="${esc(def.el)} ${def.type} · ${def.rarity}">
    <div class="cost">${def.cost}</div><div class="rar" title="${def.rarity}">${rar}</div>
    <h4>${esc(def.name)}${inst.up ? '+' : ''}</h4>
    <div class="art" style="background:${el.grad}">${el.glyph}</div>
    <div class="type">${def.type} · ${def.el}</div>
    <p>${esc(inst.up ? def.ut : def.text)}</p></div>`;
}
function statusChips(list) {
  return `<div class="statusrow">${list.filter(Boolean).map(([t, c]) => `<span class="st ${c}">${t}</span>`).join('')}</div>`;
}
function renderHud() {
  if (!S) { hud.innerHTML = `<span class="who">🏮 Wick &amp; Warden</span>`; return; }
  hud.innerHTML = `
    <span class="who">🏮 ${CLASSES[S.cls].name}</span>
    <span class="pill">❤ <span class="hpbar"><i style="width:${Math.max(0, S.hp / S.maxhp * 100)}%"></i><b>${Math.max(0, S.hp)} / ${S.maxhp}</b></span></span>
    <span class="pill gold">🪙 ${S.gold} gold</span>
    <span class="pill">Act ${S.act} · Floor ${Math.max(1, S.floor + 1)}/${FLOORS}</span>
    <button class="pill" style="color:#f3e9d2" onclick="G.showDeck()" data-tip="View your deck">🂠 Deck ${S.deck.length}</button>
    <span class="pill" data-tip="Run seed — same seed, same archive">🌱 ${S.seed}</span>
    <div id="relicbar">${S.relics.map(id => { const r = relicById(id); return `<div class="relic" data-tip="<b>${r.name}</b><br>${r.desc}">${r.glyph}</div>`; }).join('')}</div>
    <button class="iconbtn" onclick="G.help()" data-tip="How to play (H)">?</button>
    <button class="iconbtn" onclick="G.mute()" data-tip="Sound on/off">${isMuted() ? '🔇' : '🔊'}</button>`;
}
function renderTitle() {
  app.innerHTML = `<div id="title">
    <div class="kicker">A roguelike deckbuilder</div>
    <h1>Wick &amp; Warden</h1>
    <div class="sub">— The Drowned Archive —</div>
    <p class="lore">The great archive is sinking, one flooded floor at a time. Climb two acts of branching
    rooms with a deck of Ember, Tide, Ink and Paper spells. Read each enemy's <b>intent</b>, spend your
    <b>Energy</b> wisely, draft new cards, collect relics — and silence the First Archivist before the water takes the last page.</p>
    <div class="classrow">${Object.entries(CLASSES).map(([id, c]) => `
      <button class="panel classcard" onclick="G.start('${id}')">
        <h3>${id === 'warden' ? '🏮' : '🌊'} ${c.name}</h3><p>${c.desc}</p>
        <div class="stats">${c.stats}</div>
        <div style="margin-top:10px" class="gold"><b>▶ Begin the climb</b></div>
      </button>`).join('')}
    </div>
    <div style="font-size:15.5px;color:#cfe8ea">Mouse or keys 1–9 to play cards · E ends turn · H help &nbsp;·&nbsp; Seed <b id="seedshow"></b>
    <button class="ghostbtn" style="padding:4px 14px;font-size:14px" onclick="G.newSeed()">🎲 new seed</button></div>
  </div>`;
  $('#seedshow').textContent = pendingSeed;
}
let pendingSeed = Math.floor(Math.random() * 900000) + 100000;
function renderMap() {
  const open = openNodes();
  const pos = (f, n) => ({ x: 318 + n.col * 162 + (f % 2 ? 24 : -10), y: 556 - f * 38 });
  let lines = '';
  S.map.forEach((nodes, f) => {
    if (f >= FLOORS - 1) return;
    nodes.forEach(n => n.next.forEach(j => {
      const a = pos(f, n), b = pos(f + 1, S.map[f + 1][j]);
      const taken = S.visited.has(f + ':' + S.map[f].indexOf(n)) && S.visited.has((f + 1) + ':' + j);
      const live = f === S.floor && S.map[f].indexOf(n) === S.node;
      lines += `<line x1="${a.x}" y1="${a.y}" x2="${b.x}" y2="${b.y}" stroke="${live ? '#ffd27a' : taken ? '#d8b878' : 'rgba(190,230,235,.35)'}" stroke-width="${live ? 5 : 3}" stroke-dasharray="${taken || live ? '0' : '7 7'}"/>`;
    }));
  });
  const nodes = S.map.map((floorNodes, f) => floorNodes.map((n, i) => {
    const p = pos(f, n);
    const cls = n.type === 'boss' ? 'boss' : '';
    const state = f === S.floor && i === S.node ? 'here' : S.visited.has(f + ':' + i) ? 'done' : (f === S.floor + 1 && open.includes(i) ? 'open' : '');
    const click = state === 'open' ? `onclick="G.travel(${f},${i})"` : '';
    return `<div class="node ${cls} ${state}" style="left:${p.x}px;top:${p.y}px" ${click} data-tip="<b>${NODE_META[n.type].label}</b><br>Floor ${f + 1} of ${FLOORS}">${state === 'here' ? '🏮' : NODE_META[n.type].glyph}</div>`;
  }).join('')).join('');
  app.innerHTML = `<div id="mapwrap">
    <h2>${S.act === 1 ? 'Act I — The Sunken Stacks' : 'Act II — The Deep Reading Room'}</h2>
    <div class="hint">${S.banner ? esc(S.banner) : 'Choose a glowing room to climb. Every road ends at the 👁 Boss.'}</div>
    <svg style="position:absolute;inset:0" width="1280" height="666">${lines}</svg>
    ${nodes}
    <div id="legend" class="panel"><b class="gold">Rooms</b><br>${Object.values(NODE_META).map(m => `${m.glyph} ${m.label}`).join('<br>')}</div>
  </div>`;
}
function renderCombat() {
  const c = S.combat, total = c.enemies.length;
  const enemies = c.enemies.map((e, i) => {
    const p = enemyPos(i, total), it = intentText(e);
    const size = e.tier === 'boss' ? 252 : e.tier === 'elite' ? 216 : 188;
    return `<div class="fighter ${e.hp <= 0 ? 'dead' : ''} ${e.hit ? 'hit' : ''} ${selected >= 0 && e.hp > 0 ? 'targetable' : ''}"
      style="left:${p.x + 110 - size / 2 - 20}px;top:${p.y - 52}px;width:${size + 40}px" onclick="G.enemy(${i})">
      ${e.hp > 0 ? `<div class="intent ${it.cls}" data-tip="Intent: what ${esc(e.name)} will do next">${it.text}</div>` : '<div style="height:38px"></div>'}
      <div class="art bob" style="animation-delay:${i * 0.7}s">${creature(e.art, size)}</div>
      <div class="name">${esc(e.name)} ${e.block ? `<span class="blockchip">🛡 ${e.block}</span>` : ''}</div>
      <div class="ehp"><i style="width:${Math.max(0, e.hp / e.maxhp * 100)}%"></i><b>${Math.max(0, e.hp)} / ${e.maxhp} HP</b></div>
      ${statusChips([
        e.vuln && [`💔 Vulnerable ${e.vuln}`, 'bad'], e.weak && [`🪶 Weak ${e.weak}`, 'bad'],
        e.burn && [`🔥 Burn ${e.burn}`, 'bad'], e.poison && [`☠ Poison ${e.poison}`, 'bad'],
        e.str && [`💪 Strength +${e.str}`, 'good'],
      ])}
    </div>`;
  }).join('');
  const n = c.hand.length;
  const hand = c.hand.map((inst, i) => {
    const def = cardById(inst.id);
    const rot = (i - (n - 1) / 2) * 4.2, lift = Math.abs(i - (n - 1) / 2) * 7;
    const cls = (def.cost > c.energy ? 'unplayable ' : '') + (selected === i ? 'sel' : '');
    return cardHTML(inst, cls, `G.card(${i})`).replace('class="card', `style="transform:rotate(${rot}deg) translateY(${lift}px)" class="card`);
  }).join('');
  const orbs = Array.from({ length: Math.max(c.maxEnergy, c.energy) }, (_, i) =>
    `<div class="orb ${i < c.energy ? '' : 'off'}"></div>`).join('');
  app.innerHTML = `
    <div id="log">${logLines.map(l => `<div>${esc(l)}</div>`).join('')}</div>
    <div id="turnbanner">${esc(S.banner || '')}</div>
    <div class="fighter" style="left:118px;top:104px;width:260px">
      <div class="art bob">${hero(S.cls, 192)}</div>
      <div class="name">${CLASSES[S.cls].name} ${c.block ? `<span class="blockchip">🛡 ${c.block} Block</span>` : ''}</div>
      ${statusChips([
        c.str && [`💪 Strength ${c.str > 0 ? '+' : ''}${c.str}`, c.str > 0 ? 'good' : 'bad'],
        c.ink && [`🖋 Next attack +${c.ink}`, 'good'], c.thorns && [`🌵 Thorns ${c.thorns}`, 'good'],
        c.regen && [`🌿 Regen ${c.regen}`, 'good'], c.storm && [`⛈ Storm ${c.storm}`, 'good'],
      ])}
    </div>
    ${enemies}
    <div id="energy"><div class="orbs">${orbs}</div><div class="num">${c.energy} / ${c.maxEnergy}</div><div class="lbl">ENERGY</div></div>
    <div class="pile" id="drawpile" data-tip="Draw pile — cards left to draw"><b>${c.draw.length}</b><span>🂠 Draw</span></div>
    <div class="pile" id="discardpile" data-tip="Discard pile — reshuffles when the draw pile empties"><b>${c.discard.length}</b><span>Discard</span></div>
    <div id="hand">${hand || '<div style="font-size:20px;padding-bottom:60px;text-shadow:0 2px 8px #000">Hand empty — end your turn ▶</div>'}</div>
    <div id="endturn"><button class="bigbtn" onclick="G.endTurn()" ${busy ? 'disabled style="opacity:.5"' : ''}>End Turn ▶<br><span style="font-size:13px">key E</span></button></div>
    ${floaters.map(f => `<div class="floater ${f.cls}" style="left:${f.x}px;top:${f.y}px;${f.still ? 'animation:none;opacity:1' : ''}">${esc(f.text)}</div>`).join('')}`;
  c.enemies.forEach(e => e.hit = false);
  floaters = floaters.filter(f => f.still);
}
function renderReward() {
  const r = S.reward;
  app.innerHTML = `<div class="centercol">
    <h2>✨ Victory! +${r.gold} gold</h2>
    <div class="flavor">${r.relic ? `The elite drops a relic: <b class="gold">${r.relic.glyph} ${r.relic.name}</b> — ${r.relic.desc}<br>` : ''}Draft <b>one card</b> into your deck — or skip to keep it lean.</div>
    <div class="choice3">${r.cards.map((id, i) => cardHTML({ id, up: false }, 'big', `G.takeCard(${i})`)).join('')}</div>
    <button class="ghostbtn" style="margin-top:26px" onclick="G.skipCard()">Skip — take no card</button>
  </div>`;
}
function renderRest() {
  if (S.restMode === 'upgrade') {
    app.innerHTML = `<div class="centercol"><h2>🕯 Upgrade a card</h2>
      <div class="flavor">Dry ink, steady hand. Choose one card to improve forever.</div>
      <div class="deckgrid" style="max-width:1050px">${S.deck.map((inst, i) => inst.up ? '' : cardHTML(inst, '', `G.upgradeCard(${i})`)).join('') || '<p>Every card is already upgraded.</p>'}</div>
      <button class="ghostbtn" style="margin-top:18px" onclick="G.restBack()">← Back</button></div>`;
    return;
  }
  const healAmt = Math.round(S.maxhp * 0.3);
  app.innerHTML = `<div class="centercol"><h2>🕯 A Dry Alcove</h2>
    <div class="flavor">For once, the floor is dry and the candle is lit. Rest here before the climb resumes.</div>
    <div class="choice3">
      <div class="panel choicebox"><h3>🛏 Rest</h3><p>Heal <b class="gold">${healAmt} HP</b> (30% of max). You are at ${S.hp}/${S.maxhp}.</p>
        <button class="bigbtn" onclick="G.restHeal()">Heal ${healAmt}</button></div>
      <div class="panel choicebox"><h3>✒ Smith</h3><p>Upgrade one card in your deck — bigger numbers, forever.</p>
        <button class="bigbtn" onclick="G.restUpgrade()">Upgrade a card</button></div>
    </div></div>`;
}
function renderShop() {
  const sh = S.shop;
  if (sh.removing) {
    app.innerHTML = `<div class="centercol"><h2>🪙 Remove a card</h2>
      <div class="flavor">The crab shreds it without reading it. A leaner deck draws its best cards more often.</div>
      <div class="deckgrid" style="max-width:1050px">${S.deck.map((inst, i) => cardHTML(inst, '', `G.removeCard(${i})`)).join('')}</div>
      <button class="ghostbtn" style="margin-top:18px" onclick="G.shopBack()">← Back to shop</button></div>`;
    return;
  }
  app.innerHTML = `<div class="centercol"><h2>🪙 The Margin Merchant</h2>
    <div class="flavor">“Fine cards, keeper. Barely damp.” You have <b class="gold">${S.gold} gold</b>.</div>
    <div class="shopgrid">
      ${sh.cards.map((item, i) => `<div class="shopitem">${cardHTML({ id: item.id, up: false }, 'big', item.sold ? '' : `G.buyCard(${i})`)}
        <div class="price">${item.sold ? '— sold —' : `<button class="ghostbtn" onclick="G.buyCard(${i})" ${S.gold < item.price ? 'disabled style="opacity:.45"' : ''}>Buy · 🪙 ${item.price}</button>`}</div></div>`).join('')}
      <div style="display:flex;flex-direction:column;gap:14px;width:250px">
        <div class="panel choicebox" style="width:250px"><h3>🏺 Mystery Relic</h3>
          <button class="ghostbtn" onclick="G.buyRelic()" ${sh.relicSold || S.gold < sh.relicPrice ? 'disabled style="opacity:.45"' : ''}>${sh.relicSold ? 'Sold' : 'Buy · 🪙 ' + sh.relicPrice}</button></div>
        <div class="panel choicebox" style="width:250px"><h3>🍵 Hot Tea</h3><p style="margin-bottom:8px">Heal 18 HP.</p>
          <button class="ghostbtn" onclick="G.buyHeal()" ${S.gold < sh.healPrice ? 'disabled style="opacity:.45"' : ''}>Buy · 🪙 ${sh.healPrice}</button></div>
        <div class="panel choicebox" style="width:250px"><h3>✂ Card Removal</h3>
          <button class="ghostbtn" onclick="G.shopRemove()" ${S.gold < sh.removePrice ? 'disabled style="opacity:.45"' : ''}>Remove · 🪙 ${sh.removePrice}</button></div>
      </div>
    </div>
    <button class="bigbtn" style="margin-top:24px" onclick="G.leaveShop()">Leave shop ▶</button>
  </div>`;
}
function renderEvent() {
  const ev = S.event;
  app.innerHTML = `<div class="centercol"><h2>${esc(ev.title)}</h2>
    <div class="flavor" style="font-size:21px">${esc(ev.text)}</div>
    <div class="choice3">${ev.choices.map((ch, i) => `
      <div class="panel choicebox"><p style="font-size:18px">${esc(ch.label)}</p>
      <button class="bigbtn" onclick="G.eventChoice(${i})">Choose</button></div>`).join('')}
    </div></div>`;
}
function renderTreasure() {
  const t = S.treasure;
  app.innerHTML = `<div class="centercol"><h2>💎 A Sealed Vault</h2>
    <div class="flavor">${t.relic ? `Inside, untouched by water: <b class="gold" style="font-size:24px">${t.relic.glyph} ${t.relic.name}</b><br>${t.relic.desc}` : 'Inside: a purse of old coins.'}
    ${t.gold ? `<br>Your Coral Key also finds <b class="gold">+${t.gold} gold</b>.` : ''}</div>
    <button class="bigbtn" onclick="G.toMap()">Take it and climb ▶</button></div>`;
}
function runStats() {
  const mins = Math.max(1, Math.round((Date.now() - S.stats.started) / 60000));
  const score = S.stats.floors * 100 + S.stats.kills * 60 + S.deck.length * 15 + S.relics.length * 120 + S.gold + (S.screen === 'victory' ? 2000 : 0);
  return `<div class="statsgrid">
    <div class="panel statbox"><b>${S.stats.floors}</b><span>Floors climbed</span></div>
    <div class="panel statbox"><b>${S.stats.kills}</b><span>Creatures slain</span></div>
    <div class="panel statbox"><b>${S.deck.length} 🂠 · ${S.relics.length} 🏺</b><span>Cards · Relics</span></div>
    <div class="panel statbox"><b>${score}</b><span>Score · ${mins} min</span></div>
  </div>`;
}
function renderEnd() {
  const win = S.screen === 'victory';
  app.innerHTML = `<div class="centercol">
    <div style="font-size:76px">${win ? '🌅' : '🌊'}</div>
    <h2>${win ? 'The Archive Breathes Again' : 'The Water Takes Another Page'}</h2>
    <div class="flavor">${win
      ? `The First Archivist closes his ledger and bows. Dawn comes through the reading-room glass; the flood, politely, recedes. ${CLASSES[S.cls].name} keeps the last dry shelf — seed ${S.seed}.`
      : `${CLASSES[S.cls].name} falls on Act ${S.act}, floor ${S.floor + 1}. The deck scatters like leaves on black water… but every run teaches the archive a new shape. Seed ${S.seed}.`}</div>
    ${runStats()}
    <div style="display:flex;gap:16px">
      <button class="bigbtn" onclick="G.again()">↻ New run, new seed</button>
      <button class="ghostbtn" onclick="G.title()">Title screen</button>
    </div></div>`;
}
function render() {
  renderHud();
  if (!S) return renderTitle();
  ({ map: renderMap, combat: renderCombat, reward: renderReward, rest: renderRest,
     shop: renderShop, event: renderEvent, treasure: renderTreasure,
     victory: renderEnd, death: renderEnd }[S.screen] || renderMap)();
}

/* ================= public actions ================= */
window.G = {
  start(cls) { initAudio(); sfx.power(); newRun(cls, pendingSeed); render(); },
  newSeed() { pendingSeed = Math.floor(Math.random() * 900000) + 100000; renderTitle(); },
  travel, card: clickCard, enemy: clickEnemy, endTurn,
  takeCard(i) { const id = S.reward.cards[i]; S.deck.push({ id, up: false }); sfx.coin(); toMap(`Drafted ${cardById(id).name}. Deck: ${S.deck.length} cards.`); },
  skipCard() { toMap('You leave the cards to the water.'); },
  restHeal() { const n = Math.round(S.maxhp * 0.3); heal(n); sfx.power(); toMap(`Rested. +${n} HP — now ${S.hp}/${S.maxhp}.`); },
  restUpgrade() { S.restMode = 'upgrade'; render(); },
  restBack() { S.restMode = null; render(); },
  upgradeCard(i) { S.deck[i].up = true; sfx.power(); toMap(`Upgraded ${cardById(S.deck[i].id).name}+.`); },
  buyCard: shopBuyCard,
  buyRelic() { if (S.gold < S.shop.relicPrice || S.shop.relicSold) return; S.gold -= S.shop.relicPrice; S.shop.relicSold = true; const r = randomRelic(); sfx.coin(); S.banner = r ? `Relic: ${r.name}` : ''; render(); },
  buyHeal() { if (S.gold < S.shop.healPrice) return; S.gold -= S.shop.healPrice; heal(18); sfx.power(); render(); },
  shopRemove() { S.shop.removing = true; render(); },
  shopBack() { S.shop.removing = false; render(); },
  removeCard(i) { if (S.gold < S.shop.removePrice) return; S.gold -= S.shop.removePrice; const [gone] = S.deck.splice(i, 1); S.shop.removing = false; sfx.click(); render(); log('Removed ' + cardById(gone.id).name); },
  leaveShop() { toMap('The merchant waves a claw. “Stay dry, keeper.”'); },
  eventChoice, toMap: () => toMap(),
  again() { pendingSeed = Math.floor(Math.random() * 900000) + 100000; const cls = S.cls; newRun(cls, pendingSeed); render(); },
  title() { S = null; render(); },
  mute() { initAudio(); toggleMute(); renderHud(); },
  help() {
    overlay.style.display = 'flex';
    overlay.innerHTML = `<div class="panel"><h2>🏮 How to play</h2>
      <p><b>Goal:</b> climb 2 acts × 12 floors of branching rooms and defeat each act's Boss. Death ends the run; a new seed reshapes the archive.</p>
      <p><b>Combat:</b> you draw 5 cards and get <b>3 Energy</b> (the glowing orbs) each turn. Click a card (or press 1–9); if it needs a target, click an enemy. The badge above each enemy is its <b>intent</b> — ⚔ attack, 🛡 defend, ⬆ buff, ⬇ debuff — plan around it. Block absorbs damage and expires next turn. Press <b>E</b> to end your turn.</p>
      <p><b>Statuses:</b> 💔 Vulnerable (+50% damage taken), 🪶 Weak (−25% attack), 🔥 Burn and ☠ Poison tick each turn, 💪 Strength adds damage.</p>
      <p><b>Deckbuilding:</b> after each battle draft 1 of 3 cards (or skip). Elites and treasure grant <b>relics</b> with permanent effects. Rest to heal or upgrade a card (+). Shops sell cards, relics, tea and card removal. Synergies: Ink boosts your next attack, Ember stacks Burn, Tide draws and poisons, Paper blocks and multiplies.</p>
      <button class="bigbtn" style="margin-top:16px" onclick="G.closeOverlay()">Back to the climb</button></div>`;
  },
  showDeck() {
    if (!S) return;
    overlay.style.display = 'flex';
    overlay.innerHTML = `<div class="panel" style="width:900px"><h2>🂠 Your deck (${S.deck.length} cards)</h2>
      <div class="deckgrid">${[...S.deck].sort((a, b) => cardById(a.id).cost - cardById(b.id).cost).map(inst => cardHTML(inst)).join('')}</div>
      <button class="bigbtn" style="margin-top:16px" onclick="G.closeOverlay()">Close</button></div>`;
  },
  closeOverlay() { overlay.style.display = 'none'; },
};
overlay.addEventListener('click', e => { if (e.target === overlay) overlay.style.display = 'none'; });
document.addEventListener('keydown', e => {
  if (e.key === 'Escape') { overlay.style.display = 'none'; selected = -1; if (S?.screen === 'combat') render(); }
  if (e.key.toLowerCase() === 'h') G.help();
  if (!S || S.screen !== 'combat') return;
  if (e.key >= '1' && e.key <= '9') { const i = +e.key - 1; if (i < S.combat.hand.length) clickCard(i); }
  if (e.key.toLowerCase() === 'e' || e.key === 'Enter') endTurn();
});
document.addEventListener('mousemove', e => {
  const t = e.target.closest?.('[data-tip]');
  if (!t) { tip.style.display = 'none'; return; }
  tip.innerHTML = t.dataset.tip; tip.style.display = 'block';
  tip.style.left = Math.min(innerWidth - 300, e.clientX + 16) + 'px';
  tip.style.top = (e.clientY + 16) + 'px';
});
document.addEventListener('pointerdown', initAudio, { once: true });

/* ================= deterministic screenshot scenes =================
   ?shot=combat|map|reward|boss plays the real game into a rich mid-run state. */
function shotSetup(kind, seed) {
  newRun('warden', seed);
  S.gold = 186; S.hp = 58;
  S.relics = ['brass-lantern', 'ember-heart', 'paper-crane', 'inkwell', 'goldfish'];
  S.deck.push({ id: 'floodgate', up: false }, { id: 'marginalia', up: true }, { id: 'burning-index', up: false },
              { id: 'stoke', up: false }, { id: 'searing-verdict', up: false }, { id: 'second-wind', up: true });
  if (kind === 'map') {
    S.floor = 4; S.node = 0;
    S.visited = new Set(['0:0', '1:0', '2:1', '3:0', '4:0']);
    // Make the visited path land on real nodes and open the next floor from here.
    S.node = Math.min(1, S.map[4].length - 1);
    S.visited = new Set([`0:0`, `1:${Math.min(1, S.map[1].length - 1)}`, `2:0`, `3:${Math.min(1, S.map[3].length - 1)}`, `4:${S.node}`]);
    S.banner = 'Act I, floor 5 — draft done, relic in hand. Choose the next room: elite for a relic, or play safe?';
    S.screen = 'map';
  } else if (kind === 'reward') {
    S.floor = 6; S.node = 0;
    S.reward = { gold: 64, cards: ['searing-verdict', 'grand-illumination', 'final-chapter'], relic: relicById('storm-bell'), kind: 'elite' };
    S.screen = 'reward';
  } else if (kind === 'boss') {
    S.act = 2; S.floor = 11; S.node = 0; S.hp = 41; S.gold = 92;
    S.relics = ['brass-lantern', 'ember-heart', 'storm-bell', 'inkwell', 'wax-seal', 'tide-pearl'];
    startCombat('boss');
    const c = S.combat, boss = c.enemies[0];
    boss.hp = Math.round(boss.maxhp * 0.62); boss.vuln = 2; boss.burn = 4; boss.poison = 3; boss.str = 3; boss.moveIdx = 1; // multi-hit intent
    c.turn = 6; c.str = 3; c.thorns = 3; c.block = 11; c.energy = 3; c.ink = 6;
    c.hand = [{ id: 'searing-verdict', up: true }, { id: 'paper-storm', up: false }, { id: 'candlewall', up: false },
              { id: 'marginalia', up: true }, { id: 'lantern-strike', up: true }];
    c.draw = c.draw.slice(0, 7); c.discard = S.deck.slice(0, 9).map(x => ({ ...x }));
    logLines = ['The First Archivist: +3 Strength.', 'You play Stoke the Flame. 💪 +2', 'Boss burns for 5, poison ticks 4.'];
    S.banner = '⚠ FINAL BOSS — Turn 6 · he strikes 3 times next!';
    floater(880, 96, '-24', '', true); floater(952, 150, '🔥5', 'hurt', true);
  } else { // combat cover
    S.floor = 3; S.node = 0;
    startCombat('battle');
    const c = S.combat;
    const squid = { ...ENEMIES[0], maxhp: 34, hp: 26, block: 0, str: 0, vuln: 2, weak: 0, burn: 3, poison: 0, moveIdx: 2, hit: false };
    const golem = { ...ENEMIES[1], maxhp: 48, hp: 48, block: 10, str: 0, vuln: 0, weak: 1, burn: 0, poison: 0, moveIdx: 0, hit: false };
    c.enemies = [squid, golem];
    c.turn = 3; c.block = 8; c.energy = 3; c.str = 1;
    c.hand = [{ id: 'lantern-strike', up: true }, { id: 'ember-spark', up: false }, { id: 'paper-shield', up: false },
              { id: 'marginalia', up: true }, { id: 'floodgate', up: false }];
    c.draw = c.draw.slice(0, 8); c.discard = S.deck.slice(0, 5).map(x => ({ ...x }));
    logLines = ['Ink Squid burns for 3. 🔥', 'You play Paper Shield. 🛡 +8', 'Paper Golem defends (+10 Block).'];
    S.banner = 'Turn 3 — Squid attacks 9, Golem attacks 8. Block or burst?';
    floater(712, 92, '-11', '', true); floater(1018, 120, '🛡10', 'block', true);
  }
  render();
}
const params = new URLSearchParams(location.search);
if (params.has('shot')) shotSetup(params.get('shot'), +(params.get('seed') || 182182));
else render();
