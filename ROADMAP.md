# DysgraphiMath Roadmap

## Current Capabilities

### Core Architecture
- **Three-Mode Landing Page**: Students choose between Clean Up, Solve, or Grid Paper modes from a card-based home screen
- **Student Name**: Captured once on landing page, persisted to localStorage, used across all PDF outputs
- **Dark Mode**: System-wide toggle available on every screen
- **PWA**: Installable as an app for distraction-free use on iPad and other devices

### Mode 1: Clean Up My Work
- **Handwriting OCR**: Upload a photo/scan of handwritten work, AI converts to clean digital text
- **HEIC Support**: iPhone photos auto-converted to JPEG for display and processing
- **Side-by-Side Review**: Original image next to editable cleaned text
- **Speech-to-Text Editing**: Mic button for dictating corrections at cursor position
- **Layout Preservation**: Maintains numbering, diagrams (as bracket descriptions), crossed-out work (as strikethrough)
- **Export**: Copy to clipboard or download as PDF with student name and topic
- **Camera Capture**: Dedicated "Take Photo" button for mobile/iPad camera access

### Mode 2: Solve Step-by-Step
- **Stepwise Solver**: AI-driven engine that handles the mechanics of solving
- **Multi-Modal Input**: Unified Command Bar for Voice, Text, Drawing, and Photo input
- **Multi-Problem Sessions**: Queue management for batch-processing assignments with back/forward navigation
- **Operations Panel**: Categorized clickable math operations (basic, powers/roots, logs/trig, algebra including distribute and expand)
- **Visual Settings**: Dyslexia-friendly font, adjustable line spacing, syntax highlighting toggle, workspace backgrounds (plain/grid/dots)
- **Reference Shelf**: Context-aware formula sheets
- **Coaching Mode**: "I'm Stuck" guidance without revealing answers
- **Session Reports**: Compact 2-column A4 PDF with all problems, steps, and topic/title headers
- **Step Editing**: Click-to-edit equations and descriptions inline with pencil icon
- **Camera Capture**: Dedicated "Take Photo" button for mobile/iPad camera access in session setup

### Mode 3: Grid Paper
- **Blank Grid/Dot Paper**: A4 or A3, boxes or dots, configurable cell sizes (5/8/12mm), multi-page
- **Worksheet Maker**: Upload a problem set (photo/PDF), AI extracts problems, generates one-problem-per-page worksheets with grid work space below
- **Camera Capture**: Dedicated "Take Photo" button for mobile/iPad camera access
- **Export Options**: Student name and topic/title prompt before PDF generation, shown in document headers

### Accessibility
- **OpenDyslexic Font**: CDN-loaded, togglable via Visual Settings
- **Line Height Control**: Adjustable via range slider
- **Syntax Highlighting**: Color-coded variables, operators, and functions (togglable)
- **Workspace Backgrounds**: Plain, grid lines, or dot paper
- **High Contrast**: Dark mode with adjusted color palette

---

### Content System
- **Word Problem Support**: Full narrative word problems displayed with styled text blocks and operation framing
- **Operation Types**: Problems labeled with "Solve:", "Simplify:", "Evaluate:", "Determine:", "Factor:" as appropriate
- **Visual Content**: Tables, diagrams, and images in problem stems that persist through solving steps
- **Curriculum Integration**: `curriculum/` directory for uploading materials for AI analysis and integration
- **Content Playbook**: `PLAYBOOK.md` with checklists for adding new problem types, input formats, and answer types

---

## Upcoming Features

### Medium Priority
- **[Bug] Scan Worksheet mode**: Needs a formal test pass to confirm it's working correctly after recent changes
- **[UI/UX] Problem stem in Scan Worksheet**: Problem stem currently hidden during solving — should remain visible
- **[UI/UX] Scratch space between steps**: Add intermediate work area for multi-step mental math between formal steps
- **[UI/UX] Toast notification system**: Replace `alert()` calls with in-app toasts; error recovery fallback in Cleanup mode
- **[Feature] Higher-level math**: After 8th-grade core is solid, extend AI prompts and problem library for Algebra 2 / Pre-Calc / Calc
- **[Feature] Step setup via voice**: "I want to set up my solution… 1st I want to do X" — deferred, needs new session state model

### Longer Term
- **Saved Sessions**: Persist session data to allow resuming work across browser sessions
- **Teacher Dashboard**: View student progress and session reports
- **Inequality Solving**: Support for `<`, `>`, `<=`, `>=` with number line display
- **Collaborative Mode**: Share workspace state between student and teacher in real time
