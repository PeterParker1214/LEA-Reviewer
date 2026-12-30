// Drop-in badge pop-up. Usage: <script src="achievements.js"></script> then unlockBadge('historian')
// It only shows the pop-up. Saving, progress checks and lobby posting are yours to wire in.
const BADGES = [
  {
    "id": "historian",
    "icon": "🏛️",
    "name": "Historian",
    "how": "Master History of Architecture questions (25/50/100)",
    "secret": false,
    "public": true
  },
  {
    "id": "master-builder",
    "icon": "🧱",
    "name": "Master Builder",
    "how": "Master Building Technology questions (25/50/100)",
    "secret": false,
    "public": true
  },
  {
    "id": "city-shaper",
    "icon": "🗺️",
    "name": "City Shaper",
    "how": "Master Principles of Planning questions (25/50/100)",
    "secret": false,
    "public": true
  },
  {
    "id": "by-the-book",
    "icon": "📜",
    "name": "By the Book",
    "how": "Master Professional Practice questions (25/50/100)",
    "secret": false,
    "public": true
  },
  {
    "id": "visionary",
    "icon": "✏️",
    "name": "The Visionary",
    "how": "Master Architectural Design questions (25/50/100)",
    "secret": false,
    "public": true
  },
  {
    "id": "john-wick",
    "icon": "🕴️",
    "name": "John Wick",
    "how": "Keep your dog alive 10 times in a row",
    "secret": false,
    "public": true
  },
  {
    "id": "dog-reaper",
    "icon": "💀",
    "name": "Dog Reaper",
    "how": "Kill your dog 5 times in a row",
    "secret": true,
    "public": false
  },
  {
    "id": "second-chance",
    "icon": "🐣",
    "name": "Second Chance",
    "how": "Save the dog right after losing it",
    "secret": false,
    "public": false
  },
  {
    "id": "plate-night",
    "icon": "☕",
    "name": "Plate Night",
    "how": "Answer 50 questions after midnight",
    "secret": false,
    "public": true
  },
  {
    "id": "site-regular",
    "icon": "📅",
    "name": "Site Regular",
    "how": "Study 7 days straight",
    "secret": false,
    "public": true
  },
  {
    "id": "perfect-plumb",
    "icon": "🎯",
    "name": "Perfect Plumb",
    "how": "Score 100% on a module",
    "secret": false,
    "public": true
  },
  {
    "id": "retrofit",
    "icon": "🏗️",
    "name": "Retrofit",
    "how": "Master a question you missed 3 times",
    "secret": false,
    "public": false
  },
  {
    "id": "fast-track",
    "icon": "⚡",
    "name": "Fast-Track",
    "how": "Finish a module in record time with at least 80%",
    "secret": false,
    "public": true
  },
  {
    "id": "3am-architect",
    "icon": "🦉",
    "name": "3AM Architect",
    "how": "Score 90% or higher at 3 AM",
    "secret": true,
    "public": true
  },
  {
    "id": "change-order",
    "icon": "🔁",
    "name": "Change Order",
    "how": "Switch your answer and get it right",
    "secret": true,
    "public": true
  },
  {
    "id": "back-from-dead",
    "icon": "🧟",
    "name": "Back from the Dead",
    "how": "Pass a module you failed 3 times",
    "secret": true,
    "public": false
  },
  {
    "id": "national-artist",
    "icon": "👑",
    "name": "National Artist",
    "how": "Master every module",
    "secret": true,
    "public": true
  }
];

(() => {
document.head.insertAdjacentHTML('beforeend', `<style>#ach{position:fixed;inset:0;z-index:999;display:none;place-items:center;background:rgba(6,18,34,.82);overflow:hidden}
#ach.on{display:grid}
.rays{position:absolute;width:200vmax;height:200vmax;left:calc(50% - 100vmax);top:calc(50% - 100vmax);
  background:repeating-conic-gradient(rgba(255,211,92,.28) 0 7deg,transparent 7deg 18deg);
  -webkit-mask:radial-gradient(#000 5%,transparent 45%);mask:radial-gradient(#000 5%,transparent 45%);
  animation:spin 18s linear infinite}
.box{position:relative;width:min(92vw,max(50vw,340px));min-height:50vh;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:10px;text-align:center;color:#fff;animation:pop .6s cubic-bezier(.2,1.6,.4,1) both}
.medal{width:min(26vh,200px);aspect-ratio:1;border-radius:50%;display:grid;place-items:center;font-size:min(12vh,90px);
  background:radial-gradient(circle at 35% 30%,#fff3b8,#f4b81f 60%,#a96f00);border:6px double #fff6cf;box-shadow:0 0 50px #ffd35c}
.box h2{margin:8px 0 0;font-size:clamp(28px,5vw,48px);color:#ffd35c}
.box p{margin:0}
.box button{margin-top:10px;padding:10px 28px;border:0;border-radius:8px;background:#ffd35c;color:#12304f;font-weight:bold}
@keyframes spin{to{transform:rotate(360deg)}}
@keyframes pop{from{transform:scale(.2);opacity:0}}
@media (prefers-reduced-motion:reduce){.rays,.box{animation:none}}</style>`);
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
window.unlockBadge = id => {
  const b = BADGES.find(x => x.id === id);
  if (!b) return;
  $('achIcon').textContent = b.icon; $('achName').textContent = b.name; $('achDesc').textContent = b.how;
  $('ach').classList.add('on'); $('achOk').focus(); fanfare();
  return b;
};
// Returns the lobby text, or null if the badge is private or the user chose "hide me"
window.lobbyMessage = (user, b, hidden) => b.public && !hidden ? `🎉 ${user} unlocked ${b.icon} ${b.name}!` : null;
})();
