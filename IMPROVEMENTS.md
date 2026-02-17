# DysgraphiMath Improvement Ideas

Organized by priority. Items marked with `[v3.3]` are candidates for the next release.

---

## High Priority

- [ ] **Desktop webcam capture** -- "Take Photo" button currently only works on mobile (uses `capture="environment"`). On desktop, use `getUserMedia()` to open a webcam preview modal with a snap button, then pass the captured frame to the existing file handler. Falls back gracefully if no webcam is available.
- [ ] **File size validation on uploads** -- Reject files over a reasonable limit (e.g., 20MB) before processing to prevent memory issues. Currently no validation. `[v3.3]`
- [ ] **Toast notification system** -- Replace `alert()` calls with a proper toast/snackbar component. Current alerts block the UI thread and feel jarring. `[v3.3]`
- [ ] **Offline mode for core solver** -- Local mathjs operations already work offline, but the app doesn't communicate this clearly. Show offline indicator and disable AI-dependent features gracefully.
- [ ] **Error recovery in cleanup mode** -- If Gemini fails during OCR, offer a manual text entry fallback instead of just showing an error.
- [ ] **Rotate/crop uploaded images** -- Before sending to OCR, let users rotate or crop photos to improve recognition quality.

## Medium Priority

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

- [ ] **Teacher dashboard** -- Separate view for teachers to see student progress across sessions.
- [ ] **Collaborative mode** -- Real-time shared workspace between student and teacher.
- [ ] **Problem bank** -- Curated library of problems organized by topic and difficulty.
- [ ] **Progress tracking visualization** -- Charts showing problems solved over time, accuracy, speed.
- [ ] **Localization / i18n** -- Support for languages beyond English.
- [ ] **Print-friendly CSS** -- Add `@media print` styles for direct browser printing.
- [ ] **Animated step transitions** -- Smooth visual transitions showing how one equation transforms into the next.
- [ ] **LaTeX rendering** -- Render equations using MathJax or KaTeX for proper mathematical typography.
- [ ] **Voice feedback / TTS** -- Read problems and steps aloud (ttsService exists but is minimally used).
- [ ] **Configurable PDF templates** -- Let users choose fonts, colors, and layouts for exported PDFs.

## Technical Debt

- [ ] **Consolidate PDF generators** -- `pdfGenerator.js` has a legacy `generateSessionPDF` and `generateBlankGridPDF` alongside the newer versions. Remove unused exports.
- [ ] **Extract command parsing** -- StepsDisplay and App.jsx both parse commands. Consolidate into a single parser module.
- [ ] **Component size** -- `App.jsx` is over 1100 lines. Extract solver logic into a custom hook or sub-component.
- [ ] **Test coverage** -- No unit tests currently. Add tests for `equationSolver.js`, command parsing, and PDF generation.
- [ ] **TypeScript migration** -- Gradual migration starting with utility functions and services.
- [ ] **API key security** -- The Gemini API key is exposed client-side. Consider a thin backend proxy to keep the key server-side.
