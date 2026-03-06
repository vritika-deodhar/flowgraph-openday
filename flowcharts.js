/* ═══════════════════════════════════════════════════════════════
   flowcharts.js — Kid-Friendly Flowchart Puzzle Generator
   Simple arithmetic only: +, -, ×, basic comparisons.
   NO Math.floor, NO %, NO bitwise ops, NO advanced functions.
   Designed for school children learning flowcharts.
   50 unique templates  (Easy 20 · Medium 16 · Hard 14)
   ═══════════════════════════════════════════════════════════════ */

const FlowchartGenerator = (function () {

  /* ── helpers ── */
  function rand(a, b) { return Math.floor(Math.random() * (b - a + 1)) + a; }
  function pick(arr) { return arr[rand(0, arr.length - 1)]; }
  function shuffle(a) { for (let i = a.length - 1; i > 0; i--) { const j = rand(0, i);[a[i], a[j]] = [a[j], a[i]]; } return a; }

  /* ── mini interpreter ── */
  function evalCond(cond, vars) {
    try {
      const fn = new Function('vars', 'with(vars){ return (' + cond + '); }');
      return !!fn(vars);
    } catch { return false; }
  }

  function execSingle(code, vars) {
    const m = code.match(/^([A-Za-z_]\w*)\s*=\s*(.+)$/);
    if (m) {
      const lhs = m[1];
      const rhs = m[2];
      const fn = new Function('vars', 'with(vars){ return (' + rhs + '); }');
      vars[lhs] = fn(vars);
    } else {
      const fn = new Function('vars', 'with(vars){ ' + code + ' }');
      fn(vars);
    }
  }

  function execStmt(stmt, vars) {
    try {
      const s = stmt.trim();
      if (s.startsWith('if ') || s.startsWith('if(')) {
        const m = s.match(/if\s*\((.+?)\)\s*(.+)/);
        if (m) {
          let body = m[2];
          const elseIdx = body.search(/;\s*else\s+|(?<=\S)\s+else\s+/);
          if (elseIdx !== -1) {
            const thenPart = body.substring(0, elseIdx).replace(/;$/, '').trim();
            const elsePart = body.substring(elseIdx).replace(/^;\s*else\s+/, '').replace(/^\s*else\s+/, '').trim();
            if (evalCond(m[1], vars)) execStmt(thenPart, vars);
            else execStmt(elsePart, vars);
          } else {
            if (evalCond(m[1], vars)) execStmt(body, vars);
          }
          return;
        }
      }
      if (s.includes(';')) {
        s.split(';').map(x => x.trim()).filter(Boolean).forEach(x => execSingle(x, vars));
      } else {
        execSingle(s, vars);
      }
    } catch (e) { console.warn('exec', stmt, e); }
  }

  function simulate(nodes, edges, input) {
    const vars = Object.assign({}, input);
    const nextMap = {};
    edges.forEach(e => { if (!nextMap[e.from]) nextMap[e.from] = []; nextMap[e.from].push(e); });
    let node = nodes.find(n => n.type === 'oval' && /start/i.test(n.text));
    const outs = nextMap[node.id];
    if (outs && outs[0]) node = nodes.find(n => n.id === outs[0].to);
    let safety = 2000;
    const trace = [];
    while (node && safety-- > 0) {
      trace.push({ id: node.id, text: node.text, vars: JSON.parse(JSON.stringify(vars)) });
      if (node.type === 'rect') {
        execStmt(node.text, vars);
        const o = nextMap[node.id];
        node = o && o[0] ? nodes.find(n => n.id === o[0].to) : null;
      } else if (node.type === 'diamond') {
        const val = evalCond(node.text, vars);
        const o = nextMap[node.id] || [];
        const chosen = o.find(e => (e.label || '').toLowerCase() === (val ? 'yes' : 'no')) || o[0];
        node = chosen ? nodes.find(n => n.id === chosen.to) : null;
      } else if (node.type === 'oval') {
        const ov = node.outputVar;
        let val;
        if (ov && ov.includes(',')) val = ov.split(',').map(k => k.trim() + '=' + vars[k.trim()]).join(', ');
        else val = vars[ov] !== undefined ? vars[ov] : '?';
        trace.push({ id: node.id, text: 'END', vars: JSON.parse(JSON.stringify(vars)), out: val });
        return { out: val, trace };
      }
    }
    return { out: '?', trace };
  }

  /* ── distractor choices (kept for fallback) ── */
  function makeChoices(correct) {
    const c = Number(correct);
    if (isNaN(c) || typeof correct === 'string' && !/^-?\d+$/.test(correct.toString())) {
      const pool = [correct, correct + '?', 'None', '0'];
      shuffle(pool);
      if (!pool.includes(correct)) pool[0] = correct;
      const idx = pool.indexOf(correct);
      return { choices: pool.map(String), answer: idx };
    }
    const offsets = shuffle([1, 2, 3, 4, 5, 7, 10, -1, -2, -3, -5]);
    const distractors = new Set();
    for (const o of offsets) { if (distractors.size >= 3) break; const v = c + o; if (v !== c && v >= 0) distractors.add(v); }
    while (distractors.size < 3) distractors.add(c + rand(6, 20));
    const pool = shuffle([c, ...distractors]);
    return { choices: pool.map(String), answer: pool.indexOf(c) };
  }

  /* ══════════════════════════════════════════════════════════
     KID-FRIENDLY TEMPLATE LIBRARY  —  50 TEMPLATES
     EASY   (20) — 1 comparison or 1 operation, NO loops
     MEDIUM (16) — multiple operations + comparisons, NO loops
     HARD   (14) — loops / iteration
     ══════════════════════════════════════════════════════════ */

  /* ═══════════════════════════════════════
     EASY TEMPLATES  (E1 – E20)
     ═══════════════════════════════════════ */

  /* E1 */
  function tplSimpleAdd() {
    const A = rand(2, 30), B = rand(2, 30);
    const nodes = [
      { id: 'S', type: 'oval', text: 'Start', x: 300, y: 30 },
      { id: 'P1', type: 'rect', text: 'result = A + B', x: 300, y: 160 },
      { id: 'E', type: 'oval', text: 'Output result', x: 300, y: 300, outputVar: 'result' }
    ];
    const edges = [{ from: 'S', to: 'P1' }, { from: 'P1', to: 'E' }];
    const input = { A, B };
    const r = simulate(nodes, edges, input);
    const ch = makeChoices(r.out);
    return { id: uid(), difficulty: 'easy', title: 'Add Two Numbers', description: 'What is A + B?', input, nodes, edges, choices: ch.choices, answer: ch.answer, explanation: A + ' + ' + B + ' = ' + r.out + '.', _trace: r.trace };
  }

  /* E2 */
  function tplSimpleSub() {
    let A = rand(10, 40), B = rand(2, 15);
    if (B > A) { const t = A; A = B; B = t; }
    const nodes = [
      { id: 'S', type: 'oval', text: 'Start', x: 300, y: 30 },
      { id: 'P1', type: 'rect', text: 'result = A - B', x: 300, y: 160 },
      { id: 'E', type: 'oval', text: 'Output result', x: 300, y: 300, outputVar: 'result' }
    ];
    const edges = [{ from: 'S', to: 'P1' }, { from: 'P1', to: 'E' }];
    const input = { A, B };
    const r = simulate(nodes, edges, input);
    const ch = makeChoices(r.out);
    return { id: uid(), difficulty: 'easy', title: 'Subtract Two Numbers', description: 'What is A - B?', input, nodes, edges, choices: ch.choices, answer: ch.answer, explanation: A + ' - ' + B + ' = ' + r.out + '.', _trace: r.trace };
  }

  /* E3 */
  function tplSimpleMul() {
    const A = rand(2, 12), B = rand(2, 10);
    const nodes = [
      { id: 'S', type: 'oval', text: 'Start', x: 300, y: 30 },
      { id: 'P1', type: 'rect', text: 'result = A * B', x: 300, y: 160 },
      { id: 'E', type: 'oval', text: 'Output result', x: 300, y: 300, outputVar: 'result' }
    ];
    const edges = [{ from: 'S', to: 'P1' }, { from: 'P1', to: 'E' }];
    const input = { A, B };
    const r = simulate(nodes, edges, input);
    const ch = makeChoices(r.out);
    return { id: uid(), difficulty: 'easy', title: 'Multiply Two Numbers', description: 'What is A × B?', input, nodes, edges, choices: ch.choices, answer: ch.answer, explanation: A + ' × ' + B + ' = ' + r.out + '.', _trace: r.trace };
  }

  /* E4 */
  function tplDoubleIt() {
    const A = rand(3, 50);
    const nodes = [
      { id: 'S', type: 'oval', text: 'Start', x: 300, y: 30 },
      { id: 'P1', type: 'rect', text: 'result = A * 2', x: 300, y: 160 },
      { id: 'E', type: 'oval', text: 'Output result', x: 300, y: 300, outputVar: 'result' }
    ];
    const edges = [{ from: 'S', to: 'P1' }, { from: 'P1', to: 'E' }];
    const input = { A };
    const r = simulate(nodes, edges, input);
    const ch = makeChoices(r.out);
    return { id: uid(), difficulty: 'easy', title: 'Double It', description: 'What is A × 2?', input, nodes, edges, choices: ch.choices, answer: ch.answer, explanation: A + ' × 2 = ' + r.out + '.', _trace: r.trace };
  }

  /* E5 */
  function tplFindBigger() {
    const A = rand(1, 30);
    let B = rand(1, 30); while (B === A) B = rand(1, 30);
    const nodes = [
      { id: 'S', type: 'oval', text: 'Start', x: 300, y: 30 },
      { id: 'D1', type: 'diamond', text: 'A > B', x: 300, y: 150 },
      { id: 'P1', type: 'rect', text: 'answer = A', x: 120, y: 290 },
      { id: 'P2', type: 'rect', text: 'answer = B', x: 480, y: 290 },
      { id: 'E', type: 'oval', text: 'Output answer', x: 300, y: 420, outputVar: 'answer' }
    ];
    const edges = [
      { from: 'S', to: 'D1' },
      { from: 'D1', to: 'P1', label: 'Yes' }, { from: 'D1', to: 'P2', label: 'No' },
      { from: 'P1', to: 'E' }, { from: 'P2', to: 'E' }
    ];
    const input = { A, B };
    const r = simulate(nodes, edges, input);
    const ch = makeChoices(r.out);
    return { id: uid(), difficulty: 'easy', title: 'Find the Bigger', description: 'Which is bigger, A or B?', input, nodes, edges, choices: ch.choices, answer: ch.answer, explanation: (A > B ? 'A' : 'B') + ' is bigger, so answer = ' + r.out + '.', _trace: r.trace };
  }

  /* E6 */
  function tplCalculator() {
    const A = rand(5, 25), B = rand(2, 12), threshold = rand(10, 20);
    const nodes = [
      { id: 'S', type: 'oval', text: 'Start', x: 300, y: 30 },
      { id: 'D1', type: 'diamond', text: 'A > ' + threshold, x: 300, y: 160 },
      { id: 'P1', type: 'rect', text: 'result = A + B', x: 120, y: 310 },
      { id: 'P2', type: 'rect', text: 'result = A - B', x: 480, y: 310 },
      { id: 'E', type: 'oval', text: 'Output result', x: 300, y: 450, outputVar: 'result' }
    ];
    const edges = [
      { from: 'S', to: 'D1' },
      { from: 'D1', to: 'P1', label: 'Yes' }, { from: 'D1', to: 'P2', label: 'No' },
      { from: 'P1', to: 'E' }, { from: 'P2', to: 'E' }
    ];
    const input = { A, B };
    const r = simulate(nodes, edges, input);
    const ch = makeChoices(r.out);
    return { id: uid(), difficulty: 'easy', title: 'Simple Calculator', description: 'If A > ' + threshold + ', compute A + B. Otherwise A - B.', input, nodes, edges, choices: ch.choices, answer: ch.answer, explanation: 'A=' + A + '. ' + (A > threshold ? 'A > ' + threshold + ', so A+B' : 'A ≤ ' + threshold + ', so A-B') + ' = ' + r.out + '.', _trace: r.trace };
  }

  /* E7 */
  function tplAddWithBonus() {
    const A = rand(3, 20), B = rand(3, 20), bonus = pick([5, 10]), threshold = rand(12, 22);
    const nodes = [
      { id: 'S', type: 'oval', text: 'Start', x: 300, y: 30 },
      { id: 'P1', type: 'rect', text: 'total = A + B', x: 300, y: 130 },
      { id: 'D1', type: 'diamond', text: 'total > ' + threshold, x: 300, y: 260 },
      { id: 'P2', type: 'rect', text: 'total = total + ' + bonus, x: 120, y: 400 },
      { id: 'E', type: 'oval', text: 'Output total', x: 300, y: 530, outputVar: 'total' }
    ];
    const edges = [
      { from: 'S', to: 'P1' }, { from: 'P1', to: 'D1' },
      { from: 'D1', to: 'P2', label: 'Yes' }, { from: 'D1', to: 'E', label: 'No' },
      { from: 'P2', to: 'E' }
    ];
    const input = { A, B };
    const r = simulate(nodes, edges, input);
    const ch = makeChoices(r.out);
    const sum = A + B;
    return { id: uid(), difficulty: 'easy', title: 'Add with Bonus', description: 'Add A+B. If total > ' + threshold + ', add ' + bonus + ' bonus!', input, nodes, edges, choices: ch.choices, answer: ch.answer, explanation: 'A+B = ' + sum + '. ' + (sum > threshold ? '> ' + threshold + ', +' + bonus + ' = ' + r.out : '≤ ' + threshold + ', no bonus = ' + r.out) + '.', _trace: r.trace };
  }

  /* E8 — Triple It */
  function tplTripleIt() {
    const A = rand(2, 30);
    const nodes = [
      { id: 'S', type: 'oval', text: 'Start', x: 300, y: 30 },
      { id: 'P1', type: 'rect', text: 'result = A * 3', x: 300, y: 160 },
      { id: 'E', type: 'oval', text: 'Output result', x: 300, y: 300, outputVar: 'result' }
    ];
    const edges = [{ from: 'S', to: 'P1' }, { from: 'P1', to: 'E' }];
    const input = { A };
    const r = simulate(nodes, edges, input);
    const ch = makeChoices(r.out);
    return { id: uid(), difficulty: 'easy', title: 'Triple It', description: 'What is A × 3?', input, nodes, edges, choices: ch.choices, answer: ch.answer, explanation: A + ' × 3 = ' + r.out + '.', _trace: r.trace };
  }

  /* E9 — Add then double */
  function tplAddThenDouble() {
    const A = rand(2, 15), B = rand(2, 15);
    const nodes = [
      { id: 'S', type: 'oval', text: 'Start', x: 300, y: 30 },
      { id: 'P1', type: 'rect', text: 'result = A + B', x: 300, y: 150 },
      { id: 'P2', type: 'rect', text: 'result = result * 2', x: 300, y: 270 },
      { id: 'E', type: 'oval', text: 'Output result', x: 300, y: 400, outputVar: 'result' }
    ];
    const edges = [{ from: 'S', to: 'P1' }, { from: 'P1', to: 'P2' }, { from: 'P2', to: 'E' }];
    const input = { A, B };
    const r = simulate(nodes, edges, input);
    const ch = makeChoices(r.out);
    return { id: uid(), difficulty: 'easy', title: 'Add Then Double', description: 'Add A+B, then double the result.', input, nodes, edges, choices: ch.choices, answer: ch.answer, explanation: A + '+' + B + '=' + (A + B) + ', doubled=' + r.out + '.', _trace: r.trace };
  }

  /* E10 — Square a number */
  function tplSquareIt() {
    const A = rand(2, 10);
    const nodes = [
      { id: 'S', type: 'oval', text: 'Start', x: 300, y: 30 },
      { id: 'P1', type: 'rect', text: 'result = A * A', x: 300, y: 160 },
      { id: 'E', type: 'oval', text: 'Output result', x: 300, y: 300, outputVar: 'result' }
    ];
    const edges = [{ from: 'S', to: 'P1' }, { from: 'P1', to: 'E' }];
    const input = { A };
    const r = simulate(nodes, edges, input);
    const ch = makeChoices(r.out);
    return { id: uid(), difficulty: 'easy', title: 'Square It', description: 'What is A × A?', input, nodes, edges, choices: ch.choices, answer: ch.answer, explanation: A + ' × ' + A + ' = ' + r.out + '.', _trace: r.trace };
  }

  /* E11 — Is It Big? (1 or 0) */
  function tplIsItBig() {
    const A = rand(1, 50), threshold = pick([10, 15, 20, 25]);
    const nodes = [
      { id: 'S', type: 'oval', text: 'Start', x: 300, y: 30 },
      { id: 'D1', type: 'diamond', text: 'A > ' + threshold, x: 300, y: 160 },
      { id: 'P1', type: 'rect', text: 'answer = 1', x: 120, y: 310 },
      { id: 'P2', type: 'rect', text: 'answer = 0', x: 480, y: 310 },
      { id: 'E', type: 'oval', text: 'Output answer', x: 300, y: 450, outputVar: 'answer' }
    ];
    const edges = [
      { from: 'S', to: 'D1' },
      { from: 'D1', to: 'P1', label: 'Yes' }, { from: 'D1', to: 'P2', label: 'No' },
      { from: 'P1', to: 'E' }, { from: 'P2', to: 'E' }
    ];
    const input = { A };
    const r = simulate(nodes, edges, input);
    const ch = makeChoices(r.out);
    return { id: uid(), difficulty: 'easy', title: 'Is It Big?', description: 'If A > ' + threshold + ' → 1, else → 0.', input, nodes, edges, choices: ch.choices, answer: ch.answer, explanation: 'A=' + A + '. ' + (A > threshold ? '> ' + threshold + ', answer=1.' : '≤ ' + threshold + ', answer=0.'), _trace: r.trace };
  }

  /* E12 — Multiply or Add */
  function tplMulOrAdd() {
    const A = rand(2, 15), B = rand(2, 10), threshold = rand(8, 14);
    const nodes = [
      { id: 'S', type: 'oval', text: 'Start', x: 300, y: 30 },
      { id: 'D1', type: 'diamond', text: 'A > ' + threshold, x: 300, y: 160 },
      { id: 'P1', type: 'rect', text: 'result = A * B', x: 120, y: 310 },
      { id: 'P2', type: 'rect', text: 'result = A + B', x: 480, y: 310 },
      { id: 'E', type: 'oval', text: 'Output result', x: 300, y: 450, outputVar: 'result' }
    ];
    const edges = [
      { from: 'S', to: 'D1' },
      { from: 'D1', to: 'P1', label: 'Yes' }, { from: 'D1', to: 'P2', label: 'No' },
      { from: 'P1', to: 'E' }, { from: 'P2', to: 'E' }
    ];
    const input = { A, B };
    const r = simulate(nodes, edges, input);
    const ch = makeChoices(r.out);
    return { id: uid(), difficulty: 'easy', title: 'Multiply or Add', description: 'If A > ' + threshold + ', A×B. Otherwise A+B.', input, nodes, edges, choices: ch.choices, answer: ch.answer, explanation: 'A=' + A + '. ' + (A > threshold ? 'A×B=' : 'A+B=') + r.out + '.', _trace: r.trace };
  }

  /* E13 — Add Five */
  function tplAddFive() {
    const A = rand(1, 50);
    const nodes = [
      { id: 'S', type: 'oval', text: 'Start', x: 300, y: 30 },
      { id: 'P1', type: 'rect', text: 'result = A + 5', x: 300, y: 160 },
      { id: 'E', type: 'oval', text: 'Output result', x: 300, y: 300, outputVar: 'result' }
    ];
    const edges = [{ from: 'S', to: 'P1' }, { from: 'P1', to: 'E' }];
    const input = { A };
    const r = simulate(nodes, edges, input);
    const ch = makeChoices(r.out);
    return { id: uid(), difficulty: 'easy', title: 'Add Five', description: 'What is A + 5?', input, nodes, edges, choices: ch.choices, answer: ch.answer, explanation: A + ' + 5 = ' + r.out + '.', _trace: r.trace };
  }

  /* E14 — Subtract Ten */
  function tplSubTen() {
    const A = rand(12, 50);
    const nodes = [
      { id: 'S', type: 'oval', text: 'Start', x: 300, y: 30 },
      { id: 'P1', type: 'rect', text: 'result = A - 10', x: 300, y: 160 },
      { id: 'E', type: 'oval', text: 'Output result', x: 300, y: 300, outputVar: 'result' }
    ];
    const edges = [{ from: 'S', to: 'P1' }, { from: 'P1', to: 'E' }];
    const input = { A };
    const r = simulate(nodes, edges, input);
    const ch = makeChoices(r.out);
    return { id: uid(), difficulty: 'easy', title: 'Subtract Ten', description: 'What is A - 10?', input, nodes, edges, choices: ch.choices, answer: ch.answer, explanation: A + ' - 10 = ' + r.out + '.', _trace: r.trace };
  }

  /* E15 — Times Five */
  function tplTimesFive() {
    const A = rand(2, 20);
    const nodes = [
      { id: 'S', type: 'oval', text: 'Start', x: 300, y: 30 },
      { id: 'P1', type: 'rect', text: 'result = A * 5', x: 300, y: 160 },
      { id: 'E', type: 'oval', text: 'Output result', x: 300, y: 300, outputVar: 'result' }
    ];
    const edges = [{ from: 'S', to: 'P1' }, { from: 'P1', to: 'E' }];
    const input = { A };
    const r = simulate(nodes, edges, input);
    const ch = makeChoices(r.out);
    return { id: uid(), difficulty: 'easy', title: 'Times Five', description: 'What is A × 5?', input, nodes, edges, choices: ch.choices, answer: ch.answer, explanation: A + ' × 5 = ' + r.out + '.', _trace: r.trace };
  }

  /* E16 — Find the Smaller */
  function tplFindSmaller() {
    const A = rand(1, 40);
    let B = rand(1, 40); while (B === A) B = rand(1, 40);
    const nodes = [
      { id: 'S', type: 'oval', text: 'Start', x: 300, y: 30 },
      { id: 'D1', type: 'diamond', text: 'A < B', x: 300, y: 150 },
      { id: 'P1', type: 'rect', text: 'answer = A', x: 120, y: 290 },
      { id: 'P2', type: 'rect', text: 'answer = B', x: 480, y: 290 },
      { id: 'E', type: 'oval', text: 'Output answer', x: 300, y: 420, outputVar: 'answer' }
    ];
    const edges = [
      { from: 'S', to: 'D1' },
      { from: 'D1', to: 'P1', label: 'Yes' }, { from: 'D1', to: 'P2', label: 'No' },
      { from: 'P1', to: 'E' }, { from: 'P2', to: 'E' }
    ];
    const input = { A, B };
    const r = simulate(nodes, edges, input);
    const ch = makeChoices(r.out);
    return { id: uid(), difficulty: 'easy', title: 'Find the Smaller', description: 'Which is smaller, A or B?', input, nodes, edges, choices: ch.choices, answer: ch.answer, explanation: (A < B ? 'A' : 'B') + ' is smaller = ' + r.out + '.', _trace: r.trace };
  }

  /* E17 — Add Three Numbers */
  function tplAddThree() {
    const A = rand(1, 20), B = rand(1, 20), C = rand(1, 20);
    const nodes = [
      { id: 'S', type: 'oval', text: 'Start', x: 300, y: 30 },
      { id: 'P1', type: 'rect', text: 'result = A + B + C', x: 300, y: 160 },
      { id: 'E', type: 'oval', text: 'Output result', x: 300, y: 300, outputVar: 'result' }
    ];
    const edges = [{ from: 'S', to: 'P1' }, { from: 'P1', to: 'E' }];
    const input = { A, B, C };
    const r = simulate(nodes, edges, input);
    const ch = makeChoices(r.out);
    return { id: uid(), difficulty: 'easy', title: 'Add Three Numbers', description: 'What is A + B + C?', input, nodes, edges, choices: ch.choices, answer: ch.answer, explanation: A + '+' + B + '+' + C + ' = ' + r.out + '.', _trace: r.trace };
  }

  /* E18 — Difference */
  function tplDifference() {
    const A = rand(1, 40), B = rand(1, 40);
    const nodes = [
      { id: 'S', type: 'oval', text: 'Start', x: 300, y: 30 },
      { id: 'D1', type: 'diamond', text: 'A > B', x: 300, y: 150 },
      { id: 'P1', type: 'rect', text: 'result = A - B', x: 120, y: 290 },
      { id: 'P2', type: 'rect', text: 'result = B - A', x: 480, y: 290 },
      { id: 'E', type: 'oval', text: 'Output result', x: 300, y: 420, outputVar: 'result' }
    ];
    const edges = [
      { from: 'S', to: 'D1' },
      { from: 'D1', to: 'P1', label: 'Yes' }, { from: 'D1', to: 'P2', label: 'No' },
      { from: 'P1', to: 'E' }, { from: 'P2', to: 'E' }
    ];
    const input = { A, B };
    const r = simulate(nodes, edges, input);
    const ch = makeChoices(r.out);
    return { id: uid(), difficulty: 'easy', title: 'Difference', description: 'Find the positive difference between A and B.', input, nodes, edges, choices: ch.choices, answer: ch.answer, explanation: (A > B ? A + '-' + B : B + '-' + A) + ' = ' + r.out + '.', _trace: r.trace };
  }

  /* E19 — Double or Triple */
  function tplDoubleOrTriple() {
    const A = rand(2, 20), threshold = pick([8, 10, 12, 15]);
    const nodes = [
      { id: 'S', type: 'oval', text: 'Start', x: 300, y: 30 },
      { id: 'D1', type: 'diamond', text: 'A > ' + threshold, x: 300, y: 160 },
      { id: 'P1', type: 'rect', text: 'result = A * 2', x: 120, y: 310 },
      { id: 'P2', type: 'rect', text: 'result = A * 3', x: 480, y: 310 },
      { id: 'E', type: 'oval', text: 'Output result', x: 300, y: 450, outputVar: 'result' }
    ];
    const edges = [
      { from: 'S', to: 'D1' },
      { from: 'D1', to: 'P1', label: 'Yes' }, { from: 'D1', to: 'P2', label: 'No' },
      { from: 'P1', to: 'E' }, { from: 'P2', to: 'E' }
    ];
    const input = { A };
    const r = simulate(nodes, edges, input);
    const ch = makeChoices(r.out);
    return { id: uid(), difficulty: 'easy', title: 'Double or Triple', description: 'If A > ' + threshold + ', double. Otherwise triple.', input, nodes, edges, choices: ch.choices, answer: ch.answer, explanation: 'A=' + A + '. ' + (A > threshold ? 'A×2=' : 'A×3=') + r.out + '.', _trace: r.trace };
  }

  /* E20 — Subtract then Add */
  function tplSubThenAdd() {
    let A = rand(10, 40), B = rand(2, 15);
    if (B > A) { const t = A; A = B; B = t; }
    const C = pick([3, 5, 7, 10]);
    const nodes = [
      { id: 'S', type: 'oval', text: 'Start', x: 300, y: 30 },
      { id: 'P1', type: 'rect', text: 'result = A - B', x: 300, y: 150 },
      { id: 'P2', type: 'rect', text: 'result = result + ' + C, x: 300, y: 270 },
      { id: 'E', type: 'oval', text: 'Output result', x: 300, y: 400, outputVar: 'result' }
    ];
    const edges = [{ from: 'S', to: 'P1' }, { from: 'P1', to: 'P2' }, { from: 'P2', to: 'E' }];
    const input = { A, B };
    const r = simulate(nodes, edges, input);
    const ch = makeChoices(r.out);
    return { id: uid(), difficulty: 'easy', title: 'Subtract Then Add', description: 'A - B, then add ' + C + '.', input, nodes, edges, choices: ch.choices, answer: ch.answer, explanation: A + '-' + B + '=' + (A - B) + ', +' + C + '=' + r.out + '.', _trace: r.trace };
  }

  /* ═══════════════════════════════════════
     MEDIUM TEMPLATES  (M1 – M16)
     ═══════════════════════════════════════ */

  /* M1 */
  function tplTripleStep() {
    const N = rand(2, 10), addVal = pick([3, 5, 7]), mulVal = pick([2, 3]), subVal = pick([1, 2, 4]);
    const nodes = [
      { id: 'S', type: 'oval', text: 'Start', x: 300, y: 30 },
      { id: 'P1', type: 'rect', text: 'x = N', x: 300, y: 130 },
      { id: 'P2', type: 'rect', text: 'x = x + ' + addVal, x: 300, y: 240 },
      { id: 'P3', type: 'rect', text: 'x = x * ' + mulVal, x: 300, y: 350 },
      { id: 'P4', type: 'rect', text: 'x = x - ' + subVal, x: 300, y: 460 },
      { id: 'E', type: 'oval', text: 'Output x', x: 300, y: 570, outputVar: 'x' }
    ];
    const edges = [
      { from: 'S', to: 'P1' }, { from: 'P1', to: 'P2' }, { from: 'P2', to: 'P3' },
      { from: 'P3', to: 'P4' }, { from: 'P4', to: 'E' }
    ];
    const input = { N };
    const r = simulate(nodes, edges, input);
    const ch = makeChoices(r.out);
    return { id: uid(), difficulty: 'medium', title: 'Step by Step', description: 'Start with N. +' + addVal + ', ×' + mulVal + ', -' + subVal + '. What is x?', input, nodes, edges, choices: ch.choices, answer: ch.answer, explanation: N + '+' + addVal + '=' + (N + addVal) + ', ×' + mulVal + '=' + ((N + addVal) * mulVal) + ', -' + subVal + '=' + r.out + '.', _trace: r.trace };
  }

  /* M2 */
  function tplSumThree() {
    const A = rand(3, 20), B = rand(3, 20), C = rand(3, 20);
    const nodes = [
      { id: 'S', type: 'oval', text: 'Start', x: 300, y: 30 },
      { id: 'P1', type: 'rect', text: 'total = A + B + C', x: 300, y: 140 },
      { id: 'D1', type: 'diamond', text: 'total > 30', x: 300, y: 270 },
      { id: 'P2', type: 'rect', text: 'total = total - 10', x: 120, y: 410 },
      { id: 'P3', type: 'rect', text: 'total = total + 5', x: 480, y: 410 },
      { id: 'E', type: 'oval', text: 'Output total', x: 300, y: 550, outputVar: 'total' }
    ];
    const edges = [
      { from: 'S', to: 'P1' }, { from: 'P1', to: 'D1' },
      { from: 'D1', to: 'P2', label: 'Yes' }, { from: 'D1', to: 'P3', label: 'No' },
      { from: 'P2', to: 'E' }, { from: 'P3', to: 'E' }
    ];
    const input = { A, B, C };
    const r = simulate(nodes, edges, input);
    const ch = makeChoices(r.out);
    const sum = A + B + C;
    return { id: uid(), difficulty: 'medium', title: 'Sum & Adjust', description: 'A+B+C. If >30, -10. Otherwise +5.', input, nodes, edges, choices: ch.choices, answer: ch.answer, explanation: 'A+B+C=' + sum + '. ' + (sum > 30 ? '-10=' + r.out : '+5=' + r.out) + '.', _trace: r.trace };
  }

  /* M3 */
  function tplFindSmallest() {
    const A = rand(1, 30), B = rand(1, 30), C = rand(1, 30);
    const nodes = [
      { id: 'S', type: 'oval', text: 'Start', x: 300, y: 20 },
      { id: 'P1', type: 'rect', text: 'small = A', x: 300, y: 110 },
      { id: 'D1', type: 'diamond', text: 'B < small', x: 300, y: 230 },
      { id: 'P2', type: 'rect', text: 'small = B', x: 120, y: 340 },
      { id: 'D2', type: 'diamond', text: 'C < small', x: 300, y: 440 },
      { id: 'P3', type: 'rect', text: 'small = C', x: 120, y: 550 },
      { id: 'E', type: 'oval', text: 'Output small', x: 300, y: 660, outputVar: 'small' }
    ];
    const edges = [
      { from: 'S', to: 'P1' }, { from: 'P1', to: 'D1' },
      { from: 'D1', to: 'P2', label: 'Yes' }, { from: 'D1', to: 'D2', label: 'No' },
      { from: 'P2', to: 'D2' },
      { from: 'D2', to: 'P3', label: 'Yes' }, { from: 'D2', to: 'E', label: 'No' },
      { from: 'P3', to: 'E' }
    ];
    const input = { A, B, C };
    const r = simulate(nodes, edges, input);
    const ch = makeChoices(r.out);
    return { id: uid(), difficulty: 'medium', title: 'Find Smallest', description: 'Find the smallest of A, B, C.', input, nodes, edges, choices: ch.choices, answer: ch.answer, explanation: 'Smallest of ' + A + ',' + B + ',' + C + ' is ' + r.out + '.', _trace: r.trace };
  }

  /* M4 */
  function tplFindBiggest() {
    const A = rand(1, 40), B = rand(1, 40), C = rand(1, 40);
    const nodes = [
      { id: 'S', type: 'oval', text: 'Start', x: 300, y: 20 },
      { id: 'P1', type: 'rect', text: 'big = A', x: 300, y: 110 },
      { id: 'D1', type: 'diamond', text: 'B > big', x: 300, y: 230 },
      { id: 'P2', type: 'rect', text: 'big = B', x: 120, y: 340 },
      { id: 'D2', type: 'diamond', text: 'C > big', x: 300, y: 440 },
      { id: 'P3', type: 'rect', text: 'big = C', x: 120, y: 550 },
      { id: 'E', type: 'oval', text: 'Output big', x: 300, y: 660, outputVar: 'big' }
    ];
    const edges = [
      { from: 'S', to: 'P1' }, { from: 'P1', to: 'D1' },
      { from: 'D1', to: 'P2', label: 'Yes' }, { from: 'D1', to: 'D2', label: 'No' },
      { from: 'P2', to: 'D2' },
      { from: 'D2', to: 'P3', label: 'Yes' }, { from: 'D2', to: 'E', label: 'No' },
      { from: 'P3', to: 'E' }
    ];
    const input = { A, B, C };
    const r = simulate(nodes, edges, input);
    const ch = makeChoices(r.out);
    return { id: uid(), difficulty: 'medium', title: 'Find Biggest', description: 'Find the biggest of A, B, C.', input, nodes, edges, choices: ch.choices, answer: ch.answer, explanation: 'Biggest of ' + A + ',' + B + ',' + C + ' is ' + r.out + '.', _trace: r.trace };
  }

  /* M5 */
  function tplGrading() {
    const marks = rand(20, 100);
    const nodes = [
      { id: 'S', type: 'oval', text: 'Start', x: 300, y: 20 },
      { id: 'D1', type: 'diamond', text: 'marks > 80', x: 300, y: 130 },
      { id: 'P1', type: 'rect', text: 'score = 10', x: 120, y: 260 },
      { id: 'D2', type: 'diamond', text: 'marks > 50', x: 480, y: 260 },
      { id: 'P2', type: 'rect', text: 'score = 7', x: 350, y: 390 },
      { id: 'P3', type: 'rect', text: 'score = 4', x: 600, y: 390 },
      { id: 'E', type: 'oval', text: 'Output score', x: 300, y: 520, outputVar: 'score' }
    ];
    const edges = [
      { from: 'S', to: 'D1' },
      { from: 'D1', to: 'P1', label: 'Yes' }, { from: 'D1', to: 'D2', label: 'No' },
      { from: 'D2', to: 'P2', label: 'Yes' }, { from: 'D2', to: 'P3', label: 'No' },
      { from: 'P1', to: 'E' }, { from: 'P2', to: 'E' }, { from: 'P3', to: 'E' }
    ];
    const input = { marks };
    const r = simulate(nodes, edges, input);
    const ch = makeChoices(r.out);
    return { id: uid(), difficulty: 'medium', title: 'Grading', description: 'marks>80→10, marks>50→7, else→4.', input, nodes, edges, choices: ch.choices, answer: ch.answer, explanation: 'marks=' + marks + '. ' + (marks > 80 ? 'score=10.' : marks > 50 ? 'score=7.' : 'score=4.'), _trace: r.trace };
  }

  /* M6 */
  function tplComputeDecide() {
    const A = rand(5, 25), B = rand(5, 25), extra = pick([3, 5, 8]), threshold = rand(20, 35);
    const nodes = [
      { id: 'S', type: 'oval', text: 'Start', x: 300, y: 20 },
      { id: 'P1', type: 'rect', text: 'total = A + B', x: 300, y: 120 },
      { id: 'D1', type: 'diamond', text: 'total > ' + threshold, x: 300, y: 250 },
      { id: 'P2', type: 'rect', text: 'total = total + ' + extra, x: 120, y: 390 },
      { id: 'P3', type: 'rect', text: 'total = total - ' + extra, x: 480, y: 390 },
      { id: 'P4', type: 'rect', text: 'total = total * 2', x: 300, y: 520 },
      { id: 'E', type: 'oval', text: 'Output total', x: 300, y: 640, outputVar: 'total' }
    ];
    const edges = [
      { from: 'S', to: 'P1' }, { from: 'P1', to: 'D1' },
      { from: 'D1', to: 'P2', label: 'Yes' }, { from: 'D1', to: 'P3', label: 'No' },
      { from: 'P2', to: 'P4' }, { from: 'P3', to: 'P4' }, { from: 'P4', to: 'E' }
    ];
    const input = { A, B };
    const r = simulate(nodes, edges, input);
    const ch = makeChoices(r.out);
    const sum = A + B;
    return { id: uid(), difficulty: 'medium', title: 'Compute & Decide', description: 'A+B. If >' + threshold + ', +' + extra + '; else -' + extra + '. Then ×2.', input, nodes, edges, choices: ch.choices, answer: ch.answer, explanation: 'A+B=' + sum + '. ' + (sum > threshold ? '+' + extra + '=' + (sum + extra) : '-' + extra + '=' + (sum - extra)) + '. ×2=' + r.out + '.', _trace: r.trace };
  }

  /* M7 — Multiply then check */
  function tplMulThenCompare() {
    const A = rand(2, 10), B = rand(2, 10), threshold = rand(20, 50), bonus = pick([5, 10, 15]);
    const nodes = [
      { id: 'S', type: 'oval', text: 'Start', x: 300, y: 30 },
      { id: 'P1', type: 'rect', text: 'result = A * B', x: 300, y: 130 },
      { id: 'D1', type: 'diamond', text: 'result > ' + threshold, x: 300, y: 260 },
      { id: 'P2', type: 'rect', text: 'result = result + ' + bonus, x: 120, y: 400 },
      { id: 'P3', type: 'rect', text: 'result = result - ' + bonus, x: 480, y: 400 },
      { id: 'E', type: 'oval', text: 'Output result', x: 300, y: 540, outputVar: 'result' }
    ];
    const edges = [
      { from: 'S', to: 'P1' }, { from: 'P1', to: 'D1' },
      { from: 'D1', to: 'P2', label: 'Yes' }, { from: 'D1', to: 'P3', label: 'No' },
      { from: 'P2', to: 'E' }, { from: 'P3', to: 'E' }
    ];
    const input = { A, B };
    const r = simulate(nodes, edges, input);
    const ch = makeChoices(r.out);
    const prod = A * B;
    return { id: uid(), difficulty: 'medium', title: 'Multiply Then Check', description: 'A×B. If >' + threshold + ', +' + bonus + '. Else -' + bonus + '.', input, nodes, edges, choices: ch.choices, answer: ch.answer, explanation: 'A×B=' + prod + '. ' + (prod > threshold ? '+' + bonus : '-' + bonus) + '=' + r.out + '.', _trace: r.trace };
  }

  /* M8 — Add then multiply */
  function tplAddMul() {
    const A = rand(2, 15), B = rand(2, 10), C = rand(2, 5);
    const nodes = [
      { id: 'S', type: 'oval', text: 'Start', x: 300, y: 30 },
      { id: 'P1', type: 'rect', text: 'x = A + B', x: 300, y: 140 },
      { id: 'P2', type: 'rect', text: 'x = x * C', x: 300, y: 260 },
      { id: 'E', type: 'oval', text: 'Output x', x: 300, y: 390, outputVar: 'x' }
    ];
    const edges = [{ from: 'S', to: 'P1' }, { from: 'P1', to: 'P2' }, { from: 'P2', to: 'E' }];
    const input = { A, B, C };
    const r = simulate(nodes, edges, input);
    const ch = makeChoices(r.out);
    return { id: uid(), difficulty: 'medium', title: 'Add Then Multiply', description: '(A+B)×C = ?', input, nodes, edges, choices: ch.choices, answer: ch.answer, explanation: '(' + A + '+' + B + ')×' + C + '=' + (A + B) + '×' + C + '=' + r.out + '.', _trace: r.trace };
  }

  /* M9 — Subtract then multiply */
  function tplSubMul() {
    let A = rand(10, 30), B = rand(2, 10);
    if (B > A) { const t = A; A = B; B = t; }
    const C = pick([2, 3, 4]);
    const nodes = [
      { id: 'S', type: 'oval', text: 'Start', x: 300, y: 30 },
      { id: 'P1', type: 'rect', text: 'x = A - B', x: 300, y: 140 },
      { id: 'P2', type: 'rect', text: 'x = x * ' + C, x: 300, y: 260 },
      { id: 'E', type: 'oval', text: 'Output x', x: 300, y: 390, outputVar: 'x' }
    ];
    const edges = [{ from: 'S', to: 'P1' }, { from: 'P1', to: 'P2' }, { from: 'P2', to: 'E' }];
    const input = { A, B };
    const r = simulate(nodes, edges, input);
    const ch = makeChoices(r.out);
    return { id: uid(), difficulty: 'medium', title: 'Subtract Then Multiply', description: '(A-B)×' + C + ' = ?', input, nodes, edges, choices: ch.choices, answer: ch.answer, explanation: '(' + A + '-' + B + ')×' + C + '=' + (A - B) + '×' + C + '=' + r.out + '.', _trace: r.trace };
  }

  /* M10 — Double then check */
  function tplDoubleThenCheck() {
    const A = rand(2, 20), addVal = pick([3, 5, 7]), threshold = rand(15, 35);
    const nodes = [
      { id: 'S', type: 'oval', text: 'Start', x: 300, y: 30 },
      { id: 'P1', type: 'rect', text: 'x = A * 2', x: 300, y: 130 },
      { id: 'P2', type: 'rect', text: 'x = x + ' + addVal, x: 300, y: 240 },
      { id: 'D1', type: 'diamond', text: 'x > ' + threshold, x: 300, y: 370 },
      { id: 'P3', type: 'rect', text: 'x = x + 10', x: 120, y: 510 },
      { id: 'P4', type: 'rect', text: 'x = x - 5', x: 480, y: 510 },
      { id: 'E', type: 'oval', text: 'Output x', x: 300, y: 640, outputVar: 'x' }
    ];
    const edges = [
      { from: 'S', to: 'P1' }, { from: 'P1', to: 'P2' }, { from: 'P2', to: 'D1' },
      { from: 'D1', to: 'P3', label: 'Yes' }, { from: 'D1', to: 'P4', label: 'No' },
      { from: 'P3', to: 'E' }, { from: 'P4', to: 'E' }
    ];
    const input = { A };
    const r = simulate(nodes, edges, input);
    const ch = makeChoices(r.out);
    const d = A * 2, a = d + addVal;
    return { id: uid(), difficulty: 'medium', title: 'Double Then Check', description: 'A×2, +' + addVal + '. If >' + threshold + ', +10; else -5.', input, nodes, edges, choices: ch.choices, answer: ch.answer, explanation: 'A×2=' + d + ', +' + addVal + '=' + a + '. ' + (a > threshold ? '+10=' : '-5=') + r.out + '.', _trace: r.trace };
  }

  /* M11 — Two checks (three tiers) */
  function tplTwoChecks() {
    const A = rand(5, 40), t1 = pick([10, 15, 20]), t2 = pick([25, 30, 35]);
    const nodes = [
      { id: 'S', type: 'oval', text: 'Start', x: 300, y: 20 },
      { id: 'D1', type: 'diamond', text: 'A > ' + t2, x: 300, y: 130 },
      { id: 'P1', type: 'rect', text: 'result = 3', x: 120, y: 260 },
      { id: 'D2', type: 'diamond', text: 'A > ' + t1, x: 480, y: 260 },
      { id: 'P2', type: 'rect', text: 'result = 2', x: 350, y: 390 },
      { id: 'P3', type: 'rect', text: 'result = 1', x: 600, y: 390 },
      { id: 'E', type: 'oval', text: 'Output result', x: 300, y: 520, outputVar: 'result' }
    ];
    const edges = [
      { from: 'S', to: 'D1' },
      { from: 'D1', to: 'P1', label: 'Yes' }, { from: 'D1', to: 'D2', label: 'No' },
      { from: 'D2', to: 'P2', label: 'Yes' }, { from: 'D2', to: 'P3', label: 'No' },
      { from: 'P1', to: 'E' }, { from: 'P2', to: 'E' }, { from: 'P3', to: 'E' }
    ];
    const input = { A };
    const r = simulate(nodes, edges, input);
    const ch = makeChoices(r.out);
    return { id: uid(), difficulty: 'medium', title: 'Two Checks', description: 'A>' + t2 + '→3. A>' + t1 + '→2. Else→1.', input, nodes, edges, choices: ch.choices, answer: ch.answer, explanation: 'A=' + A + '. result=' + r.out + '.', _trace: r.trace };
  }

  /* M12 — Add two subtract third */
  function tplAddSubThree() {
    const A = rand(5, 25), B = rand(5, 25), C = rand(2, 10);
    const nodes = [
      { id: 'S', type: 'oval', text: 'Start', x: 300, y: 30 },
      { id: 'P1', type: 'rect', text: 'x = A + B', x: 300, y: 140 },
      { id: 'P2', type: 'rect', text: 'x = x - C', x: 300, y: 260 },
      { id: 'E', type: 'oval', text: 'Output x', x: 300, y: 390, outputVar: 'x' }
    ];
    const edges = [{ from: 'S', to: 'P1' }, { from: 'P1', to: 'P2' }, { from: 'P2', to: 'E' }];
    const input = { A, B, C };
    const r = simulate(nodes, edges, input);
    const ch = makeChoices(r.out);
    return { id: uid(), difficulty: 'medium', title: 'Add Two Subtract One', description: 'A+B-C = ?', input, nodes, edges, choices: ch.choices, answer: ch.answer, explanation: A + '+' + B + '=' + (A + B) + ', -' + C + '=' + r.out + '.', _trace: r.trace };
  }

  /* M13 — Multiply then add */
  function tplMulThenAdd() {
    const A = rand(2, 10), B = rand(2, 8), C = rand(3, 15);
    const nodes = [
      { id: 'S', type: 'oval', text: 'Start', x: 300, y: 30 },
      { id: 'P1', type: 'rect', text: 'x = A * B', x: 300, y: 140 },
      { id: 'P2', type: 'rect', text: 'x = x + C', x: 300, y: 260 },
      { id: 'E', type: 'oval', text: 'Output x', x: 300, y: 390, outputVar: 'x' }
    ];
    const edges = [{ from: 'S', to: 'P1' }, { from: 'P1', to: 'P2' }, { from: 'P2', to: 'E' }];
    const input = { A, B, C };
    const r = simulate(nodes, edges, input);
    const ch = makeChoices(r.out);
    return { id: uid(), difficulty: 'medium', title: 'Multiply Then Add', description: 'A×B+C = ?', input, nodes, edges, choices: ch.choices, answer: ch.answer, explanation: A + '×' + B + '=' + (A * B) + ', +' + C + '=' + r.out + '.', _trace: r.trace };
  }

  /* M14 — Double the bigger */
  function tplDoubleBigger() {
    const A = rand(2, 25);
    let B = rand(2, 25); while (B === A) B = rand(2, 25);
    const nodes = [
      { id: 'S', type: 'oval', text: 'Start', x: 300, y: 30 },
      { id: 'D1', type: 'diamond', text: 'A > B', x: 300, y: 150 },
      { id: 'P1', type: 'rect', text: 'result = A * 2', x: 120, y: 290 },
      { id: 'P2', type: 'rect', text: 'result = B * 2', x: 480, y: 290 },
      { id: 'E', type: 'oval', text: 'Output result', x: 300, y: 420, outputVar: 'result' }
    ];
    const edges = [
      { from: 'S', to: 'D1' },
      { from: 'D1', to: 'P1', label: 'Yes' }, { from: 'D1', to: 'P2', label: 'No' },
      { from: 'P1', to: 'E' }, { from: 'P2', to: 'E' }
    ];
    const input = { A, B };
    const r = simulate(nodes, edges, input);
    const ch = makeChoices(r.out);
    return { id: uid(), difficulty: 'medium', title: 'Double the Bigger', description: 'Double whichever is bigger.', input, nodes, edges, choices: ch.choices, answer: ch.answer, explanation: (A > B ? 'A=' + A + ' bigger, ×2=' : 'B=' + B + ' bigger, ×2=') + r.out + '.', _trace: r.trace };
  }

  /* M15 — Sum triple or double */
  function tplSumTripleOrDouble() {
    const A = rand(3, 20), B = rand(3, 20), threshold = rand(15, 30);
    const nodes = [
      { id: 'S', type: 'oval', text: 'Start', x: 300, y: 30 },
      { id: 'P1', type: 'rect', text: 'x = A + B', x: 300, y: 130 },
      { id: 'D1', type: 'diamond', text: 'x > ' + threshold, x: 300, y: 260 },
      { id: 'P2', type: 'rect', text: 'x = x * 3', x: 120, y: 400 },
      { id: 'P3', type: 'rect', text: 'x = x * 2', x: 480, y: 400 },
      { id: 'E', type: 'oval', text: 'Output x', x: 300, y: 530, outputVar: 'x' }
    ];
    const edges = [
      { from: 'S', to: 'P1' }, { from: 'P1', to: 'D1' },
      { from: 'D1', to: 'P2', label: 'Yes' }, { from: 'D1', to: 'P3', label: 'No' },
      { from: 'P2', to: 'E' }, { from: 'P3', to: 'E' }
    ];
    const input = { A, B };
    const r = simulate(nodes, edges, input);
    const ch = makeChoices(r.out);
    const sum = A + B;
    return { id: uid(), difficulty: 'medium', title: 'Sum Triple or Double', description: 'A+B. If >' + threshold + ', ×3. Else ×2.', input, nodes, edges, choices: ch.choices, answer: ch.answer, explanation: 'A+B=' + sum + '. ' + (sum > threshold ? '×3=' : '×2=') + r.out + '.', _trace: r.trace };
  }

  /* M16 — Chain operations */
  function tplChainOps() {
    const A = rand(5, 20), B = rand(2, 10), C = rand(2, 10), D = rand(1, 8);
    const nodes = [
      { id: 'S', type: 'oval', text: 'Start', x: 300, y: 30 },
      { id: 'P1', type: 'rect', text: 'x = A + B', x: 300, y: 130 },
      { id: 'P2', type: 'rect', text: 'x = x - C', x: 300, y: 240 },
      { id: 'P3', type: 'rect', text: 'x = x + D', x: 300, y: 350 },
      { id: 'E', type: 'oval', text: 'Output x', x: 300, y: 470, outputVar: 'x' }
    ];
    const edges = [{ from: 'S', to: 'P1' }, { from: 'P1', to: 'P2' }, { from: 'P2', to: 'P3' }, { from: 'P3', to: 'E' }];
    const input = { A, B, C, D };
    const r = simulate(nodes, edges, input);
    const ch = makeChoices(r.out);
    return { id: uid(), difficulty: 'medium', title: 'Chain Operations', description: 'A+B-C+D = ?', input, nodes, edges, choices: ch.choices, answer: ch.answer, explanation: A + '+' + B + '=' + (A + B) + ', -' + C + '=' + (A + B - C) + ', +' + D + '=' + r.out + '.', _trace: r.trace };
  }

  /* ═══════════════════════════════════════
     HARD TEMPLATES  (H1 – H14)
     ═══════════════════════════════════════ */

  /* H1 */
  function tplAddNumbers() {
    const N = rand(4, 8);
    const nodes = [
      { id: 'S', type: 'oval', text: 'Start', x: 300, y: 30 },
      { id: 'P1', type: 'rect', text: 'sum = 0', x: 300, y: 120 },
      { id: 'P2', type: 'rect', text: 'i = 1', x: 300, y: 210 },
      { id: 'D1', type: 'diamond', text: 'i <= N', x: 300, y: 320 },
      { id: 'P3', type: 'rect', text: 'sum = sum + i', x: 300, y: 460 },
      { id: 'P4', type: 'rect', text: 'i = i + 1', x: 300, y: 560 },
      { id: 'E', type: 'oval', text: 'Output sum', x: 580, y: 320, outputVar: 'sum' }
    ];
    const edges = [
      { from: 'S', to: 'P1' }, { from: 'P1', to: 'P2' }, { from: 'P2', to: 'D1' },
      { from: 'D1', to: 'P3', label: 'Yes' }, { from: 'P3', to: 'P4' }, { from: 'P4', to: 'D1' },
      { from: 'D1', to: 'E', label: 'No' }
    ];
    const input = { N };
    const r = simulate(nodes, edges, input);
    const ch = makeChoices(r.out);
    return { id: uid(), difficulty: 'hard', title: 'Sum 1 to N', description: 'Add 1+2+…+N.', input, nodes, edges, choices: ch.choices, answer: ch.answer, explanation: '1+2+…+' + N + '=' + r.out + '.', _trace: r.trace };
  }

  /* H2 */
  function tplMultiply() {
    const N = rand(3, 6);
    const nodes = [
      { id: 'S', type: 'oval', text: 'Start', x: 300, y: 30 },
      { id: 'P1', type: 'rect', text: 'product = 1', x: 300, y: 120 },
      { id: 'P2', type: 'rect', text: 'i = 1', x: 300, y: 210 },
      { id: 'D1', type: 'diamond', text: 'i <= N', x: 300, y: 320 },
      { id: 'P3', type: 'rect', text: 'product = product * i', x: 300, y: 460 },
      { id: 'P4', type: 'rect', text: 'i = i + 1', x: 300, y: 560 },
      { id: 'E', type: 'oval', text: 'Output product', x: 580, y: 320, outputVar: 'product' }
    ];
    const edges = [
      { from: 'S', to: 'P1' }, { from: 'P1', to: 'P2' }, { from: 'P2', to: 'D1' },
      { from: 'D1', to: 'P3', label: 'Yes' }, { from: 'P3', to: 'P4' }, { from: 'P4', to: 'D1' },
      { from: 'D1', to: 'E', label: 'No' }
    ];
    const input = { N };
    const r = simulate(nodes, edges, input);
    const ch = makeChoices(r.out);
    return { id: uid(), difficulty: 'hard', title: 'Multiply 1 to N', description: '1×2×…×N = ?', input, nodes, edges, choices: ch.choices, answer: ch.answer, explanation: '1×2×…×' + N + '=' + r.out + '.', _trace: r.trace };
  }

  /* H3 */
  function tplDoubling() {
    const N = rand(2, 5);
    const nodes = [
      { id: 'S', type: 'oval', text: 'Start', x: 300, y: 30 },
      { id: 'P1', type: 'rect', text: 'value = 1', x: 300, y: 120 },
      { id: 'P2', type: 'rect', text: 'i = 0', x: 300, y: 210 },
      { id: 'D1', type: 'diamond', text: 'i < N', x: 300, y: 320 },
      { id: 'P3', type: 'rect', text: 'value = value * 2', x: 300, y: 460 },
      { id: 'P4', type: 'rect', text: 'i = i + 1', x: 300, y: 560 },
      { id: 'E', type: 'oval', text: 'Output value', x: 580, y: 320, outputVar: 'value' }
    ];
    const edges = [
      { from: 'S', to: 'P1' }, { from: 'P1', to: 'P2' }, { from: 'P2', to: 'D1' },
      { from: 'D1', to: 'P3', label: 'Yes' }, { from: 'P3', to: 'P4' }, { from: 'P4', to: 'D1' },
      { from: 'D1', to: 'E', label: 'No' }
    ];
    const input = { N };
    const r = simulate(nodes, edges, input);
    const ch = makeChoices(r.out);
    return { id: uid(), difficulty: 'hard', title: 'Doubling Loop', description: 'Start at 1, double N times.', input, nodes, edges, choices: ch.choices, answer: ch.answer, explanation: 'Doubling 1 for ' + N + ' times = ' + r.out + '.', _trace: r.trace };
  }

  /* H4 */
  function tplCountdown() {
    const step = pick([1, 2, 3]), N = rand(6, 15);
    const nodes = [
      { id: 'S', type: 'oval', text: 'Start', x: 300, y: 30 },
      { id: 'P1', type: 'rect', text: 'count = 0', x: 300, y: 120 },
      { id: 'P2', type: 'rect', text: 'n = N', x: 300, y: 210 },
      { id: 'D1', type: 'diamond', text: 'n > 0', x: 300, y: 320 },
      { id: 'P3', type: 'rect', text: 'n = n - ' + step, x: 300, y: 460 },
      { id: 'P4', type: 'rect', text: 'count = count + 1', x: 300, y: 560 },
      { id: 'E', type: 'oval', text: 'Output count', x: 580, y: 320, outputVar: 'count' }
    ];
    const edges = [
      { from: 'S', to: 'P1' }, { from: 'P1', to: 'P2' }, { from: 'P2', to: 'D1' },
      { from: 'D1', to: 'P3', label: 'Yes' }, { from: 'P3', to: 'P4' }, { from: 'P4', to: 'D1' },
      { from: 'D1', to: 'E', label: 'No' }
    ];
    const input = { N };
    const r = simulate(nodes, edges, input);
    const ch = makeChoices(r.out);
    return { id: uid(), difficulty: 'hard', title: 'Countdown', description: 'Subtract ' + step + ' from N each step. How many steps?', input, nodes, edges, choices: ch.choices, answer: ch.answer, explanation: 'From ' + N + ', -' + step + ' each time → ' + r.out + ' steps.', _trace: r.trace };
  }

  /* H5 */
  function tplRepeatAdd() {
    const N = rand(3, 8), addVal = pick([2, 3, 5]);
    const nodes = [
      { id: 'S', type: 'oval', text: 'Start', x: 300, y: 30 },
      { id: 'P1', type: 'rect', text: 'total = 0', x: 300, y: 120 },
      { id: 'P2', type: 'rect', text: 'i = N', x: 300, y: 210 },
      { id: 'D1', type: 'diamond', text: 'i > 0', x: 300, y: 320 },
      { id: 'P3', type: 'rect', text: 'total = total + ' + addVal, x: 300, y: 460 },
      { id: 'P4', type: 'rect', text: 'i = i - 1', x: 300, y: 560 },
      { id: 'E', type: 'oval', text: 'Output total', x: 580, y: 320, outputVar: 'total' }
    ];
    const edges = [
      { from: 'S', to: 'P1' }, { from: 'P1', to: 'P2' }, { from: 'P2', to: 'D1' },
      { from: 'D1', to: 'P3', label: 'Yes' }, { from: 'P3', to: 'P4' }, { from: 'P4', to: 'D1' },
      { from: 'D1', to: 'E', label: 'No' }
    ];
    const input = { N };
    const r = simulate(nodes, edges, input);
    const ch = makeChoices(r.out);
    return { id: uid(), difficulty: 'hard', title: 'Add ' + addVal + ' Each Step', description: 'Add ' + addVal + ' to total, N times.', input, nodes, edges, choices: ch.choices, answer: ch.answer, explanation: addVal + '×' + N + '=' + r.out + '.', _trace: r.trace };
  }

  /* H6 */
  function tplRunningTotal() {
    const N = rand(5, 8), threshold = pick([3, 4]);
    const nodes = [
      { id: 'S', type: 'oval', text: 'Start', x: 300, y: 30 },
      { id: 'P1', type: 'rect', text: 'total = 0', x: 300, y: 120 },
      { id: 'P2', type: 'rect', text: 'i = 1', x: 300, y: 210 },
      { id: 'D1', type: 'diamond', text: 'i <= N', x: 300, y: 320 },
      { id: 'D2', type: 'diamond', text: 'i > ' + threshold, x: 120, y: 440 },
      { id: 'P3', type: 'rect', text: 'total = total + i', x: 120, y: 570 },
      { id: 'P4', type: 'rect', text: 'i = i + 1', x: 300, y: 570 },
      { id: 'E', type: 'oval', text: 'Output total', x: 580, y: 320, outputVar: 'total' }
    ];
    const edges = [
      { from: 'S', to: 'P1' }, { from: 'P1', to: 'P2' }, { from: 'P2', to: 'D1' },
      { from: 'D1', to: 'D2', label: 'Yes' },
      { from: 'D2', to: 'P3', label: 'Yes' }, { from: 'D2', to: 'P4', label: 'No' },
      { from: 'P3', to: 'P4' }, { from: 'P4', to: 'D1' },
      { from: 'D1', to: 'E', label: 'No' }
    ];
    const input = { N };
    const r = simulate(nodes, edges, input);
    const ch = makeChoices(r.out);
    return { id: uid(), difficulty: 'hard', title: 'Selective Add', description: 'Add only numbers > ' + threshold + ' (1 to N).', input, nodes, edges, choices: ch.choices, answer: ch.answer, explanation: 'From 1 to ' + N + ', adding > ' + threshold + ' = ' + r.out + '.', _trace: r.trace };
  }

  /* H7 — Sum even numbers */
  function tplSumEvens() {
    const N = rand(6, 12);
    const nodes = [
      { id: 'S', type: 'oval', text: 'Start', x: 300, y: 30 },
      { id: 'P1', type: 'rect', text: 'sum = 0', x: 300, y: 120 },
      { id: 'P2', type: 'rect', text: 'i = 2', x: 300, y: 210 },
      { id: 'D1', type: 'diamond', text: 'i <= N', x: 300, y: 320 },
      { id: 'P3', type: 'rect', text: 'sum = sum + i', x: 300, y: 460 },
      { id: 'P4', type: 'rect', text: 'i = i + 2', x: 300, y: 560 },
      { id: 'E', type: 'oval', text: 'Output sum', x: 580, y: 320, outputVar: 'sum' }
    ];
    const edges = [
      { from: 'S', to: 'P1' }, { from: 'P1', to: 'P2' }, { from: 'P2', to: 'D1' },
      { from: 'D1', to: 'P3', label: 'Yes' }, { from: 'P3', to: 'P4' }, { from: 'P4', to: 'D1' },
      { from: 'D1', to: 'E', label: 'No' }
    ];
    const input = { N };
    const r = simulate(nodes, edges, input);
    const ch = makeChoices(r.out);
    return { id: uid(), difficulty: 'hard', title: 'Sum Even Numbers', description: 'Add all even numbers 2,4,… up to N.', input, nodes, edges, choices: ch.choices, answer: ch.answer, explanation: '2+4+… up to ' + N + ' = ' + r.out + '.', _trace: r.trace };
  }

  /* H8 — Sum odd numbers */
  function tplSumOdds() {
    const N = rand(5, 11);
    const nodes = [
      { id: 'S', type: 'oval', text: 'Start', x: 300, y: 30 },
      { id: 'P1', type: 'rect', text: 'sum = 0', x: 300, y: 120 },
      { id: 'P2', type: 'rect', text: 'i = 1', x: 300, y: 210 },
      { id: 'D1', type: 'diamond', text: 'i <= N', x: 300, y: 320 },
      { id: 'P3', type: 'rect', text: 'sum = sum + i', x: 300, y: 460 },
      { id: 'P4', type: 'rect', text: 'i = i + 2', x: 300, y: 560 },
      { id: 'E', type: 'oval', text: 'Output sum', x: 580, y: 320, outputVar: 'sum' }
    ];
    const edges = [
      { from: 'S', to: 'P1' }, { from: 'P1', to: 'P2' }, { from: 'P2', to: 'D1' },
      { from: 'D1', to: 'P3', label: 'Yes' }, { from: 'P3', to: 'P4' }, { from: 'P4', to: 'D1' },
      { from: 'D1', to: 'E', label: 'No' }
    ];
    const input = { N };
    const r = simulate(nodes, edges, input);
    const ch = makeChoices(r.out);
    return { id: uid(), difficulty: 'hard', title: 'Sum Odd Numbers', description: 'Add all odd numbers 1,3,… up to N.', input, nodes, edges, choices: ch.choices, answer: ch.answer, explanation: '1+3+… up to ' + N + ' = ' + r.out + '.', _trace: r.trace };
  }

  /* H9 — Tripling loop */
  function tplTripling() {
    const N = rand(2, 4);
    const nodes = [
      { id: 'S', type: 'oval', text: 'Start', x: 300, y: 30 },
      { id: 'P1', type: 'rect', text: 'value = 1', x: 300, y: 120 },
      { id: 'P2', type: 'rect', text: 'i = 0', x: 300, y: 210 },
      { id: 'D1', type: 'diamond', text: 'i < N', x: 300, y: 320 },
      { id: 'P3', type: 'rect', text: 'value = value * 3', x: 300, y: 460 },
      { id: 'P4', type: 'rect', text: 'i = i + 1', x: 300, y: 560 },
      { id: 'E', type: 'oval', text: 'Output value', x: 580, y: 320, outputVar: 'value' }
    ];
    const edges = [
      { from: 'S', to: 'P1' }, { from: 'P1', to: 'P2' }, { from: 'P2', to: 'D1' },
      { from: 'D1', to: 'P3', label: 'Yes' }, { from: 'P3', to: 'P4' }, { from: 'P4', to: 'D1' },
      { from: 'D1', to: 'E', label: 'No' }
    ];
    const input = { N };
    const r = simulate(nodes, edges, input);
    const ch = makeChoices(r.out);
    return { id: uid(), difficulty: 'hard', title: 'Tripling Loop', description: 'Start at 1, triple N times.', input, nodes, edges, choices: ch.choices, answer: ch.answer, explanation: 'Tripling 1 for ' + N + ' times = ' + r.out + '.', _trace: r.trace };
  }

  /* H10 — Accumulate from base */
  function tplAccumulate() {
    const N = rand(3, 7), base = rand(5, 20), addVal = pick([2, 3, 4, 5]);
    const nodes = [
      { id: 'S', type: 'oval', text: 'Start', x: 300, y: 30 },
      { id: 'P1', type: 'rect', text: 'total = base', x: 300, y: 120 },
      { id: 'P2', type: 'rect', text: 'i = 0', x: 300, y: 210 },
      { id: 'D1', type: 'diamond', text: 'i < N', x: 300, y: 320 },
      { id: 'P3', type: 'rect', text: 'total = total + ' + addVal, x: 300, y: 460 },
      { id: 'P4', type: 'rect', text: 'i = i + 1', x: 300, y: 560 },
      { id: 'E', type: 'oval', text: 'Output total', x: 580, y: 320, outputVar: 'total' }
    ];
    const edges = [
      { from: 'S', to: 'P1' }, { from: 'P1', to: 'P2' }, { from: 'P2', to: 'D1' },
      { from: 'D1', to: 'P3', label: 'Yes' }, { from: 'P3', to: 'P4' }, { from: 'P4', to: 'D1' },
      { from: 'D1', to: 'E', label: 'No' }
    ];
    const input = { N, base };
    const r = simulate(nodes, edges, input);
    const ch = makeChoices(r.out);
    return { id: uid(), difficulty: 'hard', title: 'Accumulate', description: 'Start at base, add ' + addVal + ' N times.', input, nodes, edges, choices: ch.choices, answer: ch.answer, explanation: base + ' + ' + addVal + '×' + N + ' = ' + r.out + '.', _trace: r.trace };
  }

  /* H11 — Double and add 1 */
  function tplDoubleAndAdd() {
    const N = rand(2, 4);
    const nodes = [
      { id: 'S', type: 'oval', text: 'Start', x: 300, y: 30 },
      { id: 'P1', type: 'rect', text: 'x = 1', x: 300, y: 120 },
      { id: 'P2', type: 'rect', text: 'i = 0', x: 300, y: 210 },
      { id: 'D1', type: 'diamond', text: 'i < N', x: 300, y: 320 },
      { id: 'P3', type: 'rect', text: 'x = x * 2', x: 300, y: 440 },
      { id: 'P4', type: 'rect', text: 'x = x + 1', x: 300, y: 530 },
      { id: 'P5', type: 'rect', text: 'i = i + 1', x: 300, y: 620 },
      { id: 'E', type: 'oval', text: 'Output x', x: 580, y: 320, outputVar: 'x' }
    ];
    const edges = [
      { from: 'S', to: 'P1' }, { from: 'P1', to: 'P2' }, { from: 'P2', to: 'D1' },
      { from: 'D1', to: 'P3', label: 'Yes' }, { from: 'P3', to: 'P4' },
      { from: 'P4', to: 'P5' }, { from: 'P5', to: 'D1' },
      { from: 'D1', to: 'E', label: 'No' }
    ];
    const input = { N };
    const r = simulate(nodes, edges, input);
    const ch = makeChoices(r.out);
    return { id: uid(), difficulty: 'hard', title: 'Double and Add', description: 'Start at 1. (×2, +1) repeat N times.', input, nodes, edges, choices: ch.choices, answer: ch.answer, explanation: 'After ' + N + ' rounds of (×2,+1): x=' + r.out + '.', _trace: r.trace };
  }

  /* H12 — Sum of squares */
  function tplSumSquares() {
    const N = rand(3, 5);
    const nodes = [
      { id: 'S', type: 'oval', text: 'Start', x: 300, y: 30 },
      { id: 'P1', type: 'rect', text: 'sum = 0', x: 300, y: 120 },
      { id: 'P2', type: 'rect', text: 'i = 1', x: 300, y: 210 },
      { id: 'D1', type: 'diamond', text: 'i <= N', x: 300, y: 320 },
      { id: 'P3', type: 'rect', text: 'sum = sum + i * i', x: 300, y: 460 },
      { id: 'P4', type: 'rect', text: 'i = i + 1', x: 300, y: 560 },
      { id: 'E', type: 'oval', text: 'Output sum', x: 580, y: 320, outputVar: 'sum' }
    ];
    const edges = [
      { from: 'S', to: 'P1' }, { from: 'P1', to: 'P2' }, { from: 'P2', to: 'D1' },
      { from: 'D1', to: 'P3', label: 'Yes' }, { from: 'P3', to: 'P4' }, { from: 'P4', to: 'D1' },
      { from: 'D1', to: 'E', label: 'No' }
    ];
    const input = { N };
    const r = simulate(nodes, edges, input);
    const ch = makeChoices(r.out);
    return { id: uid(), difficulty: 'hard', title: 'Sum of Squares', description: '1²+2²+…+N² = ?', input, nodes, edges, choices: ch.choices, answer: ch.answer, explanation: '1²+2²+…+' + N + '²=' + r.out + '.', _trace: r.trace };
  }

  /* H13 — Count up by step */
  function tplCountUp() {
    const step = pick([2, 3, 4, 5]), limit = rand(10, 30);
    const nodes = [
      { id: 'S', type: 'oval', text: 'Start', x: 300, y: 30 },
      { id: 'P1', type: 'rect', text: 'count = 0', x: 300, y: 120 },
      { id: 'P2', type: 'rect', text: 'n = 0', x: 300, y: 210 },
      { id: 'D1', type: 'diamond', text: 'n < limit', x: 300, y: 320 },
      { id: 'P3', type: 'rect', text: 'n = n + ' + step, x: 300, y: 460 },
      { id: 'P4', type: 'rect', text: 'count = count + 1', x: 300, y: 560 },
      { id: 'E', type: 'oval', text: 'Output count', x: 580, y: 320, outputVar: 'count' }
    ];
    const edges = [
      { from: 'S', to: 'P1' }, { from: 'P1', to: 'P2' }, { from: 'P2', to: 'D1' },
      { from: 'D1', to: 'P3', label: 'Yes' }, { from: 'P3', to: 'P4' }, { from: 'P4', to: 'D1' },
      { from: 'D1', to: 'E', label: 'No' }
    ];
    const input = { limit };
    const r = simulate(nodes, edges, input);
    const ch = makeChoices(r.out);
    return { id: uid(), difficulty: 'hard', title: 'Count Up', description: 'From 0, +' + step + ' each time. Steps to reach ' + limit + '?', input, nodes, edges, choices: ch.choices, answer: ch.answer, explanation: '+' + step + ' until ' + limit + ' → ' + r.out + ' steps.', _trace: r.trace };
  }

  /* H14 — Power */
  function tplPower() {
    const A = pick([2, 3]), N = rand(2, 4);
    const nodes = [
      { id: 'S', type: 'oval', text: 'Start', x: 300, y: 30 },
      { id: 'P1', type: 'rect', text: 'result = 1', x: 300, y: 120 },
      { id: 'P2', type: 'rect', text: 'i = 0', x: 300, y: 210 },
      { id: 'D1', type: 'diamond', text: 'i < N', x: 300, y: 320 },
      { id: 'P3', type: 'rect', text: 'result = result * A', x: 300, y: 460 },
      { id: 'P4', type: 'rect', text: 'i = i + 1', x: 300, y: 560 },
      { id: 'E', type: 'oval', text: 'Output result', x: 580, y: 320, outputVar: 'result' }
    ];
    const edges = [
      { from: 'S', to: 'P1' }, { from: 'P1', to: 'P2' }, { from: 'P2', to: 'D1' },
      { from: 'D1', to: 'P3', label: 'Yes' }, { from: 'P3', to: 'P4' }, { from: 'P4', to: 'D1' },
      { from: 'D1', to: 'E', label: 'No' }
    ];
    const input = { A, N };
    const r = simulate(nodes, edges, input);
    const ch = makeChoices(r.out);
    return { id: uid(), difficulty: 'hard', title: 'Power', description: 'A to the power N = ?', input, nodes, edges, choices: ch.choices, answer: ch.answer, explanation: A + '^' + N + ' = ' + r.out + '.', _trace: r.trace };
  }

  /* ── uid counter ── */
  let _uid = 0;
  function uid() { return 'puzzle_' + (++_uid); }

  /* ── template pools per difficulty ── */
  const easyPool = [
    tplSimpleAdd, tplSimpleSub, tplSimpleMul, tplDoubleIt, tplFindBigger,
    tplCalculator, tplAddWithBonus, tplTripleIt, tplAddThenDouble, tplSquareIt,
    tplIsItBig, tplMulOrAdd, tplAddFive, tplSubTen, tplTimesFive,
    tplFindSmaller, tplAddThree, tplDifference, tplDoubleOrTriple, tplSubThenAdd
  ];  // 20

  const medPool = [
    tplTripleStep, tplSumThree, tplFindSmallest, tplFindBiggest, tplGrading,
    tplComputeDecide, tplMulThenCompare, tplAddMul, tplSubMul, tplDoubleThenCheck,
    tplTwoChecks, tplAddSubThree, tplMulThenAdd, tplDoubleBigger, tplSumTripleOrDouble,
    tplChainOps
  ];  // 16

  const hardPool = [
    tplAddNumbers, tplMultiply, tplDoubling, tplCountdown, tplRepeatAdd,
    tplRunningTotal, tplSumEvens, tplSumOdds, tplTripling, tplAccumulate,
    tplDoubleAndAdd, tplSumSquares, tplCountUp, tplPower
  ];  // 14

  const allTemplates = [].concat(easyPool, medPool, hardPool);  // 50 templates

  function generate(difficulty) {
    const diff = difficulty || pick(['easy', 'medium', 'hard']);
    const pool = diff === 'easy' ? easyPool : diff === 'medium' ? medPool : hardPool;
    return pick(pool)();
  }

  /* Generate `count` unique puzzles (no duplicate title+input combos)
     ORDER: all Easy → all Medium → all Hard                         */
  function generateAll(count) {
    if (count < allTemplates.length) count = allTemplates.length;
    const puzzles = [];
    const seen = new Set();

    function sig(p) { return p.title + '|' + JSON.stringify(p.input); }

    function addUnique(fn) {
      for (let tries = 0; tries < 20; tries++) {
        const p = fn();
        const s = sig(p);
        if (!seen.has(s)) { seen.add(s); puzzles.push(p); return; }
      }
      puzzles.push(fn());   // fallback after 20 tries
    }

    // Phase 1: one puzzle from each template, grouped by difficulty
    const orderedPools = [
      shuffle(easyPool.slice()),
      shuffle(medPool.slice()),
      shuffle(hardPool.slice())
    ];
    orderedPools.forEach(pool => pool.forEach(fn => addUnique(fn)));

    // Phase 2: fill remaining slots — keep difficulty grouping
    const pools = [easyPool, medPool, hardPool];
    let pi = 0;
    while (puzzles.length < count) {
      const pool = pools[pi % pools.length];
      addUnique(pick(pool));
      pi++;
    }

    // Re-sort so Easy < Medium < Hard (within each group, keep random order)
    const diffOrder = { easy: 0, medium: 1, hard: 2 };
    puzzles.sort((a, b) => (diffOrder[a.difficulty] || 0) - (diffOrder[b.difficulty] || 0));

    puzzles.forEach((p, i) => { p.number = i + 1; p.total = count; });
    return puzzles;
  }

  return { generate, generateAll, simulate, evalCond, execStmt };
})();

window.FlowchartGenerator = FlowchartGenerator;
