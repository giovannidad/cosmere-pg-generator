// Schermata di avvio: cerca una nuova versione, la installa e ricarica l'app.
import { VERSION } from './version.js';
const splash = () => document.getElementById('splash');
const say = t => { document.getElementById('splash-status').textContent = t; };
const wait = ms => new Promise(r => setTimeout(r, ms));

function hide() {
  splash().classList.add('gone');
  setTimeout(() => splash().remove(), 500);
}

const activated = worker => new Promise(resolve => {
  const check = () => {
    if (worker.state === 'activated') resolve(true);
    if (worker.state === 'redundant') resolve(false);
  };
  worker.addEventListener('statechange', check);
  check();
});

async function update() {
  if (!('serviceWorker' in navigator)) return;
  // Alla prima visita non c'è nulla da aggiornare: si installa in sottofondo.
  const installed = !!navigator.serviceWorker.controller;
  const registration = navigator.serviceWorker.register('sw.js', { updateViaCache: 'none' });
  if (!installed || !navigator.onLine) return;
  const reg = await Promise.race([registration, wait(3000)]);
  if (!reg) return;
  say('Cerco aggiornamenti…');
  splash().classList.add('busy'); // l'icona si anima finché si controlla e si installa
  // Durata minima: con una rete veloce l'animazione non si vedrebbe.
  await Promise.all([Promise.race([reg.update(), wait(5000)]), wait(1600)]);
  const worker = reg.installing || reg.waiting;
  if (!worker) return;
  say('Installo la nuova versione…');
  if (await Promise.race([activated(worker), wait(20000)])) {
    say('Riavvio…');
    location.reload();
    await wait(10000); // la pagina si sta ricaricando: la schermata resta
  }
}

export async function startUp() {
  const label = VERSION === 'dev' ? 'Versione di sviluppo' : `Versione ${VERSION}`;
  for (const id of ['splash-version', 'menu-version']) document.getElementById(id).textContent = label;
  const shown = wait(1200);
  try {
    await update();
  } catch { /* rete assente o server irraggiungibile: si usa la versione salvata */ }
  splash().classList.remove('busy');
  await shown;
  hide();
}
