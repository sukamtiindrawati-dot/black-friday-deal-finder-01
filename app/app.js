// Deal Digger — rendering, search, filters, sorting and the detail view.
// All state lives in the URL hash, so a filtered view is a link you can share.

import { DEALS, VERDICTS, CATEGORIES, STORES } from './deals.js';

const app = document.getElementById('app');
const money = (n) => '$' + n.toFixed(2).replace(/\.00$/, '');
const pct = (d) => Math.round((1 - d.sale / d.usual) * 100);
const saved = (d) => d.usual - d.sale;

function stateFromHash() {
  const raw = location.hash || '#/';
  if (raw.startsWith('#/deal/')) {
    return { view: decodeURIComponent(raw.slice(7)), q: '', cat: 'All', store: 'All', minOff: 0, sort: 'biggest-off' };
  }
  const h = new URLSearchParams(raw.slice(2));
  return {
    view: h.get('deal') || 'list',
    q: (h.get('q') || '').toLowerCase(),
    cat: h.get('cat') || 'All',
    store: h.get('store') || 'All',
    minOff: parseInt(h.get('off') || '0', 10),
    sort: h.get('sort') || 'biggest-off',
  };
}

function hashFor(s) {
  if (s.view !== 'list') return '#/deal/' + encodeURIComponent(s.view);
  const p = new URLSearchParams();
  if (s.q) p.set('q', s.q);
  if (s.cat !== 'All') p.set('cat', s.cat);
  if (s.store !== 'All') p.set('store', s.store);
  if (s.minOff) p.set('off', String(s.minOff));
  if (s.sort !== 'biggest-off') p.set('sort', s.sort);
  const str = p.toString();
  return '#/' + (str ? '?' + str : '');
}

function sortDeals(list, sort) {
  const by = {
    'biggest-off': (a, b) => pct(b) - pct(a) || saved(b) - saved(a),
    'most-saved': (a, b) => saved(b) - saved(a),
    'lowest-price': (a, b) => a.sale - b.sale,
    'best-verdict': (a, b) =>
      ['new-low', 'strong', 'decent', 'routine'].indexOf(a.verdict) -
      ['new-low', 'strong', 'decent', 'routine'].indexOf(b.verdict),
  };
  return [...list].sort(by[sort] || by['biggest-off']);
}

function applyFilters(s) {
  return DEALS.filter((d) => {
    if (s.cat !== 'All' && d.category !== s.cat) return false;
    if (s.store !== 'All' && d.store !== s.store) return false;
    if (pct(d) < s.minOff) return false;
    if (s.q && !(d.name + ' ' + d.store + ' ' + d.category).toLowerCase().includes(s.q)) return false;
    return true;
  });
}

function esc(t) {
  return t.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
}

function card(d) {
  const v = VERDICTS[d.verdict];
  return `<article class="card">
    <div class="card-top">
      <span class="store">${esc(d.store)}</span>
      <span class="verdict v-${d.verdict}" title="${esc(v.hint)}">${v.label}</span>
    </div>
    <h3><a href="#/deal/${d.id}">${esc(d.name)}</a></h3>
    <p class="blurb">${esc(d.blurb)}</p>
    <div class="prices">
      <span class="sale">${money(d.sale)}</span>
      <span class="usual">${money(d.usual)}</span>
      <span class="off">−${pct(d)}%</span>
    </div>
    <p class="save">You save ${money(saved(d))} · ${esc(d.category)}</p>
    <p class="meta">Checked ${esc(d.checked)} · ${esc(d.source)}</p>
    <a class="cta" href="${esc(d.url)}" target="_blank" rel="noopener">View at ${esc(d.store)} ↗</a>
  </article>`;
}

function renderList(s) {
  const list = sortDeals(applyFilters(s), s.sort);
  const totalSaved = DEALS.reduce((t, d) => t + saved(d), 0);
  const opts = (arr, cur) => arr.map((x) => `<option ${x === cur ? 'selected' : ''}>${x}</option>`).join('');
  app.innerHTML = `
    <section class="hero">
      <h1>Deal Digger</h1>
      <p class="tagline">Real Black Friday &amp; Cyber Monday deals, dug up and checked at the store — not scraped, not guessed.</p>
      <p class="stats"><strong>${DEALS.length} deals</strong> · <strong>4 stores</strong> · <strong>${money(totalSaved)} total savings</strong> · prices checked Nov 27–28, 2026</p>
    </section>
    <section class="controls" aria-label="Search and filter">
      <input id="q" type="search" placeholder="Search deals — try “OLED” or “AirPods”" value="${esc(s.q)}" aria-label="Search deals">
      <label>Category <select id="cat">${opts(CATEGORIES, s.cat)}</select></label>
      <label>Store <select id="store">${opts(STORES, s.store)}</select></label>
      <label>Min. discount <select id="off">
        ${[0, 20, 40, 50].map((n) => `<option value="${n}" ${s.minOff === n ? 'selected' : ''}>${n === 0 ? 'Any' : n + '% off'}</option>`).join('')}
      </select></label>
      <label>Sort by <select id="sort">
        <option value="biggest-off" ${s.sort === 'biggest-off' ? 'selected' : ''}>Biggest discount</option>
        <option value="most-saved" ${s.sort === 'most-saved' ? 'selected' : ''}>Most dollars saved</option>
        <option value="lowest-price" ${s.sort === 'lowest-price' ? 'selected' : ''}>Lowest price</option>
        <option value="best-verdict" ${s.sort === 'best-verdict' ? 'selected' : ''}>Best verdict</option>
      </select></label>
    </section>
    <p class="count">${list.length} of ${DEALS.length} deals shown</p>
    <section class="grid">${list.length ? list.map(card).join('') : '<p class="empty">No deals match. Loosen a filter.</p>'}</section>
    <section class="note">
      <h2>How we check a deal</h2>
      <p>Every price was read on Nov 27–28, 2026, on the store's own product page or in a deals roundup that names the store. Each card shows where its price was read and when. The verdict says whether it is really a deal: <strong>NEW LOW</strong> is the lowest price we have seen, <strong>STRONG DEAL</strong> is a real cut on a good product, <strong>DECENT</strong> is a fair saving, and <strong>ROUTINE SALE</strong> is a small cut — buy it for the product, not the discount. Discounts are computed from the two prices shown; “usual” is the store's own reference price.</p>
    </section>`;
  const go = () => {
    const ns = {
      ...s,
      view: 'list',
      q: document.getElementById('q').value.toLowerCase(),
      cat: document.getElementById('cat').value,
      store: document.getElementById('store').value,
      minOff: parseInt(document.getElementById('off').value, 10),
      sort: document.getElementById('sort').value,
    };
    location.hash = hashFor(ns);
  };
  document.getElementById('q').addEventListener('input', go);
  ['cat', 'store', 'off', 'sort'].forEach((id) => document.getElementById(id).addEventListener('change', go));
}

function renderDetail(s) {
  const d = DEALS.find((x) => x.id === s.view);
  if (!d) {
    location.hash = '#/';
    return;
  }
  const v = VERDICTS[d.verdict];
  const others = DEALS.filter((x) => x.category === d.category && x.id !== d.id).slice(0, 3);
  app.innerHTML = `
    <p class="back"><a href="#/">&larr; All deals</a></p>
    <article class="detail">
      <div class="card-top"><span class="store">${esc(d.store)}</span><span class="verdict v-${d.verdict}">${v.label}</span></div>
      <h1>${esc(d.name)}</h1>
      <p class="blurb">${esc(d.blurb)}</p>
      <div class="prices big"><span class="sale">${money(d.sale)}</span><span class="usual">${money(d.usual)}</span><span class="off">−${pct(d)}%</span></div>
      <p class="save">You save ${money(saved(d))} (${pct(d)}% off ${esc(d.category)})</p>
      <h2>Is it really a deal?</h2>
      <p>${esc(d.verdictNote)}</p>
      <h2>Evidence</h2>
      <ul class="evidence">
        <li>Price read: <strong>${esc(d.source)}</strong></li>
        <li>Checked: <strong>${esc(d.checked)}</strong></li>
        <li>Sale price ${money(d.sale)} vs usual ${money(d.usual)} — discount ${pct(d)}% computed from those two prices.</li>
      </ul>
      <a class="cta big" href="${esc(d.url)}" target="_blank" rel="noopener">View at ${esc(d.store)} ↗</a>
      ${others.length ? `<h2>More ${esc(d.category)}</h2><section class="grid">${others.map(card).join('')}</section>` : ''}
    </article>`;
}

function render() {
  const s = stateFromHash();
  if (s.view === 'list') renderList(s);
  else renderDetail(s);
  window.scrollTo(0, 0);
}

window.addEventListener('hashchange', render);
render();
