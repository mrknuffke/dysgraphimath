# DysgraphiMath Development Notes

## Technology Stack
- **Framework:** React + Vite
- **Styling:** Vanilla CSS (CSS Modules approach with global vars)
- **PDF Generation:** `jspdf`
- **Math Engine:** `mathjs`
- **Icons:** `lucide-react`
- **PWA:** `vite-plugin-pwa` (manifest + service worker generation)
- **Accessibility:** OpenDyslexic font (CDN), configurable backgrounds

## AI Service Configuration
This project uses Google's Gemini models via the `@google/generative-ai` SDK.

### Current Model Usage
- **Math Solver (`src/services/geminiService.js`):** Uses `gemini-2.0-flash`.
  - **CRITICAL:** Do not downgrade this model. 1.5-flash causes 404 errors.
  - Core engine for `classifyProblem` and `executeMathStep`.
  - Handles command parsing and state transitions.
- **Intent Parsing (`src/services/intentParser.js`):** Uses `gemini-2.0-flash`.
  - Used for "Magic Start" to interpret natural language requests.
  - Used for Audio Transcription (fast, low latency).
- **Tutor (`src/services/geminiTutor.js`):** Uses `gemini-2.0-flash`.
  - Used for the conversational tutor sidebar.
  - Selected for stability in instructional contexts.

### Environment Variables
Ensure `.env` contains:
VITE_GEMINI_API_KEY=your_api_key_here

## Key Architectural Decisions
1.  **Modal-First UI:** To reduce visual clutter, complex interactions (Setup, Drawing, Solving) happen in focused modals overlaying the workspace.
2.  **Session-Based State:** Problems are solved one by one, but accumulated in a `sessionProblems` array in `App.jsx`. The PDF is generated from this array at the *end* of the session.
3.  **No Backend (Currently):** All state is local React state. No database interaction yet.
4.  **ProblemContext:** v2 uses a React Context (`src/context/ProblemContext.jsx`) to manage the active problem state, history, and display configuration globally.
4.  **Reference Data Pattern:** Topic-based reference data lives in `src/data/referenceData.js` and is matched to problems by topic/subtopic. Add new topics by extending the `referenceData` object.
5.  **Visual Settings:** Global visual preferences (font, spacing, background) are stored in `visualSettings` state in `App.jsx` and applied via a `useEffect` hook to the document body.
6.  **PWA Configuration:** Managed via `vite-plugin-pwa` in `vite.config.js`. The plugin auto-generates the service worker at build time.
7.  **Multi-Problem Queue logic:** Uses a `queueRef` in `App.jsx` to maintain a live reference to the `problemQueue` for event handlers (`handleNextProblem`), preventing stale closure issues during rapid state updates.

## Key Components Added (v0.2.1)
- **`SessionSetupModal` (Refactored)** — Unified entry point for textual, vocal, visual, and file-based problem input.
- **`mathRenderer.js`** — Utility for converting plain text math notation (carets) to HTML superscripts.
- **`DrawingCanvas` (Responsive)** — Improved resizing logic for tablet devices.

## Key Components Added (v2.1 Refactor)
- **`CommandBar`** — Unified input interface replacing separate controls for text/voice/draw.
- **`ProblemContext`** — Centralized state management replacing `ProblemLibrary` prop drilling.
- **`CustomProblemModal`** — Enhanced with multi-line editor and full-text OCR for "Cleanup Mode".
- **`SessionSetupModal`** — Streamlined entry point for all modes (Magic, Draw, Scan).

## Key Components Added (v0.2.0)
- **`ReferencePanel`** — Slide-out formula shelf, matched to problem topic.
- **`SettingsModal`** — Visual accessibility settings (font, spacing, background).
- **`SessionManager`** — PDF report generation from session history.
- **`VisualDisplay`** — Canvas-based display for geometry/visual problems.
- **`FocusGuard`** — Tab-switching protection for focus mode.

## Future Maintenance
- **Model Upgrades:** When upgrading Gemini models, check both `intentParser.js` and `geminiTutor.js`.
- **PDF Formatting:** Pagination logic is manually handled in `src/utils/pdfGenerator.js` and `src/services/SessionManager.js`. If layout breaks, check the `yPos` checks.
- **Visual Display:** Use `react-konva` for all canvas interactions. Keep state logic in the parent component where possible.
- **Reference Data:** To add formula sheets for new topics, extend `src/data/referenceData.js`.

## Construction Routine
**Before starting work:**
1.  Read `DEVELOPMENT.md` (this file) to check for architectural rules.
2.  Read `ROADMAP.md` to confirm the next feature's priority and requirements.
3.  Check `package.json` for available scripts and dependencies.

## Pre-Commit Routine
**Before committing changes:**
1.  **Update Documentation:**
    - Update `DEVELOPMENT.md` if any new technologies or patterns were introduced.
    - Update `ROADMAP.md` if features were completed or priorities shifted.
2.  **Verify UI Standards:**
    - **No Emoji Icons:** Use `lucide-react` icons for all UI elements. Do not use raw emojis.
3.  **Lint & Test:**
    - Run `npm run lint` (if available) or check for obvious syntax errors.
    - Verify the feature works in the local browser.
