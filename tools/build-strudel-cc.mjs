// bundles dist/morlam-for-strudel.js, which can be pasted whole at the top of the https://strudel.cc editor
// 1. esbuild bundles src/strudel-cc.mjs into an IIFE
// 2. sounds/morlam-synths.js (the Isan instrument synths) goes in front, wrapped in a function
// 3. the strudel.cc transpiler reads "double-quoted" and `backtick` strings as mini-notation,
//    so acorn parses the bundle, template literals become string concatenation, and escodegen prints single quotes
import * as esbuild from 'esbuild';
import * as acorn from 'acorn';
import escodegen from 'escodegen';
import fs from 'node:fs';

const synthPath = 'sounds/morlam-synths.js';
const synths = fs.readFileSync(synthPath, 'utf8');
// the 50+ tunes from teaching sites (about 55 KB) are left out by default, only noksai and lam phloen stay; add --full for all
const full = process.argv.includes('--full');
// --playing: bundle only the playing standard (dist/morlam-playing.js) for plain Strudel code
const playingOnly = process.argv.includes('--playing');
const stub = { name: 'stub-library', setup(b) { if (!full) b.onLoad({ filter: /isan-lai-library\.mjs$/ }, () => ({ contents: 'export const LAI_LIBRARY = [];', loader: 'js' })); } };
const out = await esbuild.build({ entryPoints: [playingOnly ? 'src/playing-strudel.mjs' : 'src/strudel-cc.mjs'], bundle: true, format: 'iife', minify: !process.env.NOMIN, keepNames: true, write: false, target: 'es2020', plugins: [stub] });
const code = playingOnly ? out.outputFiles[0].text : `globalThis.__morlamInstallSynths = function () {\n${synths}\n};\n` + out.outputFiles[0].text;

const ast = acorn.parse(code, { ecmaVersion: 'latest', sourceType: 'script' });
const TRANSPILER_NAMES = new Set(['S', 'K', 'all', 'slider', 'samples', 'm', 'sound']);
// only rename names the bundle declares itself (global samples(), m() etc. must stay)
const declared = new Set();
(function collect(n) {
  if (!n || typeof n.type !== 'string') return;
  if ((n.type === 'VariableDeclarator' || n.type === 'FunctionDeclaration' || n.type === 'ClassDeclaration' || n.type === 'FunctionExpression' || n.type === 'ClassExpression') && n.id?.type === 'Identifier') declared.add(n.id.name);
  if (/Function/.test(n.type)) for (const p of n.params) (function pat(x) { if (!x) return; if (x.type === 'Identifier') declared.add(x.name); else if (x.type === 'AssignmentPattern') pat(x.left); else if (x.type === 'RestElement') pat(x.argument); else if (x.type === 'ArrayPattern') x.elements.forEach(pat); else if (x.type === 'ObjectPattern') x.properties.forEach((q) => pat(q.value ?? q.argument)); })(p);
  if (n.type === 'CatchClause' && n.param?.type === 'Identifier') declared.add(n.param.name);
  for (const k of Object.keys(n)) { const v = n[k]; if (Array.isArray(v)) v.forEach(collect); else if (v && typeof v.type === 'string') collect(v); }
})(ast);
for (const n of [...declared]) if (!TRANSPILER_NAMES.has(n)) declared.delete(n);
console.log('renamed:', [...declared].join(', ') || '(none)');
// template literal → 'a' + (x) + 'b'
const walk = (node, parent, key) => {
  if (!node || typeof node.type !== 'string') return;
  for (const k of Object.keys(node)) {
    const v = node[k];
    if (Array.isArray(v)) v.forEach((c, i) => c && typeof c.type === 'string' && walk(c, v, i));
    else if (v && typeof v.type === 'string') walk(v, node, k);
  }
  // the strudel.cc transpiler treats S(…) and K(…) as kabelsalat and handles all/slider/samples/m(…) specially;
  // minified names that happen to match would be rewritten, so they are always renamed
  if (node.type === 'Property' && node.shorthand) { node.shorthand = false; node.key = { ...node.key }; }
  if (node.type === 'Identifier' && TRANSPILER_NAMES.has(node.name) && declared.has(node.name)) {
    const isProp = (parent?.type === 'MemberExpression' && key === 'property' && !parent.computed) || ((parent?.type === 'Property' || parent?.type === 'MethodDefinition' || parent?.type === 'PropertyDefinition') && key === 'key' && !parent.computed);
    if (!isProp) node.name = node.name + '$ml';
  }
  if (node.type === 'TemplateLiteral' && !(parent && parent.type === 'TaggedTemplateExpression')) {
    let expr = { type: 'Literal', value: node.quasis[0].value.cooked };
    node.expressions.forEach((e, i) => {
      expr = { type: 'BinaryExpression', operator: '+', left: expr, right: { type: 'CallExpression', callee: { type: 'Identifier', name: 'String' }, arguments: [e] } };
      expr = { type: 'BinaryExpression', operator: '+', left: expr, right: { type: 'Literal', value: node.quasis[i + 1].value.cooked } };
    });
    parent[key] = expr;
  }
};
walk(ast, null, null);
let gen = escodegen.generate(ast, { format: { quotes: 'single', compact: true, semicolons: true }, comment: false });
if (/`/.test(gen.replace(/'(?:[^'\\]|\\.)*'/g, "''").replace(/\/(?:[^/\\\n]|\\.)+\/[gimsuy]*/g, '')) ) console.warn('warning: backticks remain');
const header = playingOnly
  ? '// Morlam playing standard for Strudel (AGPL-3.0-or-later). Paste at the top, then use .phinstyle() .phinelecstyle() .sostyle() .khaenstyle() .wotstyle() .ponglangstyle() .ranatstyle(); the rules live in morlam-lang/src/playing.mjs\n'
  : '// Morlam language for strudel.cc (AGPL-3.0-or-later). Paste all of this at the top and write Morlam below; use single quotes for notes.\n' +
    '// Contains syllable data derived from the CMU Pronouncing Dictionary:\n' + fs.readFileSync('tools/cmudict-LICENSE.txt', 'utf8').trim().split('\n').map((l) => '// ' + l).join('\n') + '\n';
fs.mkdirSync('dist', { recursive: true });
const file = playingOnly ? 'dist/morlam-playing.js' : full ? 'dist/morlam-for-strudel-full.js' : 'dist/morlam-for-strudel.js';
fs.writeFileSync(file, header + gen + '\n');
console.log(file, (fs.statSync(file).size / 1024).toFixed(1), 'KB');
