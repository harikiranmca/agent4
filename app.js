'use strict';

// Wires the pure calculator engine (calculator.js) to the DOM and keyboard.
(function () {
  const C = window.Calculator;
  const display = document.getElementById('display');
  const keys = document.querySelector('.keys');
  let state = C.createCalculator();

  function render() {
    display.textContent = state.current;
    // Highlight the pending operator button, if any.
    document.querySelectorAll('.key-op').forEach((btn) => {
      btn.classList.toggle('active', state.operator === btn.dataset.operator && state.overwrite);
    });
  }

  function handle(target) {
    if (target.dataset.digit !== undefined) {
      C.inputDigit(state, target.dataset.digit);
    } else if (target.dataset.operator !== undefined) {
      C.chooseOperator(state, target.dataset.operator);
    } else {
      switch (target.dataset.action) {
        case 'equals': C.equals(state); break;
        case 'clear': C.clear(state); break;
        case 'negate': C.negate(state); break;
        case 'percent': C.percent(state); break;
      }
    }
    render();
  }

  keys.addEventListener('click', (e) => {
    const btn = e.target.closest('button.key');
    if (btn) handle(btn);
  });

  // Keyboard support.
  window.addEventListener('keydown', (e) => {
    const k = e.key;
    if (k >= '0' && k <= '9') return handle({ dataset: { digit: k } });
    if (k === '.') return handle({ dataset: { digit: '.' } });
    if (['+', '-', '*', '/'].includes(k)) return handle({ dataset: { operator: k } });
    if (k === 'Enter' || k === '=') { e.preventDefault(); return handle({ dataset: { action: 'equals' } }); }
    if (k === 'Escape') return handle({ dataset: { action: 'clear' } });
    if (k === '%') return handle({ dataset: { action: 'percent' } });
    if (k === 'Backspace') { C.deleteLast(state); return render(); }
  });

  render();
})();
