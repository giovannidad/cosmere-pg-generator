import * as D from './data.js';
import * as R from './rules.js';
import * as T from './talents.js';
import { NODE, layout } from './graph.js';
import { startUp } from './update.js';

const STORE = 'cosmere-character';
const STEPS = ['Origini', 'Cammino', 'Attributi', 'Abilità', 'Talenti', 'Equipaggiamento', 'Storia', 'Scheda'];
const $ = s => document.querySelector(s);
const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

let step = 0;
let c = load();

function load() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORE));
    if (saved) return R.normalize(R.migrate(saved));
  } catch { /* dati corrotti: si riparte da zero */ }
  return R.normalize(R.newCharacter());
}
const save = () => localStorage.setItem(STORE, JSON.stringify(c));

// ---- Le mie schede ------------------------------------------------------
// Archivio sul dispositivo: più personaggi, ciascuno riapribile.
const LIBRARY = 'cosmere-library';
const CURRENT = 'cosmere-current'; // voce dell'archivio aperta ora
let notice = '';

function library() {
  try {
    const list = JSON.parse(localStorage.getItem(LIBRARY));
    if (Array.isArray(list)) return list.filter(e => e?.id && e.character);
  } catch { /* archivio illeggibile: si mostra vuoto */ }
  return [];
}
const openEntry = () => library().find(e => e.id === localStorage.getItem(CURRENT));
const unlink = () => { localStorage.removeItem(CURRENT); notice = ''; };
// Forma canonica, per capire se ci sono modifiche non ancora salvate.
const canon = x => JSON.stringify(R.importCharacter(R.exportData(x)));
function isSaved(e = openEntry()) {
  try { return !!e && canon(e.character) === canon(c); } catch { return false; }
}

function saveToLibrary(copy) {
  const list = library();
  const old = copy ? undefined : openEntry();
  const entry = { id: old?.id || `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`,
    saved: new Date().toISOString(), character: structuredClone(c) };
  try {
    localStorage.setItem(LIBRARY, JSON.stringify([entry, ...list.filter(e => e.id !== entry.id)]));
    localStorage.setItem(CURRENT, entry.id);
    notice = old ? 'Scheda aggiornata.' : 'Scheda salvata.';
    navigator.storage?.persist?.(); // chiede al browser di non cancellare i dati
  } catch { notice = 'Spazio esaurito: elimina qualche scheda o esportala su file.'; }
}

function openFromLibrary(id) {
  const entry = library().find(e => e.id === id);
  if (!entry) return;
  if (!isSaved() && c.name && !confirm('Il personaggio attuale ha modifiche non salvate. Aprire comunque l\'altra scheda?')) return;
  try { c = R.importCharacter(R.exportData(entry.character)); } catch { notice = 'Questa scheda non è leggibile.'; return; }
  localStorage.setItem(CURRENT, id);
  notice = '';
  openGroups.clear();
  step = STEPS.length - 1;
  $('#library').close();
  scrollTo(0, 0);
}

function deleteFromLibrary(id) {
  const entry = library().find(e => e.id === id);
  if (!entry || !confirm(`Eliminare la scheda di ${entry.character.name || 'Senza nome'}?`)) return;
  localStorage.setItem(LIBRARY, JSON.stringify(library().filter(e => e.id !== id)));
  if (localStorage.getItem(CURRENT) === id) unlink();
}

function saveButtons() {
  const entry = openEntry();
  return `<div class="actions">
  <button type="button" class="btn" data-action="libSave">${entry ? 'Salva le modifiche' : 'Salva la scheda'}</button>
  ${entry ? '<button type="button" class="btn ghost" data-action="libCopy">Salva come copia</button>' : ''}</div>
  <p class="ok" role="status">${notice || (isSaved(entry) ? 'Questa scheda è salvata.' : '')}</p>`;
}

function renderLibrary() {
  const current = localStorage.getItem(CURRENT);
  $('#library-body').innerHTML = `${saveButtons()}${library().map(e => {
    const x = e.character;
    return `<div class="card saved${e.id === current ? ' on' : ''}">
      ${/^data:image\/jpeg;/.test(x.portrait) ? portraitImg(x.portrait, 'portrait thumb') : ''}
      <strong>${esc(x.name) || 'Senza nome'}</strong>
      <small>${D.PATHS[x.path]?.name || ''} · Livello ${Number(x.level) || 1} · ${new Date(e.saved).toLocaleDateString('it-IT')}</small>
      <div class="actions"><button type="button" class="btn" data-action="libOpen" data-value="${esc(e.id)}">Apri</button>
      <button type="button" class="btn ghost" data-action="libDelete" data-value="${esc(e.id)}">Elimina</button></div></div>`;
  }).join('') || '<p class="hint">Nessuna scheda salvata.</p>'}`;
}

// ---- Ritratto -----------------------------------------------------------
// L'immagine è ritagliata 4:5 e ridotta, per stare nel salvataggio e nel PDF.
async function loadPortrait(input) {
  const [file] = input.files;
  input.value = '';
  const url = URL.createObjectURL(file);
  try {
    const img = new Image();
    img.src = url;
    await img.decode();
    const canvas = Object.assign(document.createElement('canvas'), { width: 400, height: 500 });
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = '#fff';
    ctx.fillRect(0, 0, 400, 500);
    const k = Math.max(400 / img.naturalWidth, 500 / img.naturalHeight);
    const w = img.naturalWidth * k, h = img.naturalHeight * k;
    ctx.drawImage(img, (400 - w) / 2, (500 - h) / 4, w, h); // taglio più in basso: il viso resta
    c.portrait = canvas.toDataURL('image/jpeg', .85);
    notice = '';
    render();
  } catch {
    $('.portrait-status').textContent = 'Non riesco a leggere questa immagine: prova con un JPEG o un PNG.';
  } finally {
    URL.revokeObjectURL(url);
  }
}

const portraitImg = (src, cls = 'portrait') => (src ? `<img class="${cls}" src="${esc(src)}" alt="Ritratto">` : '');

const portraitField = () => `<div class="portrait-field">${portraitImg(c.portrait) || '<div class="portrait empty">Nessun ritratto</div>'}
  <div><div class="actions"><label class="btn ghost file">${c.portrait ? 'Cambia ritratto' : 'Carica ritratto'}<input type="file" accept="image/*" data-portrait></label>
  ${c.portrait ? '<button type="button" class="btn ghost" data-action="noPortrait">Rimuovi</button>' : ''}</div>
  <p class="hint">Comparirà sul retro della scheda, nel riquadro Aspetto.</p><p class="portrait-status warn" role="status"></p></div></div>`;

// ---- Componenti ---------------------------------------------------------
const field = (label, key, value, area = false) => `<label class="field"><span>${label}</span>${area
  ? `<textarea data-text="${key}" rows="3">${esc(value)}</textarea>`
  : `<input data-text="${key}" value="${esc(value)}" autocomplete="off">`}</label>`;

const select = (label, key, value, options, empty = 'Scegli…') => `<label class="field"><span>${label}</span>
  <select data-set="${key}">${empty ? `<option value="">${empty}</option>` : ''}${options.map(([v, t]) =>
    `<option value="${esc(v)}"${v === value ? ' selected' : ''}>${esc(t)}</option>`).join('')}</select></label>`;

const card = (action, value, on, title, sub, desc, locked = '') => `<button type="button" class="card${on ? ' on' : ''}"
  data-action="${action}" data-value="${value}" aria-pressed="${on}"${locked ? ' disabled' : ''}>
  <strong>${title}</strong>${sub ? ` <em>${sub}</em>` : ''}${desc ? `<small>${desc}</small>` : ''}
  ${locked ? `<small class="warn">Richiede ${locked}</small>` : ''}</button>`;

const stepper = (label, kind, id, value, minus, plus, extra = '') => `<div class="row"><span>${label}</span>
  <span class="stepper">
    <button type="button" data-action="${kind}" data-value="${id}:-1" aria-label="Meno ${esc(label)}"${minus ? '' : ' disabled'}>−</button>
    <b>${value}</b>
    <button type="button" data-action="${kind}" data-value="${id}:1" aria-label="Più ${esc(label)}"${plus ? '' : ' disabled'}>+</button>
  </span>${extra}</div>`;

const expertiseOptions = () => [
  ...D.UTILITY_EXP.map(e => [e, e]),
  ...D.CULTURES.map(x => [x.name, `Cultura: ${x.name}`]),
  ...D.WEAPONS.map(w => [w.name, `Arma: ${w.name}`]),
  ["Attacchi senz'armi", "Arma: Attacchi senz'armi"], ['Armi improvvisate', 'Arma: Armi improvvisate'],
  ...D.ARMORS.map(a => [a.name, `Armatura: ${a.name}`]),
];

// ---- Passi --------------------------------------------------------------
const views = [
  () => `
    ${field('Nome del personaggio', 'name', c.name)}
    ${field('Nome del giocatore', 'player', c.player)}
    ${select('Livello', 'level', String(c.level), Array.from({ length: R.LIMITS.levelMax }, (_, i) => [String(i + 1), `Livello ${i + 1}`]), '')}
    <h2>Stirpe</h2>
    <div class="grid">${Object.entries(D.ANCESTRIES).map(([id, a]) => card('ancestry', id, c.ancestry === id, a.name, a.en, a.desc)).join('')}</div>
    <h2>Culture <span class="count">${c.cultures.length}/2</span></h2>
    ${c.ancestry === 'human' ? '<p class="hint">Gli umani possono scegliere Ascoltatori solo con il permesso del GM.</p>' : ''}
    <div class="grid small">${D.CULTURES.map(x => card('culture', x.id, c.cultures.includes(x.id), x.name, '', '')).join('')}</div>
    ${transfer(false)}`,

  () => `<p class="hint">Il cammino iniziale dà un talento chiave e un grado gratuito nella sua abilità.</p>
    <div class="grid">${Object.entries(D.PATHS).map(([id, p]) => card('path', id, c.path === id, p.name, p.en,
      `Abilità: ${R.skillById[p.skill].name}. <br><b>${T.TALENTS[p.key].name}</b>: ${T.TALENTS[p.key].desc}`)).join('')}</div>`,

  () => {
    const left = R.LIMITS.attrPoints - R.spent(c.attrs);
    const ups = R.attrUpCount(c) - R.spent(c.attrUps);
    const d = R.derived(c);
    return `<p class="hint">12 punti, massimo 3 per attributo. Consigliati per ${D.PATHS[c.path].name}:
      ${D.PATHS[c.path].attrs.map(a => D.ATTRS.find(x => x[0] === a)[1]).join(', ')}.</p>
      <h2>Punti rimasti <span class="count">${left}</span></h2>
      ${D.ATTRS.map(([id, n]) => stepper(n, 'attr', id, c.attrs[id], c.attrs[id] > 0,
        c.attrs[id] < R.LIMITS.attrMax && left > 0 && c.attrs[id] + (c.attrUps[id] || 0) < R.LIMITS.attrCap)).join('')}
      ${R.attrUpCount(c) ? `<h2>Aumenti dai livelli <span class="count">${ups}</span></h2>
        <p class="hint">Uno ai livelli 3, 6, 9, 12, 15 e 18; massimo 5 in totale.</p>
        ${D.ATTRS.map(([id, n]) => stepper(n, 'attrUp', id, c.attrUps[id] || 0, (c.attrUps[id] || 0) > 0,
          ups > 0 && c.attrs[id] + (c.attrUps[id] || 0) < R.LIMITS.attrCap, `<span class="mod">=${R.permAttrs(c)[id]}</span>`)).join('')}` : ''}
      ${stats(d)}`;
  },

  () => {
    const left = R.rankPool(c) - R.spent(c.ranks);
    const d = R.derived(c);
    const int = R.permAttrs(c).int;
    return `<p class="hint">${R.rankPool(c)} gradi liberi oltre a quelli gratuiti; al livello ${c.level} massimo ${R.maxRank(c)} per abilità.
      ${c.level >= 2 ? 'Le abilità dei Flussi compaiono qui dopo aver scelto il Primo Ideale e averlo pronunciato (passo Talenti).' : ''}</p>
      <h2>Gradi rimasti <span class="count">${left}</span></h2>
      ${R.skillList(c).map(id => {
        const { name, attr } = R.skillById[id];
        return stepper(`${name} <i>${D.ATTR_ABBR[attr]}</i>`, 'rank', id, R.baseRank(c, id),
          (c.ranks[id] || 0) > 0, left > 0 && R.baseRank(c, id) < R.maxRank(c), `<span class="mod">+${d.skills[id]}</span>`);
      }).join('')}
      <h2>Competenze da Intelligenza <span class="count">${int}</span></h2>
      ${int ? Array.from({ length: int }, (_, i) =>
        select(`Competenza ${i + 1}`, `extraExp.${i}`, c.extraExp[i] || '', expertiseOptions())).join('')
        : '<p class="hint">Con Intelligenza 0 hai solo le competenze culturali.</p>'}`;
  },

  () => talentView(),

  () => {
    const kit = R.kitById[c.kit];
    const armors = R.ownedArmors(c);
    const [n, faces] = kit.dice;
    return `<div class="grid">${D.KITS.map(k => card('kit', k.id, c.kit === k.id, k.name, '', k.gear)).join('')}</div>
      ${kit.weapons.map((opts, i) => select(`Arma ${i + 1}`, `kitWeapons.${i}`, c.kitWeapons[i], opts.map(id => [id, R.weaponById[id].name]), '')).join('')}
      ${kit.exp ? select('Competenza del kit (cambiala solo se hai già Letteratura)', 'litExp', c.litExp,
        expertiseOptions().filter(([v]) => v !== kit.exp), kit.exp) : ''}
      ${n ? `<div class="row"><span>Marchi (${n}d${faces})</span><b>${c.marks ?? '—'}</b><button type="button" class="btn" data-action="roll">Tira</button></div>` : ''}
      <h2>Acquisti <span class="count">${R.marksLeft(c)} mk</span></h2>
      <label class="field"><span>Compra un'arma o un'armatura</span><select data-action="buy"><option value="">Scegli…</option>
        ${[...D.WEAPONS, ...D.ARMORS].map(x => `<option value="${x.id}"${x.price > R.marksLeft(c) ? ' disabled' : ''}>${x.name} — ${x.price} mk</option>`).join('')}</select></label>
      ${c.bought.map((id, i) => `<div class="row"><span>${(R.weaponById[id] || R.armorById[id]).name}</span>
        <button type="button" class="btn ghost" data-action="unbuy" data-value="${i}">Rimuovi</button></div>`).join('')}
      ${armors.length ? select('Armatura indossata', 'worn', c.worn, [...armors.map(a => [a.id, `${a.name} (deviazione ${a.deflect})`]), ['none', 'Nessuna']], '') : ''}
      ${field('Altro equipaggiamento', 'extraGear', c.extraGear, true)}`;
  },

  () => `
    ${suggest('Scopo', 'purpose', c.purpose, D.PURPOSES)}
    ${suggest('Ostacolo', 'obstacle', c.obstacle, D.OBSTACLES)}
    ${suggest('Obiettivo 1', 'goals.0', c.goals[0], D.GOALS)}
    ${suggest('Obiettivo 2 (facoltativo)', 'goals.1', c.goals[1], D.GOALS)}
    ${portraitField()}
    ${field('Aspetto', 'appearance', c.appearance, true)}
    ${field('Connessioni', 'connections', c.connections, true)}
    ${field('Note', 'notes', c.notes, true)}`,

  () => {
    const d = R.derived(c);
    const w = R.warnings(c);
    return `${portraitImg(c.portrait)}<h2>${esc(c.name) || 'Senza nome'}</h2>
      <p>${D.ANCESTRIES[c.ancestry].name} · ${D.PATHS[c.path].name}${d.order ? ` · ${T.ORDERS[d.order][0]}` : ''} · Livello ${c.level}</p>
      ${w.length ? `<ul class="warnings">${w.map(x => `<li>${x}</li>`).join('')}</ul>` : '<p class="ok">Personaggio completo.</p>'}
      ${stats(d)}
      <p><b>Talenti:</b> ${R.talents(c).map(t => t.name).join(', ')}</p>
      <p><b>Competenze:</b> ${R.expertiseSources(c).map(esc).join(', ') || '—'}</p>
      <h3>Le mie schede</h3>
      <p class="hint">Salva la scheda nell'app per riaprirla più tardi.</p>
      ${saveButtons()}
      <button type="button" class="btn ghost" data-open="library">Apri le mie schede</button>
      <h3>Tipo di scheda</h3>
      <div class="grid">
        ${card('sheet', 'epic', sheetStyle() === 'epic', 'Stile fantasy', '', 'Grafica originale, con colore e sigillo dell\'ordine o del cammino.')}
        ${card('sheet', 'official', sheetStyle() === 'official', 'Scheda ufficiale', '', 'La scheda italiana vuota: la prima volta la selezioni dal tuo dispositivo.')}
      </div>
      <div class="actions"><button type="button" class="btn" data-action="pdf">Salva il PDF</button></div>
      <p id="status" role="status"></p>
      <div id="ready" class="actions"></div>
      <div id="template" hidden><p class="hint">Scegli il PDF della scheda ufficiale vuota (2 pagine). Resta salvato solo su questo dispositivo.</p>
        <input type="file" accept="application/pdf" data-template></div>
      ${transfer(true)}`;
  },
];

const openGroups = new Set();
let selected = ''; // nodo aperto nella vista grafica: "gruppo/albero/talento"
// Preferenza del dispositivo, non del personaggio.
const treeView = () => localStorage.getItem('cosmere-tree-view') || 'list';

function treeGraph(groupId, section, index, state) {
  const { nodes, edges, width, height } = layout(section.tree, section.root);
  const key = `${groupId}/${index}`;
  const status = id => (state.have.has(id) ? 'on' : state.unassigned.includes(id) ? 'bad' : R.blocker(c, id, state) ? 'locked' : 'free');
  const names = { on: 'preso', bad: 'non più valido', locked: 'bloccato', free: 'disponibile' };
  const open = selected.startsWith(`${key}/`) ? selected.split('/')[2] : '';
  return `<div class="tree" data-tree="${key}"><div class="canvas" style="width:${width}px;height:${height}px">
    <svg width="${width}" height="${height}" aria-hidden="true">${edges.map(e =>
      `<path d="${e.d}"${state.have.has(e.from) && state.have.has(e.to) ? ' class="on"' : ''}/>`).join('')}</svg>
    ${nodes.map(n => {
      const s = status(n.id);
      return `<button type="button" class="node ${s}${n.id === open ? ' open' : ''}" data-action="node" data-value="${key}/${n.id}"
        style="left:${n.x}px;top:${n.y}px;width:${NODE.w}px;height:${NODE.h}px" aria-label="${T.TALENTS[n.id].name}, ${names[s]}">
        <span>${T.TALENTS[n.id].name.replace(/ \(.*\)$/, '')}</span></button>`;
    }).join('')}</div></div>
    ${nodes.some(n => n.id === open) ? talentCard(open, state, true) + nodeHint(open, state) : ''}`;
}

// Avviso fisso in basso: la scheda sotto l'albero può essere fuori dallo schermo.
function nodeHint(id, state) {
  const name = T.TALENTS[id].name;
  const owned = state.have.has(id) || state.unassigned.includes(id);
  const why = owned ? '' : R.blocker(c, id, state);
  const text = state.fixed.includes(id) ? `${name}: lo hai già in automatico`
    : why ? `${name} è bloccato: richiede ${why}`
    : `${owned ? '✓ Preso. ' : ''}Tocca di nuovo «${name}» per ${owned ? 'toglierlo' : 'prenderlo'}`;
  return `<p class="toast" role="status">${text}</p>`;
}

const viewSwitch = () => `<div class="switch" role="group" aria-label="Come vedere gli alberi">${[['list', 'Elenco'], ['graph', 'Grafico']].map(([id, label]) =>
  `<button type="button" data-action="treeView" data-value="${id}" aria-pressed="${treeView() === id}">${label}</button>`).join('')}</div>`;

function groupBody(g, state) {
  const graph = treeView() === 'graph';
  const list = ids => `<div class="grid">${ids.map(id => talentCard(id, state)).join('')}</div>`;
  const key = !graph && g.key ? `<h3>Talento chiave</h3>${list([g.key])}` : '';
  return key + g.sections.map((s, i) => `<h3>${s.name}</h3>${graph ? treeGraph(g.id, s, i, state) : list(s.ids)}`).join('');
}

const transfer = canExport => `<h3>Salva o carica un personaggio</h3>
  <p class="hint">Il file resta sul tuo dispositivo: usalo come copia di riserva o per passare la scheda a un altro telefono.</p>
  <div class="actions">${canExport ? '<button type="button" class="btn ghost" data-action="export">Esporta personaggio</button>' : ''}
  <label class="btn ghost file">Importa personaggio<input type="file" accept=".json,application/json" data-import></label></div>
  <p class="import-status warn" role="status"></p>`;

// cta: nella vista grafica dice a parole cosa fa il tocco.
function talentCard(id, state, cta = false) {
  const t = T.TALENTS[id];
  const owned = state.have.has(id);
  const invalid = state.unassigned.includes(id);
  const why = owned || invalid ? '' : R.blocker(c, id, state);
  const slot = state.filled.find(s => s.id === id);
  const fixed = state.fixed.includes(id);
  return `<button type="button" class="card${owned ? ' on' : ''}${invalid ? ' bad' : ''}" data-action="talent" data-value="${id}"
    aria-pressed="${owned}"${fixed || why ? ' disabled' : ''}>
    <strong>${t.name}</strong> <em>${t.en}</em>
    <small>${t.desc}</small>
    ${slot ? `<small class="ok">Livello ${slot.level}${slot.type === 'ancestry' ? ' · stirpe' : ''}${cta ? '' : ' — tocca per togliere'}</small>` : ''}
    ${fixed ? '<small class="ok">Automatico</small>' : ''}
    ${invalid ? '<small class="warn">Non più valido — tocca per togliere</small>' : ''}
    ${why ? `<small class="warn">Richiede ${why}</small>` : ''}
    ${t.gm ? `<small class="warn">${t.gm}: chiedi al GM</small>` : ''}
    ${cta && !fixed && !why ? `<span class="cta">${owned || invalid ? 'Tocca di nuovo per toglierlo' : 'Tocca di nuovo per prenderlo'}</span>` : ''}</button>`;
}

function talentView() {
  const state = R.assign(c);
  const open = state.filled.filter(s => !s.id);
  const order = R.orderOf(c);
  const slots = R.erudSlots(c);
  const have = R.talents(c);
  const expTemp = expertiseOptions().filter(([v, t]) => t.startsWith('Cultura') || D.UTILITY_EXP.includes(v));
  const chosen = [...state.fixed, ...state.filled.map(s => s.id).filter(Boolean), ...state.unassigned];
  return `<h2>Talenti da scegliere <span class="count">${open.length}</span></h2>
    ${open.length ? `<p class="hint">${open.map(s => `Liv. ${s.level}${s.type === 'ancestry' ? ' (stirpe)' : ''}`).join(' · ')}</p>` : ''}
    <div class="chips">${chosen.map(id => `<button type="button" data-action="talent" data-value="${id}"${state.fixed.includes(id) ? ' disabled' : ''}
      class="${state.unassigned.includes(id) ? 'bad' : 'picked'}">${T.TALENTS[id].name}${state.fixed.includes(id) ? '' : ' ✕'}</button>`).join('')}</div>
    ${order ? select('Ideali pronunciati (obiettivi completati)', 'ideals', String(c.ideals),
      [0, 1, 2, 3, 4].filter(n => n <= Math.max(1, R.maxIdeals({ ...c, ideals: 4 }))).map(n => [String(n), n ? `${n}` : 'Nessuno ancora']), '') : ''}
    ${R.choices(c).map(x => select(`${x.talent.name}: competenza a scelta`, `talentChoices.${x.key}`, c.talentChoices[x.key] || '', R.choiceOptions(x.kind))).join('')}
    ${slots.length ? `<h2>Erudizione</h2>${slots.map((list, i) => select(`Grado temporaneo ${i + 1}`, `erudSkills.${i}`, c.erudSkills[i] || '',
      list.filter(s => R.baseRank(c, s) < R.LIMITS.rankCap).map(s => [s, R.skillById[s].name]))).join('')}
      ${select('Competenza temporanea', 'erudExp', c.erudExp, expTemp)}
      ${have.some(t => t.erudExpertise) ? select('Seconda competenza temporanea', 'erudExp2', c.erudExp2, expTemp) : ''}` : ''}
    ${c.ancestry === 'singer' ? `<h2>Forma attuale</h2><div class="grid">${R.forms(c).map(id =>
      card('form', id, c.form === id, D.FORMS[id].name, D.FORMS[id].en, D.FORMS[id].desc)).join('')}</div>
      <label class="check"><input type="checkbox" data-check="applyForm"${c.applyForm ? ' checked' : ''}> Applica i bonus della forma ai valori della scheda</label>` : ''}
    <h2>Alberi dei talenti</h2>
    ${viewSwitch()}
    ${treeView() === 'graph' ? '<p class="hint legend"><i class="on"></i> preso <i class="free"></i> disponibile <i class="locked"></i> bloccato. <br><b>Un tocco</b> mostra i dettagli, <b>un secondo tocco</b> sullo stesso riquadro prende o toglie il talento.</p>' : ''}
    ${R.catalog(c).map(g => `<details data-group="${g.id}"${openGroups.has(g.id) ? ' open' : ''}><summary>${g.title}${g.own ? ' ★' : ''}</summary>
      ${openGroups.has(g.id) ? groupBody(g, state) : ''}
    </details>`).join('')}`;
}

const suggest = (label, key, value, list) => `${field(label, key, value)}
  <div class="chips">${list.map(x => `<button type="button" data-action="fill" data-key="${key}" data-value="${esc(x)}">${x}</button>`).join('')}</div>`;

const stats = d => `<dl class="stats">${[
  ['Salute', d.health], ['Focus', d.focus], ['Deviazione', d.deflect], ...(d.investiture === null ? [] : [['Investitura', d.investiture]]),
  ['Dif. fisica', d.def.phy], ['Dif. cognitiva', d.def.cog], ['Dif. spirituale', d.def.spi],
  ['Movimento', d.movement], ['Recupero', d.recovery], ['Sensi', d.senses],
].map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join('')}</dl>`;

function render() {
  R.normalize(c);
  save();
  $('#tabs').innerHTML = STEPS.map((s, i) => `<button type="button" data-action="step" data-value="${i}"${i === step ? ' aria-current="step"' : ''}>${i + 1}. ${s}</button>`).join('');
  // Lo scorrimento orizzontale degli alberi sopravvive al ridisegno.
  const scrolled = new Map([...document.querySelectorAll('.tree')].map(el => [el.dataset.tree, el.scrollLeft]));
  $('#main').innerHTML = `<h1>${STEPS[step]}</h1>${views[step]()}`;
  for (const el of document.querySelectorAll('.tree')) el.scrollLeft = scrolled.get(el.dataset.tree) || 0;
  $('#prev').disabled = step === 0;
  $('#next').disabled = step === STEPS.length - 1;
  if ($('#library').open) renderLibrary();
  if (step === STEPS.length - 1) loadPdf().catch(() => {}); // pronto prima del tocco
  $('#tabs [aria-current]').scrollIntoView({ block: 'nearest', inline: 'center' });
}

function setPath(path, value) {
  const keys = path.split('.');
  const last = keys.pop();
  keys.reduce((o, k) => o[k], c)[last] = ['level', 'ideals'].includes(path) ? Number(value) : value;
}

// ---- PDF ----------------------------------------------------------------
const TEMPLATE_KEY = 'template-sheet';
// Preferenza del dispositivo, non del personaggio.
const sheetStyle = () => localStorage.getItem('cosmere-sheet') || 'epic';

async function template() {
  try {
    const res = await fetch('sheet.pdf');
    if (res.ok) return res.arrayBuffer();
  } catch { /* offline senza copia in cache */ }
  const stored = await (await caches.open('cosmere-user')).match(TEMPLATE_KEY);
  return stored ? stored.arrayBuffer() : null;
}

// pdf-lib (500 kB) si carica solo quando serve, non all'avvio.
let pdfModule;
function loadPdf() {
  pdfModule ||= new Promise((resolve, reject) => {
    const s = Object.assign(document.createElement('script'), { src: 'vendor/pdf-lib.min.js', onload: resolve, onerror: () => reject(new Error('Libreria PDF non disponibile.')) });
    document.head.append(s);
  }).then(() => import('./pdf.js')).catch(e => { pdfModule = null; throw e; });
  return pdfModule;
}

// La scelta di dove salvare: finestra "Salva con nome" dove c'è, altrimenti il foglio di
// condivisione del telefono ("Salva su File"). Gli altri browser scaricano e basta.
let pdfFile = null;
const canShareFile = file => matchMedia('(pointer: coarse)').matches && !!navigator.canShare?.({ files: [file] });

async function askDestination(name) {
  if (!window.showSaveFilePicker) return null;
  try {
    return await showSaveFilePicker({ suggestedName: name, types: [{ description: 'PDF', accept: { 'application/pdf': ['.pdf'] } }] });
  } catch (e) {
    if (e.name === 'AbortError') throw e;
    return null; // senza un tocco recente la finestra non si apre: si usa il pulsante
  }
}

async function exportPdf() {
  const status = $('#status');
  const button = $('[data-action="pdf"]');
  $('#ready').innerHTML = '';
  status.textContent = 'Preparo la scheda…';
  button.disabled = true;
  try {
    const official = sheetStyle() === 'official';
    const bytes = official ? await template() : null;
    if (official && !bytes) {
      status.textContent = 'Manca la scheda ufficiale vuota: selezionala qui sotto.';
      $('#template').hidden = false;
      $('#template').scrollIntoView({ block: 'center' });
      return;
    }
    const name = `${fileName()}.pdf`;
    const handle = await askDestination(name); // prima di comporre il PDF, finché il tocco è valido
    const { buildSheet } = await loadPdf();
    pdfFile = new File([await buildSheet(bytes, c)], name, { type: 'application/pdf' });
    if (handle) {
      const out = await handle.createWritable();
      await out.write(pdfFile);
      await out.close();
      status.textContent = 'Scheda salvata.';
    } else {
      await deliverPdf();
    }
  } catch (e) {
    status.textContent = e.name === 'AbortError' ? '' : `Errore: ${e.message}`;
  } finally {
    button.disabled = false;
  }
}

// Con un tocco appena dato il foglio si apre subito; altrimenti resta il pulsante.
async function deliverPdf() {
  const status = $('#status');
  if (!canShareFile(pdfFile)) {
    download(pdfFile);
    status.textContent = 'Scheda scaricata.';
    return;
  }
  $('#ready').innerHTML = '<button type="button" class="btn" data-action="sharePdf">Scegli dove salvare</button>';
  await sharePdf();
}

async function sharePdf() {
  const status = $('#status');
  try {
    await navigator.share({ files: [pdfFile], title: pdfFile.name });
    $('#ready').innerHTML = '';
    status.textContent = 'Scheda pronta.';
  } catch (e) {
    status.textContent = ['AbortError', 'NotAllowedError'].includes(e.name)
      ? 'Scheda pronta: tocca «Scegli dove salvare».' : `Salvataggio non riuscito: ${e.message}`;
    $('#ready').scrollIntoView({ block: 'nearest' });
  }
}

// ---- Esporta / importa ---------------------------------------------------
const fileName = () => (c.name || 'personaggio').replace(/[^\p{L}\p{N}]+/gu, '_');

function download(file) {
  const url = URL.createObjectURL(file);
  const a = Object.assign(document.createElement('a'), { href: url, download: file.name });
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 60000);
}

function exportCharacter() {
  download(new File([JSON.stringify(R.exportData(c), null, 2)], `${fileName()}.cosmere.json`, { type: 'application/json' }));
}

async function importCharacter(input) {
  const [file] = input.files;
  input.value = '';
  try {
    if (file.size > 500000) throw new Error('File troppo grande.');
    const loaded = R.importCharacter(JSON.parse(await file.text()));
    if (c.name && !confirm(`Sostituire il personaggio attuale con ${loaded.name || 'quello importato'}?`)) return;
    c = loaded;
    unlink();
    openGroups.clear();
    step = STEPS.length - 1;
    render();
  } catch (e) {
    $('.import-status').textContent = e instanceof SyntaxError ? 'Il file non è leggibile.' : e.message;
  }
}

// ---- Eventi -------------------------------------------------------------
function toggleTalent(id) {
  if (c.picks.includes(id)) return R.removePick(c, id);
  c.picks.push(id);
  // Scegliendo il Primo Ideale lo si considera già pronunciato: si può cambiare dal menu.
  if (T.TALENTS[id].order) c.ideals = 1;
}

const actions = {
  step: v => { step = +v; scrollTo(0, 0); },
  ancestry: v => { c.ancestry = v; if (v === 'human') c.cultures = c.cultures.filter(x => x !== 'listener'); },
  culture: v => {
    c.cultures = c.cultures.includes(v) ? c.cultures.filter(x => x !== v) : [...c.cultures, v].slice(-2);
  },
  path: v => { c.path = v; },
  attr: v => { const [id, n] = v.split(':'); c.attrs[id] += +n; },
  rank: v => { const [id, n] = v.split(':'); c.ranks[id] = (c.ranks[id] || 0) + +n; if (!c.ranks[id]) delete c.ranks[id]; },
  attrUp: v => { const [id, n] = v.split(':'); c.attrUps[id] = (c.attrUps[id] || 0) + +n; },
  talent: v => toggleTalent(v),
  form: v => { c.form = v; },
  sheet: v => { localStorage.setItem('cosmere-sheet', v); },
  libSave: () => saveToLibrary(false),
  libCopy: () => saveToLibrary(true),
  libOpen: v => openFromLibrary(v),
  libDelete: v => deleteFromLibrary(v),
  noPortrait: () => { c.portrait = ''; },
  treeView: v => { localStorage.setItem('cosmere-tree-view', v); },
  // Primo tocco: apre i dettagli. Secondo tocco sullo stesso riquadro: conferma.
  node: v => {
    if (selected !== v) { selected = v; return; }
    const id = v.split('/')[2];
    const state = R.assign(c);
    if (state.fixed.includes(id)) return;
    if (c.picks.includes(id) || !R.blocker(c, id, state)) toggleTalent(id);
  },
  kit: v => { if (c.kit !== v) Object.assign(c, { kit: v, kitWeapons: [], marks: null, bought: [], worn: '', connections: R.kitById[v].connection || '' }); },
  roll: () => { c.marks = R.rollDice(...R.kitById[c.kit].dice); c.bought = []; },
  unbuy: v => { c.bought.splice(+v, 1); },
  fill: (v, el) => setPath(el.dataset.key, v),
};

document.addEventListener('click', e => {
  const el = e.target.closest('button[data-action]');
  if (!el) return;
  const { action, value } = el.dataset;
  if (action === 'pdf') return exportPdf();
  if (action === 'sharePdf') return sharePdf();
  if (action === 'export') return exportCharacter();
  // Aprendo un nodo può chiudersi un riquadro più in alto: il nodo deve restare sotto il dito.
  const top = action === 'node' ? el.getBoundingClientRect().top : null;
  if (!action.startsWith('lib')) notice = '';
  actions[action](value, el);
  render();
  if (top !== null) {
    const again = document.querySelector(`.node[data-value="${value}"]`);
    if (again) scrollBy(0, again.getBoundingClientRect().top - top);
  }
});

// I talenti di un gruppo si disegnano solo quando è aperto.
document.addEventListener('toggle', e => {
  const id = e.target.dataset?.group;
  if (!id || e.target.open === openGroups.has(id)) return;
  openGroups[e.target.open ? 'add' : 'delete'](id);
  render();
}, true);

document.addEventListener('input', e => {
  if (e.target.dataset.text) { notice = ''; setPath(e.target.dataset.text, e.target.value); save(); }
});

document.addEventListener('change', async e => {
  const el = e.target;
  if ('portrait' in el.dataset) return el.files[0] && loadPortrait(el);
  if ('import' in el.dataset) return el.files[0] && importCharacter(el);
  if (el.dataset.set) setPath(el.dataset.set, el.value);
  else if (el.dataset.check) c[el.dataset.check] = el.checked;
  else if (el.dataset.action === 'buy' && el.value) c.bought.push(el.value);
  else if ('template' in el.dataset && el.files[0]) {
    await (await caches.open('cosmere-user')).put(TEMPLATE_KEY, new Response(el.files[0]));
    return exportPdf();
  } else return;
  render();
});

// Menu e guida.
document.addEventListener('click', e => {
  const el = e.target.closest('[data-open]');
  if (!el) return;
  el.closest('dialog')?.close();
  if (el.dataset.open === 'library') { notice = ''; renderLibrary(); }
  const dialog = document.getElementById(el.dataset.open);
  dialog.showModal();
  dialog.scrollTop = 0;
});
// Un tocco fuori dalla finestra la chiude.
for (const d of document.querySelectorAll('dialog')) d.addEventListener('click', e => { if (e.target === d) d.close(); });

$('#prev').addEventListener('click', () => { step--; scrollTo(0, 0); render(); });
$('#next').addEventListener('click', () => { step++; scrollTo(0, 0); render(); });
$('#random').addEventListener('click', () => {
  if (!isSaved() && c.name && !confirm('Sostituire il personaggio attuale con uno casuale?')) return;
  c = R.randomCharacter(c);
  unlink();
  openGroups.clear();
  step = STEPS.length - 1;
  render();
});
$('#reset').addEventListener('click', () => {
  if (!isSaved() && !confirm('Cancellare il personaggio attuale e ricominciare?')) return;
  c = R.newCharacter();
  unlink();
  openGroups.clear();
  step = 0;
  render();
});

render();
startUp();
