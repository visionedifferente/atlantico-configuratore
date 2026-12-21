// Testi della landing (home di atlantico.visionedifferente.com), in italiano e in inglese.
// Vengono dalla guida stampata (genera.py, GUIDA_TESTI) e dal brief: niente promesse o dati inventati.
// [SEGNAPOSTO] = manca un'informazione di Paolo. L'inglese è una prima traduzione da rileggere.
window.ATLANTICO_LANDING = {
  it: {
    titoloPagina: "atlantico · taccuino a quaterni",
    descrizione: "Un taccuino tascabile che si compone: quaterni da 16 pagine su carta bianca, gialla o lucido, fissati al dorso da staffe metalliche su misura. Quando uno finisce, lo cambi.",
    aperturaTitolo: "atlantico",
    aperturaSotto: "taccuino a quaterni",
    aperturaClaim: "Un taccuino che si compone.",
    aperturaTesto: "Fascicoli di **sedici pagine**, ciascuno con la sua carta, fissati al dorso da **staffe metalliche** costruite su misura. Quando uno è finito lo togli e ne metti un altro: così il taccuino **non finisce mai**.",
    componi: "componi il tuo",
    scopriCarte: "scopri le carte",
    dati: ["pagina 100 × 140 mm", "16 pagine per quaterno", "fino a 8 quaterni · 128 pagine", "copertina in cartone grigio grezzo"],

    comeA: "Come è fatto.", comeB: "Un taccuino che si compone.",
    come1: "atlantico è fatto di **quaterni**: fascicoli di sedici pagine, **cuciti a mano** uno per uno. Ogni quaterno ha la sua carta e il suo uso. Quando uno è finito lo togli e ne metti un altro, **nell’ordine che vuoi**: così il taccuino non finisce mai.",
    come2: "Il nome viene dal **Codice Atlantico** di Leonardo, dove fogli di studi diversi, macchine, appunti e disegni, sono stati raccolti insieme in un secondo momento.",
    come3: "Il taccuino non ha un verso obbligato: puoi aprirlo **come un libro**, girarlo e **cominciare dal retro**, oppure ruotarlo e usarlo **come un blocco**.",
    scheda: [["pagina", "100 × 140 mm"], ["quaterno", "16 pagine, 4 bifogli cuciti"], ["copertina", "cartone grigio grezzo, scritta impressa a secco"],
             ["dorso", "tela, staffe metalliche su misura"], ["guida", "4 pagine, fissa"], ["capienza", "fino a 8 quaterni, 128 pagine"],
             ["taccuino base", "guida + 4 bianca, 3 gialla, 1 lucido"]],
    didGuida: "La guida: le prime quattro pagine, fisse nel taccuino.",

    paginaA: "La pagina bianca.", paginaB: "Pensata per mestieri diversi.",
    pagina1: "Una riga in testa per data e argomento, una colonna di cerchi da spuntare, un campo a punti per scrivere e disegnare, due pentagrammi che attraversano tutta la doppia pagina.",
    paginaVoci: [["testata", "data, argomento, cliente, numero del tavolo"], ["cerchi", "da spuntare, quantità, pagina della fonte"],
                 ["campo", "scrivere, disegnare, misurare: un passo è 5 mm, un punto grande ogni 25 mm"], ["pentagrammi", "per la musica, continuano sulla doppia pagina"]],

    fasciaTitolo: "atlantico in uso",
    fascia: ["in cantiere", "per la musica", "in cucina", "nello studio"],
    gesto: ["[SEGNAPOSTO · si sgancia la staffa]", "[SEGNAPOSTO · si sfila il quaterno finito]", "[SEGNAPOSTO · si aggancia il nuovo]"],

    carteA: "Le carte.", carteB: "Tre quaterni, tre usi.",
    carte: {
      B: ["bianca", "la pagina universale: testata, cerchi, campo a punti, pentagrammi"],
      Y: ["gialla", "puntinato da 5 mm, per schizzi e appunti veloci"],
      L: ["lucido", "carta da lucido senza stampa; si appoggia sulle altre pagine per ricalcare e correggere"]
    },
    ricarica: "aggiungi come ricarica",

    cambiaA: "Cambiare un quaterno.", cambiaB: "Si sgancia, si cambia.",
    cambia1: "I quaterni sono fissati al dorso da **staffe metalliche costruite su misura**. Togli il quaterno finito e metti il nuovo al suo posto. [SEGNAPOSTO · come si sgancia e si aggancia una staffa] I quaterni si trovano **anche da soli**.",

    archivioA: "L’archivio.", archivioB: "Per i quaterni finiti.",
    archivio1: "[SEGNAPOSTO · cos’è, misure, capienza, materiale]",
    aggiungiArchivio: "aggiungi l’archivio",
    scopriArchivio: "scopri l’archivio",

    chiusura: "Scegli i quaterni, mettili nell’ordine che vuoi.",
    chiusuraBtn: "componi il tuo taccuino"
  },
  en: {
    titoloPagina: "atlantico · a notebook made of quaterni",
    descrizione: "A pocket notebook you put together: 16-page quaterni in white, yellow or tracing paper, fixed to the spine by custom-made metal clips. When one is full, you swap it.",
    aperturaTitolo: "atlantico",
    aperturaSotto: "a notebook made of quaterni",
    aperturaClaim: "A notebook you put together.",
    aperturaTesto: "**Sixteen-page** booklets, each with its own paper, fixed to the spine by custom-made **metal clips**. When one is full you take it out and put in another: so the notebook **never ends**.",
    componi: "build yours",
    scopriCarte: "see the papers",
    dati: ["page 100 × 140 mm", "16 pages per quaterno", "up to 8 quaterni · 128 pages", "raw grey board cover"],

    comeA: "How it is made.", comeB: "A notebook you put together.",
    come1: "atlantico is made of **quaterni**: sixteen-page booklets, each one **sewn by hand**. Every quaterno has its own paper and its own use. When one is full, you take it out and put in another, **in whatever order you like**: so the notebook never ends.",
    come2: "The name comes from Leonardo’s **Codex Atlanticus**, where sheets of different studies, machines, notes and drawings were gathered together at a later time.",
    come3: "The notebook has no set direction: you can open it **like a book**, turn it over and **start from the back**, or rotate it and use it **as a pad**.",
    scheda: [["page", "100 × 140 mm"], ["quaterno", "16 pages, 4 sewn folded sheets"], ["cover", "raw grey board, blind-debossed lettering"],
             ["spine", "cloth, custom-made metal clips"], ["guide", "4 pages, fixed"], ["capacity", "up to 8 quaterni, 128 pages"],
             ["standard notebook", "guide + 4 white, 3 yellow, 1 tracing"]],
    didGuida: "The guide: the first four pages, fixed in the notebook.",

    paginaA: "The white page.", paginaB: "Designed for many trades.",
    pagina1: "A line at the top for date and subject, a column of circles to tick, a dot field to write and draw on, and two music staves that run across the whole spread.",
    paginaVoci: [["header", "date, subject, client, table number"], ["circles", "to tick, quantities, source page"],
                 ["field", "write, draw, measure: one step is 5 mm, a large dot every 25 mm"], ["staves", "for music, they continue across the spread"]],

    fasciaTitolo: "atlantico in use",
    fascia: ["on site", "for music", "in the kitchen", "in the studio"],
    gesto: ["[PLACEHOLDER · unclip the clip]", "[PLACEHOLDER · slide out the finished quaterno]", "[PLACEHOLDER · clip in the new one]"],

    carteA: "The papers.", carteB: "Three quaterni, three uses.",
    carte: {
      B: ["white", "the universal page: header, circles, dot field, staves"],
      Y: ["yellow", "5 mm dot grid, for sketches and quick notes"],
      L: ["tracing", "plain tracing paper, unprinted; lay it over other pages to trace and correct"]
    },
    ricarica: "add as a refill",

    cambiaA: "Swapping a quaterno.", cambiaB: "Unclip, swap.",
    cambia1: "The quaterni are fixed to the spine by **custom-made metal clips**. Take out the finished quaterno and put the new one in its place. [PLACEHOLDER · how a clip comes off and goes back on] Quaterni are also sold **on their own**.",

    archivioA: "The archive.", archivioB: "For finished quaterni.",
    archivio1: "[PLACEHOLDER · what it is, size, capacity, material]",
    aggiungiArchivio: "add the archive",
    scopriArchivio: "discover the archive",

    chiusura: "Choose your quaterni, put them in the order you like.",
    chiusuraBtn: "build your notebook"
  }
};
