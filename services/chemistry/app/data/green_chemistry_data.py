"""
Curated CHEM21 / ACS-GCI Solvent Selection Guide Scores (Safety, Health, Environment)
and Industrial Pharmaceutical Process Mass Intensity (PMI) Benchmarks.
"""
from typing import Tuple

GREEN_SOLVENT_PROFILES: Tuple[dict, ...] = (
    {"id": "solv-water", "name": "Water", "formula": "H2O", "bp_c": 100.0, "safety_score": 1, "health_score": 1, "env_score": 1, "tier": "Recommended", "greener_replacement": "Baseline Green Solvent"},
    {"id": "solv-ethanol", "name": "Ethanol", "formula": "EtOH", "bp_c": 78.4, "safety_score": 4, "health_score": 3, "env_score": 3, "tier": "Recommended", "greener_replacement": "Bio-sourced preferred protic solvent"},
    {"id": "solv-isopropanol", "name": "Isopropanol (2-Propanol)", "formula": "i-PrOH", "bp_c": 82.6, "safety_score": 4, "health_score": 3, "env_score": 3, "tier": "Recommended", "greener_replacement": "Preferred crystallization/alcohol solvent"},
    {"id": "solv-etoac", "name": "Ethyl Acetate", "formula": "EtOAc", "bp_c": 77.1, "safety_score": 4, "health_score": 3, "env_score": 3, "tier": "Recommended", "greener_replacement": "Drop-in replacement for CH2Cl2 extractions"},
    {"id": "solv-acetone", "name": "Acetone", "formula": "Me2CO", "bp_c": 56.1, "safety_score": 5, "health_score": 3, "env_score": 5, "tier": "Recommended", "greener_replacement": "Preferred polar aprotic ketone"},
    {"id": "solv-2methf", "name": "2-Methyltetrahydrofuran (Bio-Derived)", "formula": "2-MeTHF", "bp_c": 80.2, "safety_score": 5, "health_score": 5, "env_score": 4, "tier": "Problematic", "greener_replacement": "Bio-derived water-immiscible alternative to THF"},
    {"id": "solv-dmso", "name": "Dimethyl Sulfoxide (DMSO)", "formula": "(CH3)2SO", "bp_c": 189.0, "safety_score": 1, "health_score": 1, "env_score": 5, "tier": "Problematic", "greener_replacement": "Preferred alternative to reprotoxic DMF/NMP"},
    {"id": "solv-acn", "name": "Acetonitrile", "formula": "CH3CN", "bp_c": 81.6, "safety_score": 4, "health_score": 3, "env_score": 3, "tier": "Problematic", "greener_replacement": "Use EtOH/H2O or acetone where HPLC permits"},
    {"id": "solv-heptane", "name": "n-Heptane", "formula": "C7H16", "bp_c": 98.4, "safety_score": 6, "health_score": 2, "env_score": 7, "tier": "Problematic", "greener_replacement": "Replaces neurotoxic n-Hexane"},
    {"id": "solv-toluene", "name": "Toluene", "formula": "C7H8", "bp_c": 110.6, "safety_score": 5, "health_score": 6, "env_score": 3, "tier": "Problematic", "greener_replacement": "Replace with p-Cymene or Anisole when possible"},
    {"id": "solv-thf", "name": "Tetrahydrofuran (THF)", "formula": "C4H8O", "bp_c": 66.0, "safety_score": 6, "health_score": 7, "env_score": 5, "tier": "Problematic", "greener_replacement": "2-MeTHF or CPME (Cyclopentyl methyl ether)"},
    {"id": "solv-dcm", "name": "Dichloromethane (DCM)", "formula": "CH2Cl2", "bp_c": 39.6, "safety_score": 1, "health_score": 7, "env_score": 7, "tier": "Hazardous", "greener_replacement": "Ethyl Acetate, 2-MeTHF, or EtOAc/Heptane blend"},
    {"id": "solv-hexane", "name": "n-Hexane (Neurotoxic)", "formula": "C6H14", "bp_c": 68.7, "safety_score": 8, "health_score": 7, "env_score": 7, "tier": "Hazardous", "greener_replacement": "n-Heptane or Cyclohexane"},
    {"id": "solv-dmf", "name": "N,N-Dimethylformamide (SVHC Reprotoxin)", "formula": "DMF", "bp_c": 153.0, "safety_score": 3, "health_score": 9, "env_score": 5, "tier": "Hazardous", "greener_replacement": "DMSO, Sulfolane, Cyrene, or EtOAc"},
    {"id": "solv-et2o", "name": "Diethyl Ether", "formula": "Et2O", "bp_c": 34.6, "safety_score": 10, "health_score": 3, "env_score": 7, "tier": "Hazardous", "greener_replacement": "MTBE, 2-MeTHF, or CPME (higher flash point)"},
    {"id": "solv-benzene", "name": "Benzene (Carcinogen Cat. 1A)", "formula": "C6H6", "bp_c": 80.1, "safety_score": 6, "health_score": 10, "env_score": 5, "tier": "Highly Hazardous", "greener_replacement": "Toluene, Anisole, or Dimethyl Carbonate"},
    {"id": "solv-chcl3", "name": "Chloroform (Carcinogen / Ozone)", "formula": "CHCl3", "bp_c": 61.2, "safety_score": 2, "health_score": 9, "env_score": 7, "tier": "Highly Hazardous", "greener_replacement": "Ethyl Acetate or 2-MeTHF"},
)

GREEN_PROCESS_BENCHMARKS: Tuple[dict, ...] = (
    {
        "id": "proc-sildenafil-comm",
        "name": "Sildenafil Commercial Process (Pfizer Green Winner)",
        "product_mass_kg": 1.0,
        "reactants_mass_kg": 1.38,
        "stoich_reactants_mw_sum": 524.6,
        "product_mw": 474.58,
        "solvent_id": "solv-etoac",
        "solvent_mass_kg": 4.8,
        "solvent_recovery_fraction": 0.85,
        "aqueous_waste_kg": 1.5,
    },
    {
        "id": "proc-discovery-medchem",
        "name": "Typical Discovery Med-Chem Column Route (DCM/Hexane)",
        "product_mass_kg": 1.0,
        "reactants_mass_kg": 3.4,
        "stoich_reactants_mw_sum": 485.0,
        "product_mw": 280.3,
        "solvent_id": "solv-dcm",
        "solvent_mass_kg": 95.0,
        "solvent_recovery_fraction": 0.0,
        "aqueous_waste_kg": 24.0,
    },
    {
        "id": "proc-ibuprofen-bhc",
        "name": "Ibuprofen BHC 3-Step Catalytic Process",
        "product_mass_kg": 1.0,
        "reactants_mass_kg": 1.29,
        "stoich_reactants_mw_sum": 266.3,
        "product_mw": 206.28,
        "solvent_id": "solv-ethanol",
        "solvent_mass_kg": 3.2,
        "solvent_recovery_fraction": 0.88,
        "aqueous_waste_kg": 0.6,
    },
)
