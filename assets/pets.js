/* Oreo and Paul: own pixels, rigs, icons, motions and lines. Brownie stays in run.html. */
(() => {
const PETS = {"oreo":{"name":"Oreo","ink":{"k":"#241a22","o":"#3b3646","s":"#2a2633","h":"#4d4857","w":"#fbf7f0","p":"#ff8fa8","n":"#120d12","g":"#9be05a","y":"#ff9f2e","t":"#e5607a"},"lines":{"right":["Purr. Correct.","I allow it.","Oreo approves. Barely."],"wrong":["I knocked that answer off the table.","Hiss. Read it again."]}},"paul":{"name":"Paul","ink":{"k":"#241a22","o":"#34303c","s":"#221f28","h":"#4d4857","w":"#fbf7f0","p":"#ff8fa8","n":"#120d12","g":"#7ed957","y":"#ff9f2e","t":"#ff9f2e"},"lines":{"right":["Ice cold. Correct!","Happy feet!","Paul approves."],"wrong":["Slippery one.","Chill. Try the next."]}}};
let id; try { id = localStorage.getItem('leaPet'); } catch (e) {}
const pet = PETS[id];
if (!pet) return;                                   // Brownie
Object.assign(DOG_INK, pet.ink);
const rename = s => s.replace(/Brownie|BROWNIE/g, pet.name).replace(/\bbark\b/g, 'speak');
Object.keys(DOG_SAYS).forEach(k => { DOG_SAYS[k] = DOG_SAYS[k].map(rename).filter(l => !(id === 'oreo' ? /woof|arf|ruff|bone|chew|fetch|sniff|bark/i : /tail|paw|fur|bone|chew|zoom|fetch|woof|arf|ruff|sniff/i).test(l)).concat(pet.lines[k] || []); });

/* ---- sprites are drawn from shapes on Brownie's 32x24 grid; every part gets its own outline ---- */
const oreo = id === 'oreo';
document.documentElement.dataset.pet = id;
const W = 32, H = 24;
const oval = (cx, cy, rx, ry) => (x, y) => ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1;
const box = (x0, y0, w, h) => (x, y) => x > x0 && x < x0 + w && y > y0 && y < y0 + h;
const poly = (...p) => (x, y) => p.reduce((inside, [ax, ay], i) => { const [bx, by] = p[(i + 1) % p.length]; return (ay > y) !== (by > y) && x < ax + (y - ay) * (bx - ax) / (by - ay) ? !inside : inside; }, false);
const stroke = (pts, r) => (x, y) => pts.some(([px, py]) => Math.hypot(x - px, y - py) <= r);
// layers: [colour, shape, outlined = true]
const paint = layers => {
  const a = Array.from({ length: H }, () => Array(W).fill('.'));
  for (const [c, inside, edge = true] of layers) {
    const m = a.map((r, y) => r.map((_, x) => inside(x + .5, y + .5)));
    a.forEach((r, y) => r.forEach((_, x) => {
      if (m[y][x]) r[x] = c;
      else if (edge && (m[y - 1]?.[x] || m[y + 1]?.[x] || m[y][x - 1] || m[y][x + 1])) r[x] = 'k';
    }));
  }
  return a.map(r => r.join(''));
};
const art = layers => pixels(paint(layers));
const g = (c, inner) => '<g class="' + c + '">' + inner + '</g>';
const rect = (cls, fill, d) => '<path class="' + cls + '" fill="' + fill + '" d="' + d + '"/>';
const svg = (view, inner) => '<svg class="pet" viewBox="' + view + '" shape-rendering="crispEdges" aria-hidden="true">' + inner + '</svg>';
const cross = eyes => eyes.map(([x, y]) => '<path stroke="' + (oreo ? '#fbf7f0' : '#120d12') + '" stroke-width=".7" d="M' + x + ' ' + y + 'l2.4 2.4m0-2.4l-2.4 2.4"/>').join('');

/* cat */
// one unbroken curve from the rump; the sway grows toward the tip, so it never splits
const catTail = sway => {
  const pts = Array.from({ length: 40 }, (_, i) => { const t = i / 39; return [8 - 5 * Math.sin(t * 2) + sway * t * t * 3, 14.5 - 12 * t]; });
  return art([['o', stroke(pts, 1.25)], ['w', stroke(pts.slice(34), 1.25), false]]);
};
const catHead = (dx, dy, mood) => {
  const at = f => (x, y) => f(x - dx, y - dy);
  const face = art([
    ['o', at(poly([15.5, 8], [16.5, .8], [22, 5]))], ['o', at(poly([22.5, 5], [28.5, .8], [29.5, 8]))],
    ['p', at(poly([17, 6], [17.4, 2.8], [20, 5])), false], ['p', at(poly([25, 5], [27.6, 2.8], [28, 6])), false],
    ['o', at(oval(22.5, 10, 7.6, 6.2))],
    ['w', at(oval(23, 13.2, 4.4, 2.6)), false], ['w', at(box(22, 5, 2, 8)), false],
    ...(mood ? [] : [['g', at(box(18, 8, 3, 3)), false], ['g', at(box(25, 8, 3, 3)), false],
      ['n', at(box(19, 8, 1, 3)), false], ['n', at(box(26, 8, 1, 3)), false]]),
    ['p', at(box(22, 11, 2, 1)), false], ['n', at(box(22, 13, 2, 1)), false]
  ]);
  const whiskers = '<path stroke="#fbf7f0" stroke-width=".35" fill="none" d="M' + (19 + dx) + ' ' + (12.5 + dy) + 'l-5 -.5m5 1.5l-5 1M' + (27 + dx) + ' ' + (12.5 + dy) + 'l4.8 -.5m-4.8 1.5l4.8 1"/>';
  const lids = mood === 'shut' ? rect('', '#fbf7f0', [18, 25].map(x => 'M' + (x + dx) + ' ' + (9.5 + dy) + 'h3v.7h-3z').join(''))
    : mood ? '' : rect('blink', DOG_INK.o, 'M' + (18 + dx) + ' ' + (8 + dy) + 'h3v3h-3zM' + (25 + dx) + ' ' + (8 + dy) + 'h3v3h-3z');
  return face + whiskers + lids;
};
const catTorso = () => art([['o', oval(13.5, 14, 7.8, 4)], ['w', oval(19, 15, 2.8, 3), false]]);
// a sturdy leg with a wide white paw; dx = stride, up = lifted
const catLeg = (x, dx, up, far) => art([[far ? 's' : 'o', poly([x, 15], [x + 3, 15], [x + 3 + dx, 22 - up], [x + dx, 22 - up])], ['w', box(x + dx, 21 - up, 4, 2), false]]);
const CAT_LEGS = [[10, true], [22, true], [5, false], [17, false]];

/* penguin: upright, belly to the front, both feet flat on the ground */
const foot = (x, up) => art([['y', poly([x + 1, 21 - up], [x + 4, 21 - up], [x + 7, 23 - up], [x, 23 - up])]]);
const flipper = side => art([['s', side < 0 ? poly([10, 11], [11, 14], [6.5, 19], [5.5, 17]) : poly([22, 11], [21, 14], [25.5, 19], [26.5, 17])]]);
const penguinBody = mood => {
  const eyes = mood ? [] : [['n', box(13, 6, 2, 3), false], ['n', box(19, 6, 2, 3), false]];
  return art([
    ['o', (x, y) => oval(16, 7.5, 6.4, 6.4)(x, y) || oval(16, 14.5, 7.4, 7.4)(x, y)],
    ['w', oval(14, 7.5, 3, 3.2), false], ['w', oval(19.2, 7.5, 2.8, 3.2), false], ['w', oval(16.5, 16, 5.2, 5.6), false],
    ...eyes,
    ['y', poly([14.5, 10], [19.5, 10], [17, 13])]
  ]) + (mood === 'shut' ? rect('', '#120d12', 'M13 7h2v.7h-2zM19 7h2v.7h-2z') : mood ? '' : rect('blink', '#fbf7f0', 'M13 6h2v3h-2zM19 6h2v3h-2z'));
};

/* ---- the three poses the app asks for ---- */
const frames = (cls, list) => list.map((f, i) => g(cls + ' tf' + i, f)).join('');
const lying = (mood, tears) => oreo
  ? g('tail', art([['o', stroke(Array.from({ length: 30 }, (_, i) => [2 + i * .35, 21 - 2 * Math.sin(i / 9)]), 1.2)]])) +
    g('sob', art([['o', oval(13, 18.5, 8.5, 4.5)]]) + catHead(0, 7, mood) + art([['w', box(16, 21, 5, 2)], ['w', box(25, 21, 5, 2)]]) + tears)
  : g('sob', foot(8, 0) + foot(17, 0) + flipper(-1) + flipper(1) + penguinBody(mood) + tears);

dogSvg = dead => {
  if (dead) return svg('0 0 32 24', lying('dead', '') + cross(oreo ? [[18.3, 15.3], [25.3, 15.3]] : [[12.8, 6.3], [18.8, 6.3]]));
  if (!oreo) return svg('0 0 32 24', g('ground', [[0, 0], [1, 0], [0, 0], [0, 1]].map(([l, r], i) => g('leg l' + i, foot(8, l) + foot(17, r))).join('')) +
    g('up', g('waddle', flipper(-1) + flipper(1) + penguinBody())));
  // four-frame walk: each leg reaches, plants, pushes back, lifts
  const step = f => CAT_LEGS.map(([x, far], n) => { const p = (f + [0, 2, 1, 3][n]) % 4; return catLeg(x, [1, 0, -1, 0][p], p === 3 ? 1 : 0, far); }).join('');
  return svg('0 0 32 24', g('up', frames('frame', [-1, 0, 1, 0].map(catTail))) + g('ground', [0, 1, 2, 3].map(i => g('leg l' + i, step(i))).join('')) +
    g('up', catTorso() + catHead(0, -1)));
};

dogRig = () => svg('0 -8 32 32', g('rig', oreo
  ? CAT_LEGS.map(([x, far], i) => g('paw p' + i, catLeg(x, 0, 0, far))).join('') +
    g('trunk', frames('frame', [-1, 0, 1, 0].map(catTail)) + catTorso() + g('head', catHead(0, -1)))
  : g('paw p1', foot(8, 0)) + g('paw p3', foot(17, 0)) + g('trunk', g('wing w0', flipper(-1)) + g('wing w1', flipper(1)) + penguinBody())));

dogSad = () => {
  const eyes = oreo ? [[18, 17], [25, 17]] : [[13, 8], [19, 8]];
  const tears = eyes.map(([x, y], n) => [0, 1, 2].map(i => '<path class="cry" style="--i:' + (i + n * .5) + '" fill="#6ec6ff" d="M' + x + ' ' + y + 'h2v2h-2z"/>').join('')).join('');
  return svg('0 -8 32 32', g('puddle', rect('', '#6ec6ff', 'M9 23h14v1h-14z')) + lying('shut', tears));
};

/* pixel icons: same slots, their own pictures */
Object.assign(PIX, oreo ? {
  heart: ['#ff8fa8', '.x...x.|xxx.xxx|xxxxxxx|.xxxxx.|..xxx..|...x...'],
  spark: ['#8fd0ff', 'x..xxx.|xxxxxxx|xxxxxxx|x..xxx.'],
  confetti: ['#ff6b8a', '.xxx.|x.x.x|xx.xx|x.x.x|.xxx.'],
  paw: ['currentColor', '.x.x...|x.x.x..|.......|..xxx..|.xxxxx.|.xx.xx.']
} : {
  heart: ['#ffb066', 'x..xxx.|xxxxxxx|xxxxxxx|x..xxx.'],
  spark: ['#e8f7ff', 'x.x.x|.xxx.|xxxxx|.xxx.|x.x.x'],
  confetti: ['#9fdcff', 'xxxx|x..x|x..x|xxxx'],
  paw: ['currentColor', '...x...|x..x..x|xx.x.xx|.xxxxx.|..xxx..']
});

/* motions: Brownie's walk, jump and party are reused. Nothing mirrors or tips the body over. */
const P = 'html[data-pet=' + id + '] .pet ';
// tail frames are switched by one attribute, so exactly one shows even where CSS animation is turned off
const root = document.documentElement;
root.dataset.tail = 1;
if (!matchMedia('(prefers-reduced-motion: reduce)').matches) { let t = 1; setInterval(() => { root.dataset.tail = ++t % 4; }, 400); }
const css = [
  '.frame{visibility:hidden}',
  '.waddle,' + P + '.wing{transform-box:view-box}', '.waddle{transform-origin:16px 22px}', '.w0{transform-origin:10px 12px}', '.w1{transform-origin:22px 12px}'
].map(r => P + r).join('') + (oreo ? '' :
  '.happy .pet .waddle{animation:petWaddle .35s ease-in-out 4}' +
  '.happy .pet .w0,.dog-end.won .pet .w0{animation:petFlapL .25s ease-in-out infinite alternate}' +
  '.happy .pet .w1,.dog-end.won .pet .w1{animation:petFlapR .25s ease-in-out infinite alternate}') +
  '@keyframes petWaddle{25%{transform:rotate(-6deg)}75%{transform:rotate(6deg)}}' +
  '@keyframes petFlapL{to{transform:rotate(30deg)}}@keyframes petFlapR{to{transform:rotate(-30deg)}}';
document.head.insertAdjacentHTML('beforeend', '<style>' + css + [0, 1, 2, 3].map(i => 'html[data-pet=' + id + '][data-tail="' + i + '"] .pet .tf' + i + '{visibility:visible}').join('') + '</style>');
const track = renderDogTrack; renderDogTrack = () => rename(track());
const end = brownieEnd; brownieEnd = (...a) => rename(end(...a));
})();
