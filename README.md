# Basic Calculator

A calculator built with vanilla HTML, CSS, and JavaScript — no frameworks, no dependencies.

## Run

Open `index.html` in any browser. No build step.

## Test

```bash
npm test    # or: node --test
```

The arithmetic engine (`calculator.js`) is pure (no DOM) and unit-tested with Node's
built-in `node:test`. The UI layer (`app.js`) just wires it to buttons and the keyboard.

## Features

- Add, subtract, multiply, divide; chaining; decimals
- `AC` clear, `+/−` negate, `%` percent, `Backspace` delete
- Keyboard support: digits, `+ - * /`, `Enter`/`=`, `Esc` (clear), `%`, `Backspace`

## Assumptions & tradeoffs

- **Left-to-right evaluation**, not operator precedence (`2 + 3 * 4 = 20`). This matches
  the behavior of standard OS calculators and keeps the engine simple.
- **Division by zero** shows `Error`; the next digit/clear starts fresh.
- **Float noise** (e.g. `0.1 + 0.2`) is trimmed to 12 significant digits, then displayed.
- Numbers are JS doubles — no arbitrary-precision/big-decimal support.
- Engine is exposed via CommonJS (`module.exports`) for tests and `window.Calculator`
  for the browser, so the same file serves both without a bundler.
