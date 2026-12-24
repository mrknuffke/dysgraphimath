# DysgraphiMath Development Notes

## Technology Stack
- **Framework:** React 19 + Vite
- **Styling:** Vanilla CSS with CSS custom properties (design system via `index.css`)
- **PDF Generation:** `jspdf`
- **Math Engine:** `src/math` (in-house, exact fractions, no dependencies)
- **Icons:** `lucide-react`
- **PWA:** `vite-plugin-pwa` (manifest + service worker generation)
- **Accessibility:** OpenDyslexic font (CDN for web viewport, offline base64 TrueType fonts for printed/saved PDFs), configurable backgrounds, syntax highlighting toggle
- **AI:** Google Gemini Flash (model set in `api/_gemini.js`) via `@google/generative-ai`
- **Image Conversion:** `heic2any` (dynamic import, HEIC to JPEG conversion for iPhone photos)
- **TypeScript:** Supported gradually (configured compiler via `tsconfig.json`) to allow progressive type safety across services and utilities

## Soft Premium Bento Design System
The visual identity of DysgraphiMath is built on the principles of a **Soft Premium Bento** card grid system (modeled after the user-friendly layout of SciencePracticeApp but featuring custom slate, amethyst, and rose accents). Key guidelines include:

### 1. Shape Language
- **Soft Curved Bento (12px Radius):** All key buttons, cards, inputs, dialogs, and panels must use a gentle curves system (`border-radius: 12px` or `var(--radius-card)`). Smaller elements (such as checklists, operation keycaps, status tags, and tabs) use `6px` (`var(--radius-sm)`). Soft rounded containers reduce sensory strain and create a highly responsive structure.

### 2. Stroke & Borders
- **Subtle Modern Separators:** Chunky outlines are replaced by a clean `1px solid var(--border-color)` using soft slate dividers, providing perfect contrast without adding visual clutter.

### 3. Tactile Depth & Shadows
- **Elegant Ambient Shadows:** Hard offsets are retired in favor of subtle, modern elevations:
  - Container shadow: `box-shadow: 0 10px 25px -5px rgba(15, 23, 42, 0.04)`
  - Active button: `box-shadow: 0 4px 6px -1px rgba(124, 58, 237, 0.1)`
- **Hover Transitions:** On hover, primary cards lift gently: `transform: translateY(-4px)` with smooth color shifts.

### 4. Typography Binding
- **Headers:** Outfit (modern geometric rounded headline).
- **Body Copy:** Plus Jakarta Sans (sleek, warm, highly readable body copy).
- **Monospace/Math:** JetBrains Mono (technical math variables).

### 5. Curated Color Palette (Premium Slate, Amethyst & Rose)
- **Base Surfaces:** Light mode `#f8fafc` soft slate grey; Dark mode `#090e1a` midnight blue-slate. Faint radial dot grids are used to anchor math focus.
- **Amethyst Violet (#7c3aed):** Used for primary solver triggers, active toggle highlights, and formula badges.
- **Sunset Coral Rose (#f43f5e):** Used for worked problem highlights, live voice transcripts, and math step highlights.
- **Warm Amber (#f59e0b):** Used for the grid worksheet maker actions and warning prompts.

## AI Service Configuration
This project uses Google's Gemini models via the `@google/generative-ai` SDK.

### Current Model Usage
The model is chosen on the server in `api/_gemini.js`, never in client code. It defaults to the `gemini-flash-latest` alias, which Google keeps pointed at a current model. Set `GEMINI_MODEL` to pin one. The alias can change behavior or price without a code change, so re-test the AI modes if results shift.

- **Math Solver (`src/services/geminiService.js`):**
  - Core engine for `executeMathStep`, `generateMathProblem`, and `cleanupHandwriting`.
- **Speech (`src/services/speech.js`):**
  - Used for Audio Transcription (Solver voice, CleanupMode dictation, TutorModal voice, ThinkOutLoud recording).
- **Tutor (`src/services/geminiTutor.js`):**
  - Conversational tutor sidebar.
  - **POLICY:** NEVER reveals the final answer. Redirects deeply stuck students to their teacher.
- **Think Out Loud (`src/services/geminiThinkOutLoud.js`):**
  - Cleans and organizes raw voice transcripts without solving the math problem.
  - Falls back to raw transcript if AI is unavailable.

### Environment Variables & Secure Proxy Architecture
To protect credentials, DysgraphiMath implements a **zero-exposure key architecture**:
1. **Local Dev Proxy:** During local development (`npm run dev`), the custom Vite plugin `geminiDevProxy` (defined in `vite.config.js`) serves a secure local middleware on `/api/gemini`. It reads the `GEMINI_API_KEY` from your local `.env` file and queries Google APIs. The client browser never receives the key.
2. **Serverless API Proxy:** In production, requests to `/api/gemini` are handled securely by Vercel serverless functions in `api/gemini.js` which inject the variable server-side.

**Passcode and limits (`api/_gemini.js`):** the passcode is off unless `FAMILY_PASSCODE` is set. With one set, every request must carry it (one under 8 letters and numbers is refused as a setup mistake). Ten wrong tries lock an address for ten minutes, and 30 requests a minute is the ceiling. Both counts live in memory, so each running copy of the function keeps its own. They slow down guessing and loops. They don't keep strangers out; only a passcode does.

**Updating packages:** npm 10.9 crashes on this project (`Cannot read properties of null (reading 'edgesOut')`). Use `npx npm@11 update`.

**Size:** Vercel refuses request bodies over 4.5 MB. `prepareFile()` re-encodes every image as an upright JPEG under that, and `useAudioRecorder` records at 32 kbps.

Ensure `.env` contains:
```env
GEMINI_API_KEY=your_api_key_here
# Optional: pin a model instead of using gemini-flash-latest
# GEMINI_MODEL=
# Optional: only answer devices that have entered this
# FAMILY_PASSCODE=
```

## Application Architecture

### Mode System
The app uses a single-page conditional rendering approach (no router):
- `activeMode` state in `App.jsx`: `null` (landing page) | `'cleanup'` | `'solver'` | `'grid'` | `'thinkout'`
- Each mode renders its own header + content area
- `ModeSelector` is the landing page with mode cards in a **2×2 grid** and student name input

### Key State in App.jsx
**App-level state** (managed in App.jsx):
- `activeMode` — current mode or null for landing page
- `visualSettings` — font, line height, syntax highlighting, background style (app-wide)
- `showSettings` / `showAbout` — app-level modal visibility
- `showDesmos` / `desmosType` — Desmos calculator panel visibility and type ('scientific' | 'graphing')

**Solver state** (managed via `useSolverState` hook):
- `currentProblem` / `problemQueue` — solver mode active problem and queue
- `sessionProblems` — accumulated solved problems for PDF report
- `problemHistory` — stack for back-navigation (separate from sessionProblems)
- `studentName` — persisted to localStorage, used across all modes
- `steps` / `redoStack` / `currentEquation` — solver state
- All UI visibility state (showSessionSetup, showCustomProblem, showOperationPanel, etc.)

### State Management Architecture (v3.9.1+)
**Custom Hook Pattern:** Solver-specific state has been extracted into `src/utils/useSolverState.js`, a custom React hook that:
- Encapsulates all solver state and handlers (~40 exported properties)
- Accepts dependencies via options object: `{ toast, isOnline, isRecording, startRecording, stopRecording }`
- Manages session persistence, problem navigation, undo/redo, voice/text commands
- Returns clean API that App.jsx consumes

**Command Parsing:** Shared regex-to-operation parsing logic lives in `src/utils/commandParser.ts`:
- Single source of truth for text commands like "divide by 3", "add 5", "simplify"
- Typed with the `ParsedOperation` interface for static contract reliability
- Used by `handleCommand()` in `useSolverState` for typed and spoken steps
- Returns `{ opId, opValue }` or `null` for consistent handling

### Multi-Problem Queue
Uses a `queueRef` (internal to `useSolverState` hook) to maintain a live reference to `problemQueue` for event handlers, preventing stale closure issues during rapid state updates.

### Problem Navigation
- `openProblems(problems)`: saves the current work, then loads new problems ahead of any still waiting
- `handleNextProblem` / `handlePrevProblem`: move between `problemHistory`, the current problem and `problemQueue`
- `loadProblem` brings back earlier work from `sessionProblems`, so moving around never loses any

## Key Components

### Landing Page
- **`ModeSelector`** — Full-page landing with four mode cards, student name input, About link, dark mode toggle, and a sleek bottom bar containing icons linking to the GitHub repository, Creative Commons 4.0 attribution, bug reports/feedback (davidknuffke.com/contact), and Ko-fi support.

### Mode 1: Clean Up My Work
- **`CleanupMode`** — Three-phase workflow: upload (drag/drop) → processing (Gemini vision) → review (side-by-side editable)
- Uses `cleanupHandwriting()` from `geminiService.js`
- Export via `generateCleanupPDF()` from `pdfGenerator.js`
- Speech-to-text mic button in review phase for dictating corrections
- HEIC image auto-conversion on upload

### Mode 2: Solve Step-by-Step
- **`CommandBar`** — Unified input for text/voice/draw commands
- **`StepsDisplay`** — The notebook page. Lines share grid columns so equals signs align; the newest line is a `SelectableEquation`
- **`OperationPanel`** — All named steps on one screen, from `src/data/operations.js`. Steps with a blank put their `phrase` in the line box
- **`MathKeypad`** — On-screen math keys. Typing rules are in `src/utils/mathInput.js`
- **`PrintSheet`** — Typeset copy of the session, shown only when printing
- **`AppHeader`** — Top bar shared by all modes; labels collapse to icons on narrow screens
- **`ProblemDisplay`** — Problem header with equation display
- **`SessionSetupModal`** — Entry point for all input methods (Magic, Draw, Scan, Type)
- **`SettingsModal`** — Visual accessibility settings (font, spacing, background, syntax highlighting)
- **`ReferencePanel`** — Slide-out formula shelf matched to problem topic
- **`SolveModal`** / **`DrawSolveModal`** — Explicit solve and draw-to-solve interfaces

### Mode 3: Grid Paper
- **`GridMode`** — Two-panel layout: grid paper settings + worksheet maker
- Uses `generateGridPaperPDF()` and `generateWorksheetPDF()` from `pdfGenerator.js`
- Worksheet maker uses `extractEquation()` from OCR service

### Mode 4: Think Out Loud
- **`ThinkOutLoud`** — Multi-phase voice scratchpad: idle → problem context prompt → recording (pulsing mic) → AI processing → editable transcript
- Manages an array of `sessionProblems` to support solving multiple problems in one sitting, with tab navigation between them
- Cumulative transcripts are rendered below inputs during recording to maintain continuity
- Uses `useAudioRecorder()` hook + `transcribeSpeech()` from `speech.js` for STT
- Uses `organizeThinkOutLoud()` from `geminiThinkOutLoud.js` to clean/structure transcript without solving. Instructed strictly to omit filler words.
- Export: clipboard copy, or download compiled transcripts as `.txt` or paginated `.pdf` (via `jsPDF`)
- Accent color: `#7c3aed` (purple) throughout component and ModeSelector card

### Shared
- **`DesmosPanel`** — Side panel embedding Desmos scientific and graphing calculators via iframe. Toggle between types with header buttons. Available in cleanup, solver, and thinkout modes (not grid). Uses side-by-side layout with `content-with-desmos` flex wrapper. Calculator type preference persisted to localStorage.
- **`ExportOptionsModal`** — Name, title and explanation, then print, download the compact report, or start over (Solve mode)
- **`AboutModal`** — About page with per-mode user guides (clickable), dysgraphia explainer view ("What is dysgraphia?" with misconceptions + external links), beta notice, contact/ko-fi links
- **`ErrorBoundary`** — Catches React errors gracefully
- **`ReloadPrompt`** — PWA update notification
- **`WebcamCapture`** — Desktop webcam preview modal with camera flip and capture (v3.5.0)
- **`Toast` / `ToastContainer`** — Non-blocking notification system (v3.5.0)

## Services

### `geminiService.js`
- `generateMathProblem(topic, gradeLevel)` — AI problem generation (equations, word problems, simplification, evaluation)
- `executeMathStep(currentState, command, problemType)` — AI-powered step execution (handles equations, simplification, evaluation)
- `cleanupHandwriting(base64Data, mimeType)` — Full-page handwriting OCR (dysgraphia-aware, mixed content support)

### `src/math` (local math engine)
- `parseLine(text)` reads one line: equations, inequalities, chains (`-3 < x < 5`), alternatives (`x = 2 or x = 3`, `x = ±3`), and "no solution".
- `checkLine(before, after)` returns `ok`, `mismatch` (with a reason) or `unknown`. With one variable it compares full solution sets; with several it compares polynomials up to a constant factor. `unknown` must never be shown as an error.
- `isFinished(start, current, operationType)` compares against the starting line, so an answer built on an earlier mistake doesn't count as solved.
- Limits: trig is only confirmed, never marked wrong (degrees or radians is ambiguous); systems and substitutions come back `unknown`.

### `equationSolver.js`
- `executeOperation(currentEquation, operation)` carries out one named step and changes as little as possible. Subtracting 5 from `3x + 2x + 5` leaves `3x + 2x` for the student to combine.
- Throws `StepError` with a message for the student when the step can't be done.
- `VALID_OPERATIONS` is the canonical list of operations.
- `equationSolver.test.js` checks that no operation changes an equation's solutions. Add new operations to it.

### `speech.js`
- `transcribeSpeech(recording)` returns what was said, with math in symbols. Safari's `audio/mp4` is sent as `audio/m4a`, the name Google lists.
- In Solve the text waits in the line box. Submitting it runs `handleCommand()`.
- `handleCommand()` in `useSolverState` handles voice and text the same way:
  1. A named step, done by the local engine.
  2. The student's own next line, added as written and marked if it doesn't follow.
  3. Gemini's `executeMathStep()`. The result is checked locally and dropped if it doesn't follow from the current line.

### `SessionManager.js`
- `generateSessionPDF(sessionProblems, studentName, topic)` — Compact 2-column A4 session report with optional topic header

### `pdfGenerator.js`
- `generateSolutionPDF` — Single problem PDF
- `generateSessionPDF` — Full session report (legacy, prefer SessionManager)
- `generateCleanupPDF(cleanedText, studentName, topic)` — Cleanup mode export with topic header
- `generateGridPaperPDF({..., topic})` — Blank grid/dot paper with topic header
- `generateWorksheetPDF({..., topic})` — Problem worksheets with grid work space and topic header
- `generateBlankGridPDF` — Simple grid (legacy)

### `geminiTutor.js`
- `getTutorResponse(work, messages, question)` answers a question. `getHint(work, messages)` gives a hint that gets more specific on the same line and starts over on a new one. `work` is `{ problem, steps, currentEquation }`. Both throw `UserError`.
- The prompt includes the student's lines, which ones `checkLine()` marked, and the recent chat.
- **POLICY:** NEVER reveals the final answer. `givesAnswerAway()` checks each reply by substitution and hides it if it states a solution the student hasn't written. It can't catch answers to expressions, such as `5x`; only the prompt covers those.

### `geminiThinkOutLoud.js`
- `organizeThinkOutLoud(rawTranscript, problemContext)` — Cleans a raw voice transcript and organizes mathematical reasoning into readable structure WITHOUT solving the problem. Falls back to raw transcript if AI fails.

## Visual Settings System
Settings stored in `visualSettings` state, applied via `useEffect` on document body:
- `useDyslexicFont` — toggles `.dyslexic-font` class on body
- `lineHeight` — sets body line-height and `--math-line-height` CSS variable
- `syntaxHighlighting` — toggles `.no-syntax` class to disable math color coding
- `backgroundStyle` — applied as `bg-${style}` class on workspace div

## Problem Types and Operations
Problems have a `type` (`equation`, `word`, `visual`, `system_equation`) and an `operationType` (`solve`, `simplify`, `evaluate`, `determine`, `factor`). The `operationType` determines the display label and verification method. See `PLAYBOOK.md` for the full registry and checklists for adding new types.

### Visual Content
Problems can include `visualContent` array with tables, diagrams, and images that persist through all solving steps. These are rendered by `ProblemDisplay.renderStemVisuals()`.

## Contexts and Hooks (v3.5.0)
- **`ToastContext`** — Global toast notification provider. Use `useToast()` hook to access `toast.success()`, `toast.error()`, `toast.warning()`, `toast.info()`.
- **`useKeyboardShortcuts(shortcuts)`** — Register keyboard shortcuts. Takes array of `{ key, ctrl, shift, alt, action }` objects.
- **`useAudioRecorder()`** — Returns `{ isRecording, startRecording, stopRecording }` for voice input.
- **`useDarkMode()`** — Returns `{ isDarkMode, toggleDarkMode }`.

## Utilities
- **`logger.js`** — Logging wrapper used throughout every component, utility, and service file. `logger.error()` always fires in all environments (production errors are always logged). `logger.log()`, `logger.warn()`, and `logger.debug()` are suppressed in production builds (`isDev` gate). **Do not use raw `console.*` calls anywhere in the codebase — use `logger` instead.**
- **`commandParser.ts`** — Shared command-to-operation regex parser. Single source of truth for text commands. Written in TypeScript with explicit interfaces. Returns `{ opId, opValue }` or `null`. Used by `useSolverState`.
- **`sessionStorage.js`** — Persist and resume solver sessions in localStorage. Sessions expire after 7 days.
- **`useSessionPersistence.js`** — Saves the open session, including the half-written line, within 2 seconds of a change and at once when the page is hidden or closed.
- **`heicConverter.js`** — HEIC to JPEG conversion (native browser canvas first, heic2any fallback).

## Future Maintenance
- **Model Upgrades:** Change `api/_gemini.js` or set `GEMINI_MODEL`.
- **PDF Formatting:** Pagination logic is manually handled in `pdfGenerator.js` and `SessionManager.js`. If layout breaks, check `yPos` checks.
- **Reference Data:** To add formula sheets for new topics, extend `src/data/referenceData.js`. The `getReferencesForProblem()` fuzzy router maps subtopic keywords to reference sheet keys.
- **New Content Types:** Follow checklists in `PLAYBOOK.md`. Place curriculum materials in `curriculum/` directory.
- **Logging:** All `console.*` calls must go through `logger` from `src/utils/logger.js`. Never use raw `console` in app code.

## Integrated Curriculum (Content System)
**CRITICAL ARCHITECTURAL RULE:** NEVER build a manual "Curriculum Browser" or "Topic Menu" UI. DysgraphiMath relies exclusively on "Magic Start" (`generateMathProblem()` in `geminiService.js`) to route users to curriculum content. The user types "Grade 8 Exponents" and the AI generates it. The UI should remain completely free of manual grade/unit selection menus.

- **Grade 6–7:** Arithmetic, proportional reasoning, integer operations, rates/ratios.
- **Grade 8 Unit 3 (Linear Relationships):** Slope, slope-intercept form, equation from two points, horizontal/vertical lines. (8.EE.B.5, 8.EE.B.6)
- **Grade 8 Unit 4 (Linear Equations & Systems):** Solving linear equations, variables on both sides, one/none/infinite solutions, systems by graphing/substitution/elimination. (8.EE.C.7, 8.EE.C.8)
- **Grade 8 Unit 5 (Functions & Volume):** Function definition, function evaluation, linear vs. non-linear, volume of cylinders and cones. (8.F.A.1, 8.F.A.2, 8.G.C.9)
- **Grade 8 Unit 6 (Associations in Data):** Scatter plot interpretation, line of best fit, slope of fitted line, two-way tables, bivariate data analysis. (8.SP.A.1–A.4)
- **Grade 8 Unit 7 (Exponents & Scientific Notation):** All 9 subtopics covering exponent rules and scientific notation operations. (8.EE.A.1, 8.EE.A.3, 8.EE.A.4)
- **Integrated Math I (IM-1):** 7-unit Grade 9 course integrating algebra, geometry, and statistics (v3.12.0):
  - Unit 1: Sequences (arithmetic, geometric)
  - Unit 2: Rigid transformations (translations, rotations, reflections), triangle congruence
  - Unit 3: Linear functions (slope, slope-intercept form, equations from points)
  - Unit 4: Linear equations and systems (multi-step, substitution, elimination)
  - Unit 5: Coordinate geometry (distance, midpoint, transformations)
  - Unit 6: Two-variable statistics (scatter plots, correlation, bivariate data)
  - Unit 7: Quadratic functions (graphing, vertex form, factoring, solving)
- **Integrated Math II (IM-2):** 6-unit Grade 10 course combining geometry and algebra (v3.11.0 / v3.12.0):
  - Unit 1: Triangle angles/relationships, triangle inequality, congruence theorems
  - Unit 2: Dilations, scale factors, similar triangles, proportional reasoning
  - Unit 3: Special right triangles, trigonometric ratios (SOH-CAH-TOA), inverse trig
  - Unit 4: Quadratic functions (standard/factored/vertex form conversions)
  - Unit 5: Factoring and solving quadratic equations
  - Unit 6: Rational exponents and complex number arithmetic
- **Algebra 1, Geometry, Algebra 2:** Core standard topics.
- Add new content by following `PLAYBOOK.md` and placing curriculum materials in `curriculum/`. Update Gemini prompts and reference data, but DO NOT build UI for it.

## Construction Routine
**Before starting work:**
1. Read `DEVELOPMENT.md` (this file) to check for architectural rules.
2. Read `ROADMAP.md` to confirm the next feature's priority and requirements.
3. Check `package.json` for available scripts and dependencies.

## Pre-Commit Routine
**Before committing changes:**
1. **Update Documentation:**
   - Update `DEVELOPMENT.md` if any new technologies or patterns were introduced.
   - Update `ROADMAP.md` if features were completed or priorities shifted.
2. **Verify UI Standards:**
   - **No Emoji Icons:** Use `lucide-react` icons for all UI elements. Do not use raw emojis.
3. **Lint & Test:**
   - Run `npm run lint` (if available) or check for obvious syntax errors.
   - Verify the feature works in the local browser.
