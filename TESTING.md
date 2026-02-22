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

## Offline Mode (v3.6.0)

- [ ] Disconnect from internet - orange offline banner appears at top
- [ ] Banner shows clear message about offline mode and what's available
- [ ] Voice button disabled with tooltip "Voice requires internet"
- [ ] Image upload disabled with tooltip "Image upload requires internet"
- [ ] Draw button disabled with tooltip "Drawing requires internet"
- [ ] Magic Start disabled with tooltip "AI problem generation requires internet"
- [ ] Local math operations (add, subtract, multiply, divide, etc.) still work offline
- [ ] Reconnect to internet - offline banner disappears automatically
- [ ] All features re-enable when back online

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
- [ ] "Ready to Work?" modal appears on entering solver mode (unless resuming)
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

### Session Resume (v3.6.0)
- [ ] Complete a partial session and close the app
- [ ] Reopen the app and enter Solve mode
- [ ] Resume modal appears showing session details
- [ ] Session timestamp shows "X minutes/hours/days ago"
- [ ] Progress summary shows "X of Y problems completed"
- [ ] Current problem name displays
- [ ] Steps completed count displays
- [ ] "Resume Session" button restores all state (problem, queue, steps, visual settings)
- [ ] "Start Fresh" button clears saved session and starts new
- [ ] Cancel button closes modal and shows setup
- [ ] Session auto-saves every 2 seconds while working
- [ ] Sessions older than 7 days are automatically cleared

### Solving Workspace
- [ ] Problem header shows topic, subtopic, and problem text
- [ ] Initial equation displays in the steps area
- [ ] Command bar accepts text input for operations
- [ ] Operations panel opens and shows categorized operations
- [ ] Click-to-select: tapping an equation term shows contextual actions
- [ ] Step editing: clicking a step equation or description opens inline edit
- [ ] Voice input records and executes math commands
- [ ] Voice transcription window shows enlarged (12rem height) with amber border
- [ ] Transcription text is readable and scrollable if long

### Voice Command System (v3.8.0)

**Architecture Verification:**
- [ ] Voice commands use the same execution pipeline as text commands
- [ ] Toast appears showing "I heard: {transcript}" after each voice command
- [ ] Voice commands execute immediately (no confirmation modal)
- [ ] Failed voice commands can be undone with Ctrl+Z or Undo button

**Basic Operations via Voice:**
- [ ] Say "add 5" - should add 5 to both sides
- [ ] Say "subtract 3" - should subtract 3 from both sides
- [ ] Say "multiply by 2" - should multiply both sides by 2
- [ ] Say "divide by 4" - should divide both sides by 4
- [ ] Say "distribute" - should distribute/expand expressions
- [ ] Say "combine like terms" - should combine like terms
- [ ] Say "simplify" - should simplify both sides
- [ ] Say "factor" - should factor the expression

**Strategic Intents via Voice (NEW - these should now work):**
- [ ] Say "set the equation equal to zero" - should move all terms to one side
- [ ] Say "move x to the left side" - should subtract x from both sides
- [ ] Say "move the constant to the right" - should subtract the constant appropriately
- [ ] Say "get x by itself" - should perform appropriate isolation steps
- [ ] Say "square both sides" - should square both sides
- [ ] Say "take the square root of both sides" - should apply sqrt to both sides

**Natural Language via Voice:**
- [ ] Say "I want to add five to both sides" - should execute add operation
- [ ] Say "let's divide everything by two" - should execute divide operation
- [ ] Say "can you simplify this" - should execute simplify operation
- [ ] Say conversational command variations - should execute via AI fallback

**Error Handling:**
- [ ] Say unintelligible phrase - should show error toast
- [ ] Say non-math command - should show "could not understand" message
- [ ] Microphone permission denied - should show error message
- [ ] Offline mode - voice button should be disabled with tooltip

**Transcript Accuracy:**
- [ ] Math vocabulary: "equals", "plus", "minus", "times", "divided by"
- [ ] Number words: "five", "ten", "twenty" convert to digits
- [ ] Special math terms: "squared", "cubed", "square root of"
- [ ] Mixed format: "2x plus 3" or "two x plus three"

**Comparison with Text Input:**
- [ ] Type "add 5" and say "add 5" - should produce identical results
- [ ] Type "set equal to zero" and say "set the equation equal to zero" - should produce identical results
- [ ] Type complex command and say equivalent - should produce identical results

### Hints & Tutoring (v3.6.0)
- [ ] Open tutor modal with greeting message
- [ ] "Get Hint" button appears in hint shortcuts section
- [ ] Click "Get Hint" - receive Level 0 hint (gentle nudge)
- [ ] Click "Get Hint" again - receive Level 1 hint (more direction)
- [ ] Click "Get Hint" again - receive Level 2 hint (specific action)
- [ ] Click "Get Hint" again - receive Level 3 hint (detailed instruction)
- [ ] Each hint level shows appropriate indicator message
- [ ] Type "I'm stuck" - receives structured hint instead of AI response
- [ ] Ask a specific question - receives AI tutor response
- [ ] Hints analyze current equation state correctly
- [ ] Hints suggest appropriate next step based on equation structure

### Operations (verify each works without errors)

**Basic Operations:**
- [ ] Add both sides (e.g., "add 5")
- [ ] Subtract both sides (e.g., "subtract 3")
- [ ] Multiply both sides (e.g., "multiply by 2")
- [ ] Divide both sides (e.g., "divide by 4")
- [ ] Distribute
- [ ] Combine like terms
- [ ] Simplify
- [ ] Factor
- [ ] Explicit solve (e.g., typing "x = 5")

**Inequality Operations (v3.7.0):**
- [ ] Start with inequality: "2x + 3 < 10"
- [ ] Subtract 3 from both sides - inequality direction unchanged
- [ ] Divide by 2 - inequality direction unchanged
- [ ] Multiply both sides by -1 - inequality flips from < to >
- [ ] Divide both sides by -2 - inequality flips appropriately
- [ ] Operations panel shows "Inequality Operations" category
- [ ] "Multiply by negative" operation available
- [ ] "Divide by negative" operation available
- [ ] All inequality symbols work: <, >, <=, >=

### Navigation & Keyboard Shortcuts
- [ ] Undo removes the last step
- [ ] Redo button restores undone step
- [ ] Ctrl+Z triggers undo
- [ ] Ctrl+Y or Ctrl+Shift+Z triggers redo
- [ ] Ctrl+S opens settings modal
- [ ] Ctrl+N goes to next problem
- [ ] Ctrl+P goes to previous problem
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
- [ ] File size >20MB: toast error message appears
- [ ] HEIC conversion failure: error message with suggestion to convert manually
- [ ] OCR failure in Cleanup Mode: moves to review phase with empty textarea for manual entry
- [ ] Console: no unhandled promise rejections or React warnings in normal use

## Toast Notifications (v3.5.0)

- [ ] Success toasts appear green with checkmark
- [ ] Error toasts appear red with alert icon
- [ ] Warning toasts appear orange
- [ ] Info toasts appear blue
- [ ] Toasts auto-dismiss after timeout
- [ ] Multiple toasts stack vertically
- [ ] Toast close button works
- [ ] No blocking alert() dialogs appear anywhere

## Webcam Capture (v3.5.0)

- [ ] Desktop: "Take Photo" opens webcam preview modal
- [ ] Camera preview shows live feed
- [ ] Flip camera button works (if multiple cameras)
- [ ] Capture button takes photo and closes modal
- [ ] Cancel button closes modal without capture
- [ ] Mobile: "Take Photo" opens native camera (no modal)
- [ ] Webcam unavailable: falls back to file picker gracefully

## Code Architecture (v3.9.1)

### State Management Refactor
- [ ] Solver state managed by `useSolverState` hook in `src/utils/useSolverState.js`
- [ ] App.jsx is now a thin render shell (~429 lines, down from 1264)
- [ ] Hook accepts dependencies: `{ toast, isOnline, isRecording, startRecording, stopRecording }`
- [ ] Hook returns clean API with ~40 properties/handlers
- [ ] Session persistence works via hook
- [ ] Session resume works via hook

### Command Parsing Deduplication
- [ ] `parseCommandToOperation()` in `src/utils/commandParser.js` handles all text commands
- [ ] StepsDisplay inline input uses shared parser
- [ ] CommandBar uses shared parser
- [ ] No duplicate regex patterns across files
- [ ] Local operations (add, subtract, etc.) parse correctly via shared utility
- [ ] Returns `{ opId, opValue }` or `null` consistently

### Integration Testing
- [ ] All solver features work with new hook architecture
- [ ] Voice commands work with refactored state
- [ ] Text commands work with refactored state
- [ ] Problem queue navigation works
- [ ] Undo/redo works
- [ ] Session persistence and resume work
- [ ] Multi-problem upload/queueing works
- [ ] All modals open/close correctly
- [ ] No regressions in existing functionality
