# atlantico · sito e configuratore

Sito statico (HTML, CSS, JavaScript senza framework) su **https://www.atlantico.visionedifferente.com**:

- **/** la landing: racconto del taccuino, la pagina bianca, le carte, l'archivio;
- **/componi/** il configuratore: si compone il taccuino, si vede il risultato e si va al checkout di Shopify.

Readymag (visionedifferente.com) ha solo un link «atlantico» nel menu verso questo sito (decisione del 21/12/2026: tutto in codice).

> Documento in costruzione: la parte **Shopify** si completa quando il negozio esiste.

## Cartelle

| Percorso | Cosa contiene |
|---|---|
| `index.html` | La landing. |
| `componi/index.html` | Il configuratore. |
| `archivio/index.html` | Pagina dell'archivio (per ora quasi tutta segnaposti; testi in `js/testi-archivio.js`). |
| `css/stile.css` | Colori, caratteri e configuratore. |
| `css/sito.css` | Barra fissa in alto e piede, comuni a tutte le pagine. |
| `css/landing.css` | La landing. |
| `js/sito.js` | Barra, piede e lingua, comuni a tutte le pagine. Qui ci sono anche i testi del piede (contatti, P.IVA, link legali: segnaposto). |
| `js/testi-landing.js` | Testi della landing, IT/EN. Le parole tra `**due asterischi**` escono in grassetto. |
| `assets/foto/` | Foto del sito: basta copiarle qui con il nome giusto, l'elenco è in `assets/foto/LEGGIMI.md`. |
| `js/movimento.js` | Movimento della landing: onda del titolo, parole che si riordinano nella chiusura, disegni a penna e matita sulle carte. |
| `js/testi.js` | Testi del configuratore, IT/EN. |
| `js/app.js` | Il configuratore. |
| `js/negozio-config.js` | Collegamento a Shopify: l'unico file da cambiare per passare al negozio vero. |
| `assets/pagine/` | Le pagine in SVG, ricavate dai PDF di stampa. Non si modificano a mano. |
| `assets/immagini/` | Doppie pagine e guida per la landing, ricavate dalle pagine di stampa. |
| `strumenti/pdf_in_svg.py` | Rigenera `assets/pagine/` da `../01_STAMPA`. |
| `strumenti/kit_immagini.py` | Rigenera `assets/immagini/`. |
| `strumenti/condivisione.py` | Rigenera icona (`assets/icona*`) e anteprima di condivisione (`assets/condivisione.png`, 1200 × 630). |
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
- http://127.0.0.1:8765/prove/iframe.html: il pulsante «acquista» dentro un iframe, nel caso normale e in quello che vieta di cambiare pagina.

## Parametri dell'indirizzo

| Parametro | Effetto |
|---|---|
| `?lang=it` / `?lang=en` | Lingua, su tutte le pagine. Senza il parametro si segue quella del browser. I link interni la portano con sé. |
| `/componi/?ricarica=B` / `Y` / `L` | Arrivo dalla landing: un quaterno sciolto di quella carta, senza taccuino. |
| `?archivio=1` | Arrivo dalla landing: un archivio, senza taccuino. |
| `?taccuino=1` | Arrivo dalla landing: il taccuino incluso (è già il comportamento normale). |
| `?embed=1` | Vecchia modalità Readymag: niente barra né piede, sfondo trasparente. |

Gli indirizzi vecchi della home con questi parametri (es. `/?embed=1&lang=it`) vengono portati da soli a `/componi/`.

## Readymag

In Readymag basta un link «atlantico» nel menu di visionedifferente.com verso `https://www.atlantico.visionedifferente.com/` (e `…/?lang=en` per la versione inglese).

Se la pagina con il Code widget esiste ancora, si può cancellare. Se resta, continua a funzionare.

## Decisioni da riportare nei file di stampa

- **Lucido senza stampa** (21/12/2026). Il configuratore mostra il lucido come carta nuda. `genera.py` e `quaterno_lucido.pdf` hanno ancora il puntinato sulle facce esterne. Anche la guida, a p. 4, dice «puntinato su una faccia».
- **Staffe metalliche al posto degli elastici** (22/12/2026). I quaterni si fissano al dorso con staffe metalliche costruite su misura. Il sito è aggiornato (con un segnaposto su come si sganciano), ma `genera.py` e la guida stampata, a p. 4, parlano ancora di elastico.
- **Taccuino solo completo** (22/12/2026). Il configuratore parte vuoto e si compra solo con 8 quaterni su 8. La carta di un quaterno non si cambia: si toglie e se ne aggiunge un altro.
- **Scritta «atlantico» sul dorso.** È solo una proposta del configuratore e non è ancora nel cliché (`copertina_cliche.pdf`).

## Pubblicazione

Il sito è ospitato gratis su **GitHub Pages** e risponde all'indirizzo **https://www.atlantico.visionedifferente.com**.

- **Repository:** `visionedifferente/atlantico-configuratore`, pubblico. Il piano gratuito di Pages lo richiede.
- **Esclusi dal repository** (vedi `.gitignore`): `CLAUDE.md` e `prove/`.
- **DNS su GoDaddy:** due record `CNAME`, con nome `www.atlantico` (indirizzo principale, dal 23/12/2026) e `atlantico` (rimanda al primo), entrambi con valore `visionedifferente.github.io`. Servono tutti e due. Non toccare gli altri record.
- **File `CNAME`** nel repository: dice a GitHub quale indirizzo usare. Non va cancellato.
- **File `.nojekyll`:** pubblica i file così come sono, senza trasformazioni.

### Aggiornare il sito

1. Modifica i file, oppure fai fare le modifiche a Claude. Se cambiano file in `css/` o `js/`, aumenta di uno il numero `?v=` nei link di `index.html`, `componi/index.html` e `archivio/index.html`: così telefoni e browser scaricano subito la versione nuova invece di quella in memoria.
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

Togli da `index.html`, `componi/index.html` e `archivio/index.html` la riga `<meta name="robots" content="noindex">`. Serve solo finché il negozio è quello di prova. Compila anche i segnaposto del piede in `js/sito.js`. Poi segnala il sito a Google con Search Console (proprietà `www.atlantico.visionedifferente.com`) e invia `https://www.atlantico.visionedifferente.com/sitemap.xml`. Per controllare l'anteprima di condivisione, incolla il link in una chat WhatsApp con te stesso.

## Shopify

*Da completare al passo 5.* Per ora il configuratore usa mock.shop, un negozio di prova. Vedi i commenti in `js/negozio-config.js`.

### Cosa arriva nell'ordine

- **Attributo del carrello `composizione`**: per esempio `atlantico/BBBYBYYL`, dove B = bianca, Y = gialla, L = lucido, nell'ordine di montaggio.
- **Attributo del carrello `quaterni in ordine`**: per esempio `1 bianca, 2 bianca, 3 bianca, 4 gialla, …`.
- **Riga «copertina con guida»**: proprietà `composizione`.
- **Righe dei quaterni del taccuino**: proprietà `per il taccuino`. Le ricariche sciolte stanno su righe separate, senza proprietà.
