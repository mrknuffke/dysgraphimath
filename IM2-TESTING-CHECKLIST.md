# IM-2 Curriculum Integration Testing Checklist

## Pre-Testing Setup

- [ ] **Start Dev Server**: Run `npm run dev` and navigate to `http://localhost:5173`
- [ ] **Verify Build**: Confirm `npm run build` completes with no errors
- [ ] **Check Console**: Open browser DevTools Console to monitor for errors

---

## Mode 2: Solve Step-by-Step - Magic Start Testing

### Unit 1: Convincing Arguments

- [ ] **Triangle Inequality**
  - Type: "IM-2 triangle inequality" or "Integrated Math 2 Unit 1"
  - Expected: Problem asking for range of possible third side values given two sides
  - Verify: Range is formatted as inequality (e.g., "5 < x < 15")
  - Check: Reference panel shows "Triangle Properties & Theorems"

- [ ] **Triangle Congruence** (uses existing generator)
  - Type: "IM-2 triangle congruence" or "Integrated Math II Unit 1 congruence"
  - Expected: Triangle congruence problem
  - Check: Reference panel shows "Triangle Properties & Theorems"

### Unit 2: Similarity

- [ ] **Dilations**
  - Type: "IM-2 dilations" or "Integrated Math 2 scale factor"
  - Expected: Problem with original length and scale factor, asking for new length
  - Verify: Calculation is correct (original × scale factor)
  - Check: Reference panel shows "Similarity & Dilations"

- [ ] **Similar Triangles** (uses existing generator)
  - Type: "IM-2 similar triangles" or "Integrated Math II Unit 2"
  - Expected: Similar triangle problem
  - Check: Reference panel shows "Similarity & Dilations"

### Unit 3: Right Triangle Trigonometry

- [ ] **Special Right Triangles (45-45-90)**
  - Type: "IM-2 special right triangles" or "45-45-90 triangle"
  - Expected: Problem with one leg, asking for hypotenuse
  - Verify: Answer is in form "leg√2"
  - Check: Reference panel shows "Right Triangle Trigonometry"

- [ ] **Special Right Triangles (30-60-90)**
  - Type: "IM-2 30-60-90 triangle" or "Integrated Math 2 Unit 3"
  - Expected: Problem with shortest side, asking for hypotenuse and longer leg
  - Verify: Hypotenuse = 2 × short side, long leg = short × √3
  - Check: Reference panel shows "Right Triangle Trigonometry"

- [ ] **Inverse Trigonometry**
  - Type: "IM-2 inverse trig" or "finding angles from trig ratios"
  - Expected: Problem giving sin/cos/tan value, asking for angle
  - Verify: Angle is 30°, 45°, or 60°
  - Check: Reference panel shows "Right Triangle Trigonometry"

- [ ] **SOH-CAH-TOA** (uses existing generator)
  - Type: "IM-2 SOH-CAH-TOA" or "Integrated Math II trig ratios"
  - Expected: Right triangle trig problem
  - Check: Reference panel shows "Right Triangle Trigonometry"

### Unit 4: Introduction to Quadratic Functions

- [ ] **Expand Factored Form**
  - Type: "IM-2 expand quadratic" or "factored to standard form"
  - Expected: Problem showing factored form like "2(x - 3)(x + 5)", asking for standard form
  - Verify: Expansion is mathematically correct
  - Check: Reference panel shows "Quadratic Functions"

- [ ] **Vertex Form** (uses existing generator)
  - Type: "IM-2 vertex form" or "Integrated Math II Unit 4"
  - Expected: Quadratic in vertex form
  - Check: Reference panel shows "Quadratic Functions"

- [ ] **Graphing Quadratics** (uses existing generator)
  - Type: "IM-2 graphing parabolas" or "Integrated Math 2 quadratic graphs"
  - Expected: Quadratic graphing problem
  - Check: Reference panel shows "Quadratic Functions"

### Unit 5: Quadratic Equations

- [ ] **Factor Simple Quadratics**
  - Type: "IM-2 factor quadratics" or "factor x squared plus bx plus c"
  - Expected: Problem showing x² + bx + c, asking for factored form
  - Verify: Factoring is correct (expand mentally to check)
  - Check: Reference panel shows "Quadratic Equations & Solving"

- [ ] **Solve by Factoring**
  - Type: "IM-2 solve by factoring" or "solve quadratic equations factoring"
  - Expected: Problem with x² + bx + c = 0, asking to solve
  - Verify: Solutions are correct (two values)
  - Check: Reference panel shows "Quadratic Equations & Solving"

- [ ] **Quadratic Formula** (uses existing generator)
  - Type: "IM-2 quadratic formula" or "Integrated Math II Unit 5"
  - Expected: Quadratic formula problem
  - Check: Reference panel shows "Quadratic Equations & Solving"

### Unit 6: Complex Numbers and Rational Exponents

- [ ] **Rational Exponents**
  - Type: "IM-2 rational exponents" or "evaluate a to the m over n"
  - Expected: Problem like "16^(3/4)" asking for evaluation
  - Verify: Answer is a whole number
  - Check: Reference panel shows "Complex Numbers & Rational Exponents"

- [ ] **Complex Addition/Subtraction**
  - Type: "IM-2 complex numbers" or "add complex numbers"
  - Expected: Problem with (a + bi) + (c + di) or similar
  - Verify: Real and imaginary parts combined correctly
  - Check: Reference panel shows "Complex Numbers & Rational Exponents"

- [ ] **Complex Multiplication** (uses existing generator)
  - Type: "IM-2 complex arithmetic" or "multiply complex numbers"
  - Expected: Complex multiplication problem
  - Check: Reference panel shows "Complex Numbers & Rational Exponents"

---

## Reference Panel Testing

For each problem type tested above, verify the Reference Panel:

- [ ] Panel opens when clicking the lightbulb icon
- [ ] Correct reference sheet is displayed based on problem topic
- [ ] Formulas and theorems are readable and properly formatted
- [ ] Panel can be closed with X button

### Specific Reference Sheets to Check

- [ ] **Triangle Properties**: Displays inequality theorem, angle sum, congruence theorems
- [ ] **Similarity & Dilations**: Shows scale factor formula, similarity theorems
- [ ] **Right Triangle Trigonometry**: Shows SOH-CAH-TOA, special triangles, inverse trig
- [ ] **Quadratic Functions**: Shows three forms, axis of symmetry, parabola direction
- [ ] **Quadratic Equations & Solving**: Shows quadratic formula, discriminant, methods
- [ ] **Complex Numbers**: Shows imaginary unit, arithmetic operations, rational exponents

---

## Multi-Problem Sessions

- [ ] **Queue Multiple IM-2 Problems**
  - Start session with "IM-2 triangle inequality"
  - Click "+ Add Problem" → type "IM-2 special triangles"
  - Click "+ Add Problem" → type "IM-2 factor quadratics"
  - Verify: All three problems load into queue
  - Navigate: Use ← → arrows to move between problems
  - Check: Each problem shows correct reference sheet

- [ ] **Session PDF Export**
  - Complete 2-3 IM-2 problems with steps
  - Click "End Session"
  - Enter student name and session title
  - Download PDF
  - Verify: PDF contains all problems, steps, and headers
  - Check: IM-2 topic names appear correctly in PDF

---

## Visual Settings with IM-2 Content

- [ ] **Dyslexic Font**
  - Open Settings → Enable "Dyslexia-Friendly Font"
  - Generate an IM-2 problem
  - Verify: Problem text uses OpenDyslexic font
  - Check: Mathematical expressions are still readable

- [ ] **Syntax Highlighting**
  - Generate IM-2 quadratic problem
  - Toggle "Color-Coded Math" on/off
  - Verify: Variables, operators, numbers change colors when ON
  - Check: Works for complex numbers (a + bi format)

- [ ] **Line Spacing**
  - Generate IM-2 problem with multiple steps
  - Adjust line spacing slider
  - Verify: Steps spread out or compress as slider moves

- [ ] **Workspace Backgrounds**
  - Test with "Plain", "Grid Lines", and "Dot Paper"
  - Generate IM-2 problem in each mode
  - Verify: Background changes appropriately

---

## Dark Mode Testing

- [ ] **Enable Dark Mode**
  - Toggle dark mode on landing page
  - Navigate to Solve Step-by-Step
  - Generate several IM-2 problems (one from each unit)
  - Verify: Text remains readable, colors have good contrast
  - Check: Reference panel is readable in dark mode
  - Test: All buttons and icons visible

---

## Edge Cases & Error Handling

- [ ] **Generic IM-2 Request**
  - Type: "Integrated Math 2" (no specific unit)
  - Expected: Should generate a problem (fallback behavior)
  - Verify: Problem loads without error

- [ ] **Misspellings**
  - Type: "IM2 trignometry" (missing space, misspelled)
  - Expected: AI should interpret intent correctly
  - Verify: Generates trig-related problem

- [ ] **Multiple Solving Methods**
  - Generate "IM-2 solve by factoring" problem
  - Try solving using different operations (distribute, factor, etc.)
  - Verify: Solver accepts valid algebraic steps

- [ ] **Undo/Redo with IM-2 Problems**
  - Generate IM-2 problem
  - Perform 3-4 solution steps
  - Click Undo 2 times
  - Click Redo 1 time
  - Verify: Steps are correctly restored/removed

---

## Command Bar Input Methods

For one IM-2 problem from each unit, test all input methods:

### Text Input
- [ ] Type operation in command bar (e.g., "factor", "take square root")
- [ ] Verify operation executes correctly

### Voice Input
- [ ] Click microphone icon
- [ ] Say operation name (e.g., "factor the equation")
- [ ] Verify transcription and operation execution

### Drawing Input (if applicable)
- [ ] Click pencil icon
- [ ] Draw simple expression or number
- [ ] Verify OCR recognition

### Photo Input
- [ ] Click camera icon
- [ ] Upload photo of handwritten equation
- [ ] Verify problem extraction

---

## Operations Panel Testing

- [ ] **Open Operations Panel**
  - Generate IM-2 quadratic problem
  - Click "Operations" button
  - Verify: Panel opens with categorized operations

- [ ] **Test Category: Basic Operations**
  - Use "Add to both sides", "Subtract from both sides"
  - Verify: Works correctly with IM-2 equations

- [ ] **Test Category: Algebra**
  - Use "Factor", "Distribute", "Expand"
  - Verify: Particularly relevant for Unit 4-5 quadratic problems

- [ ] **Test Category: Powers & Roots**
  - Use "Square both sides", "Take square root"
  - Verify: Works with Unit 6 rational exponent problems

---

## Mobile/Responsive Testing (if applicable)

- [ ] **Test on iPad/Tablet**
  - Navigate to site on tablet
  - Generate IM-2 problems
  - Verify: Touch interactions work
  - Check: Reference panel displays properly

- [ ] **Test on Mobile Phone**
  - Open site on phone
  - Generate IM-2 problems
  - Verify: Layout is usable, buttons are tappable
  - Check: Can complete a problem end-to-end

---

## Integration with Existing Features

- [ ] **AI Math Tutor**
  - Generate IM-2 problem
  - Click "Tutor" button
  - Ask for help (e.g., "How do I start this?")
  - Verify: Tutor provides relevant hints without solving
  - Check: Tutor references IM-2 concepts appropriately

- [ ] **"I'm Stuck" Coaching**
  - Generate IM-2 problem
  - Don't make any moves
  - Click "I'm Stuck"
  - Verify: Coaching guidance appears
  - Check: Suggestions are relevant to problem type

- [ ] **Step Editing**
  - Generate and partially solve IM-2 problem
  - Click pencil icon on a step
  - Edit the equation
  - Verify: Edit saves and solver continues correctly

---

## Curriculum Structure Verification

- [ ] **Check curriculumStructure.json**
  - Open file in editor
  - Verify: "Integrated Math II" exists with 6 units
  - Check: Unit names match IM-2 curriculum exactly

- [ ] **Check Problem Generator Mappings**
  - Open `problemGenerator.js`
  - Search for "Integrated Math II" in generateProblem function
  - Verify: All 6 units have routing logic
  - Check: Subtopic keywords map to correct generators

---

## Console Error Check

Throughout all testing:

- [ ] **Monitor Browser Console**
  - Check for red error messages
  - Check for yellow warnings
  - Verify: No errors related to IM-2 generators or reference data
  - Check: No "undefined" or "null" errors when loading problems

---

## Final Verification

- [ ] **Generate 10 Random IM-2 Problems**
  - Request problems from different units
  - Verify: All generate successfully
  - Check: No duplicate IDs
  - Verify: All have correct topic/subtopic metadata

- [ ] **Check Documentation**
  - Open CHANGELOG.md → Verify v3.11.0 entry exists
  - Open ROADMAP.md → Verify IM-2 section is present
  - Open DEVELOPMENT.md → Verify IM-2 in curriculum list

- [ ] **Production Build Test**
  - Run `npm run build`
  - Verify: Completes in ~4 seconds with no errors
  - Check: No new warnings about chunk sizes
  - Open `dist/index.html` in browser
  - Test: Generate at least one problem from each IM-2 unit

---

## Success Criteria

✅ **Integration is successful if:**
1. All 6 IM-2 units generate problems via Magic Start
2. All 9 new problem generators work correctly
3. All 6 new reference sheets display properly
4. No console errors appear during normal use
5. Session PDFs include IM-2 problems correctly
6. Build completes without errors
7. Visual settings work with IM-2 content
8. Mobile/responsive layout is functional

---

## Notes & Observations

Use this space to record any issues, bugs, or unexpected behavior:

```
Issue:
[Description]

Steps to Reproduce:
1.
2.
3.

Expected vs Actual:
Expected:
Actual:

Severity: [Critical / High / Medium / Low]
```

---

**Testing Date**: _______________
**Tester Name**: _______________
**Browser/Device**: _______________
**Build Version**: 3.11.0
