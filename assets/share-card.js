/* A question as a 1080x1350 (4:5 Facebook feed) picture, in the reader's theme
   and font pairing. LEAShareCard({section, scenario, q, options, img, answer, why}) -> canvas.
   `answer` (position of the right choice) and `why` make the answered version. */
window.LEAShareCard = async function (d) {
  var W = 1080, H = 1350;
  var css = getComputedStyle(document.documentElement);
  function v(n) { return css.getPropertyValue(n).trim(); }
  // theme.js re-declares the chosen pairing under these two names
  var HEAD = '"Big Shoulders Display", sans-serif', BODY = '"Space Grotesk", sans-serif';
  function load(src) {
    return new Promise(function (ok) { var i = new Image(); i.onload = function () { ok(i); }; i.onerror = function () { ok(null); }; i.src = src; });
  }
  var all = [d.section, d.scenario, d.q, d.why, 'Correct answer ✓'].concat(d.options).join(' ') + 'ABCDEFGH';
  await Promise.all(['800 80px ' + HEAD, '400 40px ' + BODY, '500 40px ' + BODY, '700 40px ' + BODY].map(function (f) { return document.fonts.load(f, all); }));
  var logo = await load('android-chrome-512x512.png');
  var fig = d.img ? await load(d.img) : null;

  var c = document.createElement('canvas'); c.width = W; c.height = H;
  var x = c.getContext('2d');
  function box(l, t, w, h, r, fill) {
    x.beginPath(); x.roundRect(l, t, w, h, r); x.fillStyle = fill; x.fill();
    x.strokeStyle = v('--line'); x.lineWidth = 2; x.stroke();
  }
  function wrap(text, width) {
    var lines = [];
    String(text).split('\n').forEach(function (para) {
      var line = '';
      para.split(/\s+/).forEach(function (word) {
        var next = line ? line + ' ' + word : word;
        if (x.measureText(next).width <= width) { line = next; return; }
        if (line) lines.push(line);
        line = '';
        Array.from(word).forEach(function (ch) {   // a single word wider than the card
          if (line && x.measureText(line + ch).width > width) { lines.push(line); line = ''; }
          line += ch;
        });
      });
      lines.push(line);
    });
    return lines;
  }

  // shrink the text until the whole card fits between header and footer
  var IN = 830, room = 976, s = 1, m;
  function measure() {
    function block(text, weight, px) {
      if (!text) return null;
      var font = weight + ' ' + Math.round(px * s) + 'px ' + BODY;
      x.font = font;
      return { font: font, lh: Math.round(px * s * 1.34), lines: wrap(text, IN - (weight === 400 ? 130 : 0)) };
    }
    var r = { scen: block(d.scenario, 500, 36), q: block(d.q, 700, 60) };
    r.opts = d.options.map(function (o) {
      var b = block(o, 400, 46); b.h = Math.max(Math.round(112 * s), b.lines.length * b.lh + Math.round(40 * s)); return b;
    });
    r.why = block(d.why, 400, 36);
    r.figH = fig ? Math.min(360 * s, fig.height * IN / fig.width) : 0;
    r.h = 120 + (r.scen ? r.scen.lines.length * r.scen.lh + 24 : 0) + r.q.lines.length * r.q.lh +
      (r.figH ? r.figH + 24 : 0) + 36 + r.opts.reduce(function (a, o) { return a + o.h + 18; }, 0) + 20 +
      (r.why ? r.why.lines.length * r.why.lh + 30 : 0);
    return r;
  }
  m = measure();
  while (m.h > room && s > .64) { s -= .02; m = measure(); }

  // a long situation makes the picture taller instead of the text tiny
  H = c.height = Math.max(1350, Math.ceil(m.h) + 374);

  // page: background, grid, and the theme's petals
  x.fillStyle = v('--bg-deep'); x.fillRect(0, 0, W, H);
  x.fillStyle = v('--grid-line');
  for (var g = 68; g < W; g += 68) x.fillRect(g, 0, 2, H);
  for (var k = 68; k < H; k += 68) x.fillRect(0, k, W, 2);
  if (document.documentElement.getAttribute('data-theme') === 'sakura') {
    x.fillStyle = '#f48fb1'; x.globalAlpha = .55;
    [[30,30,1.4],[205,25,.2],[380,20,1.2],[555,15,-.7],[730,10,.7],[935,35,.4],[47,281,1.6],[222,276,-.2],[397,271,1],[427,301,-.4],[602,296,.9],[777,291,-1],[952,286,.3],[1046,848,.3],[1062,1099,.2],[60,1240,-.5],[990,1255,.8]]
      .forEach(function (p) { x.beginPath(); x.ellipse(p[0], p[1], 18, 10, p[2], 0, 7); x.fill(); });
    x.globalAlpha = 1;
  }

  // frame: a band and a hairline, drawn first so the logo sits through it
  x.strokeStyle = v('--gold-bright');
  x.lineWidth = 14; x.strokeRect(36, 72, W - 72, H - 108);
  x.lineWidth = 3; x.strokeRect(56, 92, W - 112, H - 148);

  // header: logo centred on the top edge, name under it
  x.fillStyle = v('--bg-deep'); x.beginPath(); x.roundRect(462, 0, 156, 144, 36); x.fill();   // break in the frame
  if (logo) { x.save(); x.beginPath(); x.roundRect(480, 12, 120, 120, 26); x.clip(); x.drawImage(logo, 480, 12, 120, 120); x.restore(); }
  x.textBaseline = 'alphabetic'; x.textAlign = 'center';
  x.fillStyle = v('--muted'); x.font = '700 24px ' + BODY; x.fillText('PETER PARKER’S', W / 2, 172);
  x.fillStyle = v('--ink'); x.font = '800 66px ' + HEAD; x.fillText('LEA REVIEWER', W / 2, 232, W - 160);
  x.textAlign = 'left';

  var top = 258 + Math.max(0, (room - m.h) / 2);
  box(84, top, 912, m.h, 32, v('--bg-panel'));
  var y = top + 72;
  x.fillStyle = v('--gold-bright');
  var sec = String(d.section || 'Question').toUpperCase(), sp = 30;
  do { x.font = '700 ' + sp + 'px ' + BODY; sp--; } while (x.measureText(sec).width > IN && sp > 16);
  x.fillText(sec, 125, y);
  y += 30;
  function para(b, color) {
    x.font = b.font; x.fillStyle = color;
    b.lines.forEach(function (l) { y += b.lh; x.fillText(l, 125, y - b.lh * .25); });
  }
  if (m.scen) { para(m.scen, v('--muted')); y += 24; }
  para(m.q, v('--ink'));
  if (fig) {
    var fw = fig.width * m.figH / fig.height;
    box((W - fw) / 2 - 8, y + 16, fw + 16, m.figH + 16, 12, '#fff');   // drawings are often black on transparent
    x.drawImage(fig, (W - fw) / 2, y + 24, fw, m.figH); y += m.figH + 24;
  }
  y += 36;
  m.opts.forEach(function (o, i) {
    box(116, y, 848, o.h, 18, v('--bg-panel-2'));
    var right = i === d.answer;
    if (right) {
      x.save(); x.fillStyle = x.strokeStyle = v('--good'); x.beginPath(); x.roundRect(116, y, 848, o.h, 18);
      x.globalAlpha = .14; x.fill(); x.globalAlpha = 1; x.lineWidth = 6; x.stroke();
      x.font = '700 40px ' + BODY; x.textAlign = 'right'; x.fillText('✓', 944, y + o.h / 2 + 14); x.restore();
    }
    var ty = y + (o.h - o.lines.length * o.lh) / 2;
    x.font = '700 ' + Math.round(46 * s) + 'px ' + BODY; x.fillStyle = v('--gold-bright');
    x.fillText(String.fromCharCode(65 + i) + '.', 146, ty + o.lh * .75);
    x.font = o.font; x.fillStyle = v('--ink');
    o.lines.forEach(function (l, n) { x.fillText(l, 206, ty + n * o.lh + o.lh * .75); });
    y += o.h + 18;
  });
  if (m.why) { y += 6; para(m.why, v('--muted')); }

  x.textAlign = 'center';
  x.fillStyle = v('--muted'); x.font = '500 24px ' + BODY; x.fillText('peterparker1214.github.io/LEA-Reviewer', W / 2, H - 82);

  return c;
};

/* Icon buttons beside the question number: copy (or share) the question and,
   once answered, the version with the right choice marked. */
LEAShareCard.buttons = function (slot, data, answer, why) {
  var no = slot.querySelector('.page-no'), card = slot.querySelector('.bp-card');
  if (!no && !card) return;
  var verb = matchMedia('(pointer:coarse)').matches ? 'Share' : 'Copy';
  var ICON = {
    question: '<rect x="9" y="9" width="11" height="11" rx="2"/><path d="M5 15H4V4h11v1"/>',
    answer: '<rect x="5" y="4" width="14" height="17" rx="2"/><path d="M9 4V3h6v1M8.5 13l2.5 2.5 4.5-5"/>',
    done: '<path d="M5 12.5l4.5 4.5L19 7"/>',
    fail: '<path d="M6 6l12 12M18 6L6 18"/>'
  };
  function svg(k) { return '<svg viewBox="0 0 24 24" aria-hidden="true">' + ICON[k] + '</svg>'; }
  var row = document.createElement('span'); row.className = 'share-icons';
  function add(kind, extra) {
    var label = verb + (kind === 'answer' ? ' with answer' : ' question');
    var b = document.createElement('button'); b.type = 'button'; b.className = 'share-ic ' + kind;
    function show(k, text) { b.innerHTML = svg(k); b.title = text; b.setAttribute('aria-label', text); }
    show(kind, label);
    b.onclick = function () {
      function done(k, t) { b.disabled = false; show(k, t); setTimeout(function () { show(kind, label); }, 1800); }
      var png = LEAShareCard(Object.assign({}, data, extra)).then(function (c) {
        return new Promise(function (ok, no) { c.toBlob(function (p) { p ? ok(p) : no(new Error('no png')); }, 'image/png'); });
      });
      function save() {
        return png.then(function (p) {
          var a = document.createElement('a'); a.href = URL.createObjectURL(p); a.download = 'lea-question.png'; a.click();
          setTimeout(function () { URL.revokeObjectURL(a.href); }, 1000); done('done', 'Saved');
        });
      }
      b.disabled = true;   // dimmed while the picture is made
      // phones: the share sheet reaches Messenger more reliably than pasting
      var phone = matchMedia('(pointer:coarse)').matches && navigator.canShare &&
        navigator.canShare({ files: [new File([''], 'a.png', { type: 'image/png' })] });
      var job = phone
        ? png.then(function (p) { return navigator.share({ files: [new File([p], 'lea-question.png', { type: 'image/png' })] }); }).then(function () { done('done', 'Shared'); })
        // Safari only allows the copy if write() is called right away, with the promise
        : new Promise(function (ok) { ok(navigator.clipboard.write([new ClipboardItem({ 'image/png': png })])); }).then(function () { done('done', 'Copied'); });
      job.catch(function (e) {
        if (e && e.name === 'AbortError') { b.disabled = false; return; }   // share sheet closed
        return save().catch(function () { done('fail', 'Could not make the image'); });
      });
    };
    row.appendChild(b);
  }
  if (answer != null) add('answer', { answer: answer, why: why });   // left of copy, so copy stays put
  add('question', {});
  if (no) no.before(row); else card.prepend(row);   // exam and mixed cards have no number on them
};
