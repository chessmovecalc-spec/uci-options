'use strict';
const test = require('node:test');
const assert = require('node:assert');
const { parseOption, parseOptions, setOption } = require('./uci-options');

const SPIN = 'option name Threads type spin default 1 min 1 max 1024';

test('parses a spin option', () => {
  assert.deepStrictEqual(parseOption(SPIN), { name: 'Threads', type: 'spin', default: '1', min: 1, max: 1024 });
});

test('parses names with spaces and buttons', () => {
  assert.deepStrictEqual(parseOption('option name Clear Hash type button'), { name: 'Clear Hash', type: 'button' });
});

test('parses combo variants', () => {
  const o = parseOption('option name Style type combo default Normal var Solid var Normal var Risky');
  assert.deepStrictEqual(o.vars, ['Solid', 'Normal', 'Risky']);
  assert.strictEqual(o.default, 'Normal');
});

test('ignores non-option lines', () => {
  assert.strictEqual(parseOption('id name Stockfish 17'), null);
  assert.deepStrictEqual(Object.keys(parseOptions('uciok\n' + SPIN)), ['Threads']);
});

test('setOption validates range, type and unknown names', () => {
  const opts = parseOptions(SPIN + '\noption name UCI_Chess960 type check default false');
  assert.strictEqual(setOption(opts, 'Threads', 4), 'setoption name Threads value 4');
  assert.throws(() => setOption(opts, 'Threads', 0), /between 1 and 1024/);
  assert.throws(() => setOption(opts, 'Threads', 2.5), /integer/);
  assert.throws(() => setOption(opts, 'Nope', 1), /unknown option/);
  assert.strictEqual(setOption(opts, 'UCI_Chess960', true), 'setoption name UCI_Chess960 value true');
  assert.throws(() => setOption(opts, 'UCI_Chess960', 'yes'), /true or false/);
});

test('combo rejects values outside var list', () => {
  const opts = parseOptions('option name Style type combo default Normal var Solid var Normal');
  assert.throws(() => setOption(opts, 'Style', 'Wild'), /one of/);
});
