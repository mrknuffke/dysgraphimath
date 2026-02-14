# Dysgraphia Accessibility Roadmap

Features and improvements to make DysgraphiMath as useful as possible for students with dysgraphia.


## 1. Curriculum Depth (Full IM Coverage)
Ensure full and rigorous adherence to the Illustrative Mathematics curriculum in terms of scope and sequence.
- **[High Priority] List all ~50 IM units across 6 courses**, even when auto-generated equations aren't possible.
- **Equation-based generators:** For units like Linear Equations, Systems, Exponents — generate solvable equations as today.
- **[DONE] Visual & Conceptual Generators:** For units like Scale Drawings, Constructions, or Data/Statistics — generate interactive or descriptive problems. Support non-textual solution construction (e.g., plotting points, manipulating shapes).
- **[DONE] Gemini-powered problem generation:** For units without hand-coded generators, use Gemini to dynamically create grade-appropriate problems given the unit and subtopic.
- **Additional Interaction Modes:** Identify and implement any other specialized interaction modes (e.g., number lines, coordinate planes) required to achieve 100% coverage of the Illustrative Mathematics curriculum.
- **Tag problems by type:** Mark each problem as `equation`, `descriptive`, `graphing`, `geometry`, `statistics`, or `number-line` so the UI can adapt (e.g., show a text workspace, coordinate plane, or geometry tool instead of an equation solver).
- **Complete Static Problem Buildout:** Once all generation methods are implemented, create static problem sets for all units to ensure 100% curriculum coverage.


## 2. Session Flow & PDF Output
- **[High Priority] "Problem Complete" Flow:**
  - When a problem is solved, prompt to save to the session PDF, then show a "New Problem" dialogue.
- **[High Priority] Exit/Download Flow:**
  - On exit, if there are solved problems in the session PDF, prompt the user to download.
  - Ask for the student's name to place at the top of the PDF (for turning in homework).
- **Process Over Product:**
  - Allow users to "force finish" a problem even if the answer is incorrect or incomplete.
  - Capture the student's work and explanation in the PDF report regardless of correctness.

## 3. Visual Processing (Reducing Clutter & Tracking Issues)
- **Dyslexia-Friendly Fonts & Spacing:**
  - Integrate OpenDyslexic or similar fonts. Controls for line/character spacing.
- **Color Coding:**
  - Auto color-code variables vs. constants (e.g., `x` = blue, numbers = black).
## 4. Executive Function (Supporting Planning & Memory)
- **[DONE] Step-by-Step Scaffolding:**
  - "What's Next?" hints suggesting the *type* of move without giving the answer.
- **[DONE] Reference Shelf:**
  - Side panel with formula sheets or worked examples for the current problem type.
- **Non-Judgmental Error Analysis:**
  - Highlight *where* logic broke (e.g., "Check the sign changes") rather than "Wrong".

## 5. Workspace Customization
- **[DONE] Graph Paper Overlays:** Digital graph paper background for alignment (grid + dots).
- **[DONE] Visual Settings Modal:** Font, spacing, and background controls.
- **Customizable Buttons:** Pin most-used operations as one-tap large buttons.

## 6. Recently Completed Features (Feb 2026)
- **Solve Modal Improvements:**
  - Fixed crash loops and React Hook errors.
  - Aligned microphone UI and added dictation support for explanations.
- **Process Over Product:**
  - Added "Explain your thinking" field to session completion.
  - Explanations are captured in the final PDF report.
- **Layout & Stability:**
  - Fixed Control Panel button alignment (horizontal bottom bar).
  - Improved "Magic Start" intent parsing and equation priority.
- **Handwriting Recognition (Digital Ink):**
  - Integration with Gemini Vision for instant math recognition.
- **Input & Output (Minimizing Motor Demand):**
  - **Focus Mode:** Tab switching protection and "Stay Focused" alerts.
  - **Multi-Problem Queue:** Queueing system for multiple problems from a single input source.
  - **Drag-and-Drop Math:** Interactive equation manipulation.
  - **Speech-to-Math:** Voice dictation for commands and steps, including "Change X to Y".
  - **Manual Input:** Transcription of voice to text in input box.

## 7. Known Issues & Feedback (iPad/Mobile Focus)
- **Drawing Experience:**
  - Canvas is too small on iPad; needs to be larger/responsive.
  - palm rejection issues (writing triggers scrolling/other elements).
  - Latency/Responsiveness needs improvement.
- **Voice Interactions:**
  - "Vocal next step" sometimes hangs on "Processing..." indefinitely.
- **Logic/State:**
  - Reaching the final step (e.g. "x=5") via voice/draw doesn't always auto-trigger "Solved" state; currently requires manual entry in the specific "Solve" box.
- **Deployment/PWA:**
  - **[DONE]** Configured as a Progressive Web App (PWA) via `vite-plugin-pwa`. Installable on iPad home screen (standalone mode, no browser chrome).
