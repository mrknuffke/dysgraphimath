# Dysgraphia Accessibility Roadmap

Features and improvements to make DysgraphiMath as useful as possible for students with dysgraphia.

```markdown
## 1. Input & Output (Minimizing Motor Demand)
- **Focus Mode (Anti-Distraction):**
  - Warn the user when they attempt to leave the active tab or navigate away to help maintain focus on the current task.
```
- **[High Priority] Advanced Speech-to-Math:**
  - Support "Speak to Edit" (e.g., "Change the 5 to a 3").
  - Mathematical dictation for complex symbols without needing to write.
- **[High Priority] Multi-Problem Set Input:**
  - When a user uploads (image/PDF) containing multiple problems, detect and queue them.
  - Work through each problem in sequence, saving each to the output PDF upon moving to the next.
  - **Skip:** Allow skipping any problem (helpful if OCR misreads or it's not relevant).
  - **End early:** Allow ending the session at any time without finishing all problems.
- **Drag-and-Drop Operations:**
  - Instead of typing, allow dragging a number to the other side of the equation to trigger an operation (e.g., dragging `+5` across `=` turns it into `-5`).

## 2. Curriculum Depth (Full IM Coverage)
- **[High Priority] List all ~50 IM units across 6 courses**, even when auto-generated equations aren't possible.
- **Equation-based generators:** For units like Linear Equations, Systems, Exponents — generate solvable equations as today.
- **Visual & Conceptual Generators:** For units like Scale Drawings, Constructions, or Data/Statistics — generate interactive or descriptive problems. Support non-textual solution construction (e.g., plotting points, manipulating shapes) via voice or click to minimize motor demand.
- **Gemini-powered problem generation:** For units without hand-coded generators, use Gemini to dynamically create grade-appropriate problems given the unit and subtopic.
```markdown
- **Tag problems by type:** Mark each problem as `equation` or `descriptive` so the UI can adapt (e.g., show a text workspace instead of an equation solver for descriptive problems).
- **Complete Static Problem Buildout:** Once all generation methods are implemented, create static problem sets for all units to ensure 100% curriculum coverage.
```

## 3. Session Flow & PDF Output
- **[High Priority] "Problem Complete" Flow:**
  - When a problem is solved, prompt to save to the session PDF, then show a "New Problem" dialogue.
- **[High Priority] Exit/Download Flow:**
  - On exit, if there are solved problems in the session PDF, prompt the user to download.
  - Ask for the student's name to place at the top of the PDF (for turning in homework).
- **Process Over Product:**
  - Allow users to "force finish" a problem even if the answer is incorrect or incomplete.
  - Capture the student's work and explanation in the PDF report regardless of correctness.

## 4. Visual Processing (Reducing Clutter & Tracking Issues)
- **Dyslexia-Friendly Fonts & Spacing:**
  - Integrate OpenDyslexic or similar fonts. Controls for line/character spacing.
- **Focus Mode:**
  - "Blinders" view highlighting only the current step, dimming previous steps.
- **Color Coding:**
  - Auto color-code variables vs. constants (e.g., `x` = blue, numbers = black).

## 5. Executive Function (Supporting Planning & Memory)
- **Step-by-Step Scaffolding:**
  - "What's Next?" hints suggesting the *type* of move without giving the answer.
- **Reference Shelf:**
  - Side panel with formula sheets or worked examples for the current problem type.
- **Non-Judgmental Error Analysis:**
  - Highlight *where* logic broke (e.g., "Check the sign changes") rather than "Wrong".

## 6. Workspace Customization
- **Graph Paper Overlays:** Digital graph paper background for alignment.
- **Customizable Buttons:** Pin most-used operations as one-tap large buttons.

## 7. Recently Completed Features (Feb 2026)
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

## 8. Known Issues & Feedback (iPad/Mobile Focus)
- **Drawing Experience:**
  - Canvas is too small on iPad; needs to be larger/responsive.
  - palm rejection issues (writing triggers scrolling/other elements).
  - Latency/Responsiveness needs improvement.
- **Voice Interactions:**
  - "Vocal next step" sometimes hangs on "Processing..." indefinitely.
- **Logic/State:**
  - Reaching the final step (e.g. "x=5") via voice/draw doesn't always auto-trigger "Solved" state; currently requires manual entry in the specific "Solve" box.
- **Deployment/PWA:**
  - **[High Priority]** Configure as a Progressive Web App (PWA) so it can be installed on iPad home screen (full screen, no browser chrome).
