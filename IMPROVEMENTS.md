# DysgraphiMath Improvement Ideas

Organized by priority. Items marked with `[v3.3]` are candidates for the next release.

---

## High Priority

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

- [ ] **[Feature] Higher-level math optimization** -- Optimize the app for math beyond 8th grade once core 8th-grade functionality is solid. Includes updating AI prompts, problem library, and operation panel for Algebra 2 / Pre-Calc / Calc concepts.
- [ ] **[UI/UX] Intermediate scratch space between steps** -- Add a work area between steps so students can show multi-step mental math without it becoming a formal step.
- [x] **[Bug] Scan Worksheet mode** -- ✅ **Verified v3.6.0.** Mode is working correctly. Uses `analyze-file` action with OCR to extract multiple problems from uploaded worksheets.
- [x] **[UI/UX] Show problem stem in Scan Worksheet** -- ✅ **Verified v3.6.0.** ProblemDisplay component already shows problemText when present. Scan workflow preserves problem context.
- [x] **Saved sessions / resume later** -- ✅ **Implemented v3.6.0.** Auto-save to localStorage every 2 seconds. Resume modal appears on reload with session details. Sessions expire after 7 days.
- [x] **Redo functionality** -- ✅ **Already implemented.** Redo button exists in CommandBar, fully functional with redoStack state management.
- [x] **Keyboard shortcuts** -- ✅ **Implemented v3.5.0.** Added Ctrl+Z (undo), Ctrl+Y/Ctrl+Shift+Z (redo), Ctrl+S (settings), Ctrl+N (next), Ctrl+P (previous) via useKeyboardShortcuts hook.
- [x] **Console logging cleanup** -- ✅ **Implemented v3.5.0.** Logger utility created (`src/utils/logger.js`) that suppresses logs in production.
- [x] **Step-by-step hints** -- ✅ **Implemented v3.6.0.** New `hintSystem.js` provides 4-level progressive hints based on equation analysis. Each hint request advances to more specific guidance.
- [ ] **Inequality support** -- Handle `<`, `>`, `<=`, `>=` operators with number line visualization.
- [ ] **Graph mode for equations** -- The graph display component exists but isn't well connected. Make it a toggle view alongside steps.
- [ ] **Batch export** -- Export multiple worksheets or cleaned documents in a single PDF.
- [ ] **CSP headers** -- Add Content Security Policy headers (configure in Vercel) to prevent XSS.

## Low Priority / Nice to Have

- [x] **[UI/UX] Enlarge transcription window** -- ✅ **Implemented v3.6.0.** Transcription window expanded from 5rem to 12rem max-height with improved styling and amber left border for better visibility.
- [ ] **[Design] Step answer reveal policy** -- Consider how much information to reveal per step; e.g., whether to return both `±√10` or just `√10`. Document the chosen convention in `PLAYBOOK.md` once decided.
- [ ] **Teacher dashboard** -- Separate view for teachers to see student progress across sessions.
- [ ] **Collaborative mode** -- Real-time shared workspace between student and teacher.
- [ ] **Problem bank** -- Curated library of problems organized by topic and difficulty.
- [ ] **Progress tracking visualization** -- Charts showing problems solved over time, accuracy, speed.
- [ ] **Localization / i18n** -- Support for languages beyond English.
- [ ] **Print-friendly CSS** -- Add `@media print` styles for direct browser printing.
- [ ] **Animated step transitions** -- Smooth visual transitions showing how one equation transforms into the next.
- [ ] **LaTeX rendering** -- Render equations using MathJax or KaTeX for proper mathematical typography.
- [ ] **Configurable PDF templates** -- Let users choose fonts, colors, and layouts for exported PDFs.

## Technical Debt

- [x] **Consolidate PDF generators** -- ✅ **Completed v3.6.0.** Removed legacy unused functions (`generateSolutionPDF`, `generateBlankGridPDF`, `generateSessionPDF`). File reduced from 507 to 256 lines.
- [ ] **Extract command parsing** -- StepsDisplay and App.jsx both parse commands. Consolidate into a single parser module.
- [ ] **Component size** -- `App.jsx` is over 1100 lines. Extract solver logic into a custom hook or sub-component.
- [ ] **TypeScript migration** -- Gradual migration starting with utility functions and services.
