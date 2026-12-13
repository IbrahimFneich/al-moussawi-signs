// Plexi Class store. The catalogue is plexi-data.js; nothing here talks to a server.
// An order is a list kept in this browser and sent as one WhatsApp message.
const WHATSAPP = '96170207878'; // Plexi Class's own number: its Instagram bio links to it
const PAGE = 24;
const ORDER_KEY = 'plexi-order';
const BUILDS_KEY = 'plexi-builds'; // pieces designed in builder.html: id -> { name, spec, img }
const BUILDER_PIECE = { tables: 'table', boxes: 'box', 'tea-coffee': 'box', trays: 'tray', tissue: 'tissue', makeup: 'organizer', bags: 'bag' }; // category -> what the builder calls it
// The builder link for a product, or '' when the builder has nothing like it. The name decides where it says more than the category does.
const builderLink = (product) => {
  const name = product.name.toLowerCase();
  const design = name.includes('backgammon') ? 'piece=backgammon'
    : name.includes('stool') ? 'piece=stool'
    : name.includes('trolley') ? 'piece=trolley'
    : name.includes('money box') ? 'piece=box&lid=slot'
    : name.includes('illusion lamp') ? 'piece=lamp'
    : product.cat === 'tables' && name.includes('set') ? 'piece=table&set=three'
    : BUILDER_PIECE[product.cat] && `piece=${BUILDER_PIECE[product.cat]}`;
  return design ? `builder.html?${design}` : '';
};

const $ = (sel, root = document) => root.querySelector(sel);
const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];
const esc = (text) => String(text).replace(/[&<>"]/g, (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[ch]));
const cap = (word) => word[0].toUpperCase() + word.slice(1);
const icon = (name) => `<svg class="ic"><use href="#i-${name}"/></svg>`;
const waLink = (text) => `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(text)}`;
const say = (text) => { $('[data-say]').textContent = text; };

const byId = new Map(PLEXI_PRODUCTS.map((product) => [product.id, product]));
const cats = new Map(PLEXI_CATS.map((category) => [category.id, category]));
PLEXI_PRODUCTS.forEach((product) => {
  product.hay = `${product.name} ${cats.get(product.cat).label} ${product.desc.join(' ')}`.toLowerCase();
});

// WhatsApp links
$$('[data-wa]').forEach((a) => {
  a.href = waLink(a.dataset.wa);
  a.target = '_blank';
  a.rel = 'noopener';
});
$('[data-total]').textContent = PLEXI_PRODUCTS.length;

// Header: solid after scrolling, mobile menu (same behaviour as the home page)
const header = $('[data-header]');
const menuBtn = $('[data-menu]');
const onScroll = () => header.classList.toggle('is-solid', scrollY > 40);
addEventListener('scroll', onScroll, { passive: true });
onScroll();
const setMenu = (open) => {
  header.classList.toggle('is-open', open);
  menuBtn.setAttribute('aria-expanded', open);
  menuBtn.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
};
menuBtn.addEventListener('click', () => setMenu(!header.classList.contains('is-open')));
$$('#site-nav a').forEach((a) => a.addEventListener('click', () => setMenu(false)));

// ---------- The order: product id -> quantity ----------
// A piece designed in the builder is in the order too, under an id of its own, with its details in `builds`.
const readSaved = (key) => { try { return JSON.parse(localStorage.getItem(key)) || {}; } catch { return {}; } };
const builds = new Map(Object.entries(readSaved(BUILDS_KEY)).filter(([, build]) => build && typeof build === 'object'));
const order = new Map(Object.entries(readSaved(ORDER_KEY)).filter(([id, qty]) => (byId.has(id) || builds.has(id)) && qty > 0));
const orderCount = () => [...order.values()].reduce((sum, qty) => sum + qty, 0);
const addLabel = (id) => (order.has(id) ? `${icon('check')}Added` : `${icon('plus')}Add`);

function saveOrder() {
  builds.forEach((build, id) => { if (!order.has(id)) builds.delete(id); }); // a design taken out of the order is forgotten
  try {
    localStorage.setItem(ORDER_KEY, JSON.stringify(Object.fromEntries(order)));
    localStorage.setItem(BUILDS_KEY, JSON.stringify(Object.fromEntries(builds)));
  } catch { /* private mode: the list lasts until the tab closes */ }
  paintOrder();
}

function setQty(id, qty) {
  if (qty > 0) order.set(id, Math.min(qty, 99));
  else order.delete(id);
  saveOrder();
}

// ---------- Catalogue ----------
const params = new URLSearchParams(location.search);
const state = { cat: cats.has(params.get('cat')) ? params.get('cat') : 'all', q: params.get('q') || '', sort: 'new', shown: PAGE };
let openId = null;

const grid = $('[data-grid]');
const chipBox = $('[data-cats]');
const status = $('[data-status]');
const more = $('[data-more]');
const empty = $('[data-empty]');
const search = $('[data-search]');

function syncUrl() {
  const next = new URLSearchParams();
  if (state.cat !== 'all') next.set('cat', state.cat);
  if (state.q.trim()) next.set('q', state.q.trim());
  if (openId) next.set('p', openId);
  const query = next.toString();
  history.replaceState(null, '', query ? `?${query}` : location.pathname);
}

function matches() {
  const words = state.q.toLowerCase().split(/\s+/).filter(Boolean);
  const list = PLEXI_PRODUCTS.filter((product) => (state.cat === 'all' || product.cat === state.cat) && words.every((word) => product.hay.includes(word)));
  if (state.sort === 'liked') return [...list].sort((a, b) => b.likes - a.likes);
  if (state.sort === 'priced') return [...list].sort((a, b) => Boolean(b.price) - Boolean(a.price));
  return list; // the data file is already newest first
}

const specLine = (product) => [
  product.specs.set && `Set of ${product.specs.set}`,
  product.specs.mm && `${product.specs.mm.join(' or ')} mm plexi`,
].filter(Boolean).join(', ') || 'Made to order';

const priceHtml = (product) => (product.price
  ? `<b>${esc(product.price.text)}</b><small>${esc(product.price.year)} price</small>`
  : '<span>Ask the price</span>');

const card = (product) => `
  <li class="p-card">
    <button class="p-open" type="button" data-open="${esc(product.id)}" aria-label="${esc(product.name)}, open details">
      <img src="images/store/t/${esc(product.id)}.jpg" alt="" loading="lazy">
      ${product.n > 1 ? `<span class="p-tag">${Number(product.n)} photos</span>` : ''}
    </button>
    <div class="p-body">
      <h3>${esc(product.name)}</h3>
      <p class="p-meta">${esc(state.cat === 'all' ? cats.get(product.cat).label : specLine(product))}</p>
      <div class="p-foot">
        <p class="p-price">${priceHtml(product)}</p>
        <button class="p-add" type="button" data-add="${esc(product.id)}" aria-pressed="${order.has(product.id)}">${addLabel(product.id)}</button>
      </div>
    </div>
  </li>`;

function render(focusFrom) {
  const list = matches();
  grid.innerHTML = list.slice(0, state.shown).map(card).join('');
  const left = list.length - state.shown;
  more.hidden = left <= 0;
  more.textContent = `Show ${Math.min(PAGE, left)} more`;
  empty.hidden = list.length > 0;
  const where = state.cat === 'all' ? 'the store' : cats.get(state.cat).label;
  const found = `<b>${list.length} ${list.length === 1 ? 'piece' : 'pieces'}</b> in ${esc(where)}${state.q.trim() ? ` for “${esc(state.q.trim())}”` : ''}.`;
  status.innerHTML = list.length ? `${found} ${state.cat === 'all' ? 'Every piece is made to order.' : esc(cats.get(state.cat).note)}` : '';
  $$('.chip', chipBox).forEach((chip) => chip.setAttribute('aria-pressed', chip.dataset.key === state.cat));
  if (focusFrom !== undefined && grid.children[focusFrom]) $('.p-open', grid.children[focusFrom]).focus();
}

function setCat(key) {
  state.cat = cats.has(key) ? key : 'all';
  state.shown = PAGE;
  render();
  syncUrl();
  if ($('#catalogue').getBoundingClientRect().top < 0) $('#catalogue').scrollIntoView();
}

[['all', 'All', PLEXI_PRODUCTS.length], ...PLEXI_CATS.map((category) => [category.id, category.label, category.count])].forEach(([key, label, count]) => {
  const chip = document.createElement('button');
  chip.type = 'button';
  chip.className = 'chip';
  chip.dataset.key = key;
  chip.innerHTML = `${esc(label)}<small>${Number(count)}</small>`;
  chip.addEventListener('click', () => setCat(key));
  chipBox.append(chip);
});

search.value = state.q;
search.addEventListener('input', () => { state.q = search.value; state.shown = PAGE; render(); syncUrl(); });
$('[data-sort]').addEventListener('change', (e) => { state.sort = e.target.value; state.shown = PAGE; render(); });
more.addEventListener('click', () => { const from = state.shown; state.shown += PAGE; render(from); });
$('[data-reset]').addEventListener('click', () => { state.q = ''; search.value = ''; setCat('all'); });
$$('[data-cat]').forEach((a) => a.addEventListener('click', (e) => { e.preventDefault(); setCat(a.dataset.cat); }));

grid.addEventListener('click', (e) => {
  const open = e.target.closest('[data-open]');
  const add = e.target.closest('[data-add]');
  if (open) openProduct(open.dataset.open);
  if (add) toggleOrder(add.dataset.add);
});

function toggleOrder(id) {
  const product = byId.get(id);
  const adding = !order.has(id);
  setQty(id, adding ? 1 : 0);
  say(adding ? `${product.name} added to your order.` : `${product.name} removed from your order.`);
}

// ---------- Product dialog ----------
const dialog = $('[data-product]');
const pdImg = $('[data-pd-img]');
const pdThumbs = $('[data-pd-thumbs]');
const pdAdd = $('[data-pd-add]');
let photo = 1;

function showPhoto(next) {
  const product = byId.get(openId);
  photo = ((next - 1 + product.n) % product.n) + 1;
  pdImg.src = `images/store/${product.id}-${photo}.jpg`;
  pdImg.alt = product.n > 1 ? `${product.name}, photo ${photo} of ${product.n}` : product.name;
  $('[data-pd-counter]').textContent = product.n > 1 ? `${photo} / ${product.n}` : '';
  $$('button', pdThumbs).forEach((thumb, i) => thumb.setAttribute('aria-current', i + 1 === photo));
}

function paintAdd() {
  if (!openId) return;
  const inOrder = order.has(openId);
  pdAdd.innerHTML = inOrder ? `In Your Order ${icon('check')}` : `Add to My Order ${icon('plus')}`;
  pdAdd.setAttribute('aria-pressed', inOrder);
}

function openProduct(id) {
  const product = byId.get(id);
  if (!product) return;
  openId = id;
  const category = cats.get(product.cat);
  $('[data-pd-cat]').textContent = category.label;
  $('[data-pd-name]').textContent = product.name;
  $('[data-pd-price]').innerHTML = product.price
    ? `<b>${esc(product.price.text)}</b><small>Price from the ${esc(product.price.year)} post. Ask us for today's price.</small>`
    : '<span>Ask the price on WhatsApp.</span>';
  $('[data-pd-desc]').innerHTML = product.desc.map((line) => `<li dir="auto">${esc(line)}</li>`).join('');
  const chips = [
    product.specs.set && `Set of ${product.specs.set}`,
    product.specs.mm && `${product.specs.mm.join(' or ')} mm plexi`,
    ...(product.specs.sizes || []),
    product.specs.colours && product.specs.colours.map(cap).join(', '),
  ].filter(Boolean);
  $('[data-pd-specs]').innerHTML = chips.map((chip) => `<li>${esc(chip)}</li>`).join('');
  $('[data-pd-note]').textContent = category.note;
  $('[data-pd-ask]').href = waLink(`Hello Plexi Class, I'd like to ask about: ${product.name} (${product.link})`);
  const link = $('[data-pd-link]');
  link.href = product.link;
  $('[data-pd-link-text]').textContent = product.id.startsWith('hl-') ? 'See Plexi Class on Instagram' : product.video ? 'Watch the reel on Instagram' : 'See the post on Instagram';
  const toBuilder = $('[data-pd-build]');
  toBuilder.hidden = !builderLink(product);
  toBuilder.href = builderLink(product) || 'builder.html';
  pdThumbs.innerHTML = product.n > 1
    ? Array.from({ length: product.n }, (_, i) => `<button type="button" data-photo="${i + 1}" aria-label="Photo ${i + 1}"><img src="images/store/s/${esc(product.id)}-${i + 1}.jpg" alt=""></button>`).join('')
    : '';
  pdThumbs.hidden = product.n < 2;
  $$('.pd-nav', dialog).forEach((nav) => { nav.hidden = product.n < 2; });
  showPhoto(1);
  paintAdd();
  if (!dialog.open) dialog.showModal();
  syncUrl();
}

pdThumbs.addEventListener('click', (e) => { const thumb = e.target.closest('[data-photo]'); if (thumb) showPhoto(+thumb.dataset.photo); });
$('[data-pd-prev]').addEventListener('click', () => showPhoto(photo - 1));
$('[data-pd-next]').addEventListener('click', () => showPhoto(photo + 1));
$('[data-pd-close]').addEventListener('click', () => dialog.close());
pdAdd.addEventListener('click', () => toggleOrder(openId));
dialog.addEventListener('click', (e) => { if (e.target === dialog) dialog.close(); });
dialog.addEventListener('keydown', (e) => {
  if (e.key === 'ArrowLeft') showPhoto(photo - 1);
  if (e.key === 'ArrowRight') showPhoto(photo + 1);
});
dialog.addEventListener('close', () => { openId = null; syncUrl(); });

// ---------- Order drawer ----------
const drawer = $('[data-order]');
const orderList = $('[data-order-list]');
const orderForm = $('[data-order-form]');
const orderSay = $('[data-order-say]');
const orderSayText = orderSay.textContent;

function paintOrder() {
  const count = orderCount();
  $$('[data-order-count]').forEach((badge) => { badge.textContent = count; badge.classList.toggle('is-on', count > 0); });
  $('[data-order-open]').setAttribute('aria-label', `My order, ${count} ${count === 1 ? 'piece' : 'pieces'}`);
  $$('[data-add]', grid).forEach((button) => {
    button.setAttribute('aria-pressed', order.has(button.dataset.add));
    button.innerHTML = addLabel(button.dataset.add);
  });
  paintAdd();
  $('[data-order-empty]').hidden = count > 0;
  orderForm.hidden = count === 0;
  orderList.innerHTML = [...order].map(([id, qty]) => {
    const build = builds.get(id);
    const name = build ? build.name : byId.get(id).name;
    const about = build ? build.spec : cats.get(byId.get(id).cat).label;
    // a built piece carries its own small picture from the 3D preview
    const photo = !build ? `images/store/t/${id}.jpg` : String(build.img).startsWith('data:image/') ? build.img : 'images/plexi/plexi-class-logo.jpg';
    return `
      <li data-id="${esc(id)}">
        <img src="${esc(photo)}" alt="" loading="lazy">
        <p><b>${esc(name)}</b><small>${esc(about)}</small></p>
        <span class="qty">
          <button type="button" data-step="-1" aria-label="One less ${esc(name)}">${icon('minus')}</button>
          <output aria-label="Quantity">${Number(qty)}</output>
          <button type="button" data-step="1" aria-label="One more ${esc(name)}">${icon('plus')}</button>
        </span>
        <button class="order-remove" type="button" data-remove aria-label="Remove ${esc(name)}">${icon('x')}</button>
      </li>`;
  }).join('');
}

orderList.addEventListener('click', (e) => {
  const row = e.target.closest('li');
  if (!row) return;
  const id = row.dataset.id;
  const step = e.target.closest('[data-step]');
  if (step) setQty(id, order.get(id) + Number(step.dataset.step));
  if (e.target.closest('[data-remove]')) setQty(id, 0);
});

$('[data-order-open]').addEventListener('click', () => {
  if (dialog.open) dialog.close();
  setMenu(false);
  orderSay.textContent = orderSayText;
  drawer.showModal();
});
$$('[data-order-close]').forEach((button) => button.addEventListener('click', () => drawer.close()));
drawer.addEventListener('click', (e) => { if (e.target === drawer) drawer.close(); });
$('[data-order-clear]').addEventListener('click', () => { order.clear(); saveOrder(); });

orderForm.addEventListener('submit', (e) => {
  e.preventDefault();
  const lines = [...order].map(([id, qty], i) => {
    const build = builds.get(id);
    if (build) return `${i + 1}. ${build.name} x ${qty} (${build.spec})`;
    const product = byId.get(id);
    return `${i + 1}. ${product.name} x ${qty}${product.id.startsWith('hl-') ? '' : ` (${product.link})`}`;
  });
  const note = $('[data-order-note]').value.trim();
  const message = ["Hello Plexi Class, I'd like to order:", ...lines, note && `Note: ${note}`].filter(Boolean).join('\n');
  window.open(waLink(message), '_blank', 'noopener');
  orderSay.textContent = 'WhatsApp opened with your order. Send it there and we will confirm sizes and price.';
});

addEventListener('keydown', (e) => { if (e.key === 'Escape') setMenu(false); });

render();
paintOrder();
if (byId.has(params.get('p'))) openProduct(params.get('p'));
if (params.has('order')) { // the builder's "My order" lands here; a reload then shows the store, not the drawer again
  $('[data-order-open]').click();
  syncUrl();
}
