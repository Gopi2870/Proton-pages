"""
Service Layer for Asymmetric Catalysis Thermodynamics (Eyring DeltaDeltaG-ddagger),
Kagan Non-Linear Effects (NLE), and Gaussian Chiral HPLC Simulation.
"""
import math
from typing import Dict, List

from services.chemistry.app.data.asymmetric_catalysis_data import ASYMMETRIC_CATALYSTS
from services.chemistry.app.models.asymmetric_catalysis import (
    AsymmetricAnalysisRequest,
    AsymmetricAnalysisResponse,
    AsymmetricCatalystSpec,
    HplcPoint,
    NlePoint,
)

R_KJ_MOL_K = 8.314462618e-3


class AsymmetricCatalysisService:
    """Computes temperature-dependent %ee, Kagan NLE scaling, and chiral HPLC traces."""

    def __init__(self) -> None:
        self._catalysts = [AsymmetricCatalystSpec(**c) for c in ASYMMETRIC_CATALYSTS]
        self._by_id: Dict[str, AsymmetricCatalystSpec] = {c.id: c for c in self._catalysts}

    def list_catalysts(self) -> List[AsymmetricCatalystSpec]:
        return list(self._catalysts)

    @staticmethod
    def _nle_scaled_ee(ee_max_pct: float, ee_cat_pct: float, kagan_g: float) -> float:
        """Kagan ML2 non-linear amplification/depletion mapping ee_cat in [0, 100] -> %ee_prod."""
        x = max(0.0, min(1.0, ee_cat_pct / 100.0))
        if abs(kagan_g) < 1e-6:
            return ee_max_pct * x
        if kagan_g > 0:
            # Hyperbolic amplification curve approximating meso-heterochiral dimer sequestration
            amplified = ((1.0 + kagan_g) * x) / (1.0 + kagan_g * x)
            return ee_max_pct * min(1.0, amplified)
        # Negative NLE curve (1 + g) < 1 attenuation when inactive racemate competes faster
        attenuated = ((1.0 + kagan_g) * x) / (1.0 + kagan_g * x)
        return ee_max_pct * max(0.0, min(1.0, attenuated))

    def analyze(self, req: AsymmetricAnalysisRequest) -> AsymmetricAnalysisResponse:
        cat = self._by_id.get(req.catalyst_id)
        if cat is None:
            raise KeyError(f"Unknown asymmetric catalyst '{req.catalyst_id}'.")

        ddg = (
            req.delta_delta_g_override_kj_mol
            if req.delta_delta_g_override_kj_mol is not None
            else cat.delta_delta_g_kj_mol
        )
        # Boltzmann / Eyring ratio of competing diastereomeric TS: k_major/k_minor = exp(ddG / RT)
        er_max = math.exp(ddg / (R_KJ_MOL_K * req.temperature_k))
        ee_max_pct = ((er_max - 1.0) / (er_max + 1.0)) * 100.0

        ee_actual = self._nle_scaled_ee(ee_max_pct, req.catalyst_ee_pct, cat.kagan_g_factor)
        major_pct = 50.0 + 0.5 * ee_actual
        minor_pct = 50.0 - 0.5 * ee_actual

        # Chiral HPLC chromatogram between t_min = min(t)-2.5 and max(t)+2.5
        sigma = 0.24
        t_start = max(1.0, cat.t_major_min - 2.5)
        t_end = cat.t_minor_min + 2.5
        n_pts = 90
        step = (t_end - t_start) / n_pts
        hplc: List[HplcPoint] = []
        for i in range(n_pts + 1):
            t = t_start + i * step
            g1 = (major_pct / 100.0) * 180.0 * math.exp(-0.5 * ((t - cat.t_major_min) / sigma) ** 2)
            g2 = (minor_pct / 100.0) * 180.0 * math.exp(-0.5 * ((t - cat.t_minor_min) / sigma) ** 2)
            hplc.append(HplcPoint(time_min=round(t, 2), uv_signal_mau=round(g1 + g2, 2)))

        # Rs = (t2 - t1) / (4 * sigma) assuming symmetric peak width 4*sigma
        rs = (cat.t_minor_min - cat.t_major_min) / (4.0 * sigma)

        nle_curve: List[NlePoint] = []
        for pct in range(0, 105, 10):
            prod_ee = self._nle_scaled_ee(ee_max_pct, float(pct), cat.kagan_g_factor)
            lin_ref = ee_max_pct * (pct / 100.0)
            nle_curve.append(
                NlePoint(
                    catalyst_ee_pct=float(pct),
                    product_ee_pct=round(prod_ee, 2),
                    linear_reference_pct=round(lin_ref, 2),
                )
            )

        return AsymmetricAnalysisResponse(
            catalyst=cat,
            temperature_k=req.temperature_k,
            delta_delta_g_used_kj_mol=round(ddg, 2),
            enantiomeric_ratio_max=round(er_max, 2),
            enantiomeric_excess_pct=round(ee_actual, 2),
            major_enantiomer_pct=round(major_pct, 2),
            minor_enantiomer_pct=round(minor_pct, 2),
            hplc_resolution_rs=round(rs, 2),
            hplc_chromatogram=hplc,
            nle_curve=nle_curve,
        )
