import { describe, it, expect, vi, beforeEach } from 'vitest';
import { pericyclicService } from './pericyclicService';
import { apiClient } from './api';

describe('pericyclicService', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it('maps electrocyclization Hückel lobes and conrotatory outcome', async () => {
    vi.spyOn(apiClient, 'post').mockResolvedValueOnce({
      data: {
        pi_electrons: 4,
        electron_system_class: '4n Polyene',
        activation_mode: 'thermal',
        frontier_orbital_used: 'Ground-State HOMO (psi_2)',
        terminal_phase_relationship: 'Antisymmetric Terminal Lobes (Out-of-Phase)',
        allowed_rotation_mode: 'Conrotatory (Same Direction Rotation)',
        predicted_ring_stereochemistry: 'trans-Substituted Ring Product',
        symmetry_status: 'Allowed',
        orbital_lobes: [
          { atom_index: 1, homo_coefficient: 0.6015, homo_phase: 1, lumo_coefficient: 0.3717, lumo_phase: 1 },
          { atom_index: 4, homo_coefficient: -0.6015, homo_phase: -1, lumo_coefficient: -0.3717, lumo_phase: -1 },
        ],
        explanation: '4pi thermal electrocyclization proceeds conrotatorily.',
      },
      status: 200,
      timestamp: new Date().toISOString(),
    });

    const res = await pericyclicService.analyzeElectrocyclization(4, 'thermal', 'E,E');
    expect(res.allowedRotationMode).toContain('Conrotatory');
    expect(res.orbitalLobes[0].homoPhase).toBe(1);
    expect(res.orbitalLobes[1].homoPhase).toBe(-1);
  });

  it('maps cycloaddition symmetry allowability', async () => {
    vi.spyOn(apiClient, 'post').mockResolvedValueOnce({
      data: {
        notation: '[4s + 2s]',
        total_electrons: 6,
        electron_system_class: '4q + 2 Electron System',
        activation_mode: 'thermal',
        is_symmetry_allowed: true,
        facial_selection: 'Suprafacial + Suprafacial',
        endo_rule_note: 'Endo selective',
        explanation: 'Diels-Alder allowed.',
      },
      status: 200,
      timestamp: new Date().toISOString(),
    });

    const res = await pericyclicService.analyzeCycloaddition(4, 2, 'thermal');
    expect(res.isSymmetryAllowed).toBe(true);
    expect(res.notation).toBe('[4s + 2s]');
  });
});
