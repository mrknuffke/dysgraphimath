/**
 * Named steps for the Steps panel. Ones with a blank carry the words that go in
 * the line box, so the student only fills in the value.
 */
export const OPERATION_CATEGORIES = [
    {
        id: 'both_sides',
        label: 'Both sides',
        operations: [
            { id: 'add_both_sides', label: 'Add ___ to both sides', phrase: 'add ' },
            { id: 'subtract_both_sides', label: 'Subtract ___ from both sides', phrase: 'subtract ' },
            { id: 'multiply_both_sides', label: 'Multiply both sides by ___', phrase: 'multiply by ' },
            { id: 'divide_both_sides', label: 'Divide both sides by ___', phrase: 'divide by ' },
        ],
    },
    {
        id: 'algebra',
        label: 'Rewrite',
        operations: [
            { id: 'combine_like_terms', label: 'Combine like terms' },
            { id: 'distribute', label: 'Distribute' },
            { id: 'expand', label: 'Expand' },
            { id: 'factor', label: 'Factor' },
            { id: 'zero_product', label: 'Set each factor equal to zero' },
            { id: 'simplify', label: 'Simplify' },
        ],
    },
    {
        id: 'powers_roots',
        label: 'Powers and roots',
        operations: [
            { id: 'square_both_sides', label: 'Square both sides' },
            { id: 'sqrt_both_sides', label: 'Square root of both sides' },
            { id: 'power_both_sides', label: 'Raise both sides to the power ___', phrase: 'raise to the power ' },
            { id: 'root_both_sides', label: 'Take root ___ of both sides', phrase: 'take root ' },
        ],
    },
    {
        id: 'logs_trig',
        label: 'Logs and trig',
        operations: ['log', 'ln', 'sin', 'cos', 'tan', 'arcsin', 'arccos', 'arctan']
            .map(fn => ({ id: `${fn}_both_sides`, label: `Take ${fn} of both sides` })),
    },
];

const LABELS = Object.fromEntries(OPERATION_CATEGORIES.flatMap(c => c.operations.map(o => [o.id, o.label])));

/** "Subtract 5 from both sides", for a parsed command. */
export const describeOperation = (opId, value) => (LABELS[opId] ?? opId.replace(/_/g, ' ')).replace('___', value ?? '');
