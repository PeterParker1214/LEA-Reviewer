// node tools/tests/study.test.js — checks assets/study.js
const assert = require('assert');
globalThis.localStorage = { _: {}, getItem(k) { return this._[k] || null; }, setItem(k, v) { this._[k] = v; } };
require('../../assets/study.js');
const S = globalThis.LEAStudy;

// settings: confidence on, recall off by default; toggles persist
assert.deepStrictEqual(S.settings(), { confidence: true, recall: false, dog: false });
S.setSetting('recall', true); S.setSetting('confidence', false);
assert.deepStrictEqual(S.settings(), { confidence: false, recall: true, dog: false });

// recallable
assert(S.recallable({ o: ['Sanding Sealer', 'Wood Primer', 'Enamel', 'Lacquer'] }));
assert(!S.recallable({ o: ['Figure A', 'Figure B', 'Figure C', 'Figure D'] }));
assert(!S.recallable({ o: ['Glass', 'Steel', 'All of the above', 'Wood'] }));
assert(!S.recallable({ o: ['True', 'False'] }));

// outcomes
assert.deepStrictEqual(S.outcome(true, 'guess', false), { master: false, sureWrongAdd: false, sureWrongClear: false, verdict: 'lucky' });
assert.strictEqual(S.outcome(true, 'sure', false).master, true);
assert.strictEqual(S.outcome(true, null, false).master, true);              // confidence off: unchanged behaviour
assert.strictEqual(S.outcome(false, 'sure', true).verdict, 'surewrong');
assert.strictEqual(S.outcome(false, 'unsure', true).verdict, 'firstguess');
assert.strictEqual(S.outcome(false, null, false).verdict, 'missed');

// sureWrong bookkeeping
const p = {};
assert(S.applySureWrong(p, 4, S.outcome(false, 'sure')));
assert.deepStrictEqual(p.sureWrong, [4]);
assert(!S.applySureWrong(p, 4, S.outcome(false, 'sure')));                  // no duplicate
assert(!S.applySureWrong(p, 4, S.outcome(true, 'guess')));                  // lucky guess doesn't clear it
assert(S.applySureWrong(p, 4, S.outcome(true, 'unsure')));
assert.strictEqual(p.sureWrong, undefined);

// recall matching
assert(S.matches('sanding sealer', 'Sanding Sealer'));
assert(S.matches('acrylic', 'Acrylic Paint'));
assert(S.matches('the friction hinge', 'Friction Hinge'));
assert(!S.matches('primer', 'Sanding Sealer'));
assert(!S.matches('', 'Sanding Sealer'));

// mixPool: interleaved (no neighbours from one module), mostly due items
let seed = 7; const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
const idx = [];
for (let m = 0; m < 4; m++) for (let q = 0; q < 30; q++) idx.push({ subjectId: 's', moduleId: 'm' + m, qIndex: q, mastered: q % 3 === 0, sureWrong: q === 3 });
idx.push({ subjectId: 'other', moduleId: 'x', qIndex: 0, mastered: false });
const pool = S.mixPool(idx, 's', 20, rnd);
assert.strictEqual(pool.length, 20);
assert(pool.every(c => c.subjectId === 's'));
for (let i = 1; i < pool.length; i++) assert.notStrictEqual(pool[i].moduleId, pool[i - 1].moduleId, 'neighbours share a module at ' + i);
assert(pool.filter(c => !c.mastered || c.sureWrong).length >= 14);

console.log('STUDY OK');
