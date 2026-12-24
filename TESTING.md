# DysgraphiMath Testing Guide

Run the automated tests first: `npm test -- --run`. They cover the solver, line checking, command parsing, equation drawing and the AI endpoint.

Comprehensive walkthrough checklist for verifying all features work correctly. Test on both desktop and mobile/iPad for full coverage.

---

## Landing Page

- [ ] App loads at `/` without errors
- [ ] Four mode cards display: Clean Up My Work, Solve Step-by-Step, Grid Paper, Think Out Loud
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

### Notebook (v3.19.0)
- [ ] Equals signs line up from line to line
- [ ] With many lines, the page scrolls and the problem stays at the top
- [ ] Typing shows a typeset preview; typing "subtract 5" shows "Step: Subtract 5 from both sides"
- [ ] "Copy last line", "Copy down" and the Up arrow each put a line in the box, with the cursor at the end
- [ ] Pencil: the line opens in the line box; saving brings back anything half-typed
- [ ] Tapping `2x` in `2x = 10` offers "Divide both sides by 2"
- [ ] Steps panel: "Subtract ___" puts "subtract " in the box, ready for a number
- [ ] Graph button draws both sides and returns to the work
- [ ] Exponents and fractions display correctly in every line, with syntax highlighting on and off
- [ ] Settings: "Check my lines: When I ask" shows no marks and no "Done" until "Check my work" is tapped
- [ ] Settings: scratch work typed under a line is still there after reloading and resuming

### Math Keypad (v3.19.0)
- [ ] Opens by default on an iPad or phone, and the device keyboard stays away
- [ ] "Keyboard" switches to the device keyboard; the choice is remembered
- [ ] Every key types what it shows, at the cursor, without losing the cursor
- [ ] Delete removes " + " in one press
- [ ] A problem in `p` puts a `p` key first
- [ ] Phone, iPad portrait and iPad landscape: nothing is cut off, and at least two lines of work show with the keypad open

### Student-Written Lines (v3.18.0)
- [ ] For `2x + 5 = 15`, type `2x = 10` - line is added with no mark
- [ ] Type `x = 5` - problem shows as solved
- [ ] For `2x + 5 = 15`, type `2x = 20` - line is added and marked "Check this line"
- [ ] Type `x = 10` after that - not marked against the line above, and not shown as solved
- [ ] Tap the pencil on the marked line, change it to `2x = 10`, save - its mark clears and the next line gets one
- [ ] For `x^2 = 9`, type `x = 3` - marked as missing a solution
- [ ] For `x^2 = 9`, type `x = 3 or x = -3` - solved
- [ ] Undo, then start a new problem - Redo is disabled
- [ ] Paste three problems, one per line - all three load
- [ ] Paste a word problem - it asks for an equation, then checks later lines against it

### Without the AI (v3.18.0)
- [ ] Turn off the network: typing equations, lines and named steps still works
- [ ] With the AI failing, asking for a topic shows an error and keeps the setup box open
- [ ] With the AI failing, an unrecognized step suggests typing the next line

### Solver Edge Cases (v3.18.0)
- [ ] `x^2 - 5x + 6 = 0`, "factor", "set each factor to zero", `x = 2 or x = 3` - solved
- [ ] "divide by 0" and, on `2x = 5x`, "divide by x" - explained, nothing added
- [ ] `-2x < 6`, "divide by -2" - gives `x > -3`

### Practice problems (v3.22.0)

- [ ] Typing a topic ("IM-2 dilations", "Grade 7 unit rates") opens a problem on that topic, and Formulas shows a matching sheet
- [ ] If the AI can't answer, a message says so and the setup window comes back

### Installed app (v3.21.0)

- [ ] Add to Home Screen on an iPad: the icon shows, and the app turns with the device
- [ ] Text uses the rounded Plus Jakarta Sans font on the deployed site, not the system font

### AI errors and the optional passcode (v3.20.0)

- [ ] With no `FAMILY_PASSCODE` in Vercel, the AI works and never asks for one

With `FAMILY_PASSCODE` set:

- [ ] First AI use on a device asks for the passcode. A wrong one is refused, the right one finishes the same request
- [ ] Reload and use the AI again: not asked
- [ ] "Not now" explains that the AI needs the passcode, and keeps what was typed
- [ ] Passcode works with different capitals, spaces and dashes

Either way:

- [ ] Turn off the network: the message mentions the internet

### Writing by hand (v3.20.0)

- [ ] Draw, write a line with a decimal point, "Read it" - the point stays on the pad and in what was read
- [ ] "Add line" puts it on the page and clears the pad. "Fix it" moves it to the line box
- [ ] Write a wrong line, like `2x = 11` under `2x + 5 = 15` - it is read as written, not corrected
- [ ] Write two lines, then "Add 2 lines"
- [ ] iPad with a pencil: rest a hand on the pad while writing - no stray marks
- [ ] iPad: write quickly - no strokes go missing
- [ ] Setup, "Draw It" - the writing pad is in front and the problem can be started

### Files (v3.20.0)

- [ ] Full-size phone photo, taken sideways, on the deployed site: accepted and upright in Clean Up, Grid and setup
- [ ] iPhone HEIC photo: accepted, or explains what to do
- [ ] Export PDF works in Clean Up (page and batch), Grid (blank and worksheet) and Solve. Photos are not stretched
- [ ] Clean Up and Think Out Loud: after an AI error, "Try again" works without redoing the photo or recording

### Voice Command System (v3.8.0)

**Architecture Verification:**
- [ ] Voice commands use the same execution pipeline as text commands
- [ ] What was heard waits in the line box with a preview. Enter or the arrow button runs it
- [ ] Say a wrong line, like "two x equals eleven" - it is written exactly as said
- [ ] Say "twenty five" - it becomes 25
- [ ] Record silence - it says no words were heard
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
- [ ] All inequality symbols work: <, >, <=, >=

### Navigation & Keyboard Shortcuts
- [ ] Undo removes the last step
- [ ] Redo button restores undone step
- [ ] Ctrl+Z triggers undo
- [ ] Ctrl+Y or Ctrl+Shift+Z triggers redo
- [ ] Ctrl+S opens settings modal
- [ ] Ctrl+P opens the print window
- [ ] With several problems, the arrows move between them and "2 of 3" updates
- [ ] Going back and forth keeps the work on every problem
- [ ] New, then close: still on the same problem. New, then a problem: it goes ahead of the ones waiting
- [ ] "I'm done with this one" appears only for answers the app can't check, such as `2x + y = 5`

### Printing (v3.19.0)
- [ ] Print shows every problem with work, as typeset math, with name, title, date and explanation
- [ ] The printed page has no buttons, marks or scratch work, and is black on white in dark mode
- [ ] On an iPad: Print opens the system print window; saving it as a PDF works
- [ ] "Download report" saves the compact PDF and keeps the session
- [ ] "Start a new session" asks first, then clears everything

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

## Desmos Calculator Panel (v3.13.0)

### Toggle Button Visibility
- [ ] Landing page: no "Calc" button visible
- [ ] Cleanup mode: "Calc" button present in header controls
- [ ] Solver mode: "Calc" button present in header controls
- [ ] Think Out Loud mode: "Calc" button present in header controls
- [ ] Grid Paper mode: no "Calc" button visible

### Panel Open/Close
- [ ] Click "Calc" button -- Desmos panel slides open to the right of workspace
- [ ] Main content shrinks to accommodate panel (side-by-side layout)
- [ ] Click "Calc" button again -- panel closes, main content expands back
- [ ] Click X button inside panel header -- panel closes
- [ ] "Calc" button shows active state (accent color) when panel is open

### Calculator Types
- [ ] Panel opens with Scientific Calculator by default (first use)
- [ ] "Scientific" toggle button highlighted when scientific calculator is active
- [ ] Click "Graphing" toggle -- graphing calculator appears
- [ ] "Graphing" toggle button highlighted when graphing calculator is active
- [ ] Switch back to "Scientific" -- previous scientific calculator state preserved
- [ ] Switch back to "Graphing" -- previous graphing calculator state preserved
- [ ] Calculator type preference persists across page refreshes (localStorage)

### Calculator Functionality
- [ ] Scientific calculator loads fully and is interactive
- [ ] Graphing calculator loads fully and is interactive
- [ ] Can type expressions and get results in scientific calculator
- [ ] Can graph equations in graphing calculator
- [ ] Clipboard operations work within calculator (copy/paste)

### Layout and Responsiveness
- [ ] Panel does not overlap or hide the main content
- [ ] Panel width is approximately 420px on desktop
- [ ] Panel width reduces to ~340px on tablets (769-1024px)
- [ ] Panel and toggle button hidden on screens below 768px
- [ ] Dark mode: panel header adapts to dark theme, iframe stays light (expected)
- [ ] Panel does not appear in print output

### Cross-Mode Behavior
- [ ] Open panel in Solver, switch to Cleanup -- panel stays open
- [ ] Open panel in Cleanup, switch to Think Out Loud -- panel stays open
- [ ] Open panel in any mode, switch to Grid Paper -- panel auto-closes
- [ ] Open panel in any mode, go to landing page -- panel auto-closes
- [ ] Return to a mode after auto-close -- panel stays closed (user must re-open)

---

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
- [ ] `parseCommandToOperation()` in `src/utils/commandParser.ts` handles all text commands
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

---

## Integrated Math I (IM-1 / Grade 9) Curriculum (v3.12.0)

### Magic Start Recognition
- [ ] "IM-1 sequences" generates arithmetic or geometric sequence problem
- [ ] "IM1 transformations" generates coordinate transformation problem
- [ ] "IM 1 linear functions" generates slope/intercept problem
- [ ] "Integrated Math I systems" generates system of equations
- [ ] "Integrated Math 1 quadratic" generates quadratic problem

### Unit 1: Sequences and Patterns
- [ ] Magic Start: "IM-1 arithmetic sequence" generates nth term problem with a₁ and d given
- [ ] Problem displays proper sequence notation: aₙ = a₁ + (n-1)d
- [ ] Magic Start: "IM-1 geometric sequence" generates nth term problem with a₁ and r given
- [ ] Geometric sequence uses notation: aₙ = a₁·r^(n-1)
- [ ] Reference panel shows "Sequences" sheet with formulas
- [ ] Problems use integer values and reasonable term positions (n = 5-12 for arithmetic, n = 3-6 for geometric)

### Unit 2: Rigid Transformations and Congruence
- [ ] Magic Start: "IM-1 translation" generates coordinate shift problem
- [ ] Translation format: (x, y) → (x+a, y+b)
- [ ] Magic Start: "IM-1 reflection" generates reflection problem (over x-axis or y-axis)
- [ ] Reflection over x-axis: (x, y) → (x, -y)
- [ ] Reflection over y-axis: (x, y) → (-x, y)
- [ ] Magic Start: "IM-1 rotation" generates 90° counterclockwise rotation
- [ ] Rotation format: (x, y) → (-y, x)
- [ ] Magic Start: "IM-1 congruence" generates triangle congruence problem
- [ ] Reference panel shows "Coordinate Geometry" sheet for transformations
- [ ] Reference panel shows "Triangle Properties" sheet for congruence

### Unit 3: Linear Functions
- [ ] Magic Start: "IM-1 slope" generates slope calculation from two points
- [ ] Slope formula displayed: m = (y₂-y₁)/(x₂-x₁)
- [ ] Magic Start: "IM-1 slope-intercept" generates y = mx + b problem
- [ ] Magic Start: "IM-1 equation from points" generates point-to-equation problem
- [ ] Magic Start: "IM-1 horizontal line" or "vertical line" generates appropriate problem
- [ ] Horizontal line: y = k format
- [ ] Vertical line: x = h format
- [ ] Reference panel shows "Linear Functions & Equations" sheet
- [ ] Problems use integer slopes and y-intercepts

### Unit 4: Linear Equations and Systems
- [ ] Magic Start: "IM-1 multi-step equation" generates equation with variables on both sides
- [ ] Magic Start: "IM-1 system by substitution" generates 2-equation system
- [ ] Magic Start: "IM-1 system by elimination" generates 2-equation system
- [ ] System problems provide two linear equations
- [ ] Solutions are integer coordinate pairs
- [ ] Reference panel shows "Systems of Equations" sheet
- [ ] Reference panel shows "Linear Functions & Equations" for multi-step

### Unit 5: Coordinate Geometry
- [ ] Magic Start: "IM-1 distance formula" generates distance calculation problem
- [ ] Distance formula displayed: d = √[(x₂-x₁)² + (y₂-y₁)²]
- [ ] Magic Start: "IM-1 midpoint" generates midpoint problem
- [ ] Midpoint formula displayed: M = ((x₁+x₂)/2, (y₁+y₂)/2)
- [ ] Magic Start: "IM-1 coordinate transformations" generates transformation problem
- [ ] Problems use integer coordinates
- [ ] Reference panel shows "Coordinate Geometry" sheet

### Unit 6: Two-Variable Statistics
- [ ] Magic Start: "IM-1 scatter plot" generates scatter plot interpretation problem
- [ ] Scatter plot includes 6-8 data points in visualContent
- [ ] Magic Start: "IM-1 correlation" generates correlation strength/direction problem
- [ ] Magic Start: "IM-1 two-way table" generates frequency table problem
- [ ] Problems identify positive/negative/no association
- [ ] Reference panel shows "Two-Variable Statistics" sheet

### Unit 7: Quadratic Functions
- [ ] Magic Start: "IM-1 graphing quadratics" generates parabola graphing problem
- [ ] Magic Start: "IM-1 vertex form" generates vertex identification problem
- [ ] Vertex form: a(x-h)² + k
- [ ] Magic Start: "IM-1 factoring quadratics" generates factoring problem
- [ ] Factoring format: x² + bx + c → (x-p)(x-q)
- [ ] Magic Start: "IM-1 solving by factoring" generates solving problem
- [ ] Solution format: x = p or x = q
- [ ] Magic Start: "IM-1 quadratic formula" generates quadratic formula problem
- [ ] Reference panel shows "Quadratic Functions" or "Quadratic Equations & Solving"
- [ ] Problems use integer coefficients

---

## Integrated Math II (IM-2 / Grade 10) Curriculum (v3.11.0 / v3.12.0)

### Magic Start Recognition (existing + new)
- [ ] "IM-2 triangle angles" generates angle sum problem
- [ ] "IM-2 angle relationships" generates complementary/supplementary/vertical angle problem
- [ ] "IM-2 proportional reasoning" generates proportion solving problem
- [ ] "IM-2 form conversion" generates standard↔vertex conversion problem

### Unit 1: Convincing Arguments (v3.12.0 additions)
- [ ] Magic Start: "IM-2 triangle angles" generates missing angle problem
- [ ] Problem gives two angles, asks for third angle x
- [ ] Solution uses angle sum theorem: angle1 + angle2 + x = 180°
- [ ] Answer is a single angle value
- [ ] Magic Start: "IM-2 complementary angles" generates complementary pair
- [ ] Solution: 90° - given angle
- [ ] Magic Start: "IM-2 supplementary angles" generates supplementary pair
- [ ] Solution: 180° - given angle
- [ ] Magic Start: "IM-2 vertical angles" generates vertical angle problem
- [ ] Solution: vertical angles are equal
- [ ] Reference panel shows "Triangle Properties" sheet

### Unit 2: Similarity (v3.12.0 additions)
- [ ] Magic Start: "IM-2 proportional reasoning" generates proportion problem
- [ ] Format: a/b = c/x, solve for x
- [ ] Solution uses cross-multiplication
- [ ] Answer is an integer or simple fraction
- [ ] Reference panel shows "Similarity & Dilations" sheet
- [ ] Existing dilation and similar triangle problems still work

### Unit 3: Right Triangle Trigonometry (existing)
- [ ] Magic Start: "IM-2 special right triangles" works
- [ ] 45-45-90 triangles use 1:1:√2 ratio
- [ ] 30-60-90 triangles use 1:√3:2 ratio
- [ ] Magic Start: "IM-2 SOH-CAH-TOA" works
- [ ] Problems use 3-4-5, 5-12-13, or 8-15-17 triangles
- [ ] Magic Start: "IM-2 inverse trig" works
- [ ] Answers are angles in degrees (30°, 45°, 60°)
- [ ] Reference panel shows "Right Triangle Trigonometry" sheet

### Unit 4: Introduction to Quadratic Functions (v3.12.0 additions)
- [ ] Magic Start: "IM-2 expand factored form" generates expansion problem
- [ ] Format: a(x-p)(x-q) → ax² + bx + c
- [ ] Magic Start: "IM-2 standard to vertex" generates conversion problem
- [ ] Format: ax² + bx + c → a(x-h)² + k
- [ ] Vertex form uses completing the square method
- [ ] h = -b/(2a), k = c - b²/(4a)
- [ ] Magic Start: "IM-2 vertex form" identifies vertex (h, k)
- [ ] Reference panel shows "Quadratic Functions" sheet

### Unit 5: Quadratic Equations (existing)
- [ ] Magic Start: "IM-2 factor quadratics" works
- [ ] Format: x² + bx + c → (x-p)(x-q)
- [ ] Magic Start: "IM-2 solve by factoring" works
- [ ] Solution: x = p or x = q
- [ ] Magic Start: "IM-2 quadratic formula" works
- [ ] Reference panel shows "Quadratic Equations & Solving" sheet

### Unit 6: Complex Numbers (existing)
- [ ] Magic Start: "IM-2 rational exponents" works
- [ ] Problems use perfect powers: 4, 8, 9, 16, 25, 27, 64, 81
- [ ] Exponents are fractions: 1/2, 1/3, 2/3, 3/2, etc.
- [ ] Magic Start: "IM-2 complex addition" works
- [ ] Format: (a+bi) + (c+di) = (real) + (imag)i
- [ ] Magic Start: "IM-2 complex subtraction" works
- [ ] Reference panel shows "Complex Numbers" sheet

### Cross-Unit Integration
- [ ] All IM-1 problems route to correct reference sheets
- [ ] All IM-2 problems route to correct reference sheets
- [ ] IM-1 problems labeled with "Integrated Math I" topic
- [ ] IM-2 problems labeled with "Integrated Math II" topic
- [ ] AI problem generation follows curriculum-specific guidelines
- [ ] Proper difficulty level for Grade 9 (IM-1) vs Grade 10 (IM-2)
- [ ] No emoji in generated problems or UI
- [ ] Integer coefficients used where appropriate

### Reference Panel Auto-Selection
- [ ] IM-1 sequences → "Sequences" sheet
- [ ] IM-1 linear → "Linear Functions & Equations" sheet
- [ ] IM-1 systems → "Systems of Equations" sheet
- [ ] IM-1 coordinate geometry → "Coordinate Geometry" sheet
- [ ] IM-1 statistics → "Two-Variable Statistics" sheet
- [ ] IM-1 quadratics → "Quadratic Functions" or "Quadratic Equations & Solving"
- [ ] IM-2 triangles → "Triangle Properties" sheet
- [ ] IM-2 similarity → "Similarity & Dilations" sheet
- [ ] IM-2 trig → "Right Triangle Trigonometry" sheet
- [ ] IM-2 quadratics → "Quadratic Functions" or "Quadratic Equations & Solving"
- [ ] IM-2 complex → "Complex Numbers" sheet

### Voice Command Integration
- [ ] Voice: "IM-1 linear functions" routes correctly
- [ ] Voice: "IM-2 triangle inequality" routes correctly
- [ ] Voice recognizes course names: "Integrated Math I", "Integrated Math II"
- [ ] Voice recognizes abbreviations: "IM-1", "IM-2"
