# atlantico · configuratore

Piccola web app statica (HTML, CSS, JavaScript senza framework). Si compone il taccuino, si vede il risultato e si va al checkout di Shopify. Si inserisce nel sito Readymag con un Code widget.

> Documento in costruzione: la parte **Shopify** si completa quando il negozio esiste.

## Cartelle

| Percorso | Cosa contiene |
|---|---|
| `index.html`, `css/`, `js/` | Il configuratore. |
| `js/testi.js` | Tutti i testi, in italiano e in inglese. |
| `js/negozio-config.js` | Collegamento a Shopify: l'unico file da cambiare per passare al negozio vero. |
| `assets/pagine/` | Le pagine in SVG, ricavate dai PDF di stampa. Non si modificano a mano. |
| `strumenti/pdf_in_svg.py` | Rigenera `assets/pagine/` da `../01_STAMPA`. |
| `readymag/` | I blocchi da incollare in Readymag. |
| `readymag/kit/` | Kit per la landing: testi IT/EN, link dei pulsanti, immagini, istruzioni di montaggio (`MONTAGGIO.md`). |
| `strumenti/kit_immagini.py` | Rigenera le immagini del kit dalle pagine di stampa. |
| `prove/` | Pagine di prova. Non vanno pubblicate. |

## Aggiornare le pagine dopo una modifica a `genera.py`

1. Rigenera i PDF con `genera.py`, come sempre.
2. Dalla cartella `05_SITO`, lancia:
   ```bash
   python3 strumenti/pdf_in_svg.py
   ```
3. Pubblica di nuovo il sito.

## Provare in locale

Dalla cartella `05_SITO`, lancia:

```bash
python3 -m http.server 8765 --bind 127.0.0.1
```

Poi apri questi indirizzi nel browser:

- http://127.0.0.1:8765: il configuratore;
- http://127.0.0.1:8765/prove/readymag.html: il configuratore dentro riquadri grandi come i Code widget, anche con lo Scale Layout simulato;
- http://127.0.0.1:8765/prove/iframe.html: il pulsante «acquista» dentro un iframe, nel caso normale e in quello che vieta di cambiare pagina.

## Parametri dell'indirizzo

| Parametro | Effetto |
|---|---|
| `?lang=it` / `?lang=en` | Lingua. Senza il parametro, il configuratore segue quella del browser. |
| `?ricarica=B` / `Y` / `L` | Arrivo dalla landing: un quaterno sciolto di quella carta, senza taccuino. |
| `?archivio=1` | Arrivo dalla landing: un archivio, senza taccuino. |
| `?taccuino=1` | Arrivo dalla landing: il taccuino incluso (è già il comportamento normale). |
| `?embed=1` | Modalità Readymag: sfondo trasparente e niente titolo. Se c'è anche `lang`, sparisce il selettore della lingua. |

## Readymag

Il configuratore entra in Readymag dentro un **Code widget con «Use iFrame» attivo**. Il riquadro di Readymag ha un'altezza fissa, che decidi tu nell'editor, e non si allunga da solo. Se il contenuto è più alto, scorre all'interno del riquadro.

### Prima di cominciare

Il configuratore è pubblicato su https://atlantico.visionedifferente.com. I blocchi in `readymag/` puntano già lì.

### Passo per passo

1. Nel progetto visionedifferente.com crea la pagina **atlantico**. Se vuoi anche l'inglese, crea una seconda pagina, per esempio **atlantico-en**.
2. Aggiungi un **Code widget** alla pagina.
3. Apri `readymag/widget-it.html`, copia **tutto** il contenuto e incollalo nel widget. Per la pagina inglese usa `readymag/widget-en.html`.
4. Controlla che il blocco punti a `https://atlantico.visionedifferente.com/`.
5. Attiva l'opzione **Use iFrame** del widget.
6. Dai al riquadro queste misure:

   | Layout | Larghezza del riquadro | Altezza consigliata |
   |---|---|---|
   | Desktop, due colonne («scheda prodotto») | 880 px o più | **800 px**, cioè circa uno schermo |
   | Sotto gli 880 px, una colonna | da 320 a 879 px | **2400 px** |
   | Telefono (layout mobile) | 320 px | **2400 px** |

   Su desktop il riquadro è volutamente più basso del contenuto: la colonna destra scorre dentro il riquadro, mentre la colonna sinistra (pagine e taccuino chiuso) resta ferma e sempre visibile. Le pagine si adattano all'altezza del riquadro. Se lo fai più alto di uno schermo, la colonna sinistra non può più restare ferma, perché a scorrere è la pagina Readymag e non il riquadro.
7. Apri l'anteprima e controlla che:
   - si vedano le pagine e i prezzi;
   - il pulsante «acquista» porti al pagamento. Può aprirlo nella stessa scheda, oppure mostrare il link «continua al pagamento ↗», che lo apre in una nuova scheda. Vanno bene tutti e due.

### Scale Layout

Il configuratore si adatta alla **larghezza del riquadro**, non a quella della finestra. Con lo Scale Layout, Readymag ingrandisce o rimpicciolisce l'intero riquadro, e il configuratore resta impaginato come alla misura progettata.

Nella simulazione ha funzionato sia ingrandito sia ridotto. C'è però un limite: a scala ridotta si riduce anche il testo. Un riquadro progettato a 1024 px e visto in una finestra di 800 px porta il testo da 14 a circa 11 px. Se ti sembra troppo piccolo, conviene un layout mobile separato invece di affidarsi solo alla scala.

### Altezza automatica (per altri siti)

Il configuratore comunica alla pagina che lo ospita la propria altezza, con il messaggio `{ tipo: "atlantico:altezza", altezza: <px> }`. In Readymag non serve, perché il riquadro ha altezza fissa. Sarebbe invece utile se un giorno il configuratore finisse in una pagina Shopify o in un altro sito.

## Decisioni da riportare nei file di stampa

- **Lucido senza stampa** (21/12/2026). Il configuratore mostra il lucido come carta nuda. `genera.py` e `quaterno_lucido.pdf` hanno ancora il puntinato sulle facce esterne. Anche la guida, a p. 4, dice «puntinato su una faccia».
- **Scritta «atlantico» sul dorso.** È solo una proposta del configuratore e non è ancora nel cliché (`copertina_cliche.pdf`).

## Pubblicazione

Il configuratore è ospitato gratis su **GitHub Pages** e risponde all'indirizzo **https://atlantico.visionedifferente.com**.

- **Repository:** `visionedifferente/atlantico-configuratore`, pubblico. Il piano gratuito di Pages lo richiede.
- **Esclusi dal repository** (vedi `.gitignore`): `CLAUDE.md` e `prove/`.
- **DNS su GoDaddy:** un record `CNAME`, con nome `atlantico` e valore `visionedifferente.github.io`. Gli altri record (`@`, `www`) restano quelli di Readymag.
- **File `CNAME`** nel repository: dice a GitHub quale indirizzo usare. Non va cancellato.
- **File `.nojekyll`:** pubblica i file così come sono, senza trasformazioni.

### Aggiornare il sito

1. Modifica i file, oppure fai fare le modifiche a Claude.
2. In **GitHub Desktop** compaiono le modifiche. Scrivi una riga di descrizione e premi **Commit to main**.
3. Premi **Push origin**. Dopo uno o due minuti il sito è aggiornato.

### Al lancio

Togli da `index.html` la riga `<meta name="robots" content="noindex">`. Serve solo finché il negozio è quello di prova.

## Shopify

*Da completare al passo 5.* Per ora il configuratore usa mock.shop, un negozio di prova. Vedi i commenti in `js/negozio-config.js`.

### Cosa arriva nell'ordine

- **Attributo del carrello `composizione`**: per esempio `atlantico/BBBYBYYL`, dove B = bianca, Y = gialla, L = lucido, nell'ordine di montaggio.
- **Attributo del carrello `quaterni in ordine`**: per esempio `1 bianca, 2 bianca, 3 bianca, 4 gialla, …`.
- **Riga «copertina con guida»**: proprietà `composizione`.
- **Righe dei quaterni del taccuino**: proprietà `per il taccuino`. Le ricariche sciolte stanno su righe separate, senza proprietà.
