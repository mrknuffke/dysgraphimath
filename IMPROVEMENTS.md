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
- [ ] **Desktop webcam capture** -- "Take Photo" button currently only works on mobile (uses `capture="environment"`). On desktop, use `getUserMedia()` to open a webcam preview modal with a snap button, then pass the captured frame to the existing file handler. Falls back gracefully if no webcam is available.
- [ ] **File size validation on uploads** -- Reject files over a reasonable limit (e.g., 20MB) before processing to prevent memory issues. Currently no validation. `[v3.3]`
- [ ] **Toast notification system** -- Replace `alert()` calls with a proper toast/snackbar component. Current alerts block the UI thread and feel jarring. `[v3.3]`
- [ ] **Offline mode for core solver** -- Local mathjs operations already work offline, but the app doesn't communicate this clearly. Show offline indicator and disable AI-dependent features gracefully.
- [ ] **Error recovery in cleanup mode** -- If Gemini fails during OCR, offer a manual text entry fallback instead of just showing an error.
- [ ] **Rotate/crop uploaded images** -- Before sending to OCR, let users rotate or crop photos to improve recognition quality.
- [x] **API key security** -- ✅ Resolved. Vercel serverless proxy implemented.
## Medium Priority

- [ ] **[Feature] Higher-level math optimization** -- Optimize the app for math beyond 8th grade once core 8th-grade functionality is solid. Includes updating AI prompts, problem library, and operation panel for Algebra 2 / Pre-Calc / Calc concepts.
- [ ] **[UI/UX] Intermediate scratch space between steps** -- Add a work area between steps so students can show multi-step mental math without it becoming a formal step.
- [ ] **[Bug] Scan Worksheet mode** -- Mode was broken but believed to be working again. Needs a formal test pass and any remaining bugs fixed.
- [ ] **[UI/UX] Show problem stem in Scan Worksheet** -- The problem stem is currently hidden when scanning a worksheet. It should remain visible throughout the solving session.
- [ ] **Saved sessions / resume later** -- Persist session state to localStorage or IndexedDB so students can close the browser and pick up where they left off.
- [ ] **Redo functionality** -- Currently only undo is supported. Add a redo stack for undone steps.
- [ ] **Step-by-step hints** -- Instead of random hint selection, provide sequential hints that build toward the solution.
- [ ] **Inequality support** -- Handle `<`, `>`, `<=`, `>=` operators with number line visualization.
- [ ] **Graph mode for equations** -- The graph display component exists but isn't well connected. Make it a toggle view alongside steps.
- [ ] **Batch export** -- Export multiple worksheets or cleaned documents in a single PDF.
- [ ] **CSP headers** -- Add Content Security Policy headers (configure in Vercel) to prevent XSS.
- [ ] **Console logging cleanup** -- Remove or gate `console.log`/`console.error` calls behind a debug flag for production.
- [ ] **Keyboard shortcuts** -- Add shortcuts for common operations (Ctrl+Z undo, Ctrl+Enter submit, etc.).

## Low Priority / Nice to Have

- [ ] **[UI/UX] Enlarge transcription window** -- The transcription window is too small to show the full text, making it hard to validate speech input. Expand it to show the complete transcribed string.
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

- [ ] **Consolidate PDF generators** -- `pdfGenerator.js` has a legacy `generateSessionPDF` and `generateBlankGridPDF` alongside the newer versions. Remove unused exports.
- [ ] **Extract command parsing** -- StepsDisplay and App.jsx both parse commands. Consolidate into a single parser module.
- [ ] **Component size** -- `App.jsx` is over 1100 lines. Extract solver logic into a custom hook or sub-component.
- [ ] **TypeScript migration** -- Gradual migration starting with utility functions and services.
