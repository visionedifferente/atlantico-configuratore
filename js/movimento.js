// atlantico · movimento della landing. Tutto in codice, senza librerie (scelta di Paolo del 22/12/2026, al posto di Lottie).
//  1. titolo «atlantico»: il peso delle lettere cresce e cala in onda, come la pressione della penna. Continuo.
//  2. frase di chiusura: le parole si mescolano e tornano in ordine, come i quaterni nel dorso. Continuo.
//  3. carte: disegni astratti a penna e a matita che si tracciano al passaggio del cursore (sul telefono quando si vedono).
// Chi ha chiesto meno movimento al sistema (prefers-reduced-motion) vede tutto fermo e i disegni già fatti.
(() => {
"use strict";
const FERMO = matchMedia("(prefers-reduced-motion: reduce)").matches;
const NS = "http://www.w3.org/2000/svg";

// ---------- 1. titolo ----------
function titolo(el) {
  const parola = el.textContent;
  el.setAttribute("aria-label", parola);
  el.innerHTML = [...parola].map((c, i) => `<span class="lettera" data-c="${c}" style="--i:${i}" aria-hidden="true"><i>${c}</i></span>`).join("");
  el.classList.add("onda");
}

// ---------- 2. chiusura: parole che si rimettono in ordine ----------
function chiusura(el) {
  const testo = el.textContent.trim();
  el.setAttribute("aria-label", testo);
  const parole = testo.split(/\s+/).map((p, i) => {
    const s = document.createElement("span");
    s.className = "parola"; s.textContent = p; s.dataset.i = i; s.setAttribute("aria-hidden", "true");
    return s;
  });
  el.textContent = "";
  parole.forEach((s, i) => { el.append(s); if (i < parole.length - 1) el.append(" "); });
  el.classList.add("riordina");
  if (FERMO) return;

  // FLIP: si misura, si sposta nel DOM, si fa partire ogni parola dalla posizione vecchia
  const disponi = ordine => {
    const prima = new Map(parole.map(s => [s, s.getBoundingClientRect()]));
    el.textContent = "";
    ordine.forEach((s, i) => { el.append(s); if (i < ordine.length - 1) el.append(" "); });
    ordine.forEach(s => {
      const a = prima.get(s), b = s.getBoundingClientRect();
      s.style.transition = "none";
      s.style.transform = `translate(${a.left - b.left}px,${a.top - b.top}px)`;
    });
    requestAnimationFrame(() => requestAnimationFrame(() => ordine.forEach((s, i) => {
      s.style.transition = `transform .9s cubic-bezier(.65,0,.25,1) ${i * 35}ms`;
      s.style.transform = "";
    })));
  };
  // un ordine a caso che occupa le stesse righe: così il pulsante sotto non si sposta
  const alta = ordine => { el.textContent = ""; ordine.forEach((s, i) => { el.append(s); if (i < ordine.length - 1) el.append(" "); }); return el.offsetHeight; };
  const mescola = () => {
    const h = alta(parole);
    for (let prova = 0; prova < 12; prova++) {
      const m = [...parole];
      for (let i = m.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [m[i], m[j]] = [m[j], m[i]]; }
      const ok = alta(m) === h; alta(parole);
      if (ok) return m;
    }
    return parole;
  };
  // gira solo quando la frase si vede
  let timer = null, visibile = false, inOrdine = true;
  const passo = () => {
    if (!visibile) return;
    inOrdine = !inOrdine;
    disponi(inOrdine ? parole : mescola());
    el.classList.toggle("in-ordine", inOrdine);
    timer = setTimeout(passo, inOrdine ? 4200 : 1600);       // in ordine resta più a lungo
  };
  new IntersectionObserver(([v]) => {
    visibile = v.isIntersecting;
    clearTimeout(timer);
    if (visibile) timer = setTimeout(passo, 900);
    else if (!inOrdine) { inOrdine = true; disponi(parole); el.classList.add("in-ordine"); }
  }, { threshold: .6 }).observe(el);
  el.classList.add("in-ordine");
}

// ---------- 3. disegni sulle carte ----------
// Coordinate in mm sull'immagine della doppia pagina (220 × 160: pagina sinistra x 10–110, destra 110–210, y 10–150).
// Generatore pseudo-casuale con seme: ogni visita disegna lo stesso tratto.
function caso(seme) { return () => { seme = (seme * 16807) % 2147483647; return (seme - 1) / 2147483646; }; }
const f = v => v.toFixed(2);

// riga di «scrittura» a mano: occhielli che avanzano, interrotti tra le parole
function scrittura(r, x0, x1, y, h) {
  const d = []; let x = x0;
  while (x < x1 - 6) {
    const lung = 6 + r() * 14, passi = Math.round(lung * 2.2);
    let p = `M${f(x)} ${f(y)}`;
    for (let k = 1; k <= passi; k++) {
      const t = k / passi, xx = x + t * lung + Math.cos(k * 1.9) * h * .35, yy = y - Math.abs(Math.sin(k * 1.9)) * h * (0.55 + r() * .6);
      p += `L${f(xx)} ${f(yy)}`;
    }
    d.push(p); x += lung + 3 + r() * 3;
  }
  return d;
}
// curva chiusa irregolare (contorno, schizzo)
function contorno(r, cx, cy, rx, ry, giri = 1, rumore = .18) {
  // forma morbida: poche onde lente a fase casuale; a ogni giro la mano si sposta un poco
  let p = "";
  const n = Math.round(72 * giri), f1 = r() * 6.3, f2 = r() * 6.3, f3 = r() * 6.3;
  for (let k = 0; k <= n; k++) {
    const a = k / 72 * Math.PI * 2, giro = k / 72;
    const q = 1 + rumore * (.55 * Math.sin(a * 2 + f1 + giro) + .3 * Math.sin(a * 3 + f2) + .15 * Math.sin(a * 5 + f3)) + giro * .04;
    p += `${k ? "L" : "M"}${f(cx + Math.cos(a) * rx * q)} ${f(cy + Math.sin(a) * ry * q)}`;
  }
  return p;
}
// tratteggio a matita dentro un rettangolo, in diagonale
function tratteggio(r, x, y, w, h, passo = 2.2) {
  const d = [];
  for (let t = 0; t < w + h; t += passo + r() * .8) {
    const a = [x + Math.min(t, w), y + Math.max(0, t - w)], b = [x + Math.max(0, t - h), y + Math.min(t, h)];
    d.push(`M${f(a[0] + (r() - .5))} ${f(a[1])}L${f(b[0])} ${f(b[1] + (r() - .5))}`);
  }
  return d;
}
const spunta = (x, y) => `M${x} ${y}l1.6 1.8l3.2-4.4`;

const DISEGNI = {
  // bianca: appunti a penna, qualche voce spuntata, una freccia
  B: () => {
    const r = caso(11), penna = [];
    for (let y = 26; y <= 62; y += 7) penna.push(...scrittura(r, 132, 200, y, 2.6));
    [26, 33, 47].forEach(y => penna.push(spunta(121, y - 1)));
    penna.push(contorno(r, 52, 52, 26, 15, 1.1, .1));
    penna.push("M30 92C48 80 70 104 92 86", "M88 83l4 3l-4.6 2.4");
    for (let y = 104; y <= 125; y += 7) penna.push(...scrittura(r, 24, 96, y, 2.4));
    return { penna };
  },
  // gialla: schizzo a matita, contorni ripassati e ombre tratteggiate
  Y: () => {
    const r = caso(23), matita = [];
    matita.push(contorno(r, 60, 70, 30, 34, 2.2, .3), contorno(r, 64, 74, 16, 18, 1.6, .35));
    matita.push(...tratteggio(r, 42, 88, 30, 22));
    matita.push(contorno(r, 160, 60, 34, 22, 1.8, .4));
    matita.push("M126 112C146 96 168 128 198 104", "M128 120C150 106 172 134 196 116");
    matita.push(...tratteggio(r, 140, 70, 34, 18, 2.6));
    return { matita };
  },
  // lucido: sotto una forma a penna, sopra il suo ricalco a matita, spostato come il foglio
  L: () => {
    const r = caso(37), penna = [], matita = [];
    penna.push(contorno(caso(5), 62, 74, 28, 36, 1, .12), "M40 128C56 118 70 134 88 124");
    const g = contorno(caso(5), 162, 76, 28, 36, 1, .12);
    matita.push(g, contorno(r, 162, 76, 30, 38, 1, .2), "M140 130C156 120 170 136 188 126");
    matita.push("M120 76H204", "M162 32V122");           // linee di costruzione
    return { penna, matita, ruota: true };
  }
};

function disegno(k) {
  const svg = document.createElementNS(NS, "svg");
  svg.setAttribute("viewBox", "0 0 220 160");
  svg.setAttribute("class", "disegno");
  svg.setAttribute("aria-hidden", "true");
  const { penna = [], matita = [], ruota } = DISEGNI[k]();
  const id = "matita-" + k;
  let html = `<defs><filter id="${id}" x="-5%" y="-5%" width="110%" height="110%"><feTurbulence type="fractalNoise" baseFrequency="1.6" numOctaves="2" seed="3"/>
    <feDisplacementMap in="SourceGraphic" scale=".7"/></filter></defs>`;
  let n = 0;
  const tratto = (d, cls) => `<path class="${cls}" d="${d}" pathLength="1" style="--n:${n++}"/>`;
  html += `<g class="g-penna">${penna.map(d => tratto(d, "penna")).join("")}</g>`;
  // sul lucido il ricalco segue il foglio, ruotato di 3° (come nell'immagine)
  html += `<g class="g-matita" filter="url(#${id})"${ruota ? ' transform="rotate(-3 160 82)"' : ""}>${matita.map(d => tratto(d, "matita")).join("")}</g>`;
  svg.innerHTML = html;
  return svg;
}

function carte(radice) {
  radice.querySelectorAll(".carta-img[data-k]").forEach(box => {
    box.appendChild(disegno(box.dataset.k));
    if (FERMO) { box.classList.add("disegnata"); return; }
    const scheda = box.closest(".carta-scheda") || box;
    scheda.addEventListener("mouseenter", () => box.classList.add("disegnata"));
    scheda.addEventListener("mouseleave", () => box.classList.remove("disegnata"));
  });
  // sui telefoni non c'è il passaggio del cursore: si disegna quando la carta entra nello schermo
  if (!FERMO && matchMedia("(hover: none)").matches) {
    const io = new IntersectionObserver(voci => voci.forEach(v => { if (v.isIntersecting) { v.target.classList.add("disegnata"); io.unobserve(v.target); } }), { threshold: .55 });
    radice.querySelectorAll(".carta-img").forEach(b => io.observe(b));
  }
}

const prendi = id => document.getElementById(id);
titolo(prendi("titolo")); chiusura(prendi("frase-chiusura")); carte(prendi("carte-elenco"));
})();
