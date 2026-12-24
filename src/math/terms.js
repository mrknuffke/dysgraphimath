/**
 * An expression as a list of terms, so one step changes only what it should.
 * "subtract 5" on 3x + 2x + 5 leaves 3x + 2x for the student to combine.
 *
 * term = { c: Q, bases: Map<key, { kind, exp }> }
 * A base key is student notation ("x", "x + 2", "sqrt(5)") and can be re-parsed.
 */
import { Q, ONE, ZERO } from './rational';
import { parseExpr } from './parse';

const constant = c => ({ c, bases: new Map() });
const single = (key, kind, exp = 1) => ({ c: ONE, bases: new Map([[key, { kind, exp }]]) });
const signature = t => [...t.bases].map(([k, b]) => `${k}^${b.exp}`).sort().join('|');

export const isConstant = terms => terms.every(t => t.bases.size === 0);
export const constantValue = terms => terms.reduce((s, t) => s.add(t.c), ZERO);
export const negate = terms => terms.map(t => ({ ...t, c: t.c.neg() }));

const ROOTS = { sqrt: 2, cbrt: 3 };

function multiplyTerms(a, b) {
    let c = a.c.mul(b.c);
    const bases = new Map(a.bases);
    for (const [key, base] of b.bases) {
        const exp = (bases.get(key)?.exp ?? 0) + base.exp;
        if (exp === 0) bases.delete(key);
        else bases.set(key, { kind: base.kind, exp });
    }
    // sqrt(5)·sqrt(5) = 5, sqrt(x)^2 = x
    for (const [key, base] of bases) {
        const name = base.kind === 'fn' && key.match(/^(sqrt|cbrt)\(/)?.[1];
        const k = ROOTS[name];
        if (!k || Math.abs(base.exp) < k) continue;
        const whole = Math.trunc(base.exp / k);
        const left = base.exp - whole * k;
        bases.delete(key);
        if (left) bases.set(key, { kind: 'fn', exp: left });
        const inner = powerOf(toTerms(parseExpr(key).args[0]), whole);
        return multiplyTerms({ c, bases }, inner);
    }
    return c.isZero ? constant(ZERO) : { c, bases };
}

function asSingleTerm(terms) {
    if (terms.length === 0) return constant(ZERO);
    if (terms.length === 1) return terms[0];
    return single(formatTerms(terms), 'sum');
}

function powerOf(terms, k) {
    const t = asSingleTerm(terms);
    if (t.c.isZero && k < 0) throw new RangeError('Division by zero');
    const bases = new Map();
    if (k !== 0) for (const [key, b] of t.bases) bases.set(key, { kind: b.kind, exp: b.exp * k });
    return multiplyTerms(constant(ONE), { c: t.c.pow(k), bases });
}

function smallInteger(terms) {
    if (!isConstant(terms)) return null;
    const v = constantValue(terms);
    return v.isInt && v.abs().toNumber() <= 20 ? v.toNumber() : null;
}

function functionTerm(node) {
    const args = node.args.map(toTerms);
    if (isConstant(args[0])) {
        const v = constantValue(args[0]);
        if (node.n === 'abs') return constant(v.abs());
        const k = ROOTS[node.n] ?? (node.n === 'nthRoot' ? smallInteger(args[1] ?? []) : null);
        const exact = k > 0 ? v.root(k) : null;
        if (exact) return constant(exact);
    }
    return single(`${node.n}(${args.map(a => formatTerms(a)).join(', ')})`, 'fn');
}

function termOf(node) {
    switch (node.t) {
        case 'num': return constant(node.v);
        case 'sym': return single(node.n, 'sym');
        case 'neg': { const t = termOf(node.a); return { ...t, c: t.c.neg() }; }
        case 'mul': return multiplyTerms(termOf(node.a), termOf(node.b));
        case 'div': return multiplyTerms(termOf(node.a), powerOf([termOf(node.b)], -1));
        case 'pow': {
            const base = toTerms(node.a);
            const exponent = toTerms(node.b);
            const k = smallInteger(exponent);
            if (k !== null) return powerOf(base, k);
            if (isConstant(base) && isConstant(exponent)) {
                const e = constantValue(exponent);
                const r = e.d <= 12n ? constantValue(base).root(Number(e.d)) : null;
                if (r && e.abs().n <= 20n) return constant(r.pow(Number(e.n)));
            }
            const b = formatTerms(base);
            const x = formatTerms(exponent);
            const safeBase = /^([A-Za-z]|\d+)$/.test(b) ? b : `(${b})`;
            return single(`${safeBase}^${/^([A-Za-z]|\d+)$/.test(x) ? x : `(${x})`}`, 'pow');
        }
        case 'fn': return functionTerm(node);
        default: return asSingleTerm(toTerms(node));
    }
}

export function toTerms(node) {
    let list;
    switch (node.t) {
        case 'add': list = [...toTerms(node.a), ...toTerms(node.b)]; break;
        case 'sub': list = [...toTerms(node.a), ...negativeOf(node.b)]; break;
        case 'neg': list = negativeOf(node.a); break;
        case 'par': list = toTerms(node.a); break;
        default: list = unwrap([termOf(node)]);
    }
    return list.filter(t => !t.c.isZero);
}

/** -(x + 2) stays grouped: distributing the minus is the student's step. */
function negativeOf(node) {
    const terms = toTerms(node);
    return node.t === 'par' && terms.length > 1 ? negate([asSingleTerm(terms)]) : negate(terms);
}

/** A lone "(x + 3)" is just x + 3. */
export function unwrap(terms) {
    if (terms.length !== 1 || !terms[0].c.isOne || terms[0].bases.size !== 1) return terms;
    const [[key, base]] = terms[0].bases;
    return base.kind === 'sum' && base.exp === 1 ? toTerms(parseExpr(key)) : terms;
}

// ── Formatting ──────────────────────────────────────────────────────────────

function formatBase(key, kind, exp) {
    const body = kind === 'sum' || (kind === 'pow' && exp !== 1) ? `(${key})` : key;
    return exp === 1 ? body : `${body}^${exp}`;
}

function joinFactors(factors) {
    return factors.reduce((out, f) => {
        if (!out) return f;
        if (/^\d/.test(f)) return `${out} * ${f}`;
        // Keep "x sqrt(5)" from running together as a word.
        return /[A-Za-z]$/.test(out) && /^[A-Za-z]{2,}/.test(f) ? `${out} ${f}` : out + f;
    }, '');
}

function formatTerm(t, decimals) {
    const c = t.c.abs();
    const top = [];
    const bottom = [];
    for (const [key, b] of t.bases) {
        (b.exp > 0 ? top : bottom).push(formatBase(key, b.kind, Math.abs(b.exp)));
    }
    const dec = decimals && !c.isInt ? c.toDecimal() : null;
    const n = dec ?? c.n.toString();
    const d = dec ? '1' : c.d.toString();
    if (n !== '1' || top.length === 0) top.unshift(n);
    if (d !== '1') bottom.unshift(d);
    const upper = joinFactors(top);
    if (bottom.length === 0) return upper;
    return `${upper}/${bottom.length > 1 ? `(${joinFactors(bottom)})` : bottom[0]}`;
}

export function formatTerms(terms, decimals = false) {
    const shown = terms.filter(t => !t.c.isZero);
    if (shown.length === 0) return '0';
    return shown.map((t, i) => {
        const body = formatTerm(t, decimals);
        if (t.c.sign < 0) return i ? ` - ${body}` : `-${body}`;
        return i ? ` + ${body}` : body;
    }).join('');
}

// ── Step-sized operations ───────────────────────────────────────────────────

/** Adds each extra term to its first like term, or appends it. */
export function addTo(terms, extra) {
    const out = [...terms];
    for (const t of extra) {
        const sig = signature(t);
        const at = out.findIndex(o => signature(o) === sig);
        if (at < 0) { out.push(t); continue; }
        const c = out[at].c.add(t.c);
        if (c.isZero) out.splice(at, 1);
        else out[at] = { ...out[at], c };
    }
    return out;
}

export const combineLike = terms => addTo([], terms);

/** Multiplies a side by factor^power (power is 1 or -1). */
export function scale(terms, factor, power = 1) {
    if (terms.length === 0) return [];
    const f = powerOf(factor, power);
    const byGroup = factor.length > 1;
    const cancels = byGroup && terms.some(t => {
        const key = formatTerms(factor);
        return t.bases.has(key) && t.bases.get(key).exp * power < 0;
    });
    if (byGroup && !cancels && terms.length > 1) return unwrap([multiplyTerms(asSingleTerm(terms), f)]);
    return unwrap(terms.map(t => multiplyTerms(t, f)));
}

export const raise = (terms, k) => unwrap([powerOf(terms, k)]);

/** Multiplies out every bracket without combining: 2(x + 3) + x -> 2x + 6 + x */
export function distribute(terms) {
    const out = [];
    const queue = [...terms];
    let guard = 0;
    while (queue.length) {
        if (++guard > 500) return terms;
        const t = queue.shift();
        const group = [...t.bases].find(([, b]) => b.kind === 'sum' && b.exp > 0);
        if (!group) { out.push(t); continue; }
        const [key, base] = group;
        const rest = { c: t.c, bases: new Map(t.bases) };
        if (base.exp === 1) rest.bases.delete(key);
        else rest.bases.set(key, { ...base, exp: base.exp - 1 });
        queue.unshift(...toTerms(parseExpr(key)).map(inner => multiplyTerms(rest, inner)));
    }
    return out.filter(t => !t.c.isZero);
}

/**
 * Takes the k-th root of a single perfect-power term, e.g. 4(x + 1)^2 -> 2(x + 1).
 * Returns null when the root isn't exact.
 */
export function exactRoot(terms, k) {
    if (terms.length !== 1) return null;
    const [t] = terms;
    const c = t.c.root(k);
    if (!c || [...t.bases.values()].some(b => b.exp % k !== 0)) return null;
    const bases = new Map([...t.bases].map(([key, b]) => [key, { ...b, exp: b.exp / k }]));
    return unwrap([{ c, bases }]);
}

export const wrapFunction = (name, terms, ...rest) =>
    toTerms(parseExpr(`${name}(${[formatTerms(terms), ...rest].join(', ')})`));

export const makeQ = v => new Q(v);
