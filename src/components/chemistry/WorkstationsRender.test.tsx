import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, it, expect } from 'vitest';
import { ReferenceHandbookWorkstation } from './reference/ReferenceHandbookWorkstation';
import { RetrosynthesisWorkstation } from './retrosynthesis/RetrosynthesisWorkstation';
import { ElectrolyteActivityWorkstation } from './electrolyte/ElectrolyteActivityWorkstation';
import { ReactorDesignWorkstation } from './reactors/ReactorDesignWorkstation';
import { AsymmetricCatalysisWorkstation } from './catalysis/AsymmetricCatalysisWorkstation';
import { DistillationWorkstation } from './distillation/DistillationWorkstation';
import { EnzymeKineticsWorkstation } from './enzymes/EnzymeKineticsWorkstation';
import { MorseRovibrationalWorkstation } from './spectroscopy/MorseRovibrationalWorkstation';
import { EdtaChelometryWorkstation } from './chelometry/EdtaChelometryWorkstation';
import { GreenChemistryWorkstation } from './green/GreenChemistryWorkstation';
import { LatimerFrostWorkstation } from './inorganic/LatimerFrostWorkstation';
import { SpectralAtlasWorkstation } from './spectroscopy/SpectralAtlasWorkstation';
import { MineralogyLatticeWorkstation } from './inorganic/MineralogyLatticeWorkstation';
import { PolyproticSpeciationWorkstation } from './equilibrium/PolyproticSpeciationWorkstation';

describe('Advanced Chemistry Workstations SSR & Markup Verification', () => {
  it('renders ReferenceHandbookWorkstation with search input and category tabs', () => {
    const html = renderToStaticMarkup(<ReferenceHandbookWorkstation />);
    expect(html).toContain('Physical Chemistry Reference Handbook');
    expect(html).toContain('Aqueous pKa Table');
    expect(html).toContain('SHE Redox');
  });

  it('renders RetrosynthesisWorkstation with synthon and protecting group controls', () => {
    const html = renderToStaticMarkup(<RetrosynthesisWorkstation />);
    expect(html).toContain('Organic Retrosynthesis');
    expect(html).toContain('Protecting Group Auditor');
    expect(html).toContain('Synthon Library');
  });

  it('renders ElectrolyteActivityWorkstation with Debye-Huckel model selectors', () => {
    const html = renderToStaticMarkup(<ElectrolyteActivityWorkstation />);
    expect(html).toContain('Electrolyte Activity');
    expect(html).toContain('Extended DH (Kielland)');
    expect(html).toContain('Davies Eq.');
  });

  it('renders ReactorDesignWorkstation with CSTR and PFR sizing controls', () => {
    const html = renderToStaticMarkup(<ReactorDesignWorkstation />);
    expect(html).toContain('CSTR vs. PFR Levenspiel Design');
    expect(html).toContain('Target Conversion');
  });

  it('renders AsymmetricCatalysisWorkstation with temperature and enantiopurity controls', () => {
    const html = renderToStaticMarkup(<AsymmetricCatalysisWorkstation />);
    expect(html).toContain('Asymmetric Catalysis');
    expect(html).toContain('Chiral HPLC');
  });

  it('renders DistillationWorkstation with McCabe-Thiele sliders', () => {
    const html = renderToStaticMarkup(<DistillationWorkstation />);
    expect(html).toContain('McCabe-Thiele VLE Designer');
    expect(html).toContain('Reflux Ratio');
    expect(html).toContain('Murphree Tray Efficiency');
  });

  it('renders EnzymeKineticsWorkstation with reversible inhibition mode buttons', () => {
    const html = renderToStaticMarkup(<EnzymeKineticsWorkstation />);
    expect(html).toContain('Enzyme Catalysis');
    expect(html).toContain('competitive');
    expect(html).toContain('noncompetitive');
  });

  it('renders MorseRovibrationalWorkstation with harmonic/overtone band tabs', () => {
    const html = renderToStaticMarkup(<MorseRovibrationalWorkstation />);
    expect(html).toContain('Morse Anharmonic Oscillator');
    expect(html).toContain('Fund.');
  });

  it('renders EdtaChelometryWorkstation with buffer pH and concentration sliders', () => {
    const html = renderToStaticMarkup(<EdtaChelometryWorkstation />);
    expect(html).toContain('Complexometric EDTA Chelometry');
    expect(html).toContain('Buffer pH');
  });

  it('renders GreenChemistryWorkstation with E-Factor and CHEM21 solvent selector', () => {
    const html = renderToStaticMarkup(<GreenChemistryWorkstation />);
    expect(html).toContain('Green Chemistry Sustainability');
    expect(html).toContain('Distillation Solvent Recovery');
  });

  it('renders LatimerFrostWorkstation with oxidation-state heading', () => {
    const html = renderToStaticMarkup(<LatimerFrostWorkstation />);
    expect(html).toContain('Inorganic Latimer Chains');
  });

  it('renders SpectralAtlasWorkstation with quick preset functional motif buttons', () => {
    const html = renderToStaticMarkup(<SpectralAtlasWorkstation />);
    expect(html).toContain('Correlation Atlas');
    expect(html).toContain('Aldehyde (-CHO)');
    expect(html).toContain('Nitrile (-C#N)');
  });

  it('renders MineralogyLatticeWorkstation with Kapustinskii ion selectors', () => {
    const html = renderToStaticMarkup(<MineralogyLatticeWorkstation />);
    expect(html).toContain('Kapustinskii Ionic Lattice Builder');
  });

  it('renders PolyproticSpeciationWorkstation with pH sweep control', () => {
    const html = renderToStaticMarkup(<PolyproticSpeciationWorkstation />);
    expect(html).toContain('Polyprotic Acid-Base Alpha Speciation');
    expect(html).toContain('Inspect Target pH');
  });
});
