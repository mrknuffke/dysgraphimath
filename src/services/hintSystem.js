/**
 * Sequential hint system that provides progressive guidance
 * Hints build from gentle nudges to more specific instructions
 */

import { VALID_OPERATIONS } from './equationSolver';
import * as math from 'mathjs';
import { logger } from '../utils/logger';

/**
 * Analyze the current equation and suggest the next logical operation
 * @param {string} currentEquation - The current equation state
 * @param {object} problem - The problem context
 * @param {array} steps - Steps taken so far
 * @param {number} hintLevel - Progressive hint level (0-3)
 * @returns {string} The hint text
 */
export function getProgressiveHint(currentEquation, problem, steps = [], hintLevel = 0) {
  try {
    // Parse equation
    const [left, right] = currentEquation.split('=').map(s => s.trim());

    // Detect variable
    const variable = detectVariable(currentEquation);

    // Check current state
    const state = analyzeEquationState(currentEquation, variable);

    // Get appropriate hint based on state and level
    const hints = generateHintsForState(state, variable, left, right, hintLevel);

    return hints[hintLevel] || hints[hints.length - 1];
  } catch (error) {
    logger.error('Hint generation error:', error);
    return getFallbackHint(hintLevel);
  }
}

/**
 * Detect the main variable in the equation
 */
function detectVariable(equation) {
  const matches = equation.match(/\b([a-z])\b/gi);
  if (!matches) return 'x';

  // Prefer common variables
  for (const pref of ['x', 'y', 'z', 'n', 't']) {
    if (matches.map(m => m.toLowerCase()).includes(pref)) return pref;
  }

  return matches[0].toLowerCase();
}

/**
 * Analyze the current state of the equation
 */
function analyzeEquationState(equation, variable) {
  const [left, right] = equation.split('=').map(s => s.trim());

  // Check if already solved
  const isSolved = new RegExp(`^${variable}\\s*$`).test(left) && !right.includes(variable);
  if (isSolved) {
    return { type: 'solved', variable, left, right };
  }

  // Check for common patterns
  const hasParentheses = left.includes('(') || right.includes('(');
  const hasLikeTerms = checkForLikeTerms(left) || checkForLikeTerms(right);
  const hasFraction = left.includes('/') || right.includes('/');
  const hasSquareRoot = left.includes('sqrt') || right.includes('sqrt');
  const variableOnBothSides = left.includes(variable) && right.includes(variable);
  const hasCoefficient = checkForCoefficient(left, variable);
  const hasConstantTerm = checkForConstantTerm(left, variable);

  return {
    type: 'unsolved',
    variable,
    left,
    right,
    hasParentheses,
    hasLikeTerms,
    hasFraction,
    hasSquareRoot,
    variableOnBothSides,
    hasCoefficient,
    hasConstantTerm
  };
}

/**
 * Check if expression has like terms that can be combined
 */
function checkForLikeTerms(expression) {
  // Simple heuristic: check for multiple terms with same variable
  const varTerms = expression.match(/[+-]?\s*\d*[a-z]/gi);
  return varTerms && varTerms.length > 1;
}

/**
 * Check if variable has a coefficient
 */
function checkForCoefficient(expression, variable) {
  const pattern = new RegExp(`\\d+\\s*\\*?\\s*${variable}|${variable}\\s*\\*\\s*\\d+`, 'i');
  return pattern.test(expression);
}

/**
 * Check if there are constant terms (numbers without variables)
 */
function checkForConstantTerm(expression, variable) {
  // Remove variable terms and see if there are remaining numbers
  const withoutVarTerms = expression.replace(new RegExp(`[+-]?\\s*\\d*${variable}\\^?\\d*`, 'gi'), '');
  return /\d/.test(withoutVarTerms);
}

/**
 * Generate progressive hints for the current state
 * Each array contains 4 levels: [gentle nudge, direction, specific action, detailed instruction]
 */
function generateHintsForState(state, variable, left, right, hintLevel) {
  if (state.type === 'solved') {
    return [
      "You've solved it! The equation is in the form " + variable + " = (value).",
      "Your solution is complete!",
      "Well done! " + variable + " equals " + right,
      "Perfect! You've isolated " + variable + " on one side. The answer is " + variable + " = " + right
    ];
  }

  // Priority 1: Distribute if there are parentheses
  if (state.hasParentheses) {
    return [
      "Look for ways to simplify the equation first.",
      "Notice the parentheses? You might want to expand them.",
      "Try distributing to remove the parentheses.",
      "Use the distributive property: multiply the term outside the parentheses by each term inside. For example, 2(x+3) becomes 2x+6."
    ];
  }

  // Priority 2: Combine like terms
  if (state.hasLikeTerms) {
    return [
      "Can you simplify either side of the equation?",
      "Look for terms that can be combined on each side.",
      "Try combining like terms on each side.",
      "Combine like terms: add or subtract terms with the same variable. For example, 3x + 2x = 5x."
    ];
  }

  // Priority 3: Move variable to one side if it's on both
  if (state.variableOnBothSides) {
    return [
      "The variable appears on both sides. What could you do?",
      "Try getting all " + variable + " terms on one side.",
      "Subtract the " + variable + " term from one side.",
      "Move all terms with " + variable + " to the left side by subtracting " + variable + " from both sides."
    ];
  }

  // Priority 4: Isolate the variable term (remove constants)
  if (state.hasConstantTerm) {
    return [
      "What's keeping " + variable + " from being alone?",
      "Think about removing the number that's added or subtracted from " + variable + ".",
      "Try adding or subtracting to move the constant to the other side.",
      "To isolate " + variable + ", do the opposite operation with the constant term on both sides."
    ];
  }

  // Priority 5: Deal with coefficient
  if (state.hasCoefficient) {
    return [
      "How can you get " + variable + " by itself?",
      "What's " + variable + " being multiplied or divided by?",
      "Try dividing or multiplying both sides to isolate " + variable + ".",
      "To isolate " + variable + ", divide both sides by its coefficient (the number it's multiplied by)."
    ];
  }

  // Default progressive hints
  return [
    "Think about what operation would simplify this equation.",
    "What's the next logical step to isolate " + variable + "?",
    "Try performing the same operation on both sides to maintain equality.",
    "Work step-by-step: distribute if needed, combine like terms, move variable to one side, isolate it."
  ];
}

/**
 * Fallback hints if analysis fails
 */
function getFallbackHint(level) {
  const fallbacks = [
    "Take it one step at a time. What's the first thing you notice?",
    "Remember: whatever you do to one side, you must do to the other.",
    "Try simplifying each side first, then work on isolating the variable.",
    "Break it down: 1) Distribute, 2) Combine like terms, 3) Move variables to one side, 4) Isolate the variable."
  ];

  return fallbacks[level] || fallbacks[fallbacks.length - 1];
}

/**
 * Track hint level for a problem session
 */
let hintTracking = new Map(); // problemId -> current hint level

export function getNextHint(problemId, currentEquation, problem, steps) {
  const currentLevel = hintTracking.get(problemId) || 0;
  const hint = getProgressiveHint(currentEquation, problem, steps, currentLevel);

  // Advance to next level for next request (max 3)
  hintTracking.set(problemId, Math.min(currentLevel + 1, 3));

  return {
    hint,
    level: currentLevel,
    isMaxLevel: currentLevel >= 3
  };
}

export function resetHints(problemId) {
  hintTracking.delete(problemId);
}

export function resetAllHints() {
  hintTracking.clear();
}
