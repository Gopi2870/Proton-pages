"""
Curated Quantitative Physical Chemistry Reference Compendium:
Aqueous pKa values, Standard Reduction Potentials (298.15 K vs. SHE),
Standard Thermodynamic Formation Tables, and Deuterated/HPLC Solvent Properties.
"""
from typing import Dict, List, Tuple


PKA_ENTRIES: Tuple[dict, ...] = (
    {"id": "pka-hi", "acid_formula": "HI", "conjugate_base": "I-", "name": "Hydroiodic Acid", "pka": -10.0, "category": "Inorganic Strong Acid", "solvent": "Water"},
    {"id": "pka-hclo4", "acid_formula": "HClO4", "conjugate_base": "ClO4-", "name": "Perchloric Acid", "pka": -10.0, "category": "Inorganic Strong Acid", "solvent": "Water"},
    {"id": "pka-hbr", "acid_formula": "HBr", "conjugate_base": "Br-", "name": "Hydrobromic Acid", "pka": -9.0, "category": "Inorganic Strong Acid", "solvent": "Water"},
    {"id": "pka-hcl", "acid_formula": "HCl", "conjugate_base": "Cl-", "name": "Hydrochloric Acid", "pka": -6.3, "category": "Inorganic Strong Acid", "solvent": "Water"},
    {"id": "pka-h2so4-1", "acid_formula": "H2SO4", "conjugate_base": "HSO4-", "name": "Sulfuric Acid (1st)", "pka": -3.0, "category": "Inorganic Strong Acid", "solvent": "Water"},
    {"id": "pka-h3o", "acid_formula": "H3O+", "conjugate_base": "H2O", "name": "Hydronium Ion", "pka": -1.74, "category": "Reference Acid", "solvent": "Water"},
    {"id": "pka-hno3", "acid_formula": "HNO3", "conjugate_base": "NO3-", "name": "Nitric Acid", "pka": -1.4, "category": "Inorganic Strong Acid", "solvent": "Water"},
    {"id": "pka-tfa", "acid_formula": "CF3COOH", "conjugate_base": "CF3COO-", "name": "Trifluoroacetic Acid", "pka": 0.23, "category": "Halogenated Carboxylic Acid", "solvent": "Water"},
    {"id": "pka-ccl3cooh", "acid_formula": "CCl3COOH", "conjugate_base": "CCl3COO-", "name": "Trichloroacetic Acid", "pka": 0.65, "category": "Halogenated Carboxylic Acid", "solvent": "Water"},
    {"id": "pka-oxalic-1", "acid_formula": "HOOCCOOH", "conjugate_base": "HOOCCOO-", "name": "Oxalic Acid (1st)", "pka": 1.25, "category": "Dicarboxylic Acid", "solvent": "Water"},
    {"id": "pka-hso4", "acid_formula": "HSO4-", "conjugate_base": "SO4^2-", "name": "Hydrogen Sulfate Ion", "pka": 1.99, "category": "Inorganic Oxoacid", "solvent": "Water"},
    {"id": "pka-h3po4-1", "acid_formula": "H3PO4", "conjugate_base": "H2PO4-", "name": "Phosphoric Acid (1st)", "pka": 2.16, "category": "Polyprotic Oxoacid", "solvent": "Water"},
    {"id": "pka-hf", "acid_formula": "HF", "conjugate_base": "F-", "name": "Hydrofluoric Acid", "pka": 3.17, "category": "Inorganic Weak Acid", "solvent": "Water"},
    {"id": "pka-formic", "acid_formula": "HCOOH", "conjugate_base": "HCOO-", "name": "Formic Acid", "pka": 3.75, "category": "Carboxylic Acid", "solvent": "Water"},
    {"id": "pka-benzoic", "acid_formula": "C6H5COOH", "conjugate_base": "C6H5COO-", "name": "Benzoic Acid", "pka": 4.20, "category": "Aromatic Carboxylic Acid", "solvent": "Water"},
    {"id": "pka-acetic", "acid_formula": "CH3COOH", "conjugate_base": "CH3COO-", "name": "Acetic Acid", "pka": 4.76, "category": "Carboxylic Acid", "solvent": "Water"},
    {"id": "pka-pyridinium", "acid_formula": "C5H5NH+", "conjugate_base": "C5H5N", "name": "Pyridinium Ion", "pka": 5.23, "category": "Heteroaromatic Amine", "solvent": "Water"},
    {"id": "pka-his-side", "acid_formula": "Imidazolium+", "conjugate_base": "Histidine Imidazole", "name": "Histidine Side Chain", "pka": 6.00, "category": "Amino Acid", "solvent": "Water"},
    {"id": "pka-h2co3-1", "acid_formula": "H2CO3*", "conjugate_base": "HCO3-", "name": "Carbonic Acid (1st, dissolved CO2)", "pka": 6.35, "category": "Blood Buffer System", "solvent": "Water"},
    {"id": "pka-h2po4", "acid_formula": "H2PO4-", "conjugate_base": "HPO4^2-", "name": "Dihydrogen Phosphate (2nd)", "pka": 7.21, "category": "Physiological Buffer", "solvent": "Water"},
    {"id": "pka-tris", "acid_formula": "(HOCH2)3CNH3+", "conjugate_base": "Tris", "name": "Tris(hydroxymethyl)aminomethane", "pka": 8.07, "category": "Biochemistry Buffer", "solvent": "Water"},
    {"id": "pka-hcn", "acid_formula": "HCN", "conjugate_base": "CN-", "name": "Hydrocyanic Acid", "pka": 9.21, "category": "Inorganic Weak Acid", "solvent": "Water"},
    {"id": "pka-nh4", "acid_formula": "NH4+", "conjugate_base": "NH3", "name": "Ammonium Ion", "pka": 9.25, "category": "Amine Conjugate Acid", "solvent": "Water"},
    {"id": "pka-phenol", "acid_formula": "C6H5OH", "conjugate_base": "C6H5O-", "name": "Phenol", "pka": 9.99, "category": "Phenol", "solvent": "Water"},
    {"id": "pka-hco3", "acid_formula": "HCO3-", "conjugate_base": "CO3^2-", "name": "Bicarbonate Ion (2nd)", "pka": 10.33, "category": "Carbonate Buffer", "solvent": "Water"},
    {"id": "pka-triethylammonium", "acid_formula": "Et3NH+", "conjugate_base": "Et3N", "name": "Triethylammonium Ion", "pka": 10.75, "category": "Tertiary Amine", "solvent": "Water"},
    {"id": "pka-hpo4", "acid_formula": "HPO4^2-", "conjugate_base": "PO4^3-", "name": "Hydrogen Phosphate (3rd)", "pka": 12.32, "category": "Polyprotic Oxoacid", "solvent": "Water"},
    {"id": "pka-ethanol", "acid_formula": "CH3CH2OH", "conjugate_base": "CH3CH2O-", "name": "Ethanol", "pka": 15.9, "category": "Alcohol", "solvent": "Water"},
    {"id": "pka-tbutanol", "acid_formula": "(CH3)3COH", "conjugate_base": "(CH3)3CO-", "name": "tert-Butanol", "pka": 18.0, "category": "Sterically Hindered Alcohol", "solvent": "Water / DMSO est."},
    {"id": "pka-acetone-ch", "acid_formula": "CH3COCH3", "conjugate_base": "CH3COCH2-", "name": "Acetone (alpha-C-H)", "pka": 19.3, "category": "Carbonyl Enolate Acid", "solvent": "Water"},
    {"id": "pka-terminal-alkyne", "acid_formula": "HC#CH", "conjugate_base": "HC#C-", "name": "Acetylene (sp C-H)", "pka": 25.0, "category": "Hydrocarbon Acid", "solvent": "THF / NH3"},
    {"id": "pka-lda", "acid_formula": "i-Pr2NH", "conjugate_base": "i-Pr2N-", "name": "Diisopropylamine", "pka": 36.0, "category": "Superbase Conjugate Acid", "solvent": "THF"},
    {"id": "pka-alkane", "acid_formula": "CH4", "conjugate_base": "CH3-", "name": "Methane", "pka": 50.0, "category": "Hydrocarbon Acid", "solvent": "Gas / Extrapolated"},
)


REDOX_HALF_CELLS: Tuple[dict, ...] = (
    {"id": "redox-f2", "half_reaction": "F2(g) + 2e- -> 2F-(aq)", "oxidant": "F2(g)", "reductant": "F-(aq)", "electrons_n": 2, "e0_volts": 2.87},
    {"id": "redox-h2o2", "half_reaction": "H2O2(aq) + 2H+ + 2e- -> 2H2O(l)", "oxidant": "H2O2", "reductant": "H2O", "electrons_n": 2, "e0_volts": 1.78},
    {"id": "redox-mno4", "half_reaction": "MnO4-(aq) + 8H+ + 5e- -> Mn2+(aq) + 4H2O(l)", "oxidant": "MnO4-", "reductant": "Mn2+", "electrons_n": 5, "e0_volts": 1.51},
    {"id": "redox-au3", "half_reaction": "Au3+(aq) + 3e- -> Au(s)", "oxidant": "Au3+", "reductant": "Au(s)", "electrons_n": 3, "e0_volts": 1.50},
    {"id": "redox-cl2", "half_reaction": "Cl2(g) + 2e- -> 2Cl-(aq)", "oxidant": "Cl2(g)", "reductant": "Cl-", "electrons_n": 2, "e0_volts": 1.36},
    {"id": "redox-cr2o7", "half_reaction": "Cr2O7^2-(aq) + 14H+ + 6e- -> 2Cr3+(aq) + 7H2O(l)", "oxidant": "Cr2O7^2-", "reductant": "Cr3+", "electrons_n": 6, "e0_volts": 1.33},
    {"id": "redox-o2-acid", "half_reaction": "O2(g) + 4H+ + 4e- -> 2H2O(l)", "oxidant": "O2(g)", "reductant": "H2O", "electrons_n": 4, "e0_volts": 1.23},
    {"id": "redox-br2", "half_reaction": "Br2(l) + 2e- -> 2Br-(aq)", "oxidant": "Br2(l)", "reductant": "Br-", "electrons_n": 2, "e0_volts": 1.07},
    {"id": "redox-ag", "half_reaction": "Ag+(aq) + e- -> Ag(s)", "oxidant": "Ag+", "reductant": "Ag(s)", "electrons_n": 1, "e0_volts": 0.80},
    {"id": "redox-fe3-fe2", "half_reaction": "Fe3+(aq) + e- -> Fe2+(aq)", "oxidant": "Fe3+", "reductant": "Fe2+", "electrons_n": 1, "e0_volts": 0.77},
    {"id": "redox-i2", "half_reaction": "I2(s) + 2e- -> 2I-(aq)", "oxidant": "I2(s)", "reductant": "I-", "electrons_n": 2, "e0_volts": 0.54},
    {"id": "redox-cu2-cu", "half_reaction": "Cu2+(aq) + 2e- -> Cu(s)", "oxidant": "Cu2+", "reductant": "Cu(s)", "electrons_n": 2, "e0_volts": 0.34},
    {"id": "redox-she", "half_reaction": "2H+(aq) + 2e- -> H2(g) (SHE Reference)", "oxidant": "H+", "reductant": "H2(g)", "electrons_n": 2, "e0_volts": 0.00},
    {"id": "redox-pb2", "half_reaction": "Pb2+(aq) + 2e- -> Pb(s)", "oxidant": "Pb2+", "reductant": "Pb(s)", "electrons_n": 2, "e0_volts": -0.13},
    {"id": "redox-sn2", "half_reaction": "Sn2+(aq) + 2e- -> Sn(s)", "oxidant": "Sn2+", "reductant": "Sn(s)", "electrons_n": 2, "e0_volts": -0.14},
    {"id": "redox-ni2", "half_reaction": "Ni2+(aq) + 2e- -> Ni(s)", "oxidant": "Ni2+", "reductant": "Ni(s)", "electrons_n": 2, "e0_volts": -0.25},
    {"id": "redox-fe2-fe", "half_reaction": "Fe2+(aq) + 2e- -> Fe(s)", "oxidant": "Fe2+", "reductant": "Fe(s)", "electrons_n": 2, "e0_volts": -0.44},
    {"id": "redox-zn2", "half_reaction": "Zn2+(aq) + 2e- -> Zn(s)", "oxidant": "Zn2+", "reductant": "Zn(s)", "electrons_n": 2, "e0_volts": -0.76},
    {"id": "redox-al3", "half_reaction": "Al3+(aq) + 3e- -> Al(s)", "oxidant": "Al3+", "reductant": "Al(s)", "electrons_n": 3, "e0_volts": -1.66},
    {"id": "redox-mg2", "half_reaction": "Mg2+(aq) + 2e- -> Mg(s)", "oxidant": "Mg2+", "reductant": "Mg(s)", "electrons_n": 2, "e0_volts": -2.37},
    {"id": "redox-na", "half_reaction": "Na+(aq) + e- -> Na(s)", "oxidant": "Na+", "reductant": "Na(s)", "electrons_n": 1, "e0_volts": -2.71},
    {"id": "redox-li", "half_reaction": "Li+(aq) + e- -> Li(s)", "oxidant": "Li+", "reductant": "Li(s)", "electrons_n": 1, "e0_volts": -3.04},
)


THERMOCHEM_TABLES: Tuple[dict, ...] = (
    {"id": "tc-h2o-l", "formula": "H2O(l)", "name": "Water (liquid)", "delta_hf_kj": -285.8, "delta_gf_kj": -237.1, "s0_j_mol_k": 70.0, "cp_j_mol_k": 75.3},
    {"id": "tc-h2o-g", "formula": "H2O(g)", "name": "Water vapor", "delta_hf_kj": -241.8, "delta_gf_kj": -228.6, "s0_j_mol_k": 188.8, "cp_j_mol_k": 33.6},
    {"id": "tc-co2-g", "formula": "CO2(g)", "name": "Carbon Dioxide", "delta_hf_kj": -393.5, "delta_gf_kj": -394.4, "s0_j_mol_k": 213.8, "cp_j_mol_k": 37.1},
    {"id": "tc-co-g", "formula": "CO(g)", "name": "Carbon Monoxide", "delta_hf_kj": -110.5, "delta_gf_kj": -137.2, "s0_j_mol_k": 197.7, "cp_j_mol_k": 29.1},
    {"id": "tc-ch4-g", "formula": "CH4(g)", "name": "Methane", "delta_hf_kj": -74.6, "delta_gf_kj": -50.5, "s0_j_mol_k": 186.3, "cp_j_mol_k": 35.7},
    {"id": "tc-c2h4-g", "formula": "C2H4(g)", "name": "Ethene (Ethylene)", "delta_hf_kj": 52.4, "delta_gf_kj": 68.4, "s0_j_mol_k": 219.3, "cp_j_mol_k": 42.9},
    {"id": "tc-c2h2-g", "formula": "C2H2(g)", "name": "Ethyne (Acetylene)", "delta_hf_kj": 227.4, "delta_gf_kj": 209.9, "s0_j_mol_k": 200.9, "cp_j_mol_k": 44.0},
    {"id": "tc-c6h6-l", "formula": "C6H6(l)", "name": "Benzene (liquid)", "delta_hf_kj": 49.1, "delta_gf_kj": 124.5, "s0_j_mol_k": 173.4, "cp_j_mol_k": 136.0},
    {"id": "tc-ch3oh-l", "formula": "CH3OH(l)", "name": "Methanol (liquid)", "delta_hf_kj": -239.2, "delta_gf_kj": -166.6, "s0_j_mol_k": 126.8, "cp_j_mol_k": 81.1},
    {"id": "tc-c2h5oh-l", "formula": "C2H5OH(l)", "name": "Ethanol (liquid)", "delta_hf_kj": -277.6, "delta_gf_kj": -174.8, "s0_j_mol_k": 160.7, "cp_j_mol_k": 112.3},
    {"id": "tc-nh3-g", "formula": "NH3(g)", "name": "Ammonia", "delta_hf_kj": -45.9, "delta_gf_kj": -16.4, "s0_j_mol_k": 192.8, "cp_j_mol_k": 35.1},
    {"id": "tc-no-g", "formula": "NO(g)", "name": "Nitric Oxide", "delta_hf_kj": 91.3, "delta_gf_kj": 87.6, "s0_j_mol_k": 210.8, "cp_j_mol_k": 29.8},
    {"id": "tc-no2-g", "formula": "NO2(g)", "name": "Nitrogen Dioxide", "delta_hf_kj": 33.2, "delta_gf_kj": 51.3, "s0_j_mol_k": 240.1, "cp_j_mol_k": 37.2},
    {"id": "tc-so2-g", "formula": "SO2(g)", "name": "Sulfur Dioxide", "delta_hf_kj": -296.8, "delta_gf_kj": -300.1, "s0_j_mol_k": 248.2, "cp_j_mol_k": 39.9},
    {"id": "tc-nacl-s", "formula": "NaCl(s)", "name": "Sodium Chloride", "delta_hf_kj": -411.2, "delta_gf_kj": -384.1, "s0_j_mol_k": 72.1, "cp_j_mol_k": 50.5},
    {"id": "tc-caco3-s", "formula": "CaCO3(s)", "name": "Calcium Carbonate (Calcite)", "delta_hf_kj": -1207.6, "delta_gf_kj": -1129.1, "s0_j_mol_k": 91.7, "cp_j_mol_k": 83.5},
    {"id": "tc-fe2o3-s", "formula": "Fe2O3(s)", "name": "Iron(III) Oxide (Hematite)", "delta_hf_kj": -824.2, "delta_gf_kj": -742.2, "s0_j_mol_k": 87.4, "cp_j_mol_k": 103.9},
    {"id": "tc-glucose-s", "formula": "C6H12O6(s)", "name": "alpha-D-Glucose", "delta_hf_kj": -1273.3, "delta_gf_kj": -910.4, "s0_j_mol_k": 212.1, "cp_j_mol_k": 218.6},
)


SOLVENT_CONSTANTS: Tuple[dict, ...] = (
    {"id": "solv-water", "name": "Water / D2O", "formula": "H2O", "bp_c": 100.0, "dielectric": 78.4, "uv_cutoff_nm": 190, "nmr_1h_residual_ppm": 4.79, "nmr_13c_ppm": "N/A"},
    {"id": "solv-dmso", "name": "DMSO / DMSO-d6", "formula": "(CD3)2SO", "bp_c": 189.0, "dielectric": 46.7, "uv_cutoff_nm": 268, "nmr_1h_residual_ppm": 2.50, "nmr_13c_ppm": "39.52 (septet)"},
    {"id": "solv-cdcl3", "name": "Chloroform-d", "formula": "CDCl3", "bp_c": 61.2, "dielectric": 4.8, "uv_cutoff_nm": 245, "nmr_1h_residual_ppm": 7.26, "nmr_13c_ppm": "77.16 (triplet)"},
    {"id": "solv-mecn", "name": "Acetonitrile / CD3CN", "formula": "CD3CN", "bp_c": 81.6, "dielectric": 37.5, "uv_cutoff_nm": 190, "nmr_1h_residual_ppm": 1.94, "nmr_13c_ppm": "1.32, 118.26"},
    {"id": "solv-meoh", "name": "Methanol / CD3OD", "formula": "CD3OD", "bp_c": 64.7, "dielectric": 32.7, "uv_cutoff_nm": 205, "nmr_1h_residual_ppm": 3.31, "nmr_13c_ppm": "49.00 (septet)"},
    {"id": "solv-acetone", "name": "Acetone-d6", "formula": "(CD3)2CO", "bp_c": 56.1, "dielectric": 20.7, "uv_cutoff_nm": 330, "nmr_1h_residual_ppm": 2.05, "nmr_13c_ppm": "29.84, 206.26"},
    {"id": "solv-thf", "name": "Tetrahydrofuran-d8", "formula": "C4D8O", "bp_c": 66.0, "dielectric": 7.6, "uv_cutoff_nm": 212, "nmr_1h_residual_ppm": 3.58, "nmr_13c_ppm": "25.31, 67.57"},
    {"id": "solv-dmf", "name": "DMF-d7", "formula": "DCON(CD3)2", "bp_c": 153.0, "dielectric": 36.7, "uv_cutoff_nm": 268, "nmr_1h_residual_ppm": 8.03, "nmr_13c_ppm": "29.76, 34.89, 163.15"},
    {"id": "solv-benzene", "name": "Benzene-d6", "formula": "C6D6", "bp_c": 80.1, "dielectric": 2.3, "uv_cutoff_nm": 278, "nmr_1h_residual_ppm": 7.16, "nmr_13c_ppm": "128.06 (triplet)"},
    {"id": "solv-dcm", "name": "Dichloromethane-d2", "formula": "CD2Cl2", "bp_c": 39.6, "dielectric": 8.9, "uv_cutoff_nm": 233, "nmr_1h_residual_ppm": 5.32, "nmr_13c_ppm": "53.84 (quintet)"},
    {"id": "solv-hexane", "name": "n-Hexane", "formula": "C6H14", "bp_c": 68.7, "dielectric": 1.9, "uv_cutoff_nm": 195, "nmr_1h_residual_ppm": 1.26, "nmr_13c_ppm": "14.1, 22.7, 31.6"},
)
