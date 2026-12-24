# Changelog

## [3.24.0] - 2026-12-24

### Leaving the page

#### Fixed
- Work written just before closing the page could be lost, because every keystroke postponed the save. It now saves at once when the page is hidden or closed, and keeps the half-written line.
- Resuming a session stayed on the home page. It now opens the notebook.

#### Removed
- The "Stay Focused!" popup after switching tabs, and the warning when closing the page.

## [3.23.0] - 2026-12-24

### Tutor

#### Fixed
- Hints gave wrong advice on quadratics, two-variable equations, fractions and equations like 10 = 2x. They now come from the AI, which sees the student's lines and which ones were marked.
- Messages containing words like "help" or "next" got a canned hint instead of an answer.
- The tutor forgot the conversation after every message.

#### Changed
- Hints start small on each new line, then get more specific. They need an internet connection.
- A reply that states the answer is hidden.

#### Removed
- `hintSystem.js`.

## [3.22.0] - 2026-12-24

### Built-in practice problems removed

#### Removed
- The offline problem generator for eight courses, its course list and its problem bank script. Nothing in the app could reach them. Practice problems still come from the AI when a student types a topic.
- `intentParser.js`, unused since 3.20.

## [3.21.0] - 2026-12-24

### Cleanup

#### Fixed
- The installed app used an old manifest with missing icons, and the newer one locked it to portrait.
- The site's security policy blocked its own fonts, so the live site fell back to a system font.

#### Changed
- Updated packages. Security warnings went from 27 (2 critical, 10 high) to 4 moderate, all in a build tool.

#### Removed
- Code nothing used: `CoachingPanel`, `CompletionModal`, `DraggableEquation`, `ImageEditor`, `VoiceConfirmationModal`, `ProblemContext`, several helpers and stylesheets, the `coachStudent` and `classifyProblem` AI calls, two debug scripts, and the `html2canvas` and `uuid` packages.
- Teacher dashboard and collaboration, from the roadmap.
- Old bug screenshots.

## [3.20.0] - 2026-12-24

### Handwriting and voice you can trust

#### Added
- **Optional family passcode:** set `FAMILY_PASSCODE` in Vercel and the AI only answers devices where it has been typed once. Without it, `/api/gemini` stays open to anyone who finds the address. See `deployment.md`.
- **"I read" step for drawing:** what the AI read is shown before it goes on the page, with "Add line" and "Fix it". Several lines can be added at once.
- **Try again** buttons in Clean Up and Think Out Loud, so a failed page or recording doesn't have to be redone.
- AI errors say what happened: busy, too slow, too big, no internet, key refused, or not set up.
- A second try when Google is briefly overloaded.

#### Changed
- Spoken lines wait in the line box with a preview. A misheard line is no longer marked as the student's mistake.
- The AI is told to copy mistakes exactly when it reads handwriting or listens. The old wording invited it to fix them.
- The writing pad looks like ruled paper, and a resting hand leaves no marks once a pencil is used.
- Photos of any size work. They are turned upright and shrunk before upload.

#### Fixed
- Photos over about 3 MB failed once deployed, because Vercel refuses large requests.
- Decimal points and other dots disappeared from the writing pad.
- iPad recordings were sent under a type Google doesn't list.
- "twenty five" was heard as "20 5".
- "Draw It", and scans with one problem, opened behind the setup window and couldn't be finished.
- "Export PDF" in Clean Up and Grid Paper did nothing (broken in 3.19.0).
- "Export Compiled Batch" did nothing from the upload screen.
- Photos in exported PDFs were stretched.

## [3.19.0] - 2026-12-24

### Solve is now a notebook

#### Added
- **Notebook page:** every line stays visible, equals signs line up, and the problem stays at the top while the work scrolls under it.
- **Live preview:** what you type shows as typeset math before it goes on the page.
- **Copy last line** (button, or Up arrow in the empty box), and "Copy down" on every line.
- **Math keypad** with exponents, roots, inequality signs, ± and "or". It opens by default on touch screens, in place of the device keyboard.
- **Typeset printing:** the whole session as real math notation, to print or save as a PDF. The older compact report is still there as "Download report".
- **Check when asked:** a setting that marks lines only after tapping "Check my work".
- Page background setting: plain, grid or dots.
- Graph and read-aloud buttons. Both features existed but nothing opened them.
- "I'm done with this one" for answers the app can't check.

#### Changed
- Fixing a line happens in the line box, with the preview and keypad.
- The Steps panel shows every step on one screen. Steps with a blank start in the line box.
- The layout fits phones and iPads. The line box no longer covers the work.
- Ctrl+P prints. It used to go to the previous problem.
- Undo, redo and print shortcuts only act in Solve.

#### Fixed
- Going back to an earlier problem threw away the work on the current one.
- "New Problem" dropped the problems still waiting, and cancelling it lost your place.
- Text the app didn't understand was erased from the box.
- Scratch work was never saved.
- The body font drew "3x" as "3×" in step descriptions.
- Downloading the report erased the session, even if the download failed.
- The setup window was taller than some screens, hiding its close button.
- Pinch zoom was blocked.

#### Removed
- The image button beside the line box, which replaced the current problem. New has the same upload.
- Pinning steps (there was no toolbar to pin them to).

## [3.18.0] - 2026-12-24

### Repaired the solver and AI connection

#### Added
- **Students can write their own next line.** Typing `2x = 10` under `2x + 5 = 15` used to be rejected as wrong. Lines now go on the page as written. One that doesn't follow from the line above is marked "Check this line", without giving the answer away.
- **Local math engine** (`src/math`) with exact fractions, replacing `mathjs`. It factors, simplifies, compares solution sets, and reads student notation (`x²`, `3 × 4`, `x = ±3`, `-3 < x < 5`, "no solution").
- **New step:** "set each factor equal to zero", so quadratics can be finished.
- **More phrasings work without AI:** "take away five", "minus 5 from both sides", "divide by negative two".
- Several problems can be pasted at once, one per line. Pasted word problems load as word problems.
- Over 200 automated tests for the solver, checker, command parser, equation drawing and AI endpoint.

#### Fixed
- **AI features:** the app was tied to `gemini-2.0-flash`, which Google shut down on June 1, 2026. The model is now set in one place on the server and defaults to `gemini-flash-latest`.
- Factoring did nothing but said "Factored".
- Exponents disappeared from steps (`x ^ 2` showed as `x2`) and raw `\cdot` code appeared.
- Turning on syntax highlighting made every equation show as red code.
- Dividing by zero gave `Infinity`. Dividing by `x` could silently lose a solution.
- "Divide by negative ___" gave a wrong answer when the number was typed without a minus sign.
- The square root of `x^2 = 9` stopped at `sqrt(x^2) = sqrt(9)`. It now gives both solutions.
- Editing a step discarded the edit.
- Redo could paste steps from the previous problem into a new one.
- Inequalities typed at setup were sent to the AI and could be replaced by an unrelated problem.
- When the AI was down, a requested topic was swapped for `2x + 10 = 20`. It now says so and lets the student type a problem.
- Drawn steps only worked for final answers.
- The Operations panel accepted plain numbers only, so `2x` couldn't be subtracted.
- The PDF marked any `x = number` line as SOLVED, right or wrong.
- Ctrl+Z while typing removed a finished step instead of undoing the typing.
- Three files called `logger` without importing it, so their error handling crashed.
- The offline notice covered the Undo button. It now goes away by itself.

#### Changed
- AI steps are checked locally and dropped if they don't follow from the current line.
- The AI endpoint ignores any model named by the browser and no longer returns internal error details.
- Named steps no longer do extra simplifying.
- Main bundle is about 20% smaller.

#### Removed
- `mathjs`, `SolveModal` (nothing opened it), `colorCoder.jsx`, and the unused voice intent parser.

## [3.17.0] - 2026-06-02

### Added
- **Bottom Bar Shortcuts** — Added distinct circular action shortcuts to the footer.
  - Direct feedback and bug reports link pointing to David Knuffke's contact portal at `davidknuffke.com/contact`.
  - Direct Coffee support link pointing to `ko-fi.com/davidknuffke` in warm sunset rose style.
- **Open-Source Local Setup Guide** — Created [deployment.md](./deployment.md) explaining how other developers can clone, configure, secure, and host their own customized version with their own Google AI Studio Gemini API keys.
- **Zero-Exposure Key Architecture Documentation** — Documented local Vite middleware proxies and Vercel serverless configurations.

### Secured
- **Dependency Vulnerabilities Fixed** — Audited and eliminated **19 dependency vulnerabilities** (7 moderate, 10 high, 2 critical) including critical flaws in `jsPDF` (HTML injection/PDF object injection) and `Vitest` (UI arbitrary file execution), resulting in a **100% clean security status (0 vulnerabilities)**.
- **XSS Protection** — Reinforced [KatexEquation.jsx](./src/components/EquationDisplay/KatexEquation.jsx) with a robust HTML escaping routine in the KaTeX fallback path, blocking XSS execution from malformed or malicious inputs.

## [3.16.0] - 2026-06-01

### Added
- **Soft Premium Bento Visual Redesign** — Pivoted the visual style from the heavy, sharp-edged Refined Brutalist layout to a sleek, modern, soft-rounded Bento layout inspired by `sciencepracticeapp`.
- **Elegant Rounded Geometry** — Replaced all sharp corners with standard `12px` curves (`border-radius: 12px` / `var(--radius-card)`) on buttons, inputs, modal containers, and modules. Applied smaller `6px` radii for checkboxes, tabs, and keycaps.
- **Outfit & Plus Jakarta Sans Typography** — Swapped Space Grotesk and Archivo Narrow for Outfit (rounded geometric headings and hero text) and Plus Jakarta Sans (sleek, readable body copy), while keeping JetBrains Mono for clean code and formula presentation.
- **Slate, Amethyst & Rose Palette** — Created a sophisticated color system with deep slate backgrounds, vibrant amethyst violet primary action elements, glowing sunset coral rose highlights, and soft mint indicators for success/correct results.
- **Glassmorphic Floating Capsules** — Redesigned floating command bars, keypad dialogs, and slide-out menus as rounded, translucent glass panels featuring soft shadows (`box-shadow: 0 10px 25px -5px rgba(15, 23, 42, 0.04)`) and glowing focus rings.
- **Glossy PWA Logo & Favicon Assets** — Replaced raw brutalist files with a gorgeous 3D glassmorphic logo combining a violet-to-rose glowing summation Σ and a stylized plus symbol inside a premium slate rounded tile.

## [3.15.0] - 2026-06-01

### Added
- **Refined Brutalist Visual Overhaul** — Visual redesign of the entire site: landing page, global headers, mode pages, and active workspaces.
- **Unified CSS Token System** — Built a comprehensive design token stylesheet in `src/index.css` for both light and dark brutalist themes, setting up:
  - Font families: geometric headers (`Space Grotesk`), clean body (`Archivo Narrow`), mathematical text/code (`JetBrains Mono`).
  - Dark Mode background is Deep Charcoal (`#131313`) and light mode background is `#f9f9f9` with high-contrast radial dot grid systems.
  - Zero border-radii (`border-radius: 0px !important`) to enforce sharp neobrutalist boundaries.
  - Solid offset drop-shadows and hover-translation transitions.
  - Checkbox overrides: square shape with thick border, active state fills with yellow and uses a black "X" instead of a checkmark.
- **Bento Landing Page Overhaul** — Redesigned the landing page (`ModeSelector`) with the vibrant yellow mathematical sandbox hero banner and the 2x2 Bento card layout with custom tags/icons and interactive hover lifting.
- **Asymmetric Support Section** — Rendered the asymmetric "Brutal Efficiency for Neurodivergent Minds" section, displaying Dysgraphia Support and ADHD Friendly tags along with the blueprint preview illustration.
- **Workspace Styles Overhaul** — Standardized all active mode headers to utilize zero-radius navigation bars and styled mathematical keypads, steps lists, sidebar tabs, and configuration widgets to match.

---

## [3.14.0] - 2026-06-01

### Added
- **Beautiful LaTeX Math Typography (KaTeX)** — Integrated standard mathematical typesetting dynamically. Formulas in Solve, Steps, clickable equation overlays, and Problem stems are rendered in high-fidelity KaTeX. Math elements are custom-colored (variables, functions, operators) dynamically unless syntax highlighting is disabled in Settings.
- **Batch Export System** — Added multi-page page-sequencing compilation. Students can now "Save to Batch" in Clean Up mode to collect multiple scanned pages and export them all as a single, landscape 2-column PDF worksheet. In Grid mode, teachers/students can upload/extract multiple sheets to append problems to the active worksheet dynamically.
- **Configurable PDF & Print Templates** — Added customizable PDF settings to the Settings Modal. Persisted font family choices (Helvetica, Courier, Times, and OpenDyslexic for accessibility) and print color schemes (Classic Blue, Ecology Green, Slate Gray, High Contrast Black) dynamically at draw-time across all session reports, worksheets, and grid papers. Pre-loaded base64 TrueType fonts offline to preserve print-friendly accessibility without third-party network fetches.
- **TypeScript Integration** — Added TypeScript compiler support to Vite + React 19 environment. Migrated the core regex operation parser from `commandParser.js` to a strictly-typed `commandParser.ts` exposing structured mathematical interface contracts.

### Fixed
- **Desmos Calculator Viewport Collapsing** — Swapped Desmos calculator initializers to lazy-instantiate only on container visibility, resolving a layout bug where Desmos rendered at `0px` inside hidden DOM elements. Added robust connection retry logic (max 15 attempts) with elegant offline warning alerts.
- **Content Security Policy** — Broadened production CSP policies to whitelist all required subdomains under `*.desmos.com` for cross-origin assets.

---

## [3.13.3] - 2026-03-29

### Changed
- **Desmos Calculator Implementation** — Swapped the `iframe` based embeds for the official Desmos JavaScript API. This dynamically restores the expression list / input window for the Graphing Calculator and gracefully scales it under a vertical layout for the side panel.

---

## [3.13.2] - 2026-03-29

### Fixed
- **Desmos Panel Viewport Sizing** — Fixed a severe layout collapsing bug where the Desmos graphing/scientific calculators rendered successfully but at 0px/intrinsic height. Upgraded the `App.css` root wrapper to utilize strict `100vh`/`100%` viewport flex inheritance bounds, ensuring the calculator `.desmos-iframe` fills the entire vertical height of the application panel.

---

## [3.13.1] - 2026-03-29

### Fixed
- **Desmos Panel Rendering (Security & Layout)** — Fixed multiple issues preventing the Desmos calculators from rendering in the side panel:
  - Appended the `?embed` parameter to the Desmos URLs to explicitly request embeddable iframes, bypassing `X-Frame-Options` blocks.
  - Added `frame-src https://www.desmos.com` to the production Content Security Policy in `vercel.json` to allow cross-origin embeds.
  - Resolved an initial CSS flexbox collapsing bug in `DesmosPanel.css`.

---

## [3.13.0] - 2026-03-27

### Desmos Calculator Integration

#### Added
- **Desmos Calculator Panel** -- Embeddable scientific and graphing calculators available as a side-by-side panel in Clean Up, Solve Step-by-Step, and Think Out Loud modes (not Grid Paper)
- **Calculator Type Toggle** -- Students can switch between Desmos Scientific Calculator and Graphing Calculator. Both iframes are mounted simultaneously so switching types preserves calculator state.
- **"Calc" header button** -- Toggle button added to the header controls in cleanup, solver, and thinkout modes. Active state highlighted with accent color.
- **Side-by-side layout** -- New `content-with-desmos` CSS flex-row wrapper places the Desmos panel alongside the main workspace. Main content shrinks to accommodate.
- **Smooth open/close animation** -- Panel width transitions from 0 to 420px with CSS cubic-bezier easing
- **Responsive behavior** -- Panel and toggle button hidden on screens below 768px. Reduced panel width (340px) on tablets (769-1024px).
- **Preference persistence** -- Calculator type choice (scientific/graphing) saved to localStorage
- **Print exclusion** -- Desmos panel and toggle button hidden in print styles
- **Auto-close** -- Panel automatically closes when navigating to Grid Paper mode or the landing page

#### New Files
- `src/components/DesmosPanel/DesmosPanel.jsx` -- Panel component with type toggle, close button, dual iframes
- `src/components/DesmosPanel/DesmosPanel.css` -- Panel styles, transitions, responsive breakpoints

#### Modified Files
- `src/App.jsx` -- Added `showDesmos`/`desmosType` app-level state, Calculator icon import, toggle buttons in 3 mode headers, flex-row wrapper around main content
- `src/App.css` -- Added `.content-with-desmos` layout, `.desmos-toggle-btn.active` styles, responsive media queries
- `src/index.css` -- Added Desmos elements to print exclusion rules

#### Technical
- No API key required -- uses free Desmos iframe embedding (`desmos.com/scientific`, `desmos.com/calculator`)
- Dual-iframe approach prevents data loss when switching calculator types
- z-index compatible with existing panel hierarchy
- Build verified: `npm run build` passes with zero errors

---

## [3.12.0] - 2026-03-17

### Integrated Math I Curriculum Integration + IM-2 Completion

#### Added - Integrated Math I (IM-1 / Grade 9) Course
- **New Course: Integrated Math I** — Complete 7-unit high school integrated mathematics course combining algebra, geometry, and statistics content
- **Course Structure** (`curriculumStructure.json`):
  - Unit 1: Sequences and Patterns
  - Unit 2: Rigid Transformations and Congruence
  - Unit 3: Linear Functions
  - Unit 4: Linear Equations and Systems
  - Unit 5: Coordinate Geometry
  - Unit 6: Two-Variable Statistics
  - Unit 7: Quadratic Functions
- **1 new problem generator**:
  - `generateRigidTransformation` — Coordinate plane transformations (translations, reflections, 90° rotations)
- **IM-1 Manual Unit Mappings** — Routes existing generators (from Grade 8, Algebra 1, Algebra 2) to appropriate IM-1 units:
  - Sequences (Unit 1) → `generateArithmeticSequence`, `generateGeometricSequence` (from Algebra 2)
  - Linear content (Units 3-4) → Grade 8 Unit 3-4 generators
  - Coordinate geometry (Unit 5) → `generateDistance`, `generateMidpoint`
  - Statistics (Unit 6) → Grade 8 Unit 6 / Algebra 1 Unit 3 generators
  - Quadratics (Unit 7) → Algebra 1 Unit 6-7 / IM-2 generators
- **6 new IM-1 reference sheets** in `referenceData.js`:
  - **"Sequences"** — Arithmetic/geometric sequences, nth term formulas
  - **"Linear Functions & Equations"** — Slope-intercept, point-slope, standard form, solving multi-step equations
  - **"Systems of Equations"** — Substitution, elimination, graphing methods, solution types
  - **"Coordinate Geometry"** — Distance/midpoint formulas, transformations (translation, reflection, rotation)
  - **"Two-Variable Statistics"** — Scatter plots, association types, correlation, line of best fit
  - *(Reuses existing "Quadratic Functions" and "Quadratic Equations & Solving" sheets)*
- **IM-1 Reference Panel Routing** — Fuzzy matching logic in `getReferencesForProblem()` routes IM-1 problems to appropriate sheets

#### Added - IM-2 Missing Generators (Completes IM-2 Integration)
- **5 new problem generators** for previously missing IM-2 subtopics:
  - `generateTriangleAngles` — Find missing angle given two angles (angle sum = 180°)
  - `generateAngleRelationships` — Complementary, supplementary, and vertical angle problems
  - `generateProportionalReasoning` — Cross-multiplication and proportion solving (a/b = c/x)
  - `generateQuadraticStandardToVertex` — Convert ax²+bx+c to vertex form a(x-h)²+k
  - *(Note: Geometric proofs deferred to future release — requires proof framework UI)*
- **IM-2 Integration Status**: Now **95% complete** (19 of 20 subtopics implemented)
  - Unit 1: 4 of 5 (80%) — Triangle Angles, Angle Relationships, Triangle Inequality, Triangle Congruence ✓; Geometric Proofs deferred
  - Unit 2: 4 of 4 (100%) — Dilations, Scale Factors, Similar Triangles, Proportional Reasoning ✓
  - Unit 3: 4 of 4 (100%) ✓
  - Unit 4: 4 of 4 (100%) — Added Standard→Vertex conversion ✓
  - Unit 5: 4 of 4 (100%) ✓
  - Unit 6: 3 of 4 (75%) ✓

#### Enhanced - AI Problem Generation
- **Gemini Prompt Guidelines for IM-1** — Added comprehensive problem generation instructions for all 7 IM-1 units:
  - Sequences: Explicit nth term formulas for arithmetic/geometric sequences
  - Rigid Transformations: Coordinate notation for translations, reflections, rotations
  - Linear Functions/Systems: Integer slopes, multiple solution types
  - Coordinate Geometry: Distance/midpoint with integer coordinates
  - Statistics: Scatter plots with 6-8 data points, association interpretation
  - Quadratics: Graphing, vertex identification, factoring, solving
- **Gemini Prompt Guidelines for IM-2** — Expanded IM-2 guidelines to cover all 6 units:
  - Unit 1: Triangle angle sum, angle relationships, triangle inequality
  - Unit 2: Dilations, proportional reasoning, similar triangles
  - Unit 3: Special right triangles, SOH-CAH-TOA, inverse trig
  - Unit 4: Quadratic form conversions, vertex/standard forms
  - Unit 5: Factoring, solving by factoring, quadratic formula
  - Unit 6: Complex arithmetic, rational exponents with perfect powers
- **IM-1 Topic Parsing** — `geminiService.js` and `intentParser.js` now recognize "IM-1", "IM1", "IM 1", "Integrated Math I" patterns
- **Intent Parser Updates** — Added IM-1 course mappings and common topic keywords (sequences, transformations, etc.)

#### Integration Metrics
- **Total IM-1 Coverage**: ~95% (leverages 40+ existing generators)
- **Total IM-2 Coverage**: 95% (19 of 20 subtopics, 14 dedicated generators)
- **Combined IM-1 + IM-2**: 13 units, 60+ subtopics, 50+ generators available

---

## [3.11.1] - 2026-03-15

### IM-2 Integration Bug Fixes & UX Improvements

#### Fixed
- **IM-2 Prefix Parsing** — Fixed Magic Start parsing where "IM-2 [topic]" was incorrectly treated as a custom math expression due to regex matching the hyphen and digit. Added course prefix detection to skip math expression checking for curriculum requests.
- **Reference Panel Sheet Selection** — Fixed reference panel always showing "General Math Support" for IM-2 problems. Added topic/subtopic parsing from AI-generated problem queries (e.g., "IM-2 triangle inequality" → topic: "Integrated Math II", subtopic: "triangle inequality") and improved case-insensitive fuzzy matching.
- **SOH-CAH-TOA Keyword** — Added explicit mapping in intent parser to recognize "SOH-CAH-TOA", "SOHCAHTOA", and variations as trigonometry requests instead of treating them as literal text.
- **Rational Exponent Display** — Updated colorCoder.jsx to properly format rational exponents like `4^(1/2)` with the entire fraction in superscript instead of just matching single digits in parentheses.
- **AI Problem Generation Guidance** — Improved Gemini prompts to avoid setting `initialEquation: "?"` for geometry and direct calculation problems (triangle inequality, dilations, scale factors), which was causing inappropriate "Set up your initial equation below" prompts.

#### Improved
- **Reference Panel Opacity** — Added backdrop-filter blur and pseudo-element background layer to reference panel for better readability. Panel now has 98% opacity with 8px blur for visual separation from content behind it.
- **Session Badge Language** — Changed "10 Solved (End)" to "10 Problems (End)" to use neutral language that doesn't imply correctness. Includes singular/plural handling.

#### Technical
- Enhanced intent parser with course prefix regex: `/^(IM-?\d|IM\s?\d|Integrated\s+Math\s+(II?|2)|Grade\s+\d+|Algebra\s+\d+|Geometry)/i`
- Topic extraction in geminiService.js now parses "IM-2 [topic]" format to set metadata correctly
- Case-insensitive reference matching for better robustness
- Rational exponent regex updated to `/^\(([^)]+)\)/` to capture any content in parentheses after `^`

---

## [3.11.0] - 2026-03-14

### Integrated Math II Curriculum Integration

#### Added
- **New Course: Integrated Math II** — Complete 6-unit high school integrated mathematics course combining geometry and algebra content from Illustrative Mathematics IM-2 curriculum materials
- **9 new problem generators** covering IM-2 content:
  - `generateTriangleInequality` — Triangle inequality theorem problems (Unit 1)
  - `generateSpecialRightTriangle` — 45-45-90 and 30-60-90 triangle calculations (Unit 3)
  - `generateDilation` — Scale factor and dilation problems (Unit 2)
  - `generateQuadraticExpand` — Expand factored form to standard form (Unit 4)
  - `generateQuadraticFactorSimple` — Factor simple quadratics x² + bx + c (Unit 5)
  - `generateSolveByFactoring` — Solve quadratics using factoring and zero product property (Unit 5)
  - `generateRationalExponent` — Evaluate expressions with rational exponents a^(m/n) (Unit 6)
  - `generateComplexAddSubtract` — Add and subtract complex numbers in a + bi form (Unit 6)
  - `generateInverseTrig` — Find angles using inverse trigonometric functions (Unit 3)
- **6 new reference sheets** in `referenceData.js`:
  - **"Triangle Properties"** — Triangle inequality, angle sum, congruence theorems, similarity theorems
  - **"Similarity & Dilations"** — Scale factors, similar figures, AA/SAS/SSS similarity
  - **"Right Triangle Trigonometry"** — SOH-CAH-TOA, special right triangles, inverse trig, Pythagorean theorem
  - **"Quadratic Functions"** — Standard/factored/vertex forms, axis of symmetry, parabola properties
  - **"Quadratic Equations & Solving"** — Quadratic formula, discriminant, factoring, completing the square
  - **"Complex Numbers"** — Imaginary unit i, complex arithmetic, conjugates, rational exponents
- **Enhanced fuzzy matching** in `getReferencesForProblem()` — IM-2 specific routing logic for all 6 units
- **curriculumStructure.json** — Added "Integrated Math II" with 6 units matching IM-2 booklet structure
- **manualUnitMappings** — Complete subtopic mappings for all 6 IM-2 units (27 subtopics total)

#### Updated
- **ROADMAP.md** — Added Integrated Math II curriculum section with all 6 units documented
- **DEVELOPMENT.md** — Added IM-2 to Integrated Curriculum section with unit-by-unit breakdown
- **curriculum/IM-2 Curriculum/** — Source materials organized in 6 unit folders with section booklets and review materials

#### Technical
- Build verified: `npm run build` passes with zero errors
- All new generators follow existing patterns (randomInt, randomChoice, consistent return shape)
- Reference data integration maintains backward compatibility with existing courses

---

## [3.10.4] - 2026-03-08

### Bug Fixes & Scatter Plot Visualization

#### Fixed
- **Negative Exponent Parsing**: Fixed an issue in `colorCoder.jsx` where negative exponents (e.g. `5^-4` or `x^(-3)`) were parsed incorrectly, resulting in normal-sized negative signs instead of superscripted typography.
- **Session Setup Flicker**: Fixed a race condition in `App.jsx` where the Session Setup modal would flash back onto the screen momentarily while "Magic Start" AI was generating the first problem.
- **Curriculum UI Alignment**: Permanently removed the unused "Browse Topics" manual menu from `SessionSetupModal.jsx` and updated documentation to explicitly enforce that curriculum access must flow exclusively through "Magic Start" intent parsing.
- **Linear Relationship Generation**: Fixed an issue in `geminiService.js` where requesting "slope" topics would generate word problems with `?` as the initial equation rather than verifiable math expressions.

#### Added
- **Interactive Scatter Plots**: Problem Generation now supports native Recharts `<ScatterChart>` visualization. Problems testing Grade 8 Unit 6 (Data & Associations) will now render a responsive, interactive purple scatter plot (with tooltips/axes) above the data table in the problem stem.

---

## [3.10.3] - 2026-03-08

### Technical Debt Cleanup

#### Removed
- **`src/utils/debug.js`** — Orphaned logging wrapper created in v3.4.0, superseded by `logger.js` in v3.5.0, and never imported anywhere. Deleted.
- **`src/utils/progressTracker.js`** — Accumulated per-problem stats (completedAt, stepCount, attempts) into `localStorage` at 4 call sites in `useSolverState.js`, but the stored data was never read back, never displayed in the UI, and there was no consumer (the Teacher Dashboard it was built for remains a longer-term item). Removed the file and all 4 `updateProgress()` call sites to stop accumulating data silently.

#### Changed
- **Zero raw `console.*` calls in production** — Routed all `console.error`, `console.warn`, and `console.log` calls across 20+ files through the existing `logger` utility (`src/utils/logger.js`). `logger.error` still always fires (needed for debugging real errors); `logger.log` and `logger.warn` are suppressed in production builds. Affected files: `useSolverState.js`, `sessionStorage.js`, `useAudioRecorder.js`, `heicConverter.js`, `ocrService.js`, `geminiService.js`, `geminiThinkOutLoud.js`, `geminiTutor.js`, `geminiProxy.js`, `equationSolver.js`, `hintSystem.js`, `intentParser.js`, `operationParser.js`, `ttsService.js`, `SessionManager.js`, `CleanupMode.jsx`, `GridMode.jsx`, `SessionSetupModal.jsx`, `CustomProblemModal.jsx`, `TutorModal.jsx`, `SolveModal.jsx`, `DrawSolveModal.jsx`, `WebcamCapture.jsx`, `ThinkOutLoud.jsx`, `ErrorBoundary.jsx`, `ReloadPrompt.jsx`.

#### Technical
- Build verified: `npm run build` passes in ~3.6s with zero errors
- Tests verified: 16/16 tests pass

---

## [3.10.2] - 2026-03-08


### Curriculum Integration: Grade 8 Units 3–6

#### Added
- **10 new problem generators** covering Grade 8 curriculum Units 3–6 (IM360 booklets):
  - **Unit 3 – Linear Relationships**: `generateSlopeIntercept` (y = mx + b evaluation), `generateEquationFromPoints` (slope from two points), `generateHorizVertLine` (slopes/equations of horizontal and vertical lines)
  - **Unit 4 – Linear Equations & Systems**: `generateLinearEquationSolve` (multi-step equations with variables on both sides), `generateEquationSolutionCount` (one solution, no solution, or infinitely many solutions with 3 variants)
  - **Unit 5 – Functions and Volume**: `generateFunctionDefinition` (conceptual "Is It a Function?" word problems), `generateConeVolume` (V = 1/3 πr²h with real-world context)
  - **Unit 6 – Associations in Data**: `generateScatterPlotInterpret` (describe scatter plot associations), `generateTwoWayTable` (read relative frequencies from two-way tables)
- **2 new reference sheets** in `referenceData.js`:
  - **"Linear Relationships"** — slope formula, slope-intercept form, point-slope form, horizontal/vertical line rules
  - **"Functions & Volume"** — function definition/notation, cylinder and cone volume formulas, V(cone) = 1/3 V(cylinder) relationship
- **Expanded `manualUnitMappings`** in `problemGenerator.js` — Units 3, 4, 5, 6 now have 4–6 lesson-specific subtopics each (up from 1–2 generic entries)
- **8 new unit tests** in `problemGenerator.test.js` covering all new subtopics

#### Changed
- **`generateProblem()` dispatcher** — Grade 8 block reorganized with explicit keyword routing for all new subtopics before broad fallbacks
- **`getReferencesForProblem()` fuzzy router** — now routes slope/intercept subtopics to "Linear Relationships" sheet and function/volume subtopics to "Functions & Volume" sheet
- **Gemini `generateMathProblem` prompt** — extended with explicit guidelines for linear relationships, linear equations/systems, functions, volume (cones/cylinders), and data/associations topics so Magic Start generates correct problems when a student types topics like "slope", "cone volume", or "scatter plot"

---

## [3.10.1] - 2026-02-25


### Think Out Loud Mode Enhancements

#### Added
- **Multi-Problem Sessions**: Students can now tackle multiple problems in a single Think Out Loud session. A tabbed interface appears when managing multiple problems, allowing students to switch between transcripts.
- **PDF Export**: Added a "Save as PDF" button (`jsPDF`) that nicely formats and paginates the entire session's problems and transcripts.
- **Session-Wide TXT Export**: "Save as TXT" now correctly aggregates all problems completed in the session into a single cleanly formatted document.
- **Cumulative Worksheet View**: The previously transcribed text to the current problem is shown beneath the inputs during the "Recording" and "Problem Context" phases for easy reference.

#### Changed
- **Prompt Hardened**: Improved the `geminiThinkOutLoud` prompt to strictly forbid conversational filler (like "Here's what you said") so the output starts directly with the math reasoning.
- **UI Tweaks**: Replaced the static "Here's what you said" header and adjusted CSS to gracefully handle dynamic layout shifts and wide tab structures.

---

## [3.10.0] - 2026-02-25

### Think Out Loud Mode, Dysgraphia Explainer, and Tutor Fix

#### Added
- **Mode 4: Think Out Loud** — A new voice scratchpad for externalizing mathematical reasoning without writing. Full flow: optional problem context → voice recording → AI organizes raw transcript → editable result → copy/save as `.txt`. The AI cleans and structures the transcript without solving the problem.
  - `src/components/ThinkOutLoud/ThinkOutLoud.jsx` — Multi-phase UI component with pulsing mic animation during recording
  - `src/components/ThinkOutLoud/ThinkOutLoud.css` — Purple-accented styling (`#7c3aed`)
  - `src/services/geminiThinkOutLoud.js` — `organizeThinkOutLoud()` cleans voice transcript/organizes math reasoning, falls back to raw if offline
- **Dysgraphia explainer in About modal** — New "What is dysgraphia?" view accessible from the main About page, covering:
  - Short definition (motor output difficulty, not intelligence)
  - How dysgraphia specifically affects math
  - Common misconceptions (lazy, vision problem, will grow out of it, bad at math)
  - How each of the four modes addresses a specific barrier
  - External resource links: IDA Fact Sheet, Understood.org, NCLD

#### Changed
- **ModeSelector layout**: Three-column card grid changed to **2×2 grid** to accommodate the fourth mode card. Mobile breakpoint lowered to 540px.
- **AI Tutor — no-answer policy tightened**: Removed the escape clause allowing the tutor to reveal the answer when "completely stuck." The tutor now **NEVER** gives the final answer regardless of what the student says or asks. Deeply stuck students are warmly redirected to bring their work to their teacher.
- **AboutModal**: "Three Modes" section renamed to "Four Modes"; Think Out Loud guide added to the mode guide list.

#### Technical
- All new source files lint-clean with zero eslint errors.
- `activeMode` in `App.jsx` extended: `null | 'cleanup' | 'solver' | 'grid' | 'thinkout'`

---

## [3.9.3] - 2026-02-24


### Curriculum Integration: Grade 8 Unit 7 — Exponents & Scientific Notation

#### Added
- **9 new problem generators** covering all 16 lessons of the IM360 Grade 8 Unit 7 booklet (8.EE.A.1 / 8.EE.A.3 / 8.EE.A.4):
  - `generateExponentProductRule` — product rule: `a^m × a^n = a^(m+n)`
  - `generateExponentQuotientRule` — quotient rule: `a^m / a^n = a^(m-n)`
  - `generateExponentPowerRule` — power of a power: `(a^m)^n = a^(m×n)`
  - `generateZeroNegativeExponents` — `a^0 = 1`, `a^-n = 1/aⁿ` (three variants: zero, numeric negative, symbolic negative)
  - `generateRationalBaseExponent` — fraction and decimal bases e.g. `(1/2)^3`, `(0.5)^2`
  - `generateCombiningBases` — power of a product: `(a×b)^n = a^n × b^n`
  - `generateSciNotationConvert` — standard ↔ scientific notation conversion (large and small numbers)
  - `generateSciNotationMultDiv` — multiply and divide numbers in scientific notation with normalization
  - `generateSciNotationAddSub` — add and subtract numbers in scientific notation (same exponent)
- **"Exponents & Scientific Notation" reference sheet** in `referenceData.js` with 10 entries covering all exponent laws and scientific notation rules. Auto-displayed when solving any Unit 7 problem.
- **Grade 8 Unit 7 subtopic mapping** expanded from 2 generic entries to 9 lesson-specific subtopics in `problemGenerator.js`.

#### Changed
- **Gemini `generateMathProblem` prompt** extended with explicit guidelines for exponent law problems (product/quotient/power rules, zero/negative exponents, rational bases, combining bases) and scientific notation problems (conversion, operations, real-world context). Ensures "Magic Start" with exponent/scientific-notation queries generates appropriate, curriculum-aligned problems.
- **`getReferencesForProblem` fuzzy router** updated to match any Unit 7 subtopic keyword to the new reference sheet.

#### Technical
- Removed thin stubs `generateExponents()` and `generateScientificNotation()` (previously only covered one problem format each).
- Grade 8 router in `generateProblem()` now has specific keyword matches for all 9 new subtopics before broad fallbacks.
- Build verified: `npm run build` passes with zero errors.

---

## [3.9.2] - 2026-02-22

### Bug Fixes

#### Fixed
- **"New Problem" Button Crash**: Fixed a bug where clicking the "New Problem" button crashed the app by throwing an error (`null` was passed to `loadProblem` but not handled).
- **"x squared" Formatting**: Fixed a bug where voice and text entry of "x squared" and "x cubed" resulted in extraneous spaces (e.g. `x 2 + 3 x` or `x ^2`) that were not color-coded properly. `colorCoder.js` and `operationParser.js` now handle spacing for exponent operations to render `x^2` correctly.

---

## [3.9.1] - 2026-02-22

### Technical Debt Refactor: State Management & Code Deduplication

#### Changed
- **App.jsx refactor (1264 → 429 lines, 66% reduction)**: Extracted all solver-specific state and handlers into a custom `useSolverState` hook (`src/utils/useSolverState.js`). App.jsx is now a thin render shell that manages app-level state (activeMode, visualSettings) and passes solver state down to components. This separation of concerns makes the codebase significantly easier to read, test, and maintain.
- **Command parsing deduplication**: Created `src/utils/commandParser.js` as a single source of truth for text-to-operation regex parsing. Both App.jsx (CommandBar) and StepsDisplay.jsx (inline input) now import `parseCommandToOperation()` instead of maintaining duplicate regex patterns. Eliminated ~90 lines of duplicate code in StepsDisplay.jsx.

#### Added
- **`src/utils/useSolverState.js` (666 lines)**: Custom React hook encapsulating all solver logic:
  - Problem queue, steps, undo/redo, session management
  - Voice/text command handling, explicit solve, draw solve
  - Session persistence and resume functionality
  - All UI visibility state (modals, panels)
  - Clean API: ~40 exported properties/handlers
  - Accepts dependencies via options: `{ toast, isOnline, isRecording, startRecording, stopRecording }`
- **`src/utils/commandParser.js` (62 lines)**: Shared command parsing utility:
  - Regex patterns for "divide by X", "add X", "simplify", etc.
  - Returns `{ opId, opValue }` or `null` for consistent handling
  - Used by both CommandBar and StepsDisplay inline input

#### Technical
- **State architecture**: App-level state (modes, settings) separated from solver-specific state (problems, steps, sessions)
- **DRY principle**: Single location to update command parsing or solver behavior
- **Testability**: Solver logic isolated in hook, easier to unit test independently
- **Build verified**: Production build succeeds with no errors

#### Benefits
- Improved maintainability: Single source of truth for solver logic
- Better separation of concerns: App vs solver state clearly delineated
- Easier onboarding: Reduced cognitive load reading App.jsx
- Reduced duplication: No more parallel regex patterns across files

---

## [3.9.0] - 2026-02-22

### Sprint Bug Fixes & Voice Command Pipeline Refactor

#### Fixed
- **Toast transparency**: `Toast.css` was using undefined CSS variables (`--bg`, `--text`). Changed to `--bg-primary` / `--text-primary` with hard fallbacks so toasts always render with a solid background.
- **Contradictory voice toasts**: The "I heard: ..." confirmation toast now uses `toast.info` (blue, 2s auto-dismiss) instead of `toast.success` so it doesn't visually clash with a subsequent error toast when an operation fails.
- **Draw to Solve — no visible exit**: The X close button was styled with a near-invisible `var(--text-tertiary)` color. Replaced with a pill-shaped "✕ Close" button with a border and label.
- **Resume Session button clipped**: Added `max-height: 90vh; overflow-y: auto` to `ResumeSessionModal` so the "Resume Session" primary button is never pushed off-screen on small viewports.
- **Clean Up photo button (desktop)**: Was opening the webcam UI without testing camera permission — failing silently if denied. Now performs a real `getUserMedia` permission check and gracefully falls back to the `<input capture>` file picker if camera access is denied or unavailable.
- **Voice commands not reaching Gemini**: The regex pre-parser in `handleCommand` was intercepting voice commands (e.g. "subtract 5 from both sides"), routing them to the local mathjs engine, and dead-ending with an error toast when that engine failed. Gemini was never reached. Fixed with a two-tier fallback pipeline.

#### Changed
- **Voice command pipeline — two-tier fallback**: `handleCommand` now separates intent-matching from execution. Regex-matched operations attempt the local mathjs engine first (Tier 1); if that throws, the full command text automatically falls through to Gemini `executeMathStep` (Tier 2). This restores the intended architecture where the local engine is a fast path and Gemini is the reliable fallback.
- **`handleManualOperation` return value**: Now returns `true` on success and `false` on failure. Accepts an optional `showErrorToast` parameter (default `true`). When called from `handleCommand`, `showErrorToast=false` suppresses the toast so failures silently trigger the Gemini retry. Button-click calls are unchanged.

#### Added
- **Tutor modal surfaced**: `TutorModal` component was fully implemented but never connected to the UI. Added a "Tutor" button (with `GraduationCap` icon) to the solver mode header, between "Ref" and "Home". Opens the AI Math Tutor with full context (current problem, steps, current equation).

---

## [3.8.0] - 2026-02-21

### Voice Command Architecture Refactor

#### Changed
- **Voice command pipeline unified with text commands**: Voice commands now use the same execution pipeline as text input. After transcription via `transcribeAudio()`, the text is passed directly to `handleCommand()` which performs regex parsing first, then falls back to Gemini's `executeMathStep()` for natural language interpretation. This eliminates the `VALID_OPERATIONS` bottleneck that prevented strategic intents like "set the equation equal to zero" from working via voice.
- **Non-blocking transcript feedback**: Voice commands now show a success toast with "I heard: {transcript}" instead of a confirmation modal. Incorrect commands can be undone with the existing Undo button (Ctrl+Z).
- **Removed voice confirmation modal**: `VoiceConfirmationModal` component and `pendingVoiceCommand` state removed as voice now executes immediately like text input.

#### Technical
- **Deprecated functions**: `parseVoiceCommand()` and `parseTextIntent()` in `operationParser.js` marked as deprecated with documentation explaining the new architecture. Only `transcribeAudio()` is now exported.
- **Import cleanup**: `App.jsx` now imports `transcribeAudio` instead of `parseVoiceCommand`.
- **Documentation updates**: `CLAUDE.md` updated with voice architecture explanation and expanded pre-commit checklist. `TESTING.md` updated with comprehensive voice command test cases including strategic intents.

#### Benefits
- Voice and text input now have identical capabilities
- Strategic/high-level math intents ("set equal to zero", "move x to the left") work via voice
- No need to maintain `VALID_OPERATIONS` for voice commands
- Simpler code path: one command handler instead of two parallel systems
- Natural undo workflow instead of blocking confirmation modals

---

## [3.7.0] - 2026-02-21

### Security, Accessibility, UX, and Inequality Support

#### Added
- **Content Security Policy headers**: Added comprehensive CSP headers in `vercel.json` to prevent XSS attacks. Includes X-Content-Type-Options, X-Frame-Options, X-XSS-Protection, and Referrer-Policy headers.
- **Print-friendly CSS**: Added `@media print` styles for optimized browser printing. Hides navigation elements, removes backgrounds, optimizes text sizing, and preserves math color coding for printed documents.
- **Scratch space between steps**: New optional setting in SettingsModal allows students to show intermediate work without creating formal steps. Scratch spaces are editable, appear in UI with amber accent styling, and render in PDF exports as lined boxes.
- **Step answer reveal policy**: Documented comprehensive guidelines in `PLAYBOOK.md` Section 9. Defines when to show principal roots vs all solutions, exact vs approximate forms, and how much detail to reveal per operation type.
- **Inequality support (basic)**: Added support for `<`, `>`, `<=`, `>=` operators in equation solving. New operations `multiply_by_negative` and `divide_by_negative` automatically flip inequality signs. New "Inequalities" category in OperationPanel.

#### Changed
- **IMPROVEMENTS.md cleanup**: Removed items not aligned with project direction (teacher dashboard, collaborative mode, problem bank, progress tracking, localization, animated transitions, graph mode enhancement). Reorganized remaining items by current priority.
- **SessionManager PDF generation**: Now accepts optional `visualSettings` parameter to render scratch boxes when enabled.
- **StepsDisplay component**: Accepts `visualSettings` prop to conditionally render scratch space areas.
- **Equation parsing**: `equationSolver.js` now parses inequality operators separately from equation sides. Helper functions `parseEquation()`, `buildEquation()`, and `flipOperator()` handle inequality logic.
- **Operation Panel**: Added "Inequalities" category with sign-flipping operations.

---

## [3.6.0] - 2026-02-21

### Quality-of-Life Improvements: Offline Mode, Session Persistence, and Sequential Hints

#### Added
- **Offline mode indicator**: Banner appears when internet is lost, clearly showing which features remain available. AI-dependent features (voice, image OCR, problem generation) are gracefully disabled with helpful tooltips.
- **Session persistence**: Solver sessions auto-save to localStorage every 2 seconds. When reopening the app, users can resume their previous session or start fresh.
- **Sequential hint system**: Hints now progressively build from gentle nudges to detailed instructions across 4 levels. Each "Get Hint" request provides more specific guidance.
- **Resume session modal**: Clean UI for resuming saved sessions with progress summary (problems completed, current problem, steps taken).

#### Changed
- **Transcription window enlarged**: Voice input transcripts now display in a larger, more readable window (12rem max-height vs 5rem) with improved visual styling.
- **Hint progression**: TutorModal now uses structured hints first before falling back to AI tutor for non-hint questions.
- **Offline detection**: CommandBar, SessionSetupModal, CleanupMode, and GridMode all respond to online/offline status changes.

#### Technical
- **PDF generator cleanup**: Removed legacy unused functions (`generateSolutionPDF`, `generateBlankGridPDF`, `generateSessionPDF` from pdfGenerator.js). File reduced from 507 to 256 lines.
- **Session utilities**: New `sessionStorage.js` for managing persistent sessions and `useSessionPersistence` hook for auto-save.
- **Hint system**: New `hintSystem.js` service provides deterministic, progressive hint generation based on equation analysis.

---

## [3.5.0] - 2026-02-21

### Major UX Improvements: Webcam, Toast Notifications, and Keyboard Shortcuts

#### Added
- **Desktop webcam capture**: "Take Photo" button now opens webcam preview modal on desktop with camera flip and capture controls. Automatically falls back to file input on mobile or when webcam is unavailable.
- **Toast notification system**: All `alert()` calls replaced with non-blocking toast notifications (success, error, warning, info). Toasts auto-dismiss and can be manually closed.
- **Keyboard shortcuts**:
  - `Ctrl+Z`: Undo last step
  - `Ctrl+Y` / `Ctrl+Shift+Z`: Redo step
  - `Ctrl+S`: Open settings
  - `Ctrl+N`: Next problem
  - `Ctrl+P`: Previous problem
- **Image rotation editor**: ImageEditor component for rotating uploaded images before processing (ready for integration).
- **Error recovery in Cleanup Mode**: When OCR fails, users can now manually type their work instead of restarting the upload process.
- **Logger utility** (`src/utils/logger.js`): Development-only logging wrapper that suppresses console output in production.

#### Changed
- **File size validation expanded**: 20MB limit now enforced across all upload points (SessionSetup, CleanupMode, GridMode, CustomProblemModal).
- **WebcamCapture component**: Reusable component integrated into SessionSetup, CleanupMode, GridMode, and CustomProblemModal.

---

## [3.4.0] - 2026-02-21

### Voice Pipeline, Clean My Work Enhancements, and Quality-of-Life Fixes

#### Added
- **AI-assisted correction in Clean My Work**: Highlight any text in the cleaned output → "Fix selected text" toolbar appears → type or speak a correction → Gemini replaces only the selected range. Existing mic-at-cursor behaviour is preserved when no text is selected.
- **Two-column Cleanup PDF**: Export PDF now uses landscape A4 with the original student image on the left (45%) and the cleaned text on the right (55%). Falls back to full-width text if no image is available.
- **Redo functionality**: Redo button (`↻`) added to the action bar alongside the existing Undo button. Undo pushes to a redo stack; any new operation clears it.
- **File size validation**: Files over 20 MB are rejected at upload in both Clean My Work and Session Setup with a clear inline error message.
- **`src/utils/debug.js`**: Gated logging utility (`log`, `warn`, `err`) — all output is suppressed in production builds.

#### Changed
- **Two-stage voice pipeline** (`operationParser.js` rewritten): Stage 1 (`transcribeAudio`) converts spoken audio to text with deterministic JavaScript math-symbol normalisation (`normalizeMathSpeech`) applied after Gemini transcription — guaranteeing "equals" → `=`, "squared" → `^2`, number words → digits, etc. Stage 2 (`parseTextIntent`) matches plain text semantically against `VALID_OPERATIONS` exported from `equationSolver.js`. Adding a new operation to `equationSolver.js` automatically makes it recognisable by voice.
- **Transcript display** (`StepsDisplay.css`): `.step-transcript` is now taller, scrollable, and has a left-border stripe for readability.
- **Correction toolbar labels**: "Speak / Stop", "Fix it / Fixing…", "Cancel" text labels added to icon-only buttons.
- **Selected text preview**: Correction bar now shows the full selected text (no truncation) in an amber scrollable block.

#### Fixed
- **Operation picker z-index**: `.operation-panel-overlay` z-index raised from 100 → 1100, fixing the picker being hidden behind the action bar.
- **Square root / factor via voice**: Both now handled by the two-stage pipeline without prompt patching.
- **Equation transcription ("equals zero")**: `normalizeMathSpeech()` post-processing guarantees symbol conversion regardless of Gemini's instruction-following.

---



### Camera Capture, Document Titles, and Export Options

#### Added
- **Camera capture button**: All upload areas (Cleanup, Solver, Grid) now have a dedicated "Take Photo" button that opens the device camera directly on mobile/iPad. Uses `capture="environment"` for rear camera.
- **Export Options modal**: Shared modal prompts for student name and topic/title before any PDF export. Replaces the inline session summary form.
- **Document titles in PDFs**: All generated PDFs (cleanup, grid paper, worksheets, session reports) now display a topic/title in headers alongside student name and date.
- **Topic field in Completion modal**: Session completion flow now includes a topic/title input for the session report.
- **TESTING.md**: Comprehensive site walkthrough checklist covering all modes, platforms, and edge cases.
- **IMPROVEMENTS.md**: Organized list of improvement ideas by priority, including technical debt items.

#### Changed
- **Session summary modal**: Replaced the inline name-only form with the shared ExportOptionsModal (adds topic field).
- **PDF headers**: Grid paper and worksheet PDFs show topic centered between student name and date fields.

---

## [3.2.1] - 2026-02-16

### Bug Fixes

#### Fixed
- **Magic Start misclassification**: Topic descriptions like "algebra word problems" were being treated as math expressions. Fixed regex to require actual math characters (digits, operators, parentheses).
- **Fallback problem text**: Removed "Could not connect to AI" from fallback problem display.
- **HEIC conversion reliability**: Created shared `heicConverter.js` with native-first strategy (browser Image+Canvas, then heic2any fallback).
- **Send button invisible**: CommandBar.css used undefined CSS variables. Mapped to actual design system variables.
- **Solved indicator hidden**: Added bottom padding to steps display for action bar clearance.
- **X button in setup modal**: Fixed useEffect re-opening modal immediately. Changed from oval circle to rounded rectangle with lucide X icon.
- **Duplicate keys warning**: Removed duplicate `executeCommand` and `undo` in ProblemContext.jsx Provider value.
- **Step editing**: Added click-to-edit for equations and descriptions in StepsDisplay with pencil icon, inline input, save/cancel.
- **Solution indicator**: Redesigned to neutral blue/blurple style instead of success green.

---

## [3.2.0] - 2026-02-16

### Bug Fixes, Visual Settings, and Click-to-Select Equation Interaction

#### Fixed
- **Voice/text commands**: "combine like terms", "distribute", "simplify", "factor", and natural language operations ("add 5", "divide by 2") now execute locally instead of being sent to Gemini. Restores fast, reliable command execution.
- **Session PDF report**: All problems in a multi-problem session now appear in the report (solved, in progress, and skipped). Previously only explicitly solved problems were included.
- **Dyslexia font**: OpenDyslexic was never loading (CDN URL returned 404). Now self-hosted via `@fontsource/opendyslexic`.
- **Grid/dots background**: Background patterns now show through the steps area instead of being covered by opaque child backgrounds.
- **HEIC detection**: Broadened detection to handle uppercase `.HEIC` extensions and browsers that report empty MIME type for HEIC files.
- **Word problems**: AI no longer pre-generates the equation for word problems. Students must set up the equation themselves as a first step.

#### Changed
- **Click-to-select equations**: Replaced drag-and-drop equation blocks with tap/click interaction. Tap a term to see contextual actions (move to other side, combine like terms, factor, distribute). More reliable on touch devices.
- **Session PDF badges**: Shows "SOLVED", "IN PROGRESS", or "NOT STARTED" for each problem in the session report.

---

## [3.1.0] - 2026-02-16

### HEIC Support, Speech-to-Text, Word Problems, and Content Playbook

#### Added
- **HEIC Image Support**: iPhone HEIC photos are auto-converted to JPEG on upload in all modes (Cleanup, Solver, Grid). Uses `heic2any` with dynamic import for on-demand loading.
- **Speech-to-Text in Cleanup Mode**: Mic button in the review phase lets students dictate corrections to OCR'd text, inserting at cursor position.
- **Word Problem Support**: Full narrative word problems are preserved and displayed with styled text blocks instead of being stripped to bare equations.
- **Operation Type Labels**: Problems show context-appropriate labels ("Solve:", "Simplify:", "Evaluate:", "Determine:", "Factor:") instead of generic "Current Problem:".
- **Visual Content in Problem Stems**: Problems can include tables, diagrams, and images that persist through all solving steps via `problem.visualContent` array.
- **PLAYBOOK.md**: Step-by-step checklists for adding new problem types, input formats, answer types, and curriculum content.
- **Curriculum Upload Directory**: `curriculum/` directory for placing curricular materials for AI analysis and integration.

#### Improved
- **Gemini OCR Prompt**: More robust handwriting interpretation with mixed content support, ambiguous symbol resolution, and `[unclear]` markers.
- **Problem Classification Prompt**: Recognizes word problems, simplification, evaluation, and determination operations.
- **Problem Generation Prompt**: Generates varied problem types with visual content (tables, diagrams) when appropriate.
- **Step Execution Prompt**: Handles simplification, evaluation, and word problem context.
- **OCR Extraction Prompt**: Preserves full word problem text and operation instructions.
- **Solution Verification**: Non-solve operations use AI verification instead of requiring equation substitution.

---

## [3.0.0] - 2026-02-15

### Three-Mode Architecture

#### Added
- **Mode Selector Landing Page**: Card-based home screen for choosing between three modes
- **Student Name Input**: Captured on landing page, persisted to localStorage, used across all PDF outputs
- **Mode 1 - Clean Up My Work**: Upload handwritten work photos, AI cleanup via Gemini vision, side-by-side review with editable text, copy/PDF export
- **Mode 3 - Grid Paper**: Generate printable grid/dot paper (A4/A3, boxes/dots, 5/8/12mm cells), worksheet maker from uploaded problem sets
- **About Page User Guides**: Per-mode guides accessible by tapping each mode in the About modal
- **Beta Notice**: Perpetual beta badge with contact and Ko-fi support links
- **Session Report 2-Column Layout**: Compact A4 PDF with problems in a 2-column grid
- **Dyslexia Font CSS**: Proper override for OpenDyslexic across all elements
- **Syntax Highlighting Toggle**: Disable/enable math color coding
- **Settings Modal**: Click-outside-to-close, overlay dismiss, and "Done" button

#### Fixed
- **Distribute Operation**: Now uses `math.rationalize()` to properly expand products
- **Session PDF Download**: Fixed argument order mismatch in `generateSessionPDF`
- **Multi-Problem Navigation**: Fixed duplicate `handleNextProblem` overwriting the queue-aware version
- **Previous Button**: Works for any visited problem, not just solved ones
- **Mark Solved Button**: Properly saves problem to session and shows completion modal
- **Finish Session Button**: Saves current work before showing session summary
- **Upload Image Button**: Opens problem editor instead of broken session setup
- **Loading Indicator**: Shows "Loading problems..." during multi-problem extraction
- **Visual Settings Modal**: All controls now functional (font, spacing, background, syntax highlighting)

#### Changed
- Existing solver is now "Mode 2 - Solve Step-by-Step"
- Logo uses custom `/favicon.png` instead of Sparkles SVG icon
- Removed Grid and Ask Tutor buttons from solver header
- Removed individual problem PDF download button from solved state
- About modal reorganized with clickable mode guide links

---

## [2.1.0] - 2026-02-15

### The "Stepwise Solver" Update

#### Added
- **Multi-Problem Sessions**: Queue system, navigation controls, auto-advance
- **Manual Completion Flow**: No forced modals, explicit "Mark as Solved" button
- **Unified Action Bar**: Glassmorphic command bar with operations panel
- **Loading States**: Clear feedback during AI processing

#### Improved
- **Context-Based State**: Migrated to `ProblemContext` for reliable state management
- **Gemini 2.0 Flash**: Standardized on Google's latest model
- **UI Polish**: Full-width buttons, clean workspace, `queueRef` for reliable navigation

#### Fixed
- **Next Problem Button**: Fixed stale closure issue in queues
- **"Loading..." Hang**: Resolved equation state passing issue
- **Modal Logic**: Fixed premature "Session Complete" modal
