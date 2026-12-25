'use strict';
// Dati di creazione (livello 1) ricavati dal manuale base inglese.
// Traduzioni italiane non ufficiali; riassunti brevi in parole proprie.

export const ATTRS = [
  ['str', 'Forza'], ['spd', 'Destrezza'], ['int', 'Intelligenza'],
  ['wil', 'Volontà'], ['awa', 'Consapevolezza'], ['pre', 'Carisma'],
];
export const ATTR_ABBR = { str: 'FOR', spd: 'DES', int: 'INT', wil: 'VOL', awa: 'CON', pre: 'CAR' };

// Ordine = righe della scheda, per colonna.
export const SKILLS = [
  ['agi', 'Acrobazia', 'spd'], ['hea', 'Armi pesanti', 'str'], ['lig', 'Armi leggere', 'spd'],
  ['ath', 'Atletica', 'str'], ['ste', 'Furtività', 'spd'], ['thi', 'Manolesta', 'spd'],
  ['cra', 'Creazione', 'int'], ['ded', 'Deduzione', 'int'], ['dis', 'Disciplina', 'wil'],
  ['inti', 'Intimidazione', 'wil'], ['med', 'Medicina', 'int'], ['lor', 'Sapienza', 'int'],
  ['lea', 'Autorità', 'pre'], ['dec', 'Inganno', 'pre'], ['ins', 'Intuizione', 'awa'],
  ['perc', 'Percezione', 'awa'], ['pers', 'Persuasione', 'pre'], ['sur', 'Sopravvivenza', 'awa'],
];

export const ANCESTRIES = {
  human: { name: 'Umano', en: 'Human', desc: 'Un talento bonus da un cammino eroico.' },
  singer: { name: 'Cantore', en: 'Singer', desc: 'Cambiare forma e un talento delle forme.' },
};

const c = (id, name, names) => ({ id, name, names: names.split(', ') });
export const CULTURES = [
  c('alethi', 'Alethi', 'Adelar, Arin, Dannic, Elhamir, Ersha, Hilar, Janar, Kalith, Lanerin, Marith, Nar, Ravir, Rilin, Selith, Taren, Tel, Valerin, Varda, Yaladir, Zalith'),
  c('azish', 'Azish', 'Adebazik, Arnok, Baxtol, Chivik, Dalwa, Etosha, Falkir, Ganxir, Hauzir, Jirana, Koxi, Kunde, Maliq, Nineka, Raukir, Sigwir, Tama, Tigzir, Uju, Wolu, Yemzil'),
  c('herdazian', 'Herdaziana', 'Aloro, Dunal, Duro, Erona, Hanol, Jonio, Kunor, Lurio, Luron, Palor, Pinola, Polino, Relio, Sulio, Torona, Yorino'),
  c('iriali', 'Iriali', 'Byrle, Drin, Ilori, Imral, Jyste, Lalys, Lyre, Lysna, Myi, Rallin, Rellis, Ryli, Syderim, Palir, Ynne'),
  c('kharbranthian', 'Kharbranthiana', 'Arivian, Baranam, Dorval, Harnith, Kintar, Korventh, Larnish, Lervian, Lorvis, Navil, Ovelgian, Sartal, Sarvena, Telvar, Trilam, Zorlinth'),
  c('listener', 'Ascoltatori', 'Bredol, Eldir, Fenral, Gromil, Istarin, Jarnak, Kethan, Koriel, Lurin, Nalim, Nirith, Orlan, Rishai, Saren, Tirith, Urlan, Varem, Welten'),
  c('natan', 'Natan', 'Atarel, Balar, Cetsa, Farlar, Gerem, Linarat, Lortan, Nalina, Nathural, Oranat, Talinan, Tsalar, Tsorem, Valisha, Valten, Xaltor'),
  c('reshi', 'Reshi', 'Ashi, Avand, Calsi, Fashan, Hailor, Ilesh, Isna, Jersa, Lish, Naila, Neshor, Rifta, Sha, Tana, Trin, Vara, Wesh'),
  c('shin', 'Shin', 'Allo-daughter-Zethar, Ethsono-son-Alvo, Geshson-Nar, Lanethen-child-Gemth, Lorseth-sonson-Thalor, Nama-son-Elhlan, Shal-daughter-Xin, Szam-child-Lorn'),
  c('thaylen', 'Thaylen', 'Alstrym, Bnlath, Brekmynv, Bryndal, Calkl, Cazmerk, Creyn, Dvalnm, Elcryn, Klazmn, Mralt, Pradlvk, Tlkry, Uvlost, Ylbedr'),
  c('unkalaki', 'Unkalaki', "Arluno'ratha'tu, Harlun'thaoka, Ina'larataka'noom, Kalorunel'ith, Luau'nun'iel, Tha'enithmonal'toko, Unla'biki'ai'karath, Yamloho'tamai'sinak"),
  c('veden', 'Veden', 'Nan Amallan, Bervash, Asha Cemdon, Dorlivana, Van Elnaha, Lerinda, Nan Qish, Tet Ridvish, Shulla, Varli, Tet Zashu'),
  c('wayfarer', 'Viandante', ''),
];

export const UTILITY_EXP = ['Cura degli animali', 'Creazione di armature', 'Creazione di armi', 'Creazione di equipaggiamento', 'Ingegneria', 'Storia', 'Letteratura', 'Strategia militare', 'Vita militare', 'Religione', 'Equitazione', 'Alta società', 'Moda', 'Diagnosi', 'Malavita'];

// ---- Cammini -------------------------------------------------------------
export const PATHS = {
  agent: { name: 'Agente', en: 'Agent', skill: 'ins', key: 'opportunist', attrs: ['awa', 'spd', 'int'], skills: ['thi', 'ded', 'ste', 'dec'] },
  envoy: { name: 'Emissario', en: 'Envoy', skill: 'dis', key: 'rousing', attrs: ['pre', 'wil', 'awa'], skills: ['pers', 'lea', 'lor', 'ins'] },
  hunter: { name: 'Cacciatore', en: 'Hunter', skill: 'perc', key: 'quarry', attrs: ['awa', 'spd', 'str'], skills: ['lig', 'ste', 'sur', 'agi'] },
  leader: { name: 'Comandante', en: 'Leader', skill: 'lea', key: 'decisive', attrs: ['pre', 'str', 'wil'], skills: ['pers', 'ath', 'dec', 'inti'] },
  scholar: { name: 'Studioso', en: 'Scholar', skill: 'lor', key: 'erudition', attrs: ['int', 'wil', 'awa'], skills: ['cra', 'ded', 'med', 'dis'] },
  warrior: { name: 'Guerriero', en: 'Warrior', skill: 'ath', key: 'vigilant', attrs: ['str', 'spd', 'wil'], skills: ['hea', 'lig', 'inti', 'perc'] },
};

export const CRAFT_EXP = ['Creazione di armature', 'Creazione di equipaggiamento', 'Creazione di armi'];

export const FORMS = {
  dull: { name: 'Forma ottusa', en: 'Dullform', desc: 'Nessun beneficio.' },
  mate: { name: 'Forma dell\'accoppiamento', en: 'Mateform', desc: 'Nessun beneficio.' },
  art: { name: 'Forma artistica', en: 'Artform', desc: 'Consapevolezza +1, competenze Pittura e Musica, vantaggio a Creazione e a intrattenere.', attr: { awa: 1 }, gives: ['Pittura', 'Musica'] },
  nimble: { name: 'Forma agile', en: 'Nimbleform', desc: 'Destrezza +1, focus +2.', attr: { spd: 1 }, focus: 2 },
  meditation: { name: 'Forma meditativa', en: 'Mediationform', desc: 'Carisma +1; Aiutare senza spendere focus.', attr: { pre: 1 } },
  scholar: { name: 'Forma erudita', en: 'Scholarform', desc: 'Intelligenza +1; una competenza e un grado cognitivo temporanei (da assegnare).', attr: { int: 1 } },
  war: { name: 'Forma da guerra', en: 'Warform', desc: 'Forza +1, deviazione +1 (non si somma all\'armatura), grandi salti.', attr: { str: 1 }, deflect: 1 },
  work: { name: 'Forma da lavoro', en: 'Workform', desc: 'Volontà +1; ignori Esausto.', attr: { wil: 1 } },
  dire: { name: 'Forma funesta', en: 'Direform', desc: 'Forza +2, deviazione 2; Colpi reattivi per Afferrare.', attr: { str: 2 }, deflect: 2 },
  storm: { name: 'Forma della tempesta', en: 'Stormform', desc: 'Forza e Destrezza +1, deviazione 1; Scatenare fulmini.', attr: { str: 1, spd: 1 }, deflect: 1 },
  envoy: { name: 'Forma ambasciatrice', en: 'Envoyform', desc: 'Intelligenza e Carisma +1; conosci tutte le lingue.', attr: { int: 1, pre: 1 } },
  relay: { name: 'Forma messaggera', en: 'Relayform', desc: 'Destrezza +2; ignori Rallentato.', attr: { spd: 2 } },
  decay: { name: 'Forma della decadenza', en: 'Decayform', desc: 'Volontà +2; impedisci il recupero di salute o focus.', attr: { wil: 2 } },
  night: { name: 'Forma della notte', en: 'Nightform', desc: 'Consapevolezza e Intelligenza +1, focus +2; scorci sul futuro.', attr: { awa: 1, int: 1 }, focus: 2 },
};

// ---- Equipaggiamento ----------------------------------------------------
const w = (id, name, skill, dmg, range, traits, expert, price) => ({ id, name, skill, dmg, range, traits, expert, price });
export const WEAPONS = [
  w('javelin', 'Giavellotto', 'lig', '1d6 taglio', 'mischia', 'Da lancio 9/36 m', 'Indiretto', 20),
  w('knife', 'Coltello', 'lig', '1d4 taglio', 'mischia', 'Discreta', 'Mano secondaria, da lancio 6/18 m', 8),
  w('mace', 'Mazza', 'lig', '1d6 impatto', 'mischia', '', 'Slancio', 20),
  w('rapier', 'Stocco', 'lig', '1d6 taglio', 'mischia', 'Estrazione rapida', 'Difensiva', 100),
  w('shortspear', 'Lancia corta', 'lig', '1d8 taglio', 'mischia', 'A due mani', 'perde A due mani', 10),
  w('sidesword', 'Spada da lato', 'lig', '1d6 taglio', 'mischia', 'Estrazione rapida', 'Mano secondaria', 40),
  w('staff', 'Bastone', 'lig', '1d6 impatto', 'mischia', 'Discreta, a due mani', 'Difensiva', 1),
  w('shortbow', 'Arco corto', 'lig', '1d6 taglio', '24/96 m', 'A due mani', 'Estrazione rapida', 80),
  w('sling', 'Fionda', 'lig', '1d4 impatto', '9/36 m', 'Discreta', 'Indiretto', 2),
  w('axe', 'Ascia', 'hea', '1d6 taglio', 'mischia', 'Da lancio 6/18 m', 'Mano secondaria', 20),
  w('greatsword', 'Spadone', 'hea', '1d10 taglio', 'mischia', 'A due mani', 'Letale', 200),
  w('hammer', 'Martello', 'hea', '1d10 impatto', 'mischia', 'A due mani', 'Slancio', 40),
  w('longspear', 'Lancia lunga', 'hea', '1d8 taglio', 'mischia +1,5 m', 'A due mani', 'Difensiva', 15),
  w('longsword', 'Spada lunga', 'hea', '1d8 taglio', 'mischia', 'Estrazione rapida, a due mani', 'perde A due mani', 60),
  w('poleaxe', 'Azza', 'hea', '1d10 taglio', 'mischia', 'A due mani', 'mischia +1,5 m', 40),
  w('shield', 'Scudo', 'hea', '1d4 impatto', 'mischia', 'Difensiva', 'Mano secondaria', 10),
  w('crossbow', 'Balestra', 'hea', '1d8 taglio', '30/120 m', 'Carica 1, a due mani', 'Letale', 200),
  w('longbow', 'Arco lungo', 'hea', '1d6 taglio', '45/180 m', 'A due mani', 'Indiretto', 100),
];
export const LIGHT_IDS = WEAPONS.filter(x => x.skill === 'lig').map(x => x.id);

const a = (id, name, deflect, traits, price, cumbersome = 0, presentable = false) => ({ id, name, deflect, traits, price, cumbersome, presentable });
export const ARMORS = [
  a('uniform', 'Uniforme', 0, 'Presentabile', 40, 0, true),
  a('leather', 'Armatura di cuoio', 1, '', 60),
  a('chain', 'Cotta di maglia', 2, 'Ingombrante 3', 80, 3),
  a('breastplate', 'Corazza', 2, 'Ingombrante 3', 120, 3),
  a('halfplate', 'Mezza armatura', 3, 'Ingombrante 4', 400, 4),
  a('fullplate', 'Armatura completa', 4, 'Ingombrante 5', 1600, 5),
];

const ALL = WEAPONS.map(x => x.id);
export const KITS = [
  { id: 'academic', name: 'Accademico', weapons: [['knife', 'sling', 'staff']], armor: ['uniform'], dice: [3, 12], exp: 'Letteratura',
    gear: 'Zaino, abiti comuni, penna e inchiostro, 10 fogli, 3 fiale vuote, blocco di cera, libro di consultazione, 1 dose di veleno debole' },
  { id: 'artisan', name: 'Artigiano', weapons: [['hammer', ...LIGHT_IDS]], armor: ['leather'], dice: [4, 8],
    gear: 'Cassa, abiti comuni, strumenti chirurgici, 5 dosi di antisettico debole, penna e inchiostro, 5 pergamene, 5 candele, acciarino, 3 bottiglie vuote, diapason, strumento musicale, bilancia' },
  { id: 'military', name: 'Militare', weapons: [ALL, ALL], armor: ['uniform', 'chain'], dice: [2, 6],
    gear: 'Zaino, abiti comuni, otre, acciarino, cote, coperta, 10 giorni di razioni' },
  { id: 'courtier', name: 'Cortigiano', weapons: [['sidesword', 'greatsword', 'longsword', 'longbow']], armor: [], dice: [4, 20],
    gear: 'Bottiglia di vino viola, abiti eleganti', connection: 'Sostenuto da un mecenate della tua casata nobiliare.' },
  { id: 'prisoner', name: 'Prigioniero', weapons: [], armor: [], dice: [0, 0],
    gear: 'Manette, abiti laceri', connection: 'Hai attirato uno spren Radioso (scegli il tipo con il GM).' },
  { id: 'underworld', name: 'Malavita', weapons: [LIGHT_IDS, LIGHT_IDS], armor: ['leather'], dice: [1, 20],
    gear: "Zaino, abiti comuni, bottiglia di bianco dei Mangiacorno, piede di porco, grimaldello, 15 m di corda, acciarino, lanterna a olio, fiasca d'olio, 5 giorni di cibo da strada" },
];

export const PURPOSES = ['Salvare gli altri', 'Cercare la verità', 'Superare i propri limiti', 'Trovare legami', 'Cercare giustizia', 'Preservare la vita'];
export const OBSTACLES = ['Profondo rimorso', 'Una paura specifica', 'Rancore', 'Insicurezza', 'Sfiducia negli altri'];
export const GOALS = ['Diventare un nobile', 'Trovare una persona scomparsa', 'Mantenere un giuramento', 'Ripagare un debito di gratitudine', 'Ottenere vendetta'];
export const LOOKS = ['Alto e asciutto, sguardo attento', 'Corporatura robusta, mani callose', 'Capelli raccolti, abiti curati', 'Cicatrice sul volto, voce bassa', 'Minuto e svelto, sorriso facile', 'Portamento rigido, uniforme consunta'];
