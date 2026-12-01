import { apiClient, FORCE_MOCKS } from './api';
import {
  DiatomicSpec,
  MorseRovibrationalResult,
} from '../types/morseRovibrational';

const FALLBACK_DIATOMIC: DiatomicSpec = {
  id: 'mol-hcl-35',
  formula: '1H35Cl',
  name: 'Hydrogen Chloride (1H-35Cl)',
  muAmu: 0.97959,
  reAngstrom: 1.2746,
  omegaECm1: 2990.95,
  omegaEXeCm1: 52.82,
  beCm1: 10.5934,
  alphaECm1: 0.3072,
  irActive: true,
};

function mapMol(m: any): DiatomicSpec {
  return {
    id: m.id,
    formula: m.formula,
    name: m.name,
    muAmu: m.mu_amu ?? m.muAmu,
    reAngstrom: m.re_angstrom ?? m.reAngstrom,
    omegaECm1: m.omega_e_cm1 ?? m.omegaECm1,
    omegaEXeCm1: m.omega_e_xe_cm1 ?? m.omegaEXeCm1,
    beCm1: m.be_cm1 ?? m.beCm1,
    alphaECm1: m.alpha_e_cm1 ?? m.alphaECm1,
    irActive: Boolean(m.ir_active ?? m.irActive),
  };
}

export const morseRovibrationalService = {
  async listMolecules(): Promise<DiatomicSpec[]> {
    if (FORCE_MOCKS) return [FALLBACK_DIATOMIC];
    const res = await apiClient.get<any[]>('/chemistry/rovibrational/molecules', [FALLBACK_DIATOMIC]);
    return (res.data || []).map(mapMol);
  },

  async simulate(params: {
    moleculeId: string;
    temperatureK: number;
    vUpper: number;
    jMax: number;
  }): Promise<MorseRovibrationalResult> {
    const fallback = {
      molecule: FALLBACK_DIATOMIC,
      temperature_k: params.temperatureK,
      v_upper: params.vUpper,
      zero_point_energy_cm1: 1482.27,
      fundamental_nu0_cm1: 2885.31,
      overtone_transition_cm1: 2885.31,
      dissociation_de_cm1: 42340.9,
      dissociation_d0_kj_mol: 488.78,
      morse_beta_inv_angstrom: 1.7518,
      j_most_populated: 3,
      vibrational_levels: [
        { v: 0, energy_cm1: 1482.27, delta_g_next_cm1: 2885.31 },
        { v: 1, energy_cm1: 4367.58, delta_g_next_cm1: 2779.67 },
      ],
      rovibrational_lines: [
        { branch: 'P', label: 'P(2)', j_lower: 2, wavenumber_cm1: 2843.6, relative_intensity: 0.78 },
        { branch: 'R', label: 'R(0)', j_lower: 0, wavenumber_cm1: 2906.2, relative_intensity: 0.35 },
      ],
    };

    const res = await apiClient.post<any, any>(
      '/chemistry/rovibrational/simulate',
      {
        molecule_id: params.moleculeId,
        temperature_k: params.temperatureK,
        v_upper: params.vUpper,
        j_max: params.jMax,
      },
      fallback
    );

    const d = res.data;
    return {
      molecule: mapMol(d.molecule),
      temperatureK: d.temperature_k ?? d.temperatureK,
      vUpper: d.v_upper ?? d.vUpper,
      zeroPointEnergyCm1: d.zero_point_energy_cm1 ?? d.zeroPointEnergyCm1,
      fundamentalNu0Cm1: d.fundamental_nu0_cm1 ?? d.fundamentalNu0Cm1,
      overtoneTransitionCm1: d.overtone_transition_cm1 ?? d.overtoneTransitionCm1,
      dissociationDeCm1: d.dissociation_de_cm1 ?? d.dissociationDeCm1,
      dissociationD0KjMol: d.dissociation_d0_kj_mol ?? d.dissociationD0KjMol,
      morseBetaInvAngstrom: d.morse_beta_inv_angstrom ?? d.morseBetaInvAngstrom,
      jMostPopulated: d.j_most_populated ?? d.jMostPopulated,
      vibrationalLevels: (d.vibrational_levels ?? d.vibrationalLevels ?? []).map((lvl: any) => ({
        v: lvl.v,
        energyCm1: lvl.energy_cm1 ?? lvl.energyCm1,
        deltaGNextCm1: lvl.delta_g_next_cm1 ?? lvl.deltaGNextCm1,
      })),
      rovibrationalLines: (d.rovibrational_lines ?? d.rovibrationalLines ?? []).map((ln: any) => ({
        branch: ln.branch,
        label: ln.label,
        jLower: ln.j_lower ?? ln.jLower,
        wavenumberCm1: ln.wavenumber_cm1 ?? ln.wavenumberCm1,
        relativeIntensity: ln.relative_intensity ?? ln.relativeIntensity,
      })),
    };
  },
};
