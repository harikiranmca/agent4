'use strict';

// Pure calculator engine. No DOM here so it can be unit-tested under node:test
// and reused by the browser UI. State is held in a small object.

function createCalculator() {
  return {
    current: '0',   // string being edited / shown
    previous: null,  // stored left-hand operand (number) or null
    operator: null,  // pending operator: '+', '-', '*', '/'
    overwrite: true, // next digit replaces `current` instead of appending
  };
}

function inputDigit(state, digit) {
  digit = String(digit);
  if (state.overwrite) {
    state.current = digit === '.' ? '0.' : digit;
    state.overwrite = false;
    return state;
  }
  if (digit === '.') {
    if (!state.current.includes('.')) state.current += '.';
    return state;
  }
  state.current = state.current === '0' ? digit : state.current + digit;
  return state;
}

function applyOperator(a, b, operator) {
  switch (operator) {
    case '+': return a + b;
    case '-': return a - b;
    case '*': return a * b;
    case '/':
      if (b === 0) return null; // signal division-by-zero
      return a / b;
    default: return b;
  }
}

function chooseOperator(state, operator) {
  const value = parseFloat(state.current);
  if (state.previous !== null && state.operator !== null && !state.overwrite) {
    // chain: evaluate the pending op before storing the new one
    const result = applyOperator(state.previous, value, state.operator);
    if (result === null) return setError(state);
    state.previous = result;
    state.current = formatNumber(result);
  } else {
    state.previous = value;
  }
  state.operator = operator;
  state.overwrite = true;
  return state;
}

function equals(state) {
  if (state.operator === null || state.previous === null) return state;
  const value = parseFloat(state.current);
  const result = applyOperator(state.previous, value, state.operator);
  if (result === null) return setError(state);
  state.current = formatNumber(result);
  state.previous = null;
  state.operator = null;
  state.overwrite = true;
  return state;
}

function clear(state) {
  state.current = '0';
  state.previous = null;
  state.operator = null;
  state.overwrite = true;
  return state;
}

function negate(state) {
  if (state.current === '0' || state.current === 'Error') return state;
  state.current = state.current.startsWith('-')
    ? state.current.slice(1)
    : '-' + state.current;
  return state;
}

function percent(state) {
  const value = parseFloat(state.current);
  state.current = formatNumber(value / 100);
  state.overwrite = true;
  return state;
}

function deleteLast(state) {
  if (state.overwrite || state.current === 'Error') return state;
  if (state.current.length <= 1 || (state.current.length === 2 && state.current.startsWith('-'))) {
    state.current = '0';
    state.overwrite = true;
    return state;
  }
  state.current = state.current.slice(0, -1);
  return state;
}

function setError(state) {
  state.current = 'Error';
  state.previous = null;
  state.operator = null;
  state.overwrite = true;
  return state;
}

// Trim floating-point noise (0.1 + 0.2) and keep output reasonably short.
function formatNumber(n) {
  if (!isFinite(n)) return 'Error';
  if (Number.isInteger(n)) return String(n);
  return String(parseFloat(n.toPrecision(12)));
}

const api = {
  createCalculator,
  inputDigit,
  chooseOperator,
  equals,
  clear,
  negate,
  percent,
  deleteLast,
  applyOperator,
  formatNumber,
};

if (typeof module !== 'undefined' && module.exports) {
  module.exports = api;
}
if (typeof window !== 'undefined') {
  window.Calculator = api;
}
