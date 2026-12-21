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
const MEMO = "atlantico.configuratore.v2";   // v2: il taccuino parte vuoto (22/12/2026)
// Il taccuino si compra solo completo: 8 quaterni su 8 (deciso da Paolo il 22/12/2026).
const completo = () => s.pila.length === MAX_QUATERNI;
// cosa si sfoglia: -2 copertina (fronte), -1 guida, 0…7 quaterni, -3 retro
const FRONTE = -2, GUIDA = -1, RETRO = -3;

// ---------- stato ----------
let lingua = scegliLingua();
let s = carica() || { pila: [], includi: true, ricariche: { B: 0, Y: 0, L: 0 }, archivio: 0 };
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
  if (dallaLanding) s = { pila: [], includi: true, ricariche: { B: 0, Y: 0, L: 0 }, archivio: 0 };
  else s.includi = true;
  if (r && CARTE[r]) { s.includi = false; s.ricariche[r] = 1; }
  if (q.get("archivio") === "1") { s.includi = false; s.archivio = 1; }
  if (q.get("taccuino") === "1") s.includi = true;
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
  const q = new URLSearchParams(location.search).get("lang");
  if (q && TESTI[q]) return q;
  const nav = (navigator.language || "").slice(0, 2);
  return TESTI[nav] ? nav : (TESTI.en ? "en" : Object.keys(TESTI)[0]);
}
function carica() {
  try {
    const v = JSON.parse(localStorage.getItem(MEMO));
    if (v && Array.isArray(v.pila) && v.pila.length <= MAX_QUATERNI && v.pila.every(k => CARTE[k])) return v;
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
  if (tipo === "F" || tipo === "R") return cartone(tipo);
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

// Sezione del taccuino vista dalla testa: dorso in alto, piatti ai lati, dentro la guida e gli 8 posti dei quaterni.
// Ogni quaterno è disegnato con i suoi 4 bifogli piegati, nel colore della carta; i posti liberi sono tratteggiati.
// Spessori non in scala. Un clic su una parte la mostra nello sfoglio.
function disegnaSezione() {
  const t = T(), pila = s.includi ? s.pila : [];
  const CART = 5, SP = 1.2, GU = 2, Q = (92 - 2 * CART - GU - 10 * SP) / MAX_QUATERNI;   // larghezze in unità del disegno (100 × 140)
  const Y0 = 4, Y1 = 136, PIEGA = 11;
  const parti = [];
  const gruppo = (id, etichetta, x, w, dentro) => parti.push(
    `<g class="parte${sel === id ? " sel" : ""}" data-s="${id}" tabindex="0" role="button" aria-label="${esc(etichetta)}"${sel === id ? ' aria-current="true"' : ""}>
      <title>${esc(etichetta)}</title><rect class="presa" x="${x - SP / 2}" y="0" width="${w + SP}" height="140"/>${dentro}</g>`);
  // fascicolo piegato: n bifogli a U, la piega verso il dorso
  const fascicolo = (x, w, n, colore) => {
    let d = "";
    for (let j = 0; j < n; j++) {
      const xl = x + j * w / (2 * n), xr = x + w - j * w / (2 * n), yt = PIEGA + j * 1.6, m = (xl + xr) / 2;
      const path = `M${xl} ${Y1}V${yt + 4}Q${xl} ${yt} ${m} ${yt}Q${xr} ${yt} ${xr} ${yt + 4}V${Y1}`;
      d += `<path class="foglio" d="${path}${j === 0 ? "Z" : ""}" style="fill:${j === 0 ? colore : "none"}"/>`;
    }
    return d;
  };
  let x = 4;
  gruppo(FRONTE, t.fronte, x, CART, `<rect class="cartone-s" x="${x}" y="${Y0}" width="${CART}" height="${Y1 - Y0}"/>`);
  x += CART + SP;
  gruppo(GUIDA, `${t.guida} · ${t.fissa}`, x, GU, fascicolo(x, GU, 1, GUIDA_CARTA));
  x += GU + SP;
  for (let i = 0; i < MAX_QUATERNI; i++) {
    const k = pila[i];
    if (k) gruppo(i, `${t.quaternoDiN(i + 1, MAX_QUATERNI)} · ${t.carte[k].nome}`, x, Q, fascicolo(x, Q, 4, CARTE[k].sezione));
    else parti.push(`<rect class="libero" x="${x}" y="${PIEGA}" width="${Q}" height="${Y1 - PIEGA}"><title>${esc(t.postoLibero(i + 1))}</title></rect>`);
    x += Q + SP;
  }
  gruppo(RETRO, t.retro, x, CART, `<rect class="cartone-s" x="${x}" y="${Y0}" width="${CART}" height="${Y1 - Y0}"/>`);
  // dorso: la tela che unisce i due piatti
  $("sezione").innerHTML = `<rect class="dorso-s" x="4" y="${Y0}" width="92" height="4.5"/>` + parti.join("");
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
    </li>`).join("") + (n ? "" : `<li class="vuoto-pila"><span class="nota">${esc(t.pilaVuota(MAX_QUATERNI))}</span></li>`);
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

// Righe del carrello: le stesse che andranno a Shopify al passo 2.
function righeCarrello() {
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

// ---------- negozio ----------
const SHOP = window.ATLANTICO_SHOP;
let negozio = null, statoNegozio = "carico", inCorso = false;     // negozio: { chiave: {id, prezzo, valuta, disponibile} }

async function caricaNegozio() {
  try { negozio = await SHOP.prodotti(lingua); statoNegozio = "ok"; }
  catch (e) { console.error(e); statoNegozio = "errore"; }
  disegnaRiepilogo();
}
const variante = k => negozio && negozio[k];
const importo = (k, q) => variante(k) ? variante(k).prezzo * q : null;
function soldi(n) {
  if (n == null) return "—";
  const valuta = Object.values(negozio).find(Boolean).valuta;
  return new Intl.NumberFormat(lingua, { style: "currency", currency: valuta }).format(n);
}
function totaleRiga(x) {
  if (x.chiave !== "copertina") return importo(x.chiave, x.q);
  const parti = [importo("copertina", 1), ...x.sotto.map(y => importo(y.chiave, y.q))];
  return parti.some(v => v == null) ? null : parti.reduce((a, b) => a + b, 0);
}
// le chiavi servono a tutto il carrello; mancante o esaurita = non si può comprare
const chiaviUsate = r => [...new Set(r.flatMap(x => x.chiave === "copertina" ? ["copertina", ...x.sotto.map(y => y.chiave)] : [x.chiave]))];

function disegnaRiepilogo() {
  const t = T(), r = righeCarrello();
  const nome = k => k === "copertina" ? t.rigaCopertina : k === "archivio" ? t.archivio : t.nomeQuaterno(t.carte[k].nome);
  const P = v => `<span class="prezzo">${statoNegozio === "ok" ? soldi(v) : "—"}</span>`;
  let tot = 0;
  const html = r.map(x => {
    const v = totaleRiga(x); tot = v == null || tot == null ? null : tot + v;
    if (x.chiave === "copertina") {
      return `<li><span>${t.rigaTaccuino}<span class="qx blocco">${esc(codice())}</span></span>${P(v)}</li>` +
        `<li class="sub"><span>${t.rigaCopertina} <span class="qx">× 1</span></span>${P(importo("copertina", 1))}</li>` +
        x.sotto.map(y => `<li class="sub"><span>${esc(nome(y.chiave))} <span class="qx">× ${y.q}</span></span>${P(importo(y.chiave, y.q))}</li>`).join("");
    }
    return `<li><span>${esc(nome(x.chiave))} <span class="qx">× ${x.q}</span></span>${P(v)}</li>`;
  }).join("");
  $("righe").innerHTML = r.length
    ? html + `<li class="totale"><span>${t.totale}</span>${P(tot)}</li>`
    : `<li><span class="nota">${t.vuoto}</span></li>`;

  const mancano = statoNegozio === "ok" ? chiaviUsate(r).filter(k => !variante(k) || !variante(k).disponibile) : [];
  const btn = $("acquista"), nota = $("acquista-nota");
  const incompleto = s.includi && !completo();
  btn.disabled = inCorso || statoNegozio !== "ok" || !r.length || mancano.length > 0 || incompleto;
  btn.textContent = inCorso ? t.preparo : t.acquista;
  // barra fissa in alto: stesso totale e stesso pulsante
  if ($("barra-totale")) $("barra-totale").textContent = statoNegozio === "ok" && r.length ? soldi(tot) : "—";
  if ($("barra-acquista")) { $("barra-acquista").disabled = btn.disabled; $("barra-acquista").textContent = btn.textContent; }
  nota.textContent = statoNegozio === "carico" ? t.caricoPrezzi
    : statoNegozio === "errore" ? t.erroreNegozio
    : incompleto ? t.mancano(MAX_QUATERNI - s.pila.length)
    : mancano.length ? t.esaurito(mancano.map(nome).join(", "))
    : t.spedizione;
  $("prova").hidden = !SHOP.prova;
}

// Righe per Shopify. La composizione va nel carrello due volte:
// come attributo del carrello (si legge nell'ordine) e come proprietà della riga copertina.
function rigaShopify(k, q, attributi) { return { id: variante(k).id, q, attributi }; }
function datiCarrello() {
  const righe = [], attributi = {};
  if (s.includi) {
    const c = codice(), conta = { B: 0, Y: 0, L: 0 }; s.pila.forEach(k => conta[k]++);
    const nomiIt = TESTI.it ? TESTI.it.carte : T().carte;
    attributi["composizione"] = c;
    attributi["quaterni in ordine"] = s.pila.map((k, i) => `${i + 1} ${nomiIt[k].nome}`).join(", ");
    righe.push(rigaShopify("copertina", 1, { "composizione": c }));
    Object.keys(conta).forEach(k => { if (conta[k]) righe.push(rigaShopify(k, conta[k], { "per il taccuino": c })); });
  }
  Object.keys(CARTE).forEach(k => { if (s.ricariche[k]) righe.push(rigaShopify(k, s.ricariche[k])); });
  if (s.archivio) righe.push(rigaShopify("archivio", s.archivio));
  return { righe, attributi };
}

// Il checkout di Shopify non si apre dentro un iframe: va nella finestra principale.
// Se la pagina che ci ospita lo impedisce, resta un link che apre il pagamento in una nuova scheda.
function vaiAlPagamento(url) {
  const link = $("continua");
  link.href = url;
  if (window.top === window.self) { location.href = url; return; }
  try { window.top.location.href = url; }
  catch (e) { link.hidden = false; return; }
  setTimeout(() => { link.hidden = false; }, 1500);   // se la navigazione è stata bloccata in silenzio
}

async function acquista() {
  if (inCorso) return;
  inCorso = true; $("continua").hidden = true; disegnaRiepilogo();
  try {
    const { righe, attributi } = datiCarrello();
    const cart = await SHOP.creaCarrello(righe, attributi, lingua);
    vaiAlPagamento(cart.checkoutUrl);
  } catch (e) {
    console.error(e);
    inCorso = false; disegnaRiepilogo(); $("acquista-nota").textContent = T().erroreCarrello;
    return;
  }
  inCorso = false; disegnaRiepilogo();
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
$("acquista").onclick = acquista;
if ($("barra-acquista")) $("barra-acquista").onclick = acquista;
document.addEventListener("keydown", e => {
  if (e.target.closest && e.target.closest("input,textarea")) return;
  if (e.key === "ArrowLeft") $("prec").click();
  if (e.key === "ArrowRight") $("succ").click();
});

tutto();
caricaNegozio();
})();
