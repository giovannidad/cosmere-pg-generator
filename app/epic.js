// Scheda in stile fantasy: grafica originale disegnata con pdf-lib.
// I riquadri stanno alle stesse coordinate della scheda ufficiale, così pdf.js compila entrambe.
import * as D from './data.js';
import * as R from './rules.js';
import * as T from './talents.js';

// [colore, motivo del sigillo (riquadro -10..10)]
const THEMES = {
  windrunner: ['#2f5f9e', 'M -8 -4 C -3 -9 3 1 8 -4 M -8 1 C -3 -4 3 6 8 1 M -6 6 C -2 2 2 10 6 6'],
  skybreaker: ['#3d3a6b', 'M 0 -9 L 0 8 M -8 -4 L 8 -4 M -8 -4 L -5 3 M 8 -4 L 5 3 M -5 8 L 5 8'],
  dustbringer: ['#8c3b23', 'M 0 -9 C 7 -2 7 4 0 9 C -7 4 -7 -2 0 -9 M 0 -2 C 3 2 3 4 0 6 C -3 4 -3 2 0 -2'],
  edgedancer: ['#3f7a4a', 'M -7 7 C -7 -5 2 -9 8 -8 C 8 2 1 8 -7 7 M -7 7 L 4 -4'],
  truthwatcher: ['#2e7a78', 'M -9 0 C -4 -7 4 -7 9 0 C 4 7 -4 7 -9 0 M 0 -3 L 3 0 L 0 3 L -3 0 Z'],
  lightweaver: ['#8a3f6b', 'M 0 -9 L 2 -2 L 9 0 L 2 2 L 0 9 L -2 2 L -9 0 L -2 -2 Z M -5 -5 L 5 5 M 5 -5 L -5 5'],
  elsecaller: ['#4a3f7a', 'M -6 9 L -6 -3 C -6 -11 6 -11 6 -3 L 6 9 M -2 9 L -2 -1 C -2 -5 2 -5 2 -1 L 2 9'],
  willshaper: ['#2f7f9c', 'M -8 8 C -8 -6 8 6 8 -8 M 3 -8 L 8 -8 L 8 -3 M -8 -2 C -6 -7 -2 -8 0 -6'],
  stoneward: ['#7a5a30', 'M -9 8 L -2 -8 L 3 2 L 5 -2 L 9 8 Z M -5 8 L -1 0 L 3 8'],
  agent: ['#44506a', 'M -9 0 C -4 -7 4 -7 9 0 C 4 7 -4 7 -9 0 M 0 -3 L 0 3'],
  envoy: ['#8a6a20', 'M 0 -9 L 0 9 M -9 0 L 9 0 M -4 -4 L 4 4 M 4 -4 L -4 4'],
  hunter: ['#4f6b2c', 'M -7 7 L 7 -7 M 1 -7 L 7 -7 L 7 -1 M -7 3 L -3 7 M -4 0 L 0 4'],
  leader: ['#8c2f2a', 'M -8 6 L -8 -5 L -4 0 L 0 -8 L 4 0 L 8 -5 L 8 6 Z'],
  scholar: ['#2f5270', 'M 0 -5 C -3 -8 -7 -7 -9 -6 L -9 7 C -6 5 -3 5 0 8 C 3 5 6 5 9 7 L 9 -6 C 7 -7 3 -8 0 -5 L 0 8'],
  warrior: ['#6b2d2d', 'M 0 -9 L 2 -6 L 2 3 L -2 3 L -2 -6 Z M -6 3 L 6 3 M 0 3 L 0 9'],
};

export async function epicTemplate(c, PDFLib = globalThis.PDFLib) {
  const { PDFDocument, StandardFonts, rgb } = PDFLib;
  const doc = await PDFDocument.create();
  const F = await doc.embedFont(StandardFonts.TimesRoman);
  const B = await doc.embedFont(StandardFonts.TimesRomanBold);
  const I = await doc.embedFont(StandardFonts.TimesRomanItalic);
  const hex = h => rgb(...[1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255));
  const order = R.derived(c).order;
  const [themeColor, motif] = THEMES[order || c.path];
  const accent = hex(themeColor);
  const paper = hex('#efe3c6'), light = hex('#faf4e2'), ink = hex('#2b2118'), night = hex('#14213a');
  const gold = hex('#a8813a'), glow = hex('#9fd4f2'), faint = hex('#d8c59a');

  let page;
  const rect = (x, y, w, h, o) => page.drawRectangle({ x, y: 792 - y - h, width: w, height: h, ...o });
  const line = (x1, y1, x2, y2, color = gold, thickness = 0.8, opacity = 1) =>
    page.drawLine({ start: { x: x1, y: 792 - y1 }, end: { x: x2, y: 792 - y2 }, color, thickness, opacity });
  const path = (d, o, x = 0, y = 0, scale = 1) => page.drawSvgPath(d, { x, y: 792 - y, scale, ...o });
  const circle = (x, y, size, o) => page.drawCircle({ x, y: 792 - y, size, ...o });
  const text = (t, x, y, size, font = F, color = ink) => page.drawText(t, { x, y: 792 - y, size, font, color });
  // Maiuscoletto spaziato, centrato su x.
  const caps = (t, x, y, size, color = ink, font = B, space = 1) => {
    const chars = [...t.toUpperCase()];
    const width = chars.reduce((s, ch) => s + font.widthOfTextAtSize(ch, size) + space, -space);
    let cx = x - width / 2;
    for (const ch of chars) {
      text(ch, cx, y, size, font, color);
      cx += font.widthOfTextAtSize(ch, size) + space;
    }
  };
  const gem = (x, y, s, fill = accent) => {
    path(`M ${x} ${y - s} L ${x + s * 0.62} ${y} L ${x} ${y + s} L ${x - s * 0.62} ${y} Z`, { color: fill, borderColor: night, borderWidth: 0.6 });
    path(`M ${x} ${y - s} L ${x + s * 0.2} ${y} L ${x} ${y + s * 0.55} L ${x - s * 0.3} ${y} Z`, { color: light, opacity: 0.4 });
  };
  const box = (x, y, w, h, color = gold, width = 0.9) => rect(x, y, w, h, { color: light, borderColor: color, borderWidth: width });
  const ribbon = (t, x, y, w) => {
    path(`M ${x - w / 2} ${y - 6} L ${x + w / 2} ${y - 6} L ${x + w / 2 + 6} ${y} L ${x + w / 2} ${y + 6} L ${x - w / 2} ${y + 6} L ${x - w / 2 - 6} ${y} Z`,
      { color: night, borderColor: gold, borderWidth: 0.7 });
    caps(t, x, y + 2.6, 7, light);
  };
  const panel = (t, x, y, w, h) => {
    box(x, y, w, h);
    rect(x + 2.5, y + 2.5, w - 5, h - 5, { borderColor: gold, borderWidth: 0.35 });
    ribbon(t, x + w / 2, y + 7, Math.min(w - 20, 34 + t.length * 6));
  };
  const sigil = (x, y, r) => {
    const points = [0, 1, 2, 3, 4, 5].map(i => {
      const a = Math.PI / 3 * i - Math.PI / 2;
      return `${(x + r * Math.cos(a)).toFixed(1)} ${(y + r * Math.sin(a)).toFixed(1)}`;
    });
    path(`M ${points.join(' L ')} Z`, { color: night, borderColor: gold, borderWidth: 1.4 });
    path(motif, { borderColor: glow, borderWidth: 1.3 }, x, y, r / 14);
  };

  function background() {
    // Generatore a seme fisso: la pergamena è identica a ogni esportazione.
    let seed = 7;
    const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    rect(0, 0, 612, 792, { color: paper });
    for (let i = 0; i < 700; i++) circle(rnd() * 612, rnd() * 792, 0.3 + rnd() * 1.5, { color: gold, opacity: 0.05 + rnd() * 0.09 });
    rect(8, 8, 596, 776, { borderColor: night, borderWidth: 2 });
    rect(12, 12, 588, 768, { borderColor: gold, borderWidth: 0.7 });
    for (const [x, y, sx, sy] of [[11, 11, 1, 1], [601, 11, -1, 1], [11, 781, 1, -1], [601, 781, -1, -1]]) {
      gem(x, y, 10); gem(x + 10 * sx, y + 2 * sy, 4.5); gem(x + 2 * sx, y + 12 * sy, 4.5);
    }

    // Cielo in tempesta con titolo e sigillo.
    path('M 20 20 L 222 20 L 222 80 L 128 80 L 120 86 L 112 80 L 20 80 Z', { color: night, borderColor: gold, borderWidth: 1 });
    for (let i = 0; i < 50; i++) circle(23 + rnd() * 196, 23 + rnd() * 54, 0.3 + rnd() * 0.6, { color: glow, opacity: 0.2 + rnd() * 0.4 });
    for (const [sx, sy, dx] of [[34, 22, 0.5], [210, 22, -0.5]]) {
      for (let x = sx, y = sy; y < 68;) {
        const nx = x + dx * (3 + rnd() * 8) + (rnd() - 0.5) * 9, ny = y + 6 + rnd() * 6;
        line(x, y, nx, ny, glow, 2.6, 0.18); line(x, y, nx, ny, light, 0.6, 0.85);
        x = nx; y = ny;
      }
    }
    caps('Cronache', 120, 38, 9, glow, I, 3);
    caps('di Roshar', 120, 56, 16, light, B, 2);
    const who = order ? T.ORDERS[order][0] : D.PATHS[c.path].name;
    caps(who, 120, 71, 6.5, faint, F, 1.5);
    sigil(232, 58, 15);
  }

  function header() {
    for (const [label, x, y, w, h, ly] of [['Nome', 244, 19, 263, 29, 26], ['Livello', 511, 19, 84, 29, 26],
      ['Cammini', 244, 51, 263, 58, 59], ['Stirpe', 511, 51, 84, 58, 59], ['Giocatore', 26, 87, 198, 24, 92]]) {
      box(x, y, w, h);
      gem(x, y + h / 2, 4, gold); gem(x + w, y + h / 2, 4, gold);
      if (label === 'Giocatore') caps(label, x + w / 2, ly + 2, 5, accent);
      else caps(label, x + w / 2, ly + 1, 6, accent);
    }
    const groups = ['Fisico', 'Cognitivo', 'Spirituale'];
    groups.forEach((name, g) => {
      const x = 18 + 200 * g;
      box(x, 115, 176, 70, night, 1);
      rect(x, 115, 176, 14, { color: night });
      caps(name, x + 88, 125, 7.5, light, B, 3);
      D.ATTRS.slice(g * 2, g * 2 + 2).forEach(([, label], i) => {
        const fx = [[24, 135], [224, 335], [424, 535]][g][i];
        caps(label, fx + 26.5, 139, label.length > 10 ? 5.6 : 6.5, ink, B, 0.3);
        rect(fx, 145, 53, 36, { color: light, borderColor: accent, borderWidth: 1.4 });
        gem(fx + 26.5, 145, 3.5, gold);
      });
      const dx = 91 + 200 * g;
      path(`M ${dx - 4} 134 L ${dx + 34} 134 L ${dx + 34} 168 Q ${dx + 34} 178 ${dx + 15} 184 Q ${dx - 4} 178 ${dx - 4} 168 Z`,
        { color: night, borderColor: gold, borderWidth: 1.1 });
      caps('Difesa', dx + 15, 143, 5.5, glow, B, 0.6);
      rect(dx, 148, 30, 28, { color: light });
    });
  }

  const front = () => {
    for (const [label, x, color] of [['Salute', 20, hex('#8c2f2a')], ['Focus', 241, hex('#2f6e5b')], ['Investitura', 441, hex('#2f5f9e')]]) {
      box(x, 190, 130, 40, color, 1.5);
      rect(x, 190, 130, 12, { color });
      caps(label, x + 65, 199, 7, light, B, 2);
      line(x + 65, 205, x + 65, 228, color);
      caps('max', x + 34, 228, 4.5, accent, F);
      caps('attuale', x + 98, 228, 4.5, accent, F);
    }
    box(155, 190, 37, 30, night, 1.4);
    caps('Deviazione', 173.5, 228, 5, ink, B, 0.2);

    const columns = [0, 1, 2].map(col => D.SKILLS.slice(col * 6, col * 6 + 6));
    columns.forEach((list, col) => {
      const x = 200 * col;
      box(x + 16, 234, 180, 164);
      for (let row = 0; row < 7; row++) {
        const y = 238.4 + 23 * row;
        const skill = list[row];
        if (row % 2 === 0 && row < 6) rect(x + 17, y, 178, 20, { color: faint, opacity: 0.35 });
        if (row === 6) rect(x + 17, y - 0.5, 178, 21, { color: accent, opacity: 0.12 });
        const top = row === 6 ? 377.9 : y + 1.5;
        rect(x + 18.6, top, 24.5, 17, { color: light, borderColor: night, borderWidth: 0.9 });
        if (skill) {
          text(skill[1], x + 48, y + 13, 8.8, F);
          text(D.ATTR_ABBR[skill[2]], x + 124, y + 13, 6, I, accent);
        } else {
          line(x + 48, 392, x + 138, 392, gold, 0.6);
        }
        const cy = row === 6 ? 384.8 : y + 8.4;
        for (let n = 0; n < 5; n++) {
          const cx = 158.1 + x + 8.375 * n;
          path(`M ${cx} ${cy - 5} L ${cx + 4} ${cy} L ${cx} ${cy + 5} L ${cx - 4} ${cy} Z`, { color: light, borderColor: night, borderWidth: 0.7 });
        }
      }
    });

    for (const [label, x, w] of [['Sollevamento', 16, 88], ['Movimento', 110, 88], ['Dado recupero', 216, 180], ['Portata dei sensi', 416, 180]]) {
      box(x, 406, w, 50);
      gem(x, 431, 4, gold); gem(x + w, 431, 4, gold);
      caps(label, x + w / 2, 418, 6, accent);
    }
    panel('Condizioni e lesioni', 16, 466, 180, 72);
    panel('Competenze', 216, 466, 380, 72);
    panel('Armi', 16, 544, 180, 224);
    panel('Talenti', 216, 544, 380, 224);
  };

  const back = () => {
    panel('Aspetto', 16, 196, 180, 224);
    panel('Talenti (segue)', 16, 428, 180, 340);
    panel('Equipaggiamento', 216, 196, 180, 294);
    box(216, 495, 180, 24);
    caps('Marchi', 238, 510, 6.5, accent);
    panel('Scopo', 416, 196, 180, 53);
    panel('Ostacolo', 416, 251, 180, 49);
    panel('Obiettivi', 416, 304, 180, 222);
    for (let i = 0; i < 9; i++) {
      line(421, 334 + 23 * i, 562, 334 + 23 * i, gold, 0.5);
      for (let n = 0; n < 3; n++) {
        const cx = 570.8 + 8.35 * n, cy = 327.8 + 23 * i;
        path(`M ${cx} ${cy - 4.5} L ${cx + 4} ${cy} L ${cx} ${cy + 4.5} L ${cx - 4} ${cy} Z`, { color: light, borderColor: night, borderWidth: 0.6 });
      }
    }
    panel('Note', 216, 532, 180, 236);
    panel('Connessioni', 416, 532, 180, 236);
  };

  for (const draw of [front, back]) {
    page = doc.addPage([612, 792]);
    background();
    header();
    draw();
  }
  return doc.save();
}

/** Sfondo per le pagine aggiuntive dei talenti. */
export function parchment(page, { rgb }) {
  page.drawRectangle({ x: 0, y: 0, width: 612, height: 792, color: rgb(0.937, 0.89, 0.776) });
  page.drawRectangle({ x: 14, y: 14, width: 584, height: 764, color: rgb(0.98, 0.957, 0.886), borderColor: rgb(0.08, 0.13, 0.23), borderWidth: 2 });
  page.drawRectangle({ x: 19, y: 19, width: 574, height: 754, borderColor: rgb(0.66, 0.5, 0.23), borderWidth: 0.7 });
}
