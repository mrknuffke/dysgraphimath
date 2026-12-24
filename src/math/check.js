/**
 * Does the student's next line follow from the line above?
 *
 * checkLine(before, after) -> { status: 'ok' | 'mismatch' | 'unknown', reason? }
 *   reason: 'lost'      a solution disappeared
 *           'gained'    a value works now that didn't before
 *           'different' the two lines disagree
 *           'rounded'   ok, allowing for rounding
 *
 * 'unknown' is an honest answer. Callers must never show it as an error.
 */
import { parseLine, isExpression, isRelation, variablesOf, walk, CONSTANTS } from './parse';
import { ratio, pAdd, pMul, pVars, proportional, toCoeffs, realRoots, constOf } from './poly';
import { ONE } from './rational';
import { toTerms, formatTerms, combineLike } from './terms';
import { factorTerms, simplifyTerms } from './factor';

const ok = reason => ({ status: 'ok', ...(reason && { reason }) });
const mismatch = reason => ({ status: 'mismatch', reason });
const UNKNOWN = { status: 'unknown' };

// ── Numeric evaluation ──────────────────────────────────────────────────────

const near = (a, b) => Math.abs(a - b) <= 1e-9 * Math.max(1, Math.abs(a), Math.abs(b));

function realPower(b, e, exponentNode) {
    if (b < 0 && !Number.isInteger(e)) {
        const r = ratio(exponentNode);
        const n = r && constOf(r.n);
        const d = r && constOf(r.d);
        const q = n && d && n.div(d);
        if (!q || q.d % 2n === 0n) return NaN;
        return (q.n % 2n === 0n ? 1 : -1) * (-b) ** e;
    }
    return b ** e;
}

export function evaluate(node, scope = {}, degrees = false) {
    const go = n => evaluate(n, scope, degrees);
    switch (node.t) {
        case 'num': return node.v.toNumber();
        case 'sym': return scope[node.n] ?? CONSTANTS[node.n] ?? NaN;
        case 'par': return go(node.a);
        case 'neg': return -go(node.a);
        case 'add': return go(node.a) + go(node.b);
        case 'sub': return go(node.a) - go(node.b);
        case 'mul': return go(node.a) * go(node.b);
        case 'div': { const d = go(node.b); return d === 0 ? NaN : go(node.a) / d; }
        case 'pow': return realPower(go(node.a), go(node.b), node.b);
        case 'fn': {
            const [a, b] = node.args.map(go);
            const unit = degrees ? Math.PI / 180 : 1;
            switch (node.n) {
                case 'sqrt': return Math.sqrt(a);
                case 'cbrt': return Math.cbrt(a);
                case 'nthRoot': return a < 0 && b % 2 ? -((-a) ** (1 / b)) : a ** (1 / b);
                case 'abs': return Math.abs(a);
                case 'ln': return Math.log(a);
                case 'log': return Math.log10(a);
                case 'sin': return Math.sin(a * unit);
                case 'cos': return Math.cos(a * unit);
                case 'tan': return Math.tan(a * unit);
                case 'asin': case 'arcsin': return Math.asin(a) / unit;
                case 'acos': case 'arccos': return Math.acos(a) / unit;
                case 'atan': case 'arctan': return Math.atan(a) / unit;
                default: return NaN;
            }
        }
        default: return NaN;
    }
}

const nodesOf = line => (line.special ? [] : line.parts.flatMap(p => p.exprs));
const usesTrig = line => {
    let found = false;
    nodesOf(line).forEach(n => walk(n, x => { if (x.t === 'fn' && /sin|cos|tan/.test(x.n)) found = true; }));
    return found;
};

/** Most decimal places written in a line, or 0 if it has no decimals. */
const decimalPlaces = line => {
    let places = 0;
    nodesOf(line).forEach(n => walk(n, x => {
        if (x.t === 'num' && x.raw.includes('.')) places = Math.max(places, x.raw.split('.')[1].length);
    }));
    return places;
};

function holds(op, l, r) {
    if (!Number.isFinite(l) || !Number.isFinite(r)) return false;
    if (op === '=') return near(l, r);
    if (op === '<=') return l < r || near(l, r);
    if (op === '>=') return l > r || near(l, r);
    return !near(l, r) && (op === '<' ? l < r : l > r);
}

/** Is the whole line true at x = value? "and" binds tighter than "or". */
function truth(line, scope, degrees) {
    if (line.special) return line.special === 'all';
    const each = line.parts.map(p => {
        const v = p.exprs.map(e => evaluate(e, scope, degrees));
        return p.ops.every((op, i) => holds(op, v[i], v[i + 1]));
    });
    let any = false;
    let run = each[0];
    line.joins.forEach((j, i) => {
        if (j === 'and') run = run && each[i + 1];
        else { any = any || run; run = each[i + 1]; }
    });
    return any || run;
}

// ── One variable: compare the full solution sets ────────────────────────────

/** Values where the line could switch between true and false, or null if we can't find them. */
function turningPoints(line) {
    const out = [];
    for (const p of line.special ? [] : line.parts) {
        for (let i = 0; i < p.ops.length; i++) {
            const l = ratio(p.exprs[i]);
            const r = ratio(p.exprs[i + 1]);
            if (!l || !r) return null;
            const n = pAdd(pMul(l.n, r.d), pMul(r.n, l.d), ONE.neg());
            out.push(...realRoots(toCoeffs(n)), ...realRoots(toCoeffs(l.d)), ...realRoots(toCoeffs(r.d)));
        }
    }
    return out;
}

const distinct = list => [...list].sort((a, b) => a - b)
    .filter((x, i, all) => i === 0 || Math.abs(x - all[i - 1]) > 1e-9 * Math.max(1, Math.abs(x)));

function gapsBetween(points) {
    if (points.length === 0) return [0.3719];
    const gaps = [points[0] - 1, points[points.length - 1] + 1];
    for (let i = 0; i + 1 < points.length; i++) gaps.push((points[i] + points[i + 1]) / 2);
    return gaps;
}

function solutions(line, v) {
    const turning = turningPoints(line);
    if (!turning) return null;
    const points = distinct(turning);
    return {
        points,
        finite: points.filter(x => truth(line, { [v]: x })),
        isFinite: !gapsBetween(points).some(x => truth(line, { [v]: x })),
    };
}

function compareOneVariable(before, after, v) {
    const a = solutions(before, v);
    const b = solutions(after, v);
    if (a && b) {
        const points = distinct([...a.points, ...b.points]);
        let lost = false;
        let gained = false;
        for (const x of [...points, ...gapsBetween(points)]) {
            const was = truth(before, { [v]: x });
            const is = truth(after, { [v]: x });
            if (was && !is) lost = true;
            if (is && !was) gained = true;
        }
        if (!lost && !gained) return ok();
        const places = decimalPlaces(after);
        if (places && a.isFinite && b.isFinite && a.finite.length === b.finite.length && a.finite.length) {
            const slack = 0.5 * 10 ** -places + 1e-12;
            if (a.finite.every((x, i) => Math.abs(x - b.finite[i]) <= slack)) return ok('rounded');
        }
        return mismatch(lost && gained ? 'different' : lost ? 'lost' : 'gained');
    }

    // Roots, logs, exponents: check the values we do know.
    const known = b ?? a;
    const other = b ? before : after;
    if (!known?.isFinite || !known.finite.length) return UNKNOWN;
    const modes = usesTrig(before) || usesTrig(after) ? [false, true] : [false];
    const places = b ? decimalPlaces(after) : 0;
    const works = modes.some(deg => known.finite.some(x => truth(other, { [v]: x }, deg) || (places && crosses(other, v, x, places, deg))));
    if (works) return ok();
    return modes.length > 1 ? UNKNOWN : mismatch('different');
}

/** A rounded answer sits within half a digit of a true one, so left - right changes sign. */
function crosses(line, v, x, places, deg) {
    const h = 0.5 * 10 ** -places + 1e-12;
    return line.parts.some(p => {
        const f = t => evaluate(p.exprs[0], { [v]: t }, deg) - evaluate(p.exprs[1], { [v]: t }, deg);
        return p.ops[0] === '=' && f(x - h) * f(x + h) <= 0;
    });
}

// ── Several variables ───────────────────────────────────────────────────────

const FLIP = { '<': '>', '>': '<', '<=': '>=', '>=': '<=', '=': '=' };

function compareManyVariables(before, after) {
    if ([before, after].some(l => l.special || l.parts.length !== 1 || l.parts[0].ops.length !== 1)) return UNKNOWN;
    const [p, q] = [before, after].map(l => {
        const [a, b] = l.parts[0].exprs.map(ratio);
        return a && b && { n: pAdd(pMul(a.n, b.d), pMul(b.n, a.d), ONE.neg()), d: pMul(a.d, b.d) };
    });
    if (!p || !q) return UNKNOWN;
    const k = proportional(p.n, q.n);
    const [op1, op2] = [before.parts[0].ops[0], after.parts[0].ops[0]];
    const whole = constOf(p.d) && constOf(q.d);
    if (k && op1 === '=' && op2 === '=') return ok();
    if (k && whole) {
        const sign = k.sign * constOf(p.d).sign * constOf(q.d).sign;
        return op2 === (sign > 0 ? op1 : FLIP[op1]) ? ok() : mismatch('different');
    }
    const vars = [pVars(p.n), pVars(q.n)];
    const same = vars[0].size === vars[1].size && [...vars[0]].every(v => vars[1].has(v));
    // A different set of variables usually means a substitution, which we can't see from here.
    return same && whole ? mismatch('different') : UNKNOWN;
}

// ── Expressions ─────────────────────────────────────────────────────────────

const SAMPLES = [1.3191, 2.1713, 0.7368, 3.3774];

export function sameExpression(a, b, places = 0) {
    const ra = ratio(a);
    const rb = ratio(b);
    if (ra && rb) {
        const diff = pAdd(pMul(ra.n, rb.d), pMul(rb.n, ra.d), ONE.neg());
        if (diff.size === 0) return ok();
    }
    const vars = [...variablesOf(a, b)];
    let tested = 0;
    for (let s = 0; s < SAMPLES.length; s++) {
        const scope = Object.fromEntries(vars.map((v, i) => [v, SAMPLES[(s + i) % SAMPLES.length] + i * 0.417]));
        const x = evaluate(a, scope);
        const y = evaluate(b, scope);
        if (!Number.isFinite(x) || !Number.isFinite(y)) continue;
        tested++;
        if (near(x, y)) continue;
        if (!vars.length && places && Math.abs(x - y) <= 0.5 * 10 ** -places + 1e-12) return ok('rounded');
        return mismatch('different');
    }
    return tested >= (vars.length ? 2 : 1) ? ok() : UNKNOWN;
}

// ── Public API ──────────────────────────────────────────────────────────────

/** "X" and "x" are the same letter unless a line uses both. */
function foldCase(texts) {
    const clash = texts.some(t => {
        const letters = new Set(t.match(/(?<![A-Za-z])[A-Za-z](?![A-Za-z])/g) ?? []);
        return [...letters].some(c => c !== c.toLowerCase() && letters.has(c.toLowerCase()));
    });
    return clash || /nthRoot/.test(texts.join(' ')) ? texts : texts.map(t => t.toLowerCase());
}

export function checkLine(beforeText, afterText) {
    if (typeof beforeText !== 'string' || typeof afterText !== 'string') return UNKNOWN;
    const [bt, at] = foldCase([beforeText, afterText]);
    const before = parseLine(bt);
    const after = parseLine(at);
    if (!before || !after) return UNKNOWN;

    if (isExpression(before)) {
        const start = before.parts[0].exprs[0];
        const results = nodesOf(after).map(n => sameExpression(start, n, decimalPlaces(after)));
        if (after.special || !results.length || (after.parts.some(p => p.ops.some(op => op !== '=')))) return UNKNOWN;
        if (results.length === 1) return results[0];
        // "3x + 2x = 5x" is one line of working, but "y = 5x" names the result.
        if (results.every(r => r.status === 'ok')) return ok();
        return results[0].status === 'ok' ? results.find(r => r.status !== 'ok') : UNKNOWN;
    }
    if (!before.special && !isRelation(before)) return UNKNOWN;
    if (!after.special && !isRelation(after)) return UNKNOWN;

    const vb = variablesOf(...nodesOf(before));
    const va = variablesOf(...nodesOf(after));
    const all = new Set([...vb, ...va]);
    if (all.size > 1) return vb.size === 1 && va.size === 1 ? UNKNOWN : compareManyVariables(before, after);
    const [v = 'x'] = all;
    const result = compareOneVariable(before, after, v);
    // Plugging a value in ("2(5) + 5 = 15") is a check, not a wrong step.
    if (result.status === 'mismatch' && vb.size && !va.size && !after.special && truth(after, {})) return UNKNOWN;
    return result;
}

function isTidyValue(node) {
    if (variablesOf(node).size) return false;
    if (node.t === 'num' || (node.t === 'neg' && node.a.t === 'num')) return true;
    const squash = s => s.replace(/[\s()*]/g, '');
    const { text } = printable(node);
    const terms = toTerms(node);
    return combineLike(terms).length === terms.length && squash(text) === squash(formatTerms(terms));
}

/** Rebuilds what was typed, so "10/2" can be told apart from its value 5. */
function printable(node) {
    const show = n => {
        switch (n.t) {
            case 'num': return n.raw;
            case 'sym': return n.n;
            case 'par': return `(${show(n.a)})`;
            case 'neg': return `-${show(n.a)}`;
            case 'add': return `${show(n.a)}+${show(n.b)}`;
            case 'sub': return `${show(n.a)}-${show(n.b)}`;
            case 'mul': return `${show(n.a)}${show(n.b)}`;
            case 'div': return `${show(n.a)}/${show(n.b)}`;
            case 'pow': return `${show(n.a)}^${show(n.b)}`;
            case 'fn': return `${n.n}(${n.args.map(show).join(',')})`;
            default: return '';
        }
    };
    return { text: show(node) };
}

/** Is this line written as an answer: x = 5, x = 2 or x = 3, x > -3, no solution? */
export function isAnswerForm(text) {
    const line = parseLine(text);
    if (!line) return false;
    if (line.special) return true;
    return isRelation(line) && line.parts.every(p => {
        const symbols = p.exprs.filter(e => e.t === 'sym' && !(e.n in CONSTANTS));
        return symbols.length === 1 && p.exprs.every(e => e === symbols[0] || isTidyValue(e));
    });
}

/**
 * Has the student finished? Compares with the starting line, so an answer that
 * follows from an earlier mistake doesn't count.
 */
export function isFinished(start, current, operationType = 'solve') {
    const line = parseLine(current);
    if (!line || checkLine(start, current).status !== 'ok') return false;
    if (!isExpression(line)) return isRelation(parseLine(start)) && isAnswerForm(current);
    if (start.trim() === current.trim()) return false;
    const terms = toTerms(line.parts[0].exprs[0]);
    const shape = t => [...t.bases].map(([k, b]) => `${k}^${b.exp}`).sort().join('|');
    const text = printable(line.parts[0].exprs[0]).text.replace(/[\s()*]/g, '');
    if (operationType === 'factor') {
        return terms.length === 1 && [...terms[0].bases].some(([, b]) => b.kind === 'sum')
            && [...terms[0].bases].every(([k, b]) => b.kind !== 'sum'
                || formatTerms(factorTerms(toTerms(parseLine(k).parts[0].exprs[0]))) === k);
    }
    const best = simplifyTerms(terms);
    return best.length === terms.length
        && best.map(shape).sort().join() === terms.map(shape).sort().join()
        && [formatTerms(terms), formatTerms(terms, true)].some(f => f.replace(/[\s()*]/g, '') === text);
}
