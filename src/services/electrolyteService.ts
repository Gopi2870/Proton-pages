import { apiClient, FORCE_MOCKS } from './api';
import {
  ActivityModelType,
  ElectrolyteAnalysisResult,
  ElectrolyteSaltSpec,
  SolutionSaltInput,
} from '../types/electrolyte';

const FALLBACK_SALTS: ElectrolyteSaltSpec[] = [
  { id: 'salt-nacl', formula: 'NaCl', name: 'Sodium Chloride (1:1)', cationId: 'ion-na', nuCation: 1, anionId: 'ion-cl', nuAnion: 1, isStrong: true, kaWeak: null, kohlrauschSlope: 89.2 },
  { id: 'salt-cacl2', formula: 'CaCl2', name: 'Calcium Chloride (1:2)', cationId: 'ion-ca2', nuCation: 1, anionId: 'ion-cl', nuAnion: 2, isStrong: true, kaWeak: null, kohlrauschSlope: 238.0 },
  { id: 'salt-ch3cooh', formula: 'CH3COOH', name: 'Acetic Acid (Weak 1:1)', cationId: 'ion-h', nuCation: 1, anionId: 'ion-ac', nuAnion: 1, isStrong: false, kaWeak: 1.75e-5, kohlrauschSlope: 0.0 },
];

export const electrolyteService = {
  async listSalts(): Promise<ElectrolyteSaltSpec[]> {
    if (FORCE_MOCKS) return FALLBACK_SALTS;
    const res = await apiClient.get<any[]>('/chemistry/electrolytes/salts', FALLBACK_SALTS);
    return (res.data || []).map((s) => ({
      id: s.id,
      formula: s.formula,
      name: s.name,
      cationId: s.cation_id ?? s.cationId,
      nuCation: s.nu_cation ?? s.nuCation,
      anionId: s.anion_id ?? s.anionId,
      nuAnion: s.nu_anion ?? s.nuAnion,
      isStrong: Boolean(s.is_strong ?? s.isStrong),
      kaWeak: s.ka_weak ?? s.kaWeak ?? null,
      kohlrauschSlope: s.kohlrausch_slope ?? s.kohlrauschSlope,
    }));
  },

  async analyzeSolution(
    salts: SolutionSaltInput[],
    temperatureK: number,
    model: ActivityModelType
  ): Promise<ElectrolyteAnalysisResult> {
    const fallback = {
      temperature_k: temperatureK,
      dielectric_constant_water: 78.3,
      debye_huckel_a: 0.5092,
      debye_huckel_b: 0.3286,
      ionic_strength_m: 0.05,
      model_used: model,
      ions: [
        { ion_id: 'ion-na', symbol: 'Na+', charge_z: 1, concentration_m: 0.05, gamma: 0.822, activity_m: 0.0411 },
        { ion_id: 'ion-cl', symbol: 'Cl-', charge_z: -1, concentration_m: 0.05, gamma: 0.812, activity_m: 0.0406 },
      ],
      mean_ionic_gamma_primary: 0.817,
      specific_conductivity_ms_cm: 5.32,
      molar_conductivity_curve: [
        { c_mol_l: 0.002, sqrt_c: 0.0447, lambda_m: 122.4 },
        { c_mol_l: 0.05, sqrt_c: 0.2236, lambda_m: 106.4 },
      ],
    };

    const res = await apiClient.post<any, any>(
      '/chemistry/electrolytes/analyze',
      {
        salts: salts.map((s) => ({ salt_id: s.saltId, molarity_m: s.molarityM })),
        temperature_k: temperatureK,
        model,
      },
      fallback
    );

    const d = res.data;
    return {
      temperatureK: d.temperature_k ?? d.temperatureK,
      dielectricConstantWater: d.dielectric_constant_water ?? d.dielectricConstantWater,
      debyeHuckelA: d.debye_huckel_a ?? d.debyeHuckelA,
      debyeHuckelB: d.debye_huckel_b ?? d.debyeHuckelB,
      ionicStrengthM: d.ionic_strength_m ?? d.ionicStrengthM,
      modelUsed: (d.model_used ?? d.modelUsed) as ActivityModelType,
      ions: (d.ions || []).map((i: any) => ({
        ionId: i.ion_id ?? i.ionId,
        symbol: i.symbol,
        chargeZ: i.charge_z ?? i.chargeZ,
        concentrationM: i.concentration_m ?? i.concentrationM,
        gamma: i.gamma,
        activityM: i.activity_m ?? i.activityM,
      })),
      meanIonicGammaPrimary: d.mean_ionic_gamma_primary ?? d.meanIonicGammaPrimary,
      specificConductivityMsCm: d.specific_conductivity_ms_cm ?? d.specificConductivityMsCm,
      molarConductivityCurve: (d.molar_conductivity_curve ?? d.molarConductivityCurve ?? []).map((p: any) => ({
        cMolL: p.c_mol_l ?? p.cMolL,
        sqrtC: p.sqrt_c ?? p.sqrtC,
        lambdaM: p.lambda_m ?? p.lambdaM,
      })),
    };
  },
};
