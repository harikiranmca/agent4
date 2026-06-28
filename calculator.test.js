'use strict';

const test = require('node:test');
const assert = require('node:assert');
const C = require('./calculator');

function press(seq) {
  // Tiny helper: drive the engine with a string like "12+3=".
  let s = C.createCalculator();
  for (const ch of seq) {
    if (ch >= '0' && ch <= '9') C.inputDigit(s, ch);
    else if (ch === '.') C.inputDigit(s, '.');
    else if ('+-*/'.includes(ch)) C.chooseOperator(s, ch);
    else if (ch === '=') C.equals(s);
    else if (ch === 'C') C.clear(s);
  }
  return s.current;
}

test('initial state shows 0', () => {
  assert.strictEqual(C.createCalculator().current, '0');
});

test('typing digits builds a number', () => {
  assert.strictEqual(press('123'), '123');
});

test('leading zero is replaced', () => {
  assert.strictEqual(press('07'), '7');
});

test('addition', () => {
  assert.strictEqual(press('12+3='), '15');
});

test('subtraction', () => {
  assert.strictEqual(press('20-5='), '15');
});

test('multiplication', () => {
  assert.strictEqual(press('6*7='), '42');
});

test('division', () => {
  assert.strictEqual(press('20/4='), '5');
});

test('chained operations evaluate left to right', () => {
  assert.strictEqual(press('2+3+4='), '9');
});

test('operator chaining without equals evaluates pending op', () => {
  assert.strictEqual(press('2+3*4='), '20'); // (2+3)*4
});

test('division by zero yields Error', () => {
  assert.strictEqual(press('5/0='), 'Error');
});

test('decimal input', () => {
  assert.strictEqual(press('1.5+2.5='), '4');
});

test('only one decimal point allowed', () => {
  let s = C.createCalculator();
  C.inputDigit(s, '1'); C.inputDigit(s, '.'); C.inputDigit(s, '.'); C.inputDigit(s, '5');
  assert.strictEqual(s.current, '1.5');
});

test('floating point noise is trimmed', () => {
  assert.strictEqual(press('0.1+0.2='), '0.3');
});

test('clear resets', () => {
  assert.strictEqual(press('99+1C'), '0');
});

test('negate toggles sign', () => {
  let s = C.createCalculator();
  C.inputDigit(s, '5'); C.negate(s);
  assert.strictEqual(s.current, '-5');
  C.negate(s);
  assert.strictEqual(s.current, '5');
});

test('percent divides by 100', () => {
  let s = C.createCalculator();
  C.inputDigit(s, '5'); C.inputDigit(s, '0'); C.percent(s);
  assert.strictEqual(s.current, '0.5');
});

test('deleteLast removes a digit', () => {
  let s = C.createCalculator();
  C.inputDigit(s, '1'); C.inputDigit(s, '2'); C.inputDigit(s, '3');
  C.deleteLast(s);
  assert.strictEqual(s.current, '12');
});

test('equals without operator is a no-op', () => {
  assert.strictEqual(press('42='), '42');
});
