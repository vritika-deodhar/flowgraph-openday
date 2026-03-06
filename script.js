/* ═══════════════════════════════════════════════════
   script.js — Flowchart Prediction Game engine
   SVG renderer · countdown timer · confetti · trace
   Kid-friendly: interactive variable inputs
   ═══════════════════════════════════════════════════ */
(function () {
  'use strict';

  /* ── DOM refs ── */
  const flowArea        = document.getElementById('flow-area');
  const varInputsEl     = document.getElementById('var-inputs');
  const outputBox       = document.getElementById('output-box');
  const btnSubmit       = document.getElementById('btn-submit');
  const questionEl      = document.getElementById('question');
  const titleEl         = document.getElementById('puzzle-title');
  const feedbackEl      = document.getElementById('feedback');
  const scoreEl         = document.getElementById('score');
  const explanationEl   = document.getElementById('explanation');
  const confettiCvs     = document.getElementById('confetti-canvas');

  const btnRun     = document.getElementById('btn-run');
  const btnExplain = document.getElementById('btn-explain');
  const btnNext    = document.getElementById('btn-next');
  const progressEl = document.getElementById('progress');

  const timerDigits     = document.getElementById('timer-digits');
  const timerSecondsIn  = document.getElementById('timer-seconds-input');
  const timerProgressEl = document.getElementById('timer-progress');
  const btnTimerStart   = document.getElementById('timer-start');
  const btnTimerPause   = document.getElementById('timer-pause');
  const btnTimerReset   = document.getElementById('timer-reset');

  /* ── state ── */
  const TOTAL_PUZZLES = 50;
  let puzzles    = [];
  let puzzleIdx  = 0;
  let cur        = null;
  let score      = 0;
  let answered   = false;

  // countdown timer
  let timerInterval  = null;
  let timerTotal     = 60;   // total seconds set by user
  let timerRemaining = 60;
  let timerRunning   = false;

  /* ══════════════════════════════════════════
     COUNTDOWN TIMER
     ══════════════════════════════════════════ */
  function fmtTime(s) {
    if (s < 0) s = 0;
    const m = String(Math.floor(s / 60)).padStart(2, '0');
    const ss = String(s % 60).padStart(2, '0');
    return m + ':' + ss;
  }

  function updateTimerDisplay() {
    timerDigits.textContent = fmtTime(timerRemaining);
    // progress bar
    const pct = timerTotal > 0 ? (timerRemaining / timerTotal) * 100 : 0;
    timerProgressEl.style.width = pct + '%';
    // color classes
    timerDigits.className = '';
    timerProgressEl.classList.remove('warn');
    if (timerRemaining <= 10 && timerRemaining > 0) {
      timerDigits.className = 'timer-danger';
      timerProgressEl.classList.add('warn');
    } else if (timerRemaining <= timerTotal * 0.25) {
      timerDigits.className = 'timer-warn';
      timerProgressEl.classList.add('warn');
    }
  }

  function timerTick() {
    timerRemaining--;
    updateTimerDisplay();
    if (timerRemaining <= 0) {
      timerPause();
      feedbackEl.textContent = '⏰  Time is up!';
      feedbackEl.className = 'feedback fail';
    }
  }

  function timerStart() {
    if (timerRunning) return;
    if (timerRemaining <= 0) timerResetFromInput();
    timerRunning = true;
    timerInterval = setInterval(timerTick, 1000);
    btnTimerStart.disabled = true;
    btnTimerPause.disabled = false;
    timerSecondsIn.disabled = true;
  }

  function timerPause() {
    timerRunning = false;
    clearInterval(timerInterval);
    btnTimerStart.disabled = false;
    btnTimerPause.disabled = true;
  }

  function timerResetFromInput() {
    timerPause();
    let secs = parseInt(timerSecondsIn.value, 10);
    if (isNaN(secs) || secs < 5) secs = 5;
    if (secs > 600) secs = 600;
    timerSecondsIn.value = secs;
    timerTotal = secs;
    timerRemaining = secs;
    timerSecondsIn.disabled = false;
    updateTimerDisplay();
  }

  btnTimerStart.addEventListener('click', timerStart);
  btnTimerPause.addEventListener('click', timerPause);
  btnTimerReset.addEventListener('click', timerResetFromInput);
  timerSecondsIn.addEventListener('change', () => {
    if (!timerRunning) timerResetFromInput();
  });

  /* ══════════════════════════════════════════
     PUZZLE LIFECYCLE
     ══════════════════════════════════════════ */
  function startGame() {
    puzzles   = FlowchartGenerator.generateAll(TOTAL_PUZZLES);
    puzzleIdx = 0;
    score     = 0;
    scoreEl.textContent = '0';
    showPuzzle();
  }

  function showPuzzle() {
    cur = puzzles[puzzleIdx];
    answered = false;
    renderFlowchart(cur);
    renderQuestion(cur);
    progressEl.textContent = (puzzleIdx + 1) + ' / ' + puzzles.length;
    feedbackEl.textContent = '';
    feedbackEl.className = 'feedback';
    explanationEl.style.display = 'none';
    explanationEl.innerHTML = '';
    btnSubmit.disabled = false;
    btnNext.disabled = false;
    outputBox.value = '';
    outputBox.classList.remove('celebrate', 'wrong-answer');
    outputBox.focus();
  }

  function nextPuzzle() {
    if (puzzleIdx < puzzles.length - 1) {
      puzzleIdx++;
      showPuzzle();
    } else {
      feedbackEl.textContent = '🏆  All done! You scored ' + score + ' / ' + puzzles.length + '!';
      feedbackEl.className = 'feedback ok';
      btnNext.disabled = true;
      playConfetti();
    }
  }

  /* ── render question panel with per-variable inputs ── */
  function renderQuestion(p) {
    titleEl.textContent = p.title || 'Puzzle';
    questionEl.textContent = 'Follow the flowchart and predict the output!';

    // build per-variable input fields
    varInputsEl.innerHTML = '';
    const keys = Object.keys(p.input);
    keys.forEach(k => {
      const field = document.createElement('div');
      field.className = 'var-field';

      const nameSpan = document.createElement('span');
      nameSpan.className = 'var-name';
      nameSpan.textContent = k;

      const eqSpan = document.createElement('span');
      eqSpan.className = 'var-eq';
      eqSpan.textContent = '=';

      const valInput = document.createElement('input');
      valInput.type = 'number';
      valInput.className = 'var-value';
      valInput.value = p.input[k];
      valInput.dataset.varName = k;
      valInput.setAttribute('aria-label', k);

      // when user changes a variable, reset answered state
      valInput.addEventListener('input', onVarChange);

      field.appendChild(nameSpan);
      field.appendChild(eqSpan);
      field.appendChild(valInput);
      varInputsEl.appendChild(field);
    });
  }

  function onVarChange() {
    if (answered) {
      answered = false;
      btnSubmit.disabled = false;
      outputBox.value = '';
      outputBox.classList.remove('celebrate', 'wrong-answer');
      feedbackEl.textContent = '';
      feedbackEl.className = 'feedback';
      explanationEl.style.display = 'none';
    }
  }

  /* ── read current variable values from the input fields ── */
  function readVarInputs() {
    const vars = {};
    const inputs = varInputsEl.querySelectorAll('.var-value');
    inputs.forEach(inp => {
      const name = inp.dataset.varName;
      const val = Number(inp.value);
      vars[name] = isNaN(val) ? 0 : val;
    });
    return vars;
  }

  /* ── get correct answer for current input ── */
  function getCorrectAnswer() {
    const inputVars = readVarInputs();
    try {
      const result = FlowchartGenerator.simulate(cur.nodes, cur.edges, inputVars);
      return String(result.out);
    } catch {
      return String(cur.choices[cur.answer]);
    }
  }

  /* ── submit / check answer ── */
  function checkAnswer() {
    if (answered) return;
    const userOutput = outputBox.value.trim();
    if (!userOutput) {
      outputBox.classList.add('wrong-answer');
      setTimeout(() => outputBox.classList.remove('wrong-answer'), 500);
      feedbackEl.textContent = '⚠️  Please type your predicted output!';
      feedbackEl.className = 'feedback fail';
      return;
    }

    answered = true;
    timerPause();
    btnSubmit.disabled = true;

    // disable variable inputs
    varInputsEl.querySelectorAll('.var-value').forEach(inp => inp.disabled = true);

    const correct = getCorrectAnswer();
    const isCorrect = userOutput === correct;

    if (isCorrect) {
      score++;
      scoreEl.textContent = score;
      feedbackEl.textContent = '🎉  Correct! Amazing!';
      feedbackEl.className = 'feedback ok';
      outputBox.classList.add('celebrate');
      playConfetti();
    } else {
      feedbackEl.textContent = '❌  Not quite — the answer is ' + correct;
      feedbackEl.className = 'feedback fail';
      outputBox.classList.add('wrong-answer');
    }
    showExplanation();
    animateTrace();
  }

  /* ══════════════════════════════════════════
     SVG FLOWCHART RENDERER
     ══════════════════════════════════════════ */
  const NS = 'http://www.w3.org/2000/svg';

  function el(tag, attrs, parent) {
    const e = document.createElementNS(NS, tag);
    for (const [k, v] of Object.entries(attrs || {})) e.setAttribute(k, v);
    if (parent) parent.appendChild(e);
    return e;
  }

  function renderFlowchart(puzzle) {
    flowArea.innerHTML = '';
    const nodes = puzzle.nodes;
    const edges = puzzle.edges;

    let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
    const W_RECT = 180, H_RECT = 50, W_DIA = 90, H_DIA = 55, RX_OVAL = 70, RY_OVAL = 28;
    nodes.forEach(n => {
      const pad = 120;
      minX = Math.min(minX, n.x - pad);
      minY = Math.min(minY, n.y - pad / 2);
      maxX = Math.max(maxX, n.x + W_RECT + pad);
      maxY = Math.max(maxY, n.y + H_RECT + pad);
    });
    const vw = maxX - minX, vh = maxY - minY;

    const svg = el('svg', {
      width: '100%', height: '100%',
      viewBox: minX + ' ' + minY + ' ' + vw + ' ' + vh,
      preserveAspectRatio: 'xMidYMid meet'
    });

    const defs = el('defs', {}, svg);
    defs.innerHTML =
      '<marker id="arrowhead" markerWidth="10" markerHeight="7" refX="10" refY="3.5" orient="auto">' +
      '<polygon points="0 0, 10 3.5, 0 7" fill="#4a5a80"/></marker>' +
      '<marker id="arrowhead-glow" markerWidth="10" markerHeight="7" refX="10" refY="3.5" orient="auto">' +
      '<polygon points="0 0, 10 3.5, 0 7" fill="#55efc4"/></marker>';

    const nodeMap = {};
    nodes.forEach(n => nodeMap[n.id] = n);

    function nodeCenter(n) {
      if (n.type === 'oval') return { x: n.x + RX_OVAL, y: n.y + RY_OVAL };
      if (n.type === 'diamond') return { x: n.x + W_DIA / 2, y: n.y + H_DIA / 2 };
      return { x: n.x + W_RECT / 2, y: n.y + H_RECT / 2 };
    }
    function nodeBottom(n) { var c = nodeCenter(n); return { x: c.x, y: n.type === 'oval' ? n.y + RY_OVAL * 2 : n.type === 'diamond' ? n.y + H_DIA : n.y + H_RECT }; }
    function nodeTop(n) { return { x: nodeCenter(n).x, y: n.y }; }
    function nodeRight(n) {
      if (n.type === 'diamond') return { x: n.x + W_DIA, y: n.y + H_DIA / 2 };
      if (n.type === 'oval') return { x: n.x + RX_OVAL * 2, y: n.y + RY_OVAL };
      return { x: n.x + W_RECT, y: n.y + H_RECT / 2 };
    }
    function nodeLeft(n) {
      if (n.type === 'diamond') return { x: n.x, y: n.y + H_DIA / 2 };
      if (n.type === 'oval') return { x: n.x, y: n.y + RY_OVAL };
      return { x: n.x, y: n.y + H_RECT / 2 };
    }

    function choosePort(from, to) {
      var fc = nodeCenter(from), tc = nodeCenter(to);
      var dx = tc.x - fc.x, dy = tc.y - fc.y;
      if (dy < -30) return { start: nodeLeft(from), end: nodeLeft(to), loop: true };
      if (dx > 150) return { start: nodeRight(from), end: nodeLeft(to) };
      if (dx < -150) return { start: nodeLeft(from), end: nodeRight(to) };
      return { start: nodeBottom(from), end: nodeTop(to) };
    }

    edges.forEach(function (e) {
      var fn = nodeMap[e.from], tn = nodeMap[e.to];
      if (!fn || !tn) return;
      var ports = choosePort(fn, tn);
      var sx = ports.start.x, sy = ports.start.y;
      var ex = ports.end.x, ey = ports.end.y;
      var d;
      if (ports.loop) {
        var off = 40;
        var lx = Math.min(sx, ex) - off;
        d = 'M ' + sx + ' ' + sy + ' C ' + lx + ' ' + sy + ' ' + lx + ' ' + ey + ' ' + ex + ' ' + ey;
      } else {
        var mx = (sx + ex) / 2, my = (sy + ey) / 2;
        d = 'M ' + sx + ' ' + sy + ' C ' + sx + ' ' + my + ' ' + ex + ' ' + my + ' ' + ex + ' ' + ey;
      }
      el('path', { d: d, class: 'arrow' }, svg);
      if (e.label) {
        var lx2 = (sx + ex) / 2 + (ports.loop ? -20 : (ex > sx ? 14 : -14));
        var ly = (sy + ey) / 2 - 6;
        el('rect', { x: lx2 - 16, y: ly - 12, width: 32, height: 16, rx: 4, fill: '#1a2340', opacity: '.85' }, svg);
        el('text', { x: lx2, y: ly, 'text-anchor': 'middle', class: 'edge-label' }, svg).textContent = e.label;
      }
    });

    nodes.forEach(function (n) {
      var g = el('g', { 'data-id': n.id }, svg);
      if (n.type === 'oval') {
        el('ellipse', { cx: n.x + RX_OVAL, cy: n.y + RY_OVAL, rx: RX_OVAL, ry: RY_OVAL, class: 'node-oval' }, g);
      } else if (n.type === 'rect') {
        el('rect', { x: n.x, y: n.y, width: W_RECT, height: H_RECT, rx: 10, class: 'node-rect' }, g);
      } else if (n.type === 'diamond') {
        var cx = n.x + W_DIA / 2, cy = n.y + H_DIA / 2;
        var pts = cx + ',' + n.y + ' ' + (n.x + W_DIA) + ',' + cy + ' ' + cx + ',' + (n.y + H_DIA) + ' ' + n.x + ',' + cy;
        el('polygon', { points: pts, class: 'node-diamond' }, g);
      }

      var textX = nodeCenter(n).x;
      var textY = nodeCenter(n).y;
      var txt = n.text;
      if (txt.length > 22) {
        var mid = Math.floor(txt.length / 2);
        var split = txt.lastIndexOf(' ', mid);
        if (split < 4) split = mid;
        el('text', { x: textX, y: textY - 7, 'text-anchor': 'middle', class: 'node-text' }, g).textContent = txt.slice(0, split);
        el('text', { x: textX, y: textY + 10, 'text-anchor': 'middle', class: 'node-text' }, g).textContent = txt.slice(split).trim();
      } else {
        el('text', { x: textX, y: textY + 5, 'text-anchor': 'middle', class: 'node-text' }, g).textContent = txt;
      }
    });

    flowArea.appendChild(svg);
    flowArea._svg = svg;
  }

  /* ══════════════════════════════════════════
     REVEAL ANSWER (Show Answer button)
     ══════════════════════════════════════════ */
  function revealAnswer() {
    if (answered) return;
    answered = true;
    timerPause();
    btnSubmit.disabled = true;
    varInputsEl.querySelectorAll('.var-value').forEach(inp => inp.disabled = true);
    var correct = getCorrectAnswer();
    feedbackEl.textContent = '🔍  Answer: ' + correct;
    feedbackEl.className = 'feedback';
    outputBox.value = correct;
    showExplanation();
    animateTrace();
  }

  function showExplanation() {
    explanationEl.style.display = 'block';
    explanationEl.innerHTML = '<strong>💡 Explanation:</strong> ' + (cur.explanation || '');
    if (cur._trace) {
      var rows = cur._trace.map(function (s) {
        var vars = Object.entries(s.vars).map(function (kv) { return kv[0] + '=' + kv[1]; }).join(', ');
        return s.text + '  →  { ' + vars + ' }';
      }).join('\n');
      explanationEl.innerHTML += '<details open><summary style="cursor:pointer;color:var(--accent2);margin-top:8px">Execution trace</summary><pre>' + rows + '</pre></details>';
    }
  }

  /* ── animated trace ── */
  function animateTrace() {
    var svg = flowArea._svg;
    if (!svg || !cur._trace) return;
    var ids = cur._trace.map(function (s) { return s.id; });
    var groups = svg.querySelectorAll('g[data-id]');
    var idx = 0;
    function step() {
      groups.forEach(function (g) { g.classList.remove('trace-active'); g.style.opacity = '0.35'; });
      var g = svg.querySelector('g[data-id="' + ids[idx] + '"]');
      if (g) { g.classList.add('trace-active'); g.style.opacity = '1'; }
      idx++;
      if (idx < ids.length) setTimeout(step, 500);
      else {
        setTimeout(function () { groups.forEach(function (g) { g.style.opacity = '1'; g.classList.remove('trace-active'); }); }, 1200);
      }
    }
    step();
  }

  /* ══════════════════════════════════════════
     CONFETTI 🎉
     ══════════════════════════════════════════ */
  function playConfetti() {
    var ctx = confettiCvs.getContext('2d');
    var w = confettiCvs.width = window.innerWidth;
    var h = confettiCvs.height = window.innerHeight;
    var colors = ['#6c5ce7','#00cec9','#55efc4','#fdcb6e','#fd79a8','#74b9ff','#ff7675'];
    var particles = [];
    for (var i = 0; i < 150; i++) {
      particles.push({
        x: Math.random() * w,
        y: -20 - Math.random() * 40,
        vx: (Math.random() - 0.5) * 8,
        vy: 2 + Math.random() * 5,
        r: 3 + Math.random() * 5,
        rot: Math.random() * Math.PI * 2,
        color: colors[Math.floor(Math.random() * colors.length)]
      });
    }
    var frame = 0;
    function draw() {
      ctx.clearRect(0, 0, w, h);
      for (var j = 0; j < particles.length; j++) {
        var p = particles[j];
        p.x += p.vx;
        p.y += p.vy;
        p.vy += 0.07;
        p.rot += 0.05;
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        ctx.fillStyle = p.color;
        ctx.fillRect(-p.r, -p.r / 2, p.r * 2, p.r);
        ctx.restore();
      }
      frame++;
      if (frame < 200) requestAnimationFrame(draw);
      else ctx.clearRect(0, 0, w, h);
    }
    draw();
  }

  /* ── events ── */
  btnSubmit.addEventListener('click', checkAnswer);
  btnRun.addEventListener('click', revealAnswer);
  btnExplain.addEventListener('click', function () { if (cur) showExplanation(); });
  btnNext.addEventListener('click', nextPuzzle);

  // Enter key on output box submits, N key for next puzzle
  window.addEventListener('keydown', function (e) {
    if (e.key === 'Enter' && document.activeElement === outputBox) {
      e.preventDefault();
      checkAnswer();
    }
    // N key only when not typing in an input
    var tag = document.activeElement.tagName;
    if ((e.key === 'n' || e.key === 'N') && tag !== 'INPUT') {
      nextPuzzle();
    }
  });

  /* ── init ── */
  document.addEventListener('DOMContentLoaded', function () {
    timerResetFromInput();
    startGame();
  });

})();
