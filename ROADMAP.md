# DysgraphiMath Roadmap

## Current Capabilities

### Core Architecture
- **Four-Mode Landing Page**: Students choose between Clean Up, Solve, Grid Paper, or Think Out Loud modes from a 2×2 card grid on the home screen
- **Student Name**: Captured once on landing page, persisted to localStorage, used across all PDF outputs
- **Dark Mode**: System-wide toggle available on every screen
- **PWA**: Installable as an app for distraction-free use on iPad and other devices
- **TypeScript Foundation**: Configured compiler supporting React 19 + Vite, and migrated the core command parser utility (`commandParser.ts`) to strict TypeScript for type-safety
- **Soft Premium Bento Visual Design**: System-wide modern visual aesthetic featuring soft 12px rounded cards, thin borders, elegant ambient glows (amethyst and rose details), high-performance dark/light slate backgrounds, and custom Outfit & Plus Jakarta Sans typography.
- **Vulnerability-Free Dependencies**: Automated security auditing resulting in **0 library vulnerabilities** (down from 19, patching critical, high, and moderate risks).
- **Secure Fallback XSS Rendering**: Secured the KaTeX rendering fallback route via automated HTML escaping.
- **Optional Family Passcode**: With `FAMILY_PASSCODE` set, the AI endpoint only answers devices that have entered it ✓ **v3.20.0**
- **Zero-Exposure Credential Architecture**: Encapsulated Gemini API secrets completely using local Vite middleware dev proxies and secure production serverless functions.
- **Home Navigation & Support Shortcuts**: Bottom bar icons providing direct, user-friendly links to GitHub repositories, Creative Commons license parameters, direct bug reports/feedback (davidknuffke.com/contact), and Coffee support (ko-fi.com/davidknuffke).

### Mode 1: Clean Up My Work
- **Handwriting OCR**: Upload a photo/scan of handwritten work, AI converts to clean digital text
- **HEIC Support**: iPhone photos auto-converted to JPEG for display and processing
- **Side-by-Side Review**: Original image next to editable cleaned text
- **Speech-to-Text Editing**: Mic button for dictating corrections at cursor position
- **Layout Preservation**: Maintains numbering, diagrams (as bracket descriptions), crossed-out work (as strikethrough)
- **Export**: Copy to clipboard or download as PDF with student name and topic
- **Batch PDF Compile**: Compile multiple scanned/uploaded handwriting review sheets into a single-document Landscape PDF containing original photos side-by-side with cleaned text
- **Camera Capture**: Dedicated "Take Photo" button for mobile/iPad camera access

### Mode 2: Solve Step-by-Step
- **Student-Written Lines**: Students type, say or draw their own next line; lines that don't follow are marked for checking ✓ **v3.18.0**
- **Notebook Layout**: Aligned lines, live preview, copy down, math keypad, typeset printing, optional check-when-asked ✓ **v3.19.0**
- **Handwriting and Voice**: What was read or heard is shown before it goes on the page, mistakes included; the pad ignores a resting hand ✓ **v3.20.0**
- **Stepwise Solver**: Local exact-math engine carries out named steps, with AI for phrasings it doesn't know
- **Multi-Modal Input**: Unified Command Bar for Voice, Text, Drawing, and Photo input
- **Multi-Problem Sessions**: Queue management for batch-processing assignments with back/forward navigation
- **Steps Panel**: Categorized clickable math operations (basic, powers/roots, logs/trig, algebra including distribute and expand)
- **Visual Settings**: Dyslexia-friendly font, adjustable line spacing, syntax highlighting toggle, workspace backgrounds (plain/grid/dots)
- **Reference Shelf**: Context-aware formula sheets
- **AI Math Tutor**: Conversational tutor with progressive hints, accessible via "Tutor" button in the solver header
- **Coaching Mode**: "I'm Stuck" guidance without revealing answers
- **Session Reports**: Compact 2-column A4 PDF with all problems, steps, and topic/title headers
- **Step Editing**: Click-to-edit equations and descriptions inline with pencil icon
- **Camera Capture**: Dedicated "Take Photo" button for mobile/iPad camera access in session setup

### Mode 3: Grid Paper
- **Blank Grid/Dot Paper**: A4 or A3, boxes or dots, configurable cell sizes (5/8/12mm), multi-page
- **Worksheet Maker**: Upload a photo or document with problems on it, AI extracts problems, generates one-problem-per-page worksheets with grid work space below
- **Append & Batch Compile**: Upload additional sheets to append extra problems to your active worksheet and export them all as a single, combined PDF document
- **Camera Capture**: Dedicated "Take Photo" button for mobile/iPad camera access
- **Export Options**: Student name and topic/title prompt before PDF generation, shown in document headers

### Tools
- **Desmos Calculator Panel**: Side-by-side panel with Scientific and Graphing calculator options via iframe embed. Available in Clean Up, Solve, and Think Out Loud modes (not Grid Paper). Toggle via "Calc" header button. Calculator type preference persisted to localStorage. Hidden on small screens (<768px).

### Accessibility
- **OpenDyslexic Font**: CDN-loaded, togglable via Visual Settings
- **Line Height Control**: Adjustable via range slider
- **Syntax Highlighting**: Color-coded variables, operators, and functions (togglable)
- **Workspace Backgrounds**: Plain, grid lines, or dot paper
- **High Contrast**: Dark mode with adjusted color palette
- **Beautiful LaTeX Math Typography**: Built-in LaTeX rendering via KaTeX across solver steps, clickable equation tokens, and problem displays
- **Configurable PDF Templates**: Personalize generated worksheet, grid, and session report font family (Helvetica, Courier, Times, and OpenDyslexic for accessibility) and print colors (Blue, Green, Slate, Black) from Settings

---

### Content System
- **Word Problem Support**: Full narrative word problems displayed with styled text blocks and operation framing
- **Operation Types**: Problems labeled with "Solve:", "Simplify:", "Evaluate:", "Determine:", "Factor:" as appropriate
- **Visual Content**: Tables, diagrams, and images in problem stems that persist through solving steps
- **Curriculum Integration**: `curriculum/` directory for uploading materials for AI analysis and integration
- **Content Playbook**: `PLAYBOOK.md` with checklists for adding new problem types, input formats, and answer types
- **Grade 8 Unit 3 (Linear Relationships)**: Slope, slope-intercept form, equation from two points, horizontal/vertical lines. Standards: 8.EE.B.5, 8.EE.B.6.
- **Grade 8 Unit 4 (Linear Equations and Linear Systems)**: Solving linear equations (variables on both sides), one/none/infinite solutions, systems by graphing, substitution, and elimination. Standards: 8.EE.C.7, 8.EE.C.8.
- **Grade 8 Unit 5 (Functions and Volume)**: Function definition (Is It a Function?), function evaluation, linear vs. non-linear, volume of cylinders and cones. Standards: 8.F.A.1, 8.F.A.2, 8.F.B.4, 8.G.C.9.
- **Grade 8 Unit 6 (Associations in Data)**: Scatter plot interpretation, line of best fit, slope of fitted line, two-way tables, bivariate data analysis. Standards: 8.SP.A.1, 8.SP.A.2, 8.SP.A.3, 8.SP.A.4.
- **Grade 8 Unit 7 (Exponents & Scientific Notation)**: Full coverage of all 16 lessons — exponent product/quotient/power rules, zero/negative exponents, rational bases, combining bases, scientific notation conversion, and operations (multiply, divide, add, subtract). Standards: 8.EE.A.1, 8.EE.A.3, 8.EE.A.4.
- **Integrated Math I (IM-1)**: Complete 7-unit Grade 9 course integrating algebra, geometry, and statistics. ✓ **v3.12.0**
  - **Unit 1 (Sequences and Patterns)**: Arithmetic sequences, geometric sequences, linear patterns, sequence notation
  - **Unit 2 (Rigid Transformations and Congruence)**: Translations, rotations, reflections, triangle congruence
  - **Unit 3 (Linear Functions)**: Slope, slope-intercept form, equation from two points, horizontal/vertical lines
  - **Unit 4 (Linear Equations and Systems)**: Multi-step equations, variables on both sides, substitution, elimination
  - **Unit 5 (Coordinate Geometry)**: Distance formula, midpoint formula, transformations on the plane
  - **Unit 6 (Two-Variable Statistics)**: Scatter plots, line of best fit, correlation, bivariate data, two-way tables
  - **Unit 7 (Quadratic Functions)**: Graphing parabolas, vertex form, factoring, solving by factoring, quadratic formula
- **Integrated Math II (IM-2)**: Complete 6-unit Grade 10 course spanning geometry and algebra. ✓ **v3.11.0 / v3.12.0**
  - **Unit 1 (Convincing Arguments)**: Triangle angles, angle relationships, triangle inequality, congruence theorems *(geometric proofs deferred)*
  - **Unit 2 (Similarity)**: Dilations, scale factors, similar triangles, proportional reasoning
  - **Unit 3 (Right Triangle Trigonometry)**: Special right triangles (45-45-90, 30-60-90), SOH-CAH-TOA, inverse trig functions
  - **Unit 4 (Quadratic Functions)**: Form conversions (standard↔vertex), expanding factored form, graphing parabolas
  - **Unit 5 (Quadratic Equations)**: Factoring, solving by factoring, quadratic formula, zero product property
  - **Unit 6 (Complex Numbers)**: Rational exponents, imaginary unit i, complex arithmetic (addition, subtraction, multiplication)


---

### Mode 4: Think Out Loud
- **Voice Brain Dump**: Students speak their mathematical reasoning freely — guesses, attempts, what they're stuck on
- **Problem Context Prompt**: Optional step to state the problem they're working on before recording
- **AI Transcript Cleanup**: Raw transcript is cleaned and organized mathematically without solving the problem, stripping any AI conversational filler
- **Cumulative Workspace**: Prior transcripts remain visible while working on new problems or making additions
- **Multi-Problem Sessions**: Session tabs allow students to queue up multiple problems in one sitting and review past transcripts
- **Editable Transcript**: Students can review and edit the organized output
- **Export Options**: Copy to clipboard, or save compiled transcripts as a `.txt` or `.pdf` file to share with teacher
- **Dysgraphia explainer in About modal**: "What is dysgraphia?" view with short definition, math-specific impact, common misconceptions, how each mode helps, and external resource links (IDA, Understood.org, NCLD)

---

## Upcoming Features

### High Priority
- **[Cleanup] Unreachable code**: `problemGenerator.js` courses and unused components (now including `CompletionModal`)

### Medium Priority
- **[Feature] Step setup via voice**: "I want to set up my solution… 1st I want to do X" — deferred, needs new session state model
- **[Feature] Additional curriculum units**: Add remaining Grade 8 units and other grade-level courses as curriculum PDFs are provided

### Longer Term
- **Teacher Dashboard**: View student progress and session reports (note: `progressTracker.js` was removed in v3.10.3; will need a fresh implementation when this feature is built)
- **Collaborative Mode**: Share workspace state between student and teacher in real time
