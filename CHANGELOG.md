# Changelog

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
