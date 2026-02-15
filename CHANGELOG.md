# Changelog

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
