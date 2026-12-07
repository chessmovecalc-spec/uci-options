# uci-options

Parse the `option` lines a UCI chess engine (Stockfish and others) prints after the `uci` command, then build `setoption` commands that are checked against each option's type, range and allowed values. Node.js 18+, no dependencies.

## Usage

```js
const { parseOptions, setOption } = require('./uci-options');
const opts = parseOptions(engineReplyText);   // text between "uci" and "uciok"
setOption(opts, 'Threads', 4);                // "setoption name Threads value 4"
setOption(opts, 'Threads', 5000);             // throws: "Threads" must be between 1 and 1024
```

Demo output (`npm run demo`):

```
setoption name Threads value 4
setoption name Hash value 256
setoption name UCI_Chess960 value true
setoption name Style value Risky
setoption name Clear Hash
error: "Threads" must be between 1 and 1024
```

## Supported option types

`spin` (integer, min/max enforced), `check` (true/false), `combo` (value must be one of the `var` entries), `button` (no value) and `string`. Option names with spaces, such as `Clear Hash`, work.

## Tests

```
npm test
```

Six `node:test` cases cover parsing, names with spaces, combo variants, non-option lines and validation errors.

## Related

If you want to see what an engine's evaluation means before wiring one into a script, I wrote up the [difference between an engine and a calculator](https://chessmovecalc.com/blog/chess-solver-vs-engine-vs-calculator/) on ChessMoveCalc, a free tool I built.

MIT licensed.
