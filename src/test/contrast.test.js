import { describe, expect, it } from 'vitest';

function hexToRgb(hex) {
  const clean = hex.replace('#', '');
  const num = parseInt(clean, 16);
  return [(num >> 16) & 255, (num >> 8) & 255, num & 255];
}

function relativeLuminance(hex) {
  const [r, g, b] = hexToRgb(hex).map((v) => {
    const s = v / 255;
    return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function contrastRatio(fg, bg) {
  const l1 = relativeLuminance(fg);
  const l2 = relativeLuminance(bg);
  const lighter = Math.max(l1, l2);
  const darker = Math.min(l1, l2);
  return (lighter + 0.05) / (darker + 0.05);
}

describe('NEARLY Design Tokens — WCAG 2.2 AA Contrast Verification', () => {
  it('passes >= 4.5:1 normal text contrast across light theme pairings', () => {
    const lightPairings = [
      ['Midnight text on White surface', '#17283F', '#FFFFFF'],
      ['Midnight text on Warm Ivory canvas', '#17283F', '#F6F3EA'],
      ['Muted Slate text on White surface', '#556175', '#FFFFFF'],
      ['Muted Slate text on Warm Ivory canvas', '#556175', '#F6F3EA'],
      ['Midnight ink on Coral primary CTA', '#17283F', '#FF725E'],
      ['Midnight ink on Coral hover CTA', '#17283F', '#F55B45'],
      ['Midnight ink on Fresh Lime discovery badge', '#17283F', '#D8EF79'],
      ['Midnight ink on Lagoon Teal surface', '#17283F', '#35A995'],
      ['Coral link ink on White surface', '#B43827', '#FFFFFF'],
      ['Teal ink on White surface', '#176B5C', '#FFFFFF'],
      ['Success text on Success pale bg', '#156248', '#E8F5EF'],
      ['Warning text on Warning pale bg', '#7D4E00', '#FEF5E4'],
      ['Danger text on Danger pale bg', '#B42318', '#FEECEB'],
      ['Info text on Info pale bg', '#175CD3', '#EAF2FE'],
    ];

    for (const [label, fg, bg] of lightPairings) {
      const ratio = contrastRatio(fg, bg);
      expect(ratio, `${label} (${fg} on ${bg}) was ${ratio.toFixed(2)}:1`).toBeGreaterThanOrEqual(
        4.5,
      );
    }
  });

  it('passes >= 4.5:1 normal text contrast across dark theme pairings', () => {
    const darkPairings = [
      ['Warm Ivory text on Midnight surface', '#F6F3EA', '#17283F'],
      ['Warm Ivory text on Deep Navy canvas', '#F6F3EA', '#0E1928'],
      ['Muted Slate text on Midnight surface', '#B8C2D1', '#17283F'],
      ['Coral link ink on Midnight surface', '#FF9585', '#17283F'],
      ['Teal ink on Midnight surface', '#5ED3BF', '#17283F'],
      ['Success text on Dark Success bg', '#6CE0B6', '#12352B'],
      ['Warning text on Dark Warning bg', '#F5C469', '#352711'],
      ['Danger text on Dark Danger bg', '#FCA59F', '#3B181A'],
      ['Info text on Dark Info bg', '#93C0FD', '#142A48'],
    ];

    for (const [label, fg, bg] of darkPairings) {
      const ratio = contrastRatio(fg, bg);
      expect(ratio, `${label} (${fg} on ${bg}) was ${ratio.toFixed(2)}:1`).toBeGreaterThanOrEqual(
        4.5,
      );
    }
  });

  it('passes >= 3:1 UI boundary contrast for input borders', () => {
    expect(contrastRatio('#777F91', '#FFFFFF')).toBeGreaterThanOrEqual(3.0);
    expect(contrastRatio('#777F91', '#F6F3EA')).toBeGreaterThanOrEqual(3.0);
    expect(contrastRatio('#6A7B93', '#17283F')).toBeGreaterThanOrEqual(3.0);
  });
});
