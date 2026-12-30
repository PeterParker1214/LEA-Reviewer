/*
 * LEAProgress — shared mastery tracker for "external module" quiz pages
 * (the pattern used by Structural, Building Utilities, Professional Practice,
 * Theory of Architecture, and any future subject built the same way).
 *
 * Each quiz question that's answered correctly at least once is "mastered".
 * Progress is namespaced by subjectId + moduleId. It's always cached in
 * localStorage (so the badges paint instantly and guests/offline still
 * work), and — once a signed-in session is available — it's also synced to
 * the same `progress` table (one JSON blob per user, namespaced by subject)
 * that Building Laws and History already use. That's what lets a subject
 * built on LEAProgress plug into the site-wide dashboard and the
 * get_leaderboard() RPC for free, with no per-subject sync code and no new
 * tables — same pattern, same table, just read/written by more pages now.
 *
 * To wire a new quiz module into this tracker:
 *   1. On the quiz page, include this script and set:
 *        const LEA_SUBJECT_ID = 'your-subject-id';
 *        const LEA_MODULE_ID  = 'your-module-id';
 *   2. Call LEAProgress.markMastered(LEA_SUBJECT_ID, LEA_MODULE_ID, qIndex)
 *      whenever a question is answered correctly.
 *   3. Call LEAProgress.recordRunScore(LEA_SUBJECT_ID, LEA_MODULE_ID, correct, total)
 *      when a full run finishes (for the "best score" display, if you have one).
 *
 * On the subject's index page, declare the module list and render the card:
 *   const MODULES = [{ id:'your-module-id', total:30, title:'...' }, ...];
 *   LEAProgress.renderOverallCard(document.getElementById('overallCard'), 'your-subject-id', MODULES);
 *   MODULES.forEach(m => LEAProgress.renderModuleBadge(document.getElementById('badge-'+m.id), 'your-subject-id', m.id, m.total));
 *
 * Sync starts itself as soon as this script loads — nothing extra to call.
 * A page only needs to react to it if it wants to re-render the moment
 * remote data lands; the existing `window.leaOnProgressReset` hook (already
 * defined on every page that uses this tracker, for the "reset all" button)
 * doubles as that signal, so no new hook is needed either.
 */
window.LEAProgress = (function () {
  const STORAGE_PREFIX = 'lea_progress_';
  const SUPABASE_URL = 'https://rjrrprbvsmflzncojbtq.supabase.co';
  const SUPABASE_ANON_KEY = 'sb_publishable_NcOypGF5CxQgEoNWjYqOnQ_oO3NR_1Y';

  function key(subjectId, moduleId) {
    return STORAGE_PREFIX + subjectId + '_' + moduleId + '_v1';
  }

  function loadLocal(subjectId, moduleId) {
    try {
      const raw = localStorage.getItem(key(subjectId, moduleId));
      if (raw) {
        const p = JSON.parse(raw);
        if (!Array.isArray(p.mastered)) p.mastered = [];
        return p;
      }
    } catch (e) {}
    return { mastered: [], bestCorrect: 0, bestTotal: 0, attempts: 0 };
  }

  function saveLocal(subjectId, moduleId, data) {
    try { localStorage.setItem(key(subjectId, moduleId), JSON.stringify(data)); } catch (e) {}
  }

  // ---- Remote sync (mirrors the Building Laws / History `progress` row) ----
  let sbClient = null;
  let syncUser = null;
  let fullData = null;       // whole multi-subject blob once loaded; null until a session syncs
  let saveTimer = null;
  let lastRenderCtx = null;  // {subjectId, moduleIds} from the most recent renderOverallCard call

  function ensureSbLib(cb) {
    if (window.supabase && window.supabase.createClient) { cb(); return; }
    const existing = document.querySelector('script[data-lea-supabase-lib]');
    if (existing) { existing.addEventListener('load', cb); return; }
    const s = document.createElement('script');
    s.src = 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/dist/umd/supabase.js';
    s.setAttribute('data-lea-supabase-lib', '1');
    s.onload = cb;
    document.head.appendChild(s);
  }

  function getClient() {
    if (!window.supabase || !window.supabase.createClient) return null;
    sbClient = window.leaClient ? window.leaClient() : (window.__leaSharedClient = window.__leaSharedClient ||
      window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY));
    return sbClient;
  }

  // Generic, module-shape-agnostic totals across ALL subjects in the row —
  // kept as top-level columns for reference, same as Building Laws does.
  // Leaderboards themselves read live from the `data` JSON via the RPC.
  function computeGlobalTotals(full) {
    let totalMastered = 0, scoreSum = 0, scoreCount = 0;
    Object.entries(full || {}).forEach(function ([subjId, subjectData]) {
      if (subjId === '__meta') return;
      Object.values(subjectData || {}).forEach(function (mp) {
        totalMastered += (mp.mastered || []).length;
        if (mp.bestTotal > 0) { scoreSum += (mp.bestCorrect / mp.bestTotal); scoreCount++; }
      });
    });
    return { totalMastered: totalMastered, avgScore: scoreCount > 0 ? (scoreSum / scoreCount) : 0 };
  }

  // Paths this page changed since it read the row: [metaKey] or
  // [subjectId, moduleId]. Only these are written back; everything else comes
  // fresh from the row, so a phone and a laptop open at the same time no
  // longer overwrite each other's streak, mock history or progress.
  const dirty = new Set();
  function touch(path) { if (fullData) dirty.add(JSON.stringify(path)); }

  // Lays this page's changes (read from fullData) over `row`. A module record
  // touched on both sides keeps every question either side mastered and the
  // better best score; flags and notes follow this page, the newer edit.
  function overlay(row, paths) {
    paths.forEach(function (k) {
      const path = JSON.parse(k);
      if (path.length === 1) {
        if (fullData[path[0]] === undefined) delete row[path[0]];
        else row[path[0]] = fullData[path[0]];
        return;
      }
      const mine = fullData[path[0]] && fullData[path[0]][path[1]];
      if (!row[path[0]]) row[path[0]] = {};
      const theirs = row[path[0]][path[1]];
      if (!mine) { delete row[path[0]][path[1]]; return; }
      const merged = Object.assign({}, mine);
      if (theirs) {
        merged.mastered = Array.from(new Set((theirs.mastered || []).concat(mine.mastered || [])));
        if ((theirs.bestCorrect || 0) > (mine.bestCorrect || 0)) {
          merged.bestCorrect = theirs.bestCorrect;
          merged.bestTotal = theirs.bestTotal;
        }
        merged.attempts = Math.max(theirs.attempts || 0, mine.attempts || 0);
        if (theirs.aced) merged.aced = true;
      }
      row[path[0]][path[1]] = merged;
    });
    return row;
  }

  // ponytail: read-then-write, not atomic. Two devices saving in the same
  // ~100ms can still lose one write; a jsonb-merge RPC closes that if it shows up.
  let pushing = false;
  function doPush() {
    if (!syncUser || !sbClient || !fullData || pushing || !dirty.size) return;
    pushing = true;
    const paths = Array.from(dirty);
    dirty.clear();
    const userId = syncUser.id;
    sbClient.from('progress').select('data').eq('user_id', userId).maybeSingle().then(function (res) {
      if (res.error) throw res.error;
      const merged = overlay((res.data && res.data.data) || {}, paths);
      const totals = computeGlobalTotals(merged);
      return sbClient.from('progress').upsert({
        user_id: userId,
        data: merged,
        total_mastered: totals.totalMastered,
        avg_best_score: totals.avgScore,
        updated_at: new Date().toISOString()
      }).then(function (w) {
        if (w.error) throw w.error;
        // Anything changed while this was in flight is still dirty; keep it.
        fullData = overlay(merged, Array.from(dirty));
        pushing = false;
        if (dirty.size) pushRemote();
      });
    }).catch(function () {
      // Offline or refused: keep the changes for the next save or page-hide.
      paths.forEach(function (k) { dirty.add(k); });
      pushing = false;
    });
  }

  function pushRemote() {
    if (!syncUser || !sbClient || !fullData) return;
    clearTimeout(saveTimer);
    saveTimer = setTimeout(function () { saveTimer = null; doPush(); }, 600);
  }

  // A debounced write still pending when the page goes away used to be dropped
  // on the floor: answer the last question, close the tab within 600ms, and
  // that write never happened. Progress survives in the local cache and gets
  // folded back up by the migration on a later load, but meta values (streak,
  // mock-exam history) read remote-first and would simply lose the update.
  // ---- Mastery events (weekly standings) --------------------------------
  //
  // Progress records WHICH questions are mastered but never WHEN, so a
  // time-windowed leaderboard cannot be answered from it. Each first mastery
  // is dated here instead, in its own append-only table.
  //
  // Queued before it is sent, and flushed on the same signals as progress:
  // studying on a train must not silently lose a day's count. Duplicates are
  // harmless — the table's unique index collapses them — so a retry that
  // double-sends costs nothing.
  //
  // Deliberately fire-and-forget with respect to the UI: a failed send must
  // never block or alter what the reader sees about their own progress, which
  // is stored separately and authoritative.
  const MASTERY_QUEUE_KEY = 'lea_mastery_queue_v1';

  function readMasteryQueue() {
    try { return JSON.parse(localStorage.getItem(MASTERY_QUEUE_KEY) || '[]'); }
    catch (e) { return []; }
  }
  function writeMasteryQueue(q) {
    try { localStorage.setItem(MASTERY_QUEUE_KEY, JSON.stringify(q)); } catch (e) {}
  }

  function recordMasteryEvent(subjectId, moduleId, qIndex) {
    const q = readMasteryQueue();
    q.push({ s: subjectId, m: moduleId, q: qIndex });
    // A runaway queue would be a storage problem, not a standings problem.
    writeMasteryQueue(q.length > 2000 ? q.slice(-2000) : q);
    flushMasteryQueue();
  }

  let masteryFlushing = false;
  function flushMasteryQueue() {
    if (masteryFlushing || !sbClient || !syncUser) return;
    const q = readMasteryQueue();
    if (q.length === 0) return;
    masteryFlushing = true;
    const batch = q.slice(0, 200);
    const rows = batch.map(function (e) {
      return { user_id: syncUser.id, subject_id: e.s, module_id: e.m, q_index: e.q };
    });
    sbClient.from('mastery_events')
      .upsert(rows, { onConflict: 'user_id,subject_id,module_id,q_index', ignoreDuplicates: true })
      .then(function (res) {
        masteryFlushing = false;
        if (res && res.error) {
          // Includes "table does not exist" on a deployment that has not run
          // weekly-standings-setup.sql. Keep the queue and try again later
          // rather than dropping a record we cannot recreate.
          return;
        }
        writeMasteryQueue(readMasteryQueue().slice(batch.length));
        if (readMasteryQueue().length) flushMasteryQueue();
      })
      .catch(function () { masteryFlushing = false; });
  }

  // Flush on the way out. visibilitychange:hidden is the signal that actually
  // fires on mobile, where 'unload' frequently never does.
  function flushPendingPush() {
    flushMasteryQueue();
    if (!saveTimer) return;
    clearTimeout(saveTimer);
    saveTimer = null;
    doPush();
  }
  if (typeof window !== 'undefined' && window.addEventListener) {
    window.addEventListener('pagehide', flushPendingPush);
  }
  if (typeof document !== 'undefined' && document.addEventListener) {
    document.addEventListener('visibilitychange', function () {
      if (document.visibilityState === 'hidden') flushPendingPush();
    });
  }

  // One-time catch-up for a browser that built up local progress before this
  // subject synced: fold anything richer on the local side into fullData.
  // Doesn't clobber remote progress that's already ahead (e.g. from another
  // device) — takes the union of mastered questions and the better best score.
  function migrateLocalIntoRemote(subjectId, moduleIds) {
    if (!fullData) return false;
    let changed = false;
    if (!fullData[subjectId]) fullData[subjectId] = {};
    moduleIds.forEach(function (moduleId) {
      const local = loadLocal(subjectId, moduleId);
      const localHasProgress = (local.mastered && local.mastered.length > 0) || local.bestTotal > 0;
      if (!localHasProgress) return;
      const remote = fullData[subjectId][moduleId];
      if (!remote) {
        fullData[subjectId][moduleId] = local;
        touch([subjectId, moduleId]);
        changed = true;
        return;
      }
      const mergedMastered = Array.from(new Set((remote.mastered || []).concat(local.mastered || [])));
      const localBetter = (local.bestCorrect || 0) > (remote.bestCorrect || 0);

      // Flags and notes are per-question annotations living in this same
      // object. The merged record used to be rebuilt from four named fields
      // only, which silently dropped both: flag a question on your phone,
      // then open a laptop whose cache knew one extra mastered question, and
      // the merge would push a stripped record back and destroy the flags and
      // notes on every device. Union them instead, and keep any other field
      // the record happens to carry by building on top of `remote`.
      const mergedFlagged = Array.from(new Set((remote.flagged || []).concat(local.flagged || [])));
      // On a same-question conflict the already-synced value wins: another
      // device deliberately saved it, and there's no timestamp to judge by.
      // Local-only notes still get rescued.
      const mergedNotes = Object.assign({}, local.notes || {}, remote.notes || {});

      const gainedFlags = mergedFlagged.length !== (remote.flagged || []).length;
      const gainedNotes = Object.keys(mergedNotes).length !== Object.keys(remote.notes || {}).length;

      if (mergedMastered.length !== (remote.mastered || []).length || localBetter || gainedFlags || gainedNotes || (local.aced && !remote.aced)) {
        const merged = Object.assign({}, remote, {
          mastered: mergedMastered,
          bestCorrect: localBetter ? local.bestCorrect : remote.bestCorrect,
          bestTotal: localBetter ? local.bestTotal : remote.bestTotal,
          attempts: Math.max(remote.attempts || 0, local.attempts || 0)
        });
        if (local.aced) merged.aced = true;
        if (mergedFlagged.length) merged.flagged = mergedFlagged;
        if (Object.keys(mergedNotes).length) merged.notes = mergedNotes;
        fullData[subjectId][moduleId] = merged;
        touch([subjectId, moduleId]);
        changed = true;
      }
    });
    return changed;
  }

  // lastRenderCtx only ever covers the one subject whose overall card was
  // rendered — and subject.html draws its own, so the JSON subjects never
  // register one at all. Scan the local cache directly instead: work done
  // while the remote row was unreachable would otherwise sit in localStorage
  // unused, invisible from the moment a later load replaced it with the
  // server's copy. Keys are `lea_progress_<subjectId>_<moduleId>_v1`, and no
  // id contains an underscore, so the split is unambiguous.
  function migrateAllLocalIntoRemote() {
    if (!fullData) return false;
    const bySubject = {};
    let n = 0;
    try { n = localStorage.length; } catch (e) { return false; }
    for (let i = 0; i < n; i++) {
      let k = null;
      try { k = localStorage.key(i); } catch (e) { continue; }
      if (!k || k.indexOf(STORAGE_PREFIX) !== 0 || k.slice(-3) !== '_v1') continue;
      const body = k.slice(STORAGE_PREFIX.length, -3);
      const us = body.indexOf('_');
      if (us <= 0 || us === body.length - 1) continue;
      const subjectId = body.slice(0, us);
      const moduleId = body.slice(us + 1);
      (bySubject[subjectId] = bySubject[subjectId] || []).push(moduleId);
    }
    let changed = false;
    Object.keys(bySubject).forEach(function (subjectId) {
      if (migrateLocalIntoRemote(subjectId, bySubject[subjectId])) changed = true;
    });
    return changed;
  }

  function runPendingMigration() {
    if (!fullData) return;
    if (migrateAllLocalIntoRemote()) pushRemote();
  }

  function loadRow(user) {
    syncUser = user;
    // maybeSingle(), not single(): a missing row must be distinguishable from
    // a failed read. single() reports both as an error with data:null, so a
    // transient network blip or RLS hiccup looked exactly like a brand-new
    // user — fullData was set to {}, every read went empty, and the next
    // write upserted that empty blob straight over the real row, wiping all
    // of the user's progress on every device. maybeSingle() gives
    // {data:null, error:null} only when the row genuinely isn't there.
    sbClient.from('progress').select('data').eq('user_id', user.id).maybeSingle().then(function (res) {
      if (res && res.error) {
        // Couldn't read it. Leave fullData null so reads fall back to the
        // local cache and nothing can push over remote progress we haven't
        // seen. The next sign-in or page load retries.
        return;
      }
      if (res && res.data) {
        const row = res.data.data || {};
        fullData = fullData ? overlay(row, Array.from(dirty)) : row;
      } else {
        fullData = {};
        sbClient.from('progress').insert({ user_id: user.id, data: {} }).then(function () {});
      }
      runPendingMigration();
      // Anything queued while signed out or offline goes now.
      flushMasteryQueue();
      if (typeof window.leaOnProgressReset === 'function') window.leaOnProgressReset();
    });
  }

  let syncStarted = false;
  function initSync() {
    if (syncStarted) return;
    syncStarted = true;
    ensureSbLib(function () {
      const sb = getClient();
      if (!sb) return;
      sb.auth.onAuthStateChange(function (event, session) {
        if (event === 'SIGNED_IN' && session) loadRow(session.user);
        if (event === 'SIGNED_OUT') { syncUser = null; fullData = null; dirty.clear(); }
      });
      sb.auth.getSession().then(function (res) {
        const session = res && res.data && res.data.session;
        if (session) loadRow(session.user);
      });
    });
  }

  // ---- Top-level meta keys (streak, mock-exam history, etc) ----
  // Same blob as subject/module progress (a sibling of __meta), so it rides
  // the same local-cache + debounced-remote-sync plumbing above with no new
  // storage mechanism. Local cache is a read-through bridge before sync
  // finishes, not a full offline merge — a value written locally while
  // signed out (or before the first sync completes) can be superseded by
  // whatever the remote row has once it loads, same as any other cold start.
  function loadMeta(key) {
    if (fullData && fullData[key] !== undefined) return fullData[key];
    try {
      const raw = localStorage.getItem('lea_meta_v1_' + key);
      if (raw) return JSON.parse(raw);
    } catch (e) {}
    return null;
  }

  function saveMeta(key, value) {
    try { localStorage.setItem('lea_meta_v1_' + key, JSON.stringify(value)); } catch (e) {}
    if (fullData) {
      fullData[key] = value;
      touch([key]);
      pushRemote();
    }
  }

  // ---- Public, sync-aware read/write (same signatures as before) ----
  function load(subjectId, moduleId) {
    if (fullData) {
      if (!fullData[subjectId]) fullData[subjectId] = {};
      const p = fullData[subjectId][moduleId];
      if (p) return p;
      return { mastered: [], bestCorrect: 0, bestTotal: 0, attempts: 0 };
    }
    return loadLocal(subjectId, moduleId);
  }

  function save(subjectId, moduleId, data) {
    saveLocal(subjectId, moduleId, data); // keep the local cache warm regardless
    if (fullData) {
      if (!fullData[subjectId]) fullData[subjectId] = {};
      fullData[subjectId][moduleId] = data;
      touch([subjectId, moduleId]);
      pushRemote();
    }
  }

  function markMastered(subjectId, moduleId, qIndex) {
    const p = load(subjectId, moduleId);
    if (p.mastered.indexOf(qIndex) === -1) {
      p.mastered.push(qIndex);
      save(subjectId, moduleId, p);
      // This branch IS "first time mastered" — the only moment worth dating,
      // and the only hook weekly standings needs.
      recordMasteryEvent(subjectId, moduleId, qIndex);
    }
    return p;
  }

  function recordRunScore(subjectId, moduleId, correct, total) {
    const p = load(subjectId, moduleId);
    p.attempts = (p.attempts || 0) + 1;
    if (p.attempts === 1 && total >= 10 && correct === total) p.aced = true;
    if (!p.bestTotal || correct > p.bestCorrect) {
      p.bestCorrect = correct;
      p.bestTotal = total;
    }
    save(subjectId, moduleId, p);
    return p;
  }

  function reset(subjectId, moduleId) {
    try { localStorage.removeItem(key(subjectId, moduleId)); } catch (e) {}
    if (fullData && fullData[subjectId]) {
      delete fullData[subjectId][moduleId];
      touch([subjectId, moduleId]);
      pushRemote();
    }
  }

  function resetSubject(subjectId, moduleIds) {
    moduleIds.forEach(function (id) { reset(subjectId, id); });
  }

  function masteredCount(subjectId, moduleId, total) {
    const p = load(subjectId, moduleId);
    let c = p.mastered.length;
    if (total) c = Math.min(c, total);
    return c;
  }

  function subjectTotals(subjectId, modules) {
    let totalMastered = 0, totalQuestions = 0, modulesDone = 0;
    modules.forEach(function (m) {
      const c = masteredCount(subjectId, m.id, m.total);
      totalMastered += c;
      totalQuestions += m.total;
      if (m.total > 0 && c >= m.total) modulesDone++;
    });
    return { totalMastered: totalMastered, totalQuestions: totalQuestions, modulesDone: modulesDone };
  }

  function renderOverallCard(container, subjectId, modules) {
    if (!container) return;
    lastRenderCtx = { subjectId: subjectId, moduleIds: modules.map(function (m) { return m.id; }) };
    if (fullData && migrateLocalIntoRemote(subjectId, lastRenderCtx.moduleIds)) pushRemote();
    const t = subjectTotals(subjectId, modules);
    const pct = t.totalQuestions > 0 ? Math.round((t.totalMastered / t.totalQuestions) * 100) : 0;
    container.innerHTML =
      '<div class="overall-title"><span>Overall Progress</span>' +
      '<button class="reset-all" id="leaResetAllBtn">Reset all progress</button></div>' +
      '<div class="overall-stats-row">' +
        '<div class="overall-stat"><div class="num">' + t.totalMastered + '</div><div class="lbl">Questions mastered</div></div>' +
        '<div class="overall-stat"><div class="num">' + t.modulesDone + ' / ' + modules.length + '</div><div class="lbl">Modules fully mastered</div></div>' +
      '</div>' +
      '<div class="overall-bar-track"><div class="overall-bar-fill" style="width:' + pct + '%;"></div></div>' +
      '<div class="overall-bar-caption"><span>' + t.totalMastered + ' of ' + t.totalQuestions + ' questions mastered across all modules</span><span>' + pct + '%</span></div>';
    const btn = container.querySelector('#leaResetAllBtn');
    if (btn) {
      btn.addEventListener('click', async function () {
        const message = 'Reset all progress for this subject? This clears mastered questions and best scores for every module.';
        // Pages that include assets/lea-confirm.js get the in-page sheet,
        // which also works in the embedded browsers that silently suppress
        // native confirm(). The rest fall back to confirm() — same behaviour
        // they had before, so including the helper is an upgrade, not a
        // requirement.
        const ok = window.LEAConfirm
          ? await window.LEAConfirm(message, { title: 'Reset all progress', yes: 'Reset progress' })
          : confirm(message);
        if (!ok) return;
        resetSubject(subjectId, modules.map(function (m) { return m.id; }));
        renderOverallCard(container, subjectId, modules);
        if (typeof window.leaOnProgressReset === 'function') window.leaOnProgressReset();
      });
    }
  }

  function renderModuleBadge(el, subjectId, moduleId, total) {
    if (!el) return;
    const c = masteredCount(subjectId, moduleId, total);
    const pct = total > 0 ? Math.round((c / total) * 100) : 0;
    el.innerHTML =
      '<div class="mp-bar-track"><div class="mp-bar-fill" style="width:' + pct + '%;"></div></div>' +
      '<div class="mp-cap">' + c + ' / ' + total + ' mastered</div>';
  }

  initSync();

  return {
    load: load,
    save: save,
    markMastered: markMastered,
    recordRunScore: recordRunScore,
    reset: reset,
    resetSubject: resetSubject,
    masteredCount: masteredCount,
    subjectTotals: subjectTotals,
    renderOverallCard: renderOverallCard,
    renderModuleBadge: renderModuleBadge,
    loadMeta: loadMeta,
    saveMeta: saveMeta,
    key: key,
    initSync: initSync
  };
})();
