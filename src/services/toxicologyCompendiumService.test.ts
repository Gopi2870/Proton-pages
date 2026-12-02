import { describe, expect, it } from 'vitest';
import { toxicologyCompendiumService } from './toxicologyCompendiumService';

describe('toxicologyCompendiumService', () => {
  it('assesses chemical exposure against TLV-TWA and IDLH via fallback', async () => {
    const subs = await toxicologyCompendiumService.listSubstances();
    expect(subs.length).toBeGreaterThanOrEqual(2);

    const res = await toxicologyCompendiumService.assessExposure({
      substance_id: 'benzene',
      measured_concentration_ppm: 2.0,
      exposure_hours: 8.0,
    });
    expect(res.tlv_ratio).toBe(4);
    expect(res.risk_classification).toContain('HIGH');
  });
});
