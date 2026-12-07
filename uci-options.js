'use strict';
// Parse UCI "option" lines from an engine's `uci` reply and build validated `setoption` commands.

function parseOption(line) {
  const m = line.trim().match(/^option name (.+?) type (check|spin|combo|button|string)\b(.*)$/);
  if (!m) return null;
  const [, name, type, rest] = m;
  const opt = { name, type };
  const def = rest.match(/\bdefault (.*?)(?= (?:min|max|var) |$)/);
  if (def) opt.default = def[1];
  const min = rest.match(/\bmin (-?\d+)/);
  const max = rest.match(/\bmax (-?\d+)/);
  if (min) opt.min = Number(min[1]);
  if (max) opt.max = Number(max[1]);
  if (type === 'combo') opt.vars = [...rest.matchAll(/\bvar (.*?)(?= var |$)/g)].map((v) => v[1]);
  return opt;
}

function parseOptions(text) {
  const options = {};
  for (const line of text.split(/\r?\n/)) {
    const o = parseOption(line);
    if (o) options[o.name] = o;
  }
  return options;
}

function setOption(options, name, value) {
  const o = options[name];
  if (!o) throw new Error(`unknown option "${name}"`);
  if (o.type === 'button') return `setoption name ${name}`;
  if (value === undefined) throw new Error(`option "${name}" needs a value`);
  if (o.type === 'spin') {
    const n = Number(value);
    if (!Number.isInteger(n)) throw new Error(`"${name}" must be an integer`);
    if (n < o.min || n > o.max) throw new Error(`"${name}" must be between ${o.min} and ${o.max}`);
    return `setoption name ${name} value ${n}`;
  }
  if (o.type === 'check') {
    if (value !== true && value !== false && value !== 'true' && value !== 'false') {
      throw new Error(`"${name}" must be true or false`);
    }
    return `setoption name ${name} value ${value}`;
  }
  if (o.type === 'combo' && !o.vars.includes(value)) {
    throw new Error(`"${name}" must be one of: ${o.vars.join(', ')}`);
  }
  return `setoption name ${name} value ${value}`;
}

module.exports = { parseOption, parseOptions, setOption };

if (require.main === module) {
  const sample = [
    'option name Threads type spin default 1 min 1 max 1024',
    'option name Hash type spin default 16 min 1 max 33554432',
    'option name UCI_Chess960 type check default false',
    'option name Style type combo default Normal var Solid var Normal var Risky',
    'option name Clear Hash type button',
  ].join('\n');
  const opts = parseOptions(sample);
  console.log(setOption(opts, 'Threads', 4));
  console.log(setOption(opts, 'Hash', 256));
  console.log(setOption(opts, 'UCI_Chess960', true));
  console.log(setOption(opts, 'Style', 'Risky'));
  console.log(setOption(opts, 'Clear Hash'));
  try { setOption(opts, 'Threads', 5000); } catch (e) { console.log('error: ' + e.message); }
}
