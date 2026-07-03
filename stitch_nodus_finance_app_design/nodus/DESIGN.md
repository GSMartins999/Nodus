---
name: Nodus
colors:
  surface: '#0b1326'
  surface-dim: '#0b1326'
  surface-bright: '#31394d'
  surface-container-lowest: '#060e20'
  surface-container-low: '#131b2e'
  surface-container: '#171f33'
  surface-container-high: '#222a3d'
  surface-container-highest: '#2d3449'
  on-surface: '#dae2fd'
  on-surface-variant: '#c7c4d7'
  inverse-surface: '#dae2fd'
  inverse-on-surface: '#283044'
  outline: '#908fa0'
  outline-variant: '#464554'
  surface-tint: '#c0c1ff'
  primary: '#c0c1ff'
  on-primary: '#1000a9'
  primary-container: '#8083ff'
  on-primary-container: '#0d0096'
  inverse-primary: '#494bd6'
  secondary: '#b8c4ff'
  on-secondary: '#1a2b6a'
  secondary-container: '#334282'
  on-secondary-container: '#a2b1f9'
  tertiary: '#b9c7e0'
  on-tertiary: '#233144'
  tertiary-container: '#8392a9'
  on-tertiary-container: '#1c2a3d'
  error: '#ffb4ab'
  on-error: '#690005'
  error-container: '#93000a'
  on-error-container: '#ffdad6'
  primary-fixed: '#e1e0ff'
  primary-fixed-dim: '#c0c1ff'
  on-primary-fixed: '#07006c'
  on-primary-fixed-variant: '#2f2ebe'
  secondary-fixed: '#dde1ff'
  secondary-fixed-dim: '#b8c4ff'
  on-secondary-fixed: '#001354'
  on-secondary-fixed-variant: '#334282'
  tertiary-fixed: '#d5e3fd'
  tertiary-fixed-dim: '#b9c7e0'
  on-tertiary-fixed: '#0d1c2f'
  on-tertiary-fixed-variant: '#3a485c'
  background: '#0b1326'
  on-background: '#dae2fd'
  surface-variant: '#2d3449'
typography:
  display-lg:
    fontFamily: Inter
    fontSize: 48px
    fontWeight: '700'
    lineHeight: 56px
    letterSpacing: -0.02em
  headline-lg:
    fontFamily: Inter
    fontSize: 32px
    fontWeight: '600'
    lineHeight: 40px
    letterSpacing: -0.01em
  headline-lg-mobile:
    fontFamily: Inter
    fontSize: 24px
    fontWeight: '600'
    lineHeight: 32px
    letterSpacing: -0.01em
  headline-md:
    fontFamily: Inter
    fontSize: 24px
    fontWeight: '600'
    lineHeight: 32px
  title-lg:
    fontFamily: Inter
    fontSize: 20px
    fontWeight: '600'
    lineHeight: 28px
  body-lg:
    fontFamily: Inter
    fontSize: 16px
    fontWeight: '400'
    lineHeight: 24px
  body-md:
    fontFamily: Inter
    fontSize: 14px
    fontWeight: '400'
    lineHeight: 20px
  label-md:
    fontFamily: Inter
    fontSize: 12px
    fontWeight: '500'
    lineHeight: 16px
    letterSpacing: 0.05em
  label-sm:
    fontFamily: Inter
    fontSize: 10px
    fontWeight: '600'
    lineHeight: 12px
    letterSpacing: 0.08em
rounded:
  sm: 0.25rem
  DEFAULT: 0.5rem
  md: 0.75rem
  lg: 1rem
  xl: 1.5rem
  full: 9999px
spacing:
  unit: 4px
  xs: 4px
  sm: 8px
  md: 16px
  lg: 24px
  xl: 32px
  xxl: 48px
  container-margin: 24px
  gutter: 16px
---

## Brand & Style
The design system is engineered for a premium, high-stakes financial environment. It evokes a sense of absolute precision, security, and institutional-grade intelligence. The target audience includes sophisticated investors and tech-forward professionals who demand clarity amidst complexity.

The aesthetic leans into **Modern Corporate** with elements of **Glassmorphism**. It utilizes a "Deep Space" color theory—where a rich, dark slate foundation allows critical financial data and indigo accents to vibrate with clarity. The style is defined by razor-sharp execution, subtle luminous effects (Indigo glows), and a strict adherence to a professional, high-contrast hierarchy that ensures legibility in low-light environments.

## Colors
This design system utilizes a sophisticated dark palette designed to reduce eye strain while highlighting interactive elements.

- **Canvas & Surface:** The base uses Slate 950 for deep immersion, while Slate 900 defines functional containers. This subtle 1-step shift in value creates natural depth without the need for heavy shadows.
- **Accents:** Indigo 500 serves as the primary action color. Use Indigo 300 for hover states, focused light-wash backgrounds, or to denote "Lite" or "Premium" status levels.
- **Data Integrity:** Primary text (Slate 100) provides maximum contrast against the dark background, while Slate 400 is strictly reserved for metadata, inactive states, and placeholder text.

## Typography
The typography system relies exclusively on **Inter** to maintain a systematic, utilitarian, and highly readable interface.

- **Weight Strategy:** Use Bold (700) and SemiBold (600) for numerical data and headlines to ensure they anchor the page. Regular (400) is used for descriptions and long-form content.
- **Tracking:** Headings utilize negative letter-spacing for a more compact, "editorial" feel. Labels use increased tracking (all-caps where appropriate) to differentiate them from body text.
- **Numeric Clarity:** In data-heavy tables, consider utilizing tabular lining (tnum) features of Inter to ensure vertical alignment of financial figures.

## Layout & Spacing
The layout follows a strict **8pt Grid System** to ensure mathematical harmony across all screen sizes.

- **Grid:** On desktop, use a 12-column fluid grid with 24px margins. On mobile, transition to a 4-column grid with 16px margins.
- **Hierarchy:** Spacing should be used to group related financial instruments. Use 8px (sm) for internal element spacing (icon to text) and 24px (lg) or 32px (xl) for separating distinct logical sections or cards.
- **Density:** This design system supports "High Density" views for trading or portfolio management where vertical padding is reduced to 12px to maximize data visibility.

## Elevation & Depth
In this design system, depth is communicated through **Tonal Layering** and **Luminous Outlines** rather than traditional drop shadows.

- **Z-Axis:** Level 0 is the Canvas (#0F172A). Level 1 is the Card/Surface (#1E293B). Level 2 (Modals/Popovers) uses the same Surface color but adds a subtle 1px inner border of Slate 700 (#475569).
- **Glows:** Primary buttons and active states may utilize a soft, 15% opacity Indigo 500 "Ambient Glow" (Blur 20px, Spread 0) to suggest a light source emitting from the active component.
- **Borders:** Every container must have a 1px solid border (#334155). This "Crisp Edge" philosophy ensures that surfaces are clearly defined against the dark background.

## Shapes
The shape language is "Refined Geometric." A standard 8px (0.5rem) radius is used for primary cards and containers to soften the professional aesthetic just enough to feel modern.

- **Buttons:** Use 8px rounded corners for a standard look, or 100px (Pill) for secondary tags and chips.
- **Inputs:** Maintain the 8px radius to match the card containers for a unified form language.
- **Icons:** Use a 2px stroke weight with slightly rounded joins to complement the typography.

## Components
- **Buttons:** Primary buttons use Indigo 500 with White text. Secondary buttons use a Slate 800 outline with Slate 100 text. Ghost buttons use Slate 400 text that shifts to Slate 100 on hover.
- **Cards:** Cards use the Surface color (#1E293B) with a 1px border (#334155). There is no drop shadow; instead, use a 1px top-highlight (inner shadow) of Slate 700 to simulate a light source from above.
- **Inputs:** Dark backgrounds (#0F172A) with Slate 800 borders. On focus, the border transitions to Indigo 500 with a subtle 2px Indigo outer glow.
- **Chips/Badges:** For status (e.g., "Success", "Pending"), use low-saturation tinted backgrounds (e.g., Green 900 at 30% opacity) with high-saturation text to maintain readability without overwhelming the dark mode.
- **Charts:** Financial charts should use a Primary Indigo 500 line with a gradient area fill that fades from Indigo 500 (20% opacity) to Transparent at the baseline.