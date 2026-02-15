# DysgraphiMath Roadmap

## Current Capabilities

### Core Architecture
- **Three-Mode Landing Page**: Students choose between Clean Up, Solve, or Grid Paper modes from a card-based home screen
- **Student Name**: Captured once on landing page, persisted to localStorage, used across all PDF outputs
- **Dark Mode**: System-wide toggle available on every screen
- **PWA**: Installable as an app for distraction-free use on iPad and other devices

### Mode 1: Clean Up My Work
- **Handwriting OCR**: Upload a photo/scan of handwritten work, AI converts to clean digital text
- **Side-by-Side Review**: Original image next to editable cleaned text
- **Layout Preservation**: Maintains numbering, diagrams (as bracket descriptions), crossed-out work (as strikethrough)
- **Export**: Copy to clipboard or download as PDF

### Mode 2: Solve Step-by-Step
- **Stepwise Solver**: AI-driven engine that handles the mechanics of solving
- **Multi-Modal Input**: Unified Command Bar for Voice, Text, Drawing, and Photo input
- **Multi-Problem Sessions**: Queue management for batch-processing assignments with back/forward navigation
- **Operations Panel**: Categorized clickable math operations (basic, powers/roots, logs/trig, algebra including distribute and expand)
- **Visual Settings**: Dyslexia-friendly font, adjustable line spacing, syntax highlighting toggle, workspace backgrounds (plain/grid/dots)
- **Reference Shelf**: Context-aware formula sheets
- **Coaching Mode**: "I'm Stuck" guidance without revealing answers
- **Session Reports**: Compact 2-column A4 PDF with all problems and steps

### Mode 3: Grid Paper
- **Blank Grid/Dot Paper**: A4 or A3, boxes or dots, configurable cell sizes (5/8/12mm), multi-page
- **Worksheet Maker**: Upload a problem set (photo/PDF), AI extracts problems, generates one-problem-per-page worksheets with grid work space below

### Accessibility
- **OpenDyslexic Font**: CDN-loaded, togglable via Visual Settings
- **Line Height Control**: Adjustable via range slider
- **Syntax Highlighting**: Color-coded variables, operators, and functions (togglable)
- **Workspace Backgrounds**: Plain, grid lines, or dot paper
- **High Contrast**: Dark mode with adjusted color palette

---

## Upcoming Features
- **Saved Sessions**: Persist session data to allow resuming work across browser sessions
- **Teacher Dashboard**: View student progress and session reports
- **Expanded Problem Types**: System of equations, graphing, geometry proofs
- **Collaborative Mode**: Share workspace state between student and teacher in real time
