/**
 * Electrochemistry and Nernst Equation Client Service.
 * Connects to /api/v1/chemistry/electrochemistry with comprehensive client-side calculation.
 */
import { apiClient } from './api';

export interface StandardReductionPotential {
  half_reaction_str: string;
  oxidized_species: string;
  reduced_species: string;
  electrons: number;
  potential_volts: number;
  state: string;
  description: string;
}

export interface GalvanicCellResult {
  anode_half_reaction: string;
  cathode_half_reaction: string;
  overall_reaction: string;
  cell_notation: string;
  electrons_transferred_n: number;
  standard_potential_volts: number;
  cell_potential_volts: number;
  reaction_quotient_q: number;
  standard_gibbs_free_energy_kj: number;
  equilibrium_constant_k: number;
  is_spontaneous: boolean;
  temperature_kelvin: number;
  nernst_correction_volts: number;
}

export interface ElectrolysisResult {
  species_deposited: string;
  molar_mass_g_mol: number;
  electrons_per_ion_n: number;
  current_amperes: number;
  time_seconds: number;
  total_charge_coulombs: number;
  moles_electrons: number;
  moles_substance: number;
  mass_deposited_grams: number;
  gas_volume_liters_stp?: number;
}

export const FALLBACK_REDUCTION_POTENTIALS: StandardReductionPotential[] = [
  { half_reaction_str: 'F2(g) + 2e- -> 2F-(aq)', oxidized_species: 'F2', reduced_species: 'F-', electrons: 2, potential_volts: 2.87, state: 'aq', description: 'Fluorine reduction' },
  { half_reaction_str: 'O3(g) + 2H+(aq) + 2e- -> O2(g) + H2O(l)', oxidized_species: 'O3', reduced_species: 'O2', electrons: 2, potential_volts: 2.075, state: 'g', description: 'Ozone acidic reduction' },
  { half_reaction_str: 'S2O8(2-)(aq) + 2e- -> 2SO4(2-)(aq)', oxidized_species: 'S2O8(2-)', reduced_species: 'SO4(2-)', electrons: 2, potential_volts: 2.01, state: 'aq', description: 'Persulfate reduction' },
  { half_reaction_str: 'MnO4-(aq) + 8H+(aq) + 5e- -> Mn(2+)(aq) + 4H2O(l)', oxidized_species: 'MnO4-', reduced_species: 'Mn(2+)', electrons: 5, potential_volts: 1.51, state: 'aq', description: 'Permanganate acidic reduction' },
  { half_reaction_str: 'Au(3+)(aq) + 3e- -> Au(s)', oxidized_species: 'Au(3+)', reduced_species: 'Au', electrons: 3, potential_volts: 1.498, state: 'aq', description: 'Gold(III) reduction' },
  { half_reaction_str: 'Cl2(g) + 2e- -> 2Cl-(aq)', oxidized_species: 'Cl2', reduced_species: 'Cl-', electrons: 2, potential_volts: 1.358, state: 'aq', description: 'Chlorine reduction' },
  { half_reaction_str: 'Cr2O7(2-)(aq) + 14H+(aq) + 6e- -> 2Cr(3+)(aq) + 7H2O(l)', oxidized_species: 'Cr2O7(2-)', reduced_species: 'Cr(3+)', electrons: 6, potential_volts: 1.33, state: 'aq', description: 'Dichromate acidic reduction' },
  { half_reaction_str: 'O2(g) + 4H+(aq) + 4e- -> 2H2O(l)', oxidized_species: 'O2', reduced_species: 'H2O', electrons: 4, potential_volts: 1.229, state: 'g', description: 'Oxygen acidic reduction' },
  { half_reaction_str: 'Br2(l) + 2e- -> 2Br-(aq)', oxidized_species: 'Br2', reduced_species: 'Br-', electrons: 2, potential_volts: 1.066, state: 'aq', description: 'Bromine liquid reduction' },
  { half_reaction_str: 'Ag+(aq) + e- -> Ag(s)', oxidized_species: 'Ag+', reduced_species: 'Ag', electrons: 1, potential_volts: 0.7996, state: 'aq', description: 'Silver(I) reduction' },
  { half_reaction_str: 'Fe(3+)(aq) + e- -> Fe(2+)(aq)', oxidized_species: 'Fe(3+)', reduced_species: 'Fe(2+)', electrons: 1, potential_volts: 0.771, state: 'aq', description: 'Iron(III) reduction' },
  { half_reaction_str: 'I2(s) + 2e- -> 2I-(aq)', oxidized_species: 'I2', reduced_species: 'I-', electrons: 2, potential_volts: 0.5355, state: 'aq', description: 'Iodine solid reduction' },
  { half_reaction_str: 'Cu(2+)(aq) + 2e- -> Cu(s)', oxidized_species: 'Cu(2+)', reduced_species: 'Cu', electrons: 2, potential_volts: 0.3419, state: 'aq', description: 'Copper(II) reduction' },
  { half_reaction_str: 'AgCl(s) + e- -> Ag(s) + Cl-(aq)', oxidized_species: 'AgCl', reduced_species: 'Ag', electrons: 1, potential_volts: 0.2223, state: 's', description: 'Silver-silver chloride' },
  { half_reaction_str: 'Cu(2+)(aq) + e- -> Cu+(aq)', oxidized_species: 'Cu(2+)', reduced_species: 'Cu+', electrons: 1, potential_volts: 0.153, state: 'aq', description: 'Copper(II) to Copper(I)' },
  { half_reaction_str: 'Sn(4+)(aq) + 2e- -> Sn(2+)(aq)', oxidized_species: 'Sn(4+)', reduced_species: 'Sn(2+)', electrons: 2, potential_volts: 0.151, state: 'aq', description: 'Tin(IV) to Tin(II)' },
  { half_reaction_str: '2H+(aq) + 2e- -> H2(g)', oxidized_species: 'H+', reduced_species: 'H2', electrons: 2, potential_volts: 0.0000, state: 'aq', description: 'SHE Reference' },
  { half_reaction_str: 'Pb(2+)(aq) + 2e- -> Pb(s)', oxidized_species: 'Pb(2+)', reduced_species: 'Pb', electrons: 2, potential_volts: -0.1262, state: 'aq', description: 'Lead(II) reduction' },
  { half_reaction_str: 'Sn(2+)(aq) + 2e- -> Sn(s)', oxidized_species: 'Sn(2+)', reduced_species: 'Sn', electrons: 2, potential_volts: -0.1375, state: 'aq', description: 'Tin(II) reduction' },
  { half_reaction_str: 'Ni(2+)(aq) + 2e- -> Ni(s)', oxidized_species: 'Ni(2+)', reduced_species: 'Ni', electrons: 2, potential_volts: -0.257, state: 'aq', description: 'Nickel(II) reduction' },
  { half_reaction_str: 'Fe(2+)(aq) + 2e- -> Fe(s)', oxidized_species: 'Fe(2+)', reduced_species: 'Fe', electrons: 2, potential_volts: -0.447, state: 'aq', description: 'Iron(II) reduction' },
  { half_reaction_str: 'Zn(2+)(aq) + 2e- -> Zn(s)', oxidized_species: 'Zn(2+)', reduced_species: 'Zn', electrons: 2, potential_volts: -0.7618, state: 'aq', description: 'Zinc(II) reduction' },
  { half_reaction_str: 'Cr(3+)(aq) + 3e- -> Cr(s)', oxidized_species: 'Cr(3+)', reduced_species: 'Cr', electrons: 3, potential_volts: -0.744, state: 'aq', description: 'Chromium(III) reduction' },
  { half_reaction_str: 'Mn(2+)(aq) + 2e- -> Mn(s)', oxidized_species: 'Mn(2+)', reduced_species: 'Mn', electrons: 2, potential_volts: -1.185, state: 'aq', description: 'Manganese(II) reduction' },
  { half_reaction_str: 'Al(3+)(aq) + 3e- -> Al(s)', oxidized_species: 'Al(3+)', reduced_species: 'Al', electrons: 3, potential_volts: -1.662, state: 'aq', description: 'Aluminum(III) reduction' },
  { half_reaction_str: 'Mg(2+)(aq) + 2e- -> Mg(s)', oxidized_species: 'Mg(2+)', reduced_species: 'Mg', electrons: 2, potential_volts: -2.372, state: 'aq', description: 'Magnesium(II) reduction' },
  { half_reaction_str: 'Na+(aq) + e- -> Na(s)', oxidized_species: 'Na+', reduced_species: 'Na', electrons: 1, potential_volts: -2.71, state: 'aq', description: 'Sodium(I) reduction' },
  { half_reaction_str: 'Ca(2+)(aq) + 2e- -> Ca(s)', oxidized_species: 'Ca(2+)', reduced_species: 'Ca', electrons: 2, potential_volts: -2.868, state: 'aq', description: 'Calcium(II) reduction' },
  { half_reaction_str: 'K+(aq) + e- -> K(s)', oxidized_species: 'K+', reduced_species: 'K', electrons: 1, potential_volts: -2.931, state: 'aq', description: 'Potassium(I) reduction' },
  { half_reaction_str: 'Li+(aq) + e- -> Li(s)', oxidized_species: 'Li+', reduced_species: 'Li', electrons: 1, potential_volts: -3.0401, state: 'aq', description: 'Lithium(I) reduction' }
];

export class ElectrochemistryService {
  /**
   * Find standard reduction potential by chemical formula, ion, or pair.
   */
  static findHalfReaction(speciesQuery: string): StandardReductionPotential | undefined {
    const norm = speciesQuery.trim().toLowerCase();

    // 1. Direct match on oxidized or reduced species
    for (const item of FALLBACK_REDUCTION_POTENTIALS) {
      if (item.oxidized_species.toLowerCase() === norm || item.reduced_species.toLowerCase() === norm) {
        return item;
      }
    }

    // 2. Pair match e.g. "zn(2+)/zn"
    for (const item of FALLBACK_REDUCTION_POTENTIALS) {
      const pair = `${item.oxidized_species}/${item.reduced_species}`.toLowerCase();
      if (pair === norm) return item;
    }

    // 3. Substring match inside formula or half-reaction string
    for (const item of FALLBACK_REDUCTION_POTENTIALS) {
      if (
        item.oxidized_species.toLowerCase().includes(norm) ||
        item.reduced_species.toLowerCase().includes(norm) ||
        item.half_reaction_str.toLowerCase().includes(norm)
      ) {
        return item;
      }
    }

    // 4. Normalized element name without charges
    const bare = norm.replace(/[\(\)\d\+\-]/g, '').trim();
    if (bare) {
      for (const item of FALLBACK_REDUCTION_POTENTIALS) {
        const itemBareOx = item.oxidized_species.toLowerCase().replace(/[\(\)\d\+\-]/g, '').trim();
        const itemBareRed = item.reduced_species.toLowerCase().replace(/[\(\)\d\+\-]/g, '').trim();
        if (itemBareOx === bare || itemBareRed === bare) {
          return item;
        }
      }
    }

    return undefined;
  }

  /**
   * Deterministic client-side Nernst equation computation.
   */
  static calculateLocalGalvanicCell(
    cathodeSpecies: string,
    anodeSpecies: string,
    cathodeMolarity: number = 1.0,
    anodeMolarity: number = 1.0,
    temperatureK: number = 298.15
  ): GalvanicCellResult {
    const cathodeHr = this.findHalfReaction(cathodeSpecies) || {
      half_reaction_str: `${cathodeSpecies} + 2e- -> Cathode(s)`,
      oxidized_species: cathodeSpecies,
      reduced_species: cathodeSpecies.replace(/[\(\)\d\+\-]/g, '') || 'Cathode',
      electrons: 2,
      potential_volts: cathodeSpecies.includes('Ag') ? 0.7996 : 0.3419,
      state: 'aq',
      description: 'Default cathode'
    };

    const anodeHr = this.findHalfReaction(anodeSpecies) || {
      half_reaction_str: `${anodeSpecies} + 2e- -> Anode(s)`,
      oxidized_species: anodeSpecies,
      reduced_species: anodeSpecies.replace(/[\(\)\d\+\-]/g, '') || 'Anode',
      electrons: 2,
      potential_volts: anodeSpecies.includes('Mg') ? -2.372 : -0.7618,
      state: 'aq',
      description: 'Default anode'
    };

    const eStandard = cathodeHr.potential_volts - anodeHr.potential_volts;
    const nC = cathodeHr.electrons || 1;
    const nA = anodeHr.electrons || 1;
    const gcd = (a: number, b: number): number => (!b ? a : gcd(b, a % b));
    const nTransferred = (nC * nA) / gcd(nC, nA);

    const multCathode = nTransferred / nC;
    const multAnode = nTransferred / nA;

    const q = Math.pow(Math.max(1e-12, anodeMolarity), multAnode) / Math.pow(Math.max(1e-12, cathodeMolarity), multCathode);
    const R = 8.314462618;
    const F = 96485.33212;
    const nernstCorr = ((R * temperatureK) / (nTransferred * F)) * Math.log(q > 0 ? q : 1e-12);
    const eCell = eStandard - nernstCorr;
    const deltaG = -(nTransferred * F * eStandard) / 1000.0;
    const expVal = (nTransferred * F * eStandard) / (R * temperatureK);
    const kEq = expVal > 700 ? Infinity : expVal < -700 ? 0 : Math.exp(expVal);

    const anodeOxCoeff = multAnode > 1 ? `${multAnode} ` : '';
    const cathodeRedCoeff = multCathode > 1 ? `${multCathode} ` : '';
    const anodeProdCoeff = multAnode > 1 ? `${multAnode} ` : '';
    const cathodeProdCoeff = multCathode > 1 ? `${multCathode} ` : '';

    const overallRxn = `${anodeOxCoeff}${anodeHr.reduced_species}(s) + ${cathodeRedCoeff}${cathodeHr.oxidized_species}(aq) -> ${anodeProdCoeff}${anodeHr.oxidized_species}(aq) + ${cathodeProdCoeff}${cathodeHr.reduced_species}(s)`;
    const anodeHalf = `${anodeHr.reduced_species}(s) -> ${anodeHr.oxidized_species}(aq) + ${nA}e-`;
    const cathodeHalf = cathodeHr.half_reaction_str;
    const cellNotation = `${anodeHr.reduced_species}(s) | ${anodeHr.oxidized_species}(aq, ${anodeMolarity} M) || ${cathodeHr.oxidized_species}(aq, ${cathodeMolarity} M) | ${cathodeHr.reduced_species}(s)`;

    return {
      anode_half_reaction: anodeHalf,
      cathode_half_reaction: cathodeHalf,
      overall_reaction: overallRxn,
      cell_notation: cellNotation,
      electrons_transferred_n: nTransferred,
      standard_potential_volts: parseFloat(eStandard.toFixed(4)),
      cell_potential_volts: parseFloat(eCell.toFixed(4)),
      reaction_quotient_q: parseFloat(q.toFixed(6)),
      standard_gibbs_free_energy_kj: parseFloat(deltaG.toFixed(2)),
      equilibrium_constant_k: kEq,
      is_spontaneous: eCell > 0,
      temperature_kelvin: temperatureK,
      nernst_correction_volts: parseFloat(nernstCorr.toFixed(4))
    };
  }

  static async calculateGalvanicCell(
    cathodeSpecies: string,
    anodeSpecies: string,
    cathodeMolarity: number = 1.0,
    anodeMolarity: number = 1.0,
    temperatureK: number = 298.15
  ): Promise<GalvanicCellResult> {
    const fallback = ElectrochemistryService.calculateLocalGalvanicCell(
      cathodeSpecies,
      anodeSpecies,
      cathodeMolarity,
      anodeMolarity,
      temperatureK
    );

    try {
      const res = await apiClient.post<
        {
          cathode_species: string;
          anode_species: string;
          cathode_molarity: number;
          anode_molarity: number;
          temperature_kelvin: number;
        },
        GalvanicCellResult
      >(
        '/chemistry/electrochemistry/cell-potential',
        {
          cathode_species: cathodeSpecies,
          anode_species: anodeSpecies,
          cathode_molarity: cathodeMolarity,
          anode_molarity: anodeMolarity,
          temperature_kelvin: temperatureK
        },
        fallback
      );
      return res.data;
    } catch {
      return fallback;
    }
  }

  static async getReductionPotentials(): Promise<StandardReductionPotential[]> {
    try {
      const res = await apiClient.get<StandardReductionPotential[]>(
        '/chemistry/electrochemistry/reduction-potentials',
        FALLBACK_REDUCTION_POTENTIALS
      );
      return res.data;
    } catch {
      return FALLBACK_REDUCTION_POTENTIALS;
    }
  }

  static calculateLocalElectrolysis(
    species: string,
    molarMass: number,
    n: number,
    currentAmperes: number,
    timeSeconds: number
  ): ElectrolysisResult {
    const totalCharge = currentAmperes * timeSeconds;
    const molesE = totalCharge / 96485.33212;
    const molesSub = molesE / n;
    const mass = molesSub * molarMass;
    const isGas = ['h2', 'o2', 'cl2'].includes(species.toLowerCase());

    return {
      species_deposited: species,
      molar_mass_g_mol: molarMass,
      electrons_per_ion_n: n,
      current_amperes: currentAmperes,
      time_seconds: timeSeconds,
      total_charge_coulombs: parseFloat(totalCharge.toFixed(2)),
      moles_electrons: parseFloat(molesE.toFixed(6)),
      moles_substance: parseFloat(molesSub.toFixed(6)),
      mass_deposited_grams: parseFloat(mass.toFixed(4)),
      gas_volume_liters_stp: isGas ? parseFloat((molesSub * 22.413962).toFixed(4)) : undefined
    };
  }

  static async calculateElectrolysis(
    species: string,
    molarMass: number,
    n: number,
    currentAmperes: number,
    timeSeconds: number
  ): Promise<ElectrolysisResult> {
    const fallback = ElectrochemistryService.calculateLocalElectrolysis(
      species,
      molarMass,
      n,
      currentAmperes,
      timeSeconds
    );

    try {
      const res = await apiClient.post<
        {
          species: string;
          molar_mass_g_mol: number;
          electrons_per_ion_n: number;
          current_amperes: number;
          time_seconds: number;
        },
        ElectrolysisResult
      >(
        '/chemistry/electrochemistry/electrolysis',
        {
          species,
          molar_mass_g_mol: molarMass,
          electrons_per_ion_n: n,
          current_amperes: currentAmperes,
          time_seconds: timeSeconds
        },
        fallback
      );
      return res.data;
    } catch {
      return fallback;
    }
  }
}
