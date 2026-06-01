# Design Brief: DysgraphiMath "Refined Brutalist" Redesign

## Project Overview
DysgraphiMath is being redesigned to move away from generic "ed-tech" templates toward a **Refined Brutalist** aesthetic. The goal is to create a high-energy, high-focus environment that feels like a professional "Mathematical Sandbox" rather than a classroom utility, specifically optimized for neurodivergent students.

## Visual Identity: "Neon Brutalist Dark"
The settled direction is a high-contrast dark mode system that prioritizes structural clarity and tactile feedback.

### 1. Color Palette
- **Base**: Deep Charcoal (#131313) for the primary surface.
- **Accents (Functional)**:
    - **Radiant Yellow (#ffef00)**: Used for primary CTAs and the "Grid Paper" module.
    - **Electric Indigo (#6366f1)**: Used for secondary actions and "Workspace" elements.
    - **Punchy Pink (#ff2e97)**: Used for the "Solve" module and highlighting mathematical errors/variables.
- **Outlines**: Solid 2px to 4px black or high-contrast strokes to define all interactive blocks.

### 2. Typography & Geometry
- **Font**: **Space Grotesk** (or similar tech-focused grotesque).
- **Style**: Heavy weights for headers, monospace for mathematical inputs and metadata.
- **Geometry**: Hard 0px corners across all cards, buttons, and sections. This "squared-off" look reinforces the architectural, sandbox feel.
- **Shadows**: Thick, solid, offset "drop" shadows (e.g., `4px 4px 0px black`) to create a "sticker-like" tactile quality.

## Layout & Navigation Structure
- **Global Navigation**: A slim, high-contrast top bar for core navigation (Workspace, Grid Paper, Voice) and a functional footer.
- **Homepage Structure**: 
    - **Hero**: A bold "Mathematical Sandbox" header with a single primary action.
    - **2x2 Grid**: The four core modules—**Solve Step-by-Step**, **Clean Up My Work**, **Infinite Grid Paper**, and **Think Out Loud**—arranged in a balanced square grid.
    - **Icons**: Utilize the high-contrast, illustrative icons originally developed for the light mode version (e.g., from {{DATA:SCREEN:SCREEN_27}}) to ensure high visibility against the dark background.

## Module Specifications
### Solve Step-by-Step
- Focuses on "Command Center" styling.
- Uses **Punchy Pink** as the primary functional accent.
- Includes a chunky mathematical on-screen keyboard with tactile button states.
- Steps are clearly numbered and housed in bold, outlined containers.

### Infinite Grid Paper
- Uses **Radiant Yellow** as the primary functional accent.
- Features granular sliders for cell size and line intensity.
- Drafting area should be a dark, low-strain grid with high-visibility cursor tracking.

## Guiding Principles
- **Clarity over Clutter**: Remove all non-essential marketing fluff. Focus on the tools.
- **Direct Tone**: Use empowering language ("Your Mathematical Sandbox") rather than patronizing educational copy.
- **Tactile Feedback**: Every interaction should feel heavy and intentional through bold hover states and offset shadow shifts.

---
**References:**
- **Primary Style Baseline**: {{DATA:SCREEN:SCREEN_31}} (Dark Mode Layout)
- **Component Patterns**: {{DATA:SCREEN:SCREEN_33}} (Solve), {{DATA:SCREEN:SCREEN_28}} (Grid Config)
- **Icon Reference**: {{DATA:SCREEN:SCREEN_27}} (Light Mode Icons)