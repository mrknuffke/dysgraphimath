# DysgraphiMath Testing Guide

Comprehensive walkthrough checklist for verifying all features work correctly. Test on both desktop and mobile/iPad for full coverage.

---

## Landing Page

- [ ] App loads at `/` without errors
- [ ] Three mode cards display: Clean Up My Work, Solve Step-by-Step, Grid Paper
- [ ] Student name input saves to localStorage and persists across refreshes
- [ ] Dark mode toggle works and persists
- [ ] About modal opens and shows per-mode user guides
- [ ] Each mode card navigates to the correct mode
- [ ] PWA install prompt appears (on supported browsers)

## Mode 1: Clean Up My Work

### Upload Phase
- [ ] Drop zone accepts drag-and-drop image files
- [ ] Drop zone click opens file picker
- [ ] "Take Photo" button opens camera on mobile/iPad
- [ ] HEIC/HEIF files from iPhone are auto-converted to JPEG
- [ ] PDF files can be uploaded
- [ ] Large files do not crash the app
- [ ] Error message displays if file processing fails

### Processing Phase
- [ ] Loading spinner shows during AI processing
- [ ] Status text says "Cleaning up your work..."

### Review Phase
- [ ] Side-by-side layout: original image left, editable text right
- [ ] Text is editable in the textarea
- [ ] Mic button records audio and inserts transcribed text at cursor position
- [ ] "Copy Text" button copies to clipboard with feedback
- [ ] "Export PDF" opens export options modal with student name and topic fields
- [ ] PDF generates with student name, topic, date, and cleaned text
- [ ] "Upload Another" resets to upload phase
- [ ] Home button returns to landing page

## Mode 2: Solve Step-by-Step

### Session Setup
- [ ] "Ready to Work?" modal appears on entering solver mode
- [ ] Student name input pre-fills from localStorage
- [ ] Magic Start: typing a topic description (e.g., "algebra word problems") generates an AI problem
- [ ] Magic Start: typing an equation directly (e.g., "2x + 5 = 15") loads it as a custom problem
- [ ] Mic button records and transcribes speech into the text input
- [ ] Drop zone accepts file uploads (photo/PDF of worksheet)
- [ ] "Take Photo" button opens camera on mobile/iPad
- [ ] HEIC files from drop zone are converted and processed
- [ ] "Draw It" button opens the draw-to-solve modal
- [ ] X button closes the modal and returns to home (when no problem loaded)
- [ ] Multi-problem detection: uploading a worksheet with multiple equations queues them

### Solving Workspace
- [ ] Problem header shows topic, subtopic, and problem text
- [ ] Initial equation displays in the steps area
- [ ] Command bar accepts text input for operations
- [ ] Operations panel opens and shows categorized operations
- [ ] Click-to-select: tapping an equation term shows contextual actions
- [ ] Step editing: clicking a step equation or description opens inline edit
- [ ] Voice input records and executes math commands

### Operations (verify each works without errors)
- [ ] Add both sides (e.g., "add 5")
- [ ] Subtract both sides (e.g., "subtract 3")
- [ ] Multiply both sides (e.g., "multiply by 2")
- [ ] Divide both sides (e.g., "divide by 4")
- [ ] Distribute
- [ ] Combine like terms
- [ ] Simplify
- [ ] Factor
- [ ] Explicit solve (e.g., typing "x = 5")

### Navigation
- [ ] Undo removes the last step
- [ ] "Mark Solved" marks problem complete and shows completion modal
- [ ] Next problem advances to the next queued problem
- [ ] Previous problem goes back to the last visited problem
- [ ] Queue indicator shows remaining problem count
- [ ] "Skip" button advances without solving

### Session Completion
- [ ] Completion modal shows with student name, topic, and explanation fields
- [ ] "Finish & Download Report" generates session PDF with all problems
- [ ] Session PDF includes student name, topic, date, and per-problem steps
- [ ] Session PDF uses 2-column compact layout with status badges (SOLVED/IN PROGRESS/NOT STARTED)
- [ ] "End Session" badge in header opens export modal with student name and topic
- [ ] After export, session resets and setup modal appears

### Word Problems
- [ ] Word problem text displays in a styled block
- [ ] Initial equation shows "?" requiring student to set up the equation
- [ ] Student can type their equation as the first step
- [ ] Solving proceeds normally after equation setup

## Mode 3: Grid Paper

### Blank Grid
- [ ] Paper size toggle: A4 and A3
- [ ] Grid style toggle: Boxes and Dots
- [ ] Cell size toggle: Small (5mm), Medium (8mm), Large (12mm)
- [ ] Page count control: increment/decrement, range 1-20
- [ ] "Generate Blank Grid Paper" opens export options modal
- [ ] PDF generates with correct grid pattern, student name, and topic in header

### Worksheet Maker
- [ ] Drop zone accepts photo/PDF of problem set
- [ ] "Take Photo" button opens camera on mobile/iPad
- [ ] HEIC files are converted before processing
- [ ] AI extracts problems and displays them in an editable list
- [ ] Individual problems can be edited or removed
- [ ] "Generate Worksheet PDF" opens export options modal
- [ ] PDF has one problem per page with grid work space below
- [ ] Student name and topic appear in each page header
- [ ] "Start Over" clears extracted problems

## Visual Settings (Mode 2)

- [ ] Dyslexia font toggle switches to OpenDyslexic
- [ ] Line height slider adjusts spacing
- [ ] Syntax highlighting toggle enables/disables color coding
- [ ] Background style: plain, grid lines, dots
- [ ] Settings persist during the session
- [ ] Grid/dots backgrounds show through the steps area

## Accessibility

- [ ] All interactive elements are keyboard-accessible
- [ ] Dark mode has sufficient contrast ratios
- [ ] Font sizes are readable on mobile
- [ ] Touch targets are large enough on mobile (44px minimum)

## Cross-Platform

- [ ] Desktop: Chrome, Firefox, Safari -- all modes functional
- [ ] iPad: Touch interactions, camera capture, file upload
- [ ] iPhone: Camera capture, HEIC conversion, responsive layout
- [ ] Android: Camera capture, file upload, responsive layout

## PDF Export (all modes)

- [ ] Student name appears in PDF headers
- [ ] Topic/title appears in PDF headers when provided
- [ ] Date appears in PDF
- [ ] Content is properly paginated (no cut-off text)
- [ ] File downloads with descriptive filename

## Error Handling

- [ ] No API key: app shows fallback problem instead of crashing
- [ ] Network failure during AI call: error message displays, app remains usable
- [ ] Invalid file upload: error message displays
- [ ] HEIC conversion failure: error message with suggestion to convert manually
- [ ] Console: no unhandled promise rejections or React warnings in normal use
