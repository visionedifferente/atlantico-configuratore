# atlantico · sito e configuratore

Sito statico (HTML, CSS, JavaScript senza framework) su **https://www.atlantico.visionedifferente.com**:

- **/** la prima pagina: racconto del taccuino, la pagina bianca, le carte;
- **/componi/** il configuratore: si compone il taccuino, si vede il risultato e si prenota. Niente prezzi e niente pagamenti: il prezzo non è deciso.

Readymag (visionedifferente.com) ha solo un link «atlantico» nel menu verso questo sito (decisione del 21/12/2026: tutto in codice).

Italiano in `/` e `/componi/` (con `?lang=it`), inglese in `/en/` e `/en/componi/`. Senza lingua nell'indirizzo il sito si apre in inglese.

**Le pagine `index.html` non si modificano a mano**: le scrive `SITO_2026/strumenti/atlantico.py`, con i testi in `SITO_2026/contenuti/atlantico.json`. I testi del configuratore restano in `js/testi.js`; dopo averli cambiati va rilanciato lo stesso script:

```bash
strumenti/.venv/bin/python strumenti/atlantico.py
```

## Cartelle

| Percorso | Cosa contiene |
|---|---|
| `index.html`, `en/index.html` | La prima pagina, nelle due lingue. |
| `componi/index.html`, `en/componi/index.html` | Il configuratore, nelle due lingue. |
| `archivio/index.html` | Rimando alla prima pagina: l'archivio è in attesa. |
| `css/stile.css` | Colori, caratteri e configuratore. |
| `css/sito.css` | Barra fissa in alto e piede, comuni a tutte le pagine. |
| `css/landing.css` | La landing. |
| `js/sito.js` | Lingua, interruttore `vendita` e menu del telefono. |
| `js/movimento.js` | Movimento della landing: parole che si riordinano nella chiusura, disegni a penna e matita sulle carte. |
| `js/testi.js` | Testi del configuratore, IT/EN. |
| `js/app.js` | Il configuratore. |
| `js/moduli.js`, `css/moduli.css` | Prenotazione e «Dimmi la tua», gli stessi del sito madre. **Non si modificano qui**: li riscrive `SITO_2026/strumenti/moduli_atlantico.py`. |
| `assets/pagine/` | Le pagine in SVG, ricavate dai PDF di stampa. Non si modificano a mano. |
| `assets/immagini/taccuino-*.webp` | I render del taccuino: prima pagina, carte, guida e copertina del configuratore. |
| `assets/immagini/` (il resto) | Doppie pagine e guida ricavate dalle pagine di stampa, per il kit Readymag; sul sito resta `pagina-bianca.svg`. |
| `strumenti/pdf_in_svg.py` | Rigenera `assets/pagine/` da `../01_STAMPA`. |
| `strumenti/kit_immagini.py` | Rigenera `assets/immagini/`. |
| `strumenti/condivisione.py` | Rigenera icona (`assets/icona*`) e la vecchia anteprima `assets/condivisione.png`. Quella in uso è `condivisione.jpg`, dal render. |
| `strumenti/qr.swift` | Genera il QR code vettoriale per la stampa (`assets/qr/`). |
| `sitemap.xml`, `robots.txt` | Mappa del sito per i motori di ricerca; serve dal lancio. |
| `readymag/` | Vecchi blocchi per il Code widget. Non servono più, ma se sono ancora incollati funzionano: portano a `/componi/`. |
| `prove/` | Pagine di prova. Non vanno pubblicate. |

## Aggiornare le pagine dopo una modifica a `genera.py`

1. Rigenera i PDF con `genera.py`, come sempre.
2. Dalla cartella `05_SITO`, lancia:
   ```bash
   python3 strumenti/pdf_in_svg.py
   ```
   ```bash
   python3 strumenti/kit_immagini.py
   ```
3. Pubblica di nuovo il sito.

## Provare in locale

Dalla cartella `05_SITO`, lancia:

```bash
python3 -m http.server 8765 --bind 127.0.0.1
```

Poi apri questi indirizzi nel browser:

- http://127.0.0.1:8765: la landing;
- http://127.0.0.1:8765/componi/: il configuratore;
- http://127.0.0.1:8765/prove/readymag.html: il configuratore dentro riquadri grandi come i Code widget, anche con lo Scale Layout simulato;

## Parametri dell'indirizzo

| Parametro | Effetto |
|---|---|
| `?lang=it` | Italiano. Senza, o con `?lang=en`, si va alle pagine in `/en/`. |
| `/componi/?ricarica=B` / `Y` / `L`, `?archivio=1` | Senza effetto finché `vendita` è `false` in `js/sito.js`. |
| `?taccuino=1` | Arrivo dalla landing: il taccuino incluso (è già il comportamento normale). |
| `?embed=1` | Vecchia modalità Readymag: niente barra né piede, sfondo trasparente. |

Gli indirizzi vecchi (es. `/?embed=1&lang=it`, `/?lang=en`) portano da soli alla pagina giusta.

## Readymag

In Readymag basta un link «atlantico» nel menu di visionedifferente.com verso `https://www.atlantico.visionedifferente.com/` (o `…/?lang=it` per l'italiano).

Se la pagina con il Code widget esiste ancora, si può cancellare. Se resta, continua a funzionare.

## Decisioni da riportare nei file di stampa

- **Lucido senza stampa** (21/12/2026). Il configuratore mostra il lucido come carta nuda. `genera.py` e `quaterno_lucido.pdf` hanno ancora il puntinato sulle facce esterne. Anche la guida, a p. 4, dice «puntinato su una faccia».
- **Staffe metalliche al posto degli elastici** (22/12/2026). I quaterni si fissano al dorso con staffe metalliche costruite su misura. Il sito è aggiornato (senza dire come si sganciano: manca l'informazione), ma `genera.py` e la guida stampata, a p. 4, parlano ancora di elastico.
- **Taccuino solo completo** (22/12/2026). Il configuratore parte dal taccuino base già pieno (dal 24/12/2026) e si prenota solo con 8 quaterni su 8. La carta di un quaterno non si cambia: si toglie e se ne aggiunge un altro.
- **Scritta «atlantico» sul dorso.** È solo una proposta del configuratore e non è ancora nel cliché (`copertina_cliche.pdf`).
- Copertina: la tela del dorso copre 15 mm del piatto e la scritta «atlantico» comincia a 10 mm, quindi le prime lettere finirebbero sulla tela. Da spostare (per esempio a 20 mm) o da stringere la tela.

## Come si sfoglia e si compone

- Si sfoglia il taccuino intero, dalla copertina al retro, con «indietro» e «avanti», le frecce della tastiera, un tocco sulle pagine o strisciando col dito. Le doppie pagine uguali di seguito si vedono una volta sola: `vedute()` in `js/app.js`.
- I quaterni si spostano trascinando la riga (col dito, dalla maniglia a sei punti) oppure con le frecce ↑ ↓, che restano per chi usa la tastiera.

## Pubblicazione

Il sito è ospitato gratis su **GitHub Pages** e risponde all'indirizzo **https://www.atlantico.visionedifferente.com**.

- **Repository:** `visionedifferente/atlantico-configuratore`, pubblico. Il piano gratuito di Pages lo richiede.
- **Esclusi dal repository** (vedi `.gitignore`): `CLAUDE.md` e `prove/`.
- **DNS su GoDaddy:** due record `CNAME`, con nome `www.atlantico` (indirizzo principale, dal 23/12/2026) e `atlantico` (rimanda al primo), entrambi con valore `visionedifferente.github.io`. Servono tutti e due. Non toccare gli altri record.
- **File `CNAME`** nel repository: dice a GitHub quale indirizzo usare. Non va cancellato.
- **File `.nojekyll`:** pubblica i file così come sono, senza trasformazioni.

### Aggiornare il sito

1. Modifica i file, oppure fai fare le modifiche a Claude. Se cambiano file in `css/` o `js/`, aumenta `VERSIONE` in `SITO_2026/strumenti/atlantico.py` e rilancialo: così telefoni e browser scaricano subito la versione nuova invece di quella in memoria.
2. In **GitHub Desktop** compaiono le modifiche. Scrivi una riga di descrizione e premi **Commit to main**.
3. Premi **Push origin**. Dopo uno o due minuti il sito è aggiornato.

### QR code

`assets/qr/atlantico-qr.svg` è vettoriale, nero su bianco, e porta a https://atlantico.visionedifferente.com, che rimanda da solo all'indirizzo con `www`. Si apre in Illustrator o InDesign.

- **Lato minimo consigliato:** 20 mm.
- **Margine:** non ridurre il bordo bianco attorno, sono 4 moduli.

Per rifarlo con un altro indirizzo, lancia:

```bash
swift strumenti/qr.swift "https://…" assets/qr/nome.svg
```

### Al lancio

Togli da `testa()` in `SITO_2026/strumenti/atlantico.py` la riga `<meta name="robots" content="noindex">` e rilancia lo script. Poi segnala il sito a Google con Search Console (proprietà `www.atlantico.visionedifferente.com`) e invia `https://www.atlantico.visionedifferente.com/sitemap.xml`. Per controllare l'anteprima di condivisione, incolla il link in una chat WhatsApp con te stesso.

## Sezioni in attesa

«atlantico in uso», i tre passaggi del cambio e l'archivio torneranno con le foto e i dati. La copia è in `../_ARCHIVIO/2026-12-24_sito_sezioni_in_attesa`.

## Prenotazioni

Per ora si prenota soltanto, senza impegno e senza pagamento. «Prenota» si accende quando il taccuino ha 8 quaterni e apre il modulo con le carte già scelte (per esempio `BBBBYYYL`: B = bianca, Y = gialla, L = lucido, nell'ordine di montaggio). Con il modulo parte tutto verso la funzione su Cloudflare, che scrive in Notion.

Ricariche, archivio e «includi il taccuino» sono nascosti, perché non c'è ancora un modo di prenotarli: sono gli elementi con `data-vendita`. Tornano con `vendita = true` in `js/sito.js`, ma prima va deciso come si vendono. Il vecchio collegamento a Shopify è stato tolto il 24/12/2026: si ritrova nella storia del repository.

## Immagini del taccuino (dal 24/12/2026)

Il titolo «atlantico» si batte a macchina una volta sola, tutto in `css/landing.css`. Le immagini sono render, si rifanno dalla cartella `SITO_2026`:

1. `strumenti/texture_taccuino.py contenuti/taccuino-texture` ricava pagine e scritte dai file di stampa, senza toccarli;
2. `strumenti/taccuino.py` (Blender) disegna le viste: `largo`, `esploso`, `aperto`, `dorso`, `carta-B/Y/L/G`, `fronte`, `retro`, `interno`;
3. `strumenti/immagini_taccuino.py` le porta qui, leggere e in due misure, con l'anteprima di condivisione;
4. `strumenti/atlantico.py` riscrive le pagine (alzare `VERSIONE`).

Le doppie `carta-*` sono viste dritte dall'alto, 220 × 160 mm: i disegni a penna di `js/movimento.js` usano le stesse coordinate. **Graffe, tela e filo arancione sono ancora un'ipotesi**: quando il sistema è deciso si cambia `taccuino.py` e si toglie la nota «Immagini di progetto».
