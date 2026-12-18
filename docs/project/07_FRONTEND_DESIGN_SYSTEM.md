# NEARLY — Frontend Design System

## 1. Brand idea
**NEARLY** — “Good things are closer than you think.”

Personality: curious, local, energetic, trustworthy, editorial and modern. Avoid looking like a clone of a major social network.

## 2. Logo direction
Create an original symbol combining:
- a location pin,
- a subtle play triangle,
- a small sparkle/compass point.

The mark should work as a one-color app icon and as a full wordmark. Keep geometry simple and recognizable at 24 px. Do not imitate existing map or social-media logos.

Suggested lockup: custom pin/play symbol + wordmark `NEARLY` in a bold geometric sans. Use a small citrus accent dot.

## 3. Color palette
| Token | Hex | Usage |
|---|---|---|
| Midnight Ink | `#101827` | Primary dark surfaces, text |
| Electric Coral | `#FF6B5E` | Primary CTA, offer emphasis |
| Citrus | `#D7F36A` | Highlights, discovery markers |
| Warm Paper | `#F7F4EC` | Main light background |
| Lagoon | `#36B8A5` | Success, secondary accent |
| Muted Slate | `#738092` | Secondary text |
| Cloud | `#FFFFFF` | Cards and surfaces |
| Border | `#E5E1D8` | Dividers and outlines |

Use semantic tokens and test WCAG contrast; do not use color alone to communicate state.

## 4. Typography
- Display: Space Grotesk or a similar geometric sans.
- Body: Inter or system sans.
- Numeric offer values: tabular numerals.
- Headlines are concise; offer details remain readable.

## 5. Visual language
- Rounded cards with moderate radii.
- Editorial photography/video crops.
- Hand-drawn line illustrations: pin, route, compass, storefront awning, shopping bag, ticket stub and sparkle.
- Thin map-route lines and subtle paper texture.
- Small motion cues on map selection and saved actions.
- Avoid overusing glassmorphism, neon gradients and oversized blur.

## 6. Customer screens
### Discover
Top: location selector + search.
Sections: “Around you”, “Worth the detour”, “Ending soon”, category chips.
Main feed: mixed video and offer cards, clearly labeled sponsored content.
Bottom nav: Discover / Map / Saved / Profile.

### Nearby map
Map/list toggle, category chips, distance filter, selected business preview card. Never obscure map controls or accessibility labels.

### Video detail
Vertical video, merchant identity, offer validity, terms, price/discount, save/share, view business, directions and redeem CTA.

### Business detail
Verified badge, branch address, opening hours, products, active offers, videos, contact/directions and report action.

### Saved
Saved offers and businesses with expiry status and filters.

## 7. Merchant screens
- Dashboard with summary metrics and date range.
- Offer creation wizard with preview and validation.
- Video upload progress and processing state.
- Offer/video performance cards.
- Branch management with map pin.
- Subscription comparison and billing history.

## 8. Admin screens
Data-dense but readable moderation queue, verification review, plan configuration, audit log and marketplace health.

## 9. Components
`AppShell`, `BottomNav`, `LocationPicker`, `SearchBar`, `CategoryChip`, `OfferCard`, `VideoCard`, `BusinessCard`, `DistanceLabel`, `OfferExpiry`, `SponsoredLabel`, `MapListToggle`, `FilterSheet`, `RedemptionSheet`, `MetricCard`, `ChartPanel`, `UploadDropzone`, `StatusBadge`, `EmptyState`, `ErrorState`, `SkeletonCard`, `ConfirmDialog`, `Toast`.

## 10. Motion
Use short, purposeful transitions. Respect `prefers-reduced-motion`. Do not autoplay sound. Video autoplay should be muted, with clear controls and data-saving behavior.

## 11. Responsive behavior
Mobile-first. Bottom navigation on small screens; side navigation on desktop. Map/list split view on wide screens. Forms should be single-column on mobile and grouped on desktop.

## 12. UX quality checklist
- Permission rationale before browser location prompt.
- Manual location fallback.
- Clear distance units and offer expiry.
- Sponsored labeling.
- Readable offer terms.
- Keyboard navigation and visible focus.
- Screen-reader labels for icon-only buttons.
- Loading, empty, offline, error and denied-permission states.
- Avoid deceptive urgency or fake discount comparisons.

## 13. Color psychology and semantic color governance

Color selection must be intentional and consistent across the complete product. Treat psychology as a design hypothesis to validate with user research, not as a universal scientific rule: meanings vary by culture, context, saturation, contrast and individual preference.

### Brand palette and intended emotional role
| Token | Hex | Intended association | Product use |
|---|---|---|---|
| Midnight Blue | `#17283F` | Trust, stability, competence | Navigation, headers, merchant/admin shell, primary text on light surfaces |
| Coral Orange | `#FF725E` | Energy, warmth, action, discovery | Primary actions, selected discovery controls, offer highlights; use dark text only if contrast passes |
| Fresh Lime | `#D8EF79` | Freshness, optimism, opportunity | Small discovery accents, map markers, new-offer indicators; pair with dark ink |
| Lagoon Teal | `#35A995` | Balance, reassurance, positive progress | Success states and secondary actions, with text contrast checked |
| Warm Ivory | `#F6F3EA` | Comfort, approachability, reduced visual harshness | Main light-mode canvas and editorial sections |
| Slate | `#777F91` | Neutrality and supporting information | Secondary labels, metadata and inactive controls, only where contrast is sufficient |

### Semantic colors (separate from brand colors)
- Success: use a sufficiently dark green with a pale green surface; never rely on green alone.
- Warning: use amber with explicit warning icon/text.
- Error/destructive: use accessible red with clear wording and confirmation for destructive actions.
- Information: use accessible blue with an information icon.
- Disabled: use neutral surface/text and a clear disabled state; do not communicate disabled status only through color.

### Color application by experience
**Customer discovery:** Warm Ivory or a clean neutral canvas reduces visual fatigue; Midnight Blue anchors navigation and text; Coral is reserved for meaningful actions and offer highlights; Lime marks fresh discoveries; Teal communicates successful saves or redemptions. Avoid painting every discount card bright coral because constant urgency weakens hierarchy and trust.

**Merchant workspace:** Midnight Blue and neutral surfaces should dominate to communicate reliability and support sustained dashboard use. Coral marks the main create/publish action. Teal marks verified/successful states. Use lime sparingly for new opportunities or campaign highlights. Charts must use labeled series, patterns or markers in addition to color.

**Admin workspace:** Prioritize clarity and risk recognition over promotional energy. Use neutral surfaces, strong text contrast, and consistent semantic warning/error/success states. Keep brand accents restrained.

**Maps:** Use a neutral map base. Use one consistent accent for selected pins, category-specific icons only when they remain distinguishable, and a separate style for sponsored pins with a visible Sponsored label. Never use color alone to distinguish business status.

**Video and offer surfaces:** Let merchant media supply most of the visual color. Keep application chrome calm and consistent. Offer amount, expiry, terms and CTA must remain readable over images; use solid scrims/surfaces rather than relying on gradients alone.

### Dark mode
Do not simply invert the light palette. Use deep blue-gray surfaces, off-white text, and slightly adjusted accent tones that pass contrast checks. Avoid pure black backgrounds and large areas of saturated coral/lime. Provide separate design tokens for light and dark themes.

### Accessibility and validation rules
1. Meet WCAG 2.2 AA contrast targets: at least 4.5:1 for normal text, 3:1 for large text, and 3:1 for meaningful UI components and graphical objects where applicable.
2. Test every foreground/background pair, including hover, focus, pressed, disabled, error and dark-mode states.
3. Never communicate discount, expiry, verification, error or success using color alone; include text, icon or shape.
4. Provide visible keyboard focus rings and preserve them in both themes.
5. Respect `prefers-reduced-motion`; color transitions must not be required to understand state.
6. Use color-blindness simulations and real device checks, but do not treat simulation as a substitute for contrast testing.
7. Keep charts distinguishable in grayscale and with common color-vision deficiencies by adding labels, line styles, shapes or patterns.
8. Avoid flashing or rapidly alternating colors.

### Suggested CSS design tokens
```css
:root {
  --color-brand-primary: #17283F;
  --color-brand-action: #FF725E;
  --color-brand-discovery: #D8EF79;
  --color-brand-positive: #35A995;
  --color-canvas: #F6F3EA;
  --color-surface: #FFFFFF;
  --color-text: #17283F;
  --color-text-muted: #596579;
  --color-border: #DEDCD4;
  --color-success: #176B50;
  --color-warning: #805400;
  --color-danger: #B42318;
  --color-info: #175CD3;
}

[data-theme="dark"] {
  --color-canvas: #101A29;
  --color-surface: #17283F;
  --color-text: #F6F3EA;
  --color-text-muted: #C1CAD6;
  --color-border: #3A4A60;
  /* Re-test all accent combinations against their actual surfaces. */
}
```

Treat these values as starting tokens. Before shipping, run automated contrast checks and adjust individual foreground/background combinations as necessary. Do not assume the same coral or lime value is accessible on every surface.

### Design review questions
- What emotion or task should this color support here?
- Is this an action, a status, a brand accent or decoration?
- Does it compete with the offer/video content?
- Is the text readable at mobile size and in sunlight?
- Can users understand the state without seeing the color?
- Does this screen remain coherent in dark mode and for color-vision deficiencies?

### Product validation
Test at least two palette variants with representative customers and merchants. Measure task completion, offer comprehension, perceived trust, visual comfort and accessibility defects. Choose based on observed usability and brand recall, not personal preference alone.
