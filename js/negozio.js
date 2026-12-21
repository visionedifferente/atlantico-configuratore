// Shopify Storefront API con fetch() diretto, senza Web Components.
// Legge prezzi e disponibilità dal negozio e crea il carrello: nessun prezzo è scritto nel codice.
window.ATLANTICO_SHOP = (() => {
"use strict";
const C = window.ATLANTICO_NEGOZIO;

async function gql(query, variables) {
  const headers = { "Content-Type": "application/json", "Accept": "application/json" };
  if (C.token) headers["X-Shopify-Storefront-Access-Token"] = C.token;
  const r = await fetch(C.endpoint, { method: "POST", headers, body: JSON.stringify({ query, variables }) });
  if (!r.ok) throw new Error("Shopify HTTP " + r.status);
  const j = await r.json();
  if (j.errors && j.errors.length) throw new Error(j.errors.map(e => e.message).join("; "));
  return j.data;
}

// @inContext fa usare al negozio la valuta e la lingua giuste (solo col negozio vero)
const contesto = lingua => C.paese ? `@inContext(country: ${C.paese}, language: ${lingua.toUpperCase()})` : "";

// Una variante per prodotto: la prima. Restituisce { chiave: {id, prezzo, valuta, disponibile, titolo} }
async function prodotti(lingua) {
  const chiavi = Object.keys(C.prodotti);
  const campi = chiavi.map((k, i) => `p${i}: product(handle: $h${i}) { title variants(first: 1) { nodes { id availableForSale price { amount currencyCode } } } }`).join("\n");
  const q = `query Prodotti(${chiavi.map((_, i) => `$h${i}: String!`).join(", ")}) ${contesto(lingua)} { ${campi} }`;
  const vars = {}; chiavi.forEach((k, i) => vars["h" + i] = C.prodotti[k]);
  const d = await gql(q, vars);
  const out = {};
  chiavi.forEach((k, i) => {
    const p = d["p" + i], v = p && p.variants.nodes[0];
    out[k] = v ? { id: v.id, prezzo: +v.price.amount, valuta: v.price.currencyCode, disponibile: v.availableForSale, titolo: p.title } : null;
  });
  // in prova, il listino segnaposto in euro sostituisce i prezzi del negozio finto
  const L = C.prova && C.listinoProva;
  if (L) chiavi.forEach(k => { if (out[k] && k in L.prezzi) { out[k].prezzo = +L.prezzi[k]; out[k].valuta = L.valuta; } });
  return out;
}

// righe: [{ id, q, attributi: {chiave: valore} }]; attributi del carrello: {chiave: valore}
async function creaCarrello(righe, attributi, lingua) {
  const kv = o => Object.entries(o || {}).map(([key, value]) => ({ key, value: String(value) }));
  const input = { lines: righe.map(r => ({ merchandiseId: r.id, quantity: r.q, attributes: kv(r.attributi) })), attributes: kv(attributi) };
  if (C.paese) input.buyerIdentity = { countryCode: C.paese };
  const q = `mutation Carrello($input: CartInput!) ${contesto(lingua)} {
    cartCreate(input: $input) { cart { id checkoutUrl } userErrors { field message } } }`;
  const d = await gql(q, { input });
  const e = d.cartCreate.userErrors;
  if (e && e.length) throw new Error(e.map(x => x.message).join("; "));
  return d.cartCreate.cart;
}

return { prodotti, creaCarrello, prova: !!C.prova };
})();
