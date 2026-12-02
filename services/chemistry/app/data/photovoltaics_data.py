"""
Curated Photovoltaic Semiconductor Materials & AM1.5G Solar Spectrum Reference Constants
for Shockley-Queisser Detailed Balance & J-V Diode Modeling.
"""
from typing import Tuple

PV_SEMICONDUCTOR_MATERIALS: Tuple[dict, ...] = (
    {"id": "pv-si", "name": "Crystalline Silicon (c-Si)", "formula": "Si", "bandgap_ev": 1.12, "record_pce_pct": 26.8, "ideality_n": 1.15, "eqe_avg": 0.94, "notes": "Indirect bandgap dominant commercial wafer PV."},
    {"id": "pv-gaas", "name": "Gallium Arsenide (GaAs)", "formula": "GaAs", "bandgap_ev": 1.42, "record_pce_pct": 29.1, "ideality_n": 1.05, "eqe_avg": 0.97, "notes": "Direct bandgap near the single-junction Shockley-Queisser optimum."},
    {"id": "pv-mapbi3", "name": "Methylammonium Lead Iodide Perovskite", "formula": "MAPbI3", "bandgap_ev": 1.55, "record_pce_pct": 26.1, "ideality_n": 1.25, "eqe_avg": 0.93, "notes": "Halide perovskite with steep Urbach tail and high Voc/Eg ratio."},
    {"id": "pv-cdte", "name": "Cadmium Telluride (CdTe)", "formula": "CdTe", "bandgap_ev": 1.45, "record_pce_pct": 22.4, "ideality_n": 1.35, "eqe_avg": 0.90, "notes": "Thin-film direct-gap commercial utility-scale absorber."},
    {"id": "pv-cigs", "name": "Copper Indium Gallium Selenide (CIGS)", "formula": "Cu(In,Ga)Se2", "bandgap_ev": 1.15, "record_pce_pct": 23.6, "ideality_n": 1.30, "eqe_avg": 0.91, "notes": "Tunable chalcopyrite thin-film absorber."},
    {"id": "pv-widegap-perov", "name": "Wide-Gap Mixed-Halide Perovskite (Tandem Top)", "formula": "FA0.8Cs0.2Pb(I0.6Br0.4)3", "bandgap_ev": 1.72, "record_pce_pct": 20.5, "ideality_n": 1.30, "eqe_avg": 0.90, "notes": "Optimized top-cell absorber for 2-terminal Perovskite/Si tandems."},
    {"id": "pv-ge", "name": "Germanium (Bottom Junction)", "formula": "Ge", "bandgap_ev": 0.67, "record_pce_pct": 8.5, "ideality_n": 1.20, "eqe_avg": 0.85, "notes": "Infrared bottom cell in III-V triple-junction space arrays."},
)
