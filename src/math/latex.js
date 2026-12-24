/**
 * Student notation -> LaTeX. Keeps the student's own structure (parentheses,
 * order, 0.50 stays 0.50) and only changes how it is drawn.
 */
import { parseLine, normalizeNotation } from './parse';

const REL = { '<=': '\\le ', '>=': '\\ge ', '<': '<', '>': '>', '=': '=' };
const GREEK = new Set(['pi', 'theta', 'alpha', 'beta']);
const FN = {
    sin: '\\sin', cos: '\\cos', tan: '\\tan', ln: '\\ln', log: '\\log',
    arcsin: '\\arcsin', arccos: '\\arccos', arctan: '\\arctan',
    asin: '\\arcsin', acos: '\\arccos', atan: '\\arctan',
};

const wrap = (on, cls, tex) => (on ? `\\htmlClass{${cls}}{${tex}}` : tex);
const bare = node => (node.t === 'par' ? node.a : node);

function nodeTex(node, hl) {
    const go = n => nodeTex(n, hl);
    const op = tex => wrap(hl, 'math-op', tex);
    // An operator wrapped in a class loses its spacing unless its kind is restated.
    const bin = tex => (hl ? `\\mathbin{${op(tex)}}` : tex);
    switch (node.t) {
        case 'num': return node.raw;
        case 'sym': return wrap(hl, 'math-var', GREEK.has(node.n) ? `\\${node.n}` : node.n);
        case 'par': return `\\left(${go(node.a)}\\right)`;
        case 'neg': return `${op('-')}${go(node.a)}`;
        case 'add': return `${go(node.a)}${bin('+')}${go(node.b)}`;
        case 'sub': return `${go(node.a)}${bin('-')}${go(node.b)}`;
        case 'mul': return `${go(node.a)}${node.imp ? '' : bin('\\cdot ')}${go(node.b)}`;
        case 'div': return `\\frac{${go(bare(node.a))}}{${go(bare(node.b))}}`;
        case 'pow': return `{${go(node.a)}}^{${go(bare(node.b))}}`;
        case 'fn': {
            const args = node.args.map(go);
            if (node.n === 'sqrt') return `\\sqrt{${args[0]}}`;
            if (node.n === 'cbrt') return `\\sqrt[3]{${args[0]}}`;
            if (node.n === 'nthRoot') return `\\sqrt[${args[1] ?? 2}]{${args[0]}}`;
            if (node.n === 'abs') return `\\left|${args[0]}\\right|`;
            return `${wrap(hl, 'math-func', FN[node.n] ?? node.n)}\\left(${args.join(', ')}\\right)`;
        }
        default: return '';
    }
}

export function lineToLatex(text, highlight = false) {
    if (!text || typeof text !== 'string') return '';
    const line = /±|\+\s*\/\s*-/.test(text) ? null : parseLine(text);
    if (!line || line.special) return looseLatex(text);
    const rel = op => (highlight ? `\\mathrel{${wrap(true, 'math-op', REL[op])}}` : REL[op]);
    return line.parts
        .map(p => p.exprs.map((e, i) => (i ? rel(p.ops[i - 1]) : '') + nodeTex(e, highlight)).join(''))
        .reduce((all, tex, i) => (i ? `${all}\\quad\\text{${line.joins[i - 1]}}\\quad ${tex}` : tex), '');
}

/** Best effort for text that isn't a parseable line: "Plot Point", "x = 2 ± 3", "(4, 4)?" */
function looseLatex(text) {
    let rest = normalizeNotation(text).replace(/\+\s*\/\s*-/g, '±');
    let out = '';
    while (rest) {
        let m;
        if ((m = rest.match(/^(<=|>=)/))) out += REL[m[0]];
        else if ((m = rest.match(/^sqrt\s*\(([^()]*)\)/))) out += `\\sqrt{${looseLatex(m[1])}}`;
        else if ((m = rest.match(/^sqrt\s*(\w+)/))) out += `\\sqrt{${m[1]}}`;
        else if ((m = rest.match(/^\^\s*\(([^()]*)\)/)) || (m = rest.match(/^\^\s*([+-]?\w+)/))) out += `^{${looseLatex(m[1])}}`;
        else if ((m = rest.match(/^(pi|theta|alpha|beta)\b/))) out += `\\${m[0]} `;
        else if ((m = rest.match(/^[A-Za-z]{2,}[A-Za-z' ]*/))) out += `\\text{${m[0]}}`;
        else if ((m = rest.match(/^\s+/))) out += '\\ ';
        else if ((m = rest.match(/^[#$%&_]/))) out += `\\${m[0]}`;
        else if ((m = rest.match(/^[\\^~]/))) out += '';
        else { m = [rest[0]]; out += { '*': '\\cdot ', '±': '\\pm ' }[rest[0]] ?? rest[0]; }
        rest = rest.slice(m[0].length);
    }
    return out;
}
