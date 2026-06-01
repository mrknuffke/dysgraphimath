---
name: Neon Brutalist Dark
colors:
  surface: '#131313'
  surface-dim: '#131313'
  surface-bright: '#3a3939'
  surface-container-lowest: '#0e0e0e'
  surface-container-low: '#1c1b1b'
  surface-container: '#201f1f'
  surface-container-high: '#2a2a2a'
  surface-container-highest: '#353534'
  on-surface: '#e5e2e1'
  on-surface-variant: '#ccc7aa'
  inverse-surface: '#e5e2e1'
  inverse-on-surface: '#313030'
  outline: '#959177'
  outline-variant: '#4a4731'
  surface-tint: '#d7ca00'
  primary: '#ffffff'
  on-primary: '#353100'
  primary-container: '#f6e600'
  on-primary-container: '#6d6600'
  inverse-primary: '#676000'
  secondary: '#c0c1ff'
  on-secondary: '#1000a9'
  secondary-container: '#3131c0'
  on-secondary-container: '#b0b2ff'
  tertiary: '#ffffff'
  on-tertiary: '#640039'
  tertiary-container: '#ffd9e4'
  on-tertiary-container: '#bc1d74'
  error: '#ffb4ab'
  on-error: '#690005'
  error-container: '#93000a'
  on-error-container: '#ffdad6'
  primary-fixed: '#f6e600'
  primary-fixed-dim: '#d7ca00'
  on-primary-fixed: '#1f1c00'
  on-primary-fixed-variant: '#4d4800'
  secondary-fixed: '#e1e0ff'
  secondary-fixed-dim: '#c0c1ff'
  on-secondary-fixed: '#07006c'
  on-secondary-fixed-variant: '#2f2ebe'
  tertiary-fixed: '#ffd9e4'
  tertiary-fixed-dim: '#ffb0cd'
  on-tertiary-fixed: '#3e0022'
  on-tertiary-fixed-variant: '#8c0053'
  background: '#131313'
  on-background: '#e5e2e1'
  surface-variant: '#353534'
typography:
  headline-xl:
    fontFamily: Space Grotesk
    fontSize: 64px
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
    fontFamily: Archivo Narrow
    fontSize: 18px
    fontWeight: '400'
    lineHeight: '1.6'
  body-md:
    fontFamily: Archivo Narrow
    fontSize: 16px
    fontWeight: '400'
    lineHeight: '1.5'
  label-mono:
    fontFamily: JetBrains Mono
    fontSize: 14px
    fontWeight: '500'
    lineHeight: '1.0'
spacing:
  base: 8px
  gutter: 24px
  margin-mobile: 16px
  margin-desktop: 48px
  max-width: 1440px
---

## Brand & Style
The design system adopts a **Neon Brutalist** aesthetic optimized for high-performance dark environments. It targets a bold, tech-forward audience that values raw expression and unapologetic visual hierarchy. The UI is characterized by high-contrast surfaces, heavy structural strokes, and a "digital-first" raw energy.

The emotional response should be one of intense focus and confidence. By combining deep charcoal foundations with vibrant, neon-inflected accents, the system maintains a rebellious spirit while ensuring legibility. This is a functional, loud, and structural approach that rejects soft gradients in favor of hard edges and distinct layering.

## Colors
The palette is built on a "Total Dark" foundation to maximize the "pop" of the accent colors. 

- **Primary (Electric Yellow):** Used for critical actions and primary brand moments. High visibility against charcoal.
- **Secondary (Indigo):** Used for secondary interactions, links, and informational states.
- **Tertiary (Neon Pink):** Used for highlighting, notifications, or "special" UI features.
- **Neutral/Background:** The base is a near-black (#0A0A0A) to prevent the "grey-wash" common in dark modes, keeping the brutalist contrast high.
- **Stroke/Outline:** A pure white or high-contrast off-white stroke replaces the traditional black brutalist border to maintain structural integrity in the dark.

## Typography
Typography is architectural and technical. 
- **Headlines:** Space Grotesk provides a geometric, futuristic feel. For dark mode, tracking is slightly loosened in larger sizes to prevent "ink bleed" on high-brightness displays.
- **Body:** Archivo Narrow is used for its efficiency and industrial tone, allowing for dense information display without sacrificing readability.
- **Data/Labels:** JetBrains Mono is used for all metadata, labels, and technical readouts to reinforce the developer/brutalist aesthetic.

## Layout & Spacing
The layout follows a strict **Fixed Grid** philosophy. Elements are locked into a 12-column system on desktop and a 4-column system on mobile. 

Spacing is mathematical and repetitive, using an 8px base unit. In this dark brutalist variation, margins and gutters are generous to ensure that the heavy white outlines do not feel cluttered. Containers should utilize hard-edge padding (no soft breathing room) to maintain the "blocky" structural feel of the system.

## Elevation & Depth
In this design system, depth is conveyed through **Hard Offsets** rather than soft shadows.
- **Layering:** Hierarchy is established by "lifting" elements with a 4px or 8px solid offset stroke in a secondary color (Indigo or Pink) behind the main container.
- **Outlines:** Every interactive element must have a 2px solid white border.
- **Active States:** Elements don't "glow" softly; they shift position (mimicking a physical press) or change their background color to a high-contrast accent.
- **Z-Index:** Tonal layers are used sparingly; the background remains #0A0A0A, and cards use #1A1A1A to create a subtle but clear distinction.

## Shapes
The shape language is strictly **Sharp (0)**. There are no rounded corners in this design system. Every button, input, card, and modal is a hard rectangle. This reinforces the raw, brutalist nature of the UI and ensures that the white outlines maintain a crisp, technical appearance at all resolutions.

## Components
- **Buttons:** Rectangular with a 2px white border. Primary buttons use a Yellow background with black text. Secondary buttons are transparent with white text and a 4px Indigo hard-shadow offset.
- **Inputs:** Black background, 2px white border. On focus, the border changes to Yellow and an 8px Yellow offset appears behind the field. Labels use JetBrains Mono in uppercase.
- **Cards:** Background of #1A1A1A, 2px white border. Cards used for navigation should feature a Tertiary (Pink) bottom-right offset to indicate interactivity.
- **Chips/Badges:** Small, sharp rectangles with Indigo or Pink backgrounds. Text must be high-contrast (Black on Yellow, White on Indigo/Pink).
- **Checkboxes:** Square, 2px white border. When checked, the entire box fills with Yellow and a black "X" is used instead of a checkmark.
- **Lists:** Separated by 2px white horizontal rules. Hover states should trigger a full-row background color change to #222222.