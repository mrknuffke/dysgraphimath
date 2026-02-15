# Dysgraphia Accessibility Roadmap

## Current Capabilities (v2.1)
The following features are fully implemented and live in the current version of DysgraphiMath.

### Core Architecture
- **Stepwise Solver**: AI-driven engine that handles the mechanics of solving, allowing students to focus on logic.
- **Multi-Modal Input**: Unified Command Bar for Voice, Text, Drawing, and Photo input.
- **Multi-Problem Sessions**: Queue management for batch-processing assignments (PDF/Image upload or multi-line text).
- **Manual Completion Flow**: Non-intrusive workflow allowing students to control when to finish or advance.
- **State Management**: Robust history tracking with Undo/Redo via `ProblemContext`.

### Input & Accessibility
- **Voice Control**: Speech-to-text for mathematical commands ("Subtract 5", "Solve for x").
- **Handwriting Recognition**: Digitizes handwritten math from photos or the drawing canvas.
- **Visual Settings**:
    - **Dyslexia Support**: OpenDyslexic font and adjustable line height.
    - **High Contrast**: Syntax highlighting for variables and operators.
    - **Backgrounds**: Grid, Dots, or Plain paper styles.
- **Reference Shelf**: Context-aware formula sheets for Algebra and Geometry.

### Scaffolding & Coaching
- **Gemini Tutor**: Conversational sidebar for concept explanation.
- **Coaching Mode**: "I'm Stuck" button provides step-by-step guidance without revealing answers.
- **Hint System**: Suggests the next logical move.

### Output
- **Session Reports**: PDF generation including:
    - Student Name and Date.
    - Step-by-step history of every problem.
    - Success/Failure status.
    - "Explain Your Thinking" notes.

---

## Upcoming Features
- **Mode 1: Work Cleanup & Digitization**: A dedicated mode that takes student work (photos/scans) and cleans it up into a clear, digital format for export, focusing on legibility and presentation rather than solving.
