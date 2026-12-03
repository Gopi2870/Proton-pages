import { describe, it, expect } from 'vitest';
import { simulateEsp } from './espService';

describe('espService', () => {
  it('computes Deutsch-Anderson ESP efficiency and SCA', async () => {
    const res = await simulateEsp({
      collection_area_m2: 1200,
      gas_flow_m3_s: 45,
      migration_velocity_m_s: 0.12,
    });
    expect(res.specific_collection_area_s_m).toBeGreaterThan(20);
    expect(res.collection_efficiency_pct).toBeGreaterThan(90);
  });
});
