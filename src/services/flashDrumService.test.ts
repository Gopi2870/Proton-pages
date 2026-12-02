import { describe, expect, it } from 'vitest';
import { flashDrumService, simulateFlashDrumFallback } from './flashDrumService';

describe('flashDrumService', () => {
  it('solves Rachford-Rice two-phase VLE via fallback', async () => {
    const res = await flashDrumService.simulate({
      feed_flow_mol_s: 100,
      components: [
        { name: 'Propane', z_feed: 0.3, k_value: 3.2 },
        { name: 'n-Butane', z_feed: 0.45, k_value: 1.15 },
        { name: 'n-Pentane', z_feed: 0.25, k_value: 0.42 },
      ],
    });

    expect(res.phase_state).toBe('Two-Phase VLE');
    expect(res.vapor_fraction_v_f).toBeGreaterThan(0);
    expect(res.vapor_fraction_v_f).toBeLessThan(1);
    expect(res.components.length).toBe(3);
  });

  it('detects subcooled liquid when all K < 1', () => {
    const res = simulateFlashDrumFallback({
      feed_flow_mol_s: 100,
      components: [
        { name: 'A', z_feed: 0.5, k_value: 0.4 },
        { name: 'B', z_feed: 0.5, k_value: 0.2 },
      ],
    });
    expect(res.phase_state).toBe('Subcooled Liquid');
    expect(res.vapor_fraction_v_f).toBe(0);
  });
});
