import { apiClient, FORCE_MOCKS } from './api';
import {
  EnzymeKineticsResult,
  InhibitionMode,
  MetalloenzymeProfile,
  OxygenBindingResult,
  OxygenCarrierType,
} from '../types/bioinorganic';

const FALLBACK_ENZYMES = [
  {
    id: 'hemoglobin',
    name: 'Hemoglobin (Alpha2Beta2 Tetramer)',
    metal_cofactor: 'Fe (Protoporphyrin IX Heme)',
    oxidation_states: 'Fe(II) High-Spin <-> Fe(II)/Fe(III)-O2.- Low-Spin',
    coordination_geometry: 'Square Pyramidal -> Octahedral',
    key_ligands: ['4x Porphyrin Pyrrole N', 'Proximal His F8', 'Axial O2'],
    biological_reaction: 'Cooperative reversible O2 transport',
    spin_and_spectroscopy_note: 'Spin crossover contracts Fe(II) into porphyrin plane.',
  },
];

export const bioinorganicService = {
  async listMetalloenzymes(): Promise<MetalloenzymeProfile[]> {
    const raw = FORCE_MOCKS
      ? FALLBACK_ENZYMES
      : (await apiClient.get<any[]>('/chemistry/bioinorganic/metalloenzymes', FALLBACK_ENZYMES)).data;

    return (raw || []).map((m) => ({
      id: m.id,
      name: m.name,
      metalCofactor: m.metal_cofactor,
      oxidationStates: m.oxidation_states,
      coordinationGeometry: m.coordination_geometry,
      keyLigands: m.key_ligands || [],
      biologicalReaction: m.biological_reaction,
      spinAndSpectroscopyNote: m.spin_and_spectroscopy_note,
    }));
  },

  async simulateOxygenBinding(params: {
    carrier: OxygenCarrierType;
    bloodPh: number;
    temperatureC: number;
    bpgMm: number;
  }): Promise<OxygenBindingResult> {
    const fallbackRaw = {
      carrier: params.carrier,
      hill_coefficient_n: params.carrier === 'myoglobin' ? 1.0 : 2.8,
      p50_mmhg: params.carrier === 'myoglobin' ? 2.8 : 26.8,
      lung_saturation_pct: 97.5,
      resting_tissue_saturation_pct: 75.0,
      active_muscle_saturation_pct: 31.0,
      o2_delivery_efficiency_pct: 66.5,
      curve: [
        { po2_mmhg: 0, fractional_saturation_y: 0 },
        { po2_mmhg: 40, fractional_saturation_y: 0.75 },
        { po2_mmhg: 100, fractional_saturation_y: 0.975 },
      ],
      bohr_shift_explanation: 'Sigmoidal cooperative binding.',
      simulation_note: 'Hill equilibrium model (offline preview).',
    };
    const res = await apiClient.post<any, any>(
      '/chemistry/bioinorganic/oxygen-binding',
      {
        carrier: params.carrier,
        blood_ph: params.bloodPh,
        temperature_c: params.temperatureC,
        bpg_mm: params.bpgMm,
      },
      fallbackRaw
    );
    const d = res.data;
    return {
      carrier: d.carrier,
      hillCoefficientN: d.hill_coefficient_n,
      p50Mmhg: d.p50_mmhg,
      lungSaturationPct: d.lung_saturation_pct,
      restingTissueSaturationPct: d.resting_tissue_saturation_pct,
      activeMuscleSaturationPct: d.active_muscle_saturation_pct,
      o2DeliveryEfficiencyPct: d.o2_delivery_efficiency_pct,
      curve: (d.curve || []).map((pt: any) => ({
        po2Mmhg: pt.po2_mmhg,
        fractionalSaturationY: pt.fractional_saturation_y,
      })),
      bohrShiftExplanation: d.bohr_shift_explanation,
      simulationNote: d.simulation_note,
    };
  },

  async simulateEnzymeKinetics(params: {
    vmaxUmMin: number;
    kmMm: number;
    inhibitionMode: InhibitionMode;
    inhibitorConcMm: number;
    kiMm: number;
    maxSubstrateMm: number;
  }): Promise<EnzymeKineticsResult> {
    const fallbackRaw = {
      inhibition_mode: params.inhibitionMode,
      apparent_vmax_um_min: params.vmaxUmMin,
      apparent_km_mm: params.kmMm,
      alpha_factor: 1.0,
      alpha_prime_factor: 1.0,
      kinetic_signature: 'Michaelis-Menten profile.',
      curve: [
        { substrate_mm: 0, velocity_um_min: 0, uninhibited_velocity_um_min: 0 },
        { substrate_mm: 10, velocity_um_min: 80, uninhibited_velocity_um_min: 80 },
      ],
      simulation_note: 'Steady-state rapid-equilibrium Michaelis-Menten simulation.',
    };
    const res = await apiClient.post<any, any>(
      '/chemistry/bioinorganic/enzyme-kinetics',
      {
        vmax_um_min: params.vmaxUmMin,
        km_mm: params.kmMm,
        inhibition_mode: params.inhibitionMode,
        inhibitor_conc_mm: params.inhibitorConcMm,
        ki_mm: params.kiMm,
        max_substrate_mm: params.maxSubstrateMm,
      },
      fallbackRaw
    );
    const d = res.data;
    return {
      inhibitionMode: d.inhibition_mode,
      apparentVmaxUmMin: d.apparent_vmax_um_min,
      apparentKmMm: d.apparent_km_mm,
      alphaFactor: d.alpha_factor,
      alphaPrimeFactor: d.alpha_prime_factor,
      kineticSignature: d.kinetic_signature,
      curve: (d.curve || []).map((pt: any) => ({
        substrateMm: pt.substrate_mm,
        velocityUmMin: pt.velocity_um_min,
        uninhibitedVelocityUmMin: pt.uninhibited_velocity_um_min,
      })),
      simulationNote: d.simulation_note,
    };
  },
};
