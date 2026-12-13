// WhatsApp number every "message us" button uses. TO CONFIRM with the shop:
// their posts print 76 070 270 and 03 882 707; which one is on WhatsApp is not known yet.
const WHATSAPP = '96176070270';
// Plexi Class answers on its own number: its Instagram bio links to it and its captions print it.
const PLEXI_WHATSAPP = '96170207878';
const SLIDE_MS = 5500;

const TYPES = {
  shopfront: 'Shopfronts',
  letters: '3D letters',
  halo: 'Halo-lit',
  lightbox: 'Lightboxes',
  neon: 'LED neon',
  interior: 'Interiors',
  arabic: 'Arabic & bilingual',
  install: 'Install day',
};

// One entry per photo in images/work/. `tags` drive the chips on #work.
// `size` is the photo's width and height: the gallery holds its place before it loads, so links to the sections below land where they should.
// 14 of them (the LED neon jobs and the two halo panels) are Plexi Class work, cut from ../images/plexiclass.
const WORK = [
  { file: 'rahil-pharma-fascia-wide-day', size: [1638, 2048], client: 'Rahil Pharma', note: 'Full fascia across the building', tags: ['shopfront'] },
  { file: 'maison-yumna-halo-letters', size: [1638, 2048], client: 'Maison Yumna', note: 'Halo-lit letters on stone, above the awning', tags: ['halo', 'letters'] },
  { file: 'hanan-lash-expert-round-halo-panel', size: [1284, 1609], client: 'Hanan Lash Expert', note: 'Round logo panel with a halo of warm light', tags: ['halo', 'interior'] },
  { file: 'issa-supermarket-corner-night', size: [1638, 1536], client: 'Issa Supermarket', note: 'Corner shopfront, lit on both faces', tags: ['shopfront'] },
  { file: 'djej-w-toum-garden-neon', size: [1152, 1168], client: 'Djej w Toum', note: 'LED neon welcome sign in a garden arch', tags: ['neon'] },
  { file: 'ems-mirror-figures-blue-neon', size: [1638, 2048], client: 'EMS Studio', note: 'LED neon figures on a mirror wall', tags: ['neon', 'interior'] },
  { file: 'sarahs-touch-round-lit-panel', size: [1638, 1536], client: "Sarah's Touch", note: 'Gold letters on a round lit panel', tags: ['interior', 'halo'] },
  { file: 'al-diwan-cafe-shaped-halo-sign', size: [1206, 1712], client: 'Al Diwan Café', note: 'Shaped panel, Arabic lettering, halo light', tags: ['halo', 'arabic'] },
  { file: 'abu-jamal-cafe-gold-letters-day', size: [1638, 1536], client: 'Abu Jamal Café', note: 'Gold Arabic 3D letters on a black fascia', tags: ['letters', 'shopfront', 'arabic'] },
  { file: 'ruby-shakes-neon', size: [1152, 1537], client: 'Ruby Shakes', note: 'Three-colour LED neon logo', tags: ['neon'] },
  { file: 'tamr-w-asal-sweets-corner-night', size: [1536, 2048], client: 'Tamr w Asal', note: 'Corner sweets shop, gold Arabic letters', tags: ['shopfront', 'arabic'] },
  { file: 'q-burger-sub-install', size: [885, 953], client: 'Q Burger Sub', note: 'Install day: letters going up on a slatted fascia', tags: ['install', 'letters', 'arabic'] },
  { file: 'plexi-class-neon-showroom', size: [1152, 1610], client: 'Plexi Class showroom', note: 'LED neon shapes across the showroom wall', tags: ['neon', 'interior'] },
  { file: 'dental-aura-halo-letters', size: [1638, 1536], client: 'Dental Aura', note: 'Halo-lit letters on a reception wall', tags: ['halo', 'interior'] },
  { file: 'ismail-juice-neon', size: [1152, 751], client: 'Ismail Juice', note: 'Red script LED neon with a juice glass', tags: ['neon'] },
  { file: 'cafe-habayebna-two-scripts-night', size: [1638, 1536], client: 'Café Habayebna', note: 'Arabic and English letters, warm white', tags: ['letters', 'shopfront', 'arabic'] },
  { file: 'bros-burger-lightbox-night', size: [935, 877], client: "Bro's Burger", note: 'Shaped lightbox under spotlights', tags: ['lightbox'] },
  { file: 'padel-player-neon', size: [1284, 1385], client: 'Padel player', note: 'Multi-colour LED neon figure on brick', tags: ['neon', 'interior'] },
  { file: 'hush-cafe-fascia-day', size: [1638, 2048], client: 'Hush Café', note: 'Lit oval logo on a green fascia', tags: ['shopfront', 'lightbox'] },
  { file: 'ramadan-kareem-arabic-neon', size: [1440, 1230], client: 'Ramadan Kareem', note: 'Arabic script in warm white LED neon', tags: ['neon', 'arabic'] },
  { file: 'champions-sport-corner-night', size: [802, 766], client: 'Champions Sport', note: 'Wrap-around corner fascia', tags: ['shopfront'] },
  { file: 'cheez-and-more-fascia-night', size: [1638, 2048], client: 'Cheez & More', note: 'Bilingual fascia over a full glass front', tags: ['shopfront', 'arabic'] },
  { file: 'dip-crunch-repeat-wall-neon', size: [1200, 1200], client: 'Dip Crunch Repeat', note: 'Three-colour wall neon on brick', tags: ['neon', 'interior'] },
  { file: 'shehab-tech-fascia', size: [898, 933], client: 'Shehab Tech', note: 'Logo, letters and brand lightboxes', tags: ['shopfront', 'lightbox'] },
  { file: 'pasta-open-neon', size: [1284, 1293], client: 'Pasta & Open', note: 'Four neon colours on one clear back', tags: ['neon'] },
  { file: 'abu-taleb-grill-fascia-night', size: [894, 906], client: 'Abu Taleb Grill', note: 'Lit fascia with Arabic lettering and mascot', tags: ['shopfront', 'lightbox', 'arabic'] },
  { file: 'ems-studio-blue-halo-letters', size: [1638, 1536], client: 'EMS Studio', note: 'Blue halo letters and wall quote', tags: ['halo', 'interior'] },
  { file: 'beauty-face-line-neon', size: [1440, 1800], client: 'Beauty line portrait', note: 'One face drawn in five neon colours', tags: ['neon'] },
  { file: 'habayebna-letters-closeup', size: [1638, 2048], client: 'Café Habayebna', note: 'Arabic channel letters, close up', tags: ['letters', 'arabic'] },
  { file: 'healthy-lounge-wall-neon', size: [720, 1280], client: 'Healthy Lounge', note: 'Wall quote in white and green LED neon', tags: ['neon', 'interior'] },
  { file: 'matar-juice-letters-install', size: [763, 534], client: 'Matar Juice', note: 'Install day: red fascia with 3D letters', tags: ['install', 'letters'] },
  { file: 'ems-studio-mirror-wall', size: [1638, 2048], client: 'EMS Studio', note: 'Wall quote across the mirror wall', tags: ['interior'] },
  { file: 'proposal-flower-wall-neon', size: [1152, 1486], client: 'Will You Marry Me?', note: 'LED neon set into a wall of red flowers', tags: ['neon'] },
  { file: 'rahil-pharma-fascia-angle-day', size: [1638, 1536], client: 'Rahil Pharma', note: 'Lit cross and channel letters', tags: ['shopfront'] },
  { file: 'nail-bar-polish-bottle-neon', size: [1440, 1800], client: 'Nails', note: 'Polish bottle outline with white script', tags: ['neon'] },
  { file: 'led-neon-exploded-render', size: [1638, 1800], client: 'How LED neon is built', note: 'LED tube, acrylic back, fixings', tags: ['neon'] },
];

const $ = (sel, root = document) => root.querySelector(sel);
const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];
const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
const finePointer = matchMedia('(pointer: fine)').matches;
const waLink = (text, number = WHATSAPP) => `https://wa.me/${number}?text=${encodeURIComponent(text)}`;

// WhatsApp links: data-wa goes to the sign shop, data-wa-plexi to Plexi Class
$$('[data-wa], [data-wa-plexi]').forEach((a) => {
  a.href = 'waPlexi' in a.dataset ? waLink(a.dataset.waPlexi, PLEXI_WHATSAPP) : waLink(a.dataset.wa);
  a.target = '_blank';
  a.rel = 'noopener';
});

// Header: solid after scrolling, mobile menu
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
addEventListener('keydown', (e) => { if (e.key === 'Escape') setMenu(false); });

// Hero slideshow
const show = $('[data-show]');
const slides = $$('.slide', show);
const dots = $('[data-dots]', show);
let current = 0;
let timer;
show.style.setProperty('--slide', `${SLIDE_MS}ms`);
const markDot = (i) => {
  [...dots.children].forEach((d) => d.removeAttribute('aria-current'));
  void dots.offsetWidth; // restart the dot's fill animation
  dots.children[i].setAttribute('aria-current', 'true');
};
const go = (i) => {
  slides[current].classList.remove('is-active');
  current = (i + slides.length) % slides.length;
  slides[current].classList.add('is-active');
  markDot(current);
};
slides.forEach((s, i) => {
  const b = document.createElement('button');
  b.type = 'button';
  b.setAttribute('aria-label', `Slide ${i + 1} of ${slides.length}`);
  b.addEventListener('click', () => { go(i); start(); });
  dots.append(b);
});
const start = () => {
  clearInterval(timer);
  if (reduceMotion) return;
  markDot(current);
  timer = setInterval(() => go(current + 1), SLIDE_MS);
};
markDot(0);
show.addEventListener('mouseenter', () => clearInterval(timer));
show.addEventListener('mouseleave', start);
document.addEventListener('visibilitychange', () => (document.hidden ? clearInterval(timer) : start()));
start();

// Hero card leans toward the pointer and catches a glare, like a lit panel
if (finePointer && !reduceMotion) {
  show.addEventListener('pointermove', (e) => {
    const r = show.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width;
    const y = (e.clientY - r.top) / r.height;
    show.classList.add('is-tilting');
    show.style.setProperty('--tx', `${(x - 0.5) * 7}deg`);
    show.style.setProperty('--ty', `${(0.5 - y) * 5}deg`);
    show.style.setProperty('--gx', `${x * 100}%`);
    show.style.setProperty('--gy', `${y * 100}%`);
  });
  show.addEventListener('pointerleave', () => {
    show.classList.remove('is-tilting');
    show.style.setProperty('--tx', '0deg');
    show.style.setProperty('--ty', '0deg');
  });
}

// Torch over the process grid
if (finePointer && !reduceMotion) {
  $$('.grid-bg').forEach((sec) => {
    let frame = 0;
    sec.addEventListener('pointermove', (e) => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const r = sec.getBoundingClientRect();
        sec.style.setProperty('--mx', `${e.clientX - r.left}px`);
        sec.style.setProperty('--my', `${e.clientY - r.top}px`);
        sec.classList.add('is-lit');
      });
    });
    sec.addEventListener('pointerleave', () => sec.classList.remove('is-lit'));
  });
}

// Work gallery with filter chips
const grid = $('[data-work]');
const chips = $('[data-chips]');
const empty = $('[data-empty]');
let filter = 'all';
let visible = WORK;

const chipList = [['all', 'All work', WORK.length], ...Object.entries(TYPES).map(([k, label]) => [k, label, WORK.filter((w) => w.tags.includes(k)).length])];
chipList.forEach(([key, label, count]) => {
  const b = document.createElement('button');
  b.type = 'button';
  b.className = 'chip';
  b.dataset.key = key;
  b.innerHTML = `${label}<small>${count}</small>`;
  b.addEventListener('click', () => setFilter(key, true));
  chips.append(b);
});

function renderWork() {
  $$('.chip', chips).forEach((c) => c.setAttribute('aria-pressed', c.dataset.key === filter));
  grid.replaceChildren(...visible.map((w, i) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'work-item';
    b.style.viewTransitionName = `w-${w.file}`;
    b.innerHTML = `<img src="images/work/${w.file}.jpg" alt="${w.client}: ${w.note}" width="${w.size[0]}" height="${w.size[1]}" loading="lazy"><span><b>${w.client}</b><i>${w.note}</i></span>`;
    b.addEventListener('click', () => openViewer(i));
    return b;
  }));
  empty.hidden = visible.length > 0;
}

// animate: only for chip clicks inside #work; links elsewhere also scroll the page,
// and a snapshot taken mid-scroll looks broken.
function setFilter(key, animate = false) {
  filter = key in TYPES ? key : 'all';
  visible = filter === 'all' ? WORK : WORK.filter((w) => w.tags.includes(filter));
  if (animate && document.startViewTransition && !reduceMotion) document.startViewTransition(renderWork);
  else renderWork();
}
setFilter('all');

// Links that jump to #work with a type pre-selected
$$('[data-filter]').forEach((a) => a.addEventListener('click', () => setFilter(a.dataset.filter)));

// Full-size viewer
const viewer = $('[data-viewer]');
const vImg = new Image(); // created here so the page never ships an <img> without a src
$('[data-v-figure]').prepend(vImg);
const vCap = $('[data-v-cap]');
let vIndex = 0;
vImg.addEventListener('load', () => viewer.classList.remove('is-swapping'));
function openViewer(i) {
  vIndex = (i + visible.length) % visible.length;
  const w = visible[vIndex];
  if (viewer.open) viewer.classList.add('is-swapping');
  vImg.src = `images/work/${w.file}.jpg`;
  vImg.alt = `${w.client}: ${w.note}`;
  vCap.innerHTML = `${w.client}<small>${w.note} · ${vIndex + 1} / ${visible.length}</small>`;
  if (!viewer.open) viewer.showModal();
}
$('[data-v-close]').addEventListener('click', () => viewer.close());
$('[data-v-prev]').addEventListener('click', () => openViewer(vIndex - 1));
$('[data-v-next]').addEventListener('click', () => openViewer(vIndex + 1));
viewer.addEventListener('click', (e) => { if (e.target === viewer) viewer.close(); });
viewer.addEventListener('keydown', (e) => {
  if (e.key === 'ArrowLeft') openViewer(vIndex - 1);
  if (e.key === 'ArrowRight') openViewer(vIndex + 1);
});

// Quote form: builds the WhatsApp message, nothing is sent to a server
const form = $('[data-quote]');
const note = $('[data-form-note]');
const submitBtn = $('button[type=submit]', form);
const noteText = note.textContent;
const submitHTML = submitBtn.innerHTML;
let sentTimer;
form.addEventListener('submit', (e) => {
  e.preventDefault();
  const missing = $$('[required]', form).filter((f) => !f.value.trim());
  $$('[required]', form).forEach((f) => f.setAttribute('aria-invalid', missing.includes(f)));
  if (missing.length) {
    note.textContent = 'Please fill in the fields marked with *.';
    note.className = 'form-note full is-error';
    missing[0].focus();
    return;
  }
  const d = Object.fromEntries(new FormData(form));
  const lines = [
    'Hello Al-Moussawi Signs, I would like a quote.',
    `Name: ${d.name}`,
    `Phone: ${d.phone}`,
    d.business && `Business: ${d.business}`,
    d.area && `Area: ${d.area}`,
    `Sign type: ${d.type}`,
    `Lettering: ${d.lettering}`,
    d.details && `Details: ${d.details}`,
  ].filter(Boolean);
  window.open(waLink(lines.join('\n')), '_blank', 'noopener');
  note.textContent = 'WhatsApp opened with your message. Add a photo of your shopfront there and send it.';
  note.className = 'form-note full is-ok';
  submitBtn.classList.add('is-sent');
  submitBtn.innerHTML = 'Message ready in WhatsApp <svg class="ic"><use href="#i-check"/></svg>';
  clearTimeout(sentTimer);
  sentTimer = setTimeout(() => {
    submitBtn.classList.remove('is-sent');
    submitBtn.innerHTML = submitHTML;
    note.textContent = noteText;
    note.className = 'form-note full';
  }, 6000);
});

// Stagger: lists reveal item by item, restarting each row
$$('[data-stagger]').forEach((list) => {
  const every = +list.dataset.stagger || Infinity;
  [...list.children].forEach((c, i) => c.style.setProperty('--i', i % every));
});

// Reveal on scroll
if ('IntersectionObserver' in window && !reduceMotion) {
  const io = new IntersectionObserver((entries) => entries.forEach((en) => {
    if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); }
  }), { rootMargin: '0px 0px -8% 0px' });
  $$('[data-reveal]').forEach((el) => io.observe(el));
} else {
  $$('[data-reveal]').forEach((el) => el.classList.add('in'));
}

// The seal's ring only turns while it is on screen
const seal = $('[data-seal]');
if (seal && 'IntersectionObserver' in window && !reduceMotion) {
  new IntersectionObserver(([en]) => seal.classList.toggle('is-live', en.isIntersecting)).observe(seal);
}

// Neon builder: type, pick, see it lit on a wall, send it
const NEON_FONTS = [
  { id: 'tube', name: 'Tube', family: "'Tilt Neon', 'Marhey', sans-serif", weight: 400, sample: 'Aa' },
  { id: 'script', name: 'Script', family: "'Neonderthaw', 'Marhey', cursive", weight: 400, sample: 'Aa' },
  { id: 'brush', name: 'Brush', family: "'Yellowtail', 'Marhey', cursive", weight: 400, sample: 'Aa' },
  { id: 'outline', name: 'Outline', family: "'Comfortaa', 'Marhey', sans-serif", weight: 700, sample: 'Aa', outline: true },
  { id: 'kufi', name: 'Kufi', family: "'Reem Kufi', sans-serif", weight: 600, sample: 'أب' },
  { id: 'round', name: 'Arabic round', family: "'Marhey', sans-serif", weight: 500, sample: 'أب' },
];
const NEON_COLOURS = [
  { id: 'warm', name: 'Warm white', glow: '#ffb347', core: '#fff4dc', off: '#efe4cf' },
  { id: 'cool', name: 'Cool white', glow: '#9fd8ff', core: '#f4fbff', off: '#e9eef2' },
  { id: 'orange', name: 'Orange', glow: '#ff5a14', core: '#ffe3d2', off: '#f1cbb4' },
  { id: 'red', name: 'Red', glow: '#ff2a3a', core: '#ffd6d9', off: '#efbcbf' },
  { id: 'pink', name: 'Pink', glow: '#ff3eb5', core: '#ffe2f4', off: '#f1c6df' },
  { id: 'purple', name: 'Purple', glow: '#a64dff', core: '#eedfff', off: '#d9cbef' },
  { id: 'blue', name: 'Blue', glow: '#2f6bff', core: '#dbe6ff', off: '#c7d3ef' },
  { id: 'ice', name: 'Ice blue', glow: '#24d6ff', core: '#ddfbff', off: '#c6eaf0' },
  { id: 'green', name: 'Green', glow: '#2bff6a', core: '#ddffe3', off: '#c6eccc' },
  { id: 'yellow', name: 'Yellow', glow: '#ffd60a', core: '#fffbd6', off: '#efe8b6' },
];
const NEON_OPTIONS = {
  size: [50, 75, 100, 150].map((cm) => ({ id: String(cm), name: `${cm} cm` })),
  backing: [{ id: 'contour', name: 'Cut to shape' }, { id: 'rect', name: 'Rectangle' }],
  use: [{ id: 'indoor', name: 'Indoor' }, { id: 'outdoor', name: 'Outdoor' }],
  wall: [{ id: 'brick', name: 'Brick' }, { id: 'dark', name: 'Dark' }, { id: 'concrete', name: 'Concrete' }],
};
const WALL_CM = 240; // the preview shows about this much wall, so the chosen width reads to scale
const NEON_FONT_CSS = 'https://fonts.googleapis.com/css2?family=Comfortaa:wght@700&family=Marhey:wght@500&family=Neonderthaw&family=Reem+Kufi:wght@600&family=Tilt+Neon&family=Yellowtail&display=swap';

const builder = $('[data-builder]');
if (builder) {
  const SVGNS = 'http://www.w3.org/2000/svg';
  const stage = $('[data-stage]', builder);
  const svg = $('[data-neon-svg]', builder);
  const nForm = $('[data-neon-form]', builder);
  const textBox = $('#n-text');
  const tube = $('[data-tube]', svg);
  const tubeText = $('text', tube);
  const plate = $('[data-plate]', svg);
  const screws = $('[data-screws]', svg);
  const rule = $('[data-rule]', svg);
  const morph = $('[data-plate-morph]', svg);
  const lightSwitch = $('[data-switch]', builder);
  const st = { font: 'script', colour: 'orange', size: '100', backing: 'contour', use: 'indoor', wall: 'brick', on: true };
  const byId = (list, id) => list.find((x) => x.id === id);
  const attrs = (node, a) => { Object.entries(a).forEach(([k, v]) => node.setAttribute(k, v)); return node; };
  const make = (tag, a) => attrs(document.createElementNS(SVGNS, tag), a);
  let last = { lines: [], heightCm: 0 };

  const group = (box, name, items, inner, cls = '') => {
    box.innerHTML = items.map((it) => `<label class="opt ${cls}"${cls === 'swatch' ? ` title="${it.name}"` : ''}><input type="radio" name="${name}" value="${it.id}"${it.id === st[name] ? ' checked' : ''}${cls === 'swatch' ? ` aria-label="${it.name}"` : ''}>${inner(it)}</label>`).join('');
  };
  group($('[data-fonts]', nForm), 'font', NEON_FONTS, (f) => `<span><b style="font-family:${f.family};font-weight:${f.weight}">${f.sample}</b><small>${f.name}</small></span>`, 'font-opt');
  group($('[data-colours]', nForm), 'colour', NEON_COLOURS, (c) => `<span style="--sw:${c.glow};--sw-core:${c.core}"></span>`, 'swatch');
  group($('[data-sizes]', nForm), 'size', NEON_OPTIONS.size, (o) => `<span>${o.name}</span>`);
  group($('[data-backings]', nForm), 'backing', NEON_OPTIONS.backing, (o) => `<span>${o.name}</span>`);
  group($('[data-uses]', nForm), 'use', NEON_OPTIONS.use, (o) => `<span>${o.name}</span>`);
  group($('[data-walls]', nForm), 'wall', NEON_OPTIONS.wall, (o) => `<span>${o.name}</span>`);

  const specLines = () => {
    const font = byId(NEON_FONTS, st.font);
    return [
      `Text: ${last.lines.join(' / ')}`,
      `Lettering: ${font.name}`,
      `Colour: ${byId(NEON_COLOURS, st.colour).name}`,
      `Width: about ${st.size} cm (height about ${last.heightCm} cm)`,
      `Backing: ${byId(NEON_OPTIONS.backing, st.backing).name}`,
      `Use: ${byId(NEON_OPTIONS.use, st.use).name}`,
    ];
  };

  function renderNeon() {
    const w = stage.clientWidth;
    const h = stage.clientHeight;
    if (!w || !h) return;
    const font = byId(NEON_FONTS, st.font);
    const col = byId(NEON_COLOURS, st.colour);
    const size = +st.size;
    stage.style.setProperty('--c', col.glow);
    stage.style.setProperty('--core', col.core);
    stage.style.setProperty('--off', col.off);
    stage.classList.toggle('is-on', st.on);
    NEON_OPTIONS.wall.forEach((o) => stage.classList.toggle(`wall-${o.id}`, o.id === st.wall));
    $('[data-colour-name]', nForm).textContent = col.name;

    const lines = textBox.value.split('\n').map((l) => l.trim()).filter(Boolean).slice(0, 2);
    if (!lines.length) lines.push('Your words');
    tubeText.replaceChildren(...lines.map((l, i) => {
      const t = make('tspan', { x: 0, dy: i ? '1.12em' : '0' });
      t.textContent = l;
      return t;
    }));
    tubeText.style.fontFamily = font.family;
    tubeText.style.fontWeight = font.weight;
    tubeText.setAttribute('direction', /^[^A-Za-z]*[؀-ۿ]/.test(lines[0]) ? 'rtl' : 'ltr');
    tube.classList.toggle('is-outline', !!font.outline);
    const bb = tubeText.getBBox();

    // backing plate
    const rect = st.backing === 'rect';
    const pad = rect ? { x: 46, y: 38 } : { x: 24, y: 24 };
    const px = bb.x - pad.x;
    const py = bb.y - pad.y;
    const pw = bb.width + pad.x * 2;
    const ph = bb.height + pad.y * 2;
    morph.setAttribute('radius', rect ? 0 : 26);
    if (rect) {
      plate.replaceChildren(make('rect', { x: px, y: py, width: pw, height: ph, rx: 16, class: 'plate-shape' }));
      screws.replaceChildren(...[[px + 16, py + 16], [px + pw - 16, py + 16], [px + 16, py + ph - 16], [px + pw - 16, py + ph - 16]].map(([cx, cy]) => make('circle', { cx, cy, r: 5.5, class: 'screw' })));
    } else {
      const copy = tubeText.cloneNode(true);
      copy.setAttribute('class', 'plate-shape');
      plate.replaceChildren(copy);
      screws.replaceChildren();
    }

    // fit to the wall: the plate takes size / WALL_CM of the preview's width
    let vbW = pw * WALL_CM / size;
    let vbH = vbW * h / w;
    let px2u = vbW / w; // svg units per screen pixel
    let below = 0;
    for (let pass = 0; pass < 2; pass += 1) {
      below = 30 * px2u + 26 * px2u; // gap to the rule + label
      const need = (ph + below) * 1.3;
      if (vbH < need) { vbH = need; vbW = vbH * w / h; }
      px2u = vbW / w;
    }
    const cx = px + pw / 2;
    const cy = py + (ph + below) / 2;
    svg.setAttribute('viewBox', `${cx - vbW / 2} ${cy - vbH / 2} ${vbW} ${vbH}`);

    // dimension rule under the sign
    const ry = py + ph + 30 * px2u;
    const tick = 6 * px2u;
    attrs($('[data-r="main"]', rule), { x1: px, y1: ry, x2: px + pw, y2: ry });
    attrs($('[data-r="a"]', rule), { x1: px, y1: ry - tick, x2: px, y2: ry + tick });
    attrs($('[data-r="b"]', rule), { x1: px + pw, y1: ry - tick, x2: px + pw, y2: ry + tick });
    const label = $('text', rule);
    attrs(label, { x: cx, y: ry + 22 * px2u, 'font-size': 12.5 * px2u });
    label.textContent = `${size} cm`;

    last = { lines, heightCm: Math.round(size * ph / pw) };
    $('[data-readout]', builder).textContent = `≈ ${size} × ${last.heightCm} cm`;
    $('[data-count]', nForm).textContent = `${textBox.value.length} / ${textBox.maxLength}`;
    svg.setAttribute('aria-label', `Preview: "${lines.join(' / ')}" in ${font.name} lettering, ${col.name}, about ${size} by ${last.heightCm} cm, lights ${st.on ? 'on' : 'off'}`);
    $('[data-n-send]', builder).href = waLink(['Hello Al-Moussawi Signs, I designed a neon sign on your website.', ...specLines(), 'Could you send me a price?'].join('\n'));
  }

  const ignite = () => {
    if (reduceMotion) return;
    stage.classList.remove('is-igniting');
    void stage.offsetWidth;
    stage.classList.add('is-igniting');
  };
  const setLights = (on) => {
    st.on = on;
    lightSwitch.setAttribute('aria-checked', on);
    $('.sw-label', lightSwitch).textContent = on ? 'Lights on' : 'Lights off';
    renderNeon();
    if (on) ignite();
  };
  lightSwitch.addEventListener('click', () => setLights(!st.on));

  textBox.addEventListener('input', () => {
    const lines = textBox.value.split('\n');
    if (lines.length > 2) textBox.value = lines.slice(0, 2).join('\n');
    renderNeon();
  });
  nForm.addEventListener('change', (e) => {
    if (!(e.target.name in st)) return;
    st[e.target.name] = e.target.value;
    renderNeon();
    if (e.target.name === 'font') {
      const f = byId(NEON_FONTS, st.font);
      document.fonts.load(`${f.weight} 100px ${f.family.split(',')[0]}`, textBox.value).then(renderNeon);
    }
  });
  nForm.addEventListener('submit', (e) => e.preventDefault());
  const send = $('[data-n-send]', builder);
  send.target = '_blank';
  send.rel = 'noopener';

  $('[data-n-quote]', builder).addEventListener('click', () => {
    $('#f-type').value = 'LED neon';
    $('#f-details').value = ['Neon sign from the website builder.', ...specLines()].join('\n');
    note.textContent = 'Your neon design is in the details. Add your name and phone, then send.';
    note.className = 'form-note full is-ok';
    $('#quote').scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth' });
    setTimeout(() => $('#f-name').focus({ preventScroll: true }), reduceMotion ? 0 : 700);
  });

  new ResizeObserver(renderNeon).observe(stage);
  document.fonts.addEventListener('loadingdone', renderNeon);
  renderNeon();

  // fetch the neon lettering only as the builder comes near, then switch the preview on as it arrives
  if ('IntersectionObserver' in window) {
    const near = new IntersectionObserver(([en]) => {
      if (!en.isIntersecting) return;
      near.disconnect();
      document.head.append(Object.assign(document.createElement('link'), { rel: 'stylesheet', href: NEON_FONT_CSS }));
    }, { rootMargin: '800px 0px' });
    near.observe(stage);
    if (!reduceMotion) {
      setLights(false);
      const arrive = new IntersectionObserver(([en]) => {
        if (!en.isIntersecting) return;
        arrive.disconnect();
        setTimeout(() => setLights(true), 500);
      }, { threshold: 0.6 });
      arrive.observe(stage);
    }
  } else {
    document.head.append(Object.assign(document.createElement('link'), { rel: 'stylesheet', href: NEON_FONT_CSS }));
  }
}
