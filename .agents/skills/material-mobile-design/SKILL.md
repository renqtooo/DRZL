---
name: material-mobile-design
description: Design, implement and visually verify DRZL screens in Expo React Native using Material Design 3, weather-responsive palettes, local data and accessible light and dark themes.
---

# DRZL mobile design

Read ui_setup.md at the project root for the brief and references. Check the actual SDK, React Native, React, navigation, icon, animation and theme dependencies before planning a change. Inspect the affected screens and preserve their flows. Use the existing tab navigation, SQLite journal and React Native Paper MD3 components. Keep Expo Go compatibility where possible. Check installed Expo and Callstack guidance before adding overlapping skills or dependencies.

## Implement

- Centralize semantic color roles, tonal elevation, shadows, typography, shapes, spacing and motion in src/theme.ts. Use the MD3 display, headline, title, body and label scales. Space elements in multiples of 4 dp, with radii from extra small through full.
- Keep light surfaces predominantly white with cool undertones. Use dusty blue for controls, pale blue selection, sage and mint for accents and success. Keep error and warning roles distinct. Aim for roughly 70% neutrals, 20% primary and 10% accent. Reserve soft gradients for the weather landscape or an intentional highlight.
- Design dark surfaces with desaturated blue, muted sage and readable mint. Respect both device appearance and the manual choice. Derive the atmospheric accent from current conditions in the selected city.
- Keep weather, timing, clothing and the departure action easy to scan. Use one clear primary action, predictable bottom navigation, fast feedback and small optional follow-ups. Preserve the difference between worn and packed garments, planned and actual departures, and unknown and confirmed feedback.
- Reuse the controls, lists, sheets, illustrations and layout in src/ui.tsx. Prefer meaningful groupings and whitespace over nested cards, borders and decorative labels. Choose bars, sheets, segmented buttons, chips, switches, dialogs and search controls appropriate to the task. Use platform-safe areas, scrollable content, keyboard handling, accessible names and selection states, adequate contrast and comfortable touch targets.
- Use subtle press feedback and short transitions with reduced motion support. Add animation dependencies only when needed. Keep components typed, small and responsive. Handle loading, empty, offline and error recovery states. Keep user data on the device.
- Run TypeScript checks and Expo exports. Inspect screenshots in light and dark mode, with long labels and narrow screens. Verify city search, changing weather, outfit edits, departure, return, history and wardrobe. Check Android and iOS on available devices. Fix issues and report which screens and platforms were actually inspected. Include project analysis, skills, dependencies, tokens, components, screens, captures, verification and limitations in the handoff.
