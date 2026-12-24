// Quello che serve a tutte le pagine di atlantico. Barra, piede e testi sono già nell'HTML (li scrive SITO_2026/strumenti/atlantico.py).
window.ATLANTICO_SITO = {
  lingua: document.documentElement.lang,
  embed: new URLSearchParams(location.search).get("embed") === "1",
  // Per ora si prenota soltanto, un taccuino completo: ricariche, archivio e «includi» restano nascosti ([data-vendita]).
  // Per riaccenderli: true qui, e via la classe «senza-vendita» da <html> in atlantico.py. Ma prima va deciso come si vendono.
  vendita: false
};
// il menu del telefono si chiude toccando una voce, fuori, o con Esc
(() => {
  "use strict";
  const m = document.querySelector(".menu-tel"); if (!m) return;
  document.addEventListener("click", ev => { if (m.open && (!m.contains(ev.target) || ev.target.closest("a"))) m.open = false; });
  document.addEventListener("keydown", ev => { if (ev.key === "Escape" && m.open) { m.open = false; m.querySelector("summary").focus(); } });
})();

// la lingua è un cursore, come su visionedifferente: un tocco ovunque sposta la pallina, poi si cambia pagina
document.addEventListener("click", ev => {
  const s = ev.target.closest(".lingue-sito"); if (!s || ev.metaKey || ev.ctrlKey || ev.shiftKey || ev.altKey) return;
  ev.preventDefault(); if (s.classList.contains("cambia")) return;
  const altra = s.querySelector("a:not([aria-current])"); s.classList.add("cambia");
  setTimeout(() => { location.href = altra.href; setTimeout(() => s.classList.remove("cambia"), 1500); }, matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : 220);
});
