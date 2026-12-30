/* LEA Reviewer — shared theme picker.
   Four themes instead of dark/light: blueprint (the original dark look),
   vellum (warm paper, which replaces light mode), lightbox, olive, concrete,
   narra, capiz, night ink, brick, legal pad, holo and holo light (a sheen that follows
   the pointer or the phone's tilt).

   One localStorage key ('leaTheme') is used across every page, so the choice
   made anywhere carries over everywhere else. Older saved values still work:
   'dark' reads as blueprint and 'light' as vellum.

   The theme is written to <html data-theme="…">; the token blocks for each
   theme live at the end of assets/blueprint.css. Vellum ALSO sets the old
   `light-mode` class on <html> and <body>, so every page's existing light
   palette and light-only rules keep applying underneath the vellum tokens. */
(function () {
  var KEY = 'leaTheme';
  var THEMES = ['blueprint', 'vellum', 'lightbox', 'olive', 'concrete', 'narra', 'capiz', 'nightink', 'brick', 'legalpad', 'holo', 'hololight', 'sakura', 'ocean', 'matcha', 'sunset'];
  var LIGHT = { vellum: true, concrete: true, capiz: true, legalpad: true, hololight: true, sakura: true, matcha: true, ocean: true, sunset: true };

  function saved() {
    var v = null;
    try { v = localStorage.getItem(KEY); } catch (e) {}
    if (v === 'dark') return 'blueprint';
    if (v === 'light') return 'vellum';
    if (THEMES.indexOf(v) !== -1) return v;
    var prefersLight = window.matchMedia && window.matchMedia('(prefers-color-scheme: light)').matches;
    return prefersLight ? 'vellum' : 'blueprint';
  }

  function paint(theme) {
    var root = document.documentElement;
    root.setAttribute('data-theme', theme);
    root.classList.toggle('light-mode', !!LIGHT[theme]);
    if (document.body) document.body.classList.toggle('light-mode', !!LIGHT[theme]);
    petals(theme);
  }

  // Sakura: petals drifting behind the page. Only exists while that theme is on.
  function petals(theme) {
    if (!document.body) { document.addEventListener('DOMContentLoaded', function () { petals(current); }, { once: true }); return; }
    var box = document.getElementById('leaPetals');
    if (box && box.dataset.theme !== theme) { box.remove(); box = null; }
    if (theme !== 'sakura' && theme !== 'ocean') { if (box) box.remove(); return; }
    if (box) return;
    box = document.createElement('div'); box.id = 'leaPetals'; box.dataset.theme = theme; box.setAttribute('aria-hidden', 'true');
    for (var i = 0; i < 22; i++) {
      var p = document.createElement('i'), size = 9 + Math.random() * 11, secs = 9 + Math.random() * 10;
      p.style.cssText = 'left:' + Math.random() * 100 + '%;width:' + size + 'px;height:' + size + 'px;animation-duration:' + secs +
        's;animation-delay:-' + Math.random() * secs + 's;--drift:' + (Math.random() * 160 - 60) + 'px';
      box.appendChild(p);
    }
    document.body.appendChild(box);
  }

  var current = saved();

  function set(theme) { apply(theme); save(); return current; }
  function apply(theme) {
    if (THEMES.indexOf(theme) === -1) return current;
    current = theme;
    try { localStorage.setItem(KEY, theme); } catch (e) {}
    paint(theme);
    try { document.dispatchEvent(new CustomEvent('lea-theme', { detail: { theme: theme } })); } catch (e) {}
    return current;
  }

  // Pages still call init({ altClass:'light-mode', defaultIs:'dark' }) from
  // the body. The options no longer matter; this just repaints now that
  // <body> exists, so the body class catches up with <html>.
  function init() {
    paint(current);
    return { get: get, set: set };
  }
  function get() { return current; }
  // Kept for anything that still flips "the other theme": steps to the next one.
  function toggle() { return set(THEMES[(THEMES.indexOf(current) + 1) % THEMES.length]); }

  // Runs the moment the script is parsed in <head>, before anything paints,
  // so no page flashes the wrong theme on navigation.
  try { paint(current); } catch (e) {}

  // Holo: move the foil with the pointer, or with the phone's tilt.
  var hx = 50, hy = 50, queued = false, asked = false;
  function foil(x, y) {
    if (current !== 'holo' && current !== 'hololight') return;
    hx = Math.max(0, Math.min(100, x)); hy = Math.max(0, Math.min(100, y));
    if (queued) return; queued = true;
    requestAnimationFrame(function () {
      queued = false;
      var st = document.documentElement.style;
      st.setProperty('--hx', hx.toFixed(1)); st.setProperty('--hy', hy.toFixed(1));
    });
  }
  window.addEventListener('pointermove', function (e) { foil(e.clientX / innerWidth * 100, e.clientY / innerHeight * 100); }, { passive: true });
  window.addEventListener('deviceorientation', function (e) {
    if (e.gamma == null) return;
    foil(50 + e.gamma * 1.8, 50 + (e.beta - 45) * 1.5);   // gamma: left/right tilt, beta: forward tilt (held at ~45°); ±28° spans the range
  }, { passive: true });
  // iPhones only report tilt after the user allows it, and only from a tap.
  window.addEventListener('touchend', function () {
    if (asked || (current !== 'holo' && current !== 'hololight') || !window.DeviceOrientationEvent || typeof DeviceOrientationEvent.requestPermission !== 'function') return;
    asked = true; DeviceOrientationEvent.requestPermission().catch(function () {});
  }, { passive: true });

  /* Font pairings. Pages name 'Big Shoulders Display' and 'Space Grotesk' directly in
     hundreds of rules, so instead of editing them all, the chosen fonts are
     re-declared under those two names. Later @font-face rules win. */
  var FONTS = {   // id: [label, [heading font, heaviest weight], [body font, heaviest weight]]
    classic:   ['Classic'],
    blueprint: ['Blueprint Studio', ['Archivo', 900], ['Inter', 900]],
    bauhaus:   ['Bauhaus', ['Josefin Sans', 700], ['DM Sans', 900]],
    heritage:  ['Heritage', ['Cormorant Garamond', 700], ['Source Sans 3', 900]],
    blossom:   ['Blossom', ['Fraunces', 900], ['Nunito', 900]],
    skyline:   ['Skyline', ['Outfit', 900], ['Work Sans', 900]]
  };
  var fontNow = 'classic';
  try { var f = localStorage.getItem('leaFont'); if (FONTS[f]) fontNow = f; } catch (e) {}

  function faces(pick, alias) {
    var weights = [300, 400, 500, 600, 700, 800, 900];
    var url = 'https://fonts.googleapis.com/css2?family=' + pick[0].replace(/ /g, '+') + ':wght@' +
      weights.filter(function (w) { return w <= pick[1]; }).join(';') + '&display=swap';
    return fetch(url).then(function (r) { if (!r.ok) throw new Error(r.status); return r.text(); }).then(function (css) {
      var blocks = css.match(/@font-face\s*\{[^}]*\}/g) || [];
      // a font that stops at 700 also has to answer for 800 and 900
      blocks.filter(function (b) { return b.indexOf('font-weight: ' + pick[1] + ';') !== -1; }).forEach(function (b) {
        weights.forEach(function (w) { if (w > pick[1]) blocks.push(b.replace('font-weight: ' + pick[1], 'font-weight: ' + w)); });
      });
      return blocks.join('\n').replace(/font-family:\s*'[^']+'/g, "font-family: '" + alias + "'");
    });
  }

  function paintFont() {
    var id = fontNow, pair = FONTS[id];
    var done = pair[1] ? Promise.all([faces(pair[1], 'Big Shoulders Display'), faces(pair[2], 'Space Grotesk')]) : Promise.resolve([]);
    done.then(function (css) {
      if (id !== fontNow) return;   // another pick came in while loading
      var el = document.getElementById('leaFontFaces');
      if (!el) { el = document.createElement('style'); el.id = 'leaFontFaces'; }
      el.textContent = css.join('\n');
      (document.body || document.head).appendChild(el);
    }).catch(function () {});   // offline: the usual fonts stay
  }

  /* Text size. Only text scales: every font size is multiplied by --ts. */
  var SIZES = { xs: ['XS', 0.88], s: ['S', 0.94], m: ['M', 1], l: ['L', 1.1], xl: ['XL', 1.2] };
  var sizeNow = 'm';
  try { var z = localStorage.getItem('leaSize'); if (SIZES[z]) sizeNow = z; } catch (e) {}
  function applySize(id) {
    if (!SIZES[id]) return;
    sizeNow = id;
    try { localStorage.setItem('leaSize', id); } catch (e) {}
    document.documentElement.style.setProperty('--ts', SIZES[id][1]);
  }
  function setSize(id) { applySize(id); save(); }
  applySize(sizeNow);

  function pet() { try { return localStorage.getItem('leaPet') || 'brownie'; } catch (e) { return 'brownie'; } }
  function setPet(id) { try { localStorage.setItem('leaPet', id); } catch (e) {} save(); }

  /* Account sync: the picks live in the signed-in user's metadata. */
  var touched = false;
  function save() {
    touched = true;
    if (window.leaClient) leaClient().auth.updateUser({ data: { lea_theme: current, lea_font: fontNow, lea_size: sizeNow, lea_pet: pet() } }).catch(function () {});
  }
  function pull() {
    if (!window.leaClient) return;
    leaClient().auth.getUser().then(function (r) {
      var m = r.data && r.data.user && r.data.user.user_metadata;
      if (!m || touched) return;
      if (m.lea_pet) try { localStorage.setItem('leaPet', m.lea_pet); } catch (e) {}
      if (m.lea_theme && m.lea_theme !== current) apply(m.lea_theme);
      if (FONTS[m.lea_font] && m.lea_font !== fontNow) applyFont(m.lea_font);
      if (SIZES[m.lea_size] && m.lea_size !== sizeNow) applySize(m.lea_size);
    }).catch(function () {});
  }

  function applyFont(id) {
    if (!FONTS[id]) return;
    fontNow = id;
    try { localStorage.setItem('leaFont', id); } catch (e) {}
    paintFont();
  }
  function setFont(id) { applyFont(id); save(); }

  window.addEventListener('DOMContentLoaded', paintFont);
  window.addEventListener('load', pull);

  window.LEATheme = { pet: pet, setPet: setPet, init: init, get: get, set: set, toggle: toggle, list: THEMES.slice(),
    fonts: FONTS, font: function () { return fontNow; }, setFont: setFont,
    sizes: SIZES, size: function () { return sizeNow; }, setSize: setSize };
})();
