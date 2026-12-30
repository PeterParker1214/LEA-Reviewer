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
// rim light, rim dark
const METAL = [['#aab3bd','#515b66'], ['#ffc493','#8a441c'], ['#f4f9ff','#6c8299'], ['#fff3a8','#a86f00']];
const COLOR = ['#6b7580', '#c9763f', '#90a9c2', '#e8ae22'];
const grad = ([a, b], i) => '<linearGradient id="bdgR' + i + '" x1="0" y1="0" x2="1" y2="1"><stop stop-color="' + a + '"/><stop offset=".5" stop-color="' + b + '"/><stop offset=".72" stop-color="' + a + '"/><stop offset="1" stop-color="' + b + '"/></linearGradient>';
document.body.insertAdjacentHTML('beforeend', '<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>' + METAL.map(grad).join('') + '</defs></svg>');

document.head.insertAdjacentHTML('beforeend', `<style>
.bdg{position:relative;display:inline-block;flex:none;width:var(--s);height:var(--s);line-height:0;vertical-align:middle;color:#fff}
.bdg>svg{width:100%;height:100%;overflow:visible}
.bdg.l2>svg,.bdg.l3>svg{animation:bdgGlow 2.4s ease-in-out infinite}
.bdg .run{stroke-dasharray:12 88;animation:bdgRun 3s linear infinite}
.bdg .emb{position:absolute;left:50%;top:9%;transform:translate(-50%,-50%);display:grid;place-items:center;width:28%;height:28%;border-radius:24%;background:#14181f;border:1px solid var(--c);font-size:calc(var(--s) * .18)}
.bdg .emb.big{top:50%;width:52%;height:52%;border:0;background:none;font-size:calc(var(--s) * .44)}
.bdg i{position:absolute;left:var(--x);top:var(--y);width:max(2px,5%);height:max(2px,5%);border-radius:50%;background:var(--c);box-shadow:0 0 4px var(--c);animation:bdgRise 2.4s var(--d) ease-out infinite both}
.lea-pin{position:absolute;z-index:2;pointer-events:none;line-height:0}
@keyframes bdgRun{to{stroke-dashoffset:-100}}
@keyframes bdgGlow{0%,100%{filter:drop-shadow(0 0 2px var(--c))}50%{filter:drop-shadow(0 0 7px var(--c))}}
@keyframes bdgRise{0%{opacity:0;transform:translateY(0) scale(.4)}30%{opacity:1}100%{opacity:0;transform:translateY(calc(var(--s) * -.22)) scale(1)}}
@media (prefers-reduced-motion:reduce){.bdg *{animation:none!important}.bdg i,.bdg .run{display:none}}
</style>`);

// particle x, y, delay. None near the bottom-right corner: that stays clear for the online dot.
const BITS = [['2%','70%',0], ['92%','30%',.8], ['18%','90%',1.5], ['-2%','36%',1.1], ['94%','52%',1.9], ['40%','96%',.4],
  ['8%','6%',2.1], ['84%','4%',.2], ['-4%','86%',.6], ['60%','96%',1.7], ['96%','12%',1.3]];
const RING = 'M91 68V19Q91 9 81 9H19Q9 9 9 19V81Q9 91 19 91H68';   // open at the bottom-right

// Square frame, more ornament per level. big = icon in the middle (no avatar inside).
function frameHtml(icon, level = 0, size = 62, big = false) {
  const metal = 'url(#bdgR' + level + ')';
  const gem = (x, y, r, fill) => '<path d="M' + x + ' ' + (y - r) + 'l' + r + ' ' + r + 'l' + -r + ' ' + r + 'l' + -r + ' ' + -r + 'Z" fill="' + fill + '" stroke="#fff" stroke-width="1"/>';
  const jewel = level === 3 ? '#4fd1e8' : metal;
  const half = 'M50 95C43 101 32 100 24 93C33 95 40 93 43 87Q46 93 50 92Z';
  return '<span class="bdg l' + level + '" style="--s:' + size + 'px;--c:' + COLOR[level] + '"><svg viewBox="0 0 100 100" aria-hidden="true">' +
    (big ? '<rect x="9" y="9" width="82" height="82" rx="10" fill="#14181f"/>' : '') +
    '<path d="' + RING + '" fill="none" stroke="' + metal + '" stroke-width="6" stroke-linecap="round"/>' +
    '<path class="run" d="' + RING + '" pathLength="100" fill="none" stroke="#fff" stroke-width="2.5" stroke-linecap="round"/>' +
    gem(91, 68, 4, metal) + gem(68, 91, 4, metal) +
    (level >= 1 ? '<path d="M36 9Q30 1 22 5Q29 7 30 13ZM64 9Q70 1 78 5Q71 7 70 13Z" fill="' + metal + '"/>' : '') +
    (level >= 2 ? '<path d="' + half + '" fill="' + metal + '"/><path d="' + half + '" fill="' + metal + '" transform="matrix(-1 0 0 1 100 0)"/>' + gem(50, 93, 6, jewel) : '') +
    (level === 3 ? ['', 'matrix(-1 0 0 1 100 0)', 'matrix(1 0 0 -1 0 100)'].map(t => '<path d="M2 2Q18 0 26 9Q14 8 11 11Q8 14 9 26Q0 18 2 2Z" fill="' + metal + '" transform="' + t + '"/>').join('') +
      gem(9, 9, 4, jewel) + gem(91, 9, 4, jewel) + gem(9, 91, 4, jewel) : '') +
    '</svg><span class="emb' + (big ? ' big' : '') + '">' + icon + '</span>' +
    BITS.slice(0, [3, 5, 8, 11][level]).map(p => '<i style="--x:' + p[0] + ';--y:' + p[1] + ';--d:' + p[2] + 's"></i>').join('') +
    '</span>';
}
window.frameHtml = frameHtml;
window.badgeHtml = (icon, level, size) => frameHtml(icon, level, size, true);   // shelf and pop-up

if (!window.leaClient) return;
const sb = leaClient();
const pins = {};          // user id and username -> "historian:2", "!" in front when hand-picked
// The database works out everyone's pin (badges-setup.sql), so nobody has to open the app first.
async function sync() {
  const { data: { session } } = await sb.auth.getSession();
  if (!session) return;
  const { data, error } = await sb.rpc('get_badge_pins');
  if (error) { console.warn('Badge pins are off. Run badges-setup.sql in Supabase.', error.message); return; }
  Object.keys(pins).forEach(k => delete pins[k]);
  (data || []).forEach(p => { pins[p.id] = pins[p.username] = p.pin; if (p.id === session.user.id) pins.me = p.pin; });
  decorate();
}

async function equip(id) {   // null goes back to the newest badge
  const { data: { session } } = await sb.auth.getSession();
  const { error } = await sb.from('profiles').update({ pinned_badge: id ? '!' + id + ':1' : null }).eq('id', session.user.id);
  if (error) console.warn('Could not pin badge:', error.message);
  await sync();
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
    const size = face.offsetWidth / .76;   // the picture fills the frame's middle 76%
    if (pin.dataset.v !== value + size) { pin.dataset.v = value + size; pin.innerHTML = frameHtml(badge.icon, +level, size); }
    pin.style.left = face.offsetLeft - size * .12 + 'px';
    pin.style.top = face.offsetTop - size * .12 + 'px';
  });
}

window.LEABadges = { equip, sync, pinned: () => pins.me || '' };

let queued = false;
const later = () => { if (!queued) { queued = true; requestAnimationFrame(() => { queued = false; decorate(); }); } };
new MutationObserver(later).observe(document.body, { childList: true, subtree: true });
addEventListener('resize', later);
sync();
})();
