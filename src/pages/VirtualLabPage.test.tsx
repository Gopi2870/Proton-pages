import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, it, expect, vi } from 'vitest';
import { VirtualLabPage } from './VirtualLabPage';

describe('VirtualLabPage Rig Navigation & Viewport Rendering', () => {
  it('renders all modern simulation rig switcher tabs including Rigs #26-#39', () => {
    const onAskAi = vi.fn();
    const html = renderToStaticMarkup(<VirtualLabPage onAskAi={onAskAi} />);

    expect(html).toContain('Titration Workcell');
    expect(html).toContain('Reference Handbook');
    expect(html).toContain('Retrosynthesis Lab');
    expect(html).toContain('Electrolyte &amp; Debye-Hückel');
    expect(html).toContain('CSTR / PFR Reactors');
    expect(html).toContain('Asymmetric Catalysis');
    expect(html).toContain('McCabe-Thiele Distillation');
    expect(html).toContain('Enzyme Kinetics Lab');
    expect(html).toContain('Rovibrational IR');
    expect(html).toContain('EDTA Chelometry');
    expect(html).toContain('Green Chemistry PMI');
    expect(html).toContain('Latimer &amp; Frost Redox');
    expect(html).toContain('Spectral Correlation Atlas');
    expect(html).toContain('Mineralogy &amp; Lattices');
    expect(html).toContain('Polyprotic Speciation');
  });
});
