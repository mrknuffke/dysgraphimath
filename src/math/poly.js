/**
 * Exact polynomials and ratios of polynomials, used to factor, simplify and
 * decide whether two lines say the same thing.
 *
 * poly = Map<monomialKey, { c: Q, m: { x: 2, y: 1 } }>
 */
import { Q, ZERO, ONE, bigGcd } from './rational';

const MAX_TERMS = 200;
const keyOf = m => Object.keys(m).filter(v => m[v]).sort().map(v => `${v}^${m[v]}`).join('*');

const polyConst = c => (c.isZero ? new Map() : new Map([['', { c, m: {} }]]));

export function pAdd(a, b, k = ONE) {
    const out = new Map(a);
    for (const [key, t] of b) {
        const c = (out.get(key)?.c ?? ZERO).add(t.c.mul(k));
        if (c.isZero) out.delete(key);
        else out.set(key, { c, m: t.m });
    }
    return out;
}

export function pMul(a, b) {
    const out = new Map();
    for (const x of a.values()) {
        for (const y of b.values()) {
            const m = { ...x.m };
            for (const v in y.m) m[v] = (m[v] ?? 0) + y.m[v];
            const key = keyOf(m);
            const c = (out.get(key)?.c ?? ZERO).add(x.c.mul(y.c));
            if (c.isZero) out.delete(key);
            else out.set(key, { c, m });
        }
    }
    if (out.size > MAX_TERMS) throw new RangeError('polynomial too large');
    return out;
}

export const pVars = p => new Set([...p.values()].flatMap(t => Object.keys(t.m).filter(v => t.m[v])));

/** p = k·q for some constant k? Returns k, or null. */
export function proportional(p, q) {
    if (p.size !== q.size || p.size === 0) return null;
    let k = null;
    for (const [key, t] of p) {
        const o = q.get(key);
        if (!o) return null;
        const r = t.c.div(o.c);
        if (k && !k.eq(r)) return null;
        k = r;
    }
    return k;
}

/** node -> { n, d } polynomials, or null if it contains roots, logs, pi, etc. */
export function ratio(node) {
    try { return build(node); } catch { return null; }
}

function build(node) {
    switch (node.t) {
        case 'num': return { n: polyConst(node.v), d: polyConst(ONE) };
        case 'sym':
            if (node.n === 'pi' || node.n === 'e') throw new RangeError('constant');
            return { n: new Map([[`${node.n}^1`, { c: ONE, m: { [node.n]: 1 } }]]), d: polyConst(ONE) };
        case 'par': return build(node.a);
        case 'neg': { const a = build(node.a); return { n: pMul(a.n, polyConst(ONE.neg())), d: a.d }; }
        case 'add':
        case 'sub': {
            const a = build(node.a);
            const b = build(node.b);
            return { n: pAdd(pMul(a.n, b.d), pMul(b.n, a.d), node.t === 'add' ? ONE : ONE.neg()), d: pMul(a.d, b.d) };
        }
        case 'mul': { const a = build(node.a); const b = build(node.b); return { n: pMul(a.n, b.n), d: pMul(a.d, b.d) }; }
        case 'div': {
            const a = build(node.a);
            const b = build(node.b);
            if (b.n.size === 0) throw new RangeError('Division by zero');
            return { n: pMul(a.n, b.d), d: pMul(a.d, b.n) };
        }
        case 'pow': {
            const e = build(node.b);
            const k = e.n.size === 0 ? ZERO : constOf(e.n)?.div(constOf(e.d) ?? ZERO);
            if (!k || !k.isInt || k.abs().toNumber() > 12) throw new RangeError('exponent');
            let base = build(node.a);
            let times = k.toNumber();
            if (times < 0) {
                if (base.n.size === 0) throw new RangeError('Division by zero');
                base = { n: base.d, d: base.n };
                times = -times;
            }
            let out = { n: polyConst(ONE), d: polyConst(ONE) };
            for (let i = 0; i < times; i++) out = { n: pMul(out.n, base.n), d: pMul(out.d, base.d) };
            return out;
        }
        default: throw new RangeError('not rational');
    }
}

export function constOf(p) {
    if (p.size === 0) return ZERO;
    return p.size === 1 && p.has('') ? p.get('').c : null;
}

// ── One variable: arrays of coefficients, lowest power first ────────────────

export function toCoeffs(p) {
    const [v = 'x'] = pVars(p);
    const out = [];
    for (const t of p.values()) out[t.m[v] ?? 0] = t.c;
    return trim(Array.from(out, c => c ?? ZERO));
}

const trim = a => { while (a.length && a[a.length - 1].isZero) a.pop(); return a; };

export function divmod(a, b) {
    const r = [...a];
    const q = [];
    while (r.length >= b.length && r.length) {
        const k = r[r.length - 1].div(b[b.length - 1]);
        const shift = r.length - b.length;
        q[shift] = k;
        b.forEach((c, i) => { r[i + shift] = r[i + shift].sub(c.mul(k)); });
        trim(r);
    }
    return { q: Array.from(q, c => c ?? ZERO), r };
}

export function gcdCoeffs(a, b) {
    while (b.length) [a, b] = [b, divmod(a, b).r];
    return a.length ? a.map(c => c.div(a[a.length - 1])) : a;
}

const derivative = a => trim(a.slice(1).map((c, i) => c.mul(new Q(i + 1))));

/** Splits p into content · primitive, where primitive has whole coefficients and a positive lead. */
export function primitive(a) {
    let g = 0n;
    let l = 1n;
    for (const c of a) {
        if (c.isZero) continue;
        g = bigGcd(g, c.n);
        l = (l * c.d) / bigGcd(l, c.d);
    }
    // gcd of numerators over a common denominator
    g = 0n;
    for (const c of a) g = bigGcd(g, c.n * (l / c.d));
    let content = new Q(g, l);
    if (a[a.length - 1].sign < 0) content = content.neg();
    return { content, poly: a.map(c => c.div(content)) };
}

function divisors(v) {
    v = v < 0n ? -v : v;
    if (v > 1000000n) return null;
    const n = Number(v);
    const out = [];
    for (let i = 1; i * i <= n; i++) if (n % i === 0) out.push(i, n / i);
    return out;
}

const evalQ = (a, x) => a.reduceRight((s, c) => s.mul(x).add(c), ZERO);

/** Pulls out every rational root. Returns { roots: [Q...], rest }. */
export function rationalRoots(a) {
    const roots = [];
    let rest = [...a];
    while (rest.length > 1 && rest[0].isZero) { roots.push(ZERO); rest = rest.slice(1); }
    let found = true;
    while (found && rest.length > 1) {
        found = false;
        const { poly } = primitive(rest);
        const ps = divisors(poly[0].n);
        const qs = divisors(poly[poly.length - 1].n);
        if (!ps || !qs) break;
        search: for (const q of qs) {
            for (const p of ps) {
                for (const s of [1, -1]) {
                    const x = new Q(s * p, q);
                    if (!evalQ(poly, x).isZero) continue;
                    roots.push(x);
                    rest = divmod(rest, [x.neg(), ONE]).q;
                    found = true;
                    break search;
                }
            }
        }
    }
    return { roots, rest };
}

/** All distinct real roots as numbers. */
export function realRoots(a) {
    if (a.length < 2) return [];
    const { roots, rest } = rationalRoots(a);
    const out = roots.map(r => r.toNumber());
    if (rest.length > 1) {
        const g = gcdCoeffs(rest, derivative(rest));
        const squarefree = g.length > 1 ? divmod(rest, g).q : rest;
        out.push(...numericRoots(squarefree.map(c => c.toNumber())));
    }
    return [...new Set(out)].sort((x, y) => x - y);
}

/** Between neighbouring turning points there is at most one root, so bisect. */
function numericRoots(a) {
    if (a.length === 2) return [-a[0] / a[1]];
    if (a.length === 3) {
        const disc = a[1] * a[1] - 4 * a[2] * a[0];
        if (disc < 0) return [];
        const s = Math.sqrt(disc);
        return [(-a[1] - s) / (2 * a[2]), (-a[1] + s) / (2 * a[2])];
    }
    const f = x => a.reduceRight((s, c) => s * x + c, 0);
    const lead = Math.abs(a[a.length - 1]);
    const bound = 1 + Math.max(...a.slice(0, -1).map(c => Math.abs(c) / lead));
    const stops = [-bound, ...numericRoots(a.slice(1).map((c, i) => c * (i + 1))), bound].sort((x, y) => x - y);
    const out = [];
    for (let i = 0; i + 1 < stops.length; i++) {
        let [lo, hi] = [stops[i], stops[i + 1]];
        if (f(lo) * f(hi) > 0) continue;
        for (let k = 0; k < 200 && hi - lo > 1e-15 * Math.max(1, Math.abs(lo)); k++) {
            const mid = (lo + hi) / 2;
            if (f(lo) * f(mid) <= 0) hi = mid; else lo = mid;
        }
        out.push((lo + hi) / 2);
    }
    return out;
}
