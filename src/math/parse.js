/**
 * Reads math the way a student writes it: 2x, x(x + 2), 1/2x, sqrt 9, |x|, x², 3 × 4.
 *
 * parseExpr(text) -> node, or null when the text isn't math
 * parseLine(text) -> { parts: [{ exprs, ops }], joins } | { special } | null
 *
 * Node types: num, sym, neg, add, sub, mul (imp = no written sign), div, pow, fn, par
 */
import { Q } from './rational';

const FUNCTIONS = new Set([
    'sin', 'cos', 'tan', 'arcsin', 'arccos', 'arctan', 'asin', 'acos', 'atan',
    'log', 'ln', 'sqrt', 'cbrt', 'nthRoot', 'abs',
]);
export const CONSTANTS = { pi: Math.PI, e: Math.E };
const NAMED = new Set(['pi', 'theta', 'alpha', 'beta']);
// Two-letter English words that must not be read as a product of two variables.
const SHORT_WORDS = new Set(('to by is of it at in on so do go me my we he us up no or if an as be am').split(' '));
const LETTER_RUNS = new Set(['xyz', 'abc']);

const SUPERSCRIPTS = { '⁰': '0', '¹': '1', '²': '2', '³': '3', '⁴': '4', '⁵': '5', '⁶': '6', '⁷': '7', '⁸': '8', '⁹': '9', '⁻': '-' };

export function normalizeNotation(text) {
    return String(text)
        .replace(/[−–—]/g, '-')
        .replace(/[×·⋅∙]/g, '*')
        .replace(/÷/g, '/')
        .replace(/≤|=</g, '<=')
        .replace(/≥|=>/g, '>=')
        .replace(/≈/g, '=')
        .replace(/π/g, ' pi ')
        .replace(/θ/g, ' theta ')
        .replace(/½/g, '(1/2)')
        .replace(/¼/g, '(1/4)')
        .replace(/¾/g, '(3/4)')
        .replace(/\*\*/g, '^')
        .replace(/[⁰¹²³⁴⁵⁶⁷⁸⁹⁻]+/g, run => `^(${[...run].map(c => SUPERSCRIPTS[c]).join('')})`)
        .replace(/√/g, ' sqrt ')
        .replace(/[[{]/g, '(')
        .replace(/[\]}]/g, ')')
        .replace(/\b\d{1,3}(?:,\d{3})+\b(?!,)/g, m => m.replace(/,/g, ''));
}

function tokenize(text) {
    const tokens = [];
    let i = 0;
    while (i < text.length) {
        const rest = text.slice(i);
        let m;
        if ((m = rest.match(/^\s+/))) { i += m[0].length; continue; }
        if ((m = rest.match(/^(\d+\.?\d*|\.\d+)/))) {
            tokens.push({ k: 'num', v: m[0] });
        } else if ((m = rest.match(/^[A-Za-z]+/))) {
            if (!pushWord(m[0], tokens)) return null;
        } else if ((m = rest.match(/^[-+*/^(),|]/))) {
            tokens.push({ k: m[0] });
        } else {
            return null;
        }
        i += m[0].length;
    }
    return tokens;
}

function pushWord(word, tokens) {
    if (word.length === 1) { tokens.push({ k: 'sym', v: word }); return true; }
    const name = FUNCTIONS.has(word) ? word : word.toLowerCase();
    if (FUNCTIONS.has(name)) { tokens.push({ k: 'fn', v: name }); return true; }
    if (NAMED.has(name)) { tokens.push({ k: 'sym', v: name }); return true; }
    const isProduct = word.length === 2 ? !SHORT_WORDS.has(name) : LETTER_RUNS.has(name);
    if (!isProduct) return false;
    for (const ch of word) tokens.push({ k: 'sym', v: ch });
    return true;
}

class Parser {
    constructor(tokens) { this.t = tokens; this.i = 0; this.absDepth = 0; }
    peek(o = 0) { return this.t[this.i + o]?.k; }
    next() { return this.t[this.i++]; }
    expect(k) { if (this.peek() !== k) throw new SyntaxError(`expected ${k}`); return this.next(); }

    startsAtom(k = this.peek()) {
        return k === 'num' || k === 'sym' || k === 'fn' || k === '(' || (k === '|' && this.absDepth === 0);
    }

    expr() {
        let left = this.signedTerm();
        while (this.peek() === '+' || this.peek() === '-') {
            const t = this.next().k === '+' ? 'add' : 'sub';
            left = { t, a: left, b: this.signedTerm() };
        }
        return left;
    }

    signedTerm() {
        if (this.peek() === '-') { this.next(); return { t: 'neg', a: this.signedTerm() }; }
        if (this.peek() === '+') { this.next(); return this.signedTerm(); }
        return this.term();
    }

    signedFactor() {
        if (this.peek() === '-') { this.next(); return { t: 'neg', a: this.signedFactor() }; }
        return this.product();
    }

    term() {
        let left = this.product();
        for (;;) {
            if (this.peek() === '*') {
                this.next();
                left = { t: 'mul', a: left, b: this.signedFactor() };
            } else if (this.peek() === '/') {
                this.next();
                // 1/2x and 2/3(x + 1) mean (1/2)x and (2/3)(x + 1).
                if (left.t === 'num' && this.peek() === 'num' && this.startsAtom(this.peek(1)) && this.peek(1) !== 'num') {
                    left = { t: 'div', a: left, b: this.power() };
                    while (this.startsAtom()) left = { t: 'mul', a: left, b: this.power(), imp: true };
                } else {
                    left = { t: 'div', a: left, b: this.signedFactor() };
                }
            } else return left;
        }
    }

    /** Side-by-side factors: 2x, 3(x + 1), xy. */
    product() {
        let left = this.power();
        while (this.startsAtom()) {
            // "3 4" is a typo, not 12.
            if (this.peek() === 'num') throw new SyntaxError('number after a factor');
            left = { t: 'mul', a: left, b: this.power(), imp: true };
        }
        return left;
    }

    power() {
        const base = this.atom();
        if (this.peek() !== '^') return base;
        this.next();
        return { t: 'pow', a: base, b: this.exponent() };
    }

    exponent() {
        if (this.peek() === '-') { this.next(); return { t: 'neg', a: this.exponent() }; }
        if (this.peek() === '+') { this.next(); return this.exponent(); }
        return this.power();
    }

    atom() {
        const tok = this.next();
        if (!tok) throw new SyntaxError('unexpected end');
        if (tok.k === 'num') return { t: 'num', raw: tok.v, v: Q.parse(tok.v) };
        if (tok.k === 'sym') {
            if (/^[fgh]$/.test(tok.v) && this.peek() === '(') return { t: 'fn', n: tok.v, args: this.args() };
            return { t: 'sym', n: tok.v };
        }
        if (tok.k === '(') {
            const outer = this.absDepth;
            this.absDepth = 0;
            const a = this.expr();
            this.absDepth = outer;
            this.expect(')');
            return { t: 'par', a };
        }
        if (tok.k === '|') {
            this.absDepth++;
            const a = this.expr();
            this.absDepth--;
            this.expect('|');
            return { t: 'fn', n: 'abs', args: [a] };
        }
        if (tok.k === 'fn') {
            let exponent = null;
            if (this.peek() === '^') { this.next(); exponent = this.exponent(); }
            let args;
            if (this.peek() === '(') args = this.args();
            else if (tok.v === 'sqrt' || tok.v === 'cbrt') args = [this.atom()];
            else args = [this.product()];
            const fn = { t: 'fn', n: tok.v, args };
            return exponent ? { t: 'pow', a: fn, b: exponent } : fn;
        }
        throw new SyntaxError(`unexpected ${tok.k}`);
    }

    args() {
        this.expect('(');
        const outer = this.absDepth;
        this.absDepth = 0;
        const list = [this.expr()];
        while (this.peek() === ',') { this.next(); list.push(this.expr()); }
        this.absDepth = outer;
        this.expect(')');
        return list;
    }
}

export function parseExpr(text) {
    if (typeof text !== 'string') return null;
    const tokens = tokenize(normalizeNotation(text));
    if (!tokens || tokens.length === 0 || tokens.length > 400) return null;
    try {
        const p = new Parser(tokens);
        const node = p.expr();
        return p.i === tokens.length ? node : null;
    } catch {
        return null;
    }
}

const RELATION = /(<=|>=|<|>|=)/;

function parseRelation(text) {
    const pieces = text.split(RELATION).map(s => s.trim());
    const exprs = [];
    const ops = [];
    for (let i = 0; i < pieces.length; i++) {
        if (i % 2) { ops.push(pieces[i]); continue; }
        const node = parseExpr(pieces[i]);
        if (!node) return null;
        exprs.push(node);
    }
    return { exprs, ops };
}

/** Splits on "or", "and" and top-level commas. */
function splitAlternatives(text) {
    const parts = [''];
    const joins = [];
    let depth = 0;
    for (let i = 0; i < text.length; i++) {
        const ch = text[i];
        if (ch === '(') depth++;
        if (ch === ')') depth--;
        if (depth === 0) {
            const m = text.slice(i).match(/^(?:\s*[,;]\s*(?:(or|and)\s+)?|\s+(or|and)\s+)/i);
            if (m) {
                joins.push((m[1] || m[2] || 'or').toLowerCase());
                parts.push('');
                i += m[0].length - 1;
                continue;
            }
        }
        parts[parts.length - 1] += ch;
    }
    return { parts, joins };
}

export function parseLine(raw) {
    if (typeof raw !== 'string') return null;
    const plain = raw.trim().replace(/[.!]$/, '');
    if (/^(there\s+(is|are)\s+)?no\s+(real\s+)?solutions?$/i.test(plain)) return { special: 'none' };
    if (/^(there\s+are\s+)?(infinite(ly\s+many)?|inf)\s+solutions?$/i.test(plain)
        || /^all\s+real\s+numbers?$/i.test(plain)) return { special: 'all' };

    const text = normalizeNotation(raw).replace(/\+\s*\/\s*-/g, '±').trim();
    if (!text) return null;

    const split = splitAlternatives(text);
    const parts = [];
    const joins = [];
    for (let i = 0; i < split.parts.length; i++) {
        let piece = split.parts[i].trim();
        // "x = 2 or 3" and "x = 2, 3"
        if (parts.length && !RELATION.test(piece)) {
            const lead = split.parts[0].match(/^\s*([A-Za-z]+)\s*=/);
            if (!lead) return null;
            piece = `${lead[1]} = ${piece}`;
        }
        const variants = piece.includes('±') ? [piece.replace(/±/g, '+'), piece.replace(/±/g, '-')] : [piece];
        for (const v of variants) {
            const rel = parseRelation(v);
            if (!rel) return null;
            if (parts.length) joins.push(v === variants[0] ? split.joins[i - 1] : 'or');
            parts.push(rel);
        }
    }
    // "x = 2 and x = 3" lists two solutions; only inequalities really mean "and".
    const allEquations = parts.every(p => p.ops.every(op => op === '='));
    return { parts, joins: joins.map(j => (allEquations ? 'or' : j)) };
}

export const isExpression = line => !!line && !line.special && line.parts.length === 1 && line.parts[0].ops.length === 0;
export const isRelation = line => !!line && !line.special && line.parts.every(p => p.ops.length > 0);

export function walk(node, visit) {
    visit(node);
    if (node.a) walk(node.a, visit);
    if (node.b) walk(node.b, visit);
    node.args?.forEach(arg => walk(arg, visit));
}

export function variablesOf(...nodes) {
    const found = new Set();
    nodes.forEach(node => walk(node, n => {
        if (n.t === 'sym' && !(n.n in CONSTANTS)) found.add(n.n);
    }));
    return found;
}
