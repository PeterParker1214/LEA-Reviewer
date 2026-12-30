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

// ---- Badges the shelf can work out from saved progress. count() gets every module's record. ----
(() => {
const svg = d => '<svg viewBox="0 0 24 24" width="1em" height="1em" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="' + d + '"/></svg>';
const got = m => (m.mastered || []).length;
const scored = (m, min) => m.bestTotal >= 10 && m.bestCorrect / m.bestTotal >= min;   // 10+ items, so tiny runs don't count
const add = (id, name, how, d, tiers, count) =>
  BADGES.push({ id, name, how, icon: svg(d), tiers, count, secret: false, public: true });

add('cornerstone', 'Cornerstone', 'Master questions in any subject (100/500/1000)', 'M3 8h18v10H3zM3 13h18M12 8v5M8 13v5M16 13v5',
  [100, 500, 1000], mods => mods.reduce((t, m) => t + got(m), 0));
add('punch-list', 'Punch List', 'Score 80% or higher on modules (3/10/25)', 'M5 4h14v17H5zM9 4V2h6v2M8 11l2 2 4-4M8 17h8',
  [3, 10, 25], mods => mods.filter(m => scored(m, .8)).length);
add('well-rounded', 'Well-Rounded', 'Master 25 questions in several subjects (3/5/8)', 'M12 3a9 9 0 100 18 9 9 0 000-18zM12 3v18M3 12h18',
  [3, 5, 8], (mods, subjects) => subjects.filter(s => s.reduce((t, m) => t + got(m), 0) >= 25).length);
add('second-coat', 'Second Coat', 'Finish quiz runs (10/50/150)', 'M4 4h13v6H4zM17 7h3v6h-8v3M11 16h2v5h-2z',
  [10, 50, 150], mods => mods.reduce((t, m) => t + (m.attempts || 0), 0));

add('surveyor', 'Surveyor', 'Try different modules (5/25/75)', 'M12 3v4M12 7l-6 14M12 7l6 14M8 16h8',
  [5, 25, 75], mods => mods.filter(m => got(m) || m.attempts).length);
add('deep-dive', 'Deep Dive', 'Master questions in one module (50/150/300)', 'M12 3v16M6 13l6 6 6-6M4 22h16',
  [50, 150, 300], mods => Math.max(0, ...mods.map(got)));
add('long-haul', 'Long Haul', 'Finish a 100+ item run in modules (1/5/15)', 'M2 7h12v10H2zM14 10h4l4 4v3h-8M6 17v2M18 17v2',
  [1, 5, 15], mods => mods.filter(m => m.bestTotal >= 100).length);
add('heavy-load', 'Heavy Load', 'Master 200 questions in several subjects (1/3/5)', 'M3 9h3v6H3zM18 9h3v6h-3zM6 12h12',
  [1, 3, 5], (mods, subjects) => subjects.filter(s => s.reduce((t, m) => t + got(m), 0) >= 200).length);

add('honor-roll', 'Honor Roll', 'Score 90% or higher on modules (3/10/25)', 'M12 3a6 6 0 110 12 6 6 0 010-12zM8 14l-2 7 6-3 6 3-2-7',
  [3, 10, 25], mods => mods.filter(m => scored(m, .9)).length);
add('sharp-eye', 'Sharp Eye', 'Correct answers across your best runs (100/500/2000)', 'M2 12q10-12 20 0-10 12-20 0zM12 9a3 3 0 100 6 3 3 0 000-6z',
  [100, 500, 2000], mods => mods.reduce((t, m) => t + (m.bestCorrect || 0), 0));
add('specialist', 'Specialist', 'Master questions in one subject (250/750/1500)', 'M12 3l3 6 6 1-4.500 4 1 6-5.500-3-5.500 3 1-6L3 10l6-1z',
  [250, 750, 1500], (mods, subjects) => Math.max(0, ...subjects.map(s => s.reduce((t, m) => t + got(m), 0))));
add('second-look', 'Second Look', 'Run the same module 3 times (3/10/25 modules)', 'M10 4a6 6 0 110 12 6 6 0 010-12zM15 15l5 5',
  [3, 10, 25], mods => mods.filter(m => m.attempts >= 3).length);
add('grand-tour', 'Grand Tour', 'Try different subjects (3/7/12)', 'M3 20l6-14 4 9 3-5 5 10z',
  [3, 7, 12], (mods, subjects) => subjects.filter(s => s.some(m => got(m) || m.attempts)).length);

// hard ones
add('titan', 'Titan', 'Master questions in total (20000/30000/40000)', 'M3 21L12 3l9 18zM8 13h8',
  [20000, 30000, 40000], mods => mods.reduce((t, m) => t + got(m), 0));
add('thousand-club', 'Thousand Club', 'Master 1000 questions in several subjects (6/8/11)', 'M4 20V10M9 20V4M15 20v-8M20 20V7',
  [6, 8, 11], (mods, subjects) => subjects.filter(s => s.reduce((t, m) => t + got(m), 0) >= 1000).length);
add('flawless', 'Flawless', 'Score 100% on 100+ item runs (3/10/25 modules)', 'M6 3h12l4 6-10 12L2 9zM2 9h20',
  [3, 10, 25], mods => mods.filter(m => m.bestTotal >= 100 && m.bestCorrect >= m.bestTotal).length);
add('summa', 'Summa Cum Laude', 'Score 95% or higher on 50+ item runs (25/50/100 modules)', 'M2 9l10-5 10 5-10 5zM6 11v6q6 4 12 0v-6',
  [25, 50, 100], mods => mods.filter(m => m.bestTotal >= 50 && m.bestCorrect / m.bestTotal >= .95).length);
add('iron-will', 'Iron Will', 'Finish quiz runs (300/600/1000)', 'M12 2s7 6 7 12a7 7 0 11-14 0c0-3 2-5 2-5s1 3 3 3c0-4 2-10 2-10z',
  [300, 600, 1000], mods => mods.reduce((t, m) => t + (m.attempts || 0), 0));

add('first-try', 'One Take', 'Score 100% on your first run of a module (1/10/25 modules)', 'M12 3a9 9 0 100 18 9 9 0 000-18zM10 9l3-2v10',
  [1, 10, 25], mods => mods.filter(m => m.aced).length);

Object.assign(BADGES.find(b => b.id === 'perfect-plumb'), {
  how: 'Score 100% on modules (1/5/10)', tiers: [1, 5, 10], count: mods => mods.filter(m => scored(m, 1)).length });
})();

(() => {
document.head.insertAdjacentHTML('beforeend', `<style>#ach{position:fixed;inset:0;z-index:999;display:none;place-items:center;background:rgba(6,18,34,.82);overflow:hidden}
#ach.on{display:grid}
#ach .rays{position:absolute;width:200vmax;height:200vmax;left:calc(50% - 100vmax);top:calc(50% - 100vmax);
  background:repeating-conic-gradient(rgba(255,211,92,.28) 0 7deg,transparent 7deg 18deg);
  -webkit-mask:radial-gradient(#000 5%,transparent 45%);mask:radial-gradient(#000 5%,transparent 45%);
  animation:spin 18s linear infinite}
#ach .box{position:relative;width:min(92vw,max(50vw,340px));min-height:50vh;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:10px;text-align:center;color:#fff;animation:pop .6s cubic-bezier(.2,1.6,.4,1) both}
#ach h2{margin:8px 0 0;font-size:calc(clamp(28px,5vw,48px) * var(--ts,1));color:#ffd35c}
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
// Each badge has its own look: [light, dark, corner ornament, particle shape]. Level adds trim, gems and particles.
// Ornaments are drawn for the top-left corner and mirrored to the other three.
const CORNER = {
  column: 'M0 0H27V6H10Q16 8 13 14Q8 17 7 9H6V27H0Z',
  brick: 'M0 0H24V8H0ZM0 10H11V18H0ZM0 20H8V28H0Z',
  leaf: 'M2 2Q22 -3 29 10Q15 15 10 10Q15 15 10 29Q-3 22 2 2Z',
  ribbon: 'M0 0H27L20 8H8V20L0 27Z',
  star: 'M9 -4L13 5L22 9L13 13L9 22L5 13L-4 9L5 5Z',
  gem: 'M9 -3L21 9L9 21L-3 9Z',
  heart: 'M9 21C-10 8 0 -7 9 3C18 -7 28 8 9 21Z',
  bolt: 'M0 0H29L15 7H22L9 15L10 9L0 29Z',
  crown: 'M0 0L13 7L28 0L22 11H11V22L0 28L7 13Z',
  moon: 'M18 0A11 11 0 1 0 18 20A14 14 0 0 1 18 0Z',
  ring: 'M9 -2a11 11 0 1 1 0 22a11 11 0 1 1 0-22ZM9 4a5 5 0 1 0 0 10a5 5 0 1 0 0-10Z'
};
const BIT = { dot: 'circle(50%)', square: 'inset(0)', star: 'polygon(50% 0,62% 38%,100% 50%,62% 62%,50% 100%,38% 62%,0 50%,38% 38%)',
  gem: 'polygon(50% 0,100% 50%,50% 100%,0 50%)', leaf: 'ellipse(32% 50%)', bolt: 'polygon(55% 0,15% 58%,45% 58%,35% 100%,85% 40%,55% 40%)' };
const LOOK = {
  'historian': ['#f3dfb0','#8a6a32','column','dot'],        'master-builder': ['#ffa45c','#9c3f16','brick','square'],
  'city-shaper': ['#8ff0a4','#1d7a46','leaf','leaf'],       'by-the-book': ['#ff8d8d','#8f1f33','ribbon','square'],
  'visionary': ['#d9a8ff','#6427b5','star','star'],         'john-wick': ['#c9d3e0','#2f3b4f','gem','bolt'],
  'dog-reaper': ['#b7ff5a','#2d3a12','ring','dot'],         'second-chance': ['#ffa9c9','#b52d6b','heart','dot'],
  'plate-night': ['#9fb8ff','#27337a','moon','star'],       'site-regular': ['#7ff0e0','#0f6f70','brick','dot'],
  'perfect-plumb': ['#ffffff','#2f9bd6','ring','gem'],      'retrofit': ['#ffd9a0','#6b7280','ribbon','gem'],
  'fast-track': ['#fff36b','#d96a00','bolt','bolt'],        '3am-architect': ['#8fe3ff','#3a2f8f','moon','dot'],
  'change-order': ['#ffb26b','#c2367a','gem','square'],     'back-from-dead': ['#d6ffd0','#4b2a66','leaf','star'],
  'national-artist': ['#fff3a8','#a86f00','crown','star'],  'cornerstone': ['#d8c3a5','#5f5246','column','square'],
  'punch-list': ['#a5f3fc','#1d4ed8','ribbon','star'],      'well-rounded': ['#f9a8f0','#0e9aa7','ring','dot'],
  'second-coat': ['#ff9f9f','#e0523a','heart','leaf'],
  'surveyor': ['#c8f169','#4d7c0f','crown','gem'],         'deep-dive': ['#5eead4','#134e8a','moon','dot'],
  'long-haul': ['#fdba74','#7c2d12','bolt','square'],      'heavy-load': ['#cbd5e1','#334155','brick','gem'],
  'honor-roll': ['#fde68a','#b45309','ribbon','star'],     'sharp-eye': ['#67e8f9','#0e7490','ring','gem'],
  'specialist': ['#f0abfc','#86198f','gem','star'],         'second-look': ['#bef264','#365314','leaf','dot'],
  'grand-tour': ['#93c5fd','#1e3a8a','column','bolt'],
  'titan': ['#fecaca','#7f1d1d','crown','bolt'],           'thousand-club': ['#e9d5ff','#4c1d95','column','gem'],
  'flawless': ['#e0f7ff','#0891b2','gem','gem'],           'summa': ['#fef08a','#854d0e','leaf','star'],
  'iron-will': ['#fca5a5','#44403c','bolt','square'],
  'first-try': ['#ffffff','#be123c','star','star'],
  locked: ['#aab3bd','#515b66','gem','dot']
};
const grad = ([id, [a, b]]) => '<linearGradient id="bdg-' + id + '" x1="0" y1="0" x2="1" y2="1"><stop stop-color="' + a + '"/><stop offset=".5" stop-color="' + b + '"/><stop offset=".72" stop-color="' + a + '"/><stop offset="1" stop-color="' + b + '"/></linearGradient>';
document.body.insertAdjacentHTML('beforeend', '<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>' + Object.entries(LOOK).map(grad).join('') + '</defs></svg>');

document.head.insertAdjacentHTML('beforeend', `<style>
.bdg{position:relative;display:inline-block;flex:none;width:var(--s);height:var(--s);line-height:0;vertical-align:middle;color:#fff}
.bdg>svg{width:100%;height:100%;overflow:visible}
.bdg.l2>svg,.bdg.l3>svg{animation:bdgGlow 2.4s ease-in-out infinite}
.bdg .run{stroke-dasharray:12 88;animation:bdgRun 3s linear infinite}
.bdg .emb{position:absolute;left:50%;top:5%;transform:translate(-50%,-50%);display:grid;place-items:center;width:26%;height:26%;border-radius:24%;background:#14181f;border:1px solid var(--c);font-size:calc(calc(var(--s) * .17) * var(--ts,1))}
.bdg .emb.big{top:50%;width:52%;height:52%;border:0;background:none;font-size:calc(calc(var(--s) * .44) * var(--ts,1))}
.bdg i{position:absolute;left:var(--x);top:var(--y);width:max(3px,7%);height:max(3px,7%);background:var(--c);animation:bdgRise 2.4s var(--d) ease-out infinite both}
.bdg.l0{filter:grayscale(1);opacity:.45}
.bdg.l0 *{animation:none}
.bdg.l0 .run{display:none}
.bdg.calm>svg{animation:none}
.bdg.calm .run{display:none}
.lea-pin{position:absolute;z-index:2;pointer-events:none;line-height:0}
.lea-face img{border-radius:inherit}
.lb-step .lb-face.lea-face{margin-bottom:10px}
@keyframes bdgRun{to{stroke-dashoffset:-100}}
@keyframes bdgGlow{0%,100%{filter:drop-shadow(0 0 1px var(--c))}50%{filter:drop-shadow(0 0 4px var(--c))}}
@keyframes bdgRise{0%{opacity:0;transform:translateY(0) scale(.4)}30%{opacity:1}100%{opacity:0;transform:translateY(calc(var(--s) * -.22)) scale(1)}}
@media (prefers-reduced-motion:reduce){.bdg *{animation:none!important}.bdg i,.bdg .run{display:none}}
</style>`);

// particle x, y, delay. Kept off the bottom edge so they never cross the name.
const BITS = [['-3%','62%',0], ['94%','34%',.8], ['10%','4%',1.5], ['-4%','30%',1.1], ['95%','66%',1.9], ['80%','0%',.4],
  ['28%','-5%',2.1], ['66%','-6%',.2], ['-2%','80%',.6], ['93%','82%',1.7], ['96%','10%',1.3]];
const MIRROR = ['translate(0 0)', 'matrix(-1 0 0 1 100 0)', 'matrix(1 0 0 -1 0 100)', 'matrix(-1 0 0 -1 100 100)'];
const TRIM = ['#6b7580', '#ff9d5c', '#e8f4ff', '#ffd24a'];   // level: locked, bronze, silver, gold

// big = icon in the middle (shelf and pop-up, no avatar inside)
function frameHtml(id, icon, level = 0, size = 62, big = false) {
  const key = level && LOOK[id] ? id : 'locked';
  const [light, , corner, bit] = LOOK[key], metal = 'url(#bdg-' + key + ')', trim = TRIM[level];
  const gem = (x, y, r) => '<path d="M' + x + ' ' + (y - r) + 'l' + r + ' ' + r + 'l' + -r + ' ' + r + 'l' + -r + ' ' + -r + 'Z" fill="' + light + '" stroke="' + trim + '" stroke-width="1.5"/>';
  return '<span class="bdg l' + level + (size < 80 ? ' calm' : '') + '" style="--s:' + size + 'px;--c:' + light + '"><svg viewBox="0 0 100 100" aria-hidden="true">' +
    (big ? '<rect x="5" y="5" width="90" height="90" rx="10" fill="#14181f"/>' : '') +
    '<rect x="5" y="5" width="90" height="90" rx="9" fill="none" stroke="' + metal + '" stroke-width="7"/>' +
    '<rect x="8.5" y="8.5" width="83" height="83" rx="6" fill="none" stroke="' + trim + '" stroke-width="1.5"/>' +
    '<rect class="run" x="5" y="5" width="90" height="90" rx="9" pathLength="100" fill="none" stroke="#fff" stroke-width="2.5" stroke-linecap="round"/>' +
    MIRROR.map(t => '<g transform="' + t + '"><path d="' + CORNER[corner] + '" transform="scale(' + (level === 3 ? .95 : .75) + ')" fill="' + metal + '" fill-rule="evenodd" stroke="' + trim + '" stroke-width="1.5"/></g>').join('') +
    (level >= 2 ? '<path d="M50 99Q40 100 30 95H70Q60 100 50 99Z" fill="' + metal + '"/>' + gem(50, 94, 6) : '') +
    (level === 3 ? gem(5, 50, 5) + gem(95, 50, 5) : '') +
    '</svg><span class="emb' + (big ? ' big' : '') + '">' + icon + '</span>' +
    BITS.slice(0, size < 50 ? 0 : [0, 4, 7, 11][level]).map(p => '<i style="clip-path:' + BIT[bit] + ';--x:' + p[0] + ';--y:' + p[1] + ';--d:' + p[2] + 's"></i>').join('') +
    '</span>';
}
window.frameHtml = frameHtml;
window.badgeHtml = (icon, level, size) => frameHtml((BADGES.find(b => b.icon === icon) || {}).id, icon, level, size, true);

if (!window.leaClient) return;
const sb = leaClient();
const pins = {};          // user id and username -> "historian:2", "!" in front when hand-picked
// The database works out everyone's pin (badges-setup.sql), so nobody has to open the app first.
async function sync(fresh) {
  const { data: { session } } = await sb.auth.getSession();
  if (!session) return;
  const key = 'lea_pins_' + session.user.id;
  let data;
  try { const c = JSON.parse(sessionStorage.getItem(key)); if (!fresh && Date.now() - c.at < 3e5) data = c.data; } catch (e) {}
  if (!data) {
    const r = await sb.rpc('get_badge_pins');
    if (r.error) { console.warn('Badge pins are off. Run badges-setup.sql in Supabase.', r.error.message); return; }
    data = r.data || [];
    try { sessionStorage.setItem(key, JSON.stringify({ at: Date.now(), data })); } catch (e) {}
  }
  Object.keys(pins).forEach(k => delete pins[k]);
  data.forEach(p => { pins[p.id] = pins[p.username] = p.pin; if (p.id === session.user.id) pins.me = p.pin; });
  decorate();
}

async function equip(id) {   // null goes back to the newest badge. Returns '' or what went wrong.
  const { data: { session } } = await sb.auth.getSession();
  if (!session) return 'Log in again to pin';
  // select() matters: a blocked update changes no rows and reports no error
  const { data, error } = await sb.from('profiles').update({ pinned_badge: id ? '!' + id + ':1' : null }).eq('id', session.user.id).select('id');
  if (error) return 'Could not save: ' + error.message;
  if (!data.length) return 'Could not save: the database blocked the change';
  await sync(true);
  if (id && !(pins.me || '').startsWith('!' + id + ':')) return 'Saved, but run badges-setup.sql in Supabase to show it';
  return '';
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
    let pin = face.querySelector(':scope > .lea-pin');
    const [id, level] = value.replace('!', '').split(':');
    const badge = BADGES.find(b => b.id === id);
    if (!badge || !face.offsetWidth) { if (pin) pin.remove(); return; }
    if (!pin) {
      pin = document.createElement('span'); pin.className = 'lea-pin';
      if (getComputedStyle(face).position === 'static') face.style.position = 'relative';
      face.style.overflow = 'visible';
      face.classList.add('lea-face');
      face.appendChild(pin);
    }
    const size = face.offsetWidth / .84;   // the picture fills the frame's middle 84%, so it clears the name
    if (pin.dataset.v !== value + size) { pin.dataset.v = value + size; pin.innerHTML = frameHtml(id, badge.icon, +level, size); }
    pin.style.left = pin.style.top = -size * .08 - face.clientLeft + 'px';
  });
}

window.LEABadges = { equip, sync, pinned: () => pins.me || '' };

let queued = false;
const later = () => { if (!queued) { queued = true; requestAnimationFrame(() => { queued = false; decorate(); }); } };
new MutationObserver(later).observe(document.body, { childList: true, subtree: true });
addEventListener('resize', later);
sync();
})();

// ---- Event badges: run.html reports answers and finished runs, saved under the 'badges' progress key ----
(() => {
const load = () => Object.assign({ got: {}, wrong: {}, fails: {}, night: 0, days: 0, day: '', alive: 0, dead: 0 }, LEAProgress.loadMeta('badges'));
const day = ago => { const d = new Date(); d.setDate(d.getDate() - ago); return d.toDateString(); };
let start = 0, answered = 0;
function pop(id, level) {
  if (document.querySelector('#ach.on')) setTimeout(pop, 500, id, level);   // one pop-up at a time
  else unlockBadge(id, level);
}
// Posts to the lobby. Badges with public: false (Dog Reaper and friends) stay private.
async function announce(id, level) {
  try {
    const sb = leaClient(), { data: { session } } = await sb.auth.getSession();
    if (!session) return;
    const { data } = await sb.from('profiles').select('username').eq('id', session.user.id).single();
    const b = BADGES.find(x => x.id === id);
    let body = data && lobbyMessage(data.username, b, false);
    if (!body) return;
    if (level) body = body.replace(/!$/, ' (Level ' + level + ')!');
    const { error } = await sb.from('chat_messages').insert({ body, user_id: session.user.id, to_user: null });
    if (error) console.warn('Badge not posted to the lobby:', error.message);
  } catch (e) { console.warn('Badge not posted to the lobby:', e.message); }
}
function give(s, id) { if (!s.got[id]) { s.got[id] = 1; pop(id); announce(id); } }

// The badges counted from saved progress. Same subjects and tiers as the Standings shelf.
const SUBJECT_OF = { historian: 'history', 'master-builder': 'building-technology',
  'city-shaper': 'theory-of-architecture-and-planning', 'by-the-book': 'professional-practice', visionary: 'architectural-design' };
function levels(bySubject) {   // { subjectId: [module records] }
  const subjects = Object.values(bySubject), mods = subjects.flat();
  return Object.fromEntries(BADGES.filter(b => b.count || SUBJECT_OF[b.id]).map(b => {
    const n = b.count ? b.count(mods, subjects)
      : (bySubject[SUBJECT_OF[b.id]] || []).reduce((t, m) => t + m.mastered.length, 0);
    return [b.id, (b.tiers || [25, 50, 100]).filter(t => n >= t).length];
  }));
}
const save = s => LEAProgress.saveMeta('badges', s);

function answer(ref, ok) {
  const s = load();
  start = start || Date.now(); answered++;
  if (new Date().getHours() < 5 && ++s.night >= 50) give(s, 'plate-night');
  if (s.day !== day(0)) { s.days = s.day === day(1) ? s.days + 1 : 1; s.day = day(0); }
  if (s.days >= 7) give(s, 'site-regular');
  if (!ok) s.wrong[ref] = (s.wrong[ref] || 0) + 1;
  else { if (s.wrong[ref] >= 3) give(s, 'retrofit'); delete s.wrong[ref]; }
  save(s);
}

// dog: true = survived, false = died, undefined = dog off. timed: answers were given one by one.
function run(ref, correct, total, { dog, timed } = {}) {
  const s = load(), pct = correct / total;
  if (total >= 10) {
    if (pct >= .9 && new Date().getHours() === 3) give(s, '3am-architect');
    if (pct < .7) s.fails[ref] = (s.fails[ref] || 0) + 1;
    else { if (s.fails[ref] >= 3) give(s, 'back-from-dead'); delete s.fails[ref]; }
    if (dog !== undefined) {
      if (dog && s.dead) give(s, 'second-chance');
      s.alive = dog ? s.alive + 1 : 0;
      s.dead = dog ? 0 : s.dead + 1;
      if (s.alive >= 10) give(s, 'john-wick');
      if (s.dead >= 5) give(s, 'dog-reaper');
    }
  }
  // ponytail: "record time" = 30s per item on average; no per-module records are kept
  if (timed && total >= 20 && answered >= total && pct >= .8 && Date.now() - start <= total * 3e4) give(s, 'fast-track');
  start = answered = 0;
  save(s);
  mastery();
}

async function mastery() {
  try {
    const subs = (await (await fetch('data/subjects.json')).json()).filter(x => x.ready);
    const bySubject = {}; let all = subs.length > 0;
    subs.forEach(x => bySubject[x.id] = x.modules.filter(m => m.total > 0).map(m => {
      const p = LEAProgress.load(x.id, m.id);
      if (p.mastered.length < m.total) all = false;
      return p;
    }));
    const s = load(), now = levels(bySubject);
    const first = !s.lv;   // first check only records what is already earned, so old badges don't flood the lobby
    s.lv = s.lv || {};
    Object.entries(now).forEach(([id, level]) => {
      if (level <= (s.lv[id] || 0)) return;
      s.lv[id] = level;
      if (!first) { pop(id, level); announce(id, level); }
    });
    if (all) give(s, 'national-artist');
    save(s);
  } catch (e) { console.warn('Badge check failed:', e.message); }
}

window.badgeEvents = { answer, run, switched: () => { const s = load(); give(s, 'change-order'); save(s); } };
})();
