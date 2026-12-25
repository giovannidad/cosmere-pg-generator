'use strict';
// Catalogo dei talenti e struttura degli alberi (manuale base, capitoli 2, 4, 5 e 6).
// Traduzioni italiane non ufficiali; riassunti brevi: per i dettagli fa fede il manuale.
// Talenti omonimi in alberi diversi sono lo stesso talento (si prendono una volta sola).

export const TALENTS = {};

// req: 'ded2 lvl4 ideal1' (gradi abilità, livello, Ideali pronunciati)
function add(id, name, en, desc, req = '', extra = {}) {
  const r = { ranks: {} };
  for (const tok of req.split(' ').filter(Boolean)) {
    const [, k, n] = tok.match(/^([a-z]+)(\d+)$/);
    if (k === 'lvl' || k === 'ideal') r[k] = +n;
    else r.ranks[k] = +n;
  }
  TALENTS[id] = { id, name, en, desc, req: r, ...extra };
}

// ---- Talenti chiave -----------------------------------------------------
add('opportunist', 'Opportunista', 'Opportunist', 'Una volta per round puoi ritirare il dado trama.', '', { key: 'agent' });
add('rousing', 'Presenza ispiratrice', 'Rousing Presence', 'Azione (1): un alleato diventa Determinato fino a fine scena.', '', { key: 'envoy' });
add('quarry', 'Cercare la preda', 'Seek Quarry', 'Scegli una preda: vantaggio nelle prove per trovarla, attaccarla e studiarla.', '', { key: 'hunter' });
add('decisive', 'Comando deciso', 'Decisive Command', '1 focus: un alleato entro 6 m ottiene un d4 di comando per un tiro della prossima prova.', '', { key: 'leader' });
add('erudition', 'Erudizione', 'Erudition', 'Competenza culturale o pratica temporanea e 1 grado temporaneo in due abilità cognitive; riassegnabili dopo riposo lungo in biblioteca.', '', { key: 'scholar' });
add('vigilant', 'Posizione vigile', 'Vigilant Stance', 'Schivata e Colpo reattivo costano 1 focus in meno; cambi posizione come azione gratuita.', '', { key: 'warrior' });

// ---- Agente -------------------------------------------------------------
add('watchful', 'Occhio vigile', 'Watchful Eye', 'Usi Opportunista sul dado trama di un alleato consenziente entro 6 m.', 'ded1');
add('quickanalysis', 'Analisi rapida', 'Quick Analysis', '2 focus: 2 azioni per prove cognitive con Usare un\'abilità, Ottenere vantaggio o talenti da Agente.');
add('gatherevidence', 'Raccogliere prove', 'Gather Evidence', 'Competenza Codici legali. Superata una prova cognitiva contro un bersaglio diventi Concentrato.', 'ins2', { gives: ['Codici legali'] });
add('sleuth', 'Istinto del segugio', "Sleuth's Instincts", 'Vantaggio nelle prove cognitive contro chi conosci la motivazione; capisci quando ti mente.', 'ded3');
add('gettalking', 'Falli parlare', "Get 'Em Talking", '1 focus: Deduzione contro dif. spirituale per scoprire la motivazione; nella scena puoi alzare la posta sfruttandola.', 'ins2');
add('baleful', 'Sguardo minaccioso', 'Baleful', 'Resistere alla tua influenza costa focus aggiuntivo pari al tuo rango.');
add('hardy', 'Tempra', 'Hardy', '+1 salute massima per livello (compresi i precedenti).');
add('closecase', 'Chiudere il caso', 'Close the Case', '3 focus: Deduzione contro dif. cognitiva per far desistere il bersaglio; vantaggio se ne conosci la motivazione.', 'ded3');
add('sureoutcome', 'Esito sicuro', 'Sure Outcome', "Invece di ritirare con Opportunista, 2 focus: un'Opportunità diventa Complicazione +4, o una Complicazione diventa Opportunità.", 'ins2');
add('collected', 'Imperturbabile', 'Collected', 'Difese cognitiva e spirituale +2.', '', { def: { cog: 2, spi: 2 } });
add('subtletakedown', 'Atterramento discreto', 'Subtle Takedown', "Attacco senz'armi con Intuizione contro dif. cognitiva di un ignaro, alzando la posta; se colpisci non può comunicare.", 'ins3');
add('mercurial', 'Volto mutevole', 'Mercurial Facade', 'Ti camuffi con Inganno senza materiali; il primo che scopre il travestimento è Sorpreso.', 'dec3');
add('plausible', 'Scusa plausibile', 'Plausible Excuse', 'Competenza Gioco di mano. Se colto a sgattaiolare, 2 focus per fingerti innocente.', 'dec1', { gives: ['Gioco di mano'] });
add('coverstory', 'Identità di copertura', 'Cover Story', 'Ottieni una falsa identità e una competenza culturale adatta.', '', { choose: ['culture'] });
add('mighty', 'Possente', 'Mighty', "Colpendo con arma o senz'armi infliggi, per ogni azione spesa, danni extra pari a 1 + rango.");
add('highsociety', "Contatti nell'alta società", 'High Society Contacts', 'Competenza Alta società. 2 focus: Opportunità a una prova per interagire con l\'alta società.', '', { gives: ['Alta società'], gm: 'serve un mecenate nell\'alta società' });
add('risky', 'Comportamento rischioso', 'Risky Behavior', '1 focus per alzare la posta in una prova.', 'ins2');
add('doubledown', 'Raddoppiare', 'Double Down', 'Puoi ritirare di nuovo con Opportunista, ma con una Complicazione perdi 2 focus.');
add('underworld', 'Contatti nella malavita', 'Underworld Contacts', 'Competenza Gruppi criminali. 2 focus: Opportunità a una prova sociale contro criminali.', '', { gives: ['Gruppi criminali'], gm: 'serve un mecenate o seguace nella malavita' });
add('fasttalker', 'Parlantina', 'Fast Talker', '2 focus: 2 azioni per prove spirituali con Usare un\'abilità, Ottenere vantaggio o talenti da Agente.', 'ins3');
add('cheapshot', 'Colpo basso', 'Cheap Shot', "1 focus: attacco senz'armi con Manolesta contro dif. cognitiva, alzando la posta; se colpisci è Stordito.");
add('surefooted', 'Passo sicuro', 'Surefooted', 'Movimento +3 m (10 ft). Riduci di 2 × rango i danni da caduta e terreno pericoloso.', '', { move: 10 });
add('shadowstep', "Passo nell'ombra", 'Shadow Step', 'Dopo Disimpegno, 2 focus: Manolesta contro dif. cognitiva dei nemici per nasconderti.', 'thi3');
add('trickster', 'Mano del truffatore', "Trickster's Hand", '2 focus: 2 azioni per prove fisiche con Usare un\'abilità, Ottenere vantaggio o talenti da Agente.', 'thi3');

// ---- Emissario ----------------------------------------------------------
add('steadfast', 'Sfida risoluta', 'Steadfast Challenge', '1 focus: Disciplina contro dif. spirituale; se riesci il nemico è Disorientato e ha svantaggio contro di te.', 'dis1');
add('withering', 'Replica tagliente', 'Withering Retort', 'Usi Sfida risoluta prima di un attacco e aumenti la deviazione dei tuoi gradi in Disciplina.', 'dis2');
add('calmappeal', 'Appello alla calma', 'Calm Appeal', 'Quando Sfida risoluta disorienta, 1 focus per pacificare; resistere costa focus extra pari ai gradi in Disciplina.', 'dis2');
add('peaceful', 'Soluzione pacifica', 'Peaceful Solution', 'Se tutti i nemici non gregari sono pacificati, stemperi le tensioni e chiudi il combattimento.', 'dis3');
add('welldressed', 'Ben vestito', 'Well Dressed', 'Competenza Moda. Con armatura presentabile o abiti alla moda, vantaggio alla prima prova di Inganno, Autorità o Persuasione.', '', { gives: ['Moda'] });
add('oratory', 'Oratoria esperta', 'Practiced Oratory', 'Con Presenza ispiratrice o Sfida risoluta, spendi focus (max gradi in Persuasione) per aggiungere altrettanti bersagli.', 'pers3');
add('garb', 'Abito tradizionale', 'Customary Garb', 'Con armatura presentabile o abiti appropriati: difese fisica e spirituale +2.', '', { def: { phy: 2, spi: 2 }, presentable: true });
add('devoted', 'Presenza devota', 'Devoted Presence', 'Con Presenza ispiratrice, 1 focus: rimuovi Prono, Rallentato, Stordito e Sorpreso.', 'lor1');
add('stalwart', 'Presenza salda', 'Stalwart Presence', 'Con Presenza ispiratrice, 1 focus: una difesa del bersaglio +2.', 'dis2');
add('sagecounsel', 'Saggio consiglio', 'Sage Counsel', 'Quando Aiuti qualcuno, 1 focus per dargli Presenza ispiratrice.', 'lor3');
add('galvanize', 'Galvanizzare', 'Galvanize', 'Azione (2): un alleato tira il dado di recupero e recupera altrettanto focus.');
add('composed', 'Composto', 'Composed', 'Focus massimo e attuale aumentati del tuo rango.', '', { focusTier: true });
add('motivation', 'Motivazione applicata', 'Applied Motivation', 'Chi recupera focus grazie a te ne recupera in più la metà dei tuoi gradi in Sapienza.', 'dis2');
add('zeal', 'Zelo ispirato', 'Inspired Zeal', 'Quando un alleato usa Determinato, altri alleati (max gradi in Disciplina) recuperano 1 focus.', 'dis3');
add('soundadvice', 'Buon consiglio', 'Sound Advice', 'Reazione, 1 focus: Presenza ispiratrice su un alleato che ha fallito una prova.');
add('patience', 'Lezioni di pazienza', 'Lessons in Patience', 'Competenza Discorsi motivazionali. Con Presenza ispiratrice il bersaglio recupera 1 focus.', 'dis2', { gives: ['Discorsi motivazionali'] });
add('confidence', 'Infondere fiducia', 'Instill Confidence', 'Presenza ispiratrice può rendere l\'alleato Concentrato invece di Determinato.', '', { gm: 'serve un compagno' });
add('foresight', 'Preveggenza', 'Foresight', 'Una reazione in più per turno.', 'dis3');
add('practdemo', 'Dimostrazione pratica', 'Practical Demonstration', 'Quando Ottieni vantaggio o colpisci, usi Presenza ispiratrice come azione gratuita.', 'lea1');
add('oration', 'Orazione trascinante', 'Guiding Oration', 'Dopo Ottenere vantaggio, un alleato entro 3 m dal bersaglio ha vantaggio alla prossima prova contro di lui.', 'lea2');
add('rallyshout', 'Grido di riscossa', 'Rallying Shout', 'Presenza ispiratrice rianima un alleato Privo di sensi; a 0 salute recupera dado di recupero + gradi in Autorità.', 'lea3');

// ---- Cacciatore ---------------------------------------------------------
add('tagging', 'Tiro marcante', 'Tagging Shot', 'Azione (3): muovi 1,5 m e attacco a distanza; se colpisci o sfiori diventa la tua preda.', 'perc2');
add('sharpeye', 'Occhio acuto', 'Sharp Eye', 'Percezione contro dif. cognitiva: scopri attributo o difesa più bassi, o se salute, focus o Investitura sono sotto metà.');
add('exploit', 'Sfruttare debolezze', 'Exploit Weakness', 'Ottieni vantaggio sulla preda senza spendere azioni.', 'perc3');
add('salvo', 'Raffica incessante', 'Unrelenting Salvo', 'Puoi Colpire la preda più volte per turno con la stessa arma a distanza.', 'agi3');
add('combattraining', 'Addestramento al combattimento', 'Combat Training', "Competenza in un'arma, un'armatura e Vita militare. Una volta per round sfiori senza spendere focus.", '', { gives: ['Vita militare'], choose: ['weapon', 'armor'] });
add('steadyaim', 'Mira salda', 'Steady Aim', 'Gittata +50% e danni extra pari ai gradi in Percezione.', 'agi1');
add('backstep', 'Passo indietro', 'Backstep', 'Dopo un attacco a distanza, 2 focus: Disimpegno gratuito (e Difesa se entri in copertura).', 'agi2');
add('startling', 'Colpo a sorpresa', 'Startling Blow', "Attacco senz'armi o improvvisato contro dif. cognitiva; se colpisci o sfiori è Sorpreso.", 'ste1');
add('fatalthrust', 'Affondo fatale', 'Fatal Thrust', 'Arma da mischia leggera contro un ignaro: +4d4 danni; due vantaggi se l\'arma è Discreta.', 'perc3');
add('killingedge', 'Filo letale', 'Killing Edge', 'Competenza in Coltelli e Fionde, con i tratti esperti Letale ed Estrazione rapida.', 'perc2', { gives: ['Coltello', 'Fionda'] });
add('shadowing', 'Pedinamento', 'Shadowing', 'La preda ha svantaggio a percepirti; da copertura, 3 focus per marcare una nuova preda.', 'ste2');
add('coldeyes', 'Sguardo gelido', 'Cold Eyes', 'Sconfitta la preda recuperi 1 focus e ne scegli un\'altra.');
add('swiftstrikes', 'Colpi rapidi', 'Swift Strikes', '1 focus per un secondo Colpo con la stessa arma.');
add('sidestep', 'Scarto laterale', 'Sidestep', 'Reazione in più per Schivare se non indossi armatura con deviazione 2 o più.', 'ste3');
add('deadlytrap', 'Trappola mortale', 'Deadly Trap', 'Azione (2): trappola immobilizzante (2d4 impatto) o impalante (2d4 taglio, Afflitto).', 'sur1');
add('trapper', 'Trappolatore esperto', 'Experienced Trapper', 'Procuri cibo facilmente, crei attrezzi naturali; le trappole fanno 2d6 per 2 round.', 'perc2');
add('huntersedge', 'Vantaggio del cacciatore', "Hunter's Edge", 'Il compagno animale ha vantaggio contro la preda; trappole 2d8 per 3 round.', 'sur3');
add('animalbond', 'Legame animale', 'Animal Bond', 'Compagno entro 3 m: difese +1; puoi fargli usare azioni nel tuo turno.', '', { gm: 'serve un compagno animale' });
add('protectivebond', 'Legame protettivo', 'Protective Bond', 'Il compagno protegge un alleato entro 9 m, che riceve il bonus di Legame animale al posto tuo.');
add('feral', 'Connessione ferina', 'Feral Connection', 'Competenza Cura degli animali. Compagno: salute +5 × rango, difese +2, bonus pari ai gradi in Sopravvivenza.', 'sur2', { gives: ['Cura degli animali'] });
add('packhunt', 'Caccia in branco', 'Pack Hunting', 'Reazione, 1 focus: aggiungi i gradi in Sopravvivenza all\'attacco o ai danni di un alleato contro la preda.', 'perc3');

// ---- Comandante ---------------------------------------------------------
add('coordination', 'Coordinazione in combattimento', 'Combat Coordination', 'Dopo un Colpo usi Comando deciso senza azione; se hai mancato, anche senza focus.', 'lea2');
add('imposing', 'Posa imponente', 'Imposing Posture', 'Chi resiste alla tua influenza nella portata della tua arma è Disorientato.', 'ath2');
add('resilient', 'Eroe indomito', 'Resilient Hero', 'Prima di scendere a 0 salute, resta pari al tuo modificatore di Atletica.', 'ath3');
add('valiant', 'Intervento valoroso', 'Valiant Intervention', '1 focus: muovi 3 m e Atletica contro dif. spirituale: svantaggio contro i tuoi alleati.', 'ath1');
add('resolute', 'Resistenza risoluta', 'Resolute Stand', 'Intervento valoroso impedisce Colpi reattivi; spendi focus (max gradi in Autorità) per più bersagli.', 'ath1');
add('demonstrative', 'Comando esemplare', 'Demonstrative Command', 'Dado di comando maggiore. 1 focus: aggiungilo a un tuo d20 di Atletica, Acrobazia o Autorità.', 'lea2');
add('supplied', 'Ben rifornito', 'Well Supplied', 'Competenza Logistica militare. 2 focus: Opportunità per requisire risorse.', 'pers2', { gives: ['Logistica militare'] });
add('march', 'Marcia implacabile', 'Relentless March', 'Comando deciso dà +3 m di movimento e fa ignorare Esausto, Rallentato e Sorpreso.', 'pers3');
add('assault', 'Assalto coordinato', 'Synchronized Assault', '2 focus: Autorità contro dif. cognitiva; alleati (max gradi in Autorità) ottengono un Colpo extra.', 'lea3');
add('fray', 'Attraverso la mischia', 'Through the Fray', 'Un alleato entro 6 m può Disimpegnarsi o Ottenere vantaggio come reazione.', 'pers1');
add('confident', 'Comando sicuro', 'Confident Command', 'Dado di comando maggiore. 1 focus: aggiungilo a un tuo d20 di Intimidazione, Autorità o Persuasione.', 'lea2');
add('authority', 'Autorità conferita', 'Authority', 'Raddoppia portata e numero di alleati dei talenti da Comandante.', '', { gm: 'serve un titolo con almeno 5 persone al comando' });
add('cutthroat', 'Tattiche spietate', 'Cutthroat Tactics', "L'alleato può alzare la posta invece di tirare il dado di comando; con Complicazione recuperi 1 focus.", 'dec1');
add('rumor', 'Mettere in giro voci', 'Rumormonger', 'Competenza Scandali. 2 focus: Opportunità per diffondere o raccogliere voci.', '', { gives: ['Scandali'], gm: 'serve un mecenate' });
add('shrewd', 'Comando scaltro', 'Shrewd Command', 'Dado di comando maggiore. 1 focus: aggiungilo a un tuo d20 di Inganno, Intuizione o Autorità.', 'lea2');
add('deception', 'Grande inganno', 'Grand Deception', '3 focus, Inganno CD 15: riveli uno stratagemma che cambia un dettaglio.', 'dec3');
add('ploy', 'Stratagemma tattico', 'Tactical Ploy', 'Inganno contro dif. cognitiva: il bersaglio perde una reazione e ha svantaggio alla prossima prova mentale.');
add('atodds', 'Seminare discordia', 'Set at Odds', '1 focus per bersaglio: Autorità contro la loro dif. spirituale per renderli ostili tra loro.', 'lea3');

// ---- Studioso -----------------------------------------------------------
add('engineer', 'Ingegnere efficiente', 'Efficient Engineer', 'Competenza di creazione e un fabriale. Creando: Opportunità +2 e costo materiali dimezzato.', 'cra1', { choose: ['craft'] });
add('deepstudy', 'Studio approfondito', 'Deep Study', 'Erudizione dà una competenza e due abilità cognitive in più.', '', { erud: ['int-wil', 'int-wil'], erudExpertise: true });
add('handiwork', 'Fine manifattura', 'Fine Handiwork', 'Creando, le caratteristiche avanzate costano un potenziamento invece di due.');
add('tinkering', 'Sperimentazione', 'Experimental Tinkering', 'Creando: Opportunità +1 e tempo dimezzato; riconfiguri il fabriale pregiato con un riposo lungo.');
add('prized', 'Acquisizione pregiata', 'Prized Acquisition', 'Competenza Creazione di fabriali e una gemma speciale riutilizzabile.', '', { gives: ['Creazione di fabriali'] });
add('inventive', 'Progetto ingegnoso', 'Inventive Design', 'Il fabriale pregiato può avere un effetto di un rango superiore.', 'cra2');
add('overcharge', 'Sovraccarico', 'Overcharge', 'Una volta per turno alzi la posta con un fabriale; con Opportunità Colpisci gratis.', 'cra3');
add('overwhelm', 'Travolgere di dettagli', 'Overwhelm With Details', '2 focus: usi il modificatore di Sapienza in un\'altra prova cognitiva o spirituale.', 'lor3');
add('strategize', 'Pianificare', 'Strategize', "Dopo Ottenere vantaggio con un'abilità di Erudizione, puoi cederlo a un alleato.", 'ded1');
add('contemplation', 'Contemplazione profonda', 'Deep Contemplation', 'Azione (2): riassegni fino a 2 abilità e competenze di Erudizione.', 'lor2');
add('contingency', 'Piano di riserva', 'Contingency', 'Reazione, 2 focus: rimuovi una Complicazione dalla prova di un alleato entro 6 m.', 'lor3');
add('mindbody', 'Mente e corpo', 'Mind and Body', "Competenza in un'arma e un'abilità in più da Erudizione, anche fisica.", '', { choose: ['weapon'], erud: ['int-wil-str-spd'] });
add('knowmoment', "Cogliere l'attimo", 'Know Your Moment', 'Difese +2 dall\'inizio del round fino al tuo turno.', 'ded2');
add('keeninsight', 'Intuito acuto', 'Keen Insight', 'Dopo Ottenere vantaggio, il bersaglio deve resistere alla tua influenza o ha svantaggio.');
add('turningpoint', 'Punto di svolta', 'Turning Point', '2 focus: Deduzione contro il capo nemico; se riesci tu e gli alleati ottenete un\'azione.', 'ded3');
add('fieldmed', 'Medicina da campo', 'Field Medicine', '1 focus, Medicina CD 15: cura un personaggio cosciente (dado di recupero + gradi in Medicina).', 'med1');
add('anatomy', 'Conoscenza anatomica', 'Anatomical Insight', "Colpendo senz'armi, 1 focus o Opportunità: il bersaglio è Esausto.");
add('swifthealer', 'Guaritore rapido', 'Swift Healer', 'Medicina da campo è gratuita; le tue cure aggiungono i gradi in Medicina.', 'med2');
add('ongoingcare', 'Cure continuative', 'Ongoing Care', 'Competenza Cura della salute mentale. Durante un riposo, Medicina CD 10: rimuovi una condizione da lesione.', 'lor3', { gives: ['Cura della salute mentale'] });
add('emotional', 'Intelligenza emotiva', 'Emotional Intelligence', "Competenza Diagnosi e un'abilità in più da Erudizione, anche spirituale.", '', { gives: ['Diagnosi'], erud: ['int-wil-awa-pre'] });
add('appliedmed', 'Medicina applicata', 'Applied Medicine', 'Le tue cure aggiungono i gradi in Sapienza.', 'lor2');
add('resuscitation', 'Rianimazione', 'Resuscitation', '3 focus con Medicina da campo: rianimi un Privo di sensi o morto da poco.', 'med3');

// ---- Guerriero ----------------------------------------------------------
add('kata', 'Kata allenati', 'Practiced Kata', 'Posizioni anche in conversazioni e imprese; inizi le scene in Posizione vigile.');
add('iron', 'Posizione del ferro', 'Ironstance', 'Vantaggio a Intuizione; se sfiorato o mancato, Colpo reattivo.', 'ath2');
add('vine', 'Posizione della vite', 'Vinestance', 'Difese fisica e cognitiva +1; reazione per far perdere 1d4 focus e spingere l\'attaccante.', 'ath3');
add('flame', 'Posizione della fiamma', 'Flamestance', 'Vantaggio a Intimidazione; contro un solo nemico, azione extra per attaccare o Ottenere vantaggio.', 'inti1');
add('signature', 'Arma prediletta', 'Signature Weapon', 'Competenza in un\'arma; scegli una tua competenza d\'arma: Opportunità +1.', '', { choose: ['weapon'] });
add('feint', 'Finta', 'Feinting Strike', '2 focus: attacco contro dif. cognitiva; il bersaglio perde reazione e focus pari ai gradi in Intimidazione.', 'inti2');
add('witsend', "Perdere il senno", "Wit's End", '1 focus: muovi e attacchi un bersaglio a 0 focus: ignora deviazione, +4d6 danni.', 'inti3');
add('shardtrain', 'Addestramento alle Strati', 'Shard Training', 'Competenza Stratopiastra e Stratolama, Arco grande o Martello da guerra; Stratopiastra +2 cariche.', '', { gives: ['Stratopiastra'], choose: ['shard'], gm: 'serve accesso a Stratolama e Stratopiastra' });
add('wind', 'Posizione del vento', 'Windstance', 'Vantaggio ad Acrobazia; contro più nemici, azione gratuita per Disimpegnarti o attaccare.', 'perc1');
add('shatter', 'Colpo frantumante', 'Shattering Blow', 'Colpendo in mischia, 2 focus: togli 1 carica all\'armatura e spingi di 1,5 m.', 'perc2');
add('parry', 'Parata precisa', 'Precise Parry', 'Reazione, 1 focus: tenti di trasformare un colpo in mischia in uno sfioramento.', 'perc3');
add('stone', 'Posizione della pietra', 'Stonestance', 'Deviazione +1; i nemici in portata spendono un\'azione in più per attaccare i tuoi alleati.');
add('blood', 'Posizione del sangue', 'Bloodstance', 'Opportunità +2 per attacchi e prove fisiche, ma tutte le difese -2.', 'ath2');
add('meteoric', 'Balzo meteorico', 'Meteoric Leap', '2 focus: balzo e attacco senz\'armi su più bersagli con danni doppi.', 'ath3');
add('cautious', 'Avanzata cauta', 'Cautious Advance', 'Azione (2): muovi metà velocità ignorando terreno difficile, poi Difesa o Ottenere vantaggio.', 'dis1');
add('defensive', 'Posizione difensiva', 'Defensive Position', 'La Difesa impone due svantaggi agli attacchi; gli alleati possono ripararsi dietro il tuo scudo.', 'ath2');
add('drills', 'Esercitazioni di formazione', 'Formation Drills', 'Gli alleati entro 3 m che si difendono ottengono Posizione difensiva.', 'dis2');
add('wary', 'Guardingo', 'Wary', 'Con focus non puoi essere Sorpreso; le perdite involontarie di focus calano dei gradi in Disciplina.', 'dis3');
add('devastating', 'Colpo devastante', 'Devastating Blow', 'Azione (2): attacco in mischia con 2d8 danni extra.', 'ath3');

// ---- Cantori ------------------------------------------------------------
add('changeform', 'Cambiare forma', 'Change Form', 'Durante una tempesta legate uno spren e assumete una delle forme note.');
add('finesse', 'Forme della finezza', 'Forms of Finesse', 'Sblocca forma artistica e forma agile.', '', { forms: ['art', 'nimble'] });
add('wisdom', 'Forme della saggezza', 'Forms of Wisdom', 'Sblocca forma meditativa e forma erudita.', '', { forms: ['meditation', 'scholar'] });
add('resolve', 'Forme della risolutezza', 'Forms of Resolve', 'Sblocca forma da guerra e forma da lavoro.', '', { forms: ['war', 'work'] });
add('ambitious', 'Mente ambiziosa', 'Ambitious Mind', 'Difesa cognitiva +2. Potete legare un Vuotospren, con una prova di Disciplina CD 15 al giorno.', 'dis3', { def: { cog: 2 } });
add('destruction', 'Forme della distruzione', 'Forms of Destruction', 'Sblocca forma funesta e forma della tempesta.', '', { forms: ['dire', 'storm'] });
add('expansion', "Forme dell'espansione", 'Forms of Expansion', 'Sblocca forma ambasciatrice e forma messaggera.', '', { forms: ['envoy', 'relay'] });
add('mystery', 'Forme del mistero', 'Forms of Mystery', 'Sblocca forma della decadenza e forma della notte.', '', { forms: ['decay', 'night'] });

// ---- Ordini Radiosi -------------------------------------------------------
export const SURGES = {
  abrasion: ['Abrasione', 'Abrasion', 'spd'], adhesion: ['Adesione', 'Adhesion', 'pre'],
  cohesion: ['Coesione', 'Cohesion', 'wil'], division: ['Divisione', 'Division', 'int'],
  gravitation: ['Gravitazione', 'Gravitation', 'awa'], illumination: ['Illuminazione', 'Illumination', 'pre'],
  progression: ['Progressione', 'Progression', 'awa'], tension: ['Tensione', 'Tension', 'str'],
  transformation: ['Trasformazione', 'Transformation', 'wil'], transportation: ['Trasporto', 'Transportation', 'int'],
};

// [nome, inglese, spren, Flussi]
export const ORDERS = {
  windrunner: ['Corridore del Vento', 'Windrunner', 'Onorespren', ['adhesion', 'gravitation']],
  skybreaker: ['Rompicielo', 'Skybreaker', 'Altospren', ['gravitation', 'division']],
  dustbringer: ['Portatore di Polvere', 'Dustbringer', 'Cenerespren', ['division', 'abrasion']],
  edgedancer: ['Danzatore del Filo', 'Edgedancer', 'Spren della coltivazione', ['abrasion', 'progression']],
  truthwatcher: ['Osservatore della Verità', 'Truthwatcher', 'Nebbiaspren', ['progression', 'illumination']],
  lightweaver: ['Tessiluce', 'Lightweaver', 'Criptico', ['illumination', 'transformation']],
  elsecaller: ["Evocatore dell'Altrove", 'Elsecaller', 'Inchiostrospren', ['transformation', 'transportation']],
  willshaper: ['Plasmavolontà', 'Willshaper', 'Lucespren', ['transportation', 'cohesion']],
  stoneward: ['Guardiano della Pietra', 'Stoneward', 'Vettaspren', ['cohesion', 'tension']],
};

for (const [id, [name, en, spren, surges]] of Object.entries(ORDERS)) {
  const skills = surges.map(s => SURGES[s][0]).join(' e ');
  add(`first_${id}`, `Primo Ideale (${name})`, `First Ideal (${en})`,
    `Legame con ${spren}: Investitura; azioni Inalare Folgoluce, Potenziare (1 Inv.: Forza e Destrezza +1) e Rigenerare (1 Inv.: 1d6 + rango). Pronunciato l'Ideale: ${skills}.`,
    'lvl2', { order: id });
  add(`second_${id}`, `Secondo Ideale (${name})`, `Second Ideal (${en})`,
    'Obiettivo "Secondo Ideale". Completato: diventi Potenziato e Potenziare è gratuito, senza Investitura.', 'lvl4 ideal1');
  add(`third_${id}`, `Terzo Ideale (${name})`, `Third Ideal (${en})`,
    'Obiettivo "Terzo Ideale". Completato: lo spren può manifestarsi come Stratolama Radiosa.', 'lvl8 ideal2');
  add(`fourth_${id}`, `Quarto Ideale (${name})`, `Fourth Ideal (${en})`,
    'Obiettivo "Quarto Ideale". Completato: puoi manifestare la Stratopiastra Radiosa.', 'lvl13 ideal3');
  add(`squire_${id}`, `Prendere un Apprendista (${name})`, `Take Squire (${en})`,
    'Scegli Apprendisti non Radiosi a cui concedere uno o entrambi i Flussi.', 'ideal3');
}
add('deepbond', 'Legame profondo', 'Deepened Bond', 'Portata del legame 30 m; dare un compito allo spren costa 1 focus in meno.', 'ideal3');
add('invested', 'Investito', 'Invested', 'Investitura massima aumentata del tuo rango.', '', { investTier: true });
add('woundregen', 'Rigenerazione delle ferite', 'Wound Regeneration', 'Rigenerando: 2 Investitura curano una lesione temporanea, 3 una permanente.');
add('duststorm', 'Tempesta di polvere', 'Searing Dust Storm', 'Muovendoti sollevi una nube di polvere (Investitura); i nemici dentro subiscono danni pari ai gradi in Disciplina.', 'ideal1');
add('grace', 'Grazia del Danzatore', "Edgedancer's Grace", 'Con Investitura, reazione in più per Evitare il pericolo o Schivare senza focus.', 'abrasion2 progression2 ideal1');
add('perspicacity', "Perspicacia dell'Evocatore", "Elsecaller's Perspicacity", 'Con Investitura, vantaggio a reazioni, Deduzione e sguardi tra i reami.', 'transformation2 transportation2 ideal1');
add('physillusion', 'Illusione fisica', 'Physical Illusion', 'Crei con Investitura un\'illusione solida che combatte con la tua Illuminazione.', 'ideal4');
add('soaring', 'Distruzione dall\'alto', 'Soaring Destruction', 'Dopo un movimento con Legatura di Base, 1 focus: un\'azione per Divisione.', 'ideal1');
add('teamwork', 'Lavoro di squadra coeso', 'Cohesive Teamwork', 'Ottenendo vantaggio con Investitura, anche un alleato lo riceve; non puoi essere spostato né reso Prono.', 'cohesion2 tension2 ideal1');
add('spiritheal', 'Guarigione spirituale', 'Spiritual Healing', '2 Investitura: invece di curare salute, ridai metà di quel valore in focus.', 'illumination2 progression2 ideal1');
add('spiritcohesion', 'Coesione spirituale', 'Spiritual Cohesion', 'Alleati (max il tuo Ideale) diventano Determinati; con Opportunità difese mentali +2.', 'ideal1');
add('reverselash', 'Legatura inversa', 'Reverse Lashing', 'Con Adesione infondi un bersaglio che attira un tipo di oggetti.', 'ideal1');

// ---- Illuminati (variante degli Osservatori della Verità) ----------------
add('futuresight', 'Visione del futuro', 'Future Sight', 'Chiedi al GM una visione del futuro; se va interpretata, prova di Deduzione.', 'ideal0', { gm: 'serve un nebbiaspren Illuminato' });
add('glimpse', 'Scorcio sul futuro', 'Glimpse the Future', '1 o più Investitura: ritiri altrettanti dadi di una tua prova.', 'ideal1');
add('searchpast', 'Scrutare il passato', 'Search the Past', 'Prova di Sapienza: visione di 10 minuti di un evento passato.', 'ideal1');
add('alterfortune', 'Alterare la sorte', 'Alter Fortune', 'Pre-tiri d20 (1 + rango) con cui sostituire tiri di nemici e alleati.');
add('visionvoid', 'Vuoto nella visione', 'Vision Void', 'Tu e gli alleati vicini siete immuni agli effetti nemici che ritirano dadi.');

// ---- Flussi ---------------------------------------------------------------
add('frictionless', 'Moto senza attrito', 'Frictionless Motion', 'Infuso di Abrasione: movimento +3 m, ignori Rallentato.', 'ideal1');
add('skating', 'Pattinata aggraziata', 'Graceful Skating', 'Pattinando non sei costretto alla linea retta.');
add('slippery', 'Bersaglio scivoloso', 'Slippery Target', 'Infuso di Abrasione non puoi essere sfiorato; Colpi reattivi contro di te con svantaggio.');
add('slick', 'Combattente sfuggente', 'Slick Combatant', 'Puoi interrompere il movimento con altre azioni; danni extra negli attacchi in movimento.');
add('reverseabr', 'Abrasione inversa', 'Reverse Abrasion', 'Aumenti l\'attrito di oggetti o aree: annulli il terreno difficile.', 'ideal1');
add('reclamation', 'Recupero di Folgoluce', 'Stormlight Reclamation', 'Termini le tue infusioni e recuperi l\'Investitura rimasta.', 'ideal1');
add('distantsurge', 'Flussi a distanza', 'Distant Surgebinding', 'Usi Flussi e talenti come se avessi portata 6 m.');
add('smooth', 'Scivolare con stile', 'Smooth Operator', 'Con Investitura sei sempre infuso di Abrasione; Pattinare costa 1 focus in meno.');
add('bindstrike', 'Colpo legante', 'Binding Strike', 'Puoi usare Adesione quando colpisci.', 'ideal1');
add('bindshot', 'Tiro legante', 'Binding Shot', 'Usi Colpo legante anche con attacchi a distanza.');
add('adhtrap', 'Trappola adesiva', 'Adhesive Trap', 'Infondi superfici: chi le tocca vi resta Legato.');
add('extadhesion', 'Adesione prolungata', 'Extended Adhesion', 'Le Legature Totali consumano 1 Investitura ogni (gradi) round.');
add('livingadh', 'Adesione vivente', 'Living Adhesion', 'Adesione sui personaggi: legati a qualcosa di grande sono Trattenuti.');
add('superiorbond', 'Vincolo superiore', 'Superior Bond', 'Mantieni automaticamente le Legature su chi ha Forza non oltre i tuoi gradi.');
add('stonespear', 'Lancia di pietra', 'Stone Spear', '1 Investitura: attacco a distanza (18 m) con Coesione, 2d4 impatto.', 'ideal1');
add('sinkhole', 'Voragine', 'Sinkhole', '1 Investitura: Coesione contro dif. cognitiva; i bersagli sprofondano Immobilizzati.');
add('throughstone', 'Attraverso la pietra', 'Through the Stone', 'Usi Flussi e talenti come se avessi portata 6 m.');
add('unbound', 'Coesione sconfinata', 'Unbound Cohesion', 'Coesione su qualsiasi solido non vivo né Investito.', 'cohesion4');
add('stonememory', 'Memorie della pietra', 'Memories of Stone', '1 Investitura: comunichi con la pietra che tocchi.', 'ideal1');
add('tunneling', 'Scavare gallerie', 'Tunneling', '1 Investitura: attraversi la pietra lasciando un tunnel.');
add('truestone', 'Vera litoplastia', 'True Stoneshaping', 'Modelli la pietra in modo complesso senza azioni o tempo extra.', 'cohesion2');
add('flowearth', 'Terra fluente', 'Flowing Earth', 'Dopo Coesione ti spingi fino a 1,5 m × gradi modellando la pietra.');
add('decaybody', 'Decadimento corporeo', 'Bodily Decay', 'Colpendo con Divisione, con Opportunità infliggi una lesione.', 'ideal1');
add('igniting', 'Divisione incendiaria', 'Igniting Division', 'Investitura: incendi lo spazio del bersaglio (danni continui = mod. Divisione).');
add('goutflame', 'Getto di fiamma', 'Gout of Flame', '3 Investitura: attacco ad area con Divisione.');
add('devdivision', 'Divisione devastante', 'Devastating Division', 'Un dado di danno in più con Divisione.');
add('eroding', 'Fuga erosiva', 'Eroding Escape', 'Investitura: termini effetti che ti Trattengono o Immobilizzano.', 'ideal1');
add('sparksend', 'Inviare scintille', 'Spark Sending', 'Con una superficie solida fino al bersaglio usi Divisione a 6 m.');
add('inescapable', 'Scintilla inevitabile', 'Inescapable Spark', 'Inviare scintille arriva alla portata del legame e non può essere parato.');
add('entropy', 'Entropia scatenata', 'Unleashed Entropy', "Divisione costa un'azione in meno.");
add('flyingace', 'Asso del volo', 'Flying Ace', 'Voli alla velocità di gravitazione, che sale a 12 m; 1 focus per attaccare in volo.', 'ideal1');
add('stableflight', 'Volo stabile', 'Stable Flight', 'In volo niente svantaggio agli attacchi a distanza.');
add('groupflight', 'Volo di gruppo', 'Group Flight', 'Fuori dal combattimento porti in volo altri (max gradi) senza Investitura extra.');
add('squadron', 'Squadriglia aerea', 'Aerial Squadron', 'Volo di gruppo anche in combattimento.', 'gravitation3');
add('gravslam', 'Schianto gravitazionale', 'Gravitational Slam', 'Lanci un bersaglio contro una superficie: 1d4 impatto ogni 3 m.', 'ideal1');
add('multilash', 'Legature multiple', 'Multiple Lashings', 'Infondi Investitura extra per prolungare la Legatura su un bersaglio riluttante.');
add('lashshot', 'Tiro legato', 'Lashing Shot', 'Scagli un oggetto: attacco a distanza con Gravitazione, 2d4 impatto.');
add('skymaster', 'Signore dei cieli', 'Master of the Skies', 'Con Investitura sei sempre infuso di Gravitazione.');
add('illusion', 'Illusione distraente', 'Distracting Illusion', '1 Investitura: illusione; attacchi con svantaggio finché uno non manca.', 'ideal1');
add('flash', 'Lampo disorientante', 'Disorienting Flash', '1 Investitura: Illuminazione contro dif. cognitiva in area, Disorientati.');
add('spiritillum', 'Illuminazione spirituale', 'Spiritual Illumination', '2 Investitura: un alleato è Determinato e Concentrato.');
add('painfultruth', 'Dolorosa verità', 'Painful Truth', '2 Investitura: Illuminazione contro dif. spirituale; Rallentato e costretto ad allontanarsi.');
add('lingering', 'Tessiture persistenti', 'Lingering Lightweavings', "Infondi un'illusione in una sfera, che si muove con essa.", 'ideal1');
add('multiweave', 'Tessitura molteplice', 'Multiplicative Lightweaving', 'Illusioni extra (max gradi) senza Investitura aggiuntiva.');
add('endless', 'Illusioni infinite', 'Endless Illusions', 'Mantieni illusioni indefinitamente entro la portata del legame.');
add('injuryregrow', 'Ricrescita delle lesioni', 'Injury Regrowth', '2 Investitura curano una lesione temporanea, 3 una permanente.', 'ideal1');
add('swiftregen', 'Rigenerazione rapida', 'Swift Regeneration', 'Rigenerando recuperi 1d6 + mod. Progressione.', 'progression2');
add('extregrowth', 'Ricrescita prolungata', 'Extended Regrowth', 'Le infusioni di Ricrescita consumano 1 Investitura ogni (gradi) round.');
add('brink', "Dall'orlo", 'From the Brink', '3 Investitura: riporti in vita chi è morto da meno di un minuto.', 'progression3');
add('explosive', 'Crescita esplosiva', 'Explosive Growth', '1 Investitura: piante in area, attacco con Progressione, 2d4.', 'ideal1');
add('overgrowth', 'Sovraccrescita', 'Overgrowth', 'Progressione CD 15: una pianta cresce oltre i limiti della specie.');
add('reliable', 'Progressione affidabile', 'Reliable Progression', 'I dadi di Progressione valgono i tuoi gradi.', 'progression2');
add('fontlife', 'Fonte di vita', 'Font of Life', "Progressione e i suoi talenti costano un'azione in meno.");
add('tensionparry', 'Parata di tensione', 'Tension Parry', 'Reazione: infondi i vestiti, difesa fisica +2.', 'ideal1');
add('rigged', 'Arma tesa', 'Rigged Weaponry', '1 Investitura: portata dell\'arma +3 m; con Opportunità infondi un oggetto del bersaglio.');
add('clothmastery', 'Maestria del tessuto', 'Cloth Mastery', 'Crei all\'istante oggetti complessi con Tensione.', 'tension2');
add('finecontrol', 'Controllo fine', 'Fine Control', 'Animi un oggetto infuso che si muove, lavora e attacca.');
add('exttension', 'Tensione prolungata', 'Extended Tension', 'Le infusioni consumano 1 Investitura ogni (gradi) round.');
add('surfacetension', 'Tensione superficiale', 'Surface Tension', 'Cammini sui liquidi.');
add('clothsmith', 'Forgiatore di stoffe', 'Clothsmith', 'Difesa indurita +4 invece di +2; armi create con un d4 extra.');
add('soulcastdef', 'Difesa trasmutativa', 'Soulcast Defense', '1 Investitura: tenti di trasmutare un proiettile in arrivo.', 'ideal1');
add('soulcastparry', 'Parata trasmutativa', 'Soulcast Parry', 'Difesa trasmutativa anche contro armi da mischia.');
add('persistent', 'Trasformazione persistente', 'Persistent Transformation', 'Su oggetti inanimati CD massima 15; puoi ritentare.', 'transformation2');
add('livingsoul', 'Trasmutazione vivente', 'Living Soulcasting', '1 Investitura: attacco su organismo vivente, 3d4 spirituali.', 'ideal1');
add('bloodcast', 'Trasmutare il sangue', 'Bloodcasting', '1 Investitura, CD 15: rimuovi veleni e abbrevi una lesione.');
add('flamecast', 'Trasmutare in fiamma', 'Flamecasting', 'Puoi trasmutare in fiamma e attaccare (2d4 energia).');
add('expansive', 'Trasmutatore esteso', 'Expansive Transmuter', 'Trasmutare materia inanimata costa 2 Investitura in meno.');
add('farsight', 'Vista cognitiva', 'Cognitive Farsight', 'Scorgi cose nel Reame Cognitivo e ti orienti.', 'ideal1');
add('cogvision', 'Visione cognitiva', 'Cognitive Vision', 'Guardando il Reame Cognitivo leggi intenzioni e ambiente.');
add('sharedtransport', 'Trasporto condiviso', 'Shared Transportation', 'Porti con te altri personaggi spendendo Investitura.', 'transportation4');
add('elsegate', 'Portale per l\'Altrove', 'Elsegate', 'Trasporti fino a 10 compagni a un Passapremessa o perpendicolarità visitati.', 'ideal4');
add('realmevasion', 'Elusione tra i reami', 'Realmic Evasion', 'Reazione, 1 Investitura: tenti di evitare un attacco.', 'ideal2');
add('realmstep', 'Passo tra i reami', 'Realmic Step', 'CD 15, 2 Investitura: ti trasporti entro la portata del legame.');
add('elsecalling', "Evocazione dell'Altrove", 'Elsecalling', 'Passi tra Reame Fisico e Cognitivo.', 'ideal3');
add('realmwalker', 'Viandante dei reami', 'Realmwalker', 'Le prove di Trasporto per i talenti riescono automaticamente.');

// ---- Alberi: talento -> predecessori (basta uno; '' = radice dell'albero) --
const tree = spec => spec.split(' ').map(s => {
  const [id, parents = ''] = s.split(':');
  return [id, parents ? parents.split('|') : []];
});

export const SURGE_TREES = {
  abrasion: tree('frictionless skating:frictionless slippery:skating slick:slippery reverseabr reclamation:reverseabr distantsurge:reverseabr smooth:distantsurge|slippery'),
  adhesion: tree('reclamation distantsurge:reclamation extadhesion:distantsurge livingadh:extadhesion bindstrike bindshot:bindstrike adhtrap:bindshot superiorbond:adhtrap|extadhesion'),
  cohesion: tree('stonespear sinkhole:stonespear throughstone:sinkhole unbound:throughstone stonememory tunneling:sinkhole truestone:tunneling flowearth:truestone'),
  division: tree('decaybody igniting:decaybody goutflame:igniting devdivision:goutflame eroding sparksend:decaybody|eroding inescapable:sparksend entropy:sparksend|goutflame'),
  gravitation: tree('flyingace stableflight:flyingace groupflight:stableflight squadron:groupflight gravslam multilash:gravslam lashshot:gravslam skymaster:groupflight|lashshot'),
  illumination: tree('illusion flash:illusion spiritillum:flash painfultruth:spiritillum lingering reclamation:illusion multiweave:reclamation endless:multiweave|spiritillum'),
  progression: tree('injuryregrow swiftregen:injuryregrow extregrowth:swiftregen brink:extregrowth explosive overgrowth:explosive reliable:overgrowth fontlife:extregrowth|reliable'),
  tension: tree('tensionparry rigged:tensionparry clothmastery:rigged finecontrol:clothmastery reclamation exttension:reclamation surfacetension:exttension clothsmith:clothmastery|surfacetension'),
  transformation: tree('soulcastdef soulcastparry:soulcastdef distantsurge:soulcastparry persistent:distantsurge livingsoul bloodcast:livingsoul flamecast:soulcastparry expansive:flamecast'),
  transportation: tree('farsight cogvision:farsight sharedtransport:cogvision elsegate:sharedtransport realmevasion realmstep:realmevasion elsecalling:realmstep realmwalker:elsecalling'),
};

const bond = (order, unique) => tree([
  `second_${order}`, `third_${order}:second_${order}`, `fourth_${order}:third_${order}`,
  `deepbond:third_${order}`, `squire_${order}:third_${order}`,
  ...(unique ? [unique, `invested:${unique}`] : ['invested']),
  'woundregen:invested',
  ...(order === 'lightweaver' ? ['physillusion:woundregen'] : []),
].join(' '));

export const BOND_TREES = {
  windrunner: bond('windrunner', 'reverselash'), skybreaker: bond('skybreaker', 'soaring'),
  dustbringer: bond('dustbringer', 'duststorm'), edgedancer: bond('edgedancer', 'grace'),
  truthwatcher: bond('truthwatcher', 'spiritheal'), lightweaver: bond('lightweaver'),
  elsecaller: bond('elsecaller', 'perspicacity'), willshaper: bond('willshaper', 'spiritcohesion'),
  stoneward: bond('stoneward', 'teamwork'),
};

export const HEROIC_TREES = {
  agent: {
    Investigatore: tree('watchful quickanalysis:watchful gatherevidence:quickanalysis sleuth:hardy gettalking baleful:gettalking hardy:baleful closecase:hardy'),
    Spia: tree('sureoutcome collected:sureoutcome subtletakedown:coverstory mercurial:subtletakedown plausible coverstory:plausible mighty:coverstory highsociety:coverstory'),
    Ladro: tree('risky doubledown:risky underworld:doubledown fasttalker:doubledown cheapshot surefooted:cheapshot shadowstep:surefooted trickster:surefooted'),
  },
  envoy: {
    Diplomatico: tree('steadfast withering:steadfast calmappeal:withering peaceful:calmappeal collected welldressed:steadfast highsociety:welldressed oratory:highsociety'),
    Fedele: tree('garb devoted:garb stalwart:devoted sagecounsel:stalwart galvanize composed:galvanize motivation:galvanize zeal:motivation|stalwart'),
    Mentore: tree('soundadvice patience:soundadvice confidence:patience foresight:confidence practdemo mighty:practdemo oration:mighty rallyshout:oration'),
  },
  hunter: {
    Arciere: tree('tagging sharpeye:tagging exploit:sharpeye salvo:hardy combattraining steadyaim:combattraining backstep:steadyaim hardy:steadyaim'),
    Assassino: tree('startling fatalthrust:startling killingedge shadowing:killingedge coldeyes:shadowing mighty:coldeyes swiftstrikes:coldeyes sidestep:shadowing'),
    Battitore: tree('deadlytrap trapper:deadlytrap surefooted:trapper huntersedge:trapper animalbond protectivebond:animalbond feral:protectivebond packhunt:protectivebond'),
  },
  leader: {
    Campione: tree('coordination imposing:coordination mighty:imposing resilient:resolute valiant hardy:valiant resolute:hardy demonstrative:resolute'),
    Ufficiale: tree('composed supplied:composed march:confident assault:authority fray garb:fray confident:garb authority:confident'),
    Politico: tree('cutthroat rumor:cutthroat baleful:rumor shrewd:rumor deception:shrewd ploy welldressed:rumor atodds:baleful'),
  },
  scholar: {
    Artifabbro: tree('engineer deepstudy:engineer handiwork:engineer tinkering:handiwork prized inventive:prized overcharge:prized overwhelm:tinkering'),
    Stratega: tree('strategize composed:strategize contemplation:composed contingency:composed mindbody knowmoment:mindbody keeninsight:contemplation turningpoint:contingency'),
    Chirurgo: tree('fieldmed anatomy:fieldmed swifthealer:fieldmed ongoingcare:swifthealer emotional collected:emotional appliedmed:collected resuscitation:swifthealer'),
  },
  warrior: {
    Duellante: tree('kata iron:kata surefooted:iron vine:feint flame signature:flame feint:flame witsend:feint'),
    'Portatore di Strati': tree('shardtrain wind:shardtrain shatter:wind parry:shatter stone mighty:stone blood:mighty|shardtrain meteoric:blood'),
    Soldato: tree('cautious defensive:cautious drills:defensive wary:defensive combattraining devastating:combattraining hardy:combattraining swiftstrikes:hardy'),
  },
};

export const SINGER_TREE = tree('finesse resolve wisdom ambitious:finesse|resolve|wisdom destruction:ambitious expansion:ambitious mystery:ambitious');
export const ENLIGHTENED_TREE = tree('glimpse:futuresight searchpast:futuresight alterfortune:glimpse visionvoid:glimpse|searchpast');
