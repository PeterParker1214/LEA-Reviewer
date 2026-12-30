// Drop-in badge pop-up. Usage: <script src="achievements.js"></script> then unlockBadge('historian')
// It only shows the pop-up. Saving, progress checks and lobby posting are yours to wire in.
const BADGES = [
  {
    "id": "historian",
    "icon": "<svg viewBox=\"0 0 24 24\" width=\"1em\" height=\"1em\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.5\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M3 10l9-6 9 6zM5 20h14M7 10v7M12 10v7M17 10v7M3 22h18\"/></svg>",
    "name": "Historian",
    "how": "Master History of Architecture questions (25/50/100)",
    "secret": false,
    "public": true
  },
  {
    "id": "master-builder",
    "icon": "<svg viewBox=\"0 0 24 24\" width=\"1em\" height=\"1em\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.5\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M3 5h18v14H3zM3 12h18M9 5v7M15 12v7\"/></svg>",
    "name": "Master Builder",
    "how": "Master Building Technology questions (25/50/100)",
    "secret": false,
    "public": true
  },
  {
    "id": "city-shaper",
    "icon": "<svg viewBox=\"0 0 24 24\" width=\"1em\" height=\"1em\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.5\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M3 6l6-3 6 3 6-3v15l-6 3-6-3-6 3zM9 3v15M15 6v15\"/></svg>",
    "name": "City Shaper",
    "how": "Master Principles of Planning questions (25/50/100)",
    "secret": false,
    "public": true
  },
  {
    "id": "by-the-book",
    "icon": "<svg viewBox=\"0 0 24 24\" width=\"1em\" height=\"1em\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.5\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M12 6c-2-2-5-2-9-1v14c4-1 7-1 9 1 2-2 5-2 9-1V5c-4-1-7-1-9 1zM12 6v14\"/></svg>",
    "name": "By the Book",
    "how": "Master Professional Practice questions (25/50/100)",
    "secret": false,
    "public": true
  },
  {
    "id": "visionary",
    "icon": "<svg viewBox=\"0 0 24 24\" width=\"1em\" height=\"1em\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.5\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M4 20l1-4L16 5l3 3L8 19zM14 7l3 3\"/></svg>",
    "name": "The Visionary",
    "how": "Master Architectural Design questions (25/50/100)",
    "secret": false,
    "public": true
  },
  {
    "id": "john-wick",
    "icon": "<svg viewBox=\"0 0 24 24\" width=\"1em\" height=\"1em\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.5\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M12 3l8 3v6c0 5-4 8-8 9-4-1-8-4-8-9V6zM8.5 12l2.5 2.5 4.5-5\"/></svg>",
    "name": "John Wick",
    "how": "Keep your dog alive 10 times in a row",
    "secret": false,
    "public": true
  },
  {
    "id": "dog-reaper",
    "icon": "<svg viewBox=\"0 0 24 24\" width=\"1em\" height=\"1em\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.5\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M5 15a8 8 0 1114 0l-2 2v3H7v-3zM10 20v-3M14 20v-3\"/><circle cx=\"9\" cy=\"11\" r=\"1.5\"/><circle cx=\"15\" cy=\"11\" r=\"1.5\"/></svg>",
    "name": "Dog Reaper",
    "how": "Kill your dog 5 times in a row",
    "secret": true,
    "public": false
  },
  {
    "id": "second-chance",
    "icon": "<svg viewBox=\"0 0 24 24\" width=\"1em\" height=\"1em\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.5\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M12 20s-8-5-8-11a4 4 0 018-2 4 4 0 018 2c0 6-8 11-8 11zM12 9v6M9 12h6\"/></svg>",
    "name": "Second Chance",
    "how": "Save the dog right after losing it",
    "secret": false,
    "public": false
  },
  {
    "id": "plate-night",
    "icon": "<svg viewBox=\"0 0 24 24\" width=\"1em\" height=\"1em\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.5\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M20 14A8 8 0 1110 4a7 7 0 0010 10z\"/></svg>",
    "name": "Plate Night",
    "how": "Answer 50 questions after midnight",
    "secret": false,
    "public": true
  },
  {
    "id": "site-regular",
    "icon": "<svg viewBox=\"0 0 24 24\" width=\"1em\" height=\"1em\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.5\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M4 6h16v14H4zM4 10h16M8 3v4M16 3v4M9 15l2 2 4-4\"/></svg>",
    "name": "Site Regular",
    "how": "Study 7 days straight",
    "secret": false,
    "public": true
  },
  {
    "id": "perfect-plumb",
    "icon": "<svg viewBox=\"0 0 24 24\" width=\"1em\" height=\"1em\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.5\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><circle cx=\"12\" cy=\"12\" r=\"9\"/><circle cx=\"12\" cy=\"12\" r=\"5\"/><circle cx=\"12\" cy=\"12\" r=\"1\"/></svg>",
    "name": "Perfect Plumb",
    "how": "Score 100% on a module",
    "secret": false,
    "public": true
  },
  {
    "id": "retrofit",
    "icon": "<svg viewBox=\"0 0 24 24\" width=\"1em\" height=\"1em\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.5\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M14 6a4 4 0 005 5l-9 9-4-4 9-9zM14 6a4 4 0 015-3l-3 3 2 2 3-3\"/></svg>",
    "name": "Retrofit",
    "how": "Master a question you missed 3 times",
    "secret": false,
    "public": false
  },
  {
    "id": "fast-track",
    "icon": "<svg viewBox=\"0 0 24 24\" width=\"1em\" height=\"1em\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.5\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M13 2L4 14h7l-1 8 10-13h-7z\"/></svg>",
    "name": "Fast-Track",
    "how": "Finish a module in record time with at least 80%",
    "secret": false,
    "public": true
  },
  {
    "id": "3am-architect",
    "icon": "<svg viewBox=\"0 0 24 24\" width=\"1em\" height=\"1em\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.5\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><circle cx=\"12\" cy=\"12\" r=\"9\"/><path d=\"M12 7v5h4\"/></svg>",
    "name": "3AM Architect",
    "how": "Score 90% or higher at 3 AM",
    "secret": true,
    "public": true
  },
  {
    "id": "change-order",
    "icon": "<svg viewBox=\"0 0 24 24\" width=\"1em\" height=\"1em\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.5\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M4 8h15l-4-4M20 16H5l4 4\"/></svg>",
    "name": "Change Order",
    "how": "Switch your answer and get it right",
    "secret": true,
    "public": true
  },
  {
    "id": "back-from-dead",
    "icon": "<svg viewBox=\"0 0 24 24\" width=\"1em\" height=\"1em\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.5\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M4 12a8 8 0 108-8 8 8 0 00-6 3M5 3v4h4\"/></svg>",
    "name": "Back from the Dead",
    "how": "Pass a module you failed 3 times",
    "secret": true,
    "public": false
  },
  {
    "id": "national-artist",
    "icon": "<svg viewBox=\"0 0 24 24\" width=\"1em\" height=\"1em\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.5\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M4 18L3 7l5 4 4-7 4 7 5-4-1 11zM4 21h16\"/></svg>",
    "name": "National Artist",
    "how": "Master every module",
    "secret": true,
    "public": true
  }
];

(() => {
document.head.insertAdjacentHTML('beforeend', `<style>#ach{position:fixed;inset:0;z-index:999;display:none;place-items:center;background:rgba(6,18,34,.82);overflow:hidden}
#ach.on{display:grid}
#ach .rays{position:absolute;width:200vmax;height:200vmax;left:calc(50% - 100vmax);top:calc(50% - 100vmax);
  background:repeating-conic-gradient(rgba(255,211,92,.28) 0 7deg,transparent 7deg 18deg);
  -webkit-mask:radial-gradient(#000 5%,transparent 45%);mask:radial-gradient(#000 5%,transparent 45%);
  animation:spin 18s linear infinite}
#ach .box{position:relative;width:min(92vw,max(50vw,340px));min-height:50vh;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:10px;text-align:center;color:#fff;animation:pop .6s cubic-bezier(.2,1.6,.4,1) both}
.medal{color:#12304f;width:min(26vh,200px);aspect-ratio:1;border-radius:50%;display:grid;place-items:center;font-size:min(12vh,90px);
  background:radial-gradient(circle at 35% 30%,#fff3b8,#f4b81f 60%,#a96f00);border:6px double #fff6cf;box-shadow:0 0 50px #ffd35c}
#ach h2{margin:8px 0 0;font-size:clamp(28px,5vw,48px);color:#ffd35c}
#ach p{margin:0}
#ach button{margin-top:10px;padding:10px 28px;border:0;border-radius:8px;background:#ffd35c;color:#12304f;font-weight:bold}
@keyframes spin{to{transform:rotate(360deg)}}
@keyframes pop{from{transform:scale(.2);opacity:0}}
@media (prefers-reduced-motion:reduce){#ach .rays,#ach .box{animation:none}}</style>`);
document.body.insertAdjacentHTML('beforeend', `<div id="ach" role="dialog" aria-modal="true" aria-labelledby="achName"><div class="rays"></div><div class="box"><div class="medal" id="achIcon"></div><h2 id="achName"></h2><p id="achDesc"></p><button id="achOk">Claim badge</button></div></div>`);
const $ = id => document.getElementById(id);
const close = () => $('ach').classList.remove('on');
$('achOk').onclick = close;
addEventListener('keydown', e => { if (e.key === 'Escape') close(); });
let audio;
function fanfare(){
  audio = audio || new (window.AudioContext || window.webkitAudioContext)();
  audio.resume();
  const t = audio.currentTime;
  // trumpet: G C E G (short, short, short, long)
  [[392,0,.14],[523,.16,.14],[659,.32,.14],[784,.48,.8]].forEach(([f,at,len])=>{
    const o=audio.createOscillator(), g=audio.createGain(), lp=audio.createBiquadFilter();
    o.type='sawtooth'; o.frequency.value=f; lp.type='lowpass'; lp.frequency.value=2200;
    g.gain.setValueAtTime(0,t+at);
    g.gain.linearRampToValueAtTime(.18,t+at+.03);
    g.gain.setValueAtTime(.18,t+at+len-.05);
    g.gain.linearRampToValueAtTime(0,t+at+len);
    o.connect(lp).connect(g).connect(audio.destination);
    o.start(t+at); o.stop(t+at+len);
  });
  // applause: many tiny noise bursts
  const buf=audio.createBuffer(1,audio.sampleRate*.04,audio.sampleRate), d=buf.getChannelData(0);
  for(let i=0;i<d.length;i++) d[i]=(Math.random()*2-1)*Math.pow(1-i/d.length,3);
  for(let i=0;i<160;i++){
    const s=audio.createBufferSource(), g=audio.createGain(), bp=audio.createBiquadFilter();
    s.buffer=buf; bp.type='bandpass'; bp.frequency.value=900+Math.random()*1500;
    g.gain.value=.12+Math.random()*.2;
    s.connect(bp).connect(g).connect(audio.destination);
    s.start(t+.5+Math.random()*2);
  }
}
window.unlockBadge = (id, level = 1) => {
  const b = BADGES.find(x => x.id === id);
  if (!b) return;
  $('achIcon').className = ''; $('achIcon').innerHTML = badgeHtml(b.icon, level, 150); $('achName').textContent = b.name; $('achDesc').textContent = b.how;
  $('ach').classList.add('on'); $('achOk').focus(); fanfare();
  return b;
};
// Returns the lobby text, or null if the badge is private or the user chose "hide me"
window.lobbyMessage = (user, b, hidden) => b.public && !hidden ? `${user} unlocked ${b.name}!` : null;
})();

// ---- Levels and the pinned profile badge ----
(() => {
const SUBJECTS = { 'historian':'history', 'master-builder':'building-technology',
  'city-shaper':'theory-of-architecture-and-planning', 'by-the-book':'professional-practice',
  'visionary':'architectural-design' };
// rim light, rim dark, face light, face dark
const METAL = [['#aab3bd','#515b66','#5d6772','#333b45'], ['#ffc493','#8a441c','#c9763f','#6e3414'],
  ['#f4f9ff','#6c8299','#90a9c2','#465b73'], ['#fff3a8','#a86f00','#e8ae22','#8a5800']];
const HEX = 'M50 8 93 32V84L50 108 7 84V32Z';
const grad = (id, a, b) => '<linearGradient id="' + id + '" x1="0" y1="0" x2="1" y2="1"><stop stop-color="' + a + '"/><stop offset=".5" stop-color="' + b + '"/><stop offset=".72" stop-color="' + a + '"/><stop offset="1" stop-color="' + b + '"/></linearGradient>';

document.body.insertAdjacentHTML('beforeend', '<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>' +
  METAL.map((m, i) => grad('bdgR' + i, m[0], m[1]) + grad('bdgF' + i, m[2], m[3])).join('') + '</defs></svg>');

document.head.insertAdjacentHTML('beforeend', `<style>
.bdg{position:relative;display:inline-block;flex:none;width:var(--s);height:calc(var(--s) * 1.12);color:#fff;vertical-align:middle;line-height:0}
.bdg>svg{width:100%;height:100%;overflow:visible}
.bdg .ic{position:absolute;left:0;right:0;top:52%;transform:translateY(-50%);display:flex;justify-content:center;font-size:calc(var(--s) * .42);filter:drop-shadow(0 2px 1px #0008)}
.bdg .sheen{position:absolute;inset:7% 7% 4%;clip-path:polygon(50% 0,100% 25%,100% 75%,50% 100%,0 75%,0 25%);overflow:hidden}
.bdg .sheen::after{content:"";position:absolute;top:-20%;bottom:-20%;width:30%;left:-60%;transform:skewX(-20deg);background:linear-gradient(90deg,#fff0,#fff9,#fff0);animation:bdgSheen 3.5s ease-in-out infinite}
.bdg.l2>svg,.bdg.l3>svg{animation:bdgGlow 2.4s ease-in-out infinite}
.bdg.l2{--glow:#bcd8f5}.bdg.l3{--glow:#ffd24a}
.bdg .spark{position:absolute;width:calc(var(--s) * .13);height:calc(var(--s) * .13);left:var(--x);top:var(--y);background:var(--glow);clip-path:polygon(50% 0,62% 38%,100% 50%,62% 62%,50% 100%,38% 62%,0 50%,38% 38%);animation:bdgSpark 2s var(--d) ease-in-out infinite both}
@keyframes bdgSheen{0%,55%{left:-60%}90%,100%{left:140%}}
@keyframes bdgGlow{0%,100%{filter:drop-shadow(0 0 2px var(--glow))}50%{filter:drop-shadow(0 0 8px var(--glow))}}
@keyframes bdgSpark{0%,100%{opacity:0;transform:scale(.2)}50%{opacity:1;transform:translateY(-6px) scale(1) rotate(45deg)}}
.lea-pin{position:absolute;z-index:2;pointer-events:none;line-height:0}
@media (prefers-reduced-motion:reduce){.bdg *,.bdg *::after{animation:none!important}.bdg .spark,.bdg .sheen{display:none}}
</style>`);

const SPARKS = [['2%','18%',0], ['84%','10%',.5], ['90%','62%',1.1], ['0%','70%',1.5], ['46%','-4%',.8]];
window.badgeHtml = (icon, level = 0, size = 62) => {
  const dots = [[50,15],[86,35],[86,81],[50,101],[14,81],[14,35]];
  // every level fills the same box; higher ones add ornament, not size
  return '<span class="bdg l' + level + '" style="--s:' + size + 'px"><svg viewBox="0 0 100 112" aria-hidden="true">' +
    '<path d="' + HEX + '" fill="url(#bdgR' + level + ')" stroke="url(#bdgR' + level + ')" stroke-width="7" stroke-linejoin="round"/>' +
    '<path d="M50 19 83 38V78L50 97 17 78V38Z" fill="url(#bdgF' + level + ')" stroke="#0006" stroke-width="2"/>' +
    '<path d="M50 23 79 40V54Q50 44 21 54V40Z" fill="#fff" opacity=".16"/>' +
    (level ? dots.map(d => '<circle cx="' + d[0] + '" cy="' + d[1] + '" r="2.4" fill="#fff" opacity=".85"/>').join('') : '') +
    (level >= 2 ? '<path d="M27 69q3 15 19 20M73 69q-3 15-19 20M28 75l-6 1M33 82l-6 3M40 87l-3 6M72 75l6 1M67 82l6 3M60 87l3 6" fill="none" stroke="#fff" stroke-width="2.2" stroke-linecap="round" opacity=".7"/>' : '') +
    (level === 3 ? '<path d="M31 25 28 4 41 13 50 0 59 13 72 4 69 25Z" fill="url(#bdgR3)" stroke="#6b4500" stroke-width="2" stroke-linejoin="round"/><circle cx="50" cy="16" r="3.5" fill="#e2604a"/>' : '') +
    '</svg><span class="ic">' + icon + '</span>' +
    (level ? '<span class="sheen"></span>' : '') +
    (level >= 2 && size > 30 ? SPARKS.slice(0, level === 3 ? 5 : 2).map(p => '<i class="spark" style="--x:' + p[0] + ';--y:' + p[1] + ';--d:' + p[2] + 's"></i>').join('') : '') +
    '</span>';
};

if (!window.leaClient) return;
const sb = leaClient();
const pins = {};          // user id and username -> "historian:2", "!" in front when hand-picked
let me = null;

async function sync(choice) {   // choice: badge id to equip, null for automatic, undefined to keep
  const { data: { session } } = await sb.auth.getSession();
  if (!session) return;
  const uid = session.user.id;
  const [prog, mine] = await Promise.all([
    sb.from('progress').select('data').eq('user_id', uid).maybeSingle(),
    sb.from('profiles').select('username, pinned_badge').eq('id', uid).maybeSingle()]);
  if (prog.error || mine.error || !mine.data) return;   // e.g. badges-setup.sql not run yet
  const all = (prog.data && prog.data.data) || {};
  const got = Object.entries(SUBJECTS).map(([id, s]) => {
    const n = Object.values(all[s] || {}).reduce((t, m) => t + (m.mastered || []).length, 0);
    return { id, n, level: [25, 50, 100].filter(t => n >= t).length };
  }).filter(x => x.level).sort((a, b) => b.level - a.level || b.n - a.n);
  const old = mine.data.pinned_badge || '';
  if (choice === undefined && old[0] === '!') choice = old.slice(1).split(':')[0];
  const picked = got.find(x => x.id === choice);
  const best = picked || got[0];
  // ponytail: written by the browser, so it can be faked. Cosmetic only; compute in SQL if that matters.
  const value = best ? (picked ? '!' : '') + best.id + ':' + best.level : null;
  if (value !== (mine.data.pinned_badge || null)) {
    const r = await sb.from('profiles').update({ pinned_badge: value }).eq('id', uid);
    if (r.error) return;
  }
  me = uid;
  pins[uid] = pins[mine.data.username] = pins.me = value;
  decorate();
}

function decorate() {
  document.querySelectorAll('.lb-face, .rv-face, #pfAvatar, #openAccountBtn, .face').forEach(face => {
    const row = face.closest('.lb-row, .lb-step, .rv-side');
    let key = 'me';
    if (row) {
      const name = row.querySelector('.who, .rv-name');
      key = name ? name.textContent.replace(' (you)', '') : '';
      if (key === 'You') key = 'me';
    } else if (face.classList.contains('face')) key = new URLSearchParams(location.search).get('u');
    const value = pins[key] || '';
    const box = face.parentElement;
    let pin = box.querySelector(':scope > .lea-pin');
    const [id, level] = value.replace('!', '').split(':');
    const badge = BADGES.find(b => b.id === id);
    if (!badge || !face.offsetWidth) { if (pin) pin.remove(); return; }
    if (!pin) {
      pin = document.createElement('span'); pin.className = 'lea-pin';
      if (getComputedStyle(box).position === 'static') box.style.position = 'relative';
      box.appendChild(pin);
    }
    const size = Math.max(18, Math.round(face.offsetWidth * .42));
    if (pin.dataset.v !== value + size) { pin.dataset.v = value + size; pin.innerHTML = badgeHtml(badge.icon, +level, size); pin.title = badge.name; }
    pin.style.left = face.offsetLeft + face.offsetWidth - size * .7 + 'px';
    pin.style.top = face.offsetTop + face.offsetHeight - size * .8 + 'px';
  });
}

window.LEABadges = { equip: id => sync(id), sync, pinned: () => pins.me || '' };

let queued = false;
const later = () => { if (!queued) { queued = true; requestAnimationFrame(() => { queued = false; decorate(); }); } };
new MutationObserver(later).observe(document.body, { childList: true, subtree: true });
addEventListener('resize', later);
sb.from('profiles').select('id, username, pinned_badge').then(r => {
  (r.data || []).forEach(p => { pins[p.id] = pins[p.username] = p.pinned_badge; });
  sync();
});
})();
