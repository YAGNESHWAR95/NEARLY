# Prompt — Implement the NEARLY Brand in the Frontend

You are a senior product designer and frontend engineer. Apply the NEARLY brand identity consistently throughout the existing application.

## Product context
NEARLY is a location-based local discovery platform. Customers discover nearby businesses, short videos, offers, products, services and places to visit. Business owners manage profiles, videos, offers and analytics. The brand must support all categories—not only restaurants.

## Design direction
Create a simple, premium, friendly and energetic interface:
- Learn from Apple's broad principles of simplicity, consistency, whitespace and typography.
- Learn from successful local-discovery and food apps how to make discovery feel approachable, lively and easy to act on.
- Do not copy Apple's, Swiggy's or Zomato's logos, exact layouts, icons, fonts, colors or proprietary assets.

## Logo requirements
1. Use the NEARLY location-pin/play concept as the direction.
2. Build a clean SVG logo component with accessible title/label support.
3. Provide primary, stacked, symbol-only, monochrome-dark and monochrome-light variants.
4. Use the symbol-only variant for app icon and compact navigation.
5. Keep the tagline “Discover · Explore · Save” for larger brand placements only.
6. Do not use a raster screenshot as the production logo.
7. Do not add shopping bags, stars, orbit rings or other unnecessary decorations.
8. Keep logo dimensions proportional and preserve clear space.

## Color requirements
Use these proposed tokens:
- Midnight: `#17283F`
- Coral: `#FF725E`
- Lime: `#D8EF79`
- Teal: `#35A995`
- Warm Ivory: `#F6F3EA`
- Slate: `#777F91`
- White: `#FFFFFF`

Use neutral surfaces as the foundation. Use Coral for primary actions and use Lime/Teal as restrained accents. Keep semantic success, warning, error and information colors distinct from the brand palette. Do not scatter arbitrary hex values across components.

## UX requirements
- Mobile-first, responsive design.
- Clean typography and generous whitespace.
- Strong visual hierarchy and clear calls to action.
- Real business video/photo content should be the main source of visual richness.
- Consistent cards, buttons, forms, navigation and empty states.
- Subtle motion only; respect reduced-motion settings.
- Accessible focus states, keyboard navigation and screen-reader labels.
- Meet WCAG 2.2 AA contrast targets; test all text and controls.
- Never use color alone to communicate offer status, errors or success.

## Implementation steps
1. Inspect the existing frontend structure and identify shared layout, theme and component files.
2. Centralize design tokens in one theme/CSS variables file.
3. Create reusable `NearlyLogo` and `NearlyMark` SVG components.
4. Apply the design system to customer, merchant and admin experiences.
5. Check responsive behavior at mobile, tablet and desktop widths.
6. Run accessibility and contrast checks.
7. Remove inconsistent legacy colors and duplicated style rules.
8. Run the existing tests and build; fix regressions.

## Acceptance criteria
- Logo remains clear at small sizes and works in monochrome.
- Brand colors are centralized and consistently applied.
- Customer, merchant and admin pages feel like one product.
- All primary actions are visually obvious without overwhelming the screen.
- The experience feels local-discovery focused, not like a restaurant-only delivery clone.
- No competitor branding or proprietary assets have been copied.

Before changing architecture or deleting existing features, inspect the current code and preserve working functionality.
