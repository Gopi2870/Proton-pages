"""
Curated Inorganic Mineralogy, Crystal Systems, Madelung Constants,
and Shannon Ionic Radii / Hydration Enthalpies for Born-Haber & Kapustinskii Modeling.
"""
from typing import Tuple

MINERAL_LATTICES: Tuple[dict, ...] = (
    {"id": "min-halite", "name": "Halite (Rock Salt)", "formula": "NaCl", "crystal_system": "Cubic (Fm-3m)", "mohs_hardness": 2.5, "madelung_constant": 1.7476, "coordination": "6:6 Octahedral", "lattice_energy_exp_kj": -787.0, "ksp": None, "uses": "Reference cubic close-packed Cl- lattice with Na+ in all octahedral holes."},
    {"id": "min-periclase", "name": "Periclase", "formula": "MgO", "crystal_system": "Cubic (Fm-3m)", "mohs_hardness": 5.5, "madelung_constant": 1.7476, "coordination": "6:6 Octahedral", "lattice_energy_exp_kj": -3791.0, "ksp": None, "uses": "High-charge divalent rock salt refractory (mp 2852 C)."},
    {"id": "min-cscl", "name": "Cesium Chloride Structure", "formula": "CsCl", "crystal_system": "Cubic (Pm-3m)", "mohs_hardness": 2.0, "madelung_constant": 1.7627, "coordination": "8:8 Cubic", "lattice_energy_exp_kj": -670.0, "ksp": None, "uses": "Primitive cubic halide prototype adopted by large r+/r- > 0.732 ions."},
    {"id": "min-fluorite", "name": "Fluorite (Fluorspar)", "formula": "CaF2", "crystal_system": "Cubic (Fm-3m)", "mohs_hardness": 4.0, "madelung_constant": 2.5194, "coordination": "8:4 Cubic/Tetrahedral", "lattice_energy_exp_kj": -2630.0, "ksp": 3.45e-11, "uses": "Mohs 4 standard; Ca2+ occupies half the cubic sites in simple cubic F- array."},
    {"id": "min-sphalerite", "name": "Sphalerite (Zinc Blende)", "formula": "ZnS", "crystal_system": "Cubic (F-43m)", "mohs_hardness": 3.8, "madelung_constant": 1.6381, "coordination": "4:4 Tetrahedral", "lattice_energy_exp_kj": -3615.0, "ksp": 2.93e-25, "uses": "Diamondoid semiconductor prototype; Zn2+ fills half the Td holes in fcc S2-."},
    {"id": "min-rutile", "name": "Rutile", "formula": "TiO2", "crystal_system": "Tetragonal (P4_2/mnm)", "mohs_hardness": 6.3, "madelung_constant": 2.4080, "coordination": "6:3 Octahedral/Trigonal", "lattice_energy_exp_kj": -12150.0, "ksp": None, "uses": "Highest refractive index common pigment & UV photocatalyst."},
    {"id": "min-corundum", "name": "Corundum (Ruby/Sapphire Host)", "formula": "Al2O3", "crystal_system": "Trigonal (R-3c)", "mohs_hardness": 9.0, "madelung_constant": 4.1719, "coordination": "6:4 Octahedral", "lattice_energy_exp_kj": -15916.0, "ksp": None, "uses": "Mohs 9 abrasive; Al3+ occupies 2/3 of hcp O2- octahedral sites."},
    {"id": "min-calcite", "name": "Calcite", "formula": "CaCO3", "crystal_system": "Trigonal (R-3c)", "mohs_hardness": 3.0, "madelung_constant": None, "coordination": "6-fold (distorted NaCl)", "lattice_energy_exp_kj": -2804.0, "ksp": 3.36e-9, "uses": "Mohs 3 standard; exhibits strong optical birefringence."},
    {"id": "min-barite", "name": "Barite", "formula": "BaSO4", "crystal_system": "Orthorhombic (Pnma)", "mohs_hardness": 3.2, "madelung_constant": None, "coordination": "12-fold Ba2+", "lattice_energy_exp_kj": -2420.0, "ksp": 1.08e-10, "uses": "Radiopaque medical contrast agent owing to extreme insolubility."},
    {"id": "min-quartz", "name": "alpha-Quartz", "formula": "SiO2", "crystal_system": "Trigonal (P3_1 21)", "mohs_hardness": 7.0, "madelung_constant": None, "coordination": "4:2 Corner-Sharing SiO4", "lattice_energy_exp_kj": None, "ksp": None, "uses": "Mohs 7 piezoelectric framework silicate oscillator crystal."},
    {"id": "min-perovskite", "name": "Perovskite", "formula": "CaTiO3", "crystal_system": "Orthorhombic / Cubic (Pm-3m)", "mohs_hardness": 5.5, "madelung_constant": None, "coordination": "12:6 A:B", "lattice_energy_exp_kj": None, "ksp": None, "uses": "ABX3 archetype for ferroelectrics, high-Tc superconductors & halide solar cells."},
    {"id": "min-galena", "name": "Galena", "formula": "PbS", "crystal_system": "Cubic (Fm-3m)", "mohs_hardness": 2.5, "madelung_constant": 1.7476, "coordination": "6:6 Octahedral", "lattice_energy_exp_kj": -3090.0, "ksp": 3.0e-28, "uses": "Narrow-gap semiconductor ore with classic cubic cleavage."},
)

SHANNON_IONS: Tuple[dict, ...] = (
    {"id": "sh-li", "symbol": "Li+", "kind": "cation", "charge": 1, "radius_pm": 76.0, "hydration_dh_kj": -520.0},
    {"id": "sh-na", "symbol": "Na+", "kind": "cation", "charge": 1, "radius_pm": 102.0, "hydration_dh_kj": -406.0},
    {"id": "sh-k", "symbol": "K+", "kind": "cation", "charge": 1, "radius_pm": 138.0, "hydration_dh_kj": -320.0},
    {"id": "sh-cs", "symbol": "Cs+", "kind": "cation", "charge": 1, "radius_pm": 167.0, "hydration_dh_kj": -264.0},
    {"id": "sh-mg2", "symbol": "Mg2+", "kind": "cation", "charge": 2, "radius_pm": 72.0, "hydration_dh_kj": -1921.0},
    {"id": "sh-ca2", "symbol": "Ca2+", "kind": "cation", "charge": 2, "radius_pm": 100.0, "hydration_dh_kj": -1577.0},
    {"id": "sh-ba2", "symbol": "Ba2+", "kind": "cation", "charge": 2, "radius_pm": 135.0, "hydration_dh_kj": -1305.0},
    {"id": "sh-zn2", "symbol": "Zn2+", "kind": "cation", "charge": 2, "radius_pm": 74.0, "hydration_dh_kj": -2046.0},
    {"id": "sh-al3", "symbol": "Al3+", "kind": "cation", "charge": 3, "radius_pm": 53.5, "hydration_dh_kj": -4665.0},
    {"id": "sh-f", "symbol": "F-", "kind": "anion", "charge": -1, "radius_pm": 133.0, "hydration_dh_kj": -515.0},
    {"id": "sh-cl", "symbol": "Cl-", "kind": "anion", "charge": -1, "radius_pm": 181.0, "hydration_dh_kj": -381.0},
    {"id": "sh-br", "symbol": "Br-", "kind": "anion", "charge": -1, "radius_pm": 196.0, "hydration_dh_kj": -347.0},
    {"id": "sh-i", "symbol": "I-", "kind": "anion", "charge": -1, "radius_pm": 220.0, "hydration_dh_kj": -305.0},
    {"id": "sh-o2", "symbol": "O^2-", "kind": "anion", "charge": -2, "radius_pm": 140.0, "hydration_dh_kj": -1450.0},
    {"id": "sh-s2", "symbol": "S^2-", "kind": "anion", "charge": -2, "radius_pm": 184.0, "hydration_dh_kj": -1310.0},
)
