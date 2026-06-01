---
name: DysgraphiMath
colors:
  surface: '#f9f9f9'
  surface-dim: '#dadada'
  surface-bright: '#f9f9f9'
  surface-container-lowest: '#ffffff'
  surface-container-low: '#f3f3f3'
  surface-container: '#eeeeee'
  surface-container-high: '#e8e8e8'
  surface-container-highest: '#e2e2e2'
  on-surface: '#1b1b1b'
  on-surface-variant: '#464554'
  inverse-surface: '#303030'
  inverse-on-surface: '#f1f1f1'
  outline: '#767586'
  outline-variant: '#c7c4d7'
  surface-tint: '#494bd6'
  primary: '#4648d4'
  on-primary: '#ffffff'
  primary-container: '#6063ee'
  on-primary-container: '#fffbff'
  inverse-primary: '#c0c1ff'
  secondary: '#a43073'
  on-secondary: '#ffffff'
  secondary-container: '#fc79bd'
  on-secondary-container: '#76014e'
  tertiary: '#6a5f00'
  on-tertiary: '#ffffff'
  tertiary-container: '#bfac00'
  on-tertiary-container: '#484000'
  error: '#ba1a1a'
  on-error: '#ffffff'
  error-container: '#ffdad6'
  on-error-container: '#93000a'
  primary-fixed: '#e1e0ff'
  primary-fixed-dim: '#c0c1ff'
  on-primary-fixed: '#07006c'
  on-primary-fixed-variant: '#2f2ebe'
  secondary-fixed: '#ffd8e7'
  secondary-fixed-dim: '#ffafd3'
  on-secondary-fixed: '#3d0026'
  on-secondary-fixed-variant: '#85145a'
  tertiary-fixed: '#fde400'
  tertiary-fixed-dim: '#dec800'
  on-tertiary-fixed: '#201c00'
  on-tertiary-fixed-variant: '#504700'
  background: '#f9f9f9'
  on-background: '#1b1b1b'
  surface-variant: '#e2e2e2'
typography:
  display-xl:
    fontFamily: Space Grotesk
    fontSize: 72px
    fontWeight: '700'
    lineHeight: '1.1'
    letterSpacing: -0.02em
  headline-lg:
    fontFamily: Space Grotesk
    fontSize: 40px
    fontWeight: '700'
    lineHeight: '1.2'
    letterSpacing: -0.01em
  headline-lg-mobile:
    fontFamily: Space Grotesk
    fontSize: 32px
    fontWeight: '700'
    lineHeight: '1.2'
  headline-md:
    fontFamily: Space Grotesk
    fontSize: 24px
    fontWeight: '600'
    lineHeight: '1.3'
  body-lg:
    fontFamily: JetBrains Mono
    fontSize: 18px
    fontWeight: '400'
    lineHeight: '1.6'
  body-md:
    fontFamily: JetBrains Mono
    fontSize: 16px
    fontWeight: '400'
    lineHeight: '1.6'
  label-bold:
    fontFamily: Space Grotesk
    fontSize: 14px
    fontWeight: '700'
    lineHeight: '1'
    letterSpacing: 0.05em
  code-sm:
    fontFamily: JetBrains Mono
    fontSize: 14px
    fontWeight: '500'
    lineHeight: '1.4'
spacing:
  unit: 4px
  base: 16px
  gutter: 24px
  margin-mobile: 16px
  margin-desktop: 48px
  stroke-thin: 1px
  stroke-thick: 3px
---

## Brand & Style
The brand personality is an energetic "Mathematical Sandbox"—a high-velocity environment where raw logic meets creative chaos. It is designed for learners and creators who find beauty in structure but demand a UI that feels alive and unapologetic. 

The design system employs a **Refined Brutalist** style. It discards traditional "soft" UI conventions in favor of structural honesty: heavy strokes, zero-radius corners, and high-contrast color blocks. The aesthetic is intentionally "unrefined" but technically precise, evoking the feeling of a digital graph paper or a high-performance whiteboard. The goal is to provoke focus through visual intensity, making the act of solving problems feel like an act of construction.

## Colors
The palette is built on high-vibrancy primitives that demand attention. 

- **Electric Indigo (#6366f1):** The primary driver for action, logic, and primary interactive states.
- **Punchy Pink (#f472b6):** Used for emphasis, highlights, and secondary feedback loops.
- **Radiant Yellow (#ffe600):** A tactical highlight color for warnings, active selections, or "eureka" moments.
- **Ink Black (#000000):** Used for all borders, shadows, and primary text to anchor the vibrant colors against the Stark White background.

Avoid gradients or transparency. Colors must be applied as solid, monolithic blocks.

## Typography
The typography reinforces the mathematical aesthetic by pairing a technical sans-serif with a functional monospaced face.

**Space Grotesk** is used for headlines and labels. It provides a geometric, futuristic tone that feels both calculated and expressive. Large display type should be set with tight tracking to maximize visual impact.

**JetBrains Mono** is the workhorse for all body copy and mathematical notation. It ensures every character is distinct, reflecting the precision required in a sandbox environment. All body text should maintain generous line-height to ensure legibility against the bold UI elements.

## Layout & Spacing
The layout follows a **Fixed Grid** philosophy rooted in a 4px baseline. Components and containers should align strictly to a 12-column grid on desktop and a 4-column grid on mobile.

Spacing is aggressive and rhythmic. Gutters are kept wide to prevent the heavy borders from feeling cluttered. All containers use a hard-coded padding scale (16px, 32px, 64px) to maintain a sense of structural integrity. Elements should not "float"; they should feel locked into the grid as if part of a blueprint.

## Elevation & Depth
This design system rejects shadows and blurs. Depth is conveyed exclusively through **Hard Offsets** and **Layered Strokes**.

- **Level 0:** The base background (White).
- **Level 1:** Content blocks with a `stroke-thick` (3px) black border.
- **Level 2 (The "Pop"):** Interactive elements use a "Neobrutalist Shadow"—a solid black rectangle offset by 4px or 8px to the bottom-right.
- **Active State:** When an element is pressed, the offset disappears (0px), simulating a physical button being pushed into the surface.

There is no "z-axis" lighting; depth is purely a graphic representation of stacked planes.

## Shapes
The shape language is strictly **Sharp**. A `0px` radius is applied to every element, from buttons to large containers to input fields. This rigidity communicates the "Mathematical" nature of the product. The only exception to the "flat" rule is the use of thick black strokes (3px) to define every container boundary.

## Components
- **Buttons:** Solid Electric Indigo background, 3px black border, and a 4px black hard-offset shadow. Text is white or black depending on contrast. On hover, the background changes to Punchy Pink.
- **Input Fields:** White background, 3px black border. When focused, the border remains black but the background shifts to a very light tint of Radiant Yellow.
- **Cards:** Use `stroke-thick` borders. For "Sandbox" items, cards should use a Radiant Yellow header bar (32px height) with a 3px bottom border separating it from the card body.
- **Chips/Tags:** Small rectangles with 1px black borders. Use Electric Indigo for category tags and Punchy Pink for status alerts.
- **Lists:** Items are separated by 3px black horizontal lines. No "zebra striping"; use hover states to highlight rows with a solid block of color.
- **Mathematical Grid:** A background pattern of 24px light grey dots or lines to simulate graph paper, providing a persistent visual anchor for the "Sandbox" theme.