// atlantico · configuratore
// Le pagine sono gli SVG ricavati dai PDF di stampa (strumenti/pdf_in_svg.py):
// qui non si ridisegna nulla, si sceglie solo quale pagina mostrare.
(() => {
"use strict";

const PAGINE = window.ATLANTICO_PAGINE;
const TESTI = window.ATLANTICO_TESTI;
const CARTE = {                       // codice → file di stampa e colore indicativo della carta (sezione: colore nel disegno in sezione)
  B: { file: "bianca", carta: "#f7f6f2", sezione: "#fbfaf7" },
  Y: { file: "gialla", carta: "#f1d97a", sezione: "#f1d97a" },
  // lucido: carta nuda, senza stampa (decisione del 21/12/2026: genera.py e il PDF vanno ancora aggiornati)
  L: { file: "lucido", carta: "rgba(246,246,242,.55)", sezione: "rgba(255,255,255,.45)", nuda: true }
};
const GUIDA_CARTA = "#f7f6f2";
const BASE = ["B", "B", "B", "B", "Y", "Y", "Y", "L"];
const MAX_QUATERNI = 8;               // capienza del dorso: al massimo 8 quaterni (128 pagine), deciso da Paolo il 21/12/2026
const MEMO = "atlantico.configuratore.v2";
// Il taccuino si prenota solo completo: 8 quaterni su 8 (deciso da Paolo il 22/12/2026).
const completo = () => s.pila.length === MAX_QUATERNI;
// cosa si sfoglia: -2 copertina (fronte), -1 guida, 0…7 quaterni, -3 retro
const FRONTE = -2, GUIDA = -1, RETRO = -3;

// ---------- stato ----------
// Si parte dal taccuino base già pieno (deciso il 23/12/2026). Un taccuino lasciato vuoto non si ricorda: alla visita dopo riparte dalla base.
let lingua = scegliLingua();
let s = carica() || { pila: [...BASE], includi: true, ricariche: { B: 0, Y: 0, L: 0 }, archivio: 0 };
let sel = FRONTE, doppiaIx = 0;

// ---------- arrivo dalla landing page ----------
// ?ricarica=B|Y|L   un quaterno sciolto di quella carta, senza taccuino
// ?archivio=1       un archivio, senza taccuino
// ?taccuino=1       il taccuino base (comportamento normale)
// Chi arriva da un pulsante della landing parte da zero, non dalla composizione salvata.
// Senza parametri il taccuino è sempre incluso all'apertura, anche se l'ultima volta era stato tolto.
(() => {
  const q = new URLSearchParams(location.search), r = q.get("ricarica");
  const dallaLanding = (r && CARTE[r]) || q.get("archivio") === "1" || q.get("taccuino") === "1";
  if (dallaLanding) s = { pila: [...BASE], includi: true, ricariche: { B: 0, Y: 0, L: 0 }, archivio: 0 };
  else s.includi = true;
  if (r && CARTE[r]) { s.includi = false; s.ricariche[r] = 1; }
  if (q.get("archivio") === "1") { s.includi = false; s.archivio = 1; }
  if (q.get("taccuino") === "1") s.includi = true;
  if (!window.ATLANTICO_SITO.vendita) { s.includi = true; s.ricariche = { B: 0, Y: 0, L: 0 }; s.archivio = 0; }   // si prenota solo il taccuino
})();

// ---------- dentro un'altra pagina (Readymag) ----------
// ?embed=1        sfondo trasparente, senza titolo: il titolo lo dà la pagina che ospita
// ?lang=it|en     lingua fissa: in embed il selettore sparisce (in Readymag c'è una pagina per lingua)
const PARAMETRI = new URLSearchParams(location.search);
const EMBED = PARAMETRI.get("embed") === "1";
const LINGUA_FISSA = EMBED && TESTI[PARAMETRI.get("lang")];
document.documentElement.classList.toggle("embed", EMBED);

// Comunica alla pagina che ospita l'altezza del contenuto, così può adattare il riquadro se lo sa fare.
// Messaggio: { tipo: "atlantico:altezza", altezza: <px> }
if (window.parent !== window) {
  let ultima = 0;
  const invia = () => {
    const h = Math.ceil(document.getElementById("app").getBoundingClientRect().height);
    if (h && h !== ultima) { ultima = h; window.parent.postMessage({ tipo: "atlantico:altezza", altezza: h }, "*"); }
  };
  new ResizeObserver(invia).observe(document.getElementById("app"));
  addEventListener("load", invia);
}

function scegliLingua() {
  const l = document.documentElement.lang; // una pagina per lingua: / in italiano, /en/ in inglese
  return TESTI[l] ? l : "en";
}
function carica() {
  try {
    const v = JSON.parse(localStorage.getItem(MEMO));
    if (v && Array.isArray(v.pila) && v.pila.length && v.pila.length <= MAX_QUATERNI && v.pila.every(k => CARTE[k])) return v;
  } catch (e) {}
  return null;
}
function salva() { try { localStorage.setItem(MEMO, JSON.stringify(s)); } catch (e) {} }

const T = () => TESTI[lingua];
const $ = id => document.getElementById(id);
const esc = v => String(v).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

// ---------- pagine ----------
// Le pagine di un quaterno si ripetono: si mostrano la prima, una doppia tipo,
// la doppia centrale e l'ultima. La copertina si vede chiusa: il fronte a destra, il retro a sinistra.
const SP16 = [[0, 1], [2, 3], [8, 9], [16, 0]];
const SP4 = [[0, 1], [2, 3], [4, 0]];
const tipoCorrente = () => sel === FRONTE ? "F" : sel === RETRO ? "R" : sel === GUIDA ? "G" : s.pila[sel];
const doppie = () => ({ F: [[0, 1]], R: [[1, 0]], G: SP4 })[tipoCorrente()] || SP16;

// copertina: cartone grigio con le scritte impresse a secco, stesse posizioni e corpi di genera.py (mm sul cartone 104 × 144)
function cartone(tipo) {
  const d = document.createElement("div");
  d.className = "pg cartone";
  const mm = v => `${v / 104 * 100}cqw`, pt = v => `${v * 25.4 / 72 / 104 * 100}cqw`;
  const righe = tipo === "R"
    ? [["taccuino a quaterni", 400, 7, 118], ["carta bianca · gialla · lucido", 300, 7, 122.5], ["visionedifferente · torino", 300, 7, 127]]
    : [["atlantico", 400, 16, 132]];
  d.innerHTML = righe.map(([txt, w, p, y]) => {
    const x = tipo === "R" ? "left:50%;transform:translateX(-50%)" : `left:${mm(10)}`;
    return `<span class="secco" style="${x};top:calc(${mm(y)} - ${pt(p)}*0.87);font-size:${pt(p)};font-weight:${w}">${txt}</span>`;
  }).join("");
  d.setAttribute("role", "img");
  d.setAttribute("aria-label", tipo === "R" ? T().retro : T().fronte);
  return d;
}

function pagina(tipo, n) {
  const d = document.createElement("div");
  if (!n) { d.className = "pg vuota"; return d; }
  if (tipo === "F" || tipo === "R") { const c = cartone(tipo); c.classList.add("da-sola"); return c; }
  d.className = "pg";
  d.style.background = tipo === "G" ? GUIDA_CARTA : CARTE[tipo].carta;
  const file = tipo === "G" ? PAGINE.guida[n - 1] : CARTE[tipo].nuda ? null : PAGINE[CARTE[tipo].file][n - 1];
  if (tipo !== "G" && CARTE[tipo].nuda) d.classList.add("nuda");
  if (file) {
    const im = new Image();
    im.src = "/assets/pagine/" + file; im.alt = ""; im.decoding = "async";
    d.appendChild(im);
  }
  d.setAttribute("role", "img");
  d.setAttribute("aria-label", `${T().pagine} ${n}`);
  return d;
}

// ---------- disegno ----------
function disegnaSfoglio() {
  const t = T(), tipo = tipoCorrente(), SP = doppie();
  doppiaIx = Math.min(doppiaIx, SP.length - 1);
  $("sf-titolo").textContent = tipo === "F" ? t.fronte : tipo === "R" ? t.retro : tipo === "G"
    ? `${t.guida} · ${t.fissa}`
    : `${t.quaternoDiN(sel + 1, MAX_QUATERNI)} · ${t.carte[tipo].nome}`;
  $("sf-nota").textContent = tipo === "F" || tipo === "R" ? t.copertinaNota : tipo === "G" ? t.guidaDesc : t.carte[tipo].desc;
  const dp = $("doppia"); dp.innerHTML = "";
  const [a, b] = SP[doppiaIx];
  dp.append(pagina(tipo, a), pagina(tipo, b));
  const sc = $("schede"); sc.innerHTML = "";
  if (SP.length > 1) SP.forEach((p, i) => {
    const e = document.createElement("button");
    e.type = "button"; e.className = "scheda";
    e.textContent = p.filter(Boolean).join("·");
    if (i === doppiaIx) e.setAttribute("aria-current", "true");
    e.onclick = () => { doppiaIx = i; disegnaSfoglio(); };
    sc.appendChild(e);
  });
  $("prec").disabled = doppiaIx === 0;
  $("succ").disabled = doppiaIx === SP.length - 1;
}

// Sezione del taccuino: una striscia piccola sotto le pagine, che serve da indice.
// Piatti ai lati, la guida e gli 8 posti dei quaterni come pastiglie nel colore della carta; i posti liberi sono appena accennati.
// Spessori non in scala. Un clic su una parte la mostra nello sfoglio.
function disegnaSezione() {
  const t = T(), pila = s.includi ? s.pila : [];
  const H = 40, SP = 4, CART = 6, GU = 5, Q = 18, M = 2;   // unità del disegno; M = margine per il contorno di selezione
  const parti = [];
  let x = M;
  const blocco = (cls, w, colore) =>
    `<rect class="${cls}" x="${x}" y="${M}" width="${w}" height="${H}" rx="${Math.min(w / 2, 5)}"${colore ? ` style="fill:${colore}"` : ""}/>`;
  const parte = (id, etichetta, w, cls, colore) => {
    parti.push(`<g class="parte${sel === id ? " sel" : ""}" data-s="${id}" tabindex="0" role="button" aria-label="${esc(etichetta)}"${sel === id ? ' aria-current="true"' : ""}>
      <title>${esc(etichetta)}</title><rect class="presa" x="${x - SP / 2}" y="0" width="${w + SP}" height="${H + 2 * M}"/>${blocco(cls, w, colore)}</g>`);
    x += w + SP;
  };
  parte(FRONTE, t.fronte, CART, "cartone-s");
  parte(GUIDA, `${t.guida} · ${t.fissa}`, GU, "foglio", GUIDA_CARTA);
  for (let i = 0; i < MAX_QUATERNI; i++) {
    const k = pila[i];
    if (k) parte(i, `${t.quaternoDiN(i + 1, MAX_QUATERNI)} · ${t.carte[k].nome}`, Q, "foglio", CARTE[k].sezione);
    else { parti.push(`<g><title>${esc(t.postoLibero(i + 1))}</title>${blocco("libero", Q)}</g>`); x += Q + SP; }
  }
  parte(RETRO, t.retro, CART, "cartone-s");
  const svg = $("sezione");
  svg.setAttribute("viewBox", `0 0 ${x - SP + M} ${H + 2 * M}`);
  svg.innerHTML = parti.join("");
}

function disegnaPila() {
  const t = T(), n = s.pila.length;
  const guida = `<li class="${sel === GUIDA ? "sel" : ""}"><button type="button" class="apri" data-i="-1">
      <span class="n">·</span><span class="chip" style="background:${GUIDA_CARTA}"></span><span>${t.guida}</span></button>
      <span class="fissa">${t.fissa}</span></li>`;
  $("pila").innerHTML = guida + s.pila.map((k, i) => `<li class="${i === sel ? "sel" : ""}">
      <span class="n">${i + 1}</span>
      <button type="button" class="apri" data-i="${i}"><span class="chip" style="background:${CARTE[k].carta}"></span><span>${esc(t.carte[k].nome)}</span></button>
      <button type="button" class="az" data-a="su" data-i="${i}" aria-label="${t.su}" ${i === 0 ? "disabled" : ""}>↑</button>
      <button type="button" class="az" data-a="giu" data-i="${i}" aria-label="${t.giu}" ${i === n - 1 ? "disabled" : ""}>↓</button>
      <button type="button" class="az" data-a="togli" data-i="${i}" aria-label="${t.togli}" title="${t.togli}">×</button>
    </li>`).join("") +
    // i posti liberi fino a 8: l'elenco ha sempre la stessa altezza e i riquadri «aggiungi» non si spostano
    Array.from({ length: Math.max(0, MAX_QUATERNI - n) }, (_, j) => `<li class="libero">
      <span class="n">${n + j + 1}</span><span class="chip vuoto"></span><span>${t.libero}</span></li>`).join("");
  $("conteggio").textContent = t.conteggio(n, MAX_QUATERNI);
  $("avviso").textContent = n >= MAX_QUATERNI ? t.pieno(MAX_QUATERNI) : t.mancano(MAX_QUATERNI - n);
  $("avviso").classList.toggle("ok", n >= MAX_QUATERNI);
  $("svuota").disabled = !n;
  $("codice").textContent = codice();
  // un pulsante per carta; la descrizione della carta si legge sotto le pagine quando la si sfoglia
  const pieno = n >= MAX_QUATERNI;
  // una carta per riquadro: colore, nome, descrizione e «+»
  $("tipi").innerHTML = Object.keys(CARTE).map(k => `<li><button type="button" class="riquadro" data-k="${k}" ${pieno ? "disabled" : ""}
      aria-label="${esc(t.aggiungiCarta(t.carte[k].nome))}">
      <span class="chip grande" style="background:${CARTE[k].carta}"></span>
      <span class="t"><b>${esc(t.carte[k].nome)}</b><small>${esc(t.carte[k].desc)}</small></span>
      <span class="piu" aria-hidden="true">+</span></button></li>`).join("");
  $("blocco-taccuino").hidden = !s.includi;
  $("includi").checked = s.includi;
}

function contatore(id, chip, nome, desc, q) {
  return `<li><span class="chip" style="background:${chip}"></span>
    <span class="t">${esc(nome)}${desc ? `<small>${esc(desc)}</small>` : ""}</span>
    <span class="quantita"><button type="button" class="quad" data-c="${id}" data-d="-1" aria-label="${T().meno}: ${esc(nome)}" ${q ? "" : "disabled"}>−</button>
    <span class="qta" aria-live="polite">${q}</span>
    <button type="button" class="quad" data-c="${id}" data-d="1" aria-label="${T().piu}: ${esc(nome)}">+</button></span></li>`;
}
function disegnaContatori() {
  const t = T();
  $("ricariche").innerHTML = Object.keys(CARTE).map(k =>
    contatore(k, CARTE[k].carta, t.nomeQuaterno(t.carte[k].nome), "", s.ricariche[k])).join("");
  $("altro").innerHTML = contatore("archivio", "#cfcac2", t.archivio, t.archivioDesc, s.archivio);
}

// Righe del riepilogo.
function righeRiepilogo() {
  const r = [];
  if (s.includi) {
    const conta = { B: 0, Y: 0, L: 0 }; s.pila.forEach(k => conta[k]++);
    r.push({ chiave: "copertina", q: 1, sotto: Object.keys(conta).filter(k => conta[k]).map(k => ({ chiave: k, q: conta[k] })) });
  }
  Object.keys(CARTE).forEach(k => { if (s.ricariche[k]) r.push({ chiave: k, q: s.ricariche[k] }); });
  if (s.archivio) r.push({ chiave: "archivio", q: s.archivio });
  return r;
}
const codice = () => "atlantico/" + s.pila.join("");

// Senza prezzi: non sono ancora decisi. «Prenota» apre il modulo (moduli.js) con le carte già scelte.
function disegnaRiepilogo() {
  const t = T();
  const nome = k => k === "copertina" ? t.rigaCopertina : k === "archivio" ? t.archivio : t.nomeQuaterno(t.carte[k].nome);
  const riga = (k, q, sotto) => `<li${sotto ? ' class="sub"' : ""}><span>${esc(nome(k))}</span><span class="qx">× ${q}</span></li>`;
  $("righe").innerHTML = righeRiepilogo().map(x => x.chiave !== "copertina" ? riga(x.chiave, x.q)
    : `<li><span>${t.rigaTaccuino}<span class="qx blocco">${esc(codice())}</span></span></li>` + riga("copertina", 1, true) + x.sotto.map(y => riga(y.chiave, y.q, true)).join("")).join("");
  const pronto = s.includi && completo();
  [$("prenota"), $("barra-prenota")].filter(Boolean).forEach(b => { b.disabled = !pronto; b.dataset.carte = pronto ? s.pila.join("") : ""; });
  $("prenota-nota").textContent = pronto ? t.impegno : t.mancano(MAX_QUATERNI - s.pila.length);
}

function disegnaTesti() {
  const t = T();
  document.documentElement.lang = lingua;
  document.querySelectorAll("[data-t]").forEach(e => { const v = t[e.dataset.t]; if (typeof v === "string") e.textContent = v; });
  const langs = Object.keys(TESTI);
  if ($("lingue")) $("lingue").innerHTML = langs.length > 1 && !LINGUA_FISSA ? langs.map(l =>
    `<button type="button" data-l="${l}" aria-pressed="${l === lingua}">${TESTI[l].lingua}</button>`).join("") : "";
}

function tutto() { disegnaTesti(); disegnaPila(); disegnaContatori(); disegnaSezione(); disegnaSfoglio(); disegnaRiepilogo(); salva(); }

// ---------- eventi ----------
$("pila").onclick = e => {
  const b = e.target.closest("button"); if (!b) return;
  const i = +b.dataset.i, a = b.dataset.a, p = s.pila;
  if (a === "su" && i > 0) { [p[i - 1], p[i]] = [p[i], p[i - 1]]; sel = i - 1; }
  else if (a === "giu" && i < p.length - 1) { [p[i + 1], p[i]] = [p[i], p[i + 1]]; sel = i + 1; }
  else if (a === "togli") { p.splice(i, 1); if (sel >= p.length) sel = p.length ? p.length - 1 : FRONTE; }
  else if (!a) { sel = i; doppiaIx = 0; }
  tutto();
};
$("tipi").onclick = e => {
  const b = e.target.closest("button[data-k]"); if (!b) return;
  if (s.pila.length >= MAX_QUATERNI) return;
  s.pila.push(b.dataset.k); sel = s.pila.length - 1; doppiaIx = 0; tutto();
};
const suContatore = e => {
  const b = e.target.closest("button[data-c]"); if (!b) return;
  const c = b.dataset.c, d = +b.dataset.d;
  if (c === "archivio") s.archivio = Math.max(0, s.archivio + d);
  else s.ricariche[c] = Math.max(0, s.ricariche[c] + d);
  disegnaContatori(); disegnaRiepilogo(); salva();
  const di = document.querySelector(`button[data-c="${c}"][data-d="${d}"]`); if (di && !di.disabled) di.focus();
};
$("ricariche").onclick = suContatore; $("altro").onclick = suContatore;
$("includi").onchange = e => { s.includi = e.target.checked; if (!s.includi && sel >= 0) sel = FRONTE; tutto(); };
$("base").onclick = () => { s.pila = [...BASE]; sel = GUIDA; doppiaIx = 0; tutto(); };
$("svuota").onclick = () => { s.pila = []; sel = FRONTE; doppiaIx = 0; tutto(); };
// sezione: clic (o Invio) su una parte per sfogliarla
const daSezione = e => {
  const g = e.target.closest("[data-s]"); if (!g) return;
  sel = +g.dataset.s; doppiaIx = 0; tutto();
  const n = document.querySelector(`#sezione [data-s="${sel}"]`); if (n && e.type === "keydown") n.focus();
};
$("sezione").onclick = daSezione;
$("sezione").onkeydown = e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); daSezione(e); } };
$("prec").onclick = () => { if (doppiaIx > 0) { doppiaIx--; disegnaSfoglio(); } };
$("succ").onclick = () => { if (doppiaIx < doppie().length - 1) { doppiaIx++; disegnaSfoglio(); } };
if ($("lingue")) $("lingue").onclick = e => { const b = e.target.closest("button[data-l]"); if (b) { lingua = b.dataset.l; tutto(); } };
document.addEventListener("keydown", e => {
  if (e.target.closest && e.target.closest("input,textarea")) return;
  if (e.key === "ArrowLeft") $("prec").click();
  if (e.key === "ArrowRight") $("succ").click();
});

tutto();
})();
