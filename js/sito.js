// Parti comuni del sito atlantico: barra fissa in alto, piede con le informazioni, lingua.
// Ogni pagina ha <header id="barra"></header> e <footer id="piede"></footer>; qui si riempiono.
// La lingua viene da ?lang=it|en, altrimenti è l’inglese. Cambiarla ricarica la pagina con ?lang=…
window.ATLANTICO_SITO = (() => {
"use strict";

const TESTI = {
  it: {
    menu: [["/#come", "come è fatto"], ["/#carte", "le carte"], ["/archivio/", "archivio"]],
    componi: "componi il tuo",
    totale: "totale",
    acquista: "acquista",
    piedeMarchio: "taccuino a quaterni",
    piedeStudio: "un progetto di visionedifferente · Torino",
    dimmi: ["Qualcosa non va? Hai un'idea?", "Dimmi la tua", "https://www.visionedifferente.com/scrivania/"],
    negozio: "Negozio",
    negozioVoci: [["/componi/", "componi il taccuino"], ["/componi/?ricarica=B", "ricariche"], ["/componi/?archivio=1", "archivio"]],
    info: "Informazioni",
    infoVoci: [["#", "spedizioni e resi [SEGNAPOSTO]"], ["https://www.visionedifferente.com/privacy/", "privacy"], ["#", "cookie [SEGNAPOSTO]"]],
    contatti: "Contatti",
    contattiVoci: [["https://visionedifferente.com", "visionedifferente.com"], ["#", "email [SEGNAPOSTO]"], ["#", "instagram [SEGNAPOSTO]"]],
    legale: "[SEGNAPOSTO · ragione sociale e P.IVA]"
  },
  en: {
    menu: [["/#come", "how it is made"], ["/#carte", "the papers"], ["/archivio/", "archive"]],
    componi: "build yours",
    totale: "total",
    acquista: "buy",
    piedeMarchio: "a notebook made of quaterni",
    piedeStudio: "a project by visionedifferente · Turin",
    dimmi: ["Something broken? Got an idea?", "Tell me what you think", "https://www.visionedifferente.com/en/scrivania/"],
    negozio: "Shop",
    negozioVoci: [["/componi/", "build the notebook"], ["/componi/?ricarica=B", "refills"], ["/componi/?archivio=1", "archive"]],
    info: "Information",
    infoVoci: [["#", "shipping and returns [PLACEHOLDER]"], ["https://www.visionedifferente.com/en/privacy/", "privacy"], ["#", "cookies [PLACEHOLDER]"]],
    contatti: "Contact",
    contattiVoci: [["https://visionedifferente.com", "visionedifferente.com"], ["#", "email [PLACEHOLDER]"], ["#", "instagram [PLACEHOLDER]"]],
    legale: "[PLACEHOLDER · company name and VAT number]"
  }
};

const q = new URLSearchParams(location.search);
const lingua = TESTI[q.get("lang")] ? q.get("lang") : "en";
const embed = q.get("embed") === "1";
const T = TESTI[lingua];
const esc = v => String(v).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
// i link interni portano con sé la lingua
const conLingua = href => {
  if (!href.startsWith("/")) return href;
  const [percorso, hash] = href.split("#");
  const [base, cerca] = percorso.split("?");
  const p = new URLSearchParams(cerca || ""); p.set("lang", lingua);
  return `${base}?${p}${hash !== undefined ? "#" + hash : ""}`;
};
const conAltraLingua = l => { const p = new URLSearchParams(location.search); p.set("lang", l); return `${location.pathname}?${p}${location.hash}`; };

function barra(pagina) {
  const el = document.getElementById("barra"); if (!el || embed) return;
  const lingue = Object.keys(TESTI).map(l =>
    `<a href="${conAltraLingua(l)}" ${l === lingua ? 'aria-current="true"' : ""}>${l.toUpperCase()}</a>`).join("");
  const destra = pagina === "componi"
    ? `<span class="barra-totale"><span class="etichetta">${T.totale}</span> <span id="barra-totale">—</span></span>
       <button type="button" class="barra-btn" id="barra-acquista" disabled>${T.acquista}</button>`
    : `<a class="barra-btn" href="${conLingua("/componi/")}">${T.componi}</a>`;
  el.className = "barra";
  el.innerHTML = `<div class="barra-dentro">
      <a class="marchio" href="${conLingua("/")}">atlantico</a>
      <nav class="menu" aria-label="atlantico">${T.menu.map(([h, t]) => `<a href="${conLingua(h)}" data-testo="${esc(t)}">${esc(t)}</a>`).join("")}</nav>
      <div class="barra-dx"><span class="lingue-sito">${lingue}</span>${destra}</div>
    </div>`;
}

function piede() {
  const el = document.getElementById("piede"); if (!el || embed) return;
  const col = (titolo, voci) => `<div><p class="etichetta">${esc(titolo)}</p><ul>${voci.map(([h, t]) =>
    `<li><a href="${esc(conLingua(h))}" data-testo="${esc(t)}"${h.startsWith("http") ? ' rel="noopener"' : ""}>${esc(t)}</a></li>`).join("")}</ul></div>`;
  el.className = "piede";
  el.innerHTML = `<div class="piede-dentro">
      <div class="piede-marchio"><p class="marchio">atlantico</p><p>${esc(T.piedeMarchio)}</p><p class="nota">${esc(T.piedeStudio)}</p><p class="piede-dimmi">${esc(T.dimmi[0])} <a href="${esc(T.dimmi[2])}?modulo=dimmi&amp;sito=atlantico&amp;da=${encodeURIComponent(location.pathname)}">${esc(T.dimmi[1])}</a></p></div>
      ${col(T.negozio, T.negozioVoci)}${col(T.info, T.infoVoci)}${col(T.contatti, T.contattiVoci)}
    </div>
    <p class="piede-legale nota">${esc(T.legale)}</p>`;
}

// Foto: un elemento con data-foto="nome.jpg" cerca /assets/foto/nome.jpg.
// Se il file c'è compare da solo; se non c'è resta quello che c'era: il disegno, oppure il riquadro grigio
// che dice quale file metterci. Così per aggiungere una foto basta copiarla nella cartella con il nome giusto.
function foto(radice = document) {
  radice.querySelectorAll("[data-foto]").forEach(el => {
    const nome = el.dataset.foto, src = "/assets/foto/" + nome;
    if (el.classList.contains("segnaposto-img")) el.textContent = `[foto · ${nome}]`;
    const im = new Image();
    im.alt = el.dataset.alt || ""; im.decoding = "async"; im.className = "foto";
    im.onload = () => {
      if (el.tagName === "IMG") { el.src = src; el.classList.add("con-foto"); }
      else { el.textContent = ""; el.classList.add("con-foto"); el.appendChild(im); }
    };
    im.src = src;
  });
}

function avvia(pagina) {
  document.documentElement.lang = lingua;
  document.documentElement.classList.toggle("embed", embed);
  barra(pagina); piede();
}

return { avvia, lingua, conLingua, embed, foto };
})();
