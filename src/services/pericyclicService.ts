import { apiClient, FORCE_MOCKS } from './api';
import {
  ActivationMode,
  CycloadditionResult,
  ElectrocyclizationResult,
  PericyclicPreset,
  SigmatropicResult,
} from '../types/pericyclic';

const FALLBACK_PRESETS = [
  {
    id: 'butadiene-thermal',
    title: '1,3-Butadiene -> Cyclobutene (Thermal 4pi)',
    reaction_class: 'electrocyclization',
    pi_electrons: 4,
    component_a_electrons: 4,
    component_b_electrons: 0,
    activation_mode: 'thermal',
    substrate_example: '(2E,4Z)-hexa-2,4-diene',
    product_example: 'trans-3,4-dimethylcyclobutene',
    stereochemical_outcome: 'Conrotatory ring closure',
  },
];

export const pericyclicService = {
  async listPresets(): Promise<PericyclicPreset[]> {
    const raw = FORCE_MOCKS
      ? FALLBACK_PRESETS
      : (await apiClient.get<any[]>('/chemistry/pericyclic/presets', FALLBACK_PRESETS)).data;
    return (raw || []).map((p) => ({
      id: p.id,
      title: p.title,
      reactionClass: p.reaction_class,
      piElectrons: p.pi_electrons,
      componentAElectrons: p.component_a_electrons,
      componentBElectrons: p.component_b_electrons,
      activationMode: p.activation_mode,
      substrateExample: p.substrate_example,
      productExample: p.product_example,
      stereochemicalOutcome: p.stereochemical_outcome,
    }));
  },

  async analyzeElectrocyclization(
    piElectrons: number,
    activationMode: ActivationMode,
    substituentConfig = 'E,Z'
  ): Promise<ElectrocyclizationResult> {
    const is4n2 = (piElectrons - 2) % 4 === 0;
    const disrotatory = (is4n2 && activationMode === 'thermal') || (!is4n2 && activationMode === 'photochemical');
    const fallbackRaw = {
      pi_electrons: piElectrons,
      electron_system_class: is4n2 ? '4n+2 Hückel Polyene' : '4n Polyene',
      activation_mode: activationMode,
      frontier_orbital_used: activationMode === 'photochemical' ? 'Excited HOMO*' : 'Ground-State HOMO',
      terminal_phase_relationship: disrotatory ? 'Symmetric Terminal Lobes (In-Phase)' : 'Antisymmetric Terminal Lobes (Out-of-Phase)',
      allowed_rotation_mode: disrotatory ? 'Disrotatory' : 'Conrotatory',
      predicted_ring_stereochemistry: 'Stereospecific ring closure',
      symmetry_status: 'Woodward-Hoffmann Symmetry-Allowed',
      orbital_lobes: [
        { atom_index: 1, homo_coefficient: 0.45, homo_phase: 1, lumo_coefficient: 0.35, lumo_phase: 1 },
        { atom_index: 2, homo_coefficient: 0.6, homo_phase: 1, lumo_coefficient: -0.5, lumo_phase: -1 },
        { atom_index: 3, homo_coefficient: -0.6, homo_phase: -1, lumo_coefficient: -0.5, lumo_phase: -1 },
        { atom_index: 4, homo_coefficient: -0.45, homo_phase: -1, lumo_coefficient: 0.35, lumo_phase: 1 },
      ],
      explanation: 'Frontier orbital symmetry conservation governs ring closure stereochemistry.',
    };
    const res = await apiClient.post<any, any>(
      '/chemistry/pericyclic/electrocyclization',
      { pi_electrons: piElectrons, activation_mode: activationMode, substituent_config: substituentConfig },
      fallbackRaw
    );
    const d = res.data;
    return {
      piElectrons: d.pi_electrons,
      electronSystemClass: d.electron_system_class,
      activationMode: d.activation_mode,
      frontierOrbitalUsed: d.frontier_orbital_used,
      terminalPhaseRelationship: d.terminal_phase_relationship,
      allowedRotationMode: d.allowed_rotation_mode,
      predictedRingStereochemistry: d.predicted_ring_stereochemistry,
      symmetryStatus: d.symmetry_status,
      orbitalLobes: (d.orbital_lobes || []).map((l: any) => ({
        atomIndex: l.atom_index,
        homoCoefficient: l.homo_coefficient,
        homoPhase: l.homo_phase,
        lumoCoefficient: l.lumo_coefficient,
        lumoPhase: l.lumo_phase,
      })),
      explanation: d.explanation,
    };
  },

  async analyzeCycloaddition(
    componentAElectrons: number,
    componentBElectrons: number,
    activationMode: ActivationMode,
    geometryA = 'suprafacial',
    geometryB = 'suprafacial'
  ): Promise<CycloadditionResult> {
    const total = componentAElectrons + componentBElectrons;
    const is4n2 = (total - 2) % 4 === 0;
    const allowed = activationMode === 'thermal' ? is4n2 : !is4n2;
    const fallbackRaw = {
      notation: `[${componentAElectrons}s + ${componentBElectrons}s]`,
      total_electrons: total,
      electron_system_class: is4n2 ? '4q + 2 Electron System' : '4q Electron System',
      activation_mode: activationMode,
      is_symmetry_allowed: allowed,
      facial_selection: `${geometryA} + ${geometryB}`,
      endo_rule_note: 'Secondary orbital overlap favors endo selectivity where applicable.',
      explanation: `${total}-electron concerted cycloaddition evaluation.`,
    };
    const res = await apiClient.post<any, any>(
      '/chemistry/pericyclic/cycloaddition',
      {
        component_a_electrons: componentAElectrons,
        component_b_electrons: componentBElectrons,
        activation_mode: activationMode,
        geometry_a: geometryA,
        geometry_b: geometryB,
      },
      fallbackRaw
    );
    const d = res.data;
    return {
      notation: d.notation,
      totalElectrons: d.total_electrons,
      electronSystemClass: d.electron_system_class,
      activationMode: d.activation_mode,
      isSymmetryAllowed: Boolean(d.is_symmetry_allowed),
      facialSelection: d.facial_selection,
      endoRuleNote: d.endo_rule_note,
      explanation: d.explanation,
    };
  },

  async analyzeSigmatropic(
    orderI: number,
    orderJ: number,
    activationMode: ActivationMode,
    isHydrogenShift = false
  ): Promise<SigmatropicResult> {
    const total = orderI + orderJ;
    const fallbackRaw = {
      notation: `[${orderI},${orderJ}]-Sigmatropic Shift`,
      total_mobile_electrons: total,
      activation_mode: activationMode,
      allowed_pathway: 'Suprafacial Migration',
      migrating_group_stereochemistry: 'Chair aromatic transition state',
      is_thermally_allowed_suprafacial: (total - 2) % 4 === 0 && activationMode === 'thermal',
      explanation: `[${orderI},${orderJ}] shift analysis.`,
    };
    const res = await apiClient.post<any, any>(
      '/chemistry/pericyclic/sigmatropic',
      {
        order_i: orderI,
        order_j: orderJ,
        activation_mode: activationMode,
        is_hydrogen_shift: isHydrogenShift,
      },
      fallbackRaw
    );
    const d = res.data;
    return {
      notation: d.notation,
      totalMobileElectrons: d.total_mobile_electrons,
      activationMode: d.activation_mode,
      allowedPathway: d.allowed_pathway,
      migratingGroupStereochemistry: d.migrating_group_stereochemistry,
      isThermallyAllowedSuprafacial: Boolean(d.is_thermally_allowed_suprafacial),
      explanation: d.explanation,
    };
  },
};
