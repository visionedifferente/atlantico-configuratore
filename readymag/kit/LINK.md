# atlantico · link dei pulsanti

I pulsanti della landing portano alla pagina **componi**, quella con il configuratore. Alla fine dell'indirizzo c'è un'aggiunta che dice al configuratore cosa mettere nel carrello.

`INDIRIZZO-COMPONI` è l'indirizzo della tua pagina «componi» in Readymag, per esempio `https://visionedifferente.com/atlantico-componi`. Lo copi dalla barra del browser dopo averla pubblicata. Per l'inglese usi l'indirizzo della pagina «componi» inglese.

| Pulsante | Link |
|---|---|
| componi il tuo / build yours | `INDIRIZZO-COMPONI` (senza aggiunte) |
| aggiungi come ricarica · **bianca** | `INDIRIZZO-COMPONI?ricarica=B` |
| aggiungi come ricarica · **gialla** | `INDIRIZZO-COMPONI?ricarica=Y` |
| aggiungi come ricarica · **lucido** | `INDIRIZZO-COMPONI?ricarica=L` |
| aggiungi l'archivio | `INDIRIZZO-COMPONI?archivio=1` |

## Cosa succede

- **Senza aggiunte:** si apre il taccuino base da comporre.
- **`?ricarica=Y`:** nel carrello c'è un solo quaterno gialla, senza taccuino. Il cliente può comunque riattivare il taccuino con «includi».
- **`?archivio=1`:** nel carrello c'è solo l'archivio.

## Se le aggiunte non arrivano

Il blocco del Code widget (`../widget-it.html`, `../widget-en.html`) legge l'aggiunta dall'indirizzo della pagina e la passa al configuratore. Readymag però potrebbe non lasciarla leggere. In quel caso il configuratore si apre normale, con il taccuino base.

**Come verificarlo:** pubblica, apri `INDIRIZZO-COMPONI?ricarica=L` e guarda il riepilogo. Se c'è solo «quaterno lucido × 1», funziona.

**Ripiego**, se non funziona: fai puntare i pulsanti delle ricariche direttamente al configuratore, che si apre a tutta pagina fuori da Readymag:

| Pulsante | Link di ripiego (IT) | Link di ripiego (EN) |
|---|---|---|
| bianca | `https://www.atlantico.visionedifferente.com/?lang=it&ricarica=B` | `…/?lang=en&ricarica=B` |
| gialla | `https://www.atlantico.visionedifferente.com/?lang=it&ricarica=Y` | `…/?lang=en&ricarica=Y` |
| lucido | `https://www.atlantico.visionedifferente.com/?lang=it&ricarica=L` | `…/?lang=en&ricarica=L` |
| archivio | `https://www.atlantico.visionedifferente.com/?lang=it&archivio=1` | `…/?lang=en&archivio=1` |
