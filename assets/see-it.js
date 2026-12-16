/* "See it": a floating window with pictures and a short summary for an answer,
 * so a reviewer can see what a building, person or detail looks like without
 * leaving the quiz. Pictures come from Wikimedia Commons (free or openly
 * licensed, credited under each one); the summary from Wikipedia. Both APIs
 * allow cross-origin reads with origin=*.
 * Usage: LEASeeIt.btn(item) returns the button HTML; clicks are delegated. */
(function(){
  if (window.LEASeeIt) return;
  var esc = function(s){ return String(s == null ? '' : s).replace(/[&<>"']/g, function(c){ return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]; }); };
  var strip = function(h){ var d = document.createElement('div'); d.innerHTML = h || ''; return (d.textContent || '').trim(); };

  // The answer text, minus trailing periods and bracketed asides, is the search.
  function term(item){
    var t = item && item.o ? String(item.o[item.c] || '') : '';
    return t.replace(/\([^)]*\)/g, ' ').replace(/[.\s]+$/, '').replace(/\s+/g, ' ').trim();
  }

  function btn(item){
    var t = term(item);
    if (!t || /^[\d\s.,:/%×x₱-]+(mm|m|cm|kg|kpa|psi|l|days?|in)?\.?$/i.test(t)) return ''; // nothing to picture in "1:15" or "600 mm"
    return '<button type="button" class="see-it-btn" data-see-it="' + esc(t) + '">🔍 See it</button>';
  }

  var css = '.see-it-btn{margin-top:10px;font-family:var(--font-mono,monospace);font-size:11px;letter-spacing:.03em;background:var(--bg-panel,#123);border:1px solid var(--line,#456);color:var(--ink,#eee);padding:8px 12px;border-radius:8px;cursor:pointer}' +
    '.see-it-bg{position:fixed;inset:0;z-index:9999;background:rgba(0,0,0,.55);display:flex;align-items:center;justify-content:center;padding:14px}' +
    '.see-it-box{background:var(--bg-panel,#14202b);color:var(--ink,#eee);border:1px solid var(--line,#456);border-radius:12px;width:min(720px,100%);max-height:88vh;overflow:auto;padding:14px 16px;box-shadow:0 12px 40px rgba(0,0,0,.4)}' +
    '.see-it-top{display:flex;gap:8px;align-items:center;margin-bottom:10px}' +
    '.see-it-top input{flex:1;min-width:0;font:inherit;padding:8px 10px;border-radius:8px;border:1px solid var(--line,#456);background:var(--bg-panel-2,#0e1820);color:inherit}' +
    '.see-it-top button{font:inherit;padding:8px 12px;border-radius:8px;border:1px solid var(--line,#456);background:var(--bg-panel-2,#0e1820);color:inherit;cursor:pointer}' +
    '.see-it-sum{font-size:14px;line-height:1.5;margin:0 0 12px}.see-it-sum b{display:block;margin-bottom:2px}' +
    '.see-it-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:10px}' +
    '.see-it-grid figure{margin:0}.see-it-grid img{width:100%;height:130px;object-fit:cover;border-radius:6px;cursor:zoom-in;background:#0003}' +
    '.see-it-grid figcaption,.see-it-big figcaption{font-size:10px;opacity:.7;margin-top:3px;line-height:1.3;word-break:break-word}' +
    '.see-it-big img{width:100%;max-height:62vh;object-fit:contain;border-radius:6px;cursor:zoom-out}' +
    '.see-it-msg{font-size:13px;opacity:.75;padding:8px 0}.see-it-foot{margin-top:12px;font-size:12px}.see-it-foot a{color:var(--gold,#e2b04a)}';
  var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);

  var bg = null, results = [];

  function close(){ if (bg){ bg.remove(); bg = null; document.removeEventListener('keydown', onKey); } }
  function onKey(e){ if (e.key === 'Escape') close(); }

  function open(q){
    close();
    bg = document.createElement('div'); bg.className = 'see-it-bg';
    bg.innerHTML = '<div class="see-it-box" role="dialog" aria-modal="true" aria-label="Pictures">' +
      '<form class="see-it-top"><input type="search" aria-label="Search pictures"><button type="submit">Search</button><button type="button" data-close aria-label="Close">✕</button></form>' +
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
    bg.querySelector('.see-it-body').innerHTML = '<div class="see-it-msg">Looking for pictures…</div>';
    bg.querySelector('.see-it-foot').innerHTML = 'Not what you need? <a href="https://www.google.com/search?udm=2&q=' + encodeURIComponent(q) + '" target="_blank" rel="noopener">Search Google instead</a>';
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
    if (summary) h += '<p class="see-it-sum"><b>' + esc(summary.title) + '</b>' + esc(summary.text) +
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
      '<button type="button" class="see-it-btn" data-back>← All pictures</button>';
  }

  document.addEventListener('click', function(e){
    var b = e.target.closest && e.target.closest('[data-see-it]');
    if (b){ e.preventDefault(); e.stopPropagation(); open(b.getAttribute('data-see-it')); }
  }, true);

  window.LEASeeIt = { btn: btn, open: open };
})();
