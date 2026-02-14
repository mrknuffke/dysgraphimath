# Dysgraphia Accessibility Roadmap

Remaining features and improvements to make DysgraphiMath as useful as possible for students with dysgraphia.

## Known Issues (iPad/Mobile Focus)
- **Drawing Experience:**
  - Canvas is too small on iPad; needs to be larger/responsive.
  - Palm rejection issues (writing triggers scrolling/other elements).
- **OCR Accuracy:**
  - Latency/Responsiveness needs improvement.
- **Voice Interactions:**
  - "Vocal next step" sometimes hangs on "Processing..." indefinitely.
- **Logic/State:**
  - Reaching the final step (e.g. "x=5") via voice/draw doesn't always auto-trigger "Solved" state; currently requires manual entry in the specific "Solve" box.

## Tutor Mode Revision
- Tutor should be able to point a user toward a static problem or set of problems or unit that might be useful and have options load in the tutor window. Then if the user selects a problem or unit, it can work with them to approach solving it directly (after offering and being confirmed by user).

---

## Completed Features
- **Curriculum Depth:** 53 units across 6 courses with full generator coverage, 157 static problems with concept-based easy/medium/hard tiers, and all unit mappings filled.
- **Auto Color Coding:** Tokenizer-based equation colorizer that highlights variables (blue), math functions (purple), and operators (gray) with light/dark mode support.
- **Coaching Mode:** Opt-in "I'm Stuck" button opens a chat-like coaching panel powered by Gemini, walking students through problems step-by-step without giving answers.
- **Customizable Buttons:** Pin/unpin operations from the Operations panel to create a personalized quick-access toolbar, persisted in localStorage.
- **Gemini-powered problem generation:** Dynamically creates grade-appropriate problems given a unit and subtopic.
- **Visual & Conceptual Generators:** Interactive/descriptive problems for non-equation units (Scale Drawings, Constructions, Data/Statistics).
- **"Problem Complete" Flow:** Prompt to save to session, then offer "New Problem."
- **Exit/Download Flow:** Session summary modal with student name entry and PDF download.
- **Process Over Product:** "Explain your thinking" field captured in PDF regardless of correctness.
- **Multi-Problem Queue:** Queueing system for multiple problems from a single input source.
- **PDF Report Generation:** Professional session reports with steps, explanations, and correctness.
- **Dyslexia-Friendly Fonts & Spacing:** OpenDyslexic font toggle and adjustable line height in Settings.
- **Syntax Highlighting Toggle:** Variables vs. constants color coding option in Settings.
- **Step-by-Step Scaffolding:** "Hint" button suggesting the type of move without giving the answer.
- **Reference Shelf:** Side panel with formula sheets for the current problem type.
- **Graph Paper Overlays:** Digital graph paper backgrounds (grid + dots options).
- **Visual Settings Modal:** Font, spacing, and background controls.
- **Handwriting Recognition (Digital Ink):** Integration with Gemini Vision for instant math recognition.
- **Speech-to-Math:** Voice dictation for commands and steps, including "Change X to Y."
- **Manual Input:** Transcription of voice to text in input box.
- **Focus Mode:** Tab switching protection and "Stay Focused" alerts.
- **Drag-and-Drop Math:** Interactive equation manipulation.
- **Image & PDF Upload:** Upload photos of handwritten problems or PDFs for OCR processing.
- **About Modal:** Application overview with usage instructions and credits.
- **Unified "New Problem" Modal:** Consolidated entry point for all problem types (Magic, Draw, File, Library), replacing the separate "Magic Start" button.
- **Improved Math Accessibility:** high-contrast colors for math tokens and proper superscript rendering in the library.
- **Responsive iPad Canvas:** Drawing canvas now adapts to screen size for better usability on tablets.
- **Solve Modal Layout Fix:** corrected input field overlap on smaller screens.
- **PWA Support:** Installable on iPad home screen (standalone mode, no browser chrome).
