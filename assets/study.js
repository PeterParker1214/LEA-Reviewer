/* LEA Reviewer — study techniques from learning research, kept as pure
 * functions so tools/tests/study.test.js can run them in Node.
 *
 *  - Confidence ("How sure are you?"): errors made with high confidence are
 *    the most likely to be corrected by feedback, and also the most likely to
 *    come back later (Butterfield & Metcalfe 2001; Butler et al. 2011). So a
 *    "Sure" miss is saved for the Daily Drill, and a correct "Guess" is not
 *    counted as mastered.
 *  - Recall first: typing an answer before seeing the choices is a stronger
 *    test than recognising it among them (Dunlosky et al. 2013).
 *  - Interleaving: mixing a subject's modules beats finishing one at a time,
 *    most of all for look-alike material (Brunmair & Richter 2019, g = 0.42).
 *  - First tries: guessing before you know is itself useful (pretesting
 *    effect, Kornell, Hays & Bjork 2009), so first-time misses are framed that way.
 *
 * Settings live in localStorage 'leaStudy': { confidence (default on), recall (default off), dog (default off) }.
 */
(function (root) {
  var KEY = 'leaStudy';

  function settings() {
    var s = {};
    try { s = JSON.parse(root.localStorage.getItem(KEY) || '{}') || {}; } catch (e) {}
    return { confidence: s.confidence !== false, recall: s.recall === true, dog: s.dog === true };
  }
  function setSetting(name, value) {
    var s = settings();
    s[name] = !!value;
    try { root.localStorage.setItem(KEY, JSON.stringify(s)); } catch (e) {}
    return s;
  }

  // Questions whose choices can't be recalled from memory: "all of the above",
  // figure letters, true/false, one-character options.
  var ABOVE = /\b(all|none|both)\s+of\s+the\s+(above|these|foregoing)\b/i;
  function recallable(item) {
    if (!item || !Array.isArray(item.o) || item.o.length < 2) return false;
    return !item.o.some(function (o) {
      if (typeof o !== 'string') return true;   // "Both A and B" built from letters
      o = o.trim();
      return o.length < 2 || ABOVE.test(o) || /^fig(ure)?\.?\s*[a-h]\b/i.test(o) || /^(true|false)\.?$/i.test(o);
    });
  }

  // What one answer means, given how sure the reader said they were.
  // conf: 'guess' | 'unsure' | 'sure' | null (not asked).
  function outcome(isCorrect, conf, firstTry) {
    return {
      master: isCorrect && conf !== 'guess',
      sureWrongAdd: !isCorrect && conf === 'sure',
      sureWrongClear: isCorrect && conf !== 'guess',
      verdict: isCorrect
        ? (conf === 'guess' ? 'lucky' : 'correct')
        : (conf === 'sure' ? 'surewrong' : (firstTry ? 'firstguess' : 'missed'))
    };
  }

  // Keeps p.sureWrong (question indexes answered wrong while "Sure") in step.
  // Returns true when the record changed and needs saving.
  function applySureWrong(p, qIndex, o) {
    var a = Array.isArray(p.sureWrong) ? p.sureWrong.slice() : [];
    var i = a.indexOf(qIndex);
    if (o.sureWrongAdd && i === -1) a.push(qIndex);
    else if (o.sureWrongClear && i !== -1) a.splice(i, 1);
    else return false;
    if (a.length) p.sureWrong = a; else delete p.sureWrong;
    return true;
  }

  // Loose match between what was typed and the right choice.
  function norm(s) { return String(s || '').toLowerCase().replace(/\([^)]*\)/g, ' ').replace(/[^a-z0-9.]+/g, ' ').trim(); }
  function matches(typed, answer) {
    var t = norm(typed), a = norm(answer);
    if (t.length < 2 || !a) return false;
    if (t === a) return true;
    if (t.length >= 3 && (a.indexOf(t) !== -1 || t.indexOf(a) !== -1)) return true;
    var tw = t.split(' '), aw = a.split(' ').filter(function (w) { return w.length > 2; });
    if (!aw.length) return false;
    var hit = aw.filter(function (w) { return tw.indexOf(w) !== -1; }).length;
    return hit / aw.length >= 0.6;
  }

  function shuffle(arr, rnd) {
    var a = arr.slice(); rnd = rnd || Math.random;
    for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(rnd() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; }
    return a;
  }

  // Orders cells so neighbours come from different modules where possible:
  // each step takes from the fullest module that isn't the one just shown.
  function interleave(cells, rnd) {
    var groups = {};
    shuffle(cells, rnd).forEach(function (c) {
      var k = c.subjectId + '/' + c.moduleId;
      (groups[k] = groups[k] || []).push(c);
    });
    var out = [], last = null;
    for (var n = cells.length; n > 0; n--) {
      var best = null;
      Object.keys(groups).forEach(function (k) {
        if (!groups[k].length || (k === last && Object.keys(groups).some(function (o) { return o !== k && groups[o].length; }))) return;
        if (!best || groups[k].length > groups[best].length) best = k;
      });
      out.push(groups[best].shift()); last = best;
    }
    return out;
  }

  // Mixed review of one subject: mostly what still needs work (unmastered or
  // confidently wrong), plus some mastered ones so they stay fresh.
  function mixPool(index, subjectId, size, rnd) {
    size = size || 20;
    var cells = index.filter(function (c) { return c.subjectId === subjectId; });
    var due = shuffle(cells.filter(function (c) { return !c.mastered || c.sureWrong; }), rnd);
    var kept = shuffle(cells.filter(function (c) { return c.mastered && !c.sureWrong; }), rnd);
    var wantDue = Math.round(size * 0.7);
    var take = due.slice(0, wantDue);
    take = take.concat(kept.slice(0, size - take.length));
    if (take.length < size) take = take.concat(due.slice(wantDue, wantDue + size - take.length));
    return interleave(take, rnd);
  }

  root.LEAStudy = {
    settings: settings, setSetting: setSetting, recallable: recallable, outcome: outcome,
    applySureWrong: applySureWrong, matches: matches, interleave: interleave, mixPool: mixPool
  };
})(typeof window !== 'undefined' ? window : globalThis);
