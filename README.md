# DysgraphiMath

A smart digital math notebook designed to assist students with dysgraphia. Separates mathematical thinking from motor demand.

## Four Modes

### Think Out Loud
A voice scratchpad for externalizing mathematical reasoning. Students speak their thoughts freely, and AI organizes the transcript into clean mathematical reasoning without solving the problem. Supports multiple problems per session and PDF/TXT exports.

### Clean Up My Work
Upload a photo of handwritten math work and get a clean, editable digital version. AI-powered handwriting recognition preserves layout, diagrams, and crossed-out work. Export as PDF or copy to clipboard.

### Solve Step-by-Step
An AI-driven stepwise solver. Students drive the logic via natural language commands ("subtract 5", "divide by 2") while the engine handles formatting and arithmetic. Supports voice, text, drawing, and photo input.

### Grid Paper
Generate printable grid or dot paper (A4/A3) with configurable cell sizes. Upload a problem set to create gridded worksheets with one problem per page and work space below.

## Features
- **Multi-Modal Input**: Voice, Text, Drawing, and Photo Upload
- **Multi-Problem Sessions**: Queue up problems from a single upload and solve them one by one, or record multiple Think Out Loud problems in a row
- **Accessible & Soft Premium Bento Design**: Modern rounded card style (`12px`) modeled after SciencePracticeApp with slate, amethyst-violet, and sunset-rose visual accents. Toggles light/dark modes with beautiful ambient shadow glows. Built-in modern readable typography (Outfit, Plus Jakarta Sans, JetBrains Mono) alongside togglable OpenDyslexic font support, line height controls, and dynamic math syntax highlighting.
- **Session Reports**: Compact 2-column PDF reports of solver work or compiled Think Out Loud transcripts
- **Scaffolded Learning**: Reference Shelf, Hint System, and AI Coach
- **Built-in Calculators**: Integrated Desmos scientific and graphing calculators available alongside multiple modes
- **Student Name**: Captured once on the landing page, used across all PDF outputs
- **iPad Ready**: Installable as a PWA for a distraction-free experience

## Setup
1. Clone the repository.
2. Install dependencies:
   ```bash
   npm install
   ```
3. Create a `.env` file with your API key:
   ```
   GEMINI_API_KEY=your_key_here
   ```
4. Run development server:
   ```bash
   npm run dev
   ```

## Deployment
See [deployment.md](./deployment.md) for instructions on deploying to Vercel.
