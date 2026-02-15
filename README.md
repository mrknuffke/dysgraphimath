# DysgraphiMath

A smart digital math notebook designed to assist students with dysgraphia.

## Features (v2.1)
*   **Stepwise Solver**: An AI-driven math engine that handles the mechanics of solving, allowing students to drive the logic via natural language commands.
*   **Multi-Modal Input**: Use **Voice** ("Subtract 5"), **Text**, **Drawing**, or **Photo Upload** to input and solve problems.
*   **Multi-Problem Sessions**: Queue up multiple problems from a single upload and solve them one by one with auto-save and progress tracking.
*   **Accessible Design**: Built for dysgraphia with OpenDyslexic font, adjustable spacing, high-contrast visuals, and a clutter-free interface.
*   **Digital Session Reports**: Generates professional PDFs of student work, including every step taken and their "thinking process" notes.
*   **Scaffolded Learning**: Includes a context-aware **Reference Shelf**, **Hint System**, and an AI **Coach** to unblock students without giving answers.
*   **iPad Ready**: Installable as a PWA for a distraction-free, app-like experience.

## Setup
1.  Clone the repository.
2.  Install dependencies:
    ```bash
    npm install
    ```
3.  Create a `.env` file with your API key:
    ```
    VITE_GEMINI_API_KEY=AIzaSy...
    ```
4.  Run development server:
    ```bash
    npm run dev
    ```

## Deployment
See [deployment.md](./deployment.md) for instructions on deploying to Vercel.
