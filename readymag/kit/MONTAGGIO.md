> **Non più in uso (21/12/2026).** La landing ora è nel sito stesso (`/index.html`, testi in `js/testi-landing.js`), non in Readymag. Questo kit resta come archivio.

# atlantico · come montare la landing in Readymag

Il kit contiene:

| File | Cosa |
|---|---|
| `TESTI.md` | Testi IT/EN, sezione per sezione, pronti da incollare. |
| `LINK.md` | Link dei pulsanti verso il configuratore. |
| `immagini/` | Pagine e doppie pagine ricavate dai file di stampa: PNG a 2400 px e SVG. |
| `../widget-it.html`, `../widget-en.html` | Il blocco da incollare nel Code widget della pagina «componi». |

Nomi di menu e opzioni: li ho presi dalla documentazione di Readymag, non dal tuo editor. Se li trovi diversi, dimmelo e correggo.

## Le pagine

Dentro il progetto visionedifferente.com:

| Pagina | Contenuto |
|---|---|
| **atlantico** | La landing: sezioni 1–7 di `TESTI.md`. |
| **atlantico-componi** | Solo il configuratore, con un titolo breve sopra. |
| **atlantico-en**, **atlantico-componi-en** | Le stesse due pagine in inglese. |

Collega la landing dal menu del sito, e la pagina inglese da quella italiana (e viceversa) con un link «EN / IT».

## La landing, sezione per sezione

Ordine consigliato. Ogni sezione è una fascia a tutta larghezza.

1. **Apertura.** Immagine grande del taccuino, «atlantico», «taccuino a quaterni», pulsante «componi il tuo».
2. **Come è fatto.** Testo su due colonne, con le immagini della guida accanto (`guida-1.png`, `guida-2-3.png`) e la scheda con i dati in piccolo.
3. **La pagina bianca.** `pagina-bianca.png` grande, con i numeri 1–4 come testi posati sopra l'immagine e le quattro voci accanto.
4. **Le carte.** Tre colonne (bianca, gialla, lucido), ognuna con immagine, nome, descrizione e pulsante «aggiungi come ricarica».
5. **Cambiare un quaterno.** Testo breve. Qui starebbe bene una foto o un video della mano che sfila l'elastico, quando avrai il prototipo.
6. **L'archivio.** Immagine, testo (segnaposto) e pulsante.
7. **Chiusura.** Una riga e il pulsante «componi il tuo taccuino».

**Stile, per stare in tono con il configuratore:**
- caratteri della serie Helvetica per i testi e un monospaziato per numeri e titoletti;
- fondo `#f4f3f0` e testo `#1c1c1b`;
- un filo nero sottile sopra i titoli delle sezioni.

## La pagina «componi»

1. Aggiungi un **Code widget**, incolla tutto `../widget-it.html` e attiva **Use iFrame**.
2. Misure del riquadro:

   | Layout | Larghezza | Altezza |
   |---|---|---|
   | Desktop | tutta la pagina, almeno 880 px | **800 px**, circa uno schermo: a destra si scorre dentro il riquadro, a sinistra pagine e taccuino restano fermi |
   | Telefono (layout mobile) | 320 px | 2400 px |

3. Pubblica e prova i link di `LINK.md`.

## Telefono

Readymag ha un layout mobile separato. Rifai le sezioni in una colonna:
- immagini a tutta larghezza;
- testo sotto le immagini;
- le tre carte una sotto l'altra.

Nella pagina «componi» il riquadro va a 320 × 2400 px.

## Scale Layout

Sulla landing lo Scale Layout va bene, perché è un'impaginazione editoriale. Sulla pagina «componi», invece, a finestre strette rimpicciolisce anche il testo del configuratore. Se ti sembra troppo piccolo, tieni lo Scale Layout solo sulla landing.

## Impostazioni SEO

Per ogni pagina, titolo e descrizione sono in `TESTI.md`, alla sezione 0.

## Sfruttare l'abbonamento

Cosa conviene fare in Readymag e non nel codice:
- tutte le immagini e le foto;
- le animazioni allo scorrimento;
- i cambi di testo;
- le pagine stagionali o le uscite di nuovi quaterni.

Sono cose che puoi gestire da solo, senza toccare il configuratore. Il codice resta solo per comporre e comprare.

## Rigenerare le immagini

Se cambiano i file di stampa, dalla cartella `05_SITO` lancia:

```bash
python3 strumenti/pdf_in_svg.py
```

```bash
python3 strumenti/kit_immagini.py
```
