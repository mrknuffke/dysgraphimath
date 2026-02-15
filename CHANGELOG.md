# Changelog

## [2.1.0] - 2026-02-15

### The "Stepwise Solver" Update
This major release transforms DysgraphiMath into a robust, AI-powered assistant for students with dysgraphia, moving away from a static problem library to a dynamic, multi-modal solver.

### New Features
- **Multi-Problem Sessions**:
    - **Queue System**: Upload a file with multiple equations or input them via text to create a session queue.
    - **Navigation**: "Next", "Previous", and "Skip" controls to move through your work.
    - **Auto-Advance**: Seamlessly transition to the next problem upon completion.
- **Manual Completion Flow**:
    - **No Interruptions**: Solved problems no longer force a modal. You decide when to finish.
    - **Mark as Solved**: Explicit button to mark work complete.
    - **PDF / Finish**: Generate session reports on demand from the Action Bar.
- **Unified Action Bar**:
    - **Glassmorphic Design**: A floating, modern command bar replacing the old Control Panel.
    - **Operations Panel**: Calculator-style interface for executing standard math moves.
    - **Visual Feedback**: Pulse animations for solved states.
- **Loading State**:
    - **"Generating Problem..."**: Clear feedback when the AI is processing, preventing UI confusion.

### Improvements
- **Refactored Core**:
    - **Context-Based State**: Migrated to `ProblemContext` for reliable history and state management.
    - **Gemini 2.0 Flash**: Standardized on Google's latest model for speed and accuracy.
- **UI Polish**:
    - **Full-Width Buttons**: Improved touch targets in setup modals.
    - **Clean Workspace**: Removed legacy buttons and clutter.
    - **Reference Logic**: `queueRef` implementation ensures navigation buttons always work reliably.

### Fixed
- **Next Problem Button**: Fixed stale closure issue preventing navigation in queues.
- **"Loading..." Hang**: Resolved issue where the UI would freeze if the equation state wasn't passed correctly.
- **Modal Logic**: Fixed "Session Complete" modal appearing prematurely or blocking flow.

