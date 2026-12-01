"""
Curated Quantitative Analytical Chemistry Reference Data:
EDTA Stepwise Protonation Constants (H6Y^2+, 0.1 M ionic strength) and
Metal-EDTA Log Formation Constants (log Kf) with Metallochromic Indicators.
"""
from typing import Tuple

# Harris Quantitative Chemical Analysis (Table 12-1 / EDTA H6Y^2+ system)
EDTA_PKA_STEPS: Tuple[float, ...] = (0.0, 1.50, 2.00, 2.69, 6.13, 10.37)

METAL_EDTA_COMPLEXES: Tuple[dict, ...] = (
    {"id": "edta-fe3", "metal_ion": "Fe3+", "name": "Iron(III)", "charge": 3, "log_kf": 25.10, "recommended_ph": 2.5, "indicator": "Sulfosalicylic Acid / Variamine Blue", "notes": "Titrated in strongly acidic solution (pH 2-3) before Fe(OH)3 precipitates."},
    {"id": "edta-hg2", "metal_ion": "Hg2+", "name": "Mercury(II)", "charge": 2, "log_kf": 21.50, "recommended_ph": 5.5, "indicator": "Xylenol Orange", "notes": "Very strong chelate titratable in hexamine pH 5-6 buffer."},
    {"id": "edta-cu2", "metal_ion": "Cu2+", "name": "Copper(II)", "charge": 2, "log_kf": 18.78, "recommended_ph": 8.0, "indicator": "Murexide / PAN", "notes": "NH3 auxiliary ligand prevents Cu(OH)2 precipitation near pH 8-9."},
    {"id": "edta-ni2", "metal_ion": "Ni2+", "name": "Nickel(II)", "charge": 2, "log_kf": 18.40, "recommended_ph": 9.5, "indicator": "Murexide (Yellow -> Violet)", "notes": "Slow exchange kinetics sometimes warmed to 50 C."},
    {"id": "edta-pb2", "metal_ion": "Pb2+", "name": "Lead(II)", "charge": 2, "log_kf": 18.00, "recommended_ph": 5.5, "indicator": "Xylenol Orange (Red -> Yellow)", "notes": "Acetate or hexamine buffer prevents hydrolysis at pH 5-6."},
    {"id": "edta-zn2", "metal_ion": "Zn2+", "name": "Zinc(II)", "charge": 2, "log_kf": 16.50, "recommended_ph": 10.0, "indicator": "Eriochrome Black T (Wine -> Blue)", "notes": "Classic pH 10 NH3/NH4Cl buffer standardization against primary Zn."},
    {"id": "edta-cd2", "metal_ion": "Cd2+", "name": "Cadmium(II)", "charge": 2, "log_kf": 16.50, "recommended_ph": 10.0, "indicator": "Eriochrome Black T / Calmagite", "notes": "Quantitative chelation at pH 7-10."},
    {"id": "edta-co2", "metal_ion": "Co2+", "name": "Cobalt(II)", "charge": 2, "log_kf": 16.45, "recommended_ph": 6.0, "indicator": "Xylenol Orange / Murexide", "notes": "Can be selectively masked with ascorbic acid/CN-."},
    {"id": "edta-al3", "metal_ion": "Al3+", "name": "Aluminum(III)", "charge": 3, "log_kf": 16.40, "recommended_ph": 4.5, "indicator": "Back-titration w/ Zn2+ (Dithizone)", "notes": "Slow substitution Kinetics: requires boiling + excess EDTA back-titration."},
    {"id": "edta-fe2", "metal_ion": "Fe2+", "name": "Iron(II)", "charge": 2, "log_kf": 14.30, "recommended_ph": 6.5, "indicator": "Variamine Blue (with Ascorbate)", "notes": "Maintain reducing environment to avoid air oxidation to Fe3+."},
    {"id": "edta-mn2", "metal_ion": "Mn2+", "name": "Manganese(II)", "charge": 2, "log_kf": 13.89, "recommended_ph": 10.0, "indicator": "Eriochrome Black T + Hydroxylamine", "notes": "Hydroxylamine HCl prevents MnO2 oxidation in basic buffer."},
    {"id": "edta-ca2", "metal_ion": "Ca2+", "name": "Calcium(II) (Water Hardness)", "charge": 2, "log_kf": 10.65, "recommended_ph": 12.0, "indicator": "Patton-Reeders / Calcon (pH 12)", "notes": "At pH 12 Mg(OH)2 precipitates, enabling Ca2+ selective determination."},
    {"id": "edta-mg2", "metal_ion": "Mg2+", "name": "Magnesium(II) (Total Hardness)", "charge": 2, "log_kf": 8.79, "recommended_ph": 10.0, "indicator": "Calmagite / Eriochrome Black T", "notes": "Lowest Kf among common divalent metals; requires pH >= 9.5 for sharp endpoint."},
    {"id": "edta-ba2", "metal_ion": "Ba2+", "name": "Barium(II)", "charge": 2, "log_kf": 7.88, "recommended_ph": 11.0, "indicator": "Phthalein Complexone", "notes": "Requires strongly basic pH 11+ because log Kf < 8."},
)
