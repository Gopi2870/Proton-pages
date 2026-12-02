import { apiClient, FORCE_MOCKS } from './api';
import {
  LatticeEnergyResult,
  MineralLatticeEntry,
  ShannonIonSpec,
} from '../types/mineralogyLattice';

const FALLBACK_CATION: ShannonIonSpec = {
  id: 'sh-na',
  symbol: 'Na+',
  kind: 'cation',
  charge: 1,
  radiusPm: 102,
  hydrationDhKj: -406,
};

const FALLBACK_ANION: ShannonIonSpec = {
  id: 'sh-cl',
  symbol: 'Cl-',
  kind: 'anion',
  charge: -1,
  radiusPm: 181,
  hydrationDhKj: -381,
};

const FALLBACK_MINERAL: MineralLatticeEntry = {
  id: 'min-halite',
  name: 'Halite (Rock Salt)',
  formula: 'NaCl',
  crystalSystem: 'Cubic (Fm-3m)',
  mohsHardness: 2.5,
  madelungConstant: 1.7476,
  coordination: '6:6 Octahedral',
  latticeEnergyExpKj: -787,
  ksp: null,
  uses: 'Reference octahedral cubic close-packed Cl- lattice.',
};

function mapIon(i: any): ShannonIonSpec {
  return {
    id: i.id,
    symbol: i.symbol,
    kind: i.kind,
    charge: i.charge,
    radiusPm: i.radius_pm ?? i.radiusPm,
    hydrationDhKj: i.hydration_dh_kj ?? i.hydrationDhKj,
  };
}

export const mineralogyLatticeService = {
  async listMinerals(search?: string): Promise<MineralLatticeEntry[]> {
    if (FORCE_MOCKS) return [FALLBACK_MINERAL];
    const query = search ? `?search=${encodeURIComponent(search)}` : '';
    const res = await apiClient.get<any[]>(`/chemistry/mineralogy/minerals${query}`, [
      FALLBACK_MINERAL,
    ]);
    return (res.data || []).map((m) => ({
      id: m.id,
      name: m.name,
      formula: m.formula,
      crystalSystem: m.crystal_system ?? m.crystalSystem,
      mohsHardness: m.mohs_hardness ?? m.mohsHardness,
      madelungConstant: m.madelung_constant ?? m.madelungConstant ?? null,
      coordination: m.coordination,
      latticeEnergyExpKj: m.lattice_energy_exp_kj ?? m.latticeEnergyExpKj ?? null,
      ksp: m.ksp ?? null,
      uses: m.uses,
    }));
  },

  async listIons(): Promise<ShannonIonSpec[]> {
    if (FORCE_MOCKS) return [FALLBACK_CATION, FALLBACK_ANION];
    const res = await apiClient.get<any[]>('/chemistry/mineralogy/ions', [
      FALLBACK_CATION,
      FALLBACK_ANION,
    ]);
    return (res.data || []).map(mapIon);
  },

  async computeKapustinskii(cationId: string, anionId: string): Promise<LatticeEnergyResult> {
    const fallback = {
      formula_unit: 'NaCl',
      cation: FALLBACK_CATION,
      anion: FALLBACK_ANION,
      stoich_m: 1,
      stoich_x: 1,
      interionic_distance_pm: 283,
      radius_ratio_rc_ra: 0.564,
      predicted_geometry: 'Octahedral (CN = 6, NaCl/Rutile-like)',
      kapustinskii_u_kj_mol: -753.4,
      hydration_sum_kj_mol: -787.0,
      estimated_enthalpy_solution_kj_mol: -33.6,
      dissolution_thermodynamics: 'Exothermic (Favorable Enthalpy)',
    };

    const res = await apiClient.post<any, any>(
      '/chemistry/mineralogy/kapustinskii',
      { cation_id: cationId, anion_id: anionId },
      fallback
    );

    const d = res.data;
    return {
      formulaUnit: d.formula_unit ?? d.formulaUnit,
      cation: mapIon(d.cation),
      anion: mapIon(d.anion),
      stoichM: d.stoich_m ?? d.stoichM,
      stoichX: d.stoich_x ?? d.stoichX,
      interionicDistancePm: d.interionic_distance_pm ?? d.interionicDistancePm,
      radiusRatioRcRa: d.radius_ratio_rc_ra ?? d.radiusRatioRcRa,
      predictedGeometry: d.predicted_geometry ?? d.predictedGeometry,
      kapustinskiiUKjMol: d.kapustinskii_u_kj_mol ?? d.kapustinskiiUKjMol,
      hydrationSumKjMol: d.hydration_sum_kj_mol ?? d.hydrationSumKjMol,
      estimatedEnthalpySolutionKjMol:
        d.estimated_enthalpy_solution_kj_mol ?? d.estimatedEnthalpySolutionKjMol,
      dissolutionThermodynamics:
        d.dissolution_thermodynamics ?? d.dissolutionThermodynamics,
    };
  },
};
