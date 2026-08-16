---
name: Vibrant Streetwear Pulse
colors:
  surface: '#fff8f7'
  surface-dim: '#f3d3d0'
  surface-bright: '#fff8f7'
  surface-container-lowest: '#ffffff'
  surface-container-low: '#fff0ef'
  surface-container: '#ffe9e7'
  surface-container-high: '#ffe1df'
  surface-container-highest: '#fcdbd8'
  on-surface: '#291716'
  on-surface-variant: '#5d3f3d'
  inverse-surface: '#402b2a'
  inverse-on-surface: '#ffedeb'
  outline: '#916f6c'
  outline-variant: '#e6bdb9'
  surface-tint: '#c0001f'
  primary: '#b8001d'
  on-primary: '#ffffff'
  primary-container: '#e11d2e'
  on-primary-container: '#fff8f7'
  inverse-primary: '#ffb3ae'
  secondary: '#5f5e5e'
  on-secondary: '#ffffff'
  secondary-container: '#e5e2e1'
  on-secondary-container: '#656464'
  tertiary: '#00627f'
  on-tertiary: '#ffffff'
  tertiary-container: '#007ca0'
  on-tertiary-container: '#f4faff'
  error: '#ba1a1a'
  on-error: '#ffffff'
  error-container: '#ffdad6'
  on-error-container: '#93000a'
  primary-fixed: '#ffdad7'
  primary-fixed-dim: '#ffb3ae'
  on-primary-fixed: '#410004'
  on-primary-fixed-variant: '#930015'
  secondary-fixed: '#e5e2e1'
  secondary-fixed-dim: '#c8c6c5'
  on-secondary-fixed: '#1c1b1b'
  on-secondary-fixed-variant: '#474646'
  tertiary-fixed: '#bee9ff'
  tertiary-fixed-dim: '#79d1f9'
  on-tertiary-fixed: '#001f2a'
  on-tertiary-fixed-variant: '#004d65'
  background: '#fff8f7'
  on-background: '#291716'
  surface-variant: '#fcdbd8'
  electric-blue: '#2D5BFF'
  sale-yellow: '#FFD700'
  surface-gray: '#F3F3F3'
  border-subtle: '#E5E5E5'
typography:
  display-xl:
    fontFamily: Anybody
    fontSize: 72px
    fontWeight: '800'
    lineHeight: '1.1'
    letterSpacing: -0.04em
  headline-lg:
    fontFamily: Anybody
    fontSize: 32px
    fontWeight: '700'
    lineHeight: '1.2'
  headline-lg-mobile:
    fontFamily: Anybody
    fontSize: 24px
    fontWeight: '700'
    lineHeight: '1.2'
  headline-md:
    fontFamily: Anybody
    fontSize: 20px
    fontWeight: '700'
    lineHeight: '1.2'
  body-lg:
    fontFamily: Hanken Grotesk
    fontSize: 18px
    fontWeight: '400'
    lineHeight: '1.6'
  body-md:
    fontFamily: Hanken Grotesk
    fontSize: 16px
    fontWeight: '400'
    lineHeight: '1.5'
  label-caps:
    fontFamily: JetBrains Mono
    fontSize: 12px
    fontWeight: '600'
    lineHeight: '1'
    letterSpacing: 0.1em
  price-tag:
    fontFamily: Hanken Grotesk
    fontSize: 16px
    fontWeight: '700'
    lineHeight: '1'
rounded:
  sm: 0.125rem
  DEFAULT: 0.25rem
  md: 0.375rem
  lg: 0.5rem
  xl: 0.75rem
  full: 9999px
spacing:
  unit: 4px
  gutter: 16px
  margin-mobile: 16px
  margin-desktop: 48px
  section-gap: 64px
---

## Brand & Style
This design system captures the raw energy and unapologetic confidence of youth culture. Targeted at Gen Z and urban trendsetters, the aesthetic is high-fidelity streetwear: a mix of **Modern Corporate** efficiency with **High-Contrast / Bold** visual flair. 

The UI should evoke a sense of "limited drop" urgency and premium accessibility. It balances clean, white-space-heavy product galleries with aggressive, high-impact promotional zones. The emotional response is one of excitement, speed, and cultural relevance, utilizing dense information layouts and striking focal points to mirror the fast-paced nature of digital-first fashion.

## Colors
The palette is built on a high-contrast foundation of "Racer Red," pure white, and "Deep Carbon." 

- **Primary (Racer Red):** Used for critical calls to action, price highlights, and brand markers. It signifies energy and urgency.
- **Secondary (Deep Carbon):** Provides the "street" edge. Used for typography, dark-mode-style sections within the light theme, and heavy structural elements.
- **Surface Strategy:** The majority of the background is white to let product photography pop. `surface-gray` is used to differentiate between content sections like "New Arrivals" and "Categories."
- **Accents:** `electric-blue` is reserved for technical info or specific collection tags, while `sale-yellow` is used exclusively for promotional badges and "Limited Drop" alerts.

## Typography
The typography strategy uses **Anybody** for high-impact headlines; its variable-width feel gives it a custom, editorial look. **Hanken Grotesk** provides a clean, modern sans-serif experience for product names and body copy, ensuring legibility during long browsing sessions. **JetBrains Mono** is introduced as a utility font for sizes, SKUs, and technical labels, reinforcing the "high-fidelity/tech" streetwear aesthetic.

Use uppercase transforms for `headline-md` and `label-caps` to create a "blocky" visual rhythm consistent with streetwear branding.

## Elevation & Depth
This design system avoids traditional soft shadows in favor of **Tonal Layers** and **Low-Contrast Outlines**.

- **Level 0 (Base):** Pure white `#FFFFFF`.
- **Level 1 (Cards/Containers):** Defined by a 1px border of `border-subtle`. No shadow.
- **Level 2 (Interactive):** When hovered, a card may shift to a subtle `surface-gray` background or gain a 4px "hard shadow" of the `primary_color` (Brutalist style) for high-impact areas.
- **Overlays:** Use a 90% opacity white backdrop blur for navigation menus to maintain a sense of space while focusing the user.

## Shapes
The shape language is "Soft" (0.25rem), providing just enough rounding to feel modern and accessible without losing the aggressive edge of the streetwear aesthetic. 

- **Standard Elements:** 4px radius (Buttons, Input Fields, Product Images).
- **Large Containers:** 8px radius (Modals, Large Cards).
- **Utility Tags:** Fully rounded (pill) for small badges like "New" or "Sale" to differentiate them from functional UI components.

## Components
- **Buttons:** Primary buttons are solid `Deep Carbon` with white `label-caps` text. Hover state flips to `Racer Red`. No rounding on buttons for a more aggressive look (override base shapes).
- **Product Cards:** Aspect ratio 4:5. Information (Name, Price) is left-aligned underneath the image with no padding from the image edges.
- **Chips:** Used for size selection. Square 1:1 ratio, 1px border, centered text. Active state is solid `Deep Carbon` with white text.
- **Input Fields:** Minimalist style. Underline-only or very subtle 1px border on all four sides. Focus state uses a 2px `Racer Red` bottom border.
- **Badges:** Placed in the top-left corner of product images. High-contrast colors (Yellow/Red) with `JetBrains Mono` text.
- **Navigation:** Top-bar is sticky, white background, with a `Deep Carbon` bottom border. Search bar is integrated into the center with a low-contrast gray fill.