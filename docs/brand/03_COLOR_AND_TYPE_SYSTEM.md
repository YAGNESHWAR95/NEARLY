# NEARLY — Color, Typography & UI System

## 1. Design intent
Use a restrained, premium foundation with a small number of energetic accents. Apple is a reference for simplicity and consistency, while food/local-discovery apps are references for friendly energy and clear calls to action. Do not copy their exact visual systems.

Color associations are design hypotheses, not universal psychological facts. Validate them with usability testing in NEARLY's target markets.

## 2. Proposed palette
| Token | Hex | Role |
|---|---|---|
| Midnight | `#17283F` | Trust, headings, navigation and strong surfaces |
| Coral | `#FF725E` | Primary action and discovery emphasis |
| Lime | `#D8EF79` | Opportunity, highlights and selected accents |
| Teal | `#35A995` | Positive progress and supportive feedback |
| Warm Ivory | `#F6F3EA` | Soft neutral background |
| Slate | `#777F91` | Secondary text and supporting information |
| White | `#FFFFFF` | Cards and clean surfaces |

Use Midnight and neutral surfaces as the foundation. Use Coral for the most important action. Lime and Teal should be used sparingly.

## 3. Semantic colors
Keep semantic states separate from brand colors:
- Success: accessible green.
- Warning: accessible amber.
- Error: accessible red.
- Information: accessible blue.

Never rely on color alone. Pair status colors with text, icons or labels.

## 4. Typography
- Use a clean system sans-serif stack or a properly licensed modern sans-serif.
- Prefer readable, friendly forms and clear letter spacing.
- Use a small, consistent type scale.
- Use bold weights for headings and medium weights for controls.
- Avoid decorative display fonts for core product UI.

Suggested CSS stack:
`Inter, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif`

Do not claim or use Apple's proprietary San Francisco font unless properly licensed for the intended use. A system stack may render platform-native fonts where available.

## 5. Interface principles
- Generous spacing and uncluttered layouts.
- Clear hierarchy: one primary action per screen where practical.
- Rounded cards and controls, but avoid excessive pill shapes.
- Use real merchant photos/videos as the main colorful content.
- Keep navigation predictable and consistent.
- Use subtle transitions; respect reduced-motion preferences.
- Design mobile-first, then adapt to desktop.

## 6. Accessibility
- Meet WCAG 2.2 AA contrast targets: 4.5:1 for normal text and 3:1 for large text; check relevant controls and graphical boundaries too.
- Provide visible keyboard focus.
- Support keyboard navigation and screen readers.
- Do not encode meaning using color alone.
- Test with color-vision deficiency simulations and grayscale.
- Check text scaling and responsive layouts.

## 7. CSS tokens
```css
:root {
  --nearly-midnight: #17283F;
  --nearly-coral: #FF725E;
  --nearly-lime: #D8EF79;
  --nearly-teal: #35A995;
  --nearly-ivory: #F6F3EA;
  --nearly-slate: #777F91;
  --nearly-white: #FFFFFF;

  --color-text: var(--nearly-midnight);
  --color-surface: var(--nearly-white);
  --color-background: var(--nearly-ivory);
  --color-primary-action: var(--nearly-coral);
}
```

Check every foreground/background pairing before release. Do not assume every palette pairing passes contrast.
