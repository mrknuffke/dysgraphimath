import { parseExpr, parseLine, variablesOf } from '../../math/parse';
import { evaluate } from '../../math/check';

/** Something with a graph in x: an equation in x alone, or y = (something in x). */
export function canGraph(equation) {
    const line = typeof equation === 'string' ? parseLine(equation) : null;
    if (line?.parts?.length !== 1) return false;
    const { exprs, ops } = line.parts[0];
    if (exprs.length !== 2 || ops[0] !== '=') return false;
    const vars = variablesOf(...exprs);
    return vars.has('x') && (vars.size === 1 || (vars.size === 2 && /^\s*y\s*=/.test(equation)));
}

/** Points for both sides from x = -10 to 10. y1 is missing for "y = ...". */
export function graphPoints(equation) {
    const [left, right] = equation.includes('=') ? equation.split('=').map(s => s.trim()) : ['y', equation];
    const sides = [left === 'y' ? null : parseExpr(left), parseExpr(right)];
    const at = (node, x) => {
        const value = node ? evaluate(node, { x }) : NaN;
        return Number.isFinite(value) ? value : null;
    };
    return Array.from({ length: 81 }, (_, i) => {
        const x = -10 + i / 4;
        return { x, y1: at(sides[0], x), y2: at(sides[1], x) };
    });
}
