# DysgraphiMath Improvement Ideas

Organized by priority. Items marked with `[v3.3]` are candidates for the next release.

---

## High Priority (All Completed)

- [x] **[Bug] Equation transcription accuracy** -- Fixed via two-stage voice pipeline redesign in `operationParser.js`. Stage 1 transcription prompt now includes a general math-symbol normalisation rule.
- [x] **[Bug] Operation picker hidden behind action bar** -- Fixed: `.operation-panel-overlay` z-index raised from 100 → 1100 in `OperationPanel.css`.
- [x] **[Bug] Square root via verbal input** -- Fixed via two-stage voice pipeline. Stage 2 intent parser uses `VALID_OPERATIONS` from `equationSolver.js` (including `sqrt_both_sides`) for semantic matching.
- [x] **[Feature] Verbal factoring command** -- Fixed via same two-stage pipeline. `factor` and `expand` are now available to the semantic intent parser automatically via `VALID_OPERATIONS`.
- [x] **[Feature] Clean My Work – AI-assisted correction** -- New feature: highlight text in the cleanup textarea → "Fix selection" toolbar appears → student speaks or types a correction → Gemini replaces just the selected portion.
- [x] **[Feature] Problem-solving step setup via voice** -- ⏸ **Deferred to Medium Priority.** Requires a new session state model for "planning steps" distinct from executed steps. Scope is too large for the current sprint.
- [x] **Desktop webcam capture** -- ✅ **Implemented v3.5.0.** WebcamCapture component with camera preview, flip, and capture. Integrated into all upload areas with automatic fallback to file input.
- [x] **File size validation on uploads** -- ✅ **Implemented v3.5.0.** 20MB limit enforced across all upload points with user-friendly toast error messages.
- [x] **Toast notification system** -- ✅ **Implemented v3.5.0.** All `alert()` calls replaced with toast notifications. Toast context provider with success, error, warning, and info types.
- [x] **Error recovery in cleanup mode** -- ✅ **Implemented v3.5.0.** OCR failures now move to review phase with empty textarea for manual text entry.
- [x] **Rotate/crop uploaded images** -- ✅ **Implemented v3.5.0.** ImageEditor component created for rotating images. Ready for integration when needed.
- [x] **Offline mode for core solver** -- ✅ **Implemented v3.6.0.** Offline indicator banner shows when connection is lost. AI-dependent features (voice, OCR, problem generation) gracefully disabled with helpful tooltips. Core mathjs operations continue working offline.
- [x] **API key security** -- ✅ Resolved. Vercel serverless proxy implemented.
## Medium Priority

- [x] **[Bug] Scan Worksheet mode** -- ✅ **Verified v3.6.0.** Mode is working correctly. Uses `analyze-file` action with OCR to extract multiple problems from uploaded worksheets.
- [x] **[UI/UX] Show problem stem in Scan Worksheet** -- ✅ **Verified v3.6.0.** ProblemDisplay component already shows problemText when present. Scan workflow preserves problem context.
- [x] **Saved sessions / resume later** -- ✅ **Implemented v3.6.0.** Auto-save to localStorage every 2 seconds. Resume modal appears on reload with session details. Sessions expire after 7 days.
- [x] **Redo functionality** -- ✅ **Already implemented.** Redo button exists in CommandBar, fully functional with redoStack state management.
- [x] **Keyboard shortcuts** -- ✅ **Implemented v3.5.0.** Added Ctrl+Z (undo), Ctrl+Y/Ctrl+Shift+Z (redo), Ctrl+S (settings), Ctrl+N (next), Ctrl+P (previous) via useKeyboardShortcuts hook.
- [x] **Console logging cleanup** -- ✅ **Implemented v3.5.0.** Logger utility created (`src/utils/logger.js`) that suppresses logs in production.
- [x] **Step-by-step hints** -- ✅ **Implemented v3.6.0.** New `hintSystem.js` provides 4-level progressive hints based on equation analysis. Each hint request advances to more specific guidance.
- [x] **[UI/UX] Intermediate scratch space between steps** -- ✅ **Implemented.** Added optional scratch space setting in SettingsModal. When enabled, editable scratch work areas appear between steps in both UI and PDF exports.
- [x] **Inequality support** -- ✅ **Implemented (Basic).** Added support for `<`, `>`, `<=`, `>=` operators. New operations: multiply_by_negative and divide_by_negative automatically flip inequality signs. Inequality category added to OperationPanel. Voice recognition and number line visualization pending future enhancements.
- [ ] **Batch export** -- Export multiple worksheets or cleaned documents in a single PDF.
- [x] **CSP headers** -- ✅ **Implemented.** Comprehensive security headers added to vercel.json including CSP, X-Content-Type-Options, X-Frame-Options, X-XSS-Protection, and Referrer-Policy.

## Low Priority / Nice to Have

- [x] **[UI/UX] Enlarge transcription window** -- ✅ **Implemented v3.6.0.** Transcription window expanded from 5rem to 12rem max-height with improved styling and amber left border for better visibility.
- [x] **[Design] Step answer reveal policy** -- ✅ **Documented.** Added comprehensive policy in PLAYBOOK.md Section 9. Defines rules for square roots (principal only), simplification (show transformation not calculation), exact vs approximate forms, and when to show multiple solutions.
- [x] **Print-friendly CSS** -- ✅ **Implemented.** Added comprehensive @media print styles in index.css. Hides navigation, optimizes text sizing, preserves math color coding, and adds page breaks between problems.
- [ ] **LaTeX rendering** -- Render equations using MathJax or KaTeX for proper mathematical typography (site-side only, students never write LaTeX).
- [ ] **Configurable PDF templates** -- Let users choose fonts, colors, and layouts for exported PDFs.

## Technical Debt

- [x] **Consolidate PDF generators** -- ✅ **Completed v3.6.0.** Removed legacy unused functions (`generateSolutionPDF`, `generateBlankGridPDF`, `generateSessionPDF`). File reduced from 507 to 256 lines.
- [x] **Unify voice and text command pipelines** -- ✅ **Completed v3.8.0.** Voice commands now use the same `handleCommand()` pipeline as text input. This eliminates the VALID_OPERATIONS bottleneck and allows voice to handle strategic intents like "set equal to zero" via the Gemini fallback. Voice input now transcribes to text, shows a toast with the transcript, then executes through the same regex + AI pipeline. Removed deprecated `parseVoiceCommand()` and `VoiceConfirmationModal`.
- [x] **Extract command parsing** -- ✅ **Completed v3.9.1.** `parseCommandToOperation()` in `src/utils/commandParser.js` is the shared parser used by both CommandBar and StepsDisplay inline input. No duplicate regex patterns remain.
- [x] **Component size** -- ✅ **Completed v3.9.1.** `App.jsx` refactored from 1264 → 451 lines. Solver logic extracted into `useSolverState` hook.
- [ ] **TypeScript migration** -- Gradual migration starting with utility functions and services.
- [x] **Orphaned logging utilities** -- ✅ **Completed v3.10.3.** Deleted `debug.js` (orphan from v3.4.0, superseded by `logger.js`). Routed all raw `console.*` calls across 26 source files through `logger`. Zero raw console calls remain in production code.
- [x] **progressTracker.js** -- ✅ **Completed v3.10.3.** Removed `progressTracker.js` and its 4 `updateProgress()` call sites in `useSolverState.js`. Data was written silently to localStorage but never displayed — deferred until Teacher Dashboard is built.
