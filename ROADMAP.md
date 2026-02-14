# Dysgraphia Accessibility Roadmap

Features and improvements to make DysgraphiMath as useful as possible for students with dysgraphia.

## 1. Input & Output (Minimizing Motor Demand)
- **[High Priority] Advanced Speech-to-Math:**
  - Support "Speak to Edit" (e.g., "Change the 5 to a 3").
  - Mathematical dictation for complex symbols without needing to write.
- **[High Priority] Handwriting Recognition (Digital Ink):**
  - Write on tablet/screen with finger or stylus → immediately convert to clean, typed math.
  - **Voice/text correction:** After conversion, allow the student to edit the result by speaking or typing (e.g., "That should be a 7, not a 1").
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
- **Description-style generators:** For units like Scale Drawings, Constructions, Data/Statistics — generate text-based problems (word problems, conceptual questions). The student still benefits from voice/click interaction without writing.
- **Gemini-powered problem generation:** For units without hand-coded generators, use Gemini to dynamically create grade-appropriate problems given the unit and subtopic.
- **Tag problems by type:** Mark each problem as `equation` or `descriptive` so the UI can adapt (e.g., show a text workspace instead of an equation solver for descriptive problems).

## 3. Session Flow & PDF Output
- **[High Priority] "Problem Complete" Flow:**
  - When a problem is solved, prompt to save to the session PDF, then show a "New Problem" dialogue.
- **[High Priority] Exit/Download Flow:**
  - On exit, if there are solved problems in the session PDF, prompt the user to download.
  - Ask for the student's name to place at the top of the PDF (for turning in homework).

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
