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
