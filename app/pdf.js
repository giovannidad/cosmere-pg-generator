// Compila la scheda (ufficiale o in stile fantasy) aggiungendo campi modulo modificabili.
// Coordinate in punti PDF con origine in alto a sinistra (scheda 612 x 792).
import * as D from './data.js';
import * as R from './rules.js';
import * as T from './talents.js';
import { epicTemplate, parchment } from './epic.js';

// Helvetica standard copre solo WinAnsi.
const clean = s => String(s ?? '')
  .replace(/[’‘]/g, "'").replace(/[“”]/g, '"').replace(/[–—]/g, '-').replace(/…/g, '...')
  .replace(/[^\n\x20-\x7e\xa0-\xff€]/g, '');

/** Senza templateBytes genera la scheda in stile fantasy. */
export async function buildSheet(templateBytes, c, PDFLib = globalThis.PDFLib) {
  const epic = !templateBytes;
  const { PDFDocument, StandardFonts, TextAlignment, rgb, drawEllipse } = PDFLib;
  const doc = await PDFDocument.load(templateBytes || await epicTemplate(c, PDFLib));
  const [p1, p2] = doc.getPages();
  const form = doc.getForm();
  const font = await doc.embedFont(StandardFonts.Helvetica);
  const d = R.derived(c);
  const place = (page, x, y, w, h) => ({ x, y: page.getHeight() - y - h, width: w, height: h, borderWidth: 0, font });

  // spots: [[pagina, x, y, w, h], ...] — più riquadri condividono il valore.
  function text(name, value, spots, { size = 10, center = false, multi = false } = {}) {
    const f = form.createTextField(name);
    if (multi) f.enableMultiline();
    if (center) f.setAlignment(TextAlignment.Center);
    for (const [page, x, y, w, h] of spots) {
      // Sfondo e bordo espliciti a undefined: la grafica della scheda resta visibile.
      f.addToPage(page, { ...place(page, x, y, w, h), backgroundColor: undefined, borderColor: undefined });
    }
    f.setFontSize(size);
    f.setText(clean(value));
  }

  const dot = (w, h, on) => (on ? drawEllipse({
    x: w / 2, y: h / 2, xScale: w / 2 - 0.9, yScale: h / 2 - 0.9, color: rgb(0.08, 0.08, 0.1), borderWidth: 0,
  }) : []);

  function check(name, on, page, x, y) {
    const f = form.createCheckBox(name);
    f.addToPage(page, { ...place(page, x, y, 6, 6), backgroundColor: undefined, borderColor: undefined });
    if (on) f.check();
    f.updateAppearances((field, widget) => {
      const { width: w, height: h } = widget.getRectangle();
      return { normal: { on: dot(w, h, true), off: [] }, down: { on: dot(w, h, true), off: [] } };
    });
  }

  const both = (x, y, w, h) => [[p1, x, y, w, h], [p2, x, y, w, h]];
  const have = R.talents(c);
  // Cammini: quello iniziale, poi gli altri da cui si è preso almeno un talento.
  const pathNames = [c.path, ...Object.keys(D.PATHS).filter(p => p !== c.path && have.some(t =>
    D.PATHS[p].key === t.id))].map(p => D.PATHS[p].name);
  const radiant = d.order ? `Radioso: ${T.ORDERS[d.order][0]}${c.ideals ? ` (Ideale ${c.ideals})` : ''}` : '';

  text('nome', c.name, both(250, 29, 254, 17), { size: 13 });
  text('livello', c.level, both(515, 29, 80, 17), { size: 13, center: true });
  text('cammini', [pathNames.join(', '), radiant].filter(Boolean).join('\n'), both(250, 62, 254, 46), { size: 11, multi: true });
  text('stirpe', D.ANCESTRIES[c.ancestry].name, both(513, 62, 84, 46), { size: 11, center: true });
  text('giocatore', c.player, both(30, 91, 190, 18), { size: 12, center: true });

  const attrX = { str: 24, spd: 135, int: 224, wil: 335, awa: 424, pre: 535 };
  for (const [id] of D.ATTRS) text(`attr_${id}`, d.attrs[id], both(attrX[id], 148, 53, 30), { size: 20, center: true });
  for (const [k, x] of [['phy', 91], ['cog', 291], ['spi', 491]]) text(`difesa_${k}`, d.def[k], both(x, 149, 30, 26), { size: 16, center: true });

  text('salute_max', d.health, [[p1, 24, 205, 58, 18]], { size: 14, center: true });
  text('salute_att', '', [[p1, 88, 205, 58, 18]], { size: 14, center: true });
  text('deviazione', d.deflect, [[p1, 159, 195, 29, 21]], { size: 13, center: true });
  text('focus_max', d.focus, [[p1, 245, 205, 58, 18]], { size: 14, center: true });
  text('focus_att', '', [[p1, 309, 205, 58, 18]], { size: 14, center: true });
  text('inv_max', d.investiture ?? '', [[p1, 445, 205, 58, 18]], { size: 14, center: true });
  text('inv_att', '', [[p1, 509, 205, 58, 18]], { size: 14, center: true });

  D.SKILLS.forEach(([id], i) => {
    const col = Math.floor(i / 6), row = i % 6;
    const y = 238.4 + 23 * row;
    text(`mod_${id}`, d.skills[id], [[p1, 18.6 + 200 * col, y + 1.5, 24.5, 17]], { size: 11, center: true });
    for (let n = 0; n < 5; n++) check(`grado_${id}_${n + 1}`, n < R.skillRank(c, id), p1, 155.1 + 200 * col + 8.375 * n, y + 5.4);
  });
  // Righe libere in fondo alle colonne: ospitano i Flussi (fisica, cognitiva, spirituale).
  const column = attr => ({ str: 0, spd: 0, int: 1, wil: 1, awa: 2, pre: 2 }[attr]);
  const rows = [null, null, null];
  for (const s of R.activeSurges(c)) {
    let col = column(R.skillById[s].attr);
    while (rows[col]) col = (col + 1) % 3;
    rows[col] = s;
  }
  rows.forEach((s, col) => {
    const x = 200 * col;
    const skill = s && R.skillById[s];
    text(`extra_mod_${col}`, s ? d.skills[s] : '', [[p1, 18.6 + x, 377.9, 24.5, 17]], { size: 11, center: true });
    text(`extra_nome_${col}`, s ? skill.name : '', [[p1, 48 + x, 379, 68, 13]], { size: 8 });
    text(`extra_attr_${col}`, s ? D.ATTR_ABBR[skill.attr] : '', [[p1, 121 + x, 379, 17, 13]], { size: 7, center: true });
    for (let n = 0; n < 5; n++) check(`extra_grado_${col}_${n + 1}`, !!s && n < R.skillRank(c, s), p1, 155.1 + x + 8.375 * n, 381.8);
  });

  text('sollevamento', d.lifting, [[p1, 16, 428, 80, 18]], { size: 9, center: true });
  text('movimento', d.movement, [[p1, 111, 428, 85, 18]], { size: 10, center: true });
  text('dado_recupero', d.recovery, [[p1, 216, 426, 180, 24]], { size: 16, center: true });
  text('sensi', d.senses, [[p1, 416, 426, 180, 24]], { size: 12, center: true });

  text('condizioni', d.slowed ? 'Rallentato (armatura ingombrante)' : '', [[p1, 17, 482, 178, 50]], { size: 8, multi: true });
  const expText = R.expertiseSources(c).join(', ');
  text('competenze', expText, [[p1, 217, 482, 378, 55]], { size: expText.length > 300 ? 7 : 9, multi: true });

  // Talenti: fronte, poi retro; se non bastano, i nomi sulla scheda e le descrizioni in pagine aggiunte.
  const extra = [];
  if (c.ancestry === 'singer') {
    const list = R.forms(c).map(id => D.FORMS[id].name + (id === c.form ? ' (attuale)' : ''));
    extra.push(`Forme note: ${list.join(', ')}.`);
    const f = R.activeForm(c);
    if (f) extra.push(`${f.name}: ${f.desc} I valori della scheda la includono.`);
  }
  const blocks = [...have.map(t => `${t.name}: ${t.desc}`), ...extra].map(clean);
  const lines = (value, size, width) => value.split('\n').reduce((n, row) => {
    let used = 1, line = '';
    for (const word of row.split(' ')) {
      const next = line ? `${line} ${word}` : word;
      if (line && font.widthOfTextAtSize(next, size) > width) { used++; line = word; } else line = next;
    }
    return n + used;
  }, 0);
  const capacity = (h, size) => Math.floor((h - 4) / (size * 1.2));
  // Riempie i riquadri in ordine; restituisce null se non ci sta tutto.
  function flow(list, size, boxes) {
    const out = boxes.map(() => []);
    let box = 0, used = 0;
    for (const item of list) {
      const n = lines(item, size, boxes[box]?.[0] - 4) + (used ? 1 : 0);
      if (used + n > capacity(boxes[box][1], size)) {
        if (++box >= boxes.length) return null;
        used = 0;
        const m = lines(item, size, boxes[box][0] - 4);
        if (m > capacity(boxes[box][1], size)) return null;
        used = m;
      } else used += n;
      out[box].push(item);
    }
    return out.map(x => x.join('\n\n'));
  }
  const BOXES = [[378, 208], [178, 322]];
  let size = 8, parts = null;
  for (const s of [8, 7, 6.5]) if ((parts = flow(blocks, s, BOXES))) { size = s; break; }
  const appendix = !parts;
  if (appendix) {
    size = 8;
    parts = [[`${have.map(t => t.name).join(', ')}.`, ...extra].join('\n'), 'Descrizioni nelle pagine seguenti.'];
  }
  text('talenti', parts[0], [[p1, 217, 556, 378, 208]], { size, multi: true });
  text('talenti_segue', parts[1], [[p2, 17, 442, 178, 322]], { size, multi: true });

  if (appendix) {
    let rest = blocks, n = 0;
    while (rest.length) {
      const page = doc.addPage([612, 792]);
      if (epic) parchment(page, PDFLib);
      let count = rest.length;
      while (count > 1 && !flow(rest.slice(0, count), 9, [[548, 720]])) count--;
      page.drawText(clean(`Talenti di ${c.name || 'personaggio'}`), { x: 32, y: 752, size: 14, font });
      text(`talenti_extra_${++n}`, rest.slice(0, count).join('\n\n'), [[page, 32, 56, 548, 720]], { size: 9, multi: true });
      rest = rest.slice(count);
    }
  }

  const exp = R.expertiseSources(c);
  const weaponLine = w => {
    const expert = exp.includes(w.name) ? ` | Esperto: ${w.expert}` : '';
    return `${w.name} +${d.skills[w.skill]}: ${w.dmg}, ${w.range}${w.traits ? ', ' + w.traits : ''}${expert}`;
  };
  const shard = d.order && c.ideals >= 3 ? ['Stratolama Radiosa: forma di un\'arma da mischia a scelta, dadi di danno raddoppiati, danni spirituali'] : [];
  const weapons = [...shard, ...R.ownedWeapons(c).map(weaponLine), `Senz'armi +${d.skills.ath}: ${d.unarmed}, mischia`];
  text('armi', weapons.join('\n\n'), [[p1, 17, 556, 178, 208]], { size: 8, multi: true });

  const kit = R.kitById[c.kit];
  const gear = [
    ...R.ownedArmors(c).map(a => `${a.name} (dev. ${a.deflect}${a.traits ? ', ' + a.traits : ''})${a.id === c.worn ? ' - indossata' : ''}`),
    `Kit ${kit.name}: ${kit.gear}`,
    c.extraGear,
  ].filter(Boolean).join('\n\n');
  text('equipaggiamento', gear, [[p2, 217, 212, 178, 278]], { size: 8, multi: true });
  text('marchi', c.marks === null ? '' : R.marksLeft(c), [[p2, 262, 498, 126, 17]], { size: 11 });
  // Ritratto in cima al riquadro Aspetto; il testo scende sotto.
  if (c.portrait) {
    const img = await doc.embedJpg(c.portrait);
    const { width, height } = img.scaleToFit(102, 128);
    p2.drawImage(img, { x: 17 + (178 - width) / 2, y: p2.getHeight() - 210 - height, width, height });
    text('aspetto', c.appearance, [[p2, 17, 341, 178, 75]], { size: 8, multi: true });
  } else {
    text('aspetto', c.appearance, [[p2, 17, 212, 178, 204]], { size: 9, multi: true });
  }
  text('scopo', c.purpose, [[p2, 417, 212, 178, 35]], { size: 9, multi: true });
  text('ostacolo', c.obstacle, [[p2, 417, 261, 178, 35]], { size: 9, multi: true });
  for (let i = 0; i < 9; i++) {
    text(`obiettivo_${i + 1}`, c.goals[i] || '', [[p2, 421, 319.5 + 23 * i, 141, 13]], { size: 8 });
    for (let n = 0; n < 3; n++) check(`obiettivo_${i + 1}_passo_${n + 1}`, false, p2, 567.8 + 8.35 * n, 324.8 + 23 * i);
  }
  text('note', c.notes, [[p2, 217, 548, 178, 216]], { size: 9, multi: true });
  text('connessioni', c.connections, [[p2, 417, 548, 178, 216]], { size: 9, multi: true });

  form.updateFieldAppearances(font);
  return doc.save({ updateFieldAppearances: false });
}
