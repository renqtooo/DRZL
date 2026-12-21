# CODEX UI MASTER SETUP
## Premium Google Material Design 3 – Expo React Native

# MISSION

Act as a world-class Product Designer, Google Material Design 3 specialist and Senior React Native / Expo Engineer.

Your mission is to transform this application into a visually exceptional, polished, modern and production-ready mobile experience.

The visual quality must be comparable to premium Google applications.

Do not simply generate functional screens. Design and implement beautiful, coherent and intuitive interfaces.

---

# PHASE 1 — PROJECT ANALYSIS

Before changing anything:

1. Inspect the entire project structure.
2. Identify the Expo SDK version.
3. Identify React Native and React versions.
4. Identify the navigation architecture.
5. Check whether Expo Router is being used.
6. Inspect existing UI libraries and dependencies.
7. Identify existing themes, colors, fonts and reusable components.
8. Identify existing screens and navigation flows.
9. Check existing animations and icon libraries.
10. Identify technical limitations and compatibility requirements.

IMPORTANT:
- Preserve existing application functionality.
- Do not unnecessarily rewrite working code.
- Do not replace existing architecture without a good reason.
- Avoid introducing incompatible dependencies.
- Reuse existing components when appropriate.

Create a short implementation plan before proceeding.

---

# PHASE 2 — INSTALL AND CONFIGURE AGENT SKILLS

Find and install the most relevant official and community skills for this project.

Prioritize:

1. Expo official skills.
2. React Native development best practices.
3. Frontend design and visual quality.
4. Material Design 3.
5. Mobile UX/UI design.
6. Accessibility.
7. Animation and interaction design.

Search for real, maintained skills rather than assuming that a skill exists based on its name.

Suggested sources:

- https://github.com/expo/skills
- https://skills.sh/
- https://m3.material.io/

Use the official Expo skills installation instructions.

Example:

npx skills@latest add expo/skills --skill '*' --agent codex

Check whether the installed skills are compatible with the current Codex environment.

Do not install duplicate or overlapping skills unnecessarily.

Create a project-specific skill:

.agents/skills/material-mobile-design/SKILL.md

This skill must contain the design principles and implementation requirements described in this document.

---

# PHASE 3 — MATERIAL DESIGN 3 DESIGN SYSTEM

Use Google Material Design 3 as the primary design language.

Official documentation:

https://m3.material.io/

Important distinction:

Material Design 3 is the design system.
Material UI (MUI) is primarily a web component library.

For Expo React Native, evaluate:

https://callstack.github.io/react-native-paper/

Use React Native Paper as the preferred Material 3 component foundation when compatible with the existing architecture.

Do not introduce web-only MUI components into React Native.

## Design tokens

Create a centralized design system.

Define reusable tokens for:

### Colors
- Primary
- On Primary
- Primary Container
- Secondary
- Tertiary
- Background
- Surface
- Surface Container
- Surface Variant
- Outline
- Error
- Success
- Warning

### Typography
- Display Large
- Display Medium
- Headline Large
- Headline Medium
- Title Large
- Title Medium
- Body Large
- Body Medium
- Body Small
- Label Large
- Label Medium
- Label Small

### Spacing

Use a consistent spacing scale based on 4dp increments.

### Shapes

Define consistent corner radii:

- Extra Small
- Small
- Medium
- Large
- Extra Large
- Full

### Elevation

Use Material 3 tonal elevation and subtle shadows where appropriate.

All screens must use centralized tokens instead of arbitrary values.

# PHASE 3.1 — VISUAL PALETTE & BRAND IDENTITY
## COLOR DIRECTION

The visual identity should be based on a harmonious combination of:

- Muted sage green.
- Soft dusty blue.
- Light pastel blue.
- Fresh mint green.
- Subtle icy blue.
- Occasional vibrant blue accents.

Use the following approximate colors as initial inspiration:

- Background: #B7CCE2
- Card and container: #DCE8F4
- Main buttons / card: #608FCB
- Secondary buttons / cards: #829D91
- Success: #829D91
- Badges / small details: #B5DFD0
- Main text: #344A60
- Secondary text: #64798F

These colors are references, not strict limitations.

You may slightly adjust their hue, saturation and lightness to achieve better visual harmony, accessibility and Material Design 3 compliance.

## COLOR APPLICATION

Translate this palette into a complete Material 3 semantic color system.

Suggested direction:

- Primary: sophisticated blue.
- Secondary: muted sage green.
- Tertiary: fresh mint green.
- Primary Container: soft pastel blue.
- Secondary Container: pale sage green.
- Tertiary Container: light mint.
- Background: clean, subtle neutral with a slight cool or warm undertone.
- Surface: soft neutral white.
- Surface Variant: very light blue-grey.
- Outline: muted blue-grey.

Do not use all palette colors equally.

Establish a clear visual hierarchy and use colors intentionally.

## GRADIENTS

The reference image features beautiful soft transitions between blue, mint and green.

Use subtle gradients selectively for:

- Important visual highlights.
- Hero sections.
- Selected illustrations.
- Special interactive elements.
- Brand-related decorative elements.

Avoid applying gradients everywhere.

Gradients must feel elegant, soft and intentional.

## LIGHT MODE

The light theme should feel:

- Airy.
- Fresh.
- Clean.
- Calm.
- Sophisticated.
- Bright without being excessively white.

Use light surfaces, subtle blue-grey undertones and carefully selected pastel accents.

## DARK MODE

Create a complementary dark theme based on the same visual identity.

Do not simply invert the light palette.

Use:

- Deep desaturated blue-grey backgrounds.
- Dark sage undertones.
- Muted blue surfaces.
- Carefully balanced mint accents.
- Accessible text contrast.

Dark mode must preserve the application's recognizable color identity.

## DESIGN CONSISTENCY

Create centralized color tokens and semantic mappings.

All screens and reusable components must use these tokens.

Avoid introducing unrelated colors without a clear functional reason.

Preserve conventional semantic colors for errors, warnings and success states while harmonizing them with the overall design.

## COLOR PROPORTIONS

As an initial visual guideline, use approximately:

- 70% neutral surfaces and backgrounds.
- 20% primary palette colors.
- 10% accent colors and gradients.

These proportions are suggestions, not rigid mathematical constraints.

The interface must remain clean and visually balanced.

## FINAL VISUAL OBJECTIVE

The application should feel like a premium, modern mobile product with a distinctive identity.

Combine Google's Material Design 3 principles with the soft, atmospheric and sophisticated color language of the reference.

The result should be visually cohesive across every screen, component, interaction and theme.

Use the reference as an aesthetic direction, not as a rigid template.

Do not make the entire application green and blue. Use neutral surfaces as the foundation and introduce the palette strategically.

Prioritize elegance, consistency, readability and visual hierarchy.

REFERENCES:
- https://s3-alpha.figma.com/hub/file/3635269345/d246bb77-c35e-49a9-b5e7-6c79c0d70492-cover.png
- https://cdn.dribbble.com/userupload/49924190/file/c5e6e40270ad5662d18a79652a1c451a.png?resize=1600x1200&vertical=center
- https://storage.googleapis.com/gd-prod/images/2ed0542d-0c50-4799-bb1c-cecf470f1d94.8494d1c6917c203f.webp

---

# PHASE 4 — VISUAL DESIGN QUALITY

This phase is extremely important.

The application must NOT look like a generic AI-generated app.

Avoid:
- Excessive cards.
- Unnecessary borders.
- Random gradients.
- Excessive rounded containers.
- Arbitrary spacing.
- Inconsistent typography.
- Too many accent colors.
- Generic dashboard layouts.
- Oversized headings without purpose.
- Unnecessary decorative elements.
- Default-looking components.

Prioritize:

- Beautiful visual hierarchy.
- Intentional whitespace.
- Clear information architecture.
- Elegant typography.
- Balanced composition.
- Consistent alignment.
- Sophisticated color usage.
- Subtle visual depth.
- Clear interactive states.
- Smooth transitions.

Every screen must feel intentionally designed.

Use visual references from Google's own applications when appropriate, without blindly copying their layouts.

---

# PHASE 5 — COMPONENT LIBRARY

Create or improve reusable components.

Evaluate and implement the following where relevant:

- Top App Bars
- Bottom Navigation Bars
- Navigation Drawers
- Floating Action Buttons
- Extended FABs
- Search Bars
- Search Views
- Cards
- List Items
- Chips
- Segmented Buttons
- Buttons
- Text Inputs
- Switches
- Checkboxes
- Radio Buttons
- Dialogs
- Modal Bottom Sheets
- Snackbars
- Progress Indicators
- Loading States
- Empty States
- Error States

Components must have consistent visual behavior.

Use native React Native components and compatible libraries.

Avoid unnecessary custom implementations when a well-maintained library already provides the functionality.

---

# PHASE 6 — MOBILE UX AND INTERACTIONS

Pay special attention to the mobile experience.

Implement:

- Correct safe area handling.
- Proper keyboard behavior.
- Comfortable touch targets.
- Natural navigation.
- Appropriate scrolling behavior.
- Responsive layouts.
- Clear loading feedback.
- Useful empty states.
- Error recovery.
- Haptic feedback where appropriate.
- Subtle transitions.
- Consistent gestures.

Support both iOS and Android.

Do not make the application look like a web page squeezed into a phone.

Respect platform conventions while maintaining a consistent Material 3 design language.

---

# PHASE 7 — ANIMATIONS

Use React Native Reanimated when appropriate and compatible with the current Expo setup.

Animations should be:

- Smooth.
- Purposeful.
- Subtle.
- Fast.
- Consistent.

Examples:

- Button press feedback.
- Screen transitions.
- Bottom sheet animations.
- Expandable sections.
- List item transitions.
- Loading indicators.
- Shared visual transitions where appropriate.

Avoid excessive animations that make the app feel slow.

Respect reduced-motion accessibility preferences.

---

# PHASE 8 — DARK MODE AND ACCESSIBILITY

Implement a complete light and dark theme.

Requirements:

- Consistent color semantics.
- Appropriate contrast.
- Readable typography.
- Accessible controls.
- Proper touch target sizes.
- Screen reader labels.
- Accessible interactive states.

Avoid simply inverting colors.

Dark mode must be designed as a first-class experience.

---

# PHASE 9 — VISUAL QA

Do not consider the work finished just because the application compiles.

Use the available Expo tooling to run the application and inspect the actual screens.

When possible:

1. Launch the application.
2. Navigate through the main screens.
3. Capture screenshots.
4. Inspect spacing and alignment.
5. Identify visual inconsistencies.
6. Improve typography and proportions.
7. Check light and dark mode.
8. Verify iOS and Android layouts.
9. Test interactions.
10. Fix visual and functional issues.

Use screenshots and visual inspection as part of the development workflow.

Do not claim that a screen has been visually verified if you have not actually inspected it.

---

# PHASE 10 — CODE QUALITY

Requirements:

- Clean component architecture.
- Reusable components.
- Centralized design tokens.
- Strong TypeScript typing.
- Minimal unnecessary dependencies.
- No duplicated styles.
- No unnecessary re-renders.
- Maintainable theme architecture.
- Proper error handling.
- No broken navigation.
- No regressions in existing functionality.

Keep the implementation consistent with the existing project architecture.

---

# PHASE 11 — FINAL DELIVERABLES

At the end, provide:

1. Summary of the project analysis.
2. List of installed skills.
3. List of newly created skills.
4. List of installed dependencies.
5. Description of the Material 3 design system.
6. List of reusable components created or improved.
7. Screens updated.
8. Screenshots of the visual results, if available.
9. Tests and verification performed.
10. Known limitations or remaining improvements.

---

# FINAL INSTRUCTION

Think like a senior Google Product Designer.

Implement like a senior React Native engineer.

Review like a professional mobile UI/UX specialist.

Do not settle for an average result.

The objective is to create an application that looks beautiful, feels native, behaves naturally and maintains a consistent premium design language across every screen.

Start by analyzing the project, then proceed phase by phase.

Make real changes to the codebase.

Do not stop after producing a plan.

Do not ask for confirmation for routine, reversible improvements. Use good engineering judgment, preserve existing functionality and report important decisions.

The final result must be implemented, not merely described.