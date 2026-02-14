# DysgraphiMath Development Notes

## Technology Stack
- **Framework:** React + Vite
- **Styling:** Vanilla CSS (CSS Modules approach with global vars)
- **PDF Generation:** `jspdf`
- **Math Engine:** `mathjs`
- **Icons:** `lucide-react`

## AI Service Configuration
This project uses Google's Gemini models via the `@google/generative-ai` SDK.

### Current Model Usage
- **Intent Parsing (`src/services/intentParser.js`):** Uses `gemini-2.0-flash`.
  - Used for "Magic Start" to interpret natural language requests into curriculum topics.
  - Used for Audio Transcription (fast, low latency).
- **Tutor (`src/services/geminiTutor.js`):** Uses `gemini-1.5-flash`.
  - Used for the conversational tutor sidebar.
  - Selected for stability in instructional contexts.

### Environment Variables
Ensure `.env` contains:
```
VITE_GEMINI_API_KEY=your_api_key_here
```

## Key Architectural Decisions
1.  **Modal-First UI:** To reduce visual clutter, complex interactions (Setup, Drawing, Solving) happen in focused modals overlaying the workspace.
2.  **Session-Based State:** Problems are solved one by one, but accumulated in a `sessionProblems` array in `App.jsx`. The PDF is generated from this array at the *end* of the session.
3.  **No Backend (Currently):** All state is local React state. No database interaction yet.

## Future Maintenance
- **Model Upgrades:** When upgrading Gemini models, check both `intentParser.js` and `geminiTutor.js`.
- **PDF Formatting:** Pagination logic is manually handled in `src/utils/pdfGenerator.js`. If layout breaks, check the `yPos` checks.
