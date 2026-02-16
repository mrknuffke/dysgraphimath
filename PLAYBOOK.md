# DysgraphiMath Playbook: Adding New Content Types

This document is a step-by-step guide for adding new problem types, input formats, answer types, visual representations, and curricular materials to DysgraphiMath. Follow these checklists to ensure consistency across all modes.

---

## 1. Adding a New Problem Type

A "problem type" defines a category of math work (e.g., equation, word problem, simplification, evaluation). The system currently supports: `equation`, `word`, `visual`, `system_equation`.

### Checklist

1. **Define the type and operation**
   - Choose a `type` value (stored on the problem object): `"equation"` | `"word"` | `"visual"` | your new type
   - Choose an `operationType` value: `"solve"` | `"simplify"` | `"evaluate"` | `"determine"` | `"factor"` | your new operation
   - Document both in this file (Section 8 below)

2. **Update Gemini prompts** (`src/services/geminiService.js`)
   - `generateMathProblem` prompt (around line 32): Add the new type to the JSON schema and variety guidelines
   - `classifyProblem` prompt (around line 177): Add the new `problemType` and `operationType` values
   - `executeMathStep` prompt (around line 247): Add rules for how step execution works for this type

3. **Update problem creation** (`src/App.jsx`)
   - `createCustomProblem()`: Add the new `operationType` to the default text map
   - `handleSetupComplete()`: Ensure the new type flows through correctly
   - `handleExplicitSolve()`: Add verification logic for the new type (or use the existing non-solve early return)

4. **Update display** (`src/components/ProblemDisplay/ProblemDisplay.jsx`)
   - Add the operation label to `OPERATION_LABELS` map
   - Add any special rendering for the new type (e.g., inequality rendering, proof layout)

5. **Update problem generation** (`src/services/problemGenerator.js`)
   - Add generators for the new type within relevant curriculum topics
   - Ensure the `type` and `operationType` fields are set on generated problems

6. **Update OCR** (`src/services/ocrService.js`)
   - If the new type has a distinctive written format, update the extraction prompt to recognize it

7. **Test across all entry points**
   - Magic Start (typed query)
   - Type/Paste entry
   - Voice entry
   - File upload (photo/PDF)
   - Curriculum browser
   - Grid mode worksheet maker

---

## 2. Adding a New Input Format

Input formats are ways students can enter problems (text, voice, draw, file upload).

### Checklist

1. **Define the input flow** in `SessionSetupModal.jsx`
   - Add a new entry method button
   - Wire it to the appropriate processing pipeline

2. **Add processing logic**
   - For file types: update `handleFile()` in both `SessionSetupModal.jsx` and `CleanupMode.jsx`
   - For new media: add a service function (like `transcribeAudio` in `intentParser.js`)

3. **Ensure HEIC/format conversion** if dealing with images
   - The HEIC conversion pattern is in `handleFile()` -- follow the same pattern

4. **Feed into existing classification**
   - All inputs should ultimately call `classifyProblem()` or `createCustomProblem()` to create a problem object
   - The classification prompt should be updated to handle the new input format's characteristics

---

## 3. Adding a New Answer/Solution Type

Answer types define how a solution is represented and verified.

### Current types
- **Numeric**: `x = 5` (verified by substitution)
- **Expression**: simplified form like `3x + 2` (verified by AI `isSolved` flag)
- **Text**: descriptive answer (verified by AI comparison)

### Checklist

1. **Update problem object schema**
   - Add `solutionType` value if needed (currently: `"number"` | `"text"`)
   - Document the new type in this file (Section 8)

2. **Update verification** (`src/App.jsx`)
   - `handleExplicitSolve()`: Add verification logic for the new solution type
   - For numeric: use `math.evaluate` and substitution
   - For non-numeric: rely on AI verification or pattern matching

3. **Update solve modal** (`src/components/SolveModal/SolveModal.jsx`)
   - Ensure the input field accepts the answer format
   - Update validation/formatting

4. **Update session report** (`src/services/SessionManager.js`)
   - Ensure the new answer type renders correctly in the PDF

---

## 4. Adding Visual Content to Problems

Visual content (tables, diagrams, images) appears in the problem stem and persists through all solving steps.

### Data structure

```javascript
problem.visualContent = [
  { type: "image", src: "data:image/...", alt: "Description", caption: "Optional caption" },
  { type: "table", headers: ["x", "y"], rows: [["1", "3"], ["2", "5"]], caption: "Values" },
  { type: "diagram", description: "Right triangle with legs 3 and 4, hypotenuse c" }
];
```

### Checklist

1. **Generate visual content** in Gemini prompts
   - `generateMathProblem`: Include `visualContent` array in the JSON schema
   - Tables for data-driven problems, diagrams for geometry

2. **Display in ProblemDisplay**
   - `renderStemVisuals()` already handles `image`, `table`, and `diagram` types
   - Add new renderers for new visual types as needed

3. **Persist through steps**
   - `visualContent` lives on the `problem` object, which stays in scope through all steps
   - `ProblemDisplay` renders it above the equation -- it remains visible throughout

4. **Include in PDF exports**
   - For tables: render as text in `pdfGenerator.js` or `SessionManager.js`
   - For diagrams: include description text

---

## 5. Adding Curriculum Content

See the separate curriculum upload process below (Section 7).

---

## 6. Adding a New Mode

If adding a fourth (or fifth) mode to the app:

### Checklist

1. **Create component directory**: `src/components/NewMode/`
2. **Add mode value**: Update `activeMode` type in `App.jsx` (currently `null | 'cleanup' | 'solver' | 'grid'`)
3. **Add mode card**: Update `ModeSelector.jsx` with a new card
4. **Add conditional render**: In `App.jsx` main render, add `activeMode === 'newmode'` branch
5. **Add header**: Follow the pattern of existing mode headers (back arrow + title)
6. **Add About guide**: Update `AboutModal.jsx` with a user guide section for the new mode
7. **Update docs**: DEVELOPMENT.md, ROADMAP.md, CLAUDE.md

---

## 7. Curriculum Upload Process

To integrate new curricular materials:

1. **Place materials** in `curriculum/` directory at the project root
   - Supported formats: PDF, images (JPG/PNG/HEIC), plain text
   - Organize by subject/grade: `curriculum/algebra-1/`, `curriculum/geometry/`, etc.
   - Include standards documents, problem sets, rubrics, scope-and-sequence docs

2. **Direct Claude to analyze**
   - Tell Claude: "Analyze the curriculum materials in `curriculum/<folder>/` and adjust the app to support the content"
   - Claude will read the files, identify problem types, answer formats, and representations
   - Claude will propose changes to prompts, generators, and displays

3. **What Claude will update**
   - `src/services/problemGenerator.js`: New topic/subtopic generators matching the curriculum
   - `src/services/geminiService.js`: Prompt adjustments for new problem formats
   - `src/data/referenceData.js`: Formula sheets for new topics
   - `src/components/ProblemDisplay/ProblemDisplay.jsx`: New rendering if needed
   - Documentation files (DEVELOPMENT.md, ROADMAP.md, this PLAYBOOK.md)

4. **Review and test**
   - Verify generated problems match the curriculum's style and difficulty
   - Test all input methods with the new problem types
   - Run `npm run build` to verify no errors

---

## 8. Registry of Types

### Problem Types (`problem.type`)
| Value | Description | Display |
|-------|-------------|---------|
| `equation` | Standard equation with `=` sign | Colorized equation |
| `word` | Word/story problem with narrative | Highlighted text block + equation |
| `visual` | Coordinate/geometry visual | Interactive canvas |
| `system_equation` | System of 2+ equations | Brace-grouped equations |

### Operation Types (`problem.operationType`)
| Value | Label | Verification |
|-------|-------|-------------|
| `solve` | "Solve:" | Substitution into original equation |
| `simplify` | "Simplify:" | AI `isSolved` flag |
| `evaluate` | "Evaluate:" | AI `isSolved` flag |
| `determine` | "Determine:" | AI `isSolved` flag |
| `factor` | "Factor:" | AI `isSolved` flag |

### Solution Types (`problem.solutionType`)
| Value | Format | Verification |
|-------|--------|-------------|
| `number` | Numeric value | `Math.abs(a - b) < 0.01` |
| `text` | String answer | AI comparison |

### Visual Content Types (`problem.visualContent[].type`)
| Value | Required Fields | Optional |
|-------|----------------|----------|
| `image` | `src` (data URL or path) | `alt`, `caption` |
| `table` | `rows` (2D array) | `headers`, `caption` |
| `diagram` | `description` (text) | -- |

---

## 9. File Reference for Content Changes

| What you're changing | Primary files |
|---------------------|---------------|
| Problem generation prompts | `src/services/geminiService.js` |
| Local problem generators | `src/services/problemGenerator.js` |
| Problem classification | `src/services/geminiService.js` (`classifyProblem`) |
| Step execution | `src/services/geminiService.js` (`executeMathStep`) |
| OCR / image extraction | `src/services/ocrService.js` |
| Problem display / labels | `src/components/ProblemDisplay/ProblemDisplay.jsx` |
| Problem creation | `src/App.jsx` (`createCustomProblem`) |
| Solution verification | `src/App.jsx` (`handleExplicitSolve`) |
| Formula reference sheets | `src/data/referenceData.js` |
| Session PDF report | `src/services/SessionManager.js` |
| Worksheet PDF | `src/utils/pdfGenerator.js` |
| Visual settings | `src/index.css` (CSS variables), `src/App.jsx` (useEffect) |
