// Collegamento al negozio Shopify. È l'unico file da cambiare quando si passa al negozio vero.
//
// ADESSO: mock.shop, il negozio di prova pubblico di Shopify (vende abbigliamento, prezzi in CAD).
// I prodotti qui sotto sono solo stand-in per provare il carrello.
//
// QUANDO IL NEGOZIO ESISTE:
//   endpoint  https://NOME-NEGOZIO.myshopify.com/api/VERSIONE/graphql.json
//             (VERSIONE = una versione stabile della Storefront API, es. "2026-10": verificarla su shopify.dev)
//   token     il token pubblico del canale Headless, se l'accesso senza token non basta; altrimenti ""
//   prova     false
//   prodotti  gli "handle" dei prodotti, cioè la parte finale del loro indirizzo nel negozio
//   paese     "IT", così il checkout usa euro e tariffe italiane
window.ATLANTICO_NEGOZIO = {
  endpoint: "https://mock.shop/api",
  token: "",
  prova: true,
  paese: null,
  prodotti: {
    copertina: "slides",                      // «atlantico · copertina con guida»
    B: "men-t-shirt",                         // «quaterno bianca»
    Y: "sweatpants",                          // «quaterno gialla»
    L: "soft-cotton-hoodie-in-jam",           // «quaterno lucido»
    archivio: "hoodie-old"                    // «archivio»
  },
  // LISTINO DI PROVA: solo finché prova è true. Sostituisce i prezzi di mock.shop (dollari canadesi)
  // con cifre in euro. Sono SEGNAPOSTO: i prezzi veri si mettono in Shopify, non qui.
  // Paolo può cambiare queste cifre per vedere come tornano i totali.
  listinoProva: {
    valuta: "EUR",
    prezzi: { copertina: 0, B: 0, Y: 0, L: 0, archivio: 0 }
  }
};
