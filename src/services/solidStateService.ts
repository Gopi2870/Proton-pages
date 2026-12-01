import { apiClient, FORCE_MOCKS } from './api';
import {
  BandSimulationResult,
  DopingType,
  SemiconductorMaterial,
} from '../types/solidState';

interface RawMaterial {
  id: string;
  name: string;
  formula: string;
  crystal_structure: string;
  gap_nature: string;
  eg_0k_ev: number;
  application_notes: string;
}

const FALLBACK_MATERIALS_RAW: RawMaterial[] = [
  {
    id: 'si',
    name: 'Crystalline Silicon',
    formula: 'Si',
    crystal_structure: 'Diamond Cubic (Fd-3m)',
    gap_nature: 'Indirect Band Gap',
    eg_0k_ev: 1.1695,
    application_notes: 'Dominant CMOS microelectronics & photovoltaics.',
  },
  {
    id: 'gaas',
    name: 'Gallium Arsenide',
    formula: 'GaAs',
    crystal_structure: 'Zinc Blende (F-43m)',
    gap_nature: 'Direct Band Gap',
    eg_0k_ev: 1.519,
    application_notes: 'Optoelectronics and NIR laser diodes.',
  },
];

const mapMat = (m: RawMaterial): SemiconductorMaterial => ({
  id: m.id,
  name: m.name,
  formula: m.formula,
  crystalStructure: m.crystal_structure,
  gapNature: m.gap_nature,
  eg0kEv: m.eg_0k_ev,
  applicationNotes: m.application_notes,
});

export const solidStateService = {
  async listMaterials(): Promise<SemiconductorMaterial[]> {
    const raw = FORCE_MOCKS
      ? FALLBACK_MATERIALS_RAW
      : (await apiClient.get<RawMaterial[]>('/chemistry/solid-state/materials', FALLBACK_MATERIALS_RAW)).data;
    return (raw || []).map(mapMat);
  },

  async simulateBands(params: {
    materialId: string;
    temperatureK: number;
    dopingType: DopingType;
    dopantConcentrationCm3: number;
  }): Promise<BandSimulationResult> {
    const fallbackRaw = {
      material: FALLBACK_MATERIALS_RAW[0],
      temperature_k: params.temperatureK,
      bandgap_at_t_ev: 1.124,
      optical_cutoff_wavelength_nm: 1103.0,
      predicted_optical_appearance: 'Opaque Metallic-Gray / Black',
      nc_cm3: 2.8e19,
      nv_cm3: 1.8e19,
      intrinsic_carrier_ni_cm3: 1.0e10,
      electron_concentration_n_cm3: params.dopantConcentrationCm3 || 1.0e10,
      hole_concentration_p_cm3: 1.0e4,
      fermi_level_rel_vbm_ev: 0.91,
      intrinsic_fermi_rel_vbm_ev: 0.56,
      conductivity_regime: 'Extrinsic n-Type Exhaustion Regime',
      dispersion_curve: [
        { k_normalized: -1, valence_band_ev: -1.5, conduction_band_ev: 1.2, fermi_level_ev: 0.91 },
        { k_normalized: 0, valence_band_ev: 0, conduction_band_ev: 1.6, fermi_level_ev: 0.91 },
        { k_normalized: 1, valence_band_ev: -1.5, conduction_band_ev: 1.2, fermi_level_ev: 0.91 },
      ],
      simulation_note: 'Theoretical Varshni + tight-binding model (offline preview).',
    };
    const res = await apiClient.post<any, any>(
      '/chemistry/solid-state/band-simulate',
      {
        material_id: params.materialId,
        temperature_k: params.temperatureK,
        doping_type: params.dopingType,
        dopant_concentration_cm3: params.dopantConcentrationCm3,
      },
      fallbackRaw
    );
    const d = res.data;
    return {
      material: mapMat(d.material),
      temperatureK: d.temperature_k,
      bandgapAtTEv: d.bandgap_at_t_ev,
      opticalCutoffWavelengthNm: d.optical_cutoff_wavelength_nm,
      predictedOpticalAppearance: d.predicted_optical_appearance,
      ncCm3: d.nc_cm3,
      nvCm3: d.nv_cm3,
      intrinsicCarrierNiCm3: d.intrinsic_carrier_ni_cm3,
      electronConcentrationNCm3: d.electron_concentration_n_cm3,
      holeConcentrationPCm3: d.hole_concentration_p_cm3,
      fermiLevelRelVbmEv: d.fermi_level_rel_vbm_ev,
      intrinsicFermiRelVbmEv: d.intrinsic_fermi_rel_vbm_ev,
      conductivityRegime: d.conductivity_regime,
      dispersionCurve: (d.dispersion_curve || []).map((pt: any) => ({
        kNormalized: pt.k_normalized,
        valenceBandEv: pt.valence_band_ev,
        conductionBandEv: pt.conduction_band_ev,
        fermiLevelEv: pt.fermi_level_ev,
      })),
      simulationNote: d.simulation_note,
    };
  },
};
