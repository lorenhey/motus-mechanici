import { createElement } from 'react';
import { describe, it, expect } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import catalog from '../data/catalog.json';
import { renderLatexNodes, substituteStatePlaceholders } from './formatMath';
import { cleanDisplayTitle } from './catalogHelpers';
import type { MechanismDefinition } from '../engine/types';

const allMechanisms = catalog as unknown as MechanismDefinition[];

describe('formatMath', () => {
  it('substitutes state placeholders cleanly', () => {
    const out = substituteStatePlaceholders('{{x}} = {{r}} \\cos({{theta}})', {
      x: 120.3456,
      r: 40,
      theta: 1.5,
    });
    expect(out).toBe('120.35 = 40 \\cos(1.50)');
  });

  it('renders all unique catalog equations without raw backslash commands remaining', () => {
    const uniqueEqs = new Set<string>();
    for (const e of allMechanisms) {
      for (const eq of e.equations ?? []) uniqueEqs.add(eq);
    }

    expect(uniqueEqs.size).toBeGreaterThan(20);
    for (const eq of uniqueEqs) {
      const html = renderToStaticMarkup(createElement('div', null, renderLatexNodes(eq)));
      expect(html, `Equation failed to parse cleanly: ${eq}`).not.toContain('\\');
      expect(html.length).toBeGreaterThan(10);
    }
  });

  it('normalizes all-caps OCR titles including leading punctuation', () => {
    expect(cleanDisplayTitle('“AMERICAN” BOILER STOKER.')).toBe('“American” boiler stoker.');
    expect(cleanDisplayTitle('THE  RESOLUTION  OF  SUS¬')).toBe('The resolution of sus…');
    expect(cleanDisplayTitle('CAM')).toBe('CAM');
  });
});
