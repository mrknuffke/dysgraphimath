/**
 * Carries out one named step ("subtract 5", "factor") on the current line.
 * The maths lives in src/math; this file maps operation IDs onto it.
 */
import { parseExpr, parseLine, isExpression, variablesOf } from '../math/parse';
import { ONE } from '../math/rational';
import {
    toTerms, formatTerms, negate, addTo, combineLike, scale, raise, distribute,
    exactRoot, wrapFunction, isConstant, constantValue, makeQ,
} from '../math/terms';
import { factorTerms, simplifyTerms, variableFactors } from '../math/factor';
import { evaluate } from '../math/check';

/**
 * Canonical list of supported operations.
 * When adding one to applyOperation below, add it here too.
 */
export const VALID_OPERATIONS = {
    add_both_sides: "Add a number or expression to both sides",
    subtract_both_sides: "Subtract a number or expression from both sides",
    multiply_both_sides: "Multiply both sides by a number or expression",
    divide_both_sides: "Divide both sides by a number or expression",
    multiply_by_negative: "Multiply both sides by a negative number (flips inequality)",
    divide_by_negative: "Divide both sides by a negative number (flips inequality)",
    distribute: "Distribute a product across a sum (e.g. 2(x+3) -> 2x+6)",
    combine_like_terms: "Combine like terms on each side",
    simplify: "Simplify both sides",
    factor: "Factor the expression (e.g. x^2+5x+6 -> (x+2)(x+3))",
    expand: "Expand / multiply out brackets",
    zero_product: "Set each factor equal to zero",
    square_both_sides: "Square both sides (raise to power 2)",
    sqrt_both_sides: "Take the square root of both sides",
    power_both_sides: "Raise both sides to a given power",
    root_both_sides: "Take the Nth root of both sides",
    log_both_sides: "Take the base-10 log of both sides",
    ln_both_sides: "Take the natural log (ln) of both sides",
    sin_both_sides: "Apply sin to both sides",
    cos_both_sides: "Apply cos to both sides",
    tan_both_sides: "Apply tan to both sides",
    arcsin_both_sides: "Apply arcsin (inverse sine) to both sides",
    arccos_both_sides: "Apply arccos (inverse cosine) to both sides",
    arctan_both_sides: "Apply arctan (inverse tangent) to both sides",
};

/** A problem with the step itself, worded for the student. Safe to show as is. */
export class StepError extends Error {}

const FLIP = { '<': '>', '>': '<', '<=': '>=', '>=': '<=', '=': '=' };
const ORDINAL = { 2: 'square', 3: 'cube' };

function readValue(value) {
    const node = value === null || value === undefined ? null : parseExpr(String(value));
    if (!node) throw new StepError('What number or term should I use? Try something like "subtract 5".');
    try {
        return { node, terms: combineLike(toTerms(node)), text: String(value).trim() };
    } catch {
        throw new StepError("That would divide by zero, which isn't defined.");
    }
}

/** Dividing by x quietly throws away x = 0, so stop when that would happen. */
function guardDivisor(part, v) {
    const vars = [...variablesOf(v.node)];
    if (vars.length !== 1 || variablesOf(...part.exprs).size !== 1) return;
    const [name] = vars;
    const line = parseLine(formatTerms(v.terms));
    const bases = line && toTerms(line.parts[0].exprs[0]);
    const roots = bases.length === 1 && variableFactors(bases)?.includes(name) ? [0] : linearRoot(bases, name);
    for (const r of roots) {
        const sides = part.exprs.map(e => evaluate(e, { [name]: r }));
        if (sides.every(s => Math.abs(s - sides[0]) < 1e-9)) {
            throw new StepError(`Dividing by ${v.text} would lose a solution. Try moving everything to one side and factoring.`);
        }
    }
}

function linearRoot(terms, name) {
    const x = terms.find(t => t.bases.size === 1 && t.bases.get(name)?.exp === 1);
    const rest = terms.filter(t => t !== x);
    return x && isConstant(rest) ? [constantValue(rest).neg().div(x.c).toNumber()] : [];
}

function scaleSides(part, sides, v, power) {
    const isConst = isConstant(v.terms);
    if (v.terms.length === 0) {
        throw new StepError(power < 0
            ? "You can't divide by zero."
            : 'Multiplying by zero turns both sides into 0 and loses the equation.');
    }
    const isInequality = part.ops.some(op => op !== '=');
    if (!isConst && isInequality) {
        throw new StepError(`We don't know if ${v.text} is positive or negative, so we can't tell whether the sign flips.`);
    }
    if (!isConst && power < 0) guardDivisor(part, v);
    const flips = isInequality && constantValue(v.terms).sign < 0;
    return {
        sides: sides.map(s => scale(s, v.terms, power)),
        ops: flips ? part.ops.map(op => FLIP[op]) : part.ops,
        flips,
    };
}

function rootOf(part, sides, k) {
    if (!Number.isInteger(k) || k < 2) throw new StepError('Which root? Use a whole number like 2 or 3.');
    if (part.ops.some(op => op !== '=')) {
        throw new StepError('Roots of an inequality need two cases. Type the next line yourself.');
    }
    const name = k === 2 ? 'sqrt' : k === 3 ? 'cbrt' : 'nthRoot';
    const root = s => (k > 3 ? wrapFunction(name, s, k) : wrapFunction(name, s));
    if (k % 2 === 0 && sides.length === 2) {
        const at = sides.findIndex(s => !isConstant(s) && exactRoot(s, k));
        const other = sides[1 - at];
        if (at >= 0 && isConstant(other)) {
            const c = constantValue(other);
            if (c.sign < 0) {
                throw new StepError(`The other side is negative, and no real number ${k === 2 ? 'squared' : `to the power ${k}`} is negative.`);
            }
            const base = exactRoot(sides[at], k);
            if (c.isZero) return [[base, []]];
            const r = root([{ c, bases: new Map() }]);
            return [[base, r], [base, negate(r)]];
        }
    }
    return [sides.map(s => exactRoot(s, k) && k % 2 ? exactRoot(s, k) : root(s))];
}

const REWRITES = {
    distribute: ['Distributed', distribute, "There's nothing to distribute here."],
    expand: ['Expanded', s => combineLike(distribute(s)), "There's nothing to expand here."],
    combine_like_terms: ['Combined like terms', combineLike, 'There are no like terms to combine on the same side.'],
    simplify: ['Simplified', simplifyTerms, 'This is already simplified.'],
    factor: ['Factored', factorTerms, "I can't factor this with whole numbers."],
};

const WRAPPERS = {
    log_both_sides: ['log', 'Took log of both sides'],
    ln_both_sides: ['ln', 'Took natural log of both sides'],
    sin_both_sides: ['sin', 'Took sine of both sides'],
    cos_both_sides: ['cos', 'Took cosine of both sides'],
    tan_both_sides: ['tan', 'Took tangent of both sides'],
    arcsin_both_sides: ['arcsin', 'Took arcsin of both sides'],
    arccos_both_sides: ['arccos', 'Took arccos of both sides'],
    arctan_both_sides: ['arctan', 'Took arctan of both sides'],
};

/** Returns { results: [{ sides, ops }], description } for one part of the line. */
function applyOperation(id, value, part, sides) {
    const keep = (next, description, ops = part.ops) => ({ results: [{ sides: next, ops }], description });
    switch (id) {
        case 'add_both_sides': {
            const v = readValue(value);
            return keep(sides.map(s => addTo(s, v.terms)), `Added ${v.text} to both sides`);
        }
        case 'subtract_both_sides': {
            const v = readValue(value);
            return keep(sides.map(s => addTo(s, negate(v.terms))), `Subtracted ${v.text} from both sides`);
        }
        case 'multiply_both_sides':
        case 'divide_both_sides':
        case 'multiply_by_negative':
        case 'divide_by_negative': {
            let v = readValue(value);
            if (id.endsWith('negative') && isConstant(v.terms) && constantValue(v.terms).sign > 0) {
                v = readValue(`-${/^[\d.]+$/.test(v.text) ? v.text : `(${v.text})`}`);
            }
            const divide = id.startsWith('divide');
            const r = scaleSides(part, sides, v, divide ? -1 : 1);
            const verb = divide ? 'Divided' : 'Multiplied';
            return keep(r.sides, `${verb} both sides by ${v.text}${r.flips ? ' and flipped the inequality sign' : ''}`, r.ops);
        }
        case 'square_both_sides':
        case 'power_both_sides': {
            const v = id === 'square_both_sides' ? 2 : Number(value);
            if (!Number.isInteger(v) || v < 2 || v > 12) throw new StepError('Which power? Use a whole number like 2 or 3.');
            if (part.ops.some(op => op !== '=')) {
                throw new StepError('Raising an inequality to a power can change its direction. Type the next line yourself.');
            }
            return keep(sides.map(s => raise(s, v)), v === 2 ? 'Squared both sides' : `Raised both sides to the power ${v}`);
        }
        case 'sqrt_both_sides':
        case 'root_both_sides': {
            const k = id === 'sqrt_both_sides' ? 2 : Number(value);
            const results = rootOf(part, sides, k).map(s => ({ sides: s, ops: part.ops }));
            return { results, description: `Took the ${ORDINAL[k] ?? `${k}th`} root of both sides` };
        }
        case 'zero_product': {
            const at = sides.findIndex(s => s.length === 0);
            const factors = sides.length === 2 && part.ops[0] === '=' && at >= 0 && variableFactors(sides[1 - at]);
            if (!factors) throw new StepError('One side has to be 0 and the other side has to be factored first.');
            return {
                results: factors.map(f => ({ sides: [toTerms(parseExpr(f)), []], ops: part.ops })),
                description: 'Set each factor equal to zero',
            };
        }
        default: {
            const wrapper = WRAPPERS[id];
            if (!wrapper) throw new StepError("I don't know that step.");
            return keep(sides.map(s => wrapFunction(wrapper[0], s)), wrapper[1]);
        }
    }
}

export function executeOperation(currentEquation, operation) {
    const line = parseLine(currentEquation);
    if (!line || line.special) throw new Error('Could not read the current line.');
    const { operation: id, value = null } = operation;
    const rewrite = REWRITES[id];

    if (isExpression(line) && !rewrite) {
        throw new StepError("There's no equals sign, so there aren't two sides to work on.");
    }

    const decimals = /\d*\.\d/.test(`${currentEquation} ${value ?? ''}`);
    const show = s => formatTerms(s, decimals);
    const write = ({ sides, ops }) => sides.map(show).reduce((l, r, i) => `${l} ${ops[i - 1]} ${r}`);

    const allSides = line.parts.map(p => p.exprs.map(toTerms));

    if (rewrite) {
        const [description, fn, unchanged] = rewrite;
        const flat = allSides.flat();
        const next = flat.map(fn);
        let i = 0;
        const parts = line.parts.map(p => write({ sides: p.exprs.map(() => next[i++]), ops: p.ops }));
        const newEquation = joinParts(parts, line.joins);
        // Reading 10/2 already turns it into 5, so for tidying steps compare what was written.
        const tidies = id === 'simplify' || id === 'combine_like_terms';
        const changed = tidies
            ? squash(newEquation) !== squash(currentEquation)
            : next.some((s, k) => formatTerms(s) !== formatTerms(flat[k]));
        if (!changed) throw new StepError(unchanged);
        return { newEquation, description };
    }

    const outcomes = line.parts.map((p, i) => applyOperation(id, value, p, allSides[i]));
    const parts = outcomes.map(o => o.results.map(write).join(' or '));
    return { newEquation: joinParts(parts, line.joins), description: outcomes[0].description };
}

const squash = s => s.replace(/[\s()*]/g, '');
const joinParts = (parts, joins) => parts.reduce((l, r, i) => `${l} ${joins[i - 1]} ${r}`);

// Exported for the term picker, which offers "divide by the coefficient".
export function coefficientOf(text) {
    const node = parseExpr(text);
    const terms = node && toTerms(node);
    if (!terms || terms.length !== 1 || !terms[0].bases.size) return null;
    const c = terms[0].c;
    return c.eq(ONE) ? null : formatTerms([{ c: makeQ(c.n).div(makeQ(c.d)), bases: new Map() }]);
}
