# 🧩 Flowchart Prediction Game

A browser-based educational game where students predict the output of a flowchart for a given input — without running any code.

## Features
- **Infinite random puzzles** — procedurally generated from 13 algorithm templates
- **Three difficulty levels** — Easy, Medium, Hard
- **Visual SVG flowcharts** — ovals (start/end), rectangles (process), diamonds (decision), curved arrows
- **Manual timer** — start / pause / reset (counts up, no auto-reveal)
- **Score counter**
- **Keyboard shortcuts** — press 1–4 to pick an answer, N for next puzzle
- **Show Answer** button that runs the flowchart interpreter and reveals the correct choice
- **Animated execution trace** highlighting nodes in order
- **Confetti** on correct answers 🎉
- **Aesthetic dark-pastel UI** designed for large-screen / TV projection

## Algorithm Templates
Accumulator loops · Factorial · Power · Digit Sum · Reverse Number ·
Filtered Countdown · Collatz Steps · GCD · Fibonacci · Nested Loops ·
Bit Count · Bubble Sort 3 · Alternating Sum · Sum of Squares/Cubes

## How to Run Locally
Open `index.html` in any modern browser. No build step, no dependencies.

```bash
# Linux
xdg-open index.html
# macOS
open index.html
```

## Deploy to GitHub Pages
1. Push the contents of this folder to a GitHub repo (e.g. `flowchart-game`).
2. Go to **Settings → Pages**, set source to `main` branch, root `/`.
3. Save — your game is live at `https://<user>.github.io/flowchart-game/`.

## File Structure
```
flowchart_game/
├── index.html       ← main HTML
├── style.css        ← aesthetic dark-pastel styles
├── flowcharts.js    ← procedural puzzle generator (13 templates)
├── script.js        ← renderer, interpreter, timer, confetti
└── README.md        ← this file
```

## Large-Screen Tips
- Press **F11** for full-screen browser mode
- The UI scales automatically; increase browser zoom for larger text
- Works with touch screens

## Security Note
The interpreter evaluates small arithmetic expressions from the generator using `Function()`.
All expressions are produced internally — no user input is evaluated.
# flowgraph-openday
# flowgraph-openday
