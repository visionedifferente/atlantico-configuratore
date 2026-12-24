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
// parti del taccuino: -2 copertina (fronte), -1 guida, 0…7 quaterni, -3 retro
const FRONTE = -2, GUIDA = -1, RETRO = -3;

// ---------- stato ----------
// Si parte dal taccuino base già pieno (deciso il 23/12/2026). Un taccuino lasciato vuoto non si ricorda: alla visita dopo riparte dalla base.
let lingua = scegliLingua();
let s = carica() || { pila: [...BASE], includi: true, ricariche: { B: 0, Y: 0, L: 0 }, archivio: 0 };
let V = [], ix = 0;                  // le vedute da sfogliare, dalla copertina al retro, e quella aperta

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

// ---------- sfoglio ----------
// Si sfoglia il taccuino intero, come dal vero: copertina, guida, quaterni nell'ordine scelto, retro.
// Le doppie uguali di seguito si vedono una volta sola: quattro quaterni bianchi in fila hanno una veduta sola.
// Ogni veduta: le due pagine [tipo, numero], le parti che si vedono, e «di» = la parte principale.
function vedute() {
  const p = s.includi ? s.pila : [], dentro = ["I", 1], v = [{ pg: [null, ["F", 1]], parti: [FRONTE] }];
  v.push({ pg: [dentro, ["G", 1]], parti: [GUIDA] }, { pg: [["G", 2], ["G", 3]], parti: [GUIDA] });
  let prima = ["G", 4], parte = GUIDA;
  for (let i = 0; i < p.length;) {
    let j = i; while (p[j + 1] === p[i]) j++;
    v.push({ pg: [prima, [p[i], 1]], parti: [parte, i] });
    v.push({ pg: [[p[i], 2], [p[i], 3]], parti: Array.from({ length: j - i + 1 }, (_, k) => i + k), gruppo: true });
    prima = [p[i], 16]; parte = j; i = j + 1;
  }
  v.push({ pg: [prima, dentro], parti: [parte] }, { pg: [["R", 1], null], parti: [RETRO] });
  return v;
}
// la veduta che mostra meglio una parte: per un quaterno le sue pagine interne, per la guida la prima
const vedutaDi = id => Math.max(0, V.findIndex(v => v.parti.includes(id) && (id < 0 || v.gruppo)));
const scelte = () => V[ix].gruppo || V[ix].parti.length === 1 ? V[ix].parti : V[ix].parti.slice(1);

// copertina: cartone grigio con le scritte impresse a secco, stesse posizioni e corpi di genera.py (mm sul cartone 104 × 144)
function cartone(tipo) {
  const d = document.createElement("div");
  d.className = "pg cartone";
  const mm = v => `${v / 104 * 100}cqw`, pt = v => `${v * 25.4 / 72 / 104 * 100}cqw`;
  const righe = tipo === "I" ? [] : tipo === "R"
    ? [["taccuino a quaterni", 400, 7, 118], ["carta bianca · gialla · lucido", 300, 7, 122.5], ["visionedifferente · torino", 300, 7, 127]]
    : [["atlantico", 400, 16, 132]];
  d.innerHTML = righe.map(([txt, w, p, y]) => {
    const x = tipo === "R" ? "left:50%;transform:translateX(-50%)" : `left:${mm(10)}`;
    return `<span class="secco" style="${x};top:calc(${mm(y)} - ${pt(p)}*0.87);font-size:${pt(p)};font-weight:${w}">${txt}</span>`;
  }).join("");
  d.setAttribute("role", "img");
  d.setAttribute("aria-label", tipo === "R" ? T().retro : tipo === "I" ? T().interno : T().fronte);
  return d;
}

function pagina(tipo, n) {
  const d = document.createElement("div");
  if (!n) { d.className = "pg vuota"; return d; }
  if (tipo === "I") return cartone(tipo);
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
const foglio = x => x ? pagina(...x) : pagina("", 0);
function titoloVeduta(v) {
  const t = T();
  if (v.parti[0] === FRONTE) return [t.fronte, t.copertinaNota];
  if (v.parti[0] === RETRO) return [t.retro, t.copertinaNota];
  const q = scelte().filter(i => i >= 0);
  if (!q.length) return [`${t.guida} · ${t.fissa}`, t.guidaDesc];
  const k = s.pila[q[0]];
  return [`${q.length > 1 ? t.quaterniDaA(q[0] + 1, q[q.length - 1] + 1) : t.quaternoDiN(q[0] + 1, MAX_QUATERNI)} · ${t.carte[k].nome}`, t.carte[k].desc];
}
function disegnaSfoglio() {
  const v = V[ix], [titolo, nota] = titoloVeduta(v);
  $("sf-titolo").textContent = titolo; $("sf-nota").textContent = nota;
  $("doppia").replaceChildren(foglio(v.pg[0]), foglio(v.pg[1]));
  $("schede").innerHTML = `<span class="conta">${ix + 1} / ${V.length}</span>`;
  $("prec").disabled = ix === 0; $("succ").disabled = ix === V.length - 1;
}

// Il foglio gira: davanti la pagina che si lascia, dietro quella che arriva. La copertina chiusa invece sfuma.
const CALMO = matchMedia("(prefers-reduced-motion:reduce)");
let giro = null;
function vaiA(n) {
  if (n < 0 || n >= V.length || n === ix) return;
  if (giro) giro();
  const dp = $("doppia"), da = V[ix], verso = n > ix ? 1 : -1, a = V[n];
  ix = n; disegnaPila(); disegnaSezione(); disegnaSfoglio();
  if (CALMO.matches || !dp.animate) return;
  if ([da, a].some(v => v.pg.some(x => !x))) { dp.animate([{ opacity: .25 }, { opacity: 1 }], { duration: 260, easing: "ease-out" }); return; }
  const [sx, dx] = dp.children, resta = foglio(verso > 0 ? da.pg[0] : da.pg[1]), gira = document.createElement("div");
  resta.classList.add("resta", verso > 0 ? "sx" : "dx");
  gira.className = "gira " + (verso > 0 ? "dx" : "sx"); gira.setAttribute("aria-hidden", "true");
  const fronte = foglio(verso > 0 ? da.pg[1] : da.pg[0]), dietro = foglio(verso > 0 ? a.pg[0] : a.pg[1]);
  fronte.classList.add(verso > 0 ? "sta-dx" : "sta-sx"); dietro.classList.add("dietro", verso > 0 ? "sta-sx" : "sta-dx");
  gira.append(fronte, dietro); dp.append(resta, gira);
  const m = gira.animate([{ transform: "rotateY(0)" }, { transform: `rotateY(${-180 * verso}deg)` }], { duration: 560, easing: "cubic-bezier(.45,.05,.25,1)", fill: "forwards" });
  giro = () => { giro = null; m.cancel(); gira.remove(); resta.remove(); };
  m.onfinish = () => giro && giro();
}

// Sezione del taccuino: una striscia piccola sotto le pagine, che serve da indice.
// Piatti ai lati, la guida e gli 8 posti dei quaterni come pastiglie nel colore della carta; i posti liberi sono appena accennati.
// Spessori non in scala. Un clic su una parte la mostra nello sfoglio.
function disegnaSezione() {
  const t = T(), pila = s.includi ? s.pila : [], accese = scelte();
  const H = 40, SP = 4, CART = 6, GU = 5, Q = 18, M = 2;   // unità del disegno; M = margine per il contorno di selezione
  const parti = [];
  let x = M;
  const blocco = (cls, w, colore) =>
    `<rect class="${cls}" x="${x}" y="${M}" width="${w}" height="${H}" rx="${Math.min(w / 2, 5)}"${colore ? ` style="fill:${colore}"` : ""}/>`;
  const parte = (id, etichetta, w, cls, colore) => {
    const qui = accese.includes(id);
    parti.push(`<g class="parte${qui ? " sel" : ""}" data-s="${id}" tabindex="0" role="button" aria-label="${esc(etichetta)}"${qui ? ' aria-current="true"' : ""}>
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
  const t = T(), n = s.pila.length, accese = scelte();
  const guida = `<li class="${accese.includes(GUIDA) ? "sel" : ""}"><button type="button" class="apri" data-i="-1">
      <span class="n">·</span><span class="chip" style="background:${GUIDA_CARTA}"></span><span>${t.guida}</span></button>
      <span class="fissa">${t.fissa}</span></li>`;
  $("pila").innerHTML = guida + s.pila.map((k, i) => `<li class="mobile${accese.includes(i) ? " sel" : ""}" data-i="${i}">
      <span class="maniglia" aria-hidden="true"></span><span class="n">${i + 1}</span>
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

function tutto(mostra) { V = vedute(); ix = mostra === undefined ? Math.min(ix, V.length - 1) : vedutaDi(mostra); if (giro) giro(); disegnaTesti(); disegnaPila(); disegnaContatori(); disegnaSezione(); disegnaSfoglio(); disegnaRiepilogo(); salva(); }

// ---------- eventi ----------
const sposta = (da, a) => { s.pila.splice(a, 0, s.pila.splice(da, 1)[0]); tutto(a); };
let presa = false;                     // finito un trascinamento, il clic che segue non conta
$("pila").onclick = e => {
  const b = e.target.closest("button"); if (!b || presa) return;
  const i = +b.dataset.i, a = b.dataset.a, p = s.pila;
  if (a === "su" && i > 0) sposta(i, i - 1);
  else if (a === "giu" && i < p.length - 1) sposta(i, i + 1);
  else if (a === "togli") { p.splice(i, 1); tutto(p.length ? Math.min(i, p.length - 1) : FRONTE); }
  else if (!a) { vaiA(vedutaDi(i)); return; }
  if (a) { const n = $("pila").querySelector(`button[data-a="${a}"][data-i="${a === "su" ? i - 1 : a === "giu" ? i + 1 : i}"]`); if (n && !n.disabled) n.focus({ preventScroll: true }); }
};
// Trascinare un quaterno: col mouse da tutta la riga, col dito dalla maniglia (il resto della riga fa scorrere la pagina).
// La riga segue il puntatore subito, le altre si scostano; al rilascio si riscrive l'ordine.
$("pila").addEventListener("pointerdown", e => {
  const li = e.target.closest("li.mobile");
  if (!li || e.button || e.target.closest(".az") || (e.pointerType !== "mouse" && !e.target.closest(".maniglia"))) return;
  const righe = [...$("pila").querySelectorAll("li.mobile")], da = righe.indexOf(li), passo = li.offsetHeight, y0 = e.clientY;
  let a = da, mosso = false;
  if (e.target.closest(".maniglia")) e.preventDefault();
  const muovi = m => {
    if (m.pointerId !== e.pointerId) return;
    let d = m.clientY - y0;
    if (!mosso) { if (Math.abs(d) < 4) return; mosso = presa = true; li.classList.add("presa"); $("pila").classList.add("sposta"); getSelection().removeAllRanges(); }
    d = Math.max(-da * passo, Math.min((righe.length - 1 - da) * passo, d));
    li.style.transform = `translateY(${d}px)`;
    a = da + Math.round(d / passo);
    righe.forEach((x, i) => { if (x !== li) x.style.transform = i > da && i <= a ? `translateY(${-passo}px)` : i < da && i >= a ? `translateY(${passo}px)` : ""; });
  };
  const fine = m => {
    if (m.pointerId !== e.pointerId) return;
    ["pointermove", "pointerup", "pointercancel"].forEach((n, i) => removeEventListener(n, i ? fine : muovi));
    if (!mosso) return;
    $("pila").classList.remove("sposta");
    if (m.type === "pointerup" && a !== da) sposta(da, a); else { li.classList.remove("presa"); righe.forEach(x => { x.style.transform = ""; }); }
    setTimeout(() => { presa = false; }, 0);
  };
  addEventListener("pointermove", muovi); addEventListener("pointerup", fine); addEventListener("pointercancel", fine);
});
$("tipi").onclick = e => {
  const b = e.target.closest("button[data-k]"); if (!b) return;
  if (s.pila.length >= MAX_QUATERNI) return;
  s.pila.push(b.dataset.k); tutto(s.pila.length - 1);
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
$("includi").onchange = e => { s.includi = e.target.checked; tutto(s.includi ? undefined : FRONTE); };
$("base").onclick = () => { s.pila = [...BASE]; tutto(FRONTE); };
$("svuota").onclick = () => { s.pila = []; tutto(FRONTE); };
// sezione: clic (o Invio) su una parte per sfogliarla
const daSezione = e => {
  const g = e.target.closest("[data-s]"); if (!g) return;
  const id = +g.dataset.s; vaiA(vedutaDi(id));
  const n = document.querySelector(`#sezione [data-s="${id}"]`); if (n && e.type === "keydown") n.focus();
};
$("sezione").onclick = daSezione;
$("sezione").onkeydown = e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); daSezione(e); } };
$("prec").onclick = () => vaiA(ix - 1);
$("succ").onclick = () => vaiA(ix + 1);
// si sfoglia anche toccando le pagine (a destra avanti, a sinistra indietro) o strisciando col dito
let tocco = null;
$("doppia").addEventListener("pointerdown", e => { tocco = [e.clientX, e.clientY]; });
$("doppia").addEventListener("click", e => {
  const r = $("doppia").getBoundingClientRect(), d = tocco ? e.clientX - tocco[0] : 0;
  if (Math.abs(d) > 10) return;
  vaiA(ix + (ix === 0 || (ix < V.length - 1 && e.clientX > r.left + r.width / 2) ? 1 : -1));
});
$("doppia").addEventListener("pointerup", e => { if (!tocco) return; const d = e.clientX - tocco[0]; if (Math.abs(d) > 30 && Math.abs(d) > 1.5 * Math.abs(e.clientY - tocco[1])) vaiA(ix + (d < 0 ? 1 : -1)); });
if ($("lingue")) $("lingue").onclick = e => { const b = e.target.closest("button[data-l]"); if (b) { lingua = b.dataset.l; tutto(); } };
document.addEventListener("keydown", e => {
  if (e.target.closest && e.target.closest("input,textarea")) return;
  if (e.key === "ArrowLeft") $("prec").click();
  if (e.key === "ArrowRight") $("succ").click();
});

tutto(FRONTE);
})();
