import { Q, ONE, ZERO, bigGcd } from './rational';
import { parseExpr } from './parse';
import { toTerms, formatTerms, combineLike, distribute } from './terms';
import { ratio, constOf, pVars, pMul, toCoeffs, primitive, rationalRoots, divmod, gcdCoeffs } from './poly';

const degree = m => Object.values(m).reduce((s, e) => s + e, 0);

/** Standard form: highest power first. */
export function polyToTerms(p) {
    return [...p.values()]
        .sort((a, b) => degree(b.m) - degree(a.m) || monomial(a.m).localeCompare(monomial(b.m)))
        .map(t => ({
            c: t.c,
            bases: new Map(Object.keys(t.m).filter(v => t.m[v]).sort().map(v => [v, { kind: 'sym', exp: t.m[v] }])),
        }));
}
const monomial = m => Object.keys(m).filter(v => m[v]).sort().map(v => v.repeat(m[v])).join('');

const coeffsToTerms = (a, v) => a
    .map((c, i) => ({ c, bases: i ? new Map([[v, { kind: 'sym', exp: i }]]) : new Map() }))
    .reverse()
    .filter(t => !t.c.isZero);

const nodeOf = terms => parseExpr(formatTerms(terms));

/** Fully expanded, combined and reduced. */
export function simplifyTerms(terms) {
    const r = ratio(nodeOf(terms));
    if (!r) return combineLike(distribute(terms));
    const d = constOf(r.d);
    if (d) return polyToTerms(pMul(r.n, new Map([['', { c: ONE.div(d), m: {} }]])));
    const vars = new Set([...pVars(r.n), ...pVars(r.d)]);
    if (vars.size !== 1) return combineLike(terms);
    const [v] = vars;
    let n = toCoeffs(r.n);
    let den = toCoeffs(r.d);
    const g = gcdCoeffs(n, den);
    n = divmod(n, g).q;
    den = divmod(den, g).q;
    if (den.length === 1) return coeffsToTerms(n.map(c => c.div(den[0])), v);
    const a = primitive(n);
    const b = primitive(den);
    const c = a.content.div(b.content);
    const top = formatTerms(coeffsToTerms(a.poly.map(x => x.mul(new Q(c.n))), v));
    const bottom = formatTerms(coeffsToTerms(b.poly.map(x => x.mul(new Q(c.d))), v));
    return toTerms(parseExpr(`(${top})/(${bottom})`));
}

/** Factors over the rationals. Returns the input unchanged when nothing factors. */
export function factorTerms(terms) {
    if (terms.length === 0) return terms;
    const r = ratio(nodeOf(terms));
    const d = r && constOf(r.d);
    if (!d || constOf(r.n)) return terms;
    const vars = pVars(r.n);
    return vars.size === 1 ? factorOneVariable(r.n, d, [...vars][0]) : factorCommon(r.n, d);
}

function factorOneVariable(p, d, v) {
    const { content, poly } = primitive(toCoeffs(p).map(c => c.div(d)));
    const { roots } = rationalRoots(poly);
    let rest = poly;
    let c = content;
    const factors = [];
    for (const root of roots) {
        const f = [new Q(-root.n), new Q(root.d)];
        rest = divmod(rest, f).q;
        factors.push(root.isZero ? v : `(${formatTerms(coeffsToTerms(f, v))})`);
    }
    if (rest.length > 1) factors.push(`(${formatTerms(coeffsToTerms(rest, v))})`);
    else c = c.mul(rest[0]);
    return toTerms(parseExpr(`${coefficientText(c)}${factors.join(' * ')}`));
}

function factorCommon(p, d) {
    const list = [...p.values()].map(t => ({ c: t.c.div(d), m: t.m }));
    const l = list.reduce((acc, t) => (acc * t.c.d) / bigGcd(acc, t.c.d), 1n);
    const g = list.reduce((acc, t) => bigGcd(acc, t.c.n * (l / t.c.d)), 0n);
    const content = new Q(g, l);
    const shared = {};
    for (const v of pVars(p)) {
        const low = Math.min(...list.map(t => t.m[v] ?? 0));
        if (low) shared[v] = low;
    }
    const inner = new Map(list.map((t, i) => {
        const m = { ...t.m };
        for (const v in shared) m[v] -= shared[v];
        return [String(i), { c: t.c.div(content), m }];
    }));
    const outside = Object.keys(shared).sort().map(v => `${v}^${shared[v]} * `).join('');
    return toTerms(parseExpr(`${coefficientText(content)}${outside}(${formatTerms(polyToTerms(inner))})`));
}

const coefficientText = c => (c.isOne ? '' : c.eq(ONE.neg()) ? '-' : `(${c.n}/${c.d}) * `);

/** The factors of a single product term, as "x - 2"-style strings, ignoring constants. */
export function variableFactors(terms) {
    if (terms.length !== 1 || terms[0].c.eq(ZERO)) return null;
    const bases = [...terms[0].bases];
    return bases.every(([, b]) => b.exp > 0) ? bases.map(([key]) => key) : null;
}
