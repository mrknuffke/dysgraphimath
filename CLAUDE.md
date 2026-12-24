# CLAUDE.md

## Quick Start

```bash
npm install
npm run dev        # Start dev server (Vite, usually http://localhost:5173)
npm run build      # Production build — run this to verify before committing
```

Requires a `.env` file with `GEMINI_API_KEY=...` for AI features to work. The deployed site also needs `FAMILY_PASSCODE`. The key is **not** exposed client-side -- it is used server-side via a Vercel serverless function (`api/gemini.js`), and locally via a Vite dev proxy plugin.

## What This Project Is

DysgraphiMath is a React 19 + Vite single-page app that helps students with dysgraphia do math. It has three modes: Clean Up My Work (handwriting OCR), Solve Step-by-Step (guided equation solver), and Grid Paper (printable worksheet generator). There is no router — mode switching is done via `activeMode` state in `App.jsx` (`null` | `'cleanup'` | `'solver'` | `'grid'`).

## Critical Rules

- **Gemini model:** Set in one place, `api/_gemini.js`. The default is the `gemini-flash-latest` alias; `GEMINI_MODEL` in the environment pins a specific one. Never hard-code a dated model name: Google shut down `gemini-2.0-flash` on June 1, 2026 and every AI feature stopped.
- **The AI endpoint stays locked:** `/api/gemini` answers nobody without `FAMILY_PASSCODE`, and refuses everyone if it isn't set. Don't add an API route that skips the check.
- **Never let the AI fix a student's math:** Prompts that read handwriting or speech must say to copy mistakes exactly. Show the student what was read or heard before it can be marked wrong.
- **Never refuse a student's line:** Whatever they write goes on the page. If `checkLine()` returns `mismatch`, mark it. If it returns `unknown`, say nothing.
- **No emoji in UI:** Use `lucide-react` icons for all UI elements. Never use raw emoji characters.
- **No router:** This is a single-page conditional render app. Don't add react-router.
- **CSS approach:** Vanilla CSS with CSS custom properties defined in `src/index.css`. No CSS-in-JS, no Tailwind.
- **Font override:** Dyslexia font uses `body.dyslexic-font` class with `!important` in `src/index.css`. Don't try to set it via inline styles — it won't override component styles.

## Project Structure

```
api/
├── _gemini.js               # Shared request handler: passcode, limits, retries, model name (used by gemini.js and the Vite dev proxy). Vercel deploys every other file in api/, so keep tests out
└── gemini.js                # Vercel serverless function -- proxies Gemini API calls server-side
src/
├── App.jsx                  # Main component: app-level state, mode routing, thin render shell
├── App.css                  # Main layout styles
├── index.css                # Design system (CSS variables, dark mode, body classes)
├── main.jsx                 # Entry point (React root + PWA reload prompt)
├── components/
│   ├── ModeSelector/        # Landing page with mode cards + student name
│   ├── CleanupMode/         # Mode 1: upload → process → review workflow
│   ├── GridMode/            # Mode 3: grid paper + worksheet maker
│   ├── AppHeader/           # Shared: top bar for every mode
│   ├── CommandBar/          # Mode 2: line box with preview, keypad, voice, draw
│   ├── MathKeypad/          # Mode 2: on-screen math keys
│   ├── PrintSheet/          # Mode 2: typeset work, visible only when printing
│   ├── StepsDisplay/        # Mode 2: the notebook page (aligned lines, checks, copy/fix)
│   ├── OperationPanel/      # Mode 2: list of named steps (data in src/data/operations.js)
│   ├── ProblemDisplay/      # Mode 2: problem header + equation
│   ├── SessionSetup/        # Mode 2: entry modal (Magic/Draw/Scan/Type)
│   ├── CompletionModal/     # Unused since 3.19
│   ├── SettingsModal/       # Mode 2: visual accessibility settings
│   ├── AboutModal/          # Shared: about page with per-mode user guides
│   ├── PasscodeModal/       # Shared: asks for the family passcode when the AI needs it
│   ├── ExportOptions/       # Shared: name and title before printing or saving, used by Solve, Clean Up and Grid
│   ├── DesmosPanel/         # Shared: side-by-side Desmos calculator (scientific + graphing)
│   └── ErrorBoundary/       # Shared: React error boundary
├── math/                    # Local math engine, no dependencies, exact fractions
│   ├── parse.js             # Student notation -> tree (parseExpr, parseLine)
│   ├── terms.js             # Term-by-term edits, so a step changes only what it should
│   ├── poly.js, rational.js # Exact polynomials and fractions
│   ├── factor.js            # Factoring and simplifying
│   ├── check.js             # checkLine(), isFinished()
│   ├── latex.js             # Student notation -> LaTeX
│   └── problem.js           # Typed/scanned text -> problem objects
├── services/
│   ├── geminiProxy.js       # askAI(): the only caller of /api/gemini. Asks for the passcode, words the errors
│   ├── ocrService.js        # readProblems(), readHandwriting()
│   ├── speech.js            # transcribeSpeech(), used by every microphone button
│   ├── geminiService.js     # AI steps, problem writing, Clean Up, coaching
│   ├── equationSolver.js    # Named steps ("subtract 5") on top of src/math
│   ├── SessionManager.js    # Session PDF generation (2-column A4 layout)
│   ├── geminiTutor.js       # Conversational tutor (via proxy)
│   ├── intentParser.js      # NL intent parsing (unused since 3.20)
│   └── problemGenerator.js  # Problem generation
├── utils/
│   ├── useSolverState.js    # Custom hook: all solver state + handlers (v3.9.1+)
│   ├── prepareFile.js       # Any photo or PDF -> a data URL small enough to upload
│   ├── userError.js         # UserError: errors worded for the student. messageFor(error, fallback)
│   ├── mathInput.js         # Keypad typing, reading a typed line, splitting at the equals sign
│   ├── commandParser.ts     # Shared text-to-operation regex parser (v3.9.1+)
│   └── pdfGenerator.js      # All other PDF generators (cleanup, grid, worksheet)
├── context/
│   └── AppContext.jsx        # React context (student name, dark mode)
└── data/
    └── referenceData.js      # Formula sheets for reference panel
```

## Key Patterns

**State Architecture (v3.9.1+):**
- **App-level state** (in App.jsx): `activeMode`, `visualSettings`, `showSettings`, `showAbout`, `showDesmos`, `desmosType`
- **Solver state** (in `useSolverState` hook): All solver-specific state and handlers
  - Problem management: `currentProblem`, `problemQueue`, `sessionProblems`, `problemHistory`
  - Solver state: `steps`, `redoStack`, `currentEquation`, `isSolved`, `viewMode`
  - UI visibility: `showSessionSetup`, `showCustomProblem`, `showOperationPanel`, etc.
  - Student data: `studentName`
  - Hook signature: `useSolverState({ toast, isOnline, isRecording, startRecording, stopRecording })`
  - Returns ~40 properties/handlers as a clean API

**Command Parsing (v3.9.1+):**
- Single source of truth in `src/utils/commandParser.ts`
- `parseCommandToOperation(text)` returns `{ opId, opValue }` or `null`
- Returns `null` when the value isn't readable math, so the text can be tried as a written line or sent to the AI

**Multi-problem queue** uses a `queueRef` (useRef, internal to hook) alongside `problemQueue` state to avoid stale closures in event handlers.

**Visual settings** are applied via body classes and CSS variables in a `useEffect`:
- `body.dyslexic-font` — OpenDyslexic font
- `body.no-syntax` — disables math color coding (`.math-var`, `.math-op`, `.math-func`)
- `body.style.lineHeight` — line spacing
- `bg-plain` / `bg-grid` / `bg-dots` — notebook background classes
- `checkMode` (`always` | `ask`) — when lines get marked

**Notebook layout:** `StepsDisplay` is a CSS grid whose lines share columns through `subgrid` (number, left side, relation, right side, note, tools). `.app-container` is exactly as tall as the visible screen (`--app-height`, set by `useAppHeight` because on-screen keyboards cover the page), and only the notebook scrolls. Never use `position: fixed` for the line box.

**Line box text** lives in the hook (`draft`, `editing`), so the page can copy lines into it. `submitDraft()` clears it only when the text was understood.

**Printing** uses the browser: `PrintSheet` renders into `document.body` and `window.print()` runs in the same tap, which iPads require.

**PDF generation** uses jsPDF with manual pagination. The session report in `SessionManager.js` uses a 2-column layout that tracks `yLeft`/`yRight` positions independently.

**Gemini API proxy:** The API key is never exposed client-side. All Gemini calls go through `askAI()` in `geminiProxy.js`, which POSTs to `/api/gemini` and throws `UserError`s that can be shown as is (`messageFor()`). The server sends back `{ text }` or `{ code }`. Vercel refuses requests over 4.5 MB, so files go through `prepareFile()` first. In production, Vercel serves the serverless function at `api/gemini.js`. In local dev, a Vite plugin in `vite.config.js` intercepts `/api/gemini` and calls the SDK directly using `GEMINI_API_KEY` from `.env`.

**Voice command architecture:** Voice commands use the same pipeline as text input. Audio is transcribed via `transcribeSpeech()` in `speech.js` and waits in the line box. Submitting it calls `handleCommand()`, which tries in order: a named step (`commandParser.ts` -> `equationSolver.js`), the student's own next line (`parseLine` -> `checkLine`), then Gemini's `executeMathStep()`. AI results are checked locally and dropped if they don't follow from the current line.

## Before Committing

**IMPORTANT:** Follow this checklist exactly before every commit:

1. **Run `npm test -- --run` and `npm run build`** and verify both succeed with no errors
2. **Update `DEVELOPMENT.md`** if you changed architecture or added technologies
3. **Update `ROADMAP.md`** if you completed or added features
4. **Update `CHANGELOG.md`** with a summary of changes (use semantic versioning)
5. **Update `TESTING.md`** with new test cases for changed functionality
6. **Update `CLAUDE.md`** (this file) if you changed critical patterns or added new rules
7. **Export `TESTING.md` as PDF** using `TESTING.pdf` for distribution
8. **Verify all documentation** references are accurate (PLAYBOOK.md, IMPROVEMENTS.md, etc.)
9. **Do NOT use emoji** in commit messages or code
10. **Do NOT push** without explicit user approval

## Adding New Content

- **Playbook:** See `PLAYBOOK.md` for step-by-step checklists when adding new problem types, input formats, answer types, visual representations, or curriculum content.
- **Curriculum materials:** Place files in `curriculum/` directory, organized by subject. Tell Claude to analyze and integrate them.
- **Problem types** are registered in `PLAYBOOK.md` Section 8 (Registry of Types). Update the registry when adding new types.
- **HEIC images** are auto-converted to JPEG on upload in all modes (CleanupMode, SessionSetup, GridMode).
- **Testing:** Update `TESTING.md` whenever functionality changes. Export as PDF before committing.

## Common Pitfalls

- **`StepError`** in `equationSolver.js` is for problems with the step itself (dividing by zero, nothing to factor). Its message is shown to the student as is, so word it for them. Any other error means the engine couldn't read the line, and the text falls through to the AI.
- **SessionManager.js** signature is `generateSessionPDF(sessionProblems, studentName)` where `sessionProblems` is `Array<{problem, steps, finalEquation, explanation}>`. Don't swap the arguments.
- **Modal close patterns:** Modals use click-on-overlay-to-close (`e.target === e.currentTarget` check). Make sure the overlay div has the click handler, not the modal content div.
- **PWA service worker** (`vite-plugin-pwa`) generates files in `dev-dist/` during dev. This directory is gitignored.
- **Vercel Analytics** is imported in `main.jsx`. It's a production dependency — don't remove it.
