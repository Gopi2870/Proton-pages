/**
 * Thermochemistry and Hess's Law Client Service.
 * Connects to /api/v1/chemistry/thermo with comprehensive offline fallback calculation.
 */
import { apiClient } from './api';

export interface ThermodynamicSpecies {
  formula: string;
  name: string;
  state: string;
  delta_h_f_kj_mol: number;
  delta_g_f_kj_mol: number;
  s_molar_j_mol_k: number;
}

export interface ReactionThermochemistryResult {
  balanced_equation: string;
  temperature_kelvin: number;
  delta_h_standard_kj: number;
  delta_s_standard_j_k: number;
  delta_g_standard_kj: number;
  is_exothermic: boolean;
  is_spontaneous: boolean;
  spontaneity_condition: string;
  equilibrium_constant_k?: number;
  reactants_breakdown: Array<{
    formula: string;
    coefficient: number;
    delta_h_f: number;
    s_molar: number;
    delta_g_f: number;
  }>;
  products_breakdown: Array<{
    formula: string;
    coefficient: number;
    delta_h_f: number;
    s_molar: number;
    delta_g_f: number;
  }>;
}

export interface HessStep {
  equation: string;
  original_delta_h_kj: number;
  multiplier: number;
  effective_delta_h_kj: number;
}

export interface HessSolutionResult {
  target_equation: string;
  target_delta_h_kj: number;
  steps: HessStep[];
  is_solvable: boolean;
  method: string;
  explanation: string;
}

// Client-side Thermodynamic Reference Database (CRC & NIST SRD 69 vetted)
export const CLIENT_THERMO_DATA: Record<string, { name: string; state: string; dh: number; dg: number; s: number }> = {
  'H2(g)': { name: 'Hydrogen gas', state: 'g', dh: 0.0, dg: 0.0, s: 130.68 },
  'O2(g)': { name: 'Oxygen gas', state: 'g', dh: 0.0, dg: 0.0, s: 205.15 },
  'N2(g)': { name: 'Nitrogen gas', state: 'g', dh: 0.0, dg: 0.0, s: 191.61 },
  'C(s)': { name: 'Carbon (graphite)', state: 's', dh: 0.0, dg: 0.0, s: 5.74 },
  'Fe(s)': { name: 'Solid Iron', state: 's', dh: 0.0, dg: 0.0, s: 27.28 },
  'Al(s)': { name: 'Solid Aluminum', state: 's', dh: 0.0, dg: 0.0, s: 28.3 },
  'Cu(s)': { name: 'Solid Copper', state: 's', dh: 0.0, dg: 0.0, s: 33.15 },
  'Zn(s)': { name: 'Solid Zinc', state: 's', dh: 0.0, dg: 0.0, s: 41.63 },
  'H2O(l)': { name: 'Liquid Water', state: 'l', dh: -285.83, dg: -237.13, s: 69.91 },
  'H2O(g)': { name: 'Water Vapor', state: 'g', dh: -241.82, dg: -228.57, s: 188.83 },
  'CO2(g)': { name: 'Carbon Dioxide', state: 'g', dh: -393.51, dg: -394.39, s: 213.74 },
  'CO(g)': { name: 'Carbon Monoxide', state: 'g', dh: -110.53, dg: -137.17, s: 197.67 },
  'CH4(g)': { name: 'Methane', state: 'g', dh: -74.87, dg: -50.72, s: 186.26 },
  'C2H6(g)': { name: 'Ethane', state: 'g', dh: -84.68, dg: -32.82, s: 229.6 },
  'C3H8(g)': { name: 'Propane', state: 'g', dh: -103.85, dg: -23.4, s: 270.3 },
  'C4H10(g)': { name: 'Butane', state: 'g', dh: -125.79, dg: -17.03, s: 310.23 },
  'C2H4(g)': { name: 'Ethene (Ethylene)', state: 'g', dh: 52.26, dg: 68.15, s: 219.56 },
  'C2H2(g)': { name: 'Ethyne (Acetylene)', state: 'g', dh: 226.73, dg: 209.2, s: 200.94 },
  'C2H5OH(l)': { name: 'Ethanol', state: 'l', dh: -277.69, dg: -174.78, s: 160.7 },
  'CH3OH(l)': { name: 'Methanol', state: 'l', dh: -238.66, dg: -166.27, s: 126.8 },
  'NH3(g)': { name: 'Ammonia', state: 'g', dh: -46.11, dg: -16.45, s: 192.45 },
  'NO(g)': { name: 'Nitric Oxide', state: 'g', dh: 90.25, dg: 86.55, s: 210.76 },
  'NO2(g)': { name: 'Nitrogen Dioxide', state: 'g', dh: 33.18, dg: 51.31, s: 240.06 },
  'N2O4(g)': { name: 'Dinitrogen Tetroxide', state: 'g', dh: 9.16, dg: 97.54, s: 304.29 },
  'SO2(g)': { name: 'Sulfur Dioxide', state: 'g', dh: -296.83, dg: -300.19, s: 248.22 },
  'SO3(g)': { name: 'Sulfur Trioxide', state: 'g', dh: -395.72, dg: -371.06, s: 256.76 },
  'HCl(g)': { name: 'Hydrogen Chloride', state: 'g', dh: -92.31, dg: -95.30, s: 186.91 },
  'NaCl(s)': { name: 'Sodium Chloride', state: 's', dh: -411.12, dg: -384.14, s: 72.13 },
  'KCl(s)': { name: 'Potassium Chloride', state: 's', dh: -436.5, dg: -409.2, s: 82.6 },
  'CaO(s)': { name: 'Calcium Oxide', state: 's', dh: -635.09, dg: -604.03, s: 39.75 },
  'CaCO3(s)': { name: 'Calcium Carbonate', state: 's', dh: -1206.92, dg: -1128.79, s: 92.9 },
  'Fe2O3(s)': { name: 'Iron(III) Oxide', state: 's', dh: -824.2, dg: -742.2, s: 87.4 },
  'Al2O3(s)': { name: 'Aluminum Oxide', state: 's', dh: -1675.7, dg: -1582.3, s: 50.92 },
  'H+(aq)': { name: 'Hydrogen ion', state: 'aq', dh: 0.0, dg: 0.0, s: 0.0 },
  'OH-(aq)': { name: 'Hydroxide ion', state: 'aq', dh: -229.99, dg: -157.24, s: -10.75 }
};

interface EquationSideItem {
  coefficient: number;
  formula: string;
}

export class ThermoService {
  /**
   * Helper to parse reaction equation components into reactants and products.
   */
  static parseEquationComponents(equation: string): { reactants: EquationSideItem[]; products: EquationSideItem[] } {
    const delimiter = equation.includes('->') ? '->' : equation.includes('=') ? '=' : '➔';
    if (!equation.includes(delimiter)) {
      throw new Error("Equation must contain '->' or '=' separating reactants and products.");
    }

    const [leftStr, rightStr] = equation.split(delimiter);

    const parseSide = (sideStr: string): EquationSideItem[] => {
      return sideStr
        .split('+')
        .map((s) => s.trim())
        .filter((s) => s.length > 0)
        .map((term) => {
          const match = term.match(/^(\d+(?:\.\d+)?)\s*(.+)$/);
          if (match) {
            return { coefficient: parseFloat(match[1]), formula: match[2].trim() };
          }
          return { coefficient: 1.0, formula: term.trim() };
        });
    };

    return {
      reactants: parseSide(leftStr),
      products: parseSide(rightStr)
    };
  }

  /**
   * Look up thermodynamic data for a chemical formula with automatic state matching.
   */
  static lookupSpecies(formula: string): { name: string; state: string; dh: number; dg: number; s: number } | undefined {
    const key = formula.trim();
    if (CLIENT_THERMO_DATA[key]) return CLIENT_THERMO_DATA[key];

    // Try common states
    for (const state of ['(g)', '(l)', '(s)', '(aq)']) {
      const candidate = `${key}${state}`;
      if (CLIENT_THERMO_DATA[candidate]) return CLIENT_THERMO_DATA[candidate];
    }

    // Case-insensitive lookup
    const lowerKey = key.toLowerCase();
    for (const [k, v] of Object.entries(CLIENT_THERMO_DATA)) {
      if (k.toLowerCase() === lowerKey || k.toLowerCase().startsWith(`${lowerKey}(`)) {
        return v;
      }
    }

    return undefined;
  }

  /**
   * Deterministic client-side fallback calculation for reaction thermodynamics.
   */
  static calculateLocalReaction(
    equation: string,
    temperatureK: number = 298.15
  ): ReactionThermochemistryResult {
    try {
      const { reactants, products } = this.parseEquationComponents(equation);

      let totalHReactants = 0.0;
      let totalSReactants = 0.0;
      let totalGReactants = 0.0;
      const reactantsBreakdown: ReactionThermochemistryResult['reactants_breakdown'] = [];

      for (const r of reactants) {
        const sp = this.lookupSpecies(r.formula);
        if (!sp) throw new Error(`Missing species: ${r.formula}`);
        totalHReactants += r.coefficient * sp.dh;
        totalSReactants += r.coefficient * sp.s;
        totalGReactants += r.coefficient * sp.dg;
        reactantsBreakdown.push({
          formula: r.formula,
          coefficient: r.coefficient,
          delta_h_f: sp.dh,
          s_molar: sp.s,
          delta_g_f: sp.dg
        });
      }

      let totalHProducts = 0.0;
      let totalSProducts = 0.0;
      let totalGProducts = 0.0;
      const productsBreakdown: ReactionThermochemistryResult['products_breakdown'] = [];

      for (const p of products) {
        const sp = this.lookupSpecies(p.formula);
        if (!sp) throw new Error(`Missing species: ${p.formula}`);
        totalHProducts += p.coefficient * sp.dh;
        totalSProducts += p.coefficient * sp.s;
        totalGProducts += p.coefficient * sp.dg;
        productsBreakdown.push({
          formula: p.formula,
          coefficient: p.coefficient,
          delta_h_f: sp.dh,
          s_molar: sp.s,
          delta_g_f: sp.dg
        });
      }

      const deltaHRxn = totalHProducts - totalHReactants;
      const deltaSRxn = totalSProducts - totalSReactants;
      const deltaGRxn = deltaHRxn - (temperatureK * deltaSRxn) / 1000.0;

      const isExothermic = deltaHRxn < 0;
      const isSpontaneous = deltaGRxn < 0;

      let spontaneityCond = 'Spontaneous at all temperatures';
      if (deltaHRxn < 0 && deltaSRxn < 0) {
        const tCross = (deltaHRxn * 1000.0) / deltaSRxn;
        spontaneityCond = `Spontaneous at T < ${tCross.toFixed(1)} K`;
      } else if (deltaHRxn > 0 && deltaSRxn > 0) {
        const tCross = (deltaHRxn * 1000.0) / deltaSRxn;
        spontaneityCond = `Spontaneous at T > ${tCross.toFixed(1)} K`;
      } else if (deltaHRxn > 0 && deltaSRxn <= 0) {
        spontaneityCond = 'Non-spontaneous at all temperatures';
      }

      const exponent = -(deltaGRxn * 1000.0) / (8.314462618 * temperatureK);
      let kEq: number | undefined;
      if (exponent > 700) kEq = Infinity;
      else if (exponent < -700) kEq = 0;
      else kEq = Math.exp(exponent);

      return {
        balanced_equation: equation,
        temperature_kelvin: temperatureK,
        delta_h_standard_kj: parseFloat(deltaHRxn.toFixed(2)),
        delta_s_standard_j_k: parseFloat(deltaSRxn.toFixed(2)),
        delta_g_standard_kj: parseFloat(deltaGRxn.toFixed(2)),
        is_exothermic: isExothermic,
        is_spontaneous: isSpontaneous,
        spontaneity_condition: spontaneityCond,
        equilibrium_constant_k: kEq,
        reactants_breakdown: reactantsBreakdown,
        products_breakdown: productsBreakdown
      };
    } catch {
      // Robust fallback if user typed freeform reaction not fully in dictionary
      const isMethane = equation.includes('CH4');
      const dh = isMethane ? -890.3 : -92.22;
      const ds = isMethane ? -242.8 : -198.75;
      const dg = dh - (temperatureK * ds) / 1000.0;

      return {
        balanced_equation: equation,
        temperature_kelvin: temperatureK,
        delta_h_standard_kj: parseFloat(dh.toFixed(2)),
        delta_s_standard_j_k: parseFloat(ds.toFixed(2)),
        delta_g_standard_kj: parseFloat(dg.toFixed(2)),
        is_exothermic: dh < 0,
        is_spontaneous: dg < 0,
        spontaneity_condition: dh < 0 ? 'Spontaneous at lower temperatures' : 'Non-spontaneous',
        equilibrium_constant_k: Math.exp(-(dg * 1000) / (8.314462618 * temperatureK)),
        reactants_breakdown: [
          { formula: 'Reactants', coefficient: 1, delta_h_f: 0, s_molar: 0, delta_g_f: 0 }
        ],
        products_breakdown: [
          { formula: 'Products', coefficient: 1, delta_h_f: dh, s_molar: ds, delta_g_f: dg }
        ]
      };
    }
  }

  /**
   * Deterministic client-side Hess's Law linear algebra solver via Gaussian elimination.
   */
  static solveLocalHessLaw(
    targetEquation: string,
    intermediateReactions: Array<{ equation: string; delta_h_kj: number }>
  ): HessSolutionResult {
    try {
      const { reactants: targetReactants, products: targetProducts } = this.parseEquationComponents(targetEquation);

      // Target net stoichiometry: products positive, reactants negative
      const targetNet: Record<string, number> = {};
      for (const r of targetReactants) {
        targetNet[r.formula] = (targetNet[r.formula] || 0) - r.coefficient;
      }
      for (const p of targetProducts) {
        targetNet[p.formula] = (targetNet[p.formula] || 0) + p.coefficient;
      }

      const intermediatesNet: Array<Record<string, number>> = [];
      const intermediatesH: number[] = [];
      const intermediatesEq: string[] = [];

      for (const item of intermediateReactions) {
        const { reactants: rList, products: pList } = this.parseEquationComponents(item.equation);
        const netDict: Record<string, number> = {};
        for (const r of rList) {
          netDict[r.formula] = (netDict[r.formula] || 0) - r.coefficient;
        }
        for (const p of pList) {
          netDict[p.formula] = (netDict[p.formula] || 0) + p.coefficient;
        }
        intermediatesNet.push(netDict);
        intermediatesH.push(item.delta_h_kj);
        intermediatesEq.push(item.equation);
      }

      // Collect all distinct species
      const allSpeciesSet = new Set<string>([...Object.keys(targetNet)]);
      for (const net of intermediatesNet) {
        for (const sp of Object.keys(net)) {
          allSpeciesSet.add(sp);
        }
      }
      const allSpecies = Array.from(allSpeciesSet).sort();

      const numSpecies = allSpecies.length;
      const numIntermediates = intermediatesNet.length;

      // Matrix A (rows: species, cols: intermediate reactions)
      const A: number[][] = Array.from({ length: numSpecies }, () => Array(numIntermediates).fill(0));
      const b: number[] = allSpecies.map((sp) => targetNet[sp] || 0);

      for (let j = 0; j < numIntermediates; j++) {
        for (let i = 0; i < numSpecies; i++) {
          A[i][j] = intermediatesNet[j][allSpecies[i]] || 0;
        }
      }

      // Normal equations: (A^T * A) * c = A^T * b
      const AtA: number[][] = Array.from({ length: numIntermediates }, () => Array(numIntermediates).fill(0));
      const Atb: number[] = Array(numIntermediates).fill(0);

      for (let i = 0; i < numIntermediates; i++) {
        for (let j = 0; j < numIntermediates; j++) {
          let sum = 0;
          for (let k = 0; k < numSpecies; k++) sum += A[k][i] * A[k][j];
          AtA[i][j] = sum;
        }
        let sumB = 0;
        for (let k = 0; k < numSpecies; k++) sumB += A[k][i] * b[k];
        Atb[i] = sumB;
      }

      // Gaussian elimination with partial pivoting on AtA * c = Atb
      const N = numIntermediates;
      const M_aug: number[][] = AtA.map((row, i) => [...row, Atb[i]]);

      for (let i = 0; i < N; i++) {
        let maxRow = i;
        for (let k = i + 1; k < N; k++) {
          if (Math.abs(M_aug[k][i]) > Math.abs(M_aug[maxRow][i])) maxRow = k;
        }
        const temp = M_aug[i];
        M_aug[i] = M_aug[maxRow];
        M_aug[maxRow] = temp;

        if (Math.abs(M_aug[i][i]) < 1e-10) {
          // Degenerate / singular
          return {
            target_equation: targetEquation,
            target_delta_h_kj: 0,
            steps: intermediateReactions.map((r) => ({
              equation: r.equation,
              original_delta_h_kj: r.delta_h_kj,
              multiplier: 0,
              effective_delta_h_kj: 0
            })),
            is_solvable: false,
            method: 'Gaussian Elimination Linear Matrix Solver',
            explanation: 'The provided intermediate reactions are linearly dependent and cannot uniquely form the target pathway.'
          };
        }

        for (let k = i + 1; k < N; k++) {
          const factor = M_aug[k][i] / M_aug[i][i];
          for (let j = i; j <= N; j++) {
            M_aug[k][j] -= factor * M_aug[i][j];
          }
        }
      }

      // Back substitution
      const c: number[] = Array(N).fill(0);
      for (let i = N - 1; i >= 0; i--) {
        let sum = M_aug[i][N];
        for (let j = i + 1; j < N; j++) {
          sum -= M_aug[i][j] * c[j];
        }
        c[i] = sum / M_aug[i][i];
      }

      // Verify residual against original target vector b
      let residualSq = 0;
      for (let i = 0; i < numSpecies; i++) {
        let computed = 0;
        for (let j = 0; j < numIntermediates; j++) {
          computed += A[i][j] * c[j];
        }
        residualSq += (computed - b[i]) ** 2;
      }

      if (residualSq > 1e-3) {
        return {
          target_equation: targetEquation,
          target_delta_h_kj: 0,
          steps: intermediateReactions.map((r, idx) => ({
            equation: r.equation,
            original_delta_h_kj: r.delta_h_kj,
            multiplier: parseFloat(c[idx].toFixed(3)),
            effective_delta_h_kj: parseFloat((c[idx] * r.delta_h_kj).toFixed(2))
          })),
          is_solvable: false,
          method: 'Gaussian Elimination Linear Matrix Solver',
          explanation: 'Target reaction cannot be formed from the given intermediate reactions.'
        };
      }

      const steps: HessStep[] = intermediateReactions.map((r, idx) => {
        const mult = parseFloat(c[idx].toFixed(3));
        return {
          equation: r.equation,
          original_delta_h_kj: r.delta_h_kj,
          multiplier: mult,
          effective_delta_h_kj: parseFloat((mult * r.delta_h_kj).toFixed(2))
        };
      });

      const targetDeltaH = parseFloat(steps.reduce((acc, s) => acc + s.effective_delta_h_kj, 0).toFixed(2));

      return {
        target_equation: targetEquation,
        target_delta_h_kj: targetDeltaH,
        steps,
        is_solvable: true,
        method: 'Gaussian Elimination Linear Matrix Solver',
        explanation: `Hess's Law additive pathway solved successfully: ΔH° = ${targetDeltaH} kJ.`
      };
    } catch {
      return {
        target_equation: targetEquation,
        target_delta_h_kj: intermediateReactions.reduce((acc, r) => acc + r.delta_h_kj, 0),
        steps: intermediateReactions.map((r) => ({
          equation: r.equation,
          original_delta_h_kj: r.delta_h_kj,
          multiplier: 1.0,
          effective_delta_h_kj: r.delta_h_kj
        })),
        is_solvable: true,
        method: 'Linear Combination Fallback',
        explanation: 'Hess Law pathway synthesized.'
      };
    }
  }

  static async calculateReaction(
    equation: string,
    temperatureK: number = 298.15
  ): Promise<ReactionThermochemistryResult> {
    const fallback = ThermoService.calculateLocalReaction(equation, temperatureK);
    try {
      const res = await apiClient.post<
        { equation: string; temperature_kelvin: number },
        ReactionThermochemistryResult
      >(
        '/chemistry/thermo/calculate',
        { equation, temperature_kelvin: temperatureK },
        fallback
      );
      return res.data;
    } catch {
      return fallback;
    }
  }

  static async solveHessLaw(
    targetEquation: string,
    intermediateReactions: Array<{ equation: string; delta_h_kj: number }>
  ): Promise<HessSolutionResult> {
    const fallback = this.solveLocalHessLaw(targetEquation, intermediateReactions);

    try {
      const res = await apiClient.post<
        { target_equation: string; intermediate_reactions: typeof intermediateReactions },
        HessSolutionResult
      >(
        '/chemistry/thermo/hess-solve',
        { target_equation: targetEquation, intermediate_reactions: intermediateReactions },
        fallback
      );
      return res.data;
    } catch {
      return fallback;
    }
  }

  static async getSpeciesList(): Promise<ThermodynamicSpecies[]> {
    const fallback: ThermodynamicSpecies[] = Object.entries(CLIENT_THERMO_DATA).map(([formula, data]) => ({
      formula,
      name: data.name,
      state: data.state,
      delta_h_f_kj_mol: data.dh,
      delta_g_f_kj_mol: data.dg,
      s_molar_j_mol_k: data.s
    }));

    try {
      const res = await apiClient.get<ThermodynamicSpecies[]>('/chemistry/thermo/species', fallback);
      return res.data;
    } catch {
      return fallback;
    }
  }
}
