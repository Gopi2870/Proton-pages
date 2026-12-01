"""
Curated Kielland Ion-Size Parameters (A), Limiting Ionic Conductivities at 298.15 K,
and Electrolyte Stoichiometry / Kohlrausch Slope Constants.
"""
from typing import Tuple

AQUEOUS_IONS: Tuple[dict, ...] = (
    {"id": "ion-h", "symbol": "H+", "name": "Hydronium Ion", "charge_z": 1, "kielland_a_angstrom": 9.0, "lambda0_s_cm2_mol": 349.65, "diffusion_1e5_cm2_s": 9.311},
    {"id": "ion-li", "symbol": "Li+", "name": "Lithium Ion", "charge_z": 1, "kielland_a_angstrom": 6.0, "lambda0_s_cm2_mol": 38.66, "diffusion_1e5_cm2_s": 1.029},
    {"id": "ion-na", "symbol": "Na+", "name": "Sodium Ion", "charge_z": 1, "kielland_a_angstrom": 4.5, "lambda0_s_cm2_mol": 50.08, "diffusion_1e5_cm2_s": 1.334},
    {"id": "ion-k", "symbol": "K+", "name": "Potassium Ion", "charge_z": 1, "kielland_a_angstrom": 3.0, "lambda0_s_cm2_mol": 73.48, "diffusion_1e5_cm2_s": 1.957},
    {"id": "ion-nh4", "symbol": "NH4+", "name": "Ammonium Ion", "charge_z": 1, "kielland_a_angstrom": 2.5, "lambda0_s_cm2_mol": 73.50, "diffusion_1e5_cm2_s": 1.957},
    {"id": "ion-ag", "symbol": "Ag+", "name": "Silver(I) Ion", "charge_z": 1, "kielland_a_angstrom": 2.5, "lambda0_s_cm2_mol": 61.90, "diffusion_1e5_cm2_s": 1.648},
    {"id": "ion-mg2", "symbol": "Mg2+", "name": "Magnesium Ion", "charge_z": 2, "kielland_a_angstrom": 8.0, "lambda0_s_cm2_mol": 106.10, "diffusion_1e5_cm2_s": 0.706},
    {"id": "ion-ca2", "symbol": "Ca2+", "name": "Calcium Ion", "charge_z": 2, "kielland_a_angstrom": 6.0, "lambda0_s_cm2_mol": 119.00, "diffusion_1e5_cm2_s": 0.792},
    {"id": "ion-ba2", "symbol": "Ba2+", "name": "Barium Ion", "charge_z": 2, "kielland_a_angstrom": 5.0, "lambda0_s_cm2_mol": 127.26, "diffusion_1e5_cm2_s": 0.847},
    {"id": "ion-cu2", "symbol": "Cu2+", "name": "Copper(II) Ion", "charge_z": 2, "kielland_a_angstrom": 6.0, "lambda0_s_cm2_mol": 107.20, "diffusion_1e5_cm2_s": 0.714},
    {"id": "ion-zn2", "symbol": "Zn2+", "name": "Zinc(II) Ion", "charge_z": 2, "kielland_a_angstrom": 6.0, "lambda0_s_cm2_mol": 105.60, "diffusion_1e5_cm2_s": 0.703},
    {"id": "ion-al3", "symbol": "Al3+", "name": "Aluminum(III) Ion", "charge_z": 3, "kielland_a_angstrom": 9.0, "lambda0_s_cm2_mol": 183.00, "diffusion_1e5_cm2_s": 0.541},
    {"id": "ion-la3", "symbol": "La3+", "name": "Lanthanum(III) Ion", "charge_z": 3, "kielland_a_angstrom": 9.0, "lambda0_s_cm2_mol": 209.10, "diffusion_1e5_cm2_s": 0.619},
    {"id": "ion-oh", "symbol": "OH-", "name": "Hydroxide Ion", "charge_z": -1, "kielland_a_angstrom": 3.5, "lambda0_s_cm2_mol": 198.00, "diffusion_1e5_cm2_s": 5.273},
    {"id": "ion-f", "symbol": "F-", "name": "Fluoride Ion", "charge_z": -1, "kielland_a_angstrom": 3.5, "lambda0_s_cm2_mol": 55.40, "diffusion_1e5_cm2_s": 1.475},
    {"id": "ion-cl", "symbol": "Cl-", "name": "Chloride Ion", "charge_z": -1, "kielland_a_angstrom": 3.0, "lambda0_s_cm2_mol": 76.31, "diffusion_1e5_cm2_s": 2.032},
    {"id": "ion-br", "symbol": "Br-", "name": "Bromide Ion", "charge_z": -1, "kielland_a_angstrom": 3.0, "lambda0_s_cm2_mol": 78.14, "diffusion_1e5_cm2_s": 2.080},
    {"id": "ion-no3", "symbol": "NO3-", "name": "Nitrate Ion", "charge_z": -1, "kielland_a_angstrom": 3.0, "lambda0_s_cm2_mol": 71.42, "diffusion_1e5_cm2_s": 1.902},
    {"id": "ion-ac", "symbol": "CH3COO-", "name": "Acetate Ion", "charge_z": -1, "kielland_a_angstrom": 4.5, "lambda0_s_cm2_mol": 40.90, "diffusion_1e5_cm2_s": 1.089},
    {"id": "ion-so4", "symbol": "SO4^2-", "name": "Sulfate Ion", "charge_z": -2, "kielland_a_angstrom": 4.0, "lambda0_s_cm2_mol": 160.00, "diffusion_1e5_cm2_s": 1.065},
    {"id": "ion-co3", "symbol": "CO3^2-", "name": "Carbonate Ion", "charge_z": -2, "kielland_a_angstrom": 4.5, "lambda0_s_cm2_mol": 138.60, "diffusion_1e5_cm2_s": 0.923},
    {"id": "ion-fe_cn6", "symbol": "Fe(CN)6^3-", "name": "Ferricyanide Ion", "charge_z": -3, "kielland_a_angstrom": 4.0, "lambda0_s_cm2_mol": 302.70, "diffusion_1e5_cm2_s": 0.896},
)

ELECTROLYTE_SALTS: Tuple[dict, ...] = (
    {"id": "salt-nacl", "formula": "NaCl", "name": "Sodium Chloride (1:1)", "cation_id": "ion-na", "nu_cation": 1, "anion_id": "ion-cl", "nu_anion": 1, "is_strong": True, "ka_weak": None, "kohlrausch_slope": 89.2},
    {"id": "salt-kcl", "formula": "KCl", "name": "Potassium Chloride (1:1 Standard)", "cation_id": "ion-k", "nu_cation": 1, "anion_id": "ion-cl", "nu_anion": 1, "is_strong": True, "ka_weak": None, "kohlrausch_slope": 94.8},
    {"id": "salt-hcl", "formula": "HCl", "name": "Hydrochloric Acid (1:1)", "cation_id": "ion-h", "nu_cation": 1, "anion_id": "ion-cl", "nu_anion": 1, "is_strong": True, "ka_weak": None, "kohlrausch_slope": 158.0},
    {"id": "salt-cacl2", "formula": "CaCl2", "name": "Calcium Chloride (1:2)", "cation_id": "ion-ca2", "nu_cation": 1, "anion_id": "ion-cl", "nu_anion": 2, "is_strong": True, "ka_weak": None, "kohlrausch_slope": 238.0},
    {"id": "salt-na2so4", "formula": "Na2SO4", "name": "Sodium Sulfate (2:1)", "cation_id": "ion-na", "nu_cation": 2, "anion_id": "ion-so4", "nu_anion": 1, "is_strong": True, "ka_weak": None, "kohlrausch_slope": 226.0},
    {"id": "salt-mgso4", "formula": "MgSO4", "name": "Magnesium Sulfate (2:2)", "cation_id": "ion-mg2", "nu_cation": 1, "anion_id": "ion-so4", "nu_anion": 1, "is_strong": True, "ka_weak": None, "kohlrausch_slope": 310.0},
    {"id": "salt-lacl3", "formula": "LaCl3", "name": "Lanthanum(III) Chloride (1:3)", "cation_id": "ion-la3", "nu_cation": 1, "anion_id": "ion-cl", "nu_anion": 3, "is_strong": True, "ka_weak": None, "kohlrausch_slope": 395.0},
    {"id": "salt-ch3cooh", "formula": "CH3COOH", "name": "Acetic Acid (Weak 1:1)", "cation_id": "ion-h", "nu_cation": 1, "anion_id": "ion-ac", "nu_anion": 1, "is_strong": False, "ka_weak": 1.75e-5, "kohlrausch_slope": 0.0},
)
