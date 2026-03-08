import { describe, it, expect } from 'vitest';
import { generateProblem } from './problemGenerator';

describe('Problem Generator', () => {
    describe('Algebra 1', () => {
        it('generates One-Step Equations', () => {
            const problem = generateProblem('Algebra 1', 'Unit 2: Linear Equations', 'One-Step Equations');
            expect(problem).toBeDefined();
            expect(problem.topic).toBe('Algebra 1');
            expect(problem.subtopic).toBe('One-Step Equations');
            expect(problem.initialEquation).toContain('x');
            expect(typeof problem.solution).toBe('number');
        });

        it('generates Two-Step Equations', () => {
            const problem = generateProblem('Algebra 1', 'Unit 2: Linear Equations', 'Two-Step Equations');
            expect(problem.subtopic).toBe('Two-Step Equations');
            // e.g. 2x + 5 = 15
            expect(problem.initialEquation).toMatch(/[0-9]+x\s[+-]\s[0-9]+\s=\s-?[0-9]+/);
        });

        it('generates Distribution problems', () => {
            const problem = generateProblem('Algebra 1', 'Unit 2: Linear Equations', 'Multi-Step (Distribution)');
            expect(problem.initialEquation).toContain('(');
            expect(problem.initialEquation).toContain(')');
        });
    });

    describe('Grade 6', () => {
        it('generates Arithmetic Operations', () => {
            const problem = generateProblem('Grade 6', 'Unit 5', 'Arithmetic Operations');
            expect(problem.topic).toBe('Grade 6');
            // Validates basic structure
            expect(problem.initialEquation).toContain('= x');
        });
    });

    describe('Grade 7', () => {
        it('generates Integer Operations', () => {
            const problem = generateProblem('Grade 7', 'Unit 5', 'Integer Operations');
            expect(problem.initialEquation).toMatch(/-?[0-9]+\s[+-]\s\(-?[0-9]+\)/);
        });
    });

    describe('Grade 8', () => {
        it('generates Exponents', () => {
            const problem = generateProblem('Grade 8', 'Unit 7', 'Properties of Exponents');
            expect(problem.initialEquation).toContain('^');
        });

        it('generates Systems', () => {
            const problem = generateProblem('Grade 8', 'Unit 4', 'Systems (Substitution)');
            expect(problem.initialEquation).toContain('x');
            expect(problem.initialEquation).toContain('=');
        });
    });

    describe('Grade 8 New Units (3-6)', () => {
        it('generates Slope-Intercept Form (Unit 3)', () => {
            const problem = generateProblem('Grade 8', 'Unit 3: Linear Relationships', 'Slope-Intercept Form');
            expect(problem.topic).toBe('Grade 8');
            expect(problem.subtopic).toBe('Slope-Intercept Form');
            expect(problem.initialEquation).toMatch(/y\s*=/);
        });

        it('generates Equation from Two Points (Unit 3)', () => {
            const problem = generateProblem('Grade 8', 'Unit 3: Linear Relationships', 'Equation from Two Points');
            expect(problem.subtopic).toBe('Equation from Two Points');
            expect(typeof problem.solution).toBe('number');
        });

        it('generates Solving Linear Equations (Unit 4)', () => {
            const problem = generateProblem('Grade 8', 'Unit 4: Linear Equations and Linear Systems', 'Solving Linear Equations');
            expect(problem.subtopic).toBe('Solving Linear Equations');
            expect(problem.initialEquation).toContain('x');
            expect(problem.initialEquation).toContain('=');
        });

        it('generates One/None/Infinite Solutions (Unit 4)', () => {
            const problem = generateProblem('Grade 8', 'Unit 4: Linear Equations and Linear Systems', 'One/None/Infinite Solutions');
            expect(problem.subtopic).toBe('One/None/Infinite Solutions');
            expect(problem.initialEquation).toContain('x');
        });

        it('generates Is It a Function? (Unit 5)', () => {
            const problem = generateProblem('Grade 8', 'Unit 5: Functions and Volume', 'Is It a Function?');
            expect(problem.subtopic).toBe('Is It a Function?');
            expect(problem.type).toBe('word');
            expect(problem.initialEquation).toBe('?');
        });

        it('generates Volume of Cones (Unit 5)', () => {
            const problem = generateProblem('Grade 8', 'Unit 5: Functions and Volume', 'Volume of Cones');
            expect(problem.subtopic).toBe('Volume of Cones');
            expect(problem.initialEquation).toContain('π');
            expect(typeof problem.solution).toBe('number');
        });

        it('generates Scatter Plot Interpretation (Unit 6)', () => {
            const problem = generateProblem('Grade 8', 'Unit 6: Associations in Data', 'Scatter Plot Interpretation');
            expect(problem.subtopic).toBe('Scatter Plot Interpretation');
            expect(problem.type).toBe('word');
        });

        it('generates Two-Way Tables (Unit 6)', () => {
            const problem = generateProblem('Grade 8', 'Unit 6: Associations in Data', 'Two-Way Tables');
            expect(problem.subtopic).toBe('Two-Way Tables');
            expect(typeof problem.solution).toBe('number');
        });
    });



    describe('Geometry', () => {
        it('generates Distance Formula', () => {
            const problem = generateProblem('Geometry', 'Unit 1', 'Distance Formula');
            expect(problem.initialEquation).toContain('d^2');
        });
    });
});
