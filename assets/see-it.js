/* "See it": a floating window with pictures and a short summary for an answer,
 * so a reviewer can see what a building, person or detail looks like without
 * leaving the quiz. Pictures come from Wikimedia Commons (free or openly
 * licensed, credited under each one); the summary from Wikipedia. Both APIs
 * allow cross-origin reads with origin=*.
 * A small magnifying-glass badge floats on the corner of each revealed correct
 * answer; tapping it opens the window. Clicks are delegated. */
(function(){
  if (window.LEASeeIt) return;
  var esc = function(s){ return String(s == null ? '' : s).replace(/[&<>"']/g, function(c){ return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]; }); };
  var strip = function(h){ var d = document.createElement('div'); d.innerHTML = h || ''; return (d.textContent || '').trim(); };

  // The answer text, minus trailing periods and bracketed asides, is the search.
  function term(item){
    var t = item && item.o ? String(item.o[item.c] || '') : '';
    return t.replace(/\([^)]*\)/g, ' ').replace(/[.\s]+$/, '').replace(/\s+/g, ' ').trim();
  }

  function picturable(t){
    if (!t || t.split(' ').length > 6) return false;            // a sentence, not a thing
    return !/^[\d\s.,:/%×x₱-]+(mm|m|cm|kg|kpa|psi|l|days?|in)?\.?$/i.test(t); // "1:15", "600 mm"
  }

  // A magnifying glass with a face, drawn like the coffee cup in coffee.js.
  var GLASS = '<svg viewBox="0 0 64 64" aria-hidden="true" focusable="false">' +
    '<path class="si-handle" d="M41.5 44.5l5-5 12 12a3.5 3.5 0 0 1 0 5l0 0a3.5 3.5 0 0 1-5 0z"/>' +
    '<circle class="si-rim" cx="27" cy="27" r="20"/>' +
    '<circle class="si-lens" cx="27" cy="27" r="14.5"/>' +
    '<path class="si-shine" d="M17.5 22.5a10 10 0 0 1 6-6"/>' +
    '<path class="si-face" d="M20.6 27q2.1-2.4 4.2 0M29.2 27q2.1-2.4 4.2 0M24.9 31.2q2.1 2.3 4.2 0"/>' +
    '<ellipse class="si-blush" cx="19.6" cy="31" rx="2.3" ry="1.4"/><ellipse class="si-blush" cx="34.4" cy="31" rx="2.3" ry="1.4"/>' +
    '</svg>';

  // Eight sparks that burst out once when the glass pops in.
  var SPARKS = (function(){
    var h = '', cols = ['var(--gold,#e0a83f)', '#f2a7a0', '#fbf3e4', 'var(--gold-bright,#f0c268)'];
    for (var i = 0; i < 8; i++){
      var a = i * Math.PI / 4 + 0.3, d = 26 + (i % 2) * 8;
      h += '<i class="si-spark" style="--dx:' + Math.round(Math.cos(a) * d) + 'px;--dy:' + Math.round(Math.sin(a) * d) + 'px;background:' + cols[i % 4] + ';animation-delay:' + (0.18 + (i % 3) * 0.04) + 's"></i>';
    }
    return h;
  })();

  var seen = typeof WeakMap === 'function' ? new WeakMap() : null;
  // Level with the answer text, just after its last word. The runner's rows end
  // in an "Answer" tag, so stay clear of it.
  function place(opt, fab){
    var box = opt.parentElement.getBoundingClientRect(), o = opt.getBoundingClientRect();
    var spans = opt.querySelectorAll('span'), txt = spans[spans.length - 1], t = o;
    if (txt){ var r = document.createRange(); r.selectNodeContents(txt); var rs = r.getClientRects(); if (rs.length) t = rs[rs.length - 1]; }
    var left = Math.min(t.right + 8, o.right - (opt.classList.contains('opt') ? 96 : 46));
    fab.style.top = (t.top + t.height / 2 - box.top - 19) + 'px';
    fab.style.left = (left - box.left) + 'px';
  }

  // Badge every revealed correct answer (run.html .opt.correct, pop-up quiz .qp-opt.right).
  function scan(){
    if (!seen) return;
    document.querySelectorAll('.opt.correct, .qp-opt.right').forEach(function(opt){
      var box = opt.parentElement; if (!box) return;
      var fab = seen.get(opt);
      if (!fab || !fab.isConnected){
        var spans = opt.querySelectorAll('span'), t = spans.length ? spans[spans.length - 1].textContent : opt.textContent;
        t = String(t).replace(/\([^)]*\)/g, ' ').replace(/[.\s]+$/, '').replace(/\s+/g, ' ').trim();
        if (!picturable(t)) return;
        if (getComputedStyle(box).position === 'static') box.style.position = 'relative';
        fab = document.createElement('button');
        fab.type = 'button'; fab.className = 'see-it-fab';
        fab.setAttribute('data-see-it', t);
        fab.setAttribute('aria-label', 'See pictures of ' + t);
        fab.title = 'See pictures';
        fab.innerHTML = GLASS + SPARKS;
        box.appendChild(fab); seen.set(opt, fab);
      }
      place(opt, fab);
    });
  }
  var queued = false;
  function queue(){ if (!queued){ queued = true; requestAnimationFrame(function(){ queued = false; scan(); }); } }

  // Same bottom sheet as assets/lea-confirm.js: gold top rule, display-font title, mono controls.
  var mono = 'var(--font-mono,"IBM Plex Mono",monospace)';
  var css = '.see-it-fab{position:absolute;z-index:5;width:38px;height:38px;padding:0;border:0;background:none;cursor:pointer;overflow:visible;animation:si-pop .65s cubic-bezier(.34,1.56,.64,1) .12s both;transition:transform .3s cubic-bezier(.34,1.56,.64,1);-webkit-tap-highlight-color:transparent}' +
    '.see-it-sel{position:fixed;z-index:5600}' +
    '.opt.locked,.opt.locked span,.qp-opt:disabled,.qp-opt:disabled span{-webkit-user-select:text;user-select:text}' +
    '.see-it-fab svg{width:100%;height:100%;display:block;filter:drop-shadow(0 4px 5px rgba(0,0,0,.35));animation:si-float 2.6s ease-in-out .8s infinite}' +
    '.see-it-fab:hover,.see-it-fab:focus-visible{transform:rotate(-12deg) scale(1.12)}.see-it-fab:focus-visible{outline:2px solid var(--gold,#e0a83f);outline-offset:2px;border-radius:50%}' +
    '.see-it-fab:active{transform:scale(.92)}' +
    '@keyframes si-pop{0%{transform:translateY(10px) scale(0) rotate(-35deg);opacity:0}60%{transform:translateY(-4px) scale(1.18) rotate(8deg);opacity:1}100%{transform:none}}' +
    '@keyframes si-float{0%,100%{transform:translateY(0) rotate(0)}50%{transform:translateY(-4px) rotate(-4deg)}}' +
    '.si-spark{position:absolute;left:50%;top:50%;width:6px;height:6px;margin:-3px 0 0 -3px;border-radius:1px;pointer-events:none;opacity:0;transform:rotate(45deg);animation:si-spark .7s ease-out both}' +
    '@keyframes si-spark{0%{opacity:1;transform:translate(0,0) rotate(45deg) scale(.4)}70%{opacity:1}100%{opacity:0;transform:translate(var(--dx),var(--dy)) rotate(225deg) scale(1)}}' +
    '.si-rim{fill:#f1e2c6;stroke:#3b2a1e;stroke-width:2.4}.si-lens{fill:#fbf3e4;stroke:#3b2a1e;stroke-width:2.2}' +
    '.si-handle{fill:var(--gold,#e0a83f);stroke:#3b2a1e;stroke-width:2.4;stroke-linejoin:round}' +
    '.si-shine{fill:none;stroke:#fff;stroke-width:2.4;stroke-linecap:round;opacity:.9}' +
    '.si-face{fill:none;stroke:#3b2a1e;stroke-width:2;stroke-linecap:round}.si-blush{fill:#f2a7a0;opacity:.85}' +
    '@media (prefers-reduced-motion:reduce){.see-it-fab,.see-it-fab svg{animation:none;transition:none}.si-spark{display:none}}' +
    '.see-it-bg{position:fixed;inset:0;z-index:6000;background:rgba(0,0,0,.55);display:flex;align-items:flex-end;justify-content:center}' +
    '.see-it-box{width:100%;max-width:640px;max-height:86vh;overflow-y:auto;background:linear-gradient(var(--bg-panel,#0e1c28),var(--bg-panel,#0e1c28)),var(--bg-deep,#0a1218);color:var(--ink,#eef1e9);border-top:2px solid var(--gold,#e0a83f);border-radius:16px 16px 0 0;padding:20px 20px 24px;box-shadow:0 -24px 60px rgba(0,0,0,.5);animation:seeItUp .22s ease-out}' +
    '@keyframes seeItUp{from{transform:translateY(24px);opacity:0}}@media (prefers-reduced-motion:reduce){.see-it-box{animation:none}}' +
    '.see-it-head{display:flex;align-items:baseline;gap:10px;margin:0 0 14px}' +
    '.see-it-head h3{flex:1;margin:0;font-family:var(--font-display,"Big Shoulders Display",sans-serif);font-weight:700;font-size:calc(20px * var(--ts,1));text-transform:uppercase;line-height:1.1}' +
    '.see-it-x{background:none;border:none;color:var(--muted,#8b98a5);font-family:' + mono + ';font-size:calc(12px * var(--ts,1));letter-spacing:.06em;text-transform:uppercase;cursor:pointer;padding:4px}' +
    '.see-it-top{display:flex;gap:8px;margin:0 0 14px}' +
    '.see-it-top input{flex:1;min-width:0;height:40px;box-sizing:border-box;border-radius:8px;background:var(--bg-panel-2,#0a1520);border:1px solid var(--line,rgba(111,168,207,.2));color:inherit;font-family:' + mono + ';font-size:calc(13px * var(--ts,1));padding:0 12px}' +
    '.see-it-top input:focus{outline:none;border-color:var(--gold,#e0a83f)}' +
    '.see-it-top button{height:40px;padding:0 16px;border-radius:8px;background:var(--gold,#e0a83f);border:1px solid var(--gold,#e0a83f);color:#1a1206;font-family:' + mono + ';font-size:calc(12px * var(--ts,1));font-weight:700;letter-spacing:.06em;text-transform:uppercase;cursor:pointer}' +
    '.see-it-sum{font-size:calc(13.5px * var(--ts,1));line-height:1.6;margin:0 0 14px;padding:0 0 14px;border-bottom:1px solid var(--line,rgba(111,168,207,.2))}' +
    '.see-it-sum a,.see-it-foot a,.see-it-grid figcaption a,.see-it-big figcaption a{color:var(--gold-bright,#f0c268)}' +
    '.see-it-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(140px,1fr));gap:12px}' +
    '.see-it-grid figure{margin:0}.see-it-grid img{display:block;width:100%;aspect-ratio:4/3;object-fit:cover;border-radius:8px;border:1px solid var(--line,rgba(111,168,207,.2));cursor:zoom-in;background:var(--bg-panel-2,#0a1520)}' +
    '.see-it-grid figcaption,.see-it-big figcaption{font-family:' + mono + ';font-size:calc(10px * var(--ts,1));color:var(--muted,#8b98a5);margin-top:5px;line-height:1.4;word-break:break-word}' +
    '.see-it-big{margin:0}.see-it-big img{display:block;width:100%;max-height:60vh;object-fit:contain;border-radius:8px;cursor:zoom-out;background:var(--bg-panel-2,#0a1520)}' +
    '.see-it-msg{font-family:' + mono + ';font-size:calc(12px * var(--ts,1));color:var(--muted,#8b98a5);padding:18px 0;text-align:center}' +
    '.see-it-foot{margin-top:16px;text-align:center;font-family:' + mono + ';font-size:calc(11px * var(--ts,1));letter-spacing:.06em;text-transform:uppercase;color:var(--muted,#8b98a5)}' +
    '.see-it-back{display:block;margin:12px auto 0;background:none;border:none;color:var(--gold-bright,#f0c268);font-family:' + mono + ';font-size:calc(11.5px * var(--ts,1));letter-spacing:.06em;text-transform:uppercase;cursor:pointer}';
  var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);

  var bg = null, results = [];

  function close(){ if (bg){ bg.remove(); bg = null; document.removeEventListener('keydown', onKey); } }
  function onKey(e){ if (e.key === 'Escape') close(); }

  function open(q){
    close(); hideSel();
    bg = document.createElement('div'); bg.className = 'see-it-bg';
    bg.innerHTML = '<div class="see-it-box" role="dialog" aria-modal="true" aria-label="See it: ' + esc(q) + '">' +
      '<div class="see-it-head"><h3>' + esc(q) + '</h3><button type="button" class="see-it-x" data-close>Close ✕</button></div>' +
      '<form class="see-it-top"><input type="search" aria-label="Search pictures"><button type="submit">Search</button></form>' +
      '<div class="see-it-body"></div>' +
      '<div class="see-it-foot"></div></div>';
    document.body.appendChild(bg);
    document.addEventListener('keydown', onKey);
    var input = bg.querySelector('input'); input.value = q;
    bg.addEventListener('click', function(e){
      if (e.target === bg || e.target.closest('[data-close]')) return close();
      var im = e.target.closest('[data-i]');
      if (im) return showBig(+im.getAttribute('data-i'));
      if (e.target.closest('[data-back]')) return render();
    });
    bg.querySelector('form').addEventListener('submit', function(e){ e.preventDefault(); load(input.value.trim()); });
    load(q);
  }

  var summary = null, current = '';
  function load(q){
    if (!q || !bg) return;
    current = q; results = []; summary = null;
    bg.querySelector('.see-it-head h3').textContent = q;
    bg.querySelector('.see-it-body').innerHTML = '<div class="see-it-msg">Looking for pictures…</div>';
    bg.querySelector('.see-it-foot').innerHTML = 'Not here? <a href="https://www.google.com/search?udm=2&q=' + encodeURIComponent(q) + '" target="_blank" rel="noopener">Search Google instead</a>';
    var commons = 'https://commons.wikimedia.org/w/api.php?action=query&format=json&origin=*&generator=search&gsrnamespace=6&gsrlimit=12' +
      '&gsrsearch=' + encodeURIComponent(q + ' filetype:bitmap') + '&prop=imageinfo&iiprop=url|extmetadata&iiurlwidth=640';
    var wiki = 'https://en.wikipedia.org/w/api.php?action=query&format=json&origin=*&list=search&srlimit=1&srsearch=' + encodeURIComponent(q);
    var p1 = fetch(commons).then(function(r){ return r.json(); }).then(function(d){
      var pages = d.query && d.query.pages ? Object.values(d.query.pages) : [];
      pages.sort(function(a, b){ return (a.index || 0) - (b.index || 0); });
      results = pages.filter(function(p){ return p.imageinfo && p.imageinfo[0].thumburl; }).map(function(p){
        var ii = p.imageinfo[0], m = ii.extmetadata || {};
        return { src: ii.thumburl, page: ii.descriptionurl,
          who: strip(m.Artist && m.Artist.value).slice(0, 80) || 'Unknown author',
          lic: strip(m.LicenseShortName && m.LicenseShortName.value) || 'see file page' };
      });
    }).catch(function(){});
    var p2 = fetch(wiki).then(function(r){ return r.json(); }).then(function(d){
      var hit = d.query && d.query.search && d.query.search[0];
      if (!hit) return;
      return fetch('https://en.wikipedia.org/api/rest_v1/page/summary/' + encodeURIComponent(hit.title.replace(/ /g, '_')))
        .then(function(r){ return r.json(); })
        .then(function(s){ if (s && s.extract && s.type !== 'disambiguation') summary = { title: s.title, text: s.extract, url: s.content_urls && s.content_urls.desktop && s.content_urls.desktop.page }; });
    }).catch(function(){});
    Promise.all([p1, p2]).then(function(){ if (bg && current === q) render(); });
  }

  function credit(r){
    return '<figcaption>' + esc(r.who) + ' · ' + esc(r.lic) + ' · <a href="' + esc(r.page) + '" target="_blank" rel="noopener">source</a></figcaption>';
  }

  function render(){
    var body = bg.querySelector('.see-it-body'), h = '';
    if (summary) h += '<p class="see-it-sum"><b>' + esc(summary.title) + '.</b> ' + esc(summary.text) +
      (summary.url ? ' <a href="' + esc(summary.url) + '" target="_blank" rel="noopener">Wikipedia</a>' : '') + '</p>';
    if (results.length) h += '<div class="see-it-grid">' + results.map(function(r, i){
      return '<figure><img data-i="' + i + '" src="' + esc(r.src) + '" alt="" loading="lazy">' + credit(r) + '</figure>';
    }).join('') + '</div>';
    if (!h) h = '<div class="see-it-msg">No pictures found. Try other words in the box above, or search Google below.</div>';
    body.innerHTML = h;
  }

  function showBig(i){
    var r = results[i]; if (!r) return;
    bg.querySelector('.see-it-body').innerHTML = '<figure class="see-it-big"><img data-back src="' + esc(r.src) + '" alt="">' + credit(r) + '</figure>' +
      '<button type="button" class="see-it-back" data-back>← All pictures</button>';
  }

  document.addEventListener('click', function(e){
    var b = e.target.closest && e.target.closest('[data-see-it]');
    if (b){ e.preventDefault(); e.stopPropagation(); open(b.getAttribute('data-see-it')); }
  }, true);

  // Highlight any words in the question, choices or explanation and the same
  // glass appears just after the highlight. Only inside the quiz card
  // (#cardSlot) or the pop-up quiz (.qp-card), never in the picture window.
  var selFab = null;
  function hideSel(){ if (selFab){ selFab.remove(); selFab = null; } }
  function onSelect(){
    var sel = window.getSelection && getSelection();
    var t = sel && !sel.isCollapsed ? String(sel).replace(/\s+/g, ' ').trim() : '';
    if (!t || t.length < 2 || t.length > 80 || bg){ hideSel(); return; }
    var node = sel.anchorNode && (sel.anchorNode.nodeType === 1 ? sel.anchorNode : sel.anchorNode.parentElement);
    if (!node || !node.closest('#cardSlot, .qp-card') || node.closest('input, textarea')){ hideSel(); return; }
    var rs = sel.getRangeAt(0).getClientRects(); if (!rs.length){ hideSel(); return; }
    var last = rs[rs.length - 1];
    if (!selFab){
      selFab = document.createElement('button');
      selFab.type = 'button'; selFab.className = 'see-it-fab see-it-sel';
      selFab.title = 'See pictures';
      selFab.innerHTML = GLASS + SPARKS;
      selFab.addEventListener('mousedown', function(e){ e.preventDefault(); }); // keep the highlight
      document.body.appendChild(selFab);
    }
    selFab.setAttribute('data-see-it', t);
    selFab.setAttribute('aria-label', 'See pictures of ' + t);
    // Beside the highlight, level with its last line, the way the answer's
    // badge sits just after its last word (see place()).
    var top = last.top + last.height / 2 - 19;
    selFab.style.top = Math.max(4, Math.min(top, innerHeight - 42)) + 'px';
    selFab.style.left = Math.max(4, Math.min(last.right + 6, innerWidth - 42)) + 'px';
  }
  var selT = 0;
  document.addEventListener('selectionchange', function(){ clearTimeout(selT); selT = setTimeout(onSelect, 180); });
  window.addEventListener('scroll', function(){ if (selFab) onSelect(); }, true);

  function watch(){
    new MutationObserver(queue).observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ['class'] });
    window.addEventListener('resize', queue);
    queue();
  }
  if (document.body) watch(); else document.addEventListener('DOMContentLoaded', watch);

  window.LEASeeIt = { open: open, picturable: picturable };
})();
