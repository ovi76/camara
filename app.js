'use strict';
(() => {
const KEY = 'camara.v1';
const COLORS = ['green', 'blue', 'red', 'amber', 'coral', 'teal', 'purple', 'pink', 'gray'];
const MAX = 40;

const P = 'viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"';
const ICON = {
  gear: `<svg ${P}><path d="M10.3 4.3c.4-1.8 3-1.8 3.4 0a1.7 1.7 0 0 0 2.6 1.1c1.5-.9 3.3.8 2.4 2.4a1.7 1.7 0 0 0 1 2.5c1.8.4 1.8 3 0 3.4a1.7 1.7 0 0 0-1 2.6c.9 1.5-.9 3.3-2.4 2.4a1.7 1.7 0 0 0-2.6 1c-.4 1.8-3 1.8-3.4 0a1.7 1.7 0 0 0-2.6-1c-1.5.9-3.3-.9-2.4-2.4a1.7 1.7 0 0 0-1-2.6c-1.8-.4-1.8-3 0-3.4a1.7 1.7 0 0 0 1-2.5c-.9-1.6.9-3.3 2.4-2.4 1 .6 2.3.1 2.6-1.1z"/><circle cx="12" cy="12" r="3"/></svg>`,
  plus: `<svg ${P}><path d="M12 5v14M5 12h14"/></svg>`,
  home: `<svg ${P}><path d="M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6h-6v6H4a1 1 0 0 1-1-1z"/></svg>`,
  cart: `<svg ${P}><circle cx="9" cy="20" r="1.5"/><circle cx="18" cy="20" r="1.5"/><path d="M2 3h3l2.4 12.2a1 1 0 0 0 1 .8h9.4a1 1 0 0 0 1-.8L21 7H6"/></svg>`,
  check: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"><path d="m5 12 5 5L20 7"/></svg>`,
  x: `<svg ${P}><path d="M18 6 6 18M6 6l12 12"/></svg>`,
  search: `<svg ${P}><circle cx="11" cy="11" r="7"/><path d="m21 21-4.3-4.3"/></svg>`,
  trash: `<svg ${P}><path d="M4 7h16M10 11v6M14 11v6M5 7l1 13a1 1 0 0 0 1 1h10a1 1 0 0 0 1-1l1-13M9 7V4h6v3"/></svg>`,
  share: `<svg ${P}><circle cx="6" cy="12" r="2.5"/><circle cx="18" cy="6" r="2.5"/><circle cx="18" cy="18" r="2.5"/><path d="m8.2 10.8 7.6-3.6M8.2 13.2l7.6 3.6"/></svg>`,
  up: `<svg ${P}><path d="m6 15 6-6 6 6"/></svg>`,
  down: `<svg ${P}><path d="m6 9 6 6 6-6"/></svg>`,
};

const $ = s => document.querySelector(s);
function h(tag, props, ...kids) {
  const el = document.createElement(tag);
  if (props) for (const [k, v] of Object.entries(props)) {
    if (v == null || v === false) continue;
    if (k === 'class') el.className = v;
    else if (k === 'icon') el.innerHTML = ICON[v]; // static, trusted markup only
    else if (k.startsWith('on')) el.addEventListener(k.slice(2), v);
    else if (k === 'value') el.value = v;
    else if (k === 'style') el.style.cssText = v; // CSSOM, allowed by the CSP
    else el.setAttribute(k, v === true ? '' : v);
  }
  for (const c of kids.flat()) {
    if (c == null || c === false) continue;
    el.append(c.nodeType ? c : String(c));
  }
  return el;
}
const uid = () => Math.random().toString(36).slice(2, 9) + Date.now().toString(36).slice(-5);
const norm = s => String(s).normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().trim();
const clean = (s, n = MAX) => String(s ?? '').replace(/[\u0000-\u001f]/g, '').trim().slice(0, n);
const vibrate = ms => { try { navigator.vibrate && navigator.vibrate(ms); } catch (e) {} };

/* ---------- data ---------- */
function defaults() {
  const cats = [['Legume și fructe', 'green'], ['Lactate și ouă', 'blue'], ['Carne și pește', 'red'], ['Panificație', 'amber'],
    ['Băcănie', 'coral'], ['Băuturi', 'teal'], ['Curățenie', 'purple'], ['Igienă', 'pink'], ['Altele', 'gray']]
    .map(([name, color]) => ({ id: uid(), name, color }));
  const stores = ['Lidl', 'Metro', 'Kaufland', 'Carrefour'].map(name => ({ id: uid(), name }));
  const S = n => stores.find(s => s.name === n).id, C = n => cats.find(c => c.name === n).id;
  const items = [
    ['Ciuperci', 'Legume și fructe', ['Lidl', 'Metro'], true], ['Roșii', 'Legume și fructe', ['Lidl', 'Kaufland'], true],
    ['Cartofi', 'Legume și fructe', [], false], ['Ceapă', 'Legume și fructe', [], false],
    ['Lapte', 'Lactate și ouă', ['Lidl'], true], ['Ouă', 'Lactate și ouă', [], false], ['Iaurt', 'Lactate și ouă', ['Lidl', 'Kaufland'], false],
    ['Piept de pui', 'Carne și pește', ['Metro', 'Kaufland'], false], ['Pâine', 'Panificație', [], false],
    ['Paste', 'Băcănie', ['Lidl', 'Metro'], false], ['Ulei', 'Băcănie', ['Metro'], false],
    ['Apă minerală', 'Băuturi', [], false], ['Detergent vase', 'Curățenie', ['Metro'], true], ['Hârtie igienică', 'Igienă', ['Metro', 'Lidl'], false],
  ].map(([name, cat, st, need]) => ({ id: uid(), name, cat: C(cat), stores: st.map(S), need, note: '', checked: false }));
  return { v: 1, cats, stores, items, filter: 'all', tab: 'home', open: [] };
}

function sanitize(d) {
  if (!d || typeof d !== 'object' || !Array.isArray(d.items) || !Array.isArray(d.cats) || !Array.isArray(d.stores)) return null;
  const id = x => clean(x, 24) || uid();
  const cats = d.cats.slice(0, 100).map(c => ({ id: id(c.id), name: clean(c.name) || 'Categorie', color: COLORS.includes(c.color) ? c.color : 'gray' }));
  const stores = d.stores.slice(0, 100).map(s => ({ id: id(s.id), name: clean(s.name) || 'Magazin' }));
  const catIds = new Set(cats.map(c => c.id)), storeIds = new Set(stores.map(s => s.id));
  const items = d.items.slice(0, 3000).map(i => ({
    id: id(i.id), name: clean(i.name) || 'Produs',
    cat: catIds.has(i.cat) ? i.cat : null,
    stores: Array.isArray(i.stores) ? [...new Set(i.stores.filter(s => storeIds.has(s)))] : [],
    need: !!i.need, note: clean(i.note, 60), checked: !!i.checked && !!i.need,
    t: Number.isFinite(+i.t) && +i.t > 0 ? Math.min(+i.t, Date.now() + 86400000) : 0, // last change, for merging
  }));
  const filter = storeIds.has(d.filter) ? d.filter : 'all';
  const open = Array.isArray(d.open) ? d.open.filter(x => typeof x === 'string').slice(0, 200) : [];
  return { v: 1, cats, stores, items, filter, tab: d.tab === 'shop' ? 'shop' : 'home', open };
}

function load() {
  try { const d = sanitize(JSON.parse(localStorage.getItem(KEY))); if (d) return d; } catch (e) {}
  return defaults();
}
let st = load();
function save() {
  try { localStorage.setItem(KEY, JSON.stringify(st)); }
  catch (e) { toast('Nu s-a putut salva pe telefon.'); }
}
try { navigator.storage && navigator.storage.persist && navigator.storage.persist(); } catch (e) {}

const catOf = i => st.cats.find(c => c.id === i.cat);
const colorOf = i => (catOf(i) || { color: 'gray' }).color;
const storeName = id => (st.stores.find(s => s.id === id) || {}).name || '';
const atStore = (i, f = st.filter) => f === 'all' || i.stores.length === 0 || i.stores.includes(f);
const byName = (a, b) => a.name.localeCompare(b.name, 'ro');
const catIndex = i => { const k = st.cats.findIndex(c => c.id === i.cat); return k < 0 ? 999 : k; };
const byCatName = (a, b) => catIndex(a) - catIndex(b) || byName(a, b);

// Groups products by category, in the user's category order.
// With includeEmpty, every category is listed even if it has no products.
function groups(list, includeEmpty = false) {
  const out = [];
  for (const c of [...st.cats, { id: null, name: 'Fără categorie', color: 'gray' }]) {
    const it = list.filter(i => (c.id === null ? !catOf(i) : i.cat === c.id)).sort(byName);
    if (it.length || (includeEmpty && c.id !== null)) out.push({ cat: c, items: it });
  }
  return out;
}

/* ---------- toast ---------- */
let toastTimer;
function toast(msg, undo) {
  const t = $('#toast');
  t.replaceChildren(h('span', null, msg));
  if (undo) t.append(h('button', { onclick: () => { undo(); hideToast(); } }, 'Anulează'));
  t.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(hideToast, undo ? 5000 : 2500);
}
function hideToast() { $('#toast').classList.remove('show'); }

/* ---------- tap vs long press ---------- */
function pressable(el, onTap, onLong) {
  let t = null, long = false, x = 0, y = 0;
  const cancel = () => clearTimeout(t);
  el.addEventListener('pointerdown', e => {
    long = false; x = e.clientX; y = e.clientY; cancel();
    t = setTimeout(() => { long = true; vibrate(30); onLong(); }, 500);
  });
  el.addEventListener('pointermove', e => { if (Math.abs(e.clientX - x) > 10 || Math.abs(e.clientY - y) > 10) cancel(); });
  ['pointerup', 'pointercancel', 'pointerleave'].forEach(ev => el.addEventListener(ev, cancel));
  el.addEventListener('contextmenu', e => e.preventDefault());
  el.addEventListener('click', e => { if (long) { long = false; e.preventDefault(); return; } onTap(); });
}

/* ---------- render ---------- */
let query = '';

function render() {
  if (st.filter !== 'all' && !st.stores.some(s => s.id === st.filter)) st.filter = 'all';
  renderStores();
  document.querySelectorAll('.tabs button').forEach(b => b.classList.toggle('on', b.dataset.tab === st.tab));
  $('#fab').style.display = st.tab === 'home' ? '' : 'none';
  const n = st.items.filter(i => i.need).length;
  $('#badge').textContent = n ? String(n) : '';
  if (st.tab === 'home') renderHome(); else renderShop();
}

function renderStores() {
  const nav = $('#stores');
  const mk = (id, name) => h('button', {
    class: 'pill' + (st.filter === id ? ' on' : ''),
    onclick: () => { st.filter = id; save(); render(); },
  }, name);
  nav.replaceChildren(mk('all', 'Toate'), ...st.stores.map(s => mk(s.id, s.name)));
  const on = nav.querySelector('.on');
  if (on && on.scrollIntoView) on.scrollIntoView({ block: 'nearest', inline: 'nearest' });
}

function renderHome() {
  $('#title').textContent = st.filter === 'all' ? 'Cămara mea' : 'Cămara · ' + storeName(st.filter);
  const input = h('input', {
    type: 'search', placeholder: 'Caută sau adaugă un produs', value: query, enterkeyhint: 'done',
    autocomplete: 'off', maxlength: String(MAX), 'aria-label': 'Caută produs',
    oninput: e => { query = e.target.value; renderHomeList(); },
    onkeydown: e => { if (e.key === 'Enter') { e.preventDefault(); quickAdd(); } },
  });
  $('#main').replaceChildren(
    h('div', { class: 'search' }, h('span', { class: 'ti', icon: 'search' }), input),
    h('div', { id: 'homeList' }));
  renderHomeList();
}

function quickAdd() {
  const q = clean(query);
  if (!q) return;
  const ex = st.items.find(i => norm(i.name) === norm(q));
  if (ex) { if (!ex.need) toggleNeed(ex); query = ''; renderHome(); return; }
  openEditor(null, { name: q });
}

function chip(i) {
  const el = h('button', { class: `chip ${i.need ? 'need' : 'have'} c-${colorOf(i)}`, 'aria-pressed': i.need ? 'true' : 'false' },
    i.name, i.need && i.note ? h('small', null, i.note) : null);
  pressable(el, () => toggleNeed(i), () => openEditor(i));
  return el;
}

function renderHomeList() {
  const box = $('#homeList');
  if (!box) return;
  const q = norm(query);
  const vis = st.items.filter(i => atStore(i) && (!q || norm(i.name).includes(q)));
  const need = vis.filter(i => i.need).sort(byCatName);
  const have = vis.filter(i => !i.need);
  const out = [];

  if (!st.items.length && !q) {
    out.push(h('div', { class: 'empty' }, h('h2', null, 'Adaugă primul produs'),
      h('p', null, 'Fiecare produs devine o etichetă pe care o atingi când se termină.'),
      h('button', { class: 'btn primary', onclick: () => openEditor(null) }, 'Adaugă produs')));
    box.replaceChildren(...out); return;
  }

  if (q && !st.items.some(i => norm(i.name) === q)) {
    const name = clean(query);
    out.push(h('div', { class: 'chips', style: 'margin-bottom:6px' },
      h('button', { class: 'chip add', onclick: () => openEditor(null, { name }) }, `+ Adaugă „${name}”`)));
  }

  const panelHead = (icon, title, count, sub) => h('div', { class: 'panel-head' },
    h('span', { class: 'ti', icon }), h('span', { class: 'panel-title' }, title),
    h('span', { class: 'count' }, String(count)), sub ? h('span', { class: 'panel-sub' }, sub) : null);

  out.push(h('section', { class: 'panel buy' },
    panelHead('cart', 'De cumpărat', need.length),
    need.length ? h('div', { class: 'chips' }, need.map(chip))
      : h('p', { class: 'hint' }, q ? 'Niciun rezultat.' : 'Nimic de cumpărat. Atinge un produs din cămară când se termină.')));

  // Pantry categories fold like an accordion; open ones are remembered on this phone.
  const gs = groups(have, !q);
  const gid = g => g.cat.id || 'none';
  const allOpen = gs.length > 0 && gs.every(g => st.open.includes(gid(g)));
  const toggleAll = q || !gs.length ? null : h('button', { class: 'panel-toggle', onclick: () => {
    st.open = allOpen ? [] : gs.map(gid); save(); renderHomeList();
  } }, allOpen ? 'Închide tot' : 'Deschide tot');
  const pantry = [panelHead('home', 'În cămară', have.length, toggleAll)];
  if (q && !have.length) pantry.push(h('p', { class: 'hint' }, 'Niciun rezultat.'));
  for (const g of gs) {
    const id = gid(g);
    const open = !!q || st.open.includes(id);
    const head = h('button', {
      class: `acc-head c-${g.cat.color}`, 'aria-expanded': open ? 'true' : 'false',
      onclick: () => {
        if (q) return;
        st.open = open ? st.open.filter(x => x !== id) : [...st.open, id];
        save(); renderHomeList();
      },
    }, h('span', { class: 'acc-dot' }), h('span', { class: 'acc-name' }, g.cat.name),
      h('span', { class: 'acc-count' }, String(g.items.length)), h('span', { class: 'ti acc-chev', icon: 'down' }));
    const addHere = q ? null : h('button', { class: 'chip add small', onclick: () => openEditor(null, { cat: g.cat.id }) }, '+ Adaugă');
    pantry.push(h('div', { class: 'acc' + (open ? ' open' : '') + (g.items.length ? '' : ' empty') }, head,
      open ? h('div', { class: 'chips acc-body' }, g.items.map(chip), addHere) : null));
  }
  if (have.length) pantry.push(h('p', { class: 'panel-foot' }, 'Atinge un produs când se termină · ține apăsat ca să-l editezi'));
  out.push(h('section', { class: 'panel pantry' }, pantry));
  box.replaceChildren(...out);
}

function toggleNeed(i) {
  const oldT = i.t;
  i.need = !i.need; i.checked = false; i.t = Date.now(); save(); vibrate(12);
  render();
  toast(i.need ? `${i.name} → de cumpărat` : `${i.name} → în cămară`, () => { i.need = !i.need; i.t = oldT; save(); render(); });
}

function renderShop() {
  $('#title').textContent = st.filter === 'all' ? 'Cumpărături' : 'La ' + storeName(st.filter);
  const all = st.items.filter(i => i.need);
  const here = all.filter(i => atStore(i));
  const elsewhere = st.filter === 'all' ? [] : all.filter(i => !atStore(i)).sort(byName);
  const out = [];

  if (!all.length) {
    out.push(h('div', { class: 'empty' }, h('h2', null, 'Lista e goală'),
      h('p', null, 'Atinge produsele din Cămară care s-au terminat și apar aici.'),
      h('button', { class: 'btn', onclick: () => { st.tab = 'home'; save(); render(); } }, 'Mergi la Cămară')));
    $('#main').replaceChildren(...out); return;
  }

  const done = here.filter(i => i.checked).length;
  out.push(h('div', { class: 'sec' }, h('span', null, st.filter === 'all' ? 'Toate produsele' : 'De luat de aici'),
    h('span', { class: 'progress' }, `${done} din ${here.length} luate`)));

  if (!here.length) out.push(h('p', { class: 'hint' }, `Nimic de luat de la ${storeName(st.filter)}.`));
  for (const g of groups(here)) {
    out.push(h('div', { class: 'grp' }, g.cat.name));
    const rows = g.items.sort((a, b) => (a.checked - b.checked) || byName(a, b)).map(i => {
      const r = h('button', { class: 'row' + (i.checked ? ' done' : '') + ` c-${colorOf(i)}`, role: 'checkbox', 'aria-checked': i.checked ? 'true' : 'false' },
        h('span', { class: 'box', icon: 'check' }),
        h('span', null, h('div', { class: 'name' }, i.name), i.note ? h('div', { class: 'note' }, i.note) : null),
        st.filter === 'all' && i.stores.length ? h('span', { class: 'note', style: 'margin-left:auto' }, i.stores.map(storeName).join(', ')) : h('span', { class: 'dot' }));
      pressable(r, () => { i.checked = !i.checked; vibrate(10); save(); render(); }, () => openEditor(i));
      return r;
    });
    out.push(h('div', { class: 'rows' }, rows));
  }

  if (elsewhere.length) {
    out.push(h('div', { class: 'elsewhere' }, h('b', null, `Nu se găsesc la ${storeName(st.filter)}: `),
      elsewhere.map(i => `${i.name} (${i.stores.map(storeName).join(', ')})`).join(' · ')));
  }

  out.push(h('div', { class: 'done-bar' }, h('button', { class: 'btn primary wide', onclick: finishShopping },
    done ? `Am terminat · ${done} în cămară` : 'Am terminat cumpărăturile')));
  $('#main').replaceChildren(...out);
}

function finishShopping() {
  const got = st.items.filter(i => i.need && i.checked);
  if (!got.length) { toast('Bifează mai întâi ce ai luat.'); return; }
  const oldT = got.map(i => i.t), now = Date.now();
  got.forEach(i => { i.need = false; i.checked = false; i.t = now; });
  save(); vibrate(20); render();
  toast(`${got.length} ${got.length === 1 ? 'produs mutat' : 'produse mutate'} în cămară`, () => {
    got.forEach((i, k) => { i.need = true; i.checked = true; i.t = oldT[k]; }); save(); render();
  });
}

/* ---------- editor ---------- */
function sheetHead(dlg, title) {
  return h('div', { class: 'sheet-head' }, h('h2', null, title),
    h('button', { class: 'icon-btn', 'aria-label': 'Închide', icon: 'x', onclick: () => dlg.close() }));
}

function openEditor(item, preset = {}) {
  const dlg = $('#editor');
  const isNew = !item;
  const d = item ? { ...item, stores: [...item.stores] } : {
    id: uid(), name: clean(preset.name || ''), cat: preset.cat || (st.cats[0] || {}).id || null,
    stores: st.filter !== 'all' ? [st.filter] : [], need: true, note: '', checked: false,
  };
  const err = h('p', { class: 'err' });
  const name = h('input', { class: 'field', value: d.name, maxlength: String(MAX), placeholder: 'Ciuperci', autocomplete: 'off',
    oninput: e => { d.name = e.target.value; err.textContent = ''; } });
  const note = h('input', { class: 'field', value: d.note, maxlength: '60', placeholder: 'x2, cele mari', autocomplete: 'off',
    oninput: e => { d.note = e.target.value; } });
  const catBox = h('div', { class: 'pills' }), storeBox = h('div', { class: 'pills' });
  const drawCats = () => catBox.replaceChildren(...st.cats.map(c => h('button', {
    class: `pill cat c-${c.color}` + (d.cat === c.id ? ' on' : ''), onclick: () => { d.cat = c.id; drawCats(); } }, c.name)));
  const drawStores = () => storeBox.replaceChildren(...st.stores.map(s => h('button', {
    class: 'pill' + (d.stores.includes(s.id) ? ' on' : ''),
    onclick: () => { d.stores = d.stores.includes(s.id) ? d.stores.filter(x => x !== s.id) : [...d.stores, s.id]; drawStores(); },
  }, s.name)));
  drawCats(); drawStores();
  const need = h('input', { type: 'checkbox', onchange: e => { d.need = e.target.checked; } });
  need.checked = d.need;

  let armed = false;
  const del = isNew ? null : h('button', { class: 'btn danger', onclick: e => {
    if (!armed) { armed = true; e.currentTarget.textContent = 'Sigur? Atinge iar'; return; }
    const idx = st.items.indexOf(item);
    st.items.splice(idx, 1); save(); dlg.close(); render();
    toast(`${item.name} șters`, () => { st.items.splice(idx, 0, item); save(); render(); });
  } }, 'Șterge');

  const submit = () => {
    const nm = clean(d.name);
    if (!nm) { err.textContent = 'Scrie un nume.'; name.focus(); return; }
    if (st.items.some(i => i.id !== d.id && norm(i.name) === norm(nm))) { err.textContent = `Există deja „${nm}”.`; name.focus(); return; }
    const data = { ...d, name: nm, note: clean(d.note, 60), checked: d.need ? d.checked : false, t: Date.now() };
    if (isNew) st.items.push(data); else Object.assign(item, data);
    save(); dlg.close(); query = ''; render();
    toast(isNew ? `${nm} adăugat` : 'Salvat');
  };
  name.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); submit(); } });

  dlg.replaceChildren(h('div', { class: 'sheet-in' },
    sheetHead(dlg, isNew ? 'Produs nou' : 'Editează produs'),
    h('div', { class: 'lbl' }, 'Nume'), name, err,
    h('div', { class: 'lbl' }, 'Categorie'), catBox,
    h('div', { class: 'lbl' }, 'Magazine (oricâte; niciunul = apare peste tot)'), storeBox,
    h('div', { class: 'lbl' }, 'Notă sau cantitate'), note,
    h('label', { class: 'check' }, need, 'E de cumpărat acum'),
    h('div', { class: 'actions' }, del, h('button', { class: 'btn primary', onclick: submit }, 'Salvează'))));
  dlg.showModal();
  if (isNew && !d.name) name.focus();
}

/* ---------- settings ---------- */
function openSettings() {
  const dlg = $('#settings');
  const draw = () => {
    const storeRows = st.stores.map(s => h('div', { class: 'set-row' },
      h('input', { class: 'field', value: s.name, maxlength: String(MAX), 'aria-label': 'Nume magazin',
        onchange: e => { const v = clean(e.target.value); if (v) { s.name = v; save(); render(); } else e.target.value = s.name; } }),
      h('button', { class: 'mini del', icon: 'trash', 'aria-label': 'Șterge ' + s.name, onclick: () => {
        if (!confirm(`Ștergi magazinul „${s.name}”? Produsele rămân, doar nu mai sunt legate de el.`)) return;
        st.stores = st.stores.filter(x => x !== s); st.items.forEach(i => { i.stores = i.stores.filter(x => x !== s.id); });
        save(); render(); draw();
      } })));
    const catRows = st.cats.map((c, k) => h('div', { class: 'set-row' },
      h('button', { class: `swatch c-${c.color}`, 'aria-label': 'Schimbă culoarea', onclick: () => {
        c.color = COLORS[(COLORS.indexOf(c.color) + 1) % COLORS.length]; save(); render(); draw(); } }),
      h('input', { class: 'field', value: c.name, maxlength: String(MAX), 'aria-label': 'Nume categorie',
        onchange: e => { const v = clean(e.target.value); if (v) { c.name = v; save(); render(); } else e.target.value = c.name; } }),
      h('button', { class: 'mini', icon: 'up', 'aria-label': 'Mută sus', onclick: () => { if (k) { [st.cats[k - 1], st.cats[k]] = [st.cats[k], st.cats[k - 1]]; save(); render(); draw(); } } }),
      h('button', { class: 'mini', icon: 'down', 'aria-label': 'Mută jos', onclick: () => { if (k < st.cats.length - 1) { [st.cats[k + 1], st.cats[k]] = [st.cats[k], st.cats[k + 1]]; save(); render(); draw(); } } }),
      h('button', { class: 'mini del', icon: 'trash', 'aria-label': 'Șterge ' + c.name, onclick: () => {
        if (!confirm(`Ștergi categoria „${c.name}”? Produsele din ea rămân fără categorie.`)) return;
        st.cats = st.cats.filter(x => x !== c); st.items.forEach(i => { if (i.cat === c.id) i.cat = null; });
        save(); render(); draw();
      } })));

    const addRow = (ph, fn) => {
      const inp = h('input', { class: 'field', placeholder: ph, maxlength: String(MAX), autocomplete: 'off' });
      const go = () => { const v = clean(inp.value); if (!v) { inp.focus(); return; } fn(v); save(); render(); draw(); };
      inp.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); go(); } });
      return h('div', { class: 'add-row' }, inp, h('button', { class: 'btn small', onclick: go }, 'Adaugă'));
    };
    const file = h('input', { type: 'file', accept: 'application/json,.json,text/plain,.txt', style: 'display:none', onchange: importFile });

    dlg.replaceChildren(h('div', { class: 'sheet-in' },
      sheetHead(dlg, 'Setări'),
      h('div', { class: 'lbl' }, 'Magazine'), storeRows,
      addRow('Mega Image', v => st.stores.push({ id: uid(), name: v })),
      h('div', { class: 'lbl', style: 'margin-top:22px' }, 'Categorii · ordinea de aici e ordinea raioanelor'), catRows,
      addRow('Congelate', v => st.cats.push({ id: uid(), name: v, color: COLORS[st.cats.length % COLORS.length] })),
      h('div', { class: 'lbl', style: 'margin-top:22px' }, 'Date'),
      h('button', { class: 'btn primary wide', onclick: shareList }, 'Trimite lista (WhatsApp etc.)'),
      h('div', { class: 'note-box' }, 'Se trimite un link care conține toată lista. Cine îl primește apasă pe el și alege „Combină”: își păstrează produsele lui și le primește pe ale tale. Oricine are linkul poate vedea lista.'),
      h('div', { class: 'add-row', style: 'margin-top:10px' },
        h('button', { class: 'btn small', onclick: exportData }, 'Salvează copie'),
        h('button', { class: 'btn small', onclick: () => file.click() }, 'Încarcă copie'), file),
      h('div', { class: 'note-box' }, 'Datele stau doar pe acest telefon. Aplicația nu trimite nimic pe internet. Fă din când în când o copie, ca să nu le pierzi dacă ștergi datele browserului.')));
  };
  draw();
  dlg.showModal();
}

function exportData() {
  const blob = new Blob([JSON.stringify({ ...st, exported: new Date().toISOString() }, null, 1)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = h('a', { href: url, download: `camara-${new Date().toISOString().slice(0, 10)}.json` });
  document.body.append(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 2000);
}

function importFile(e) {
  const f = e.target.files && e.target.files[0];
  e.target.value = '';
  if (!f) return;
  if (f.size > 2_000_000) { toast('Fișierul e prea mare.'); return; }
  f.text().then(txt => applyImport(txt, 'o copie'));
}

// A bottom sheet with a few choices; resolves with the chosen value ('cancel' if closed).
function askChoice(title, text, options) {
  return new Promise(resolve => {
    const dlg = $('#ask');
    let done = false;
    const finish = v => { if (done) return; done = true; if (dlg.open) dlg.close(); resolve(v); };
    dlg.replaceChildren(h('div', { class: 'sheet-in' },
      h('div', { class: 'sheet-head' }, h('h2', null, title)),
      h('p', { class: 'hint' }, text),
      options.map(o => h('div', { class: 'choice' },
        h('button', { class: 'btn wide' + (o.primary ? ' primary' : ''), onclick: () => finish(o.value) }, o.label),
        o.sub ? h('p', { class: 'choice-sub' }, o.sub) : null))));
    dlg.addEventListener('close', () => finish('cancel'), { once: true });
    dlg.showModal();
  });
}

// Adds a received list into ours. Our own products stay; for a product on
// both phones, the most recent change wins. Deletions are not carried over.
function mergeIn(d) {
  const same = (a, b) => norm(a.name) === norm(b.name);
  const mapInto = (mine, theirs) => {
    const map = {};
    for (const x of theirs) {
      let m = mine.find(l => l.id === x.id) || mine.find(l => same(l, x));
      if (!m) { m = { ...x }; mine.push(m); }
      map[x.id] = m.id;
    }
    return map;
  };
  const catMap = mapInto(st.cats, d.cats);
  const storeMap = mapInto(st.stores, d.stores);
  let added = 0, updated = 0;
  for (const x of d.items) {
    const fields = {
      name: x.name, cat: x.cat ? (catMap[x.cat] || null) : null,
      stores: [...new Set(x.stores.map(s => storeMap[s]).filter(Boolean))],
      note: x.note, need: x.need, t: x.t,
    };
    const m = st.items.find(i => i.id === x.id) || st.items.find(i => same(i, x));
    if (!m) { st.items.push({ id: x.id, ...fields, checked: false }); added++; }
    else if (x.t > m.t) {
      if (st.items.some(i => i !== m && same(i, fields))) fields.name = m.name;
      const changed = m.need !== fields.need || m.name !== fields.name || m.note !== fields.note ||
        m.cat !== fields.cat || m.stores.join() !== fields.stores.join();
      Object.assign(m, fields);
      if (!m.need) m.checked = false;
      if (changed) updated++;
    }
  }
  return { added, updated };
}

// A received list (link, shared file or backup): combine with ours, or replace ours.
async function applyImport(txt, what) {
  let d = null;
  try { d = sanitize(JSON.parse(txt)); } catch (err) {}
  if (!d) { toast('Lista primită nu e validă.'); return; }
  const need = d.items.filter(i => i.need).length;
  const s = $('#settings'); if (s.open) s.close();
  const choice = await askChoice(`Ai primit ${what}`, `${d.items.length} produse, dintre care ${need} de cumpărat.`, [
    { value: 'merge', primary: true, label: 'Combină cu lista mea',
      sub: 'Păstrezi ce ai pus tu și primești ce e nou. Dacă un produs s-a schimbat pe ambele telefoane, rămâne schimbarea cea mai recentă.' },
    { value: 'replace', label: 'Înlocuiește tot', sub: 'Lista ta devine exact ca cea primită.' },
    { value: 'cancel', label: 'Renunță' },
  ]);
  if (choice === 'merge') {
    const r = mergeIn(d); save(); render();
    const parts = [];
    if (r.added) parts.push(r.added === 1 ? '1 produs nou' : `${r.added} produse noi`);
    if (r.updated) parts.push(r.updated === 1 ? '1 schimbat' : `${r.updated} schimbate`);
    toast(parts.length ? `Liste combinate: ${parts.join(', ')}` : 'Ai deja tot ce era în lista primită');
  } else if (choice === 'replace') {
    d.tab = st.tab; d.open = st.open;
    d.filter = d.stores.some(x => x.id === st.filter) ? st.filter : 'all';
    st = d; save(); render(); toast('Listă înlocuită');
  }
}

/* ---------- share as a link ----------
   The whole list is compressed into the part of the link after "#",
   which browsers never send to the server (GitHub only serves the app). */
const b64u = {
  enc: bytes => {
    let s = '';
    for (let i = 0; i < bytes.length; i += 0x8000) s += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
    return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  },
  dec: str => Uint8Array.from(atob(str.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0)),
};

async function packList() {
  const { tab, filter, open, ...data } = st;
  const stream = new Blob([JSON.stringify(data)]).stream().pipeThrough(new CompressionStream('deflate-raw'));
  return b64u.enc(new Uint8Array(await new Response(stream).arrayBuffer()));
}

async function unpackList(str) {
  if (str.length > 300000) throw new Error('too long');
  const reader = new Blob([b64u.dec(str)]).stream().pipeThrough(new DecompressionStream('deflate-raw')).getReader();
  const parts = []; let size = 0;
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    size += value.length;
    if (size > 2000000) { reader.cancel(); throw new Error('too big'); }
    parts.push(value);
  }
  return new TextDecoder().decode(await new Blob(parts).arrayBuffer());
}

async function shareList() {
  let link;
  try { link = location.origin + location.pathname + '#lista=' + await packList(); }
  catch (e) { toast('Nu s-a putut pregăti lista.'); return; }
  const n = st.items.filter(i => i.need).length;
  const text = `Lista de cumpărături (${n} de cumpărat). Apasă pe link ca s-o încarci în Cămara:\n${link}`;
  if (navigator.share) {
    try { await navigator.share({ text }); return; }
    catch (e) { if (e.name === 'AbortError') return; }
  }
  try { await navigator.clipboard.writeText(text); toast('Linkul e copiat. Lipește-l în WhatsApp.'); }
  catch (e) { toast('Nu s-a putut trimite.'); }
}

async function checkLink() {
  const m = location.hash.match(/^#lista=([A-Za-z0-9_-]+)$/);
  if (!m) return;
  history.replaceState(null, '', location.pathname);
  try { applyImport(await unpackList(m[1]), 'o listă'); }
  catch (e) { toast('Linkul nu conține o listă validă.'); }
}

// A list shared into the app from another app (see share_target in the manifest).
async function checkShared() {
  if (!new URLSearchParams(location.search).has('shared')) return;
  history.replaceState(null, '', location.pathname);
  try {
    const c = await caches.open('camara-share');
    const r = await c.match('shared');
    await c.delete('shared');
    if (r) applyImport(await r.text(), 'o listă');
    else toast('Nu am primit niciun fișier.');
  } catch (e) { toast('Nu s-a putut citi lista primită.'); }
}

/* ---------- wiring ---------- */
$('#btnSettings').innerHTML = ICON.gear;
$('#btnShare').innerHTML = ICON.share;
$('#btnShare').addEventListener('click', shareList);
$('#fab').innerHTML = ICON.plus;
document.querySelectorAll('[data-icon]').forEach(el => { el.innerHTML = ICON[el.dataset.icon]; });
$('#btnSettings').addEventListener('click', openSettings);
$('#fab').addEventListener('click', () => openEditor(null, { name: query }));
document.querySelectorAll('.tabs button').forEach(b => b.addEventListener('click', () => {
  st.tab = b.dataset.tab; save(); render(); window.scrollTo(0, 0);
}));
document.querySelectorAll('dialog').forEach(d => d.addEventListener('click', e => { if (e.target === d) d.close(); }));
window.addEventListener('storage', e => { if (e.key === KEY) { st = load(); render(); } });

render();
checkShared();
checkLink();
window.addEventListener('hashchange', checkLink);

if ('serviceWorker' in navigator && location.protocol !== 'file:') {
  // When a new version installs, reload once so the phone runs it right away.
  const hadController = !!navigator.serviceWorker.controller;
  let reloaded = false;
  navigator.serviceWorker.addEventListener('controllerchange', () => {
    if (hadController && !reloaded) { reloaded = true; location.reload(); }
  });
  navigator.serviceWorker.register('sw.js').then(r => r.update()).catch(() => {});
}
})();
