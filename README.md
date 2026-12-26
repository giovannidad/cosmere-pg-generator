# Generatore di schede — Cosmere GdR

PWA per creare personaggi dal livello 1 al 20, Cavalieri Radiosi compresi, ed esportare la scheda in PDF compilabile.

**Aprila qui: <https://giovannidad.github.io/cosmere-pg-generator/>**

Progetto amatoriale non ufficiale, non affiliato né approvato da Dragonsteel, Brotherwise Games o Raven Distribution.
Cosmere, Roshar e i relativi nomi appartengono ai rispettivi titolari.

## Cosa fa

- Creazione guidata o casuale, con talenti e prerequisiti controllati.
- Alberi dei talenti in elenco oppure in vista grafica.
- Guida e numero di versione nel menu ☰.
- Due schede PDF: in stile fantasy (grafica originale) oppure quella ufficiale, che selezioni dal tuo dispositivo.
- Esportazione e importazione dei personaggi (`.cosmere.json`).
- Funziona offline; all'avvio cerca aggiornamenti, li installa e si ricarica.

## Installarla sul telefono

- **iPhone (Safari):** Condividi → Aggiungi alla schermata Home.
- **Android (Chrome):** menu ⋮ → Installa app.

## Sviluppo

```bash
python3 -m http.server 8765 --directory app
```

Ogni push su `main` pubblica la cartella `app/` con GitHub Pages.

## Copyright

Manuale e scheda ufficiale non sono inclusi nel repository (`assets/` e `app/sheet.pdf` sono esclusi).
`app/data.js` e `app/talents.js` contengono riassunti brevi e traduzioni non ufficiali delle regole:
per i dettagli serve il manuale. [pdf-lib](https://pdf-lib.js.org) è distribuita con licenza MIT.

## File

| File | Contenuto |
|---|---|
| `app/data.js` | Cammini, culture, forme, equipaggiamento (traduzioni non ufficiali) |
| `app/talents.js` | Talenti, alberi, ordini Radiosi e Flussi |
| `app/rules.js` | Creazione, avanzamento, prerequisiti, valori derivati, personaggio casuale |
| `app/pdf.js` | Posizione dei campi sulla scheda |
| `app/graph.js` | Disposizione degli alberi nella vista grafica |
| `app/version.js` | Numero di versione, assegnato alla pubblicazione (`1.<numero di commit>`) |
| `app/epic.js` | Grafica della scheda in stile fantasy |
| `app/update.js`, `app/sw.js` | Avvio, aggiornamenti e uso offline |
| `app/app.js` | Interfaccia |

## Marchi

Cosmere® e il relativo logo appartengono ai rispettivi titolari. Sono usati qui da un progetto amatoriale non ufficiale, senza alcuna affiliazione. La spada è un disegno originale.
