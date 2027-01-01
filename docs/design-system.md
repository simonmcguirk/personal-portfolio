# Design System

## Design Philosophy

The website should have a clean, sophisticated,
Apple-inspired appearance that reflects a passion for
accessible native iOS applications and attention to detail.

- Minimalist visual design.
- Generous whitespace.
- Clear visual hierarchy.
- Consistent typography and spacing.
- Restrained use of colour.
- Accessibility by design.

## Colour Palette

The website will use a single brand identity with light and dark appearances.

| Design Token   | Light   | Dark    |
|----------------|---------|---------|
| Background     | #FAFAFA | #171B22 |
| Primary text   | #171B22 | #F3F4F6 |
| Secondary text | #4B5563 | #A9B1BB |
| Accent         | #946600 | #F4C542 |

Use CSS custom properties to manage design tokens.

Gold should be used selectively for links, interactive elements and
page lead text. All H1 headings use the primary text colour.

Main paragraphs use the primary text colour for readability. Use the
secondary text colour for supporting descriptions, empty states,
inactive navigation links and footer text.

## Appearance

- Follow the visitor's system appearance preference by default, including
  live system appearance changes.
- Provide a compact, pill-shaped, two-option segmented control with a
  sun icon for Light and a moon icon for Dark. Highlight the currently
  active appearance with a rounded segment and use accessible labels
  and native radio controls.
- A manual selection overrides the system appearance for the current
  browser tab session, including page navigation and refreshes. Store
  the override in session storage. A fresh independent tab follows the
  system until the visitor makes a manual selection.
- Support keyboard selection with a visible outline on the focused radio
  segment, including immediately after arrow-key selection.
- Maintain accessible contrast in both appearances.

## Typography

- Use the native system font stack.
- Establish a clear heading hierarchy.
- Use responsive H1 sizes between 2rem and 3.8rem.
- Use the accent colour for the larger lead paragraph immediately
  following each page heading.
- Prioritise readability.
- Use consistent font sizes and weights.

## Layout

- Mobile-first responsive design.
- Centred content with a comfortable reading width.
- Generous and consistent spacing with a restrained top inset for the
  main content, scaling from 2rem to 4.5rem.
- Avoid unnecessary borders, shadows and decoration.

## Navigation

- On narrow viewports, place the wordmark and appearance control on
  the first row, with navigation on its own row underneath.
- Below the desktop header breakpoint, provide header touch targets
  at least 44 by 44 CSS pixels. Allow navigation to wrap if needed.
- On wider viewports, retain the single-row header with the wordmark,
  navigation and appearance control.

- Home
- Journal
- Projects
- About

## Accessibility

- Target WCAG 2.2 AA.
- Support keyboard navigation.
- Provide visible keyboard focus indicators.
- Use semantic HTML.
- Respect reduced motion preferences.
- Do not rely on colour alone to convey information.
