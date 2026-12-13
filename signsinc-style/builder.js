// Plexi builder. A made-to-order piece is drawn from cut sheets, the way the workshop builds it,
// then added to the store's order list or sent as one WhatsApp message. Nothing here talks to a server.
// All sizes are centimetres: one unit in the 3D scene is one centimetre.
import * as THREE from 'three';
import { OrbitControls } from './vendor/three/OrbitControls.js';
import { RoomEnvironment } from './vendor/three/RoomEnvironment.js';

const WHATSAPP = '96170207878';
const ORDER_KEY = 'plexi-order';   // shared with plexi.js: id -> quantity
const BUILDS_KEY = 'plexi-builds'; // shared with plexi.js: id -> { name, spec, img }
const NOTE = 'On-screen colours and sizes are approximate. We confirm the price before we cut.';

const $ = (sel, root = document) => root.querySelector(sel);
const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];
const esc = (text) => String(text).replace(/[&<>"]/g, (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[ch]));
const icon = (name) => `<svg class="ic"><use href="#i-${name}"/></svg>`;
const waLink = (text) => `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(text)}`;
const byId = (list, id) => list.find((item) => item.id === id);
const opt = (key, label, def, pairs) => ({ key, label, def, items: pairs.map(([id, name]) => ({ id, name })) });

// ---------- What can be built ----------
// dims are [smallest, largest, starting] in cm. These limits are a first guess from the sizes in the
// shop's Instagram captions: they are the one thing here only the workshop knows, so change them freely.
// `room` is where the Room view stands the piece: on the living-room rug, on the coffee table there, on the
// bedroom dresser, or on the floor in front of it. `engrave` is where its engraving goes, for the pieces that take one.
const PIECES = [
  { id: 'table', name: 'Table', room: 'rug', dims: { w: [30, 140, 50], d: [25, 70, 35], h: [35, 80, 50] }, mm: [8, 10, 15], mmDef: 8,
    opts: [
      opt('style', 'Shape', 'sides', [['sides', 'Two sides'], ['legs', 'Four legs']]),
      opt('shelf', 'Shelf', 'no', [['no', 'No shelf'], ['yes', 'With a shelf']]),
      opt('set', 'Set', 'one', [['one', 'One table'], ['three', 'Set of 3']]),
    ] },
  { id: 'stool', name: 'Stool', room: 'vanity', dims: { w: [30, 60, 40], d: [25, 45, 30], h: [35, 55, 45] }, mm: [8, 10, 15], mmDef: 10,
    opts: [opt('seat', 'Seat', 'cream', [['cream', 'Cream fur'], ['grey', 'Grey fur'], ['blush', 'Blush fur'], ['black', 'Black fur'], ['none', 'No cushion']])] },
  { id: 'trolley', name: 'Trolley', room: 'rug', dims: { w: [45, 90, 65], d: [30, 50, 38], h: [60, 95, 80] }, mm: [4, 8], mmDef: 8,
    opts: [
      opt('tiers', 'Shelves', '2', [['2', '2'], ['3', '3']]),
      opt('metal', 'Frame', 'gold', [['gold', 'Gold'], ['silver', 'Silver']]),
    ] },
  { id: 'box', name: 'Box', room: 'coffee', dims: { w: [10, 60, 30], d: [10, 40, 20], h: [5, 40, 12] }, mm: [3, 4, 8], mmDef: 4, engrave: 'front',
    opts: [
      opt('lid', 'Lid', 'knob', [['none', 'Open top'], ['flat', 'Flat lid'], ['knob', 'Lid with a knob'], ['slot', 'Lid with a coin slot']]),
      opt('cells', 'Compartments', '1', ['1', '2', '3', '4', '6', '9'].map((n) => [n, n])),
    ] },
  { id: 'tray', name: 'Tray', room: 'coffee', dims: { w: [20, 70, 40], d: [15, 50, 28], h: [3, 10, 5] }, mm: [3, 4, 8], mmDef: 4, engrave: 'base',
    opts: [opt('handles', 'Handles', 'gold', [['none', 'None'], ['cut', 'Cut-out'], ['gold', 'Gold'], ['silver', 'Silver']])] },
  { id: 'tissue', name: 'Tissue box', room: 'coffee', dims: { w: [12, 30, 25], d: [10, 20, 13], h: [6, 15, 9] }, mm: [3, 4], mmDef: 4, engrave: 'front', opts: [] },
  { id: 'organizer', name: 'Organizer', room: 'dresser', dims: { w: [15, 60, 30], d: [12, 40, 22], h: [12, 60, 26] }, mm: [3, 4], mmDef: 4,
    opts: [
      opt('drawers', 'Drawers', '3', ['1', '2', '3', '4', '5'].map((n) => [n, n])),
      opt('knobs', 'Knobs', 'gold', [['gold', 'Gold'], ['silver', 'Silver']]),
      opt('top', 'Top', 'tray', [['flat', 'Flat top'], ['tray', 'Open tray']]),
    ] },
  { id: 'bag', name: 'Bag', room: 'dresser', dims: { w: [16, 30, 22], d: [6, 12, 8], h: [10, 20, 14] }, mm: [3, 4], mmDef: 3, engrave: 'front',
    opts: [
      opt('carry', 'Carry', 'handle', [['handle', 'Short handle'], ['chain', 'Long chain']]),
      opt('metal', 'Fittings', 'gold', [['gold', 'Gold'], ['silver', 'Silver']]),
    ] },
  { id: 'backgammon', name: 'Backgammon', room: 'coffee', dims: { w: [40, 64, 50], d: [36, 56, 46], h: [3, 6, 4] }, mm: [4, 8], mmDef: 4, engrave: 'half',
    opts: [opt('points', 'Points', 'gold', [['gold', 'Gold and black'], ['white', 'White and black'], ['red', 'Red and white']])] },
  { id: 'lamp', name: 'Lamp', room: 'dresser', dims: { w: [12, 32, 18], d: [5, 10, 7], h: [14, 36, 22] }, mm: [4, 5, 8], mmDef: 5, engrave: 'lamp',
    opts: [
      opt('shape', 'Shape', 'arch', [['arch', 'Arch'], ['round', 'Round'], ['square', 'Square']]),
      opt('art', 'Drawing', 'heart', [['heart', 'Hearts'], ['moon', 'Moon'], ['none', 'Words only']]),
      opt('glow', 'Light', 'warm', [['warm', 'Warm white'], ['pink', 'Pink'], ['blue', 'Ice blue'], ['green', 'Green']]),
    ] },
];
const DIM_NAMES = { w: 'Width', d: 'Depth', h: 'Height' };
const CELLS = { 1: [1, 1], 2: [2, 1], 3: [3, 1], 4: [2, 2], 6: [3, 2], 9: [3, 3] }; // compartments -> columns, rows

// The colours the shop's captions name. `see` plexi lets light through and its cut edges light up (`lit`).
const COLOURS = [
  { id: 'clear', name: 'Clear', kind: 'see', tint: '#ffffff', lit: '#d9fa86', day: '#a7cfc3', sw: 'linear-gradient(135deg, rgba(255,255,255,.34), rgba(255,255,255,.05) 55%, rgba(255,255,255,.24))' },
  { id: 'black', name: 'Black', kind: 'solid', tint: '#08080c', sw: '#0b0b10' },
  { id: 'white', name: 'White', kind: 'solid', tint: '#f2f2ee', sw: '#f4f4f1' },
  { id: 'gold', name: 'Gold mirror', kind: 'mirror', tint: '#e8bf66', sw: 'linear-gradient(135deg, #f8e6a6, #b98a31 55%, #f2d580)' },
  { id: 'silver', name: 'Silver mirror', kind: 'mirror', tint: '#e4e8ee', sw: 'linear-gradient(135deg, #ffffff, #9aa1ad 55%, #e9edf2)' },
  { id: 'hazel', name: 'Hazel', kind: 'see', tint: '#d08c3e', lit: '#ffb561', sw: 'rgba(208, 140, 62, .8)' },
  { id: 'blue', name: 'Blue', kind: 'see', tint: '#4683ff', lit: '#7fa9ff', sw: 'rgba(70, 131, 255, .85)' },
  { id: 'red', name: 'Red', kind: 'see', tint: '#e52b40', lit: '#ff5f70', sw: 'rgba(229, 43, 64, .88)' },
];
const FONTS = [
  { id: 'serif', name: 'Serif', family: "'DM Serif Display', 'Marhey', serif", weight: 400 },
  { id: 'script', name: 'Script', family: "'Yellowtail', 'Marhey', cursive", weight: 400 },
  { id: 'plain', name: 'Plain', family: "Inter, 'Marhey', sans-serif", weight: 600 },
];

// ---------- State: what is being built, also kept in the address bar so a design can be reloaded or linked ----------
const params = new URLSearchParams(location.search);
const defaults = (p) => ({ piece: p.id, w: p.dims.w[2], d: p.dims.d[2], h: p.dims.h[2], mm: p.mmDef, ...Object.fromEntries(p.opts.map((o) => [o.key, o.def])) });
const st = {
  ...defaults(byId(PIECES, params.get('piece')) || byId(PIECES, 'box')),
  colour: (byId(COLOURS, params.get('colour')) || COLOURS[0]).id,
  font: (byId(FONTS, params.get('font')) || FONTS[0]).id,
  text: (params.get('text') || '').slice(0, 24),
};
const piece = () => byId(PIECES, st.piece);
// the link is typed by anyone: keep only the values this piece allows
Object.entries(piece().dims).forEach(([key, [min, max]]) => {
  const cm = Math.round(Number(params.get(key)));
  if (params.has(key) && cm >= min && cm <= max) st[key] = cm;
});
if (piece().mm.includes(Number(params.get('mm')))) st.mm = Number(params.get('mm'));
piece().opts.forEach((o) => { if (byId(o.items, params.get(o.key))) st[o.key] = params.get(o.key); });

function describe() {
  const p = piece();
  const text = p.engrave ? st.text.trim() : '';
  return {
    name: `Custom ${p.name.toLowerCase()}`,
    rows: [
      ['Plexi', `${byId(COLOURS, st.colour).name}, ${st.mm} mm`],
      ['Size (W × D × H)', `${st.w} × ${st.d} × ${st.h} cm`],
      ...p.opts.map((o) => [o.label, byId(o.items, st[o.key]).name]),
      ...(text ? [['Engraving', `“${text}”, ${byId(FONTS, st.font).name.toLowerCase()} lettering`]] : []),
    ],
  };
}

// ---------- The 3D stage ----------
const stage = $('[data-stage]');
const canvas = $('[data-canvas]');
const dimEls = Object.fromEntries($$('[data-dim]').map((el) => [el.dataset.dim, el]));
const anchors = { w: new THREE.Vector3(), d: new THREE.Vector3(), h: new THREE.Vector3() };
// Where the piece is shown: "studio" is a bright showroom, "room" stands it in a furnished room,
// "night" is the showroom with the lights off, where the cut edges glow.
const ROOMS = {
  lit: { wall: '#e6e4df', mid: '#efede9', pool: '#f8f7f4', ruler: '#030335' },
  night: { wall: '#070733', mid: '#10103f', pool: '#20205f', ruler: '#c8f53a' },
};
const view = { scene: 'studio', used: true }; // how the piece is shown: never part of the design, its link or the order
const lit = () => view.scene !== 'night';
const SUN = new THREE.Vector3(-5, 9, 3).normalize(); // where the key light stands, so shadows fall to the right of the piece
const GOLD = new THREE.MeshStandardMaterial({ color: '#dcb45c', metalness: 1, roughness: .2 });
const SILVER = new THREE.MeshStandardMaterial({ color: '#e2e6ec', metalness: 1, roughness: .18 });
const matte = (color, roughness = .9) => new THREE.MeshStandardMaterial({ color, roughness });
const FUR = { cream: matte('#efe9dd', 1), grey: matte('#8f9199', 1), blush: matte('#dba9a6', 1), black: matte('#1c1c21', 1) }; // a stool's seat
const POINTS = { gold: ['#c9a03f', '#1b1b20'], white: ['#f4f2ec', '#1b1b20'], red: ['#b3202c', '#f4f2ec'] }; // a backgammon board's two colours
const GLOW = { warm: '#ffd9a0', pink: '#ff7ab8', blue: '#86e0ff', green: '#9dff8f' }; // a lamp's light
const glowEdges = new Map(); // one lit edge per light colour
const FROST = '#8fa3a8'; // engraving on clear plexi, seen in a bright room
const plexiCache = new Map();
const floorLook = Object.assign(document.createElement('canvas'), { width: 512, height: 512 });
const floorShade = Object.assign(document.createElement('canvas'), { width: 512, height: 512 });
let renderer, scene, camera, controls, group, rulers, floor, backdrop, key, studio; // renderer stays undefined without WebGL
let scenery, into; // the room's furniture, and which of the two (piece or furniture) add() is filling now
let room = ROOMS.lit;
let mats, fit, fitDist, floorPainted;
let things = []; // the meshes the "In use" switch added to this build
let dirty = true;

function initScene() {
  renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.VSMShadowMap; // the soft kind: a blurred shadow with no hard outline
  scene = new THREE.Scene();
  // What plexi and metal reflect. add() gives it to each material instead of to the whole scene, so the floor stays out of it.
  studio = new THREE.PMREMGenerator(renderer).fromScene(new RoomEnvironment(), .04).texture;
  key = new THREE.DirectionalLight('#ffffff', 1.4);
  key.castShadow = true;
  key.shadow.mapSize.set(2048, 2048);
  key.shadow.blurSamples = 16;

  camera = new THREE.PerspectiveCamera(30, 1, 1, 5000);
  camera.position.set(1, .7, 1.2);
  controls = new OrbitControls(camera, canvas);
  Object.assign(controls, { enableDamping: true, enablePan: false, minPolarAngle: .2, maxPolarAngle: Math.PI / 2 - .04, autoRotateSpeed: .8 });
  controls.autoRotate = !matchMedia('(prefers-reduced-motion: reduce)').matches; // it turns slowly until you take hold of it
  controls.addEventListener('start', () => { controls.autoRotate = false; });
  controls.addEventListener('change', () => { dirty = true; });

  // The room is real geometry, not a page background, so it also shows through the plexi.
  backdrop = new THREE.Mesh(new THREE.SphereGeometry(1, 24, 12), new THREE.MeshBasicMaterial({ side: THREE.BackSide }));
  // The floor glows with its look in shadow (`floorLook`) and the key light adds the rest (`floorShade`): see paintFloor().
  const [look, shade] = [floorLook, floorShade].map((art) => Object.assign(new THREE.CanvasTexture(art), { colorSpace: THREE.SRGBColorSpace }));
  floor = new THREE.Mesh(new THREE.CircleGeometry(1, 64), new THREE.MeshLambertMaterial({ map: shade, emissive: '#ffffff', emissiveMap: look }));
  floor.rotation.x = -Math.PI / 2;
  floor.position.y = -.05;
  floor.receiveShadow = true;
  rulers = new THREE.LineSegments(new THREE.BufferGeometry(), new THREE.LineBasicMaterial());
  group = new THREE.Group();
  scenery = new THREE.Group();
  into = group;
  scene.add(key, key.target, backdrop, floor, rulers, group, scenery);

  new ResizeObserver(() => {
    if (!stage.clientWidth || !stage.clientHeight) return;
    renderer.setSize(stage.clientWidth, stage.clientHeight, false);
    camera.aspect = stage.clientWidth / stage.clientHeight;
    frame();
  }).observe(stage);

  // The page scrolls with the wheel as usual; only a pinch (which arrives as ctrl + wheel) zooms the piece.
  stage.addEventListener('wheel', (e) => { if (!e.ctrlKey) e.stopPropagation(); }, { capture: true });
  canvas.addEventListener('keydown', (e) => {
    const turn = { ArrowLeft: [-.2, 0], ArrowRight: [.2, 0], ArrowUp: [0, -.12], ArrowDown: [0, .12] }[e.key];
    if (!turn) return;
    e.preventDefault();
    controls.autoRotate = false;
    const arm = new THREE.Spherical().setFromVector3(camera.position.clone().sub(controls.target));
    arm.theta += turn[0];
    arm.phi = THREE.MathUtils.clamp(arm.phi + turn[1], controls.minPolarAngle, controls.maxPolarAngle);
    camera.position.copy(controls.target).add(new THREE.Vector3().setFromSpherical(arm));
    dirty = true;
  });

  renderer.setAnimationLoop(() => {
    controls.update();
    if (!dirty) return;
    dirty = false;
    renderer.render(scene, camera);
    Object.entries(dimEls).forEach(([key, el]) => {
      const at = anchors[key].clone().project(camera);
      el.style.transform = `translate(-50%, -50%) translate(${(at.x + 1) / 2 * stage.clientWidth}px, ${(1 - at.y) / 2 * stage.clientHeight}px)`;
    });
  });
}

// One colour of plexi: the surface of a sheet and its cut edge.
function plexi(colour, t) {
  if (!plexiCache.has(colour.id)) {
    const tint = new THREE.Color(colour.tint);
    let face, edge;
    if (colour.kind === 'see') {
      // clear plexi passes all the light; a tinted sheet keeps some of its own colour so it still reads as blue or hazel in a dark room
      face = new THREE.MeshPhysicalMaterial({ color: tint, transmission: colour.id === 'clear' ? 1 : .86, ior: 1.49, roughness: .02, envMapIntensity: .95, side: THREE.DoubleSide });
      edge = new THREE.MeshStandardMaterial({ color: colour.lit, emissive: colour.lit, emissiveIntensity: .32, roughness: .35 });
    } else if (colour.kind === 'mirror') {
      face = new THREE.MeshStandardMaterial({ color: tint, metalness: 1, roughness: .07 });
      edge = new THREE.MeshStandardMaterial({ color: tint.clone().multiplyScalar(.5), metalness: .6, roughness: .5 });
    } else {
      face = edge = new THREE.MeshPhysicalMaterial({ color: tint, roughness: .1, clearcoat: 1, clearcoatRoughness: .05, envMapIntensity: colour.id === 'black' ? .55 : 1 });
    }
    plexiCache.set(colour.id, { face, edge });
  }
  const found = plexiCache.get(colour.id);
  if (colour.kind === 'see') {
    const cut = (lit() && colour.day) || colour.lit; // lights on: a clear edge is glass green. Lights off: every see-through edge glows
    found.face.thickness = t;
    found.edge.color.set(cut);
    found.edge.emissive.set(cut);
    found.edge.emissiveIntensity = lit() ? .1 : .32;
  }
  return found;
}

// Everything in the scene goes through here: placed, lit by the studio, and casting a shadow (the flat engraving casts none).
const add = (mesh, x, y, z) => {
  mesh.position.set(x, y, z);
  mesh.castShadow = !mesh.material.isMeshBasicMaterial;
  mesh.receiveShadow = into === scenery; // a room takes shadows; the piece and the things on it only cast them
  [mesh.material].flat().forEach((material) => { if (material.isMeshStandardMaterial) material.envMap = studio; });
  into.add(mesh);
  return mesh;
};
const rimOf = (h) => (st.top === 'tray' ? Math.min(5, h * .18) : 0); // how tall the organizer's open tray stands

// One cut sheet, centred on x y z. Its two large faces take the plexi surface, its four cut edges the edge.
// A solid block (a table leg) is surface all round.
function sheet(w, h, d, x, y, z, solid = false) {
  const thin = w <= h && w <= d ? 0 : h <= d ? 2 : 4; // BoxGeometry lists its faces +x -x +y -y +z -z
  const materials = Array.from({ length: 6 }, (_, i) => (solid || i === thin || i === thin + 1 ? mats.face : mats.edge));
  return add(new THREE.Mesh(new THREE.BoxGeometry(w, h, d), materials), x, y, z);
}

// A sheet standing in the XY plane with slots cut through it. Each slot is [centre x, centre y, length, radius].
function plate(w, h, t, slots) {
  const shape = new THREE.Shape([[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([sx, sy]) => new THREE.Vector2(sx * w / 2, sy * h / 2)));
  slots.forEach(([cx, cy, length, r]) => {
    const hole = new THREE.Path();
    hole.absarc(cx - length / 2 + r, cy, r, Math.PI / 2, Math.PI * 1.5, false);
    hole.absarc(cx + length / 2 - r, cy, r, -Math.PI / 2, Math.PI / 2, false);
    hole.closePath();
    shape.holes.push(hole);
  });
  const geometry = new THREE.ExtrudeGeometry(shape, { depth: t, bevelEnabled: false, curveSegments: 10 });
  geometry.translate(0, 0, -t / 2);
  return new THREE.Mesh(geometry, [mats.face, mats.edge]); // ExtrudeGeometry: the two faces, then the cut edges
}

// The four walls of an open box standing on y0, centred on x0.
function walls(w, d, height, t, y0, x0 = 0) {
  [-1, 1].forEach((s) => {
    sheet(w, height, t, x0, y0 + height / 2, s * (d / 2 - t / 2));
    sheet(t, height, d - 2 * t, x0 + s * (w / 2 - t / 2), y0 + height / 2, 0);
  });
}

// A fur seat: a box whose top swells towards the middle and rolls over at the rim.
function cushion(w, tall, d) {
  const geometry = new THREE.BoxGeometry(w, tall, d, 16, 2, 16), at = geometry.attributes.position;
  for (let i = 0; i < at.count; i++) {
    const inward = Math.sqrt((1 - (2 * at.getX(i) / w) ** 2) * (1 - (2 * at.getZ(i) / d) ** 2)); // 1 in the middle of the seat, 0 at its rim
    if (at.getY(i) > 0) at.setY(i, at.getY(i) + tall * (inward * .5 - .28));
  }
  geometry.computeVertexNormals();
  return geometry;
}

// The twelve points of one half of a backgammon board: six along each long side, the two colours alternating.
function pointsArt([first, second]) {
  return painted(384, 512, (ctx, wide, tall) => {
    for (let c = 0; c < 6; c++) [0, 1].forEach((far) => { // far: the row along the far side, pointing towards the near one
      ctx.fillStyle = (c + far) % 2 ? first : second;
      ctx.beginPath();
      ctx.moveTo(c * wide / 6, far ? 0 : tall);
      ctx.lineTo((c + 1) * wide / 6, far ? 0 : tall);
      ctx.lineTo((c + .5) * wide / 6, tall * (far ? .42 : .58));
      ctx.fill();
    });
  });
}

// What is engraved on a lamp: a line drawing, the words, or both, on one square. Nothing at all gives null.
function lampArt() {
  const text = st.text.trim(), font = byId(FONTS, st.font);
  if (st.art === 'none' && !text) return null;
  return painted(512, 512, (ctx) => {
    const cy = text ? 200 : 256; // the drawing moves up to leave room for the words
    ctx.strokeStyle = ctx.fillStyle = '#fff';
    ctx.lineWidth = 6;
    ctx.lineJoin = 'round';
    if (st.art === 'heart') [1, .66, .34].forEach((k) => { // three hearts, one inside the other
      const s = 150 * k;
      ctx.beginPath();
      ctx.moveTo(256, cy + s * .62);
      ctx.bezierCurveTo(256 - s * 1.5, cy - s * .2, 256 - s * .55, cy - s * 1.05, 256, cy - s * .32);
      ctx.bezierCurveTo(256 + s * .55, cy - s * 1.05, 256 + s * 1.5, cy - s * .2, 256, cy + s * .62);
      ctx.stroke();
    });
    if (st.art === 'moon') { // a crescent: a disc with a second disc cut out of it, and three stars in the gap
      const dot = (x, y, r, cut) => { ctx.globalCompositeOperation = cut ? 'destination-out' : 'source-over'; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill(); };
      dot(245, cy, 120);
      dot(300, cy - 30, 105, true);
      [[345, cy - 62, 9], [388, cy + 8, 6], [326, cy + 38, 5]].forEach(([x, y, r]) => dot(x, y, r));
    }
    if (text) {
      const sized = (px) => { ctx.font = `${font.weight} ${px}px ${font.family}`; };
      sized(96);
      sized(Math.min(96, 96 * 440 / ctx.measureText(text).width)); // long words shrink to fit
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(text, 256, st.art === 'none' ? 256 : 420);
    }
  });
}

// A metal knob standing up from a lid ('up') or out of a drawer front ('front').
function knob(x, y, z, out, metal, r = .8) {
  const stem = new THREE.Mesh(new THREE.CylinderGeometry(r * .35, r * .5, r * .9, 20), metal);
  const ball = new THREE.Mesh(new THREE.SphereGeometry(r, 24, 16), metal);
  if (out === 'front') {
    stem.rotation.x = Math.PI / 2;
    add(stem, x, y, z + r * .45);
    add(ball, x, y, z + r * 1.5);
  } else {
    add(stem, x, y + r * .45, z);
    add(ball, x, y + r * 1.5, z);
  }
}

// Each piece, sheet by sheet. It stands on the floor (y = 0), centred, with its front towards +z.
const SHAPES = {
  table({ w, d, h, t }) {
    const legs = st.style === 'legs', leg = Math.max(3, t * 3), inset = 2;
    // In a set of 3 each table is narrower and lower than the one before, so it slides underneath. They are drawn pulled out.
    const step = Math.min(legs ? 2 * (leg + inset) + 2 : 2 * t + 3, (w - 18) / 2);
    for (let i = 0; i < (st.set === 'three' ? 3 : 1); i++) {
      const tw = w - i * step, td = d - i * 3, th = h - i * (t + 5), z = i * d * .38;
      sheet(tw, t, td, 0, th - t / 2, z);
      if (legs) {
        [-1, 1].forEach((sx) => [-1, 1].forEach((sz) => sheet(leg, th - t, leg, sx * (tw / 2 - inset - leg / 2), (th - t) / 2, z + sz * (td / 2 - inset - leg / 2), true)));
        if (st.shelf === 'yes') sheet(tw - 2 * inset, t, td - 2 * inset, 0, th * .3, z);
      } else {
        [-1, 1].forEach((s) => sheet(t, th - t, td, s * (tw / 2 - t / 2), (th - t) / 2, z));
        if (st.shelf === 'yes') sheet(tw - 2 * t, t, td, 0, th * .3, z);
      }
    }
  },
  stool({ w, d, h, t }) {
    const pad = st.seat === 'none' ? 0 : 7, seat = h - pad; // the height you set includes the cushion
    sheet(w, t, d, 0, seat - t / 2, 0);
    [-1, 1].forEach((s) => sheet(t, seat - t, d, s * (w / 2 - t / 2), (seat - t) / 2, 0));
    if (pad) add(new THREE.Mesh(cushion(w - 1, pad, d - 1), FUR[st.seat]), 0, seat + pad / 2, 0);
  },
  // shelves with a low rim, held by four metal posts on wheels, with a push handle at one end
  trolley({ w, d, h, t }) {
    const metal = st.metal === 'gold' ? GOLD : SILVER, tiers = Number(st.tiers), rim = 4.5, low = 7.5, high = h - rim - t;
    for (let i = 0; i < tiers; i++) {
      const y = low + (high - low) * i / (tiers - 1); // the underside of this shelf
      sheet(w, t, d, 0, y + t / 2, 0);
      walls(w, d, rim, t, y + t);
    }
    [-1, 1].forEach((sx) => [-1, 1].forEach((sz) => {
      const x = sx * (w / 2 + 1), z = sz * (d / 2 + 1);
      post(1.1, 1.1, h - 2.6, metal, x, 2.6, z);
      add(new THREE.Mesh(new THREE.CylinderGeometry(2.6, 2.6, 1.8, 24).rotateX(Math.PI / 2), SET.dark), x, 2.6, z);
      if (sx > 0) add(new THREE.Mesh(new THREE.CylinderGeometry(.9, .9, 7, 16).rotateZ(Math.PI / 2), metal), x + 3.5, h - 2, z);
    }));
    add(new THREE.Mesh(new THREE.CylinderGeometry(.9, .9, d + 3.8, 16).rotateX(Math.PI / 2), metal), w / 2 + 8, h - 2, 0);
  },
  box({ w, d, h, t }) {
    const lid = st.lid !== 'none', wall = h - t - (lid ? t : 0);
    const [cols, rows] = CELLS[st.cells];
    sheet(w, t, d, 0, t / 2, 0);
    walls(w, d, wall, t, t);
    for (let i = 1; i < cols; i++) sheet(t, wall * .82, d - 2 * t, -w / 2 + w * i / cols, t + wall * .41, 0);
    for (let j = 1; j < rows; j++) sheet(w - 2 * t, wall * .82, t, 0, t + wall * .41, -d / 2 + d * j / rows);
    if (st.lid === 'slot') add(plate(w, d, t, [[0, 0, Math.min(7, w * .4), .3]]), 0, h - t / 2, 0).rotation.x = -Math.PI / 2; // a money box
    else if (lid) sheet(w, t, d, 0, h - t / 2, 0);
    if (st.lid === 'knob') knob(0, h, 0, 'up', GOLD);
  },
  tray({ w, d, h, t }) {
    const wall = h - t;
    sheet(w, t, d, 0, t / 2, 0);
    [-1, 1].forEach((s) => {
      const x = s * (w / 2 - t / 2);
      sheet(w, wall, t, 0, t + wall / 2, s * (d / 2 - t / 2));
      if (st.handles === 'cut') { // the two ends stand taller, with a hand slot cut in each
        const tall = wall + 3.6;
        add(plate(d - 2 * t, tall, t, [[0, tall / 2 - 2.1, Math.min(9, (d - 2 * t) * .5), 1.1]]), x, t + tall / 2, 0).rotation.y = Math.PI / 2;
      } else sheet(t, wall, d - 2 * t, x, t + wall / 2, 0);
      if (st.handles === 'gold' || st.handles === 'silver') {
        const arc = new THREE.TorusGeometry(Math.min(5, d * .2), .42, 14, 36, Math.PI).rotateX(-Math.PI / 2);
        add(new THREE.Mesh(arc, st.handles === 'gold' ? GOLD : SILVER), s * w / 2, t + wall * .6, 0).rotation.y = -s * Math.PI / 2;
      }
    });
  },
  tissue({ w, d, h, t }) {
    sheet(w, t, d, 0, t / 2, 0);
    walls(w, d, h - 2 * t, t, t);
    add(plate(w, d, t, [[0, 0, w * .55, Math.min(1.5, d * .12)]]), 0, h - t / 2, 0).rotation.x = -Math.PI / 2;
  },
  organizer({ w, d, h, t }) {
    const n = Number(st.drawers), metal = st.knobs === 'gold' ? GOLD : SILVER, gap = .15;
    const rim = rimOf(h), body = h - rim, bay = (body - t * (n + 1)) / n;
    sheet(w, t, d, 0, t / 2, 0);
    sheet(w, t, d, 0, body - t / 2, 0);
    [-1, 1].forEach((s) => sheet(t, body - 2 * t, d, s * (w / 2 - t / 2), body / 2, 0));
    sheet(w - 2 * t, body - 2 * t, t, 0, body / 2, -d / 2 + t / 2);
    for (let i = 0; i < n; i++) {
      const y = t + i * (bay + t) + gap; // the underside of this drawer
      const dw = w - 2 * t - 2 * gap, dh = bay - 2 * gap, dd = d - t - gap;
      const pull = i === n - 1 ? dd * .4 : 0; // the top drawer is drawn open, to show they slide
      const z = (t + gap) / 2 + pull;
      if (i) sheet(w - 2 * t, t, d - t, 0, y - gap - t / 2, t / 2);
      sheet(dw, t, dd, 0, y + t / 2, z);
      sheet(dw, dh, t, 0, y + dh / 2, d / 2 - t / 2 + pull);
      sheet(dw, dh * .8, t, 0, y + dh * .4, -d / 2 + t * 1.5 + gap + pull);
      [-1, 1].forEach((s) => sheet(t, dh * .8, dd - 2 * t, s * (dw / 2 - t / 2), y + dh * .4, z));
      knob(0, y + dh / 2, d / 2 + pull, 'front', metal, Math.min(.8, dh * .32));
    }
    if (rim) {
      walls(w, d, rim, t, body);
      sheet(t, rim * .85, d - 2 * t, 0, body + rim * .425, 0);
    }
  },
  // a small clear case with a clasp and a carrying handle
  bag({ w, d, h, t }) {
    const metal = st.metal === 'gold' ? GOLD : SILVER, long = st.carry === 'chain', reach = w * (long ? .42 : .26);
    sheet(w, t, d, 0, t / 2, 0);
    walls(w, d, h - 2 * t, t, t);
    sheet(w, t, d, 0, h - t / 2, 0);
    block(2.2, 1.4, .7, metal, 0, h - 2, d / 2);
    [-1, 1].forEach((s) => post(.5, .5, 1, metal, s * reach, h, 0));
    const handle = add(new THREE.Mesh(new THREE.TorusGeometry(reach, long ? .28 : .45, 12, 48, Math.PI), metal), 0, h + 1, 0);
    if (long) handle.scale.y = 1.7;
  },
  // the board lying open: two shallow halves side by side, the twelve points of each printed on its base
  backgammon({ w, d, h, t }) {
    const points = new THREE.MeshBasicMaterial({ map: pointsArt(POINTS[st.points]), transparent: true, depthWrite: false });
    [-1, 1].forEach((s) => {
      sheet(w / 2, t, d, s * w / 4, t / 2, 0);
      walls(w / 2, d, h - t, t, t, s * w / 4);
      add(new THREE.Mesh(new THREE.PlaneGeometry(w / 2 - 2 * t, d - 2 * t).rotateX(-Math.PI / 2), points), s * w / 4, t + .03, 0);
    });
  },
  // a sheet standing in a lit base: the light travels up through the plexi and shows at its edge and wherever it is engraved
  lamp({ w, d, h, t }) {
    const tall = h - 3, round = st.shape === 'round', light = GLOW[st.glow];
    const r = round ? Math.min(w, tall) / 2 : st.shape === 'arch' ? Math.min(w / 2, tall * .6) : .3; // how round the top is
    if (!glowEdges.has(light)) glowEdges.set(light, new THREE.MeshStandardMaterial({ color: light, emissive: light, roughness: .4 }));
    glowEdges.get(light).emissiveIntensity = lit() ? .45 : 1.3;
    block(Math.max(8, w * .72), 3, d, SET.dark, 0, 0, 0);
    const outline = new THREE.Shape();
    if (round) outline.absarc(0, r - .5, r, 0, Math.PI * 2, false);
    else {
      outline.moveTo(-w / 2, 0);
      outline.lineTo(w / 2, 0);
      outline.lineTo(w / 2, tall - r);
      outline.absarc(w / 2 - r, tall - r, r, 0, Math.PI / 2, false);
      outline.absarc(-w / 2 + r, tall - r, r, Math.PI / 2, Math.PI, false);
      outline.closePath();
    }
    add(new THREE.Mesh(new THREE.ExtrudeGeometry(outline, { depth: t, bevelEnabled: false, curveSegments: 32 }).translate(0, 0, -t / 2), [mats.face, glowEdges.get(light)]), 0, 3, 0);
    const art = lampArt(), side = round ? r * 1.3 : Math.min(w, tall) * .8;
    // with the lights on the engraving is frosted white; at night it shines in the lamp's colour
    if (art) add(new THREE.Mesh(new THREE.PlaneGeometry(side, side), new THREE.MeshBasicMaterial({ map: art, color: lit() ? (st.colour === 'clear' ? FROST : '#ffffff') : light, transparent: true, opacity: lit() ? .9 : 1, depthWrite: false, side: THREE.DoubleSide, toneMapped: false })), 0, 3 + (round ? r - .5 : tall * .47), t / 2 + .03);
  },
};

// ---------- Things for scale ----------
// Everyday objects at their true size, so a 30 cm box and a 140 cm table stop looking alike.
// The "In use" switch shows them. They are never part of the design or the order.
const THING = {
  ceramic: new THREE.MeshStandardMaterial({ color: '#f4f1ea', roughness: .3 }),
  coffee: new THREE.MeshStandardMaterial({ color: '#2b1709', roughness: .2 }),
  foil: new THREE.MeshStandardMaterial({ color: '#d7a03c', metalness: 1, roughness: .34 }),
  paper: new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: .95, flatShading: true, side: THREE.DoubleSide }),
  pages: new THREE.MeshStandardMaterial({ color: '#efe9da', roughness: .9 }),
  covers: ['#1d2a5c', '#b8502a', '#e8dcc0'].map((color) => new THREE.MeshStandardMaterial({ color, roughness: .6 })),
  scent: new THREE.MeshPhysicalMaterial({ color: '#f3b9c9', transmission: .9, ior: 1.5, thickness: 2, roughness: .05 }),
  lacquer: new THREE.MeshStandardMaterial({ color: '#15151b', roughness: .25 }),
  lipstick: new THREE.MeshStandardMaterial({ color: '#c2182f', roughness: .35 }),
};
const turned = (profile) => new THREE.LatheGeometry(profile.map(([r, y]) => new THREE.Vector2(r, y)), 32); // spun on a lathe from [radius, height] points
const post = (top, bottom, tall, material, x, y, z) => add(new THREE.Mesh(new THREE.CylinderGeometry(top, bottom, tall, 20), material), x, y + tall / 2, z); // a cylinder standing on y
const SAUCER = [[0, 0], [4.4, 0], [5.6, .75], [5.5, .9], [4.2, .35], [0, .35]];
const BOOKS = [[24, 3, 17], [22, 2.4, 15.5], [19, 2, 13]]; // wide, thick, deep

// One closed book lying on y. Returns the height of its top, so the next one can be put on it.
function book(i, x, y, z, turn) {
  const [wide, tall, deep] = BOOKS[i], cover = THING.covers[i]; // cover on the spine, top and bottom; pages on the other three sides
  add(new THREE.Mesh(new THREE.BoxGeometry(wide, tall, deep), [THING.pages, cover, cover, cover, THING.pages, THING.pages]), x, y + tall / 2, z).rotation.y = turn;
  return y + tall;
}

// A small coffee cup with no handle, 6 cm across and 5 cm tall, full. It gets a saucer where there is room for one.
function cup(x, y, z, saucer = false) {
  if (saucer) {
    add(new THREE.Mesh(turned(SAUCER), THING.ceramic), x, y, z);
    y += .35;
  }
  add(new THREE.Mesh(turned([[0, 0], [1.7, 0], [2, .4], [2.95, 4.7], [3, 5], [2.8, 5], [2.72, 4.6], [1.8, .7], [0, .7]]), THING.ceramic), x, y, z);
  add(new THREE.Mesh(new THREE.CircleGeometry(2.66, 32).rotateX(-Math.PI / 2), THING.coffee), x, y + 4.2, z);
}

const IN_USE = {
  // three books and a coffee on the table; on a small table, the coffee alone
  table({ w, d, h }) {
    if (w < 47 || d < 26) return cup(w * .15, h, 0, true);
    [.12, -.2, .3].reduce((y, turn, i) => book(i, -w * .2, y, 0, turn), h);
    return cup(w * .27, h, d * .08, true);
  },
  // a book left on the seat
  stool({ h }) {
    book(1, 0, h + (st.seat === 'none' ? 0 : 1.2), 0, .35); // the terracotta one: it shows on every seat colour
  },
  // two coffees on the top shelf, a stack of dishes on the bottom one
  trolley({ w, h, t }) {
    [-1, 1].forEach((s) => cup(s * w * .17, h - 4.5, 0, true));
    for (let i = 0; i < 3; i++) add(new THREE.Mesh(turned(SAUCER).scale(1.8, 1.5, 1.8), THING.ceramic), 0, 7.5 + t + i * 1.2, 0);
  },
  // a phone and a lipstick, seen through the side
  bag({ w, d, t }) {
    block(14.6, 7.1, .8, THING.lacquer, 0, t, -d / 2 + t + 1.2).rotation.x = -.1;
    add(new THREE.Mesh(new THREE.CylinderGeometry(.85, .85, 7, 20).rotateZ(Math.PI / 2), THING.lipstick), w * .1, t + .85, d / 2 - t - 1.5);
  },
  // the opening position: fifteen checkers a side, and two dice
  backgammon({ w, d, t }) {
    const wide = w / 2 - 2 * t, deep = d - 2 * t, col = wide / 6, r = Math.min(col * .44, deep * .046);
    // where each stack starts: [column in its half, half (-1 left, 1 right), side (-1 far, 1 near), how many]
    const START = [[[5, 1, -1, 2], [0, -1, -1, 5], [4, -1, 1, 3], [0, 1, 1, 5]], [[5, 1, 1, 2], [0, -1, 1, 5], [4, -1, -1, 3], [0, 1, -1, 5]]];
    START.forEach((stacks, dark) => {
      const men = add(new THREE.InstancedMesh(new THREE.CylinderGeometry(r, r, .7, 28), dark ? THING.lacquer : THING.ceramic, 15), 0, t + .4, 0);
      let n = 0;
      stacks.forEach(([c, half, side, count]) => {
        for (let i = 0; i < count; i++) men.setMatrixAt(n++, new THREE.Matrix4().makeTranslation(half * w / 4 - wide / 2 + (c + .5) * col, 0, side * (deep / 2 - r - i * 2 * r)));
      });
      men.instanceMatrix.needsUpdate = true;
    });
    [-1, 1].forEach((s) => { block(1.5, 1.5, 1.5, THING.ceramic, -w / 4 + s * 1.4, t, s * .9).rotation.y = s * .4; });
  },
  // a coffee beside it
  lamp({ w }) {
    cup(-w / 2 - 7, 0, 2);
  },
  // foil-wrapped chocolates, one layer in every compartment; in a money box, coins
  box({ w, d, h, t }) {
    const coins = st.lid === 'slot', r = coins ? 1.3 : 1.5, pitch = coins ? 3 : 3.5, spots = [];
    const [cols, rows] = CELLS[st.cells];
    if (!coins && h - t - (st.lid === 'none' ? 0 : t) < 2 * r + .4) return; // too shallow for a chocolate
    const across = Math.floor((w / cols - t - .6) / pitch), along = Math.floor((d / rows - t - .6) / pitch);
    for (let i = 0; i < cols; i++) for (let j = 0; j < rows; j++) for (let a = 0; a < across; a++) for (let b = 0; b < along; b++) {
      spots.push([-w / 2 + w * (i + .5) / cols + (a - (across - 1) / 2) * pitch, -d / 2 + d * (j + .5) / rows + (b - (along - 1) / 2) * pitch]);
    }
    if (!spots.length) return;
    const shape = coins ? new THREE.CylinderGeometry(r, r, .24, 24) : new THREE.SphereGeometry(r, 18, 12);
    const balls = add(new THREE.InstancedMesh(shape, THING.foil, spots.length), 0, t + (coins ? .12 : r), 0);
    spots.forEach(([x, z], i) => balls.setMatrixAt(i, new THREE.Matrix4().makeTranslation(x, 0, z)));
    balls.instanceMatrix.needsUpdate = true;
  },
  // two coffees: side by side, or one each side of the engraving when there is one and it leaves room
  tray({ w, d, t }, word) {
    const free = w / 2 - t - word / 2; // bare base on each side of the word
    if (word && free < 7.5) return;
    [-1, 1].forEach((s) => cup(s * (word ? word / 2 + free / 2 : w * .2), t, word ? 0 : s * d * .07));
  },
  // one tissue pulled up through the slot
  tissue({ w, d, h }) {
    [[.6, 7, 0], [.42, 5, .35]].forEach(([reach, tall, turn]) => {
      const radius = w * .275 * reach; // the slot is 55% of the width
      const paper = new THREE.ConeGeometry(radius, tall, 9, 3, true);
      const at = paper.attributes.position; // nudge every point a little, the same way each time, so it creases like paper
      for (let i = 0; i < at.count; i++) at.setXYZ(i, at.getX(i) + Math.sin(i * 7.3) * radius * .11, at.getY(i) + Math.sin(i * 3.1) * .3, at.getZ(i) + Math.cos(i * 5.7) * radius * .11);
      const fold = add(new THREE.Mesh(paper, THING.paper), 0, h + tall / 2 - 1, 0);
      fold.scale.z = Math.min(1.5, d * .12) * .75 / radius; // pressed flat enough to pass the slot
      fold.rotation.y = turn;
    });
  },
  // a bottle of scent and lipsticks standing on top
  organizer({ w, h }) {
    const y = h - rimOf(h);
    add(new THREE.Mesh(new THREE.BoxGeometry(4.2, 5.6, 2.6), THING.scent), -w * .25, y + 2.8, 0);
    post(.9, .9, 1.5, GOLD, -w * .25, y + 5.6, 0);
    (w >= 24 ? [-2.4, 0, 2.4] : [0]).forEach((dx, i) => {
      const x = w * .25 + dx, z = i % 2 ? .8 : -.6;
      post(.85, .85, 3.6, THING.lacquer, x, y, z);
      post(.8, .8, 1.1, GOLD, x, y + 3.6, z);
      post(.42, .68, 1.6, THING.lipstick, x, y + 4.7, z);
    });
  },
};

// ---------- A proper room ----------
// The "Room" view stands the piece where it would live, at true size: a table on a rug in front of a sofa; a box,
// a tray or a tissue box on a coffee table there; an organizer on a dresser under a mirror. The furniture is plain
// shapes in quiet colours, so the plexi stays the thing you look at. Walls have one side only: turn the camera
// behind one and it is no longer in the way.
// a picture painted once on a canvas: the floorboards, the prints on the wall, the window
const painted = (width, height, paint) => {
  const art = Object.assign(document.createElement('canvas'), { width, height });
  paint(art.getContext('2d'), width, height);
  return Object.assign(new THREE.CanvasTexture(art), { colorSpace: THREE.SRGBColorSpace, anisotropy: 8 });
};
const print = (arch, sun) => new THREE.MeshStandardMaterial({ roughness: .9, map: painted(300, 380, (ctx, wide, tall) => {
  ctx.fillStyle = '#2b2622'; // frame
  ctx.fillRect(0, 0, wide, tall);
  ctx.fillStyle = '#f1eadc'; // paper
  ctx.fillRect(14, 14, wide - 28, tall - 28);
  ctx.fillStyle = arch;
  ctx.beginPath();
  ctx.arc(wide / 2, 250, 86, Math.PI, 0);
  ctx.rect(wide / 2 - 86, 250, 172, 70);
  ctx.fill();
  ctx.fillStyle = sun;
  ctx.beginPath();
  ctx.arc(wide * .62, 116, 44, 0, Math.PI * 2);
  ctx.fill();
}) });
const SET = {
  wall: matte('#e9e4da', .95), trim: matte('#f7f5f0', .7), walnut: matte('#6f4a31', .5), front: matte('#7f573a', .5),
  rug: matte('#cfc6b6', 1), sofa: matte('#2e3c57', .95), cushion: matte('#394968', .95), orange: matte('#d2652b', .9), cream: matte('#ebe3d4', .9),
  dark: matte('#1d1d23', .45), pot: matte('#e8e2d7', .7), leaf: matte('#3f6b4a', .7), blush: matte('#d9b3a6', .95),
  shade: new THREE.MeshStandardMaterial({ color: '#f3ead8', emissive: '#ffd9a0', emissiveIntensity: .45, roughness: .9 }),
  // a mirror is painted, not reflecting: pale glass with one band of light across it
  mirror: new THREE.MeshBasicMaterial({ toneMapped: false, map: painted(256, 256, (ctx, size) => {
    const glass = ctx.createLinearGradient(0, 0, size, size);
    [[0, '#f4f8fa'], [.42, '#d3dee4'], [.5, '#f9fcfd'], [.58, '#d6e0e6'], [1, '#bccad2']].forEach(([at, colour]) => glass.addColorStop(at, colour));
    ctx.fillStyle = glass;
    ctx.fillRect(0, 0, size, size);
  }) }),
  prints: [print('#2e3c57', '#d2652b'), print('#d2652b', '#2e3c57')],
  // oak boards, 20 cm wide and 160 cm long, each a slightly different tone, laid with staggered joints
  floor: new THREE.MeshStandardMaterial({ roughness: .55, map: painted(512, 512, (ctx, size) => {
    const tall = size / 8;
    for (let row = 0; row < 8; row++) {
      const joint = row * 197 % size;
      [joint - size, joint].forEach((x, n) => {
        const tone = 190 + (row * 53 + n * 97) % 23;
        ctx.fillStyle = `rgb(${tone} ${Math.round(tone * .8)} ${Math.round(tone * .6)})`;
        ctx.fillRect(x, row * tall, size, tall);
      });
      ctx.fillStyle = 'rgba(70, 45, 20, .35)';
      ctx.fillRect(0, row * tall, size, 1.5);
      ctx.fillRect(joint, row * tall, 1.5, tall);
    }
  }) }),
  window: new THREE.MeshBasicMaterial({ toneMapped: false, map: painted(300, 360, (ctx, wide, tall) => {
    const sky = ctx.createLinearGradient(0, 0, 0, tall);
    sky.addColorStop(0, '#cfe7ff');
    sky.addColorStop(1, '#fdfdf6');
    ctx.fillStyle = '#f7f5f0'; // frame and glazing bars
    ctx.fillRect(0, 0, wide, tall);
    ctx.fillStyle = sky;
    [[16, 16], [158, 16], [16, 188], [158, 188]].forEach(([x, y]) => ctx.fillRect(x, y, 126, 156));
  }) }),
};
SET.floor.map.wrapS = SET.floor.map.wrapT = THREE.RepeatWrapping;
// Fur for the stool's seat: a speckle of light and dark that the light catches as short pile.
const pile = painted(128, 128, (ctx, size) => {
  ctx.fillStyle = '#808080';
  ctx.fillRect(0, 0, size, size);
  for (let i = 0; i < 5000; i++) {
    const shade = i * 37 % 256;
    ctx.fillStyle = `rgb(${shade} ${shade} ${shade})`;
    ctx.fillRect(i * 73 % size, (i * 151 + i * i % 97) % size, 2, 2);
  }
});
pile.wrapS = pile.wrapT = THREE.RepeatWrapping;
pile.repeat.set(5, 5);
Object.values(FUR).forEach((fur) => { fur.bumpMap = pile; fur.bumpScale = 3; });

const block = (w, h, d, material, x, y, z) => add(new THREE.Mesh(new THREE.BoxGeometry(w, h, d), material), x, y + h / 2, z); // a box standing on y
// a one-sided panel centred on x y z: a wall, a print, the window. It faces the room and is not there from behind.
const panel = (geometry, material, x, y, z) => { const mesh = add(new THREE.Mesh(geometry, material), x, y, z); mesh.castShadow = false; return mesh; };
const upright = (w, h, turn = 0) => new THREE.PlaneGeometry(w, h).rotateY(turn);

// The floor and two walls of a room whose corner is at wallX, wallZ, with a window in the side wall.
function shell(y0, wallX, wallZ, wide, deep) {
  SET.floor.map.repeat.set(wide / 160, deep / 160);
  panel(new THREE.PlaneGeometry(wide, deep).rotateX(-Math.PI / 2), SET.floor, wallX + wide / 2, y0, wallZ + deep / 2);
  panel(upright(wide, 270), SET.wall, wallX + wide / 2, y0 + 135, wallZ);
  panel(upright(deep, 270, Math.PI / 2), SET.wall, wallX, y0 + 135, wallZ + deep / 2);
  panel(upright(wide, 9), SET.trim, wallX + wide / 2, y0 + 4.5, wallZ + .4);
  panel(upright(deep, 9, Math.PI / 2), SET.trim, wallX + .4, y0 + 4.5, wallZ + deep / 2);
  panel(upright(120, 144, Math.PI / 2), SET.window, wallX + .6, y0 + 150, wallZ + deep * .5);
}

// A living room. A table, a stool's cousin the trolley, or anything else tall stands on the rug in front of the sofa;
// a `low` piece (a box, a tray, a tissue box, a backgammon board) stands on a coffee table there.
function livingRoom({ w, d }, low) {
  const topW = Math.max(110, w + 46), topD = low ? Math.max(60, d + 22) : d;
  const y0 = low ? -41 : -1; // the floor, measured down from where the piece stands; the rug is 1 cm thick
  const sofaZ = -(topD / 2 + 44), wallZ = sofaZ - 92;
  shell(y0, -225, wallZ, 480, 430);
  block(290, 1, 200, SET.rug, 0, y0, sofaZ + 78);
  if (low) { // a walnut coffee table with its top at the piece's feet
    block(topW, 4, topD, SET.walnut, 0, -4, 0);
    [-1, 1].forEach((sx) => [-1, 1].forEach((sz) => block(5, 36, 5, SET.walnut, sx * (topW / 2 - 8), y0 + 1, sz * (topD / 2 - 8))));
  }
  // the sofa: base, back, two arms, three seats with a cushion behind each, two loose pillows, four feet
  block(210, 22, 88, SET.sofa, 0, y0 + 9, sofaZ - 44);
  block(210, 52, 20, SET.sofa, 0, y0 + 31, sofaZ - 78);
  [-1, 1].forEach((s) => block(20, 50, 88, SET.sofa, s * 95, y0 + 9, sofaZ - 44));
  [-57, 0, 57].forEach((x) => {
    block(55, 13, 62, SET.cushion, x, y0 + 31, sofaZ - 33);
    block(55, 34, 13, SET.cushion, x, y0 + 44, sofaZ - 61).rotation.x = -.16;
  });
  block(36, 36, 11, SET.orange, -62, y0 + 45, sofaZ - 48).rotation.set(-.38, .22, .1);
  block(32, 32, 10, SET.cream, 60, y0 + 45, sofaZ - 47).rotation.set(-.4, -.25, -.08);
  [-1, 1].forEach((sx) => [-8, -80].forEach((dz) => block(5, 9, 5, SET.dark, sx * 98, y0, sofaZ + dz)));
  // a floor lamp on one side, a plant on the other, two prints above
  post(14, 14, 2, SET.dark, -160, y0, sofaZ - 52);
  post(1.1, 1.1, 148, SET.dark, -160, y0 + 2, sofaZ - 52);
  post(15, 21, 26, SET.shade, -160, y0 + 136, sofaZ - 52);
  post(17, 13, 32, SET.pot, 152, y0, sofaZ - 48);
  for (let i = 0; i < 7; i++) { // seven long leaves, each leaning a little outwards
    const tall = 50 + i * 53 % 37, turn = i * 2.4;
    const leaf = add(new THREE.Mesh(new THREE.ConeGeometry(4.6, tall, 5).translate(0, tall / 2, 0), SET.leaf), 152 + Math.cos(turn) * 5, y0 + 30, sofaZ - 48 + Math.sin(turn) * 5);
    leaf.scale.z = .3;
    leaf.rotation.set(Math.sin(turn) * .22, turn, -Math.cos(turn) * .22);
  }
  [-48, 48].forEach((x, i) => panel(upright(66, 84), SET.prints[i], x, y0 + 152, wallZ + .6));
  return { centre: new THREE.Vector3(0, y0, sofaZ + 30), reach: 300 };
}

// A bedroom corner: a walnut dresser under a round mirror, with a lamp. An organizer, a bag or a lamp stands on the
// dresser, with a stool beside it; a stool of your own (`ahead`) stands on the round rug in front of the dresser instead.
function dresserRoom({ w, d }, ahead) {
  const topW = ahead ? 120 : Math.max(120, w + 54), topD = ahead ? 46 : Math.max(46, d + 10), third = (topW - 4) / 3;
  const y0 = ahead ? -.3 : -78, top = y0 + 78; // the floor and the dresser's top, measured from where the piece stands
  const back = ahead ? -(d / 2 + 30 + topD / 2) : 0, wallZ = back - topD / 2 - 1.5; // how far behind the piece the dresser is
  shell(y0, -(topW / 2 + 85), wallZ, topW + 260, 380);
  block(topW, 3, topD, SET.walnut, 0, top - 3, back);
  block(topW - 4, 57, topD - 3, SET.walnut, 0, top - 60, back - .5);
  [-1, 1].forEach((sx) => [-1, 1].forEach((sz) => block(4, 18, 4, SET.dark, sx * (topW / 2 - 6), y0, back + sz * (topD / 2 - 6))));
  for (let col = -1; col <= 1; col++) for (let row = 0; row < 2; row++) { // six drawer fronts, a brass knob on each
    block(third - 1.6, 26.4, 1.2, SET.front, col * third, top - 58.5 + row * 28, back + topD / 2 - 1.4);
    add(new THREE.Mesh(new THREE.SphereGeometry(1.3, 16, 12), GOLD), col * third, top - 45.3 + row * 28, back + topD / 2);
  }
  panel(new THREE.CircleGeometry(32, 48), GOLD, 0, top + 74, wallZ + .5); // the mirror's rim, then its glass
  panel(new THREE.CircleGeometry(30, 48), SET.mirror, 0, top + 74, wallZ + .7);
  post(4, 6, 18, SET.pot, -topW / 2 + 15, top, back - 3);
  post(8, 12, 15, SET.shade, -topW / 2 + 15, top + 18, back - 3);
  if (!ahead) post(20, 20, 42, SET.blush, topW / 2 + 38, y0, 4);
  panel(new THREE.CircleGeometry(95, 64).rotateX(-Math.PI / 2), SET.rug, 15, y0 + .3, ahead ? 15 : 88);
  return { centre: new THREE.Vector3(20, y0, back + 60), reach: 250 };
}

// Builds the room around the piece and says where its light should aim and how far its shadows must reach.
function furnish(size) {
  into = scenery;
  try {
    const where = piece().room;
    return where === 'dresser' || where === 'vanity' ? dresserRoom(size, where === 'vanity') : livingRoom(size, where === 'coffee');
  } finally {
    into = group;
  }
}

// Where each kind of piece carries its engraving: [x, y, z, lying flat, the most height, the most width].
// A lamp is not here: its engraving is part of the lamp itself.
const WORD_AT = {
  front: ({ w, d, h, t }) => [0, h / 2, d / 2 + .03, false, (h - 2 * t) * .55, w * .8],
  base: ({ w, d, t }) => [0, t + .03, 0, true, d * .34, w * .7],
  half: ({ w, d, t }) => [w / 4, t + .05, 0, true, (d - 2 * t) * .1, (w / 2 - 2 * t) * .8], // a backgammon board: between the points of its right half
};

// The engraved word in white frosted lettering.
// Returns how wide the word is (0 for none), so the cups on a tray can stand clear of it.
function engrave(spot, size) {
  const text = st.text.trim();
  if (!WORD_AT[spot] || !text) return 0;
  const font = byId(FONTS, st.font);
  const art = Object.assign(document.createElement('canvas'), { width: 2048, height: 256 });
  const ctx = art.getContext('2d');
  const setFont = (px) => { ctx.font = `${font.weight} ${px}px ${font.family}`; };
  setFont(150);
  const wide = ctx.measureText(text).width;
  art.width = Math.min(2048, Math.ceil(wide) + 80); // the canvas hugs the word, so a short name is cut large
  setFont(Math.min(150, 150 * (art.width - 80) / wide));
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#fff';
  ctx.fillText(text, art.width / 2, 134);
  const map = new THREE.CanvasTexture(art);
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = 8;
  const onLight = st.colour === 'white' || st.colour === 'silver';
  const frost = onLight ? '#3c3c48' : lit() && st.colour === 'clear' ? FROST : '#ffffff'; // dark on pale plexi, grey on clear plexi in a bright room, else white
  const material = new THREE.MeshBasicMaterial({ map, color: frost, transparent: true, opacity: .92, depthWrite: false, side: THREE.DoubleSide, toneMapped: false });
  const ratio = art.width / art.height;
  const [x, y, z, flat, high, across] = WORD_AT[spot](size);
  const tall = Math.min(high, across / ratio);
  const word = add(new THREE.Mesh(new THREE.PlaneGeometry(tall * ratio, tall), material), x, y, z);
  if (flat) word.rotation.x = -Math.PI / 2;
  return tall * ratio;
}

// Three rulers on the floor and up one corner. Their labels are page elements moved onto `anchors` each frame.
function drawRulers(box, { w, d, h }) {
  const gap = Math.max(w, d, h) * .07 + 1.5, k = gap * .3;
  const zf = box.max.z + gap, xr = box.max.x + gap, xl = box.min.x - gap;
  const lines = [
    -w / 2, 0, zf, w / 2, 0, zf, -w / 2, 0, zf - k, -w / 2, 0, zf + k, w / 2, 0, zf - k, w / 2, 0, zf + k,
    xr, 0, -d / 2, xr, 0, d / 2, xr - k, 0, -d / 2, xr + k, 0, -d / 2, xr - k, 0, d / 2, xr + k, 0, d / 2,
    xl, 0, d / 2, xl, h, d / 2, xl - k, 0, d / 2, xl + k, 0, d / 2, xl - k, h, d / 2, xl + k, h, d / 2,
  ];
  rulers.geometry.dispose();
  rulers.geometry = new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(lines, 3));
  anchors.w.set(0, 0, zf);
  anchors.d.set(xr, 0, 0);
  anchors.h.set(xl, h / 2, d / 2);
  Object.entries(dimEls).forEach(([key, el]) => { el.textContent = `${st[key]} cm`; });
  return box.expandByVector(new THREE.Vector3(gap + k, 0, gap + k));
}

// Lights on or off. The wall, the rulers and their page labels change here; the plexi edges and the floor follow in build().
function paintRoom() {
  room = ROOMS[lit() ? 'lit' : 'night'];
  stage.classList.toggle('is-lit', lit());
  if (!renderer) return;
  backdrop.material.color.set(room.wall);
  rulers.material.color.set(room.ruler);
}

// The floor is one disc: a pool of light that fades into the wall at its rim. Real shadows fall on it, and because
// it is solid they also show through clear plexi. `strength` is how much darker the floor is inside a shadow.
// The disc glows with its in-shadow look (floorLook) and the key light adds the missing part (floorShade),
// so a shadow is simply where that light does not reach. Both parts fade out before the rim, where floor meets wall.
function paintFloor(strength) {
  if (floorPainted === `${lit()} ${strength}`) return;
  floorPainted = `${lit()} ${strength}`;
  const size = floorLook.width, mid = size / 2;
  const rings = (ctx, stops) => {
    const paint = ctx.createRadialGradient(mid, mid, 0, mid, mid, mid);
    stops.forEach(([at, colour]) => paint.addColorStop(at, colour));
    ctx.fillStyle = paint;
    ctx.fillRect(0, 0, size, size);
  };
  const [look, shade] = [floorLook, floorShade].map((art) => art.getContext('2d'));
  [look, shade].forEach((ctx) => {
    ctx.globalCompositeOperation = 'source-over';
    rings(ctx, [[0, room.pool], [.5, room.mid], [1, room.wall]]);
    ctx.globalCompositeOperation = 'multiply';
  });
  const grey = Math.round(255 * (1 - strength) ** (1 / 2.2)); // a canvas multiplies display values; this removes `strength` of the light
  rings(look, [[0, `rgb(${grey} ${grey} ${grey})`], [.45, `rgb(${grey} ${grey} ${grey})`], [.95, '#fff']]);
  rings(shade, [[0, '#fff'], [.45, '#fff'], [.95, '#000']]);
  floor.material.map.needsUpdate = true;
  floor.material.emissiveMap.needsUpdate = true;
  floor.material.color.setScalar(strength * Math.PI / (key.intensity * SUN.y)); // a matte floor returns light × its colour ÷ π
}

// Keep the whole piece in view from wherever the camera is, at whatever zoom the visitor chose.
function frame() {
  if (!fit) return;
  const half = THREE.MathUtils.degToRad(camera.fov) / 2;
  const wide = view.scene === 'room'; // a room is framed with space around the piece, and zooms out far enough to show all of it
  const radius = wide ? Math.max(fit.radius * 2.2, 90) : fit.radius;
  const dist = radius * .92 / Math.sin(Math.min(half, Math.atan(Math.tan(half) * camera.aspect)));
  const zoom = fitDist ? camera.position.distanceTo(controls.target) / fitDist : 1;
  const towards = camera.position.clone().sub(controls.target).normalize();
  controls.target.copy(fit.center);
  camera.position.copy(fit.center).addScaledVector(towards, dist * zoom);
  controls.minDistance = dist * (wide ? .3 : .5);
  controls.maxDistance = dist * (wide ? 3 : 1.6);
  camera.near = dist / 100;
  camera.far = dist * 30;
  camera.updateProjectionMatrix();
  backdrop.position.copy(fit.center);
  backdrop.scale.setScalar(dist * 12);
  fitDist = dist;
  dirty = true;
}

function build() {
  if (!renderer) return;
  [...scenery.children].forEach((mesh) => { scenery.remove(mesh); mesh.geometry.dispose(); }); // its materials and pictures are reused
  [...group.children].forEach((mesh) => {
    group.remove(mesh);
    mesh.geometry.dispose();
    if (mesh.isInstancedMesh) mesh.dispose(); // the chocolates
    if (mesh.material.isMeshBasicMaterial) { mesh.material.map.dispose(); mesh.material.dispose(); } // the engraving: plexi, metal and things are reused
  });
  const size = { w: st.w, d: st.d, h: st.h, t: st.mm / 10 };
  const colour = byId(COLOURS, st.colour);
  mats = plexi(colour, size.t);
  SHAPES[st.piece](size);
  const word = engrave(piece().engrave, size);
  const box = drawRulers(new THREE.Box3().setFromObject(group), size); // measured before the things go on, so the rulers hug the piece
  const made = group.children.length;
  if (view.used) IN_USE[st.piece](size, word);
  things = group.children.slice(made);
  fit = box.union(new THREE.Box3().setFromObject(group)).getBoundingSphere(new THREE.Sphere());

  // In the room view the furniture is built around the piece; otherwise it stands on the studio floor.
  const set = view.scene === 'room' ? furnish(size) : null;
  floor.visible = !set;
  // The key light and the area its shadow covers follow the piece, or take in the whole room.
  const reach = set ? set.reach : fit.radius * 1.5, centre = set ? set.centre : fit.center;
  key.position.copy(centre).addScaledVector(SUN, reach * 2.7);
  key.target.position.copy(centre);
  key.shadow.radius = set ? 6 : 14; // blur, in shadow-map pixels: a room's map is spread over far more floor
  Object.assign(key.shadow.camera, { left: -reach, right: reach, top: reach, bottom: -reach, near: reach * .7, far: reach * 5.4 });
  key.shadow.camera.updateProjectionMatrix();
  paintFloor(colour.kind === 'see' ? .2 : .42); // see-through plexi throws a fainter shadow
  floor.scale.set(fit.radius * 3, fit.radius * 3, 1);
  frame();
}

// A small square picture for the order list: the piece alone on the studio floor, without rulers, room or the things shown on it.
function snapshot() {
  if (!renderer) return '';
  const extras = [rulers, scenery, ...things];
  const onStudioFloor = floor.visible;
  extras.forEach((mesh) => { mesh.visible = false; });
  floor.visible = true;
  renderer.render(scene, camera);
  floor.visible = onStudioFloor;
  const side = Math.min(canvas.width, canvas.height);
  const shot = Object.assign(document.createElement('canvas'), { width: 160, height: 160 });
  shot.getContext('2d').drawImage(canvas, (canvas.width - side) / 2, (canvas.height - side) / 2, side, side, 0, 0, 160, 160);
  extras.forEach((mesh) => { mesh.visible = true; });
  dirty = true;
  return shot.toDataURL('image/jpeg', .82);
}

// ---------- The panel ----------
const form = $('[data-form]');
const addBtn = $('[data-add]');
const note = $('[data-note]');
let added = false; // this exact design is already in the order

const radios = (box, name, items, inner, cls = '') => {
  box.innerHTML = items.map((item) => `<label class="opt ${cls}"${cls === 'b3-sw' ? ` title="${esc(item.name)}"` : ''}><input type="radio" name="${esc(name)}" value="${esc(item.id)}"${item.id === String(st[name]) ? ' checked' : ''}${cls === 'b3-sw' ? ` aria-label="${esc(item.name)}"` : ''}>${inner(item)}</label>`).join('');
};
const label = (item) => `<span>${esc(item.name)}</span>`;

// the parts of the panel that change with the piece
function paintPanel() {
  const p = piece();
  $('[data-dims]').innerHTML = Object.entries(p.dims).map(([key, [min, max]]) => `
    <div class="b3-slider">
      <label for="b-${key}">${DIM_NAMES[key]}</label>
      <input id="b-${key}" type="range" name="${key}" min="${Number(min)}" max="${Number(max)}" step="1" value="${Number(st[key])}">
      <output for="b-${key}">${Number(st[key])} cm</output>
    </div>`).join('');
  radios($('[data-mm]'), 'mm', p.mm.map((mm) => ({ id: String(mm), name: `${mm} mm` })), label);
  $('[data-opts]').innerHTML = p.opts.map((o) => `<fieldset class="ctl"><legend class="ctl-label">${esc(o.label)}</legend><div class="seg" data-opt="${esc(o.key)}"></div></fieldset>`).join('');
  p.opts.forEach((o) => radios($(`[data-opt="${o.key}"]`), o.key, o.items, label));
  $('[data-engrave]').hidden = !p.engrave;
}

function paintAdd() {
  addBtn.innerHTML = added ? `In Your Order ${icon('check')}` : `Add to My Order ${icon('plus')}`;
  addBtn.setAttribute('aria-pressed', added);
}

const readStore = (key) => { try { return JSON.parse(localStorage.getItem(key)) || {}; } catch { return {}; } };
function paintCount() {
  const count = Object.values(readStore(ORDER_KEY)).reduce((sum, qty) => sum + (Number(qty) || 0), 0);
  const badge = $('[data-order-count]');
  badge.textContent = count;
  badge.classList.toggle('is-on', count > 0);
  $('[data-order-link]').setAttribute('aria-label', `My order, ${count} ${count === 1 ? 'piece' : 'pieces'}`);
}

function update() {
  const { name, rows } = describe();
  const lines = rows.map(([key, value]) => `${key}: ${value}`);
  added = false;
  build();
  $('[data-spec-name]').textContent = name;
  $('[data-spec]').innerHTML = rows.map(([key, value]) => `<dt>${esc(key)}</dt><dd dir="auto">${esc(value)}</dd>`).join('');
  $('[data-colour-name]').textContent = byId(COLOURS, st.colour).name;
  canvas.setAttribute('aria-label', `3D preview: ${name}. ${lines.join(', ')}`);
  $('[data-send]').href = waLink(['Hello Plexi Class, I designed a piece on your website.', name, ...lines, 'Could you send me a price?'].join('\n'));
  note.textContent = NOTE;
  paintAdd();

  const p = piece();
  const next = new URLSearchParams({ piece: st.piece, w: st.w, d: st.d, h: st.h, mm: st.mm, colour: st.colour });
  p.opts.forEach((o) => next.set(o.key, st[o.key]));
  if (p.engrave && st.text.trim()) { next.set('text', st.text.trim()); next.set('font', st.font); }
  history.replaceState(null, '', `?${next}`);
}

form.addEventListener('submit', (e) => e.preventDefault());
form.addEventListener('input', (e) => {
  const { name, value } = e.target;
  if (name === 'piece') { Object.assign(st, defaults(byId(PIECES, value))); paintPanel(); }
  else if (name in piece().dims) { st[name] = Number(value); e.target.nextElementSibling.textContent = `${Number(value)} cm`; }
  else if (name === 'mm') st.mm = Number(value);
  else if (name) st[name] = value; // an option of this piece, the colour, the engraving or its lettering
  if (name !== 'text' && name !== 'font') return update();
  const font = byId(FONTS, st.font); // lettering may still be on its way: draw once it has arrived
  document.fonts.load(`${font.weight} 100px ${font.family.split(',')[0]}`, st.text || 'A').then(update, update);
});

addBtn.addEventListener('click', () => {
  if (added) return;
  const { name, rows } = describe();
  const id = `b-${Date.now().toString(36)}`;
  try {
    localStorage.setItem(BUILDS_KEY, JSON.stringify({ ...readStore(BUILDS_KEY), [id]: { name, spec: rows.map(([key, value]) => `${key}: ${value}`).join('; '), img: snapshot() } }));
    localStorage.setItem(ORDER_KEY, JSON.stringify({ ...readStore(ORDER_KEY), [id]: 1 }));
  } catch {
    note.textContent = "This browser isn't saving your order. Send the design on WhatsApp instead.";
    return;
  }
  added = true;
  paintAdd();
  paintCount();
  note.innerHTML = 'Added to your order. <a href="plexi.html?order=1">Open my order</a>';
});

// ---------- Page chrome: the same header behaviour and WhatsApp links as the store ----------
const header = $('[data-header]');
const menuBtn = $('[data-menu]');
const onScroll = () => header.classList.toggle('is-solid', scrollY > 40);
const setMenu = (open) => {
  header.classList.toggle('is-open', open);
  menuBtn.setAttribute('aria-expanded', open);
  menuBtn.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
};
addEventListener('scroll', onScroll, { passive: true });
onScroll();
menuBtn.addEventListener('click', () => setMenu(!header.classList.contains('is-open')));
$$('#site-nav a').forEach((a) => a.addEventListener('click', () => setMenu(false)));
addEventListener('keydown', (e) => { if (e.key === 'Escape') setMenu(false); });
$$('[data-wa]').forEach((a) => { a.href = waLink(a.dataset.wa); a.target = '_blank'; a.rel = 'noopener'; });

// ---------- Start ----------
try {
  initScene();
} catch {
  renderer = undefined; // no WebGL: the panel, the order and WhatsApp all still work
  stage.classList.add('is-flat');
  $('[data-fallback]').hidden = false;
}
paintRoom();
// the two controls on the stage: where the piece is shown, and whether things stand on it
$$('[data-scene]').forEach((button) => button.addEventListener('click', () => {
  view.scene = button.dataset.scene;
  $$('[data-scene]').forEach((other) => other.setAttribute('aria-pressed', other === button));
  paintRoom();
  build();
}));
$('[data-used]').addEventListener('click', (e) => {
  view.used = !view.used;
  e.currentTarget.setAttribute('aria-checked', view.used);
  build();
});
radios($('[data-pieces]'), 'piece', PIECES, (p) => `<span>${icon(`p-${p.id}`)}${esc(p.name)}</span>`, 'b3-piece');
radios($('[data-colours]'), 'colour', COLOURS, (c) => `<span style="--sw:${c.sw}"></span>`, 'b3-sw');
radios($('[data-fonts]'), 'font', FONTS, (f) => `<span style="font-family:${f.family};font-weight:${f.weight}">${esc(f.name)}</span>`);
$('#b-text').value = st.text;
paintPanel();
paintCount();
update();
if (st.text) document.fonts.ready.then(update); // an engraving from a shared link waits for its lettering
