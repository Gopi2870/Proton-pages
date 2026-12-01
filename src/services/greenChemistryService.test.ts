import { describe, it, expect, vi, beforeEach } from 'vitest';
import { greenChemistryService } from './greenChemistryService';
import { apiClient } from './api';

describe('greenChemistryService', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it('evaluates Sheldon E-Factor, PMI, and CHEM21 solvent substitution guidance', async () => {
    vi.spyOn(apiClient, 'post').mockResolvedValueOnce({
      data: {
        solvent: {
          id: 'solv-dcm',
          name: 'Dichloromethane',
          formula: 'CH2Cl2',
          bp_c: 39.6,
          safety_score: 1,
          health_score: 7,
          env_score: 7,
          tier: 'Hazardous',
          greener_replacement: 'Ethyl Acetate',
        },
        atom_economy_pct: 57.79,
        reaction_mass_efficiency_pct: 29.41,
        e_factor_net: 121.4,
        e_factor_no_recovery: 121.4,
        process_mass_intensity_pmi: 122.4,
        unrecovered_solvent_kg: 95.0,
        industry_sector_benchmark: 'Discovery / Chromatographic Scale (E >= 100)',
        sustainability_rating: 'High Waste / Hazard Priority (Tier C)',
        recommendations: ['Replace Hazardous solvent Dichloromethane: consider Ethyl Acetate.'],
      },
      status: 200,
      timestamp: new Date().toISOString(),
    });

    const res = await greenChemistryService.evaluateProcess({
      productMassKg: 1,
      reactantsMassKg: 3.4,
      stoichReactantsMwSum: 485,
      productMw: 280.3,
      solventId: 'solv-dcm',
      solventMassKg: 95,
      solventRecoveryFraction: 0,
      aqueousWasteKg: 24,
    });
    expect(res.eFactorNet).toBe(121.4);
    expect(res.processMassIntensityPmi).toBe(122.4);
    expect(res.recommendations[0]).toContain('Ethyl Acetate');
  });
});
