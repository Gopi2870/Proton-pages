import { describe, it, expect, vi, beforeEach } from 'vitest';
import { chemicalSafetyService } from './chemicalSafetyService';
import { apiClient } from './api';

describe('chemicalSafetyService', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it('maps safety reagent list with NFPA-704 fields cleanly', async () => {
    vi.spyOn(apiClient, 'get').mockResolvedValueOnce({
      data: [
        {
          id: 'hno3-conc',
          name: 'Nitric Acid (70%)',
          formula: 'HNO3',
          cas_number: '7697-37-2',
          compatibility_group: 'oxidizer',
          ghs_pictograms: ['GHS03 Oxidizer'],
          signal_word: 'Danger',
          nfpa: { health: 4, flammability: 0, instability: 1, special: 'OX' },
          storage_cabinet: 'Oxidizing Acids',
          ppe_required: ['Face Shield'],
          engineering_controls: 'Fume Hood',
          spill_protocol: 'Inorganic absorbent',
          peroxide_former: false,
          water_reactive: false,
        },
      ],
      status: 200,
      timestamp: new Date().toISOString(),
    });

    const items = await chemicalSafetyService.listReagents();
    expect(items).toHaveLength(1);
    expect(items[0].casNumber).toBe('7697-37-2');
    expect(items[0].nfpa.special).toBe('OX');
  });

  it('maps multi-reagent compatibility audit warnings and storage cabinets', async () => {
    vi.spyOn(apiClient, 'post').mockResolvedValueOnce({
      data: {
        selected_reagents: [],
        overall_risk_level: 'CRITICAL',
        safe_to_mix_on_bench: false,
        warnings: [
          {
            reagent_a: 'HCl',
            reagent_b: 'NaCN',
            severity: 'CRITICAL',
            reaction_class: 'Toxic Gas Evolution',
            toxic_byproducts: ['HCN (g)'],
            mechanism_summary: 'Releases HCN gas',
            mitigation: 'Maintain pH > 11',
          },
        ],
        required_ppe: ['Splash Goggles', 'HCN Monitor'],
        ventilation_requirement: 'Certified Chemical Fume Hood',
        storage_segregation: [{ cabinet: 'Cyanide Vault', reagent_names: ['Sodium Cyanide'] }],
        safety_disclaimer: 'Screening reference only.',
      },
      status: 200,
      timestamp: new Date().toISOString(),
    });

    const audit = await chemicalSafetyService.auditCompatibility(['hcl-conc', 'nacn-solid']);
    expect(audit.overallRiskLevel).toBe('CRITICAL');
    expect(audit.safeToMixOnBench).toBe(false);
    expect(audit.warnings[0].toxicByproducts).toContain('HCN (g)');
    expect(audit.storageSegregation[0].cabinet).toBe('Cyanide Vault');
  });
});
