// Stato del personaggio, regole di creazione/avanzamento e generazione casuale (senza DOM).
import * as D from './data.js';
import * as T from './talents.js';

export const LIMITS = { attrPoints: 12, attrMax: 3, attrCap: 5, rankCap: 5, levelMax: 20 };
const SURGE_SKILLS = Object.entries(T.SURGES).map(([id, [name, , attr]]) => [id, name, attr]);
export const skillById = Object.fromEntries([...D.SKILLS, ...SURGE_SKILLS].map(([id, name, attr]) => [id, { id, name, attr }]));
export const weaponById = Object.fromEntries(D.WEAPONS.map(w => [w.id, w]));
const PLATE = { id: 'radiantplate', name: 'Stratopiastra Radiosa', deflect: 5, traits: '', price: 0, cumbersome: 0, presentable: false };
export const armorById = Object.fromEntries([...D.ARMORS, PLATE].map(a => [a.id, a]));
export const kitById = Object.fromEntries(D.KITS.map(k => [k.id, k]));
export const cultureById = Object.fromEntries(D.CULTURES.map(c => [c.id, c]));

export function newCharacter() {
  return {
    name: '', player: '', level: 1, ancestry: 'human', cultures: [], path: 'agent',
    attrs: { str: 0, spd: 0, int: 0, wil: 0, awa: 0, pre: 0 }, attrUps: {},
    ranks: {}, extraExp: [], erudSkills: [], erudExp: '', erudExp2: '',
    picks: [], ideals: 0, talentChoices: {}, form: 'dull', applyForm: true,
    kit: 'military', kitWeapons: [], worn: '', marks: null, bought: [], extraGear: '', litExp: '',
    purpose: '', obstacle: '', goals: ['', ''], appearance: '', portrait: '', notes: '', connections: '',
  };
}

/** Adatta i personaggi salvati dalla versione solo livello 1. */
export function migrate(saved) {
  const c = { ...newCharacter(), ...saved };
  const old = { collected_e: 'collected', garb_e: 'garb', composed_l: 'composed', combat_h: 'combattraining', combat_w: 'combattraining', flame: 'flame' };
  if (saved.bonus) {
    const id = old[saved.bonus] || saved.bonus;
    c.picks = [id];
    for (const [k, v] of Object.entries(saved.talentChoices || {})) if (v && !k.includes(':')) c.talentChoices[`${id}:${k}`] = v;
  }
  delete c.bonus;
  return c;
}

/** Personaggio letto da un file: si accettano solo chiavi e valori noti, del tipo giusto. */
export function importCharacter(data) {
  const src = data?.app === 'schede-cosmere' ? data.character : null;
  if (!src || typeof src !== 'object') throw new Error('Il file non è un personaggio di Schede Cosmere.');
  const obj = v => (v && typeof v === 'object' && !Array.isArray(v) ? v : {});
  const str = (v, max = 4000) => (typeof v === 'string' ? v.slice(0, max) : '');
  const num = v => (Number.isFinite(v) ? Math.max(0, Math.min(99999, Math.round(v))) : 0);
  const list = (v, ok) => (Array.isArray(v) ? v.slice(0, 200) : []).filter(ok);
  const known = (map, v, fallback) => (typeof v === 'string' && Object.hasOwn(map, v) ? v : fallback);
  const numbers = (v, keys) => Object.fromEntries(keys.filter(k => num(obj(v)[k])).map(k => [k, num(v[k])]));

  const m = migrate(src);
  const c = newCharacter();
  for (const k of ['name', 'player', 'erudExp', 'erudExp2', 'extraGear', 'litExp', 'purpose', 'obstacle', 'appearance', 'notes', 'connections']) c[k] = str(m[k]);
  c.level = num(m.level) || 1;
  // Il ritratto è accettato solo come JPEG incorporato, mai come indirizzo esterno.
  c.portrait = typeof m.portrait === 'string' && m.portrait.length <= 300000
    && /^data:image\/jpeg;base64,[A-Za-z0-9+/]+={0,2}$/.test(m.portrait) ? m.portrait : '';
  c.ancestry = known(D.ANCESTRIES, m.ancestry, c.ancestry);
  c.path = known(D.PATHS, m.path, c.path);
  c.kit = known(kitById, m.kit, c.kit);
  c.form = known(D.FORMS, m.form, c.form);
  c.applyForm = m.applyForm !== false;
  c.cultures = list(m.cultures, x => typeof x === 'string' && Object.hasOwn(cultureById, x));
  const attrs = D.ATTRS.map(a => a[0]);
  c.attrs = Object.fromEntries(attrs.map(k => [k, Math.min(LIMITS.attrMax, num(obj(m.attrs)[k]))]));
  c.attrUps = numbers(m.attrUps, attrs);
  c.ranks = numbers(m.ranks, Object.keys(skillById));
  c.picks = list(m.picks, x => typeof x === 'string' && Object.hasOwn(T.TALENTS, x));
  c.ideals = num(m.ideals);
  c.extraExp = list(m.extraExp, () => true).map(x => str(x, 80));
  c.erudSkills = list(m.erudSkills, () => true).map(x => known(skillById, x, ''));
  for (const [key, v] of Object.entries(obj(m.talentChoices))) {
    const [id, kind] = key.split(':');
    if (Object.hasOwn(T.TALENTS, id) && T.TALENTS[id].choose?.includes(kind) && choiceOptions(kind).some(o => o[0] === v)) c.talentChoices[key] = v;
  }
  c.kitWeapons = list(m.kitWeapons, x => typeof x === 'string' && Object.hasOwn(weaponById, x));
  c.bought = list(m.bought, x => typeof x === 'string' && (Object.hasOwn(weaponById, x) || Object.hasOwn(armorById, x)));
  c.worn = m.worn === 'none' ? 'none' : known(armorById, m.worn, '');
  c.marks = m.marks === null || m.marks === undefined ? null : num(m.marks);
  c.goals = [str(m.goals?.[0], 200), str(m.goals?.[1], 200)];
  return normalize(c);
}

export const exportData = c => ({ app: 'schede-cosmere', version: 1, character: c });

export const spent = obj => Object.values(obj).reduce((s, v) => s + v, 0);
export const tier = c => (c.level <= 5 ? 1 : c.level <= 10 ? 2 : c.level <= 15 ? 3 : 4);
export const maxRank = c => tier(c) + 1;
export const attrUpCount = c => [3, 6, 9, 12, 15, 18].filter(l => l <= c.level).length;
export const rankPool = c => 4 + 2 * (c.level - 1);

// ---- Ordine Radioso e gradi --------------------------------------------
export function orderOf(c) {
  if (c.level < 2) return '';
  const id = c.picks.find(p => T.TALENTS[p]?.order);
  return id ? T.TALENTS[id].order : '';
}
const NONE = [];
export const activeSurges = (c, order = orderOf(c)) => (order && c.ideals >= 1 ? T.ORDERS[order][3] : NONE);

const freeRank = (c, s, order) => (D.PATHS[c.path].skill === s ? 1 : 0) + (activeSurges(c, order).includes(s) ? 1 : 0);
/** Gradi permanenti (gratuiti + assegnati), senza quelli temporanei. */
export const baseRank = (c, s, order) => freeRank(c, s, order) + (c.ranks[s] || 0);
export const skillList = c => [...D.SKILLS.map(s => s[0]), ...activeSurges(c)];

// ---- Alberi dei talenti -------------------------------------------------
const placements = {};
function place(tree, kind, key, rootParents) {
  for (const [id, parents] of tree) {
    (placements[id] ||= []).push({ kind, key, parents: parents.length ? parents : rootParents });
  }
}
for (const [path, trees] of Object.entries(T.HEROIC_TREES)) {
  for (const tree of Object.values(trees)) place(tree, 'heroic', path, [D.PATHS[path].key]);
}
for (const [order, tree] of Object.entries(T.BOND_TREES)) place(tree, 'bond', order, [`first_${order}`]);
for (const [surge, tree] of Object.entries(T.SURGE_TREES)) {
  place(tree, 'surge', surge, Object.entries(T.ORDERS).filter(([, o]) => o[3].includes(surge)).map(([id]) => `first_${id}`));
}
place(T.SINGER_TREE, 'singer', '', ['changeform']);
place([['futuresight', []]], 'enlightened', 'truthwatcher', ['first_truthwatcher']);
place(T.ENLIGHTENED_TREE, 'enlightened', 'truthwatcher', []);

const isKey = id => !!T.TALENTS[id].key;
const isHeroic = id => isKey(id) || (placements[id] || []).some(p => p.kind === 'heroic');

function placeOk(c, p, have, order) {
  if (p.kind === 'singer' && c.ancestry !== 'singer') return false;
  if (p.kind === 'surge' && !T.ORDERS[order]?.[3].includes(p.key)) return false;
  if ((p.kind === 'bond' || p.kind === 'enlightened') && order !== p.key) return false;
  return p.parents.some(x => have.has(x));
}

function idealsOf(have, order) {
  let n = 0;
  for (const step of ['first', 'second', 'third', 'fourth']) {
    if (!have.has(`${step}_${order}`)) break;
    n++;
  }
  return n;
}

// Con quick basta sapere se manca qualcosa: non si compongono i testi.
function missing(c, id, have, level, order = orderOf(c), quick = false) {
  const t = T.TALENTS[id];
  const out = [];
  if (t.order && order && order !== t.order) out.push('un solo ordine Radioso');
  // I cantori lo ricevono gratis; nessun altro può prenderlo.
  if (id === 'changeform') out.push('stirpe dei cantori');
  if (placements[id] && !placements[id].some(p => placeOk(c, p, have, order))) {
    if (quick) return [id];
    const parents = [...new Set(placements[id].filter(p => p.kind !== 'singer' || c.ancestry === 'singer').flatMap(p => p.parents))];
    out.push(parents.map(x => T.TALENTS[x].name).slice(0, 3).join(' o ') || 'stirpe dei cantori');
  }
  if (quick && out.length) return out;
  for (const s in t.req.ranks) if (baseRank(c, s, order) < t.req.ranks[s]) out.push(`${skillById[s].name} ${t.req.ranks[s]}+`);
  if (t.req.lvl && level < t.req.lvl) out.push(`livello ${t.req.lvl}+`);
  if (t.req.ideal && Math.min(c.ideals, idealsOf(have, order)) < t.req.ideal) out.push(`${t.req.ideal}° Ideale pronunciato`);
  return out;
}

function slotAccepts(c, slot, id) {
  if (slot.type === 'any') return true;
  if (c.ancestry === 'human') return isHeroic(id);
  if (slot.level === 1) return ['finesse', 'wisdom', 'resolve'].includes(id);
  return isHeroic(id) || (placements[id] || []).some(p => p.kind === 'singer');
}

export function slots(c) {
  const list = [{ level: 1, type: 'ancestry' }];
  for (let level = 2; level <= c.level; level++) {
    list.push({ level, type: 'any' });
    if ([6, 11, 16].includes(level)) list.push({ level, type: 'ancestry' });
  }
  return list;
}

/** Distribuisce i talenti scelti sugli spazi disponibili, rispettando i prerequisiti livello per livello. */
const assigned = new Map();
export function assign(c, picks = c.picks) {
  const key = `${c.level}|${c.path}|${c.ancestry}|${c.ideals}|${JSON.stringify(c.ranks)}|${c.picks}|${picks}`;
  let result = assigned.get(key);
  if (!result) {
    if (assigned.size > 600) assigned.clear();
    assigned.set(key, result = distribute(c, picks));
  }
  return result; // condiviso: chi lo riceve non lo modifica
}

function distribute(c, picks) {
  const work = picks === c.picks ? c : { ...c, picks };
  const fixed = [D.PATHS[c.path].key, ...(c.ancestry === 'singer' ? ['changeform'] : [])];
  const have = new Set(fixed);
  const left = picks.filter(id => T.TALENTS[id] && !have.has(id));
  const order = orderOf(work);
  const filled = slots(c).map(slot => {
    // Gli spazi liberi lasciano agli spazi di stirpe i talenti che solo loro possono ospitare.
    let id;
    for (const x of left) {
      if (id !== undefined && isHeroic(x)) continue;
      if (!slotAccepts(work, slot, x) || missing(work, x, have, slot.level, order, true).length) continue;
      if (slot.type !== 'any' || !isHeroic(x)) { id = x; break; }
      id = x;
    }
    if (id) { left.splice(left.indexOf(id), 1); have.add(id); }
    return { ...slot, id };
  });
  return { fixed, filled, have, unassigned: left };
}

/** '' se il talento si può aggiungere, altrimenti il motivo. */
export function blocker(c, id, state = assign(c)) {
  if (state.have.has(id)) return 'già posseduto';
  const next = assign(c, [...c.picks, id]);
  if (next.have.has(id) && [...state.have].every(x => next.have.has(x))) return '';
  const open = state.filled.filter(s => !s.id);
  if (!open.length) return 'uno spazio talento libero';
  const work = { ...c, picks: [...c.picks, id] };
  const why = missing(work, id, state.have, c.level);
  if (why.length) return why.join(', ');
  return 'uno spazio adatto (i liberi non lo ammettono a quel livello)';
}

export function removePick(c, id) {
  const before = assign(c).have;
  c.picks = c.picks.filter(x => x !== id);
  for (;;) {
    const now = assign(c);
    const orphans = now.unassigned.filter(x => before.has(x));
    if (!orphans.length) break;
    c.picks = c.picks.filter(x => !orphans.includes(x));
  }
}

/** Talenti posseduti, in ordine di acquisizione. */
export function talents(c) {
  const { fixed, filled } = assign(c);
  return [...fixed, ...filled.map(s => s.id).filter(Boolean)].map(id => T.TALENTS[id]);
}
export const hasTalent = (c, id) => talents(c).some(t => t.id === id);
export const maxIdeals = c => idealsOf(assign(c).have, orderOf(c));

/** Gruppi di talenti mostrati nell'interfaccia; ogni sezione è un albero con la sua radice. */
export function catalog(c) {
  const section = (name, tree, root) => ({ name, tree, root, ids: tree.map(x => x[0]) });
  const loose = ids => ids.map(id => [id, []]);
  const groups = Object.entries(T.HEROIC_TREES).map(([path, trees]) => {
    const key = D.PATHS[path].key;
    return {
      id: path, title: D.PATHS[path].name, own: path === c.path,
      sections: Object.entries(trees).map(([n, tr]) => section(n, tr, key)),
      key: path === c.path ? '' : key,
    };
  }).sort((a, b) => b.own - a.own);
  if (c.ancestry === 'singer') groups.splice(1, 0, { id: 'singer', title: 'Cantori', sections: [section('Forme', T.SINGER_TREE, 'changeform')] });
  if (c.level >= 2) {
    const order = orderOf(c);
    if (!order) {
      groups.push({ id: 'radiant', title: 'Cavalieri Radiosi', sections: [section('Primo Ideale', loose(Object.keys(T.ORDERS).map(o => `first_${o}`)))] });
    } else {
      const [name, , spren, surges] = T.ORDERS[order];
      const first = `first_${order}`;
      groups.splice(1, 0, {
        id: 'radiant', title: name, own: true,
        sections: [
          section(`Legame: ${spren}`, T.BOND_TREES[order], first),
          ...surges.map(s => section(T.SURGES[s][0], T.SURGE_TREES[s], first)),
          ...(order === 'truthwatcher' ? [section('Illuminati', [['futuresight', []], ...T.ENLIGHTENED_TREE], first)] : []),
        ],
      });
    }
  }
  return groups;
}

// ---- Erudizione, forme, competenze --------------------------------------
/** Abilità ammesse per ogni casella di Erudizione. */
export function erudSlots(c) {
  const have = talents(c);
  if (!have.some(t => t.id === 'erudition')) return [];
  const byAttr = attrs => D.SKILLS.filter(s => attrs.includes(s[2])).map(s => s[0]);
  const list = [['int', 'wil'], ['int', 'wil']];
  for (const t of have) for (const spec of t.erud || []) list.push(spec.split('-'));
  return list.map(byAttr);
}

export function skillRank(c, s) {
  const temp = erudSlots(c).some((_, i) => c.erudSkills[i] === s) ? 1 : 0;
  return Math.min(LIMITS.rankCap, baseRank(c, s) + temp);
}

export function forms(c) {
  if (c.ancestry !== 'singer') return [];
  return ['dull', 'mate', ...talents(c).flatMap(t => t.forms || [])];
}
export const activeForm = c => (c.ancestry === 'singer' && c.applyForm ? D.FORMS[c.form] : null);

export const permAttrs = c => Object.fromEntries(D.ATTRS.map(([id]) => [id, c.attrs[id] + (c.attrUps[id] || 0)]));
export function finalAttrs(c) {
  const f = activeForm(c);
  const at = permAttrs(c);
  for (const id in at) at[id] += f?.attr?.[id] || 0;
  return at;
}

const SHARDS = ['Stratolama', 'Arco grande', 'Martello da guerra'];
export const choiceOptions = kind => ({
  weapon: D.WEAPONS.map(w => [w.id, w.name]),
  armor: D.ARMORS.map(a => [a.id, a.name]),
  craft: D.CRAFT_EXP.map(e => [e, e]),
  culture: D.CULTURES.map(x => [x.name, x.name]),
  shard: SHARDS.map(x => [x, x]),
}[kind]);
export const choices = c => talents(c).flatMap(t => (t.choose || []).map(kind => ({ talent: t, kind, key: `${t.id}:${kind}` })));

export function expertiseSources(c) {
  const list = c.cultures.map(id => cultureById[id].name);
  list.push(...c.extraExp.slice(0, permAttrs(c).int));
  if (kitById[c.kit].exp) list.push(c.litExp || kitById[c.kit].exp);
  const have = talents(c);
  for (const t of have) list.push(...(t.gives || []));
  for (const { kind, key } of choices(c)) {
    const v = c.talentChoices[key];
    if (v) list.push(kind === 'weapon' ? weaponById[v].name : kind === 'armor' ? armorById[v].name : v);
  }
  if (have.some(t => t.id === 'erudition') && c.erudExp) list.push(c.erudExp + ' (temp.)');
  if (have.some(t => t.erudExpertise) && c.erudExp2) list.push(c.erudExp2 + ' (temp.)');
  list.push(...(activeForm(c)?.gives || []));
  return [...new Set(list.filter(Boolean))];
}

// ---- Equipaggiamento ----------------------------------------------------
export function ownedWeapons(c) {
  const fromKit = kitById[c.kit].weapons.map((_, i) => c.kitWeapons[i]);
  const bought = c.bought.filter(id => weaponById[id]);
  return [...fromKit, ...bought].filter(Boolean).map(id => weaponById[id]);
}

export function ownedArmors(c) {
  const ids = [...kitById[c.kit].armor, ...c.bought.filter(id => armorById[id])];
  if (c.ideals >= 4 && orderOf(c)) ids.push(PLATE.id);
  return [...new Set(ids)].map(id => armorById[id]);
}

export function marksLeft(c) {
  const price = id => (weaponById[id] || armorById[id]).price;
  return (c.marks ?? 0) - c.bought.reduce((s, id) => s + price(id), 0);
}

// ---- Valori derivati ----------------------------------------------------
const step = (v, table) => table.find(([max]) => v <= max)[1];
const feet = ft => `${ft} ft (${(ft * 0.3).toLocaleString('it-IT', { maximumFractionDigits: 1 })} m)`;

function healthOf(c, str, have) {
  let h = 10 + str;
  for (let l = 2; l <= c.level; l++) {
    h += l <= 5 ? 5 : l <= 10 ? 4 : l <= 15 ? 3 : 2;
    if ([6, 11, 16].includes(l)) h += str;
  }
  return h + (have.some(t => t.id === 'hardy') ? c.level : 0);
}

export function derived(c) {
  const at = finalAttrs(c);
  const armor = armorById[c.worn] || null;
  const form = activeForm(c);
  const have = talents(c);
  const def = { phy: 10 + at.str + at.spd, cog: 10 + at.int + at.wil, spi: 10 + at.awa + at.pre };
  let focus = 2 + at.wil + (form?.focus || 0);
  let move = step(at.spd, [[0, 20], [2, 25], [4, 30], [6, 40], [8, 60], [99, 80]]);
  for (const t of have) {
    if (t.focusTier) focus += tier(c);
    if (t.move) move += t.move;
    if (t.def && (!t.presentable || armor?.presentable)) {
      for (const [k, v] of Object.entries(t.def)) def[k] += v;
    }
  }
  const order = orderOf(c);
  const radiant = have.some(t => t.order);
  const investiture = radiant ? 2 + Math.max(at.awa, at.pre) + (have.some(t => t.investTier) ? tier(c) : 0) : null;
  const skills = Object.fromEntries(skillList(c).map(id => [id, skillRank(c, id) + at[skillById[id].attr]]));
  return {
    attrs: at, def, focus, skills, investiture, order,
    health: healthOf(c, at.str, have),
    deflect: Math.max(armor?.deflect || 0, form?.deflect || 0),
    lifting: step(at.str, [[0, '100 lb (45 kg)'], [2, '200 lb (90 kg)'], [4, '500 lb (225 kg)'], [6, '1.000 lb (450 kg)'], [8, '5.000 lb (2.250 kg)'], [99, '10.000 lb (4.500 kg)']]),
    movement: feet(move),
    recovery: step(at.wil, [[0, '1d4'], [2, '1d6'], [4, '1d8'], [6, '1d10'], [8, '1d12'], [99, '1d20']]),
    senses: step(at.awa, [[0, feet(5)], [2, feet(10)], [4, feet(20)], [6, feet(50)], [8, feet(100)], [99, 'illimitata']]),
    unarmed: step(at.str, [[2, '1 impatto'], [4, '1d4 impatto'], [6, '1d8 impatto'], [8, '2d6 impatto'], [99, '2d10 impatto']]),
    slowed: !!armor && armor.cumbersome > at.str && !expertiseSources(c).includes(armor.name),
  };
}

/** Riporta entro i limiti le scelte numeriche dopo una modifica. I talenti non più validi restano in elenco. */
export function normalize(c) {
  c.level = Math.min(LIMITS.levelMax, Math.max(1, Math.round(c.level) || 1));
  c.cultures = c.cultures.slice(0, 2);
  c.picks = [...new Set(c.picks)].filter(id => T.TALENTS[id] && id !== D.PATHS[c.path].key);

  // Aumenti di attributo dei livelli.
  let ups = attrUpCount(c);
  for (const [id] of D.ATTRS) {
    const v = Math.max(0, Math.min(c.attrUps[id] || 0, ups, LIMITS.attrCap - c.attrs[id]));
    ups -= v;
    if (v) c.attrUps[id] = v; else delete c.attrUps[id];
  }

  const order = orderOf(c);
  if (!order) c.ideals = 0;
  c.ideals = Math.max(0, Math.min(c.ideals, 4));
  if (c.ideals) c.ideals = Math.min(c.ideals, Math.max(1, maxIdeals({ ...c, ideals: 4 })));

  const allowed = skillList(c);
  for (const s of Object.keys(c.ranks)) {
    const v = allowed.includes(s) ? Math.min(c.ranks[s], maxRank(c) - freeRank(c, s)) : 0;
    if (v > 0) c.ranks[s] = v; else delete c.ranks[s];
  }

  if (c.ancestry === 'singer' && !forms(c).includes(c.form)) c.form = 'dull';
  c.extraExp.length = Math.min(c.extraExp.length, permAttrs(c).int);
  erudSlots(c).forEach((list, i) => {
    const s = c.erudSkills[i];
    if (s && (!list.includes(s) || baseRank(c, s) >= LIMITS.rankCap || c.erudSkills.indexOf(s) < i)) c.erudSkills[i] = '';
  });
  const kit = kitById[c.kit];
  c.kitWeapons = kit.weapons.map((opts, i) => (opts.includes(c.kitWeapons[i]) ? c.kitWeapons[i] : opts[0]));
  const armors = ownedArmors(c);
  if (c.worn !== 'none' && !armors.some(a => a.id === c.worn)) {
    const usable = armors.filter(a => a.cumbersome <= finalAttrs(c).str).sort((x, y) => y.deflect - x.deflect);
    c.worn = usable[0]?.id || armors[0]?.id || '';
  }
  if (!kit.exp) c.litExp = '';
  return c;
}

export function warnings(c) {
  const w = [];
  const state = assign(c);
  const left = LIMITS.attrPoints - spent(c.attrs);
  if (left) w.push(`Punti attributo iniziali da assegnare: ${left}`);
  const ups = attrUpCount(c) - spent(c.attrUps);
  if (ups) w.push(`Aumenti di attributo dei livelli da assegnare: ${ups}`);
  const r = rankPool(c) - spent(c.ranks);
  if (r > 0) w.push(`Gradi abilità da assegnare: ${r}`);
  if (r < 0) w.push(`Hai assegnato ${-r} gradi abilità di troppo`);
  if (c.cultures.length < 2) w.push(`Puoi scegliere ancora ${2 - c.cultures.length} cultura/e`);
  if (c.extraExp.filter(Boolean).length < permAttrs(c).int) w.push('Competenze da Intelligenza da scegliere');
  const empty = state.filled.filter(s => !s.id);
  if (empty.length) w.push(`Talenti da scegliere: ${empty.length} (livello ${[...new Set(empty.map(s => s.level))].join(', ')})`);
  if (state.unassigned.length) w.push(`Talenti non validi, esclusi dalla scheda: ${state.unassigned.map(id => T.TALENTS[id].name).join(', ')}`);
  const have = talents(c);
  if (erudSlots(c).some((_, i) => !c.erudSkills[i]) || (hasTalent(c, 'erudition') && !c.erudExp) || (have.some(t => t.erudExpertise) && !c.erudExp2)) w.push('Erudizione da completare');
  if (choices(c).some(x => !c.talentChoices[x.key])) w.push('Un talento richiede una competenza a scelta');
  const gm = have.filter(t => t.gm);
  if (gm.length) w.push(`Da concordare con il GM: ${gm.map(t => `${t.name} (${t.gm})`).join('; ')}`);
  if (c.marks === null && kitById[c.kit].dice[0]) w.push('Tira i marchi iniziali');
  if (marksLeft(c) < 0) w.push('Hai speso più marchi di quelli che possiedi');
  if (derived(c).slowed) w.push("L'armatura indossata è troppo ingombrante: sei Rallentato");
  return w;
}

// ---- Casualità ----------------------------------------------------------
const pick = arr => arr[Math.floor(Math.random() * arr.length)];
const weighted = entries => {
  let r = Math.random() * entries.reduce((s, [, w]) => s + w, 0);
  return entries.find(([, w]) => (r -= w) <= 0)?.[0] ?? entries[0]?.[0];
};
export const rollDice = (n, faces) => Array.from({ length: n }, () => 1 + Math.floor(Math.random() * faces)).reduce((s, v) => s + v, 0);

function randomTalents(c) {
  const order = orderOf(c);
  const own = new Set(Object.values(T.HEROIC_TREES[c.path]).flat().map(x => x[0]));
  const pool = Object.keys(T.TALENTS).filter(id => !T.TALENTS[id].gm);
  for (;;) {
    const state = assign(c);
    const open = state.filled.filter(s => !s.id);
    if (!open.length) break;
    const options = pool
      .filter(id => !c.picks.includes(id) && !(T.TALENTS[id].order && T.TALENTS[id].order !== order))
      // Prima il controllo economico: chi manca di un requisito non va nemmeno distribuito.
      .filter(id => !missing({ ...c, picks: [...c.picks, id] }, id, state.have, c.level, undefined, true).length)
      .filter(id => !blocker(c, id, state))
      .map(id => [id, /^(second|third|fourth)_/.test(id) ? 40 : own.has(id) ? 5
        : (placements[id] || []).some(p => p.kind === 'surge' || p.kind === 'bond') ? 4 : isKey(id) ? 0.3 : 0.4]);
    if (!options.length) break;
    c.picks.push(weighted(options));
  }
}

export function randomCharacter(keep = {}) {
  const c = newCharacter();
  c.player = keep.player || '';
  c.level = keep.level || 1;
  c.ancestry = Math.random() < 0.75 ? 'human' : 'singer';
  c.path = pick(Object.keys(D.PATHS));
  const path = D.PATHS[c.path];

  const cultures = D.CULTURES.filter(x => (c.ancestry === 'singer' ? true : x.id !== 'listener'));
  const first = c.ancestry === 'singer' && Math.random() < 0.6 ? cultureById.listener : pick(cultures);
  c.cultures = [first.id, pick(cultures.filter(x => x.id !== first.id)).id];
  c.name = pick(first.names.filter(Boolean).length ? first.names.filter(Boolean) : cultureById.alethi.names);

  if (c.level >= 2 && Math.random() < 0.6) {
    const order = pick(Object.keys(T.ORDERS));
    c.picks = [`first_${order}`];
    c.ideals = c.level >= 13 ? 3 + rollDice(1, 2) - 1 : c.level >= 8 ? 2 + rollDice(1, 2) - 1 : c.level >= 4 ? rollDice(1, 2) : 1;
  }

  // Attributi: i preferiti del cammino pesano di più.
  const pref = D.ATTRS.map(([id]) => [id, path.attrs.includes(id) ? 3 : 1]);
  while (spent(c.attrs) < LIMITS.attrPoints) {
    const id = weighted(pref);
    if (c.attrs[id] < LIMITS.attrMax) c.attrs[id]++;
  }
  while (spent(c.attrUps) < attrUpCount(c)) {
    const id = weighted(pref);
    if (c.attrs[id] + (c.attrUps[id] || 0) < LIMITS.attrCap) c.attrUps[id] = (c.attrUps[id] || 0) + 1;
  }
  const skillPref = skillList(c).map(s => [s, activeSurges(c).includes(s) ? 5 : s === path.skill ? 5 : path.skills.includes(s) ? 3 : 1]);
  while (spent(c.ranks) < rankPool(c)) {
    const s = weighted(skillPref.filter(([x]) => baseRank(c, x) < maxRank(c)));
    c.ranks[s] = (c.ranks[s] || 0) + 1;
  }

  randomTalents(c);
  c.ideals = Math.min(c.ideals, maxIdeals(c));
  c.form = c.ancestry === 'singer' ? pick(forms(c).slice(2)) || 'dull' : 'dull';
  for (const { key, kind } of choices(c)) c.talentChoices[key] = pick(choiceOptions(kind))[0];

  const exps = [...D.UTILITY_EXP, ...D.WEAPONS.map(w => w.name)];
  c.kit = pick(D.KITS).id;
  while (c.extraExp.length < permAttrs(c).int) {
    const e = pick(exps);
    if (!expertiseSources(c).includes(e)) c.extraExp.push(e);
  }
  const free = () => pick(D.UTILITY_EXP.filter(e => !expertiseSources(c).includes(e)));
  c.erudExp = free();
  c.erudExp2 = talents(c).some(t => t.erudExpertise) ? free() : '';
  erudSlots(c).forEach((list, i) => {
    const open = list.filter(s => baseRank(c, s) < LIMITS.rankCap && !c.erudSkills.includes(s));
    if (open.length) c.erudSkills[i] = pick(open);
  });

  const kit = kitById[c.kit];
  c.kitWeapons = kit.weapons.map(opts => pick(opts));
  c.marks = rollDice(...kit.dice);
  c.purpose = pick(D.PURPOSES);
  c.obstacle = pick(D.OBSTACLES);
  c.goals = [pick(D.GOALS), ''];
  c.appearance = pick(D.LOOKS);
  c.connections = [kit.connection, orderOf(c) && `${T.ORDERS[orderOf(c)][2]} (spren legato)`].filter(Boolean).join('\n');
  c.worn = '';
  return normalize(c);
}
