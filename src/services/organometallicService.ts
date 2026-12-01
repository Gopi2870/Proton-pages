import { apiClient, FORCE_MOCKS } from './api';
import {
  CatalyticCycleResult,
  ElectronCountResult,
  LigandSpec,
} from '../types/organometallic';

interface RawLigand {
  id: string;
  name: string;
  formula: string;
  ligand_class: string;
  denticity: number;
  neutral_electrons: number;
  ionic_electrons: number;
  ionic_charge: number;
  tolman_cone_angle_deg: number;
  pi_acceptor_strength: string;
}

const FALLBACK_LIGANDS_RAW: RawLigand[] = [
  { id: 'pph3', name: 'Triphenylphosphine', formula: 'PPh3', ligand_class: 'L-type Phosphine', denticity: 1, neutral_electrons: 2, ionic_electrons: 2, ionic_charge: 0, tolman_cone_angle_deg: 145, pi_acceptor_strength: 'Moderate' },
  { id: 'ptbu3', name: 'Tri-tert-butylphosphine', formula: 'P(t-Bu)3', ligand_class: 'Ultra-Bulky Phosphine', denticity: 1, neutral_electrons: 2, ionic_electrons: 2, ionic_charge: 0, tolman_cone_angle_deg: 182, pi_acceptor_strength: 'Weak' },
  { id: 'co', name: 'Carbon Monoxide', formula: 'CO', ligand_class: 'Strong Pi-Acceptor', denticity: 1, neutral_electrons: 2, ionic_electrons: 2, ionic_charge: 0, tolman_cone_angle_deg: 95, pi_acceptor_strength: 'Very Strong' },
  { id: 'cl', name: 'Chloride', formula: 'Cl-', ligand_class: 'X-type Halide', denticity: 1, neutral_electrons: 1, ionic_electrons: 2, ionic_charge: -1, tolman_cone_angle_deg: 102, pi_acceptor_strength: 'Pi-Donor' },
  { id: 'cp', name: 'Cyclopentadienyl (eta5)', formula: 'Cp-', ligand_class: 'L2X Facial', denticity: 3, neutral_electrons: 5, ionic_electrons: 6, ionic_charge: -1, tolman_cone_angle_deg: 136, pi_acceptor_strength: 'Moderate' },
];

export const organometallicService = {
  async listLigands(): Promise<LigandSpec[]> {
    const rawList = FORCE_MOCKS
      ? FALLBACK_LIGANDS_RAW
      : (await apiClient.get<RawLigand[]>('/chemistry/organometallic/ligands', FALLBACK_LIGANDS_RAW)).data;

    return (rawList || []).map((l) => ({
      id: l.id,
      name: l.name,
      formula: l.formula,
      ligandClass: l.ligand_class,
      denticity: l.denticity,
      neutralElectrons: l.neutral_electrons,
      ionicElectrons: l.ionic_electrons,
      ionicCharge: l.ionic_charge,
      tolmanConeAngleDeg: l.tolman_cone_angle_deg,
      piAcceptorStrength: l.pi_acceptor_strength,
    }));
  },

  async evaluateComplex(
    metalSymbol: string,
    netComplexCharge: number,
    ligandIds: string[]
  ): Promise<ElectronCountResult> {
    const fallbackRaw = {
      formula_display: `[${metalSymbol}(L)${ligandIds.length}]`,
      metal_symbol: metalSymbol,
      metal_group: 9,
      formal_oxidation_state: 1,
      d_electron_count: 8,
      coordination_number: ligandIds.length,
      neutral_method_total: 16,
      ionic_method_total: 16,
      total_valence_electrons: 16,
      follows_18_electron_rule: false,
      electron_delta_from_18: -2,
      stability_classification: 'Catalytically Competent 16e d8 Square-Planar Complex',
      predicted_geometry: 'Square Planar (d8, 16-electron ML4)',
      average_cone_angle_deg: 130.0,
      steric_crowding_level: 'Balanced Steric Profile',
    };
    const res = await apiClient.post<any, any>(
      '/chemistry/organometallic/electron-count',
      {
        metal_symbol: metalSymbol,
        net_complex_charge: netComplexCharge,
        ligand_ids: ligandIds,
      },
      fallbackRaw
    );
    const d = res.data;
    return {
      formulaDisplay: d.formula_display,
      metalSymbol: d.metal_symbol,
      metalGroup: d.metal_group,
      formalOxidationState: d.formal_oxidation_state,
      dElectronCount: d.d_electron_count,
      coordinationNumber: d.coordination_number,
      neutralMethodTotal: d.neutral_method_total,
      ionicMethodTotal: d.ionic_method_total,
      totalValenceElectrons: d.total_valence_electrons,
      follows18ElectronRule: Boolean(d.follows_18_electron_rule),
      electronDeltaFrom18: d.electron_delta_from_18,
      stabilityClassification: d.stability_classification,
      predictedGeometry: d.predicted_geometry,
      averageConeAngleDeg: d.average_cone_angle_deg,
      stericCrowdingLevel: d.steric_crowding_level,
    };
  },

  async simulateCatalyticCycle(params: {
    reactionType: string;
    ligandId: string;
    substrateClass: string;
    temperatureC: number;
    catalystLoadingMolPct: number;
    reactionTimeHours: number;
  }): Promise<CatalyticCycleResult> {
    const fallbackRaw = {
      reaction_name: 'Pd-Catalyzed Suzuki-Miyaura Cross-Coupling',
      active_catalyst_species: `[Pd0(${params.ligandId})2]`,
      substrate_class: params.substrateClass,
      rate_determining_step: 'Oxidative Addition',
      effective_barrier_kj_mol: 86.0,
      turnover_frequency_per_hour: 45.2,
      turnover_number_ton: 42.0,
      predicted_conversion_percent: 84.0,
      steps: [],
      kinetic_time_profile: [
        { time_h: 0, conversion_pct: 0 },
        { time_h: params.reactionTimeHours, conversion_pct: 84 },
      ],
      simulation_note: 'Theoretical Eyring-Polanyi kinetic simulation (offline preview).',
    };
    const res = await apiClient.post<any, any>(
      '/chemistry/organometallic/catalytic-cycle',
      {
        reaction_type: params.reactionType,
        ligand_id: params.ligandId,
        substrate_class: params.substrateClass,
        temperature_c: params.temperatureC,
        catalyst_loading_mol_pct: params.catalystLoadingMolPct,
        reaction_time_hours: params.reactionTimeHours,
      },
      fallbackRaw
    );
    const d = res.data;
    return {
      reactionName: d.reaction_name,
      activeCatalystSpecies: d.active_catalyst_species,
      substrateClass: d.substrate_class,
      rateDeterminingStep: d.rate_determining_step,
      effectiveBarrierKjMol: d.effective_barrier_kj_mol,
      turnoverFrequencyPerHour: d.turnover_frequency_per_hour,
      turnoverNumberTon: d.turnover_number_ton,
      predictedConversionPercent: d.predicted_conversion_percent,
      steps: (d.steps || []).map((s: any) => ({
        stepNumber: s.step_number,
        elementaryStep: s.elementary_step,
        intermediateFormula: s.intermediate_formula,
        metalOxidationState: s.metal_oxidation_state,
        valenceElectronCount: s.valence_electron_count,
        activationBarrierKjMol: s.activation_barrier_kj_mol,
        isRateDetermining: Boolean(s.is_rate_determining),
        mechanisticNote: s.mechanistic_note,
      })),
      kineticTimeProfile: (d.kinetic_time_profile || []).map((p: any) => ({
        timeH: p.time_h,
        conversionPct: p.conversion_pct,
      })),
      simulationNote: d.simulation_note,
    };
  },
};
