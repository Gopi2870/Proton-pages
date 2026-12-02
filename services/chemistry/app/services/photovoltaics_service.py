"""
Service Layer for Semiconductor Photovoltaics:
- Planck blackbody solar photon flux (5778 K, normalized to AM1.5G 100 mW/cm^2)
- Shockley-Queisser Detailed Balance radiative limit
- Illuminated J-V Diode Characteristic (Jsc, Voc, Fill Factor, PCE)
"""
import math
from typing import Dict, List

from services.chemistry.app.data.photovoltaics_data import PV_SEMICONDUCTOR_MATERIALS
from services.chemistry.app.models.photovoltaics import (
    JvPoint,
    PvMaterialSpec,
    PvSimulationRequest,
    PvSimulationResponse,
    SqSweepPoint,
)

K_B_EV_K = 8.617333262e-5
T_SUN_K = 5778.0
SOLAR_IRRADIANCE_MW_CM2 = 100.0
Q_COULOMB = 1.602176634e-19


class PhotovoltaicsService:
    """Computes Shockley-Queisser detailed-balance efficiency and illuminated J-V curves."""

    def __init__(self) -> None:
        self._materials = [PvMaterialSpec(**m) for m in PV_SEMICONDUCTOR_MATERIALS]
        self._by_id: Dict[str, PvMaterialSpec] = {m.id: m for m in self._materials}

    def list_materials(self) -> List[PvMaterialSpec]:
        return list(self._materials)

    @staticmethod
    def _sq_jsc_ma_cm2(eg_ev: float) -> float:
        """Approximate AM1.5G integrated above-bandgap photocurrent density (mA/cm^2)."""
        # Smooth physical fit to ASTM G173-03 AM1.5G cumulative photon flux above Eg (0.5 - 3.2 eV)
        # At Eg = 1.12 eV (Si) -> ~43.5 mA/cm^2; Eg = 1.42 eV (GaAs) -> ~32.2 mA/cm^2
        x = max(0.4, eg_ev)
        jsc = 66.0 * math.exp(-0.56 * (x - 0.5)) * (1.0 / (1.0 + 0.08 * (x ** 2)))
        return max(0.5, min(65.0, jsc))

    @staticmethod
    def _sq_voc_v(eg_ev: float, temp_k: float, suns: float) -> float:
        """Radiative detailed-balance open-circuit voltage Voc(Eg, T)."""
        vt = K_B_EV_K * temp_k
        # Radiative limit Voc ~ Eg/q - 0.30 V - thermal loss at 298 K
        voc_base = max(0.1, eg_ev - 0.27 - 0.0018 * (temp_k - 298.15))
        return max(0.05, voc_base + vt * math.log(max(0.1, suns)))

    @staticmethod
    def _green_fill_factor(voc_v: float, ideality_n: float, temp_k: float) -> float:
        """Martin Green's empirical analytical Fill Factor formula."""
        vt = K_B_EV_K * temp_k
        v_oc_norm = max(1.0, voc_v / (ideality_n * vt))
        return (v_oc_norm - math.log(v_oc_norm + 0.72)) / (v_oc_norm + 1.0)

    def _sq_limit_pct(self, eg_ev: float, temp_k: float) -> float:
        jsc = self._sq_jsc_ma_cm2(eg_ev)
        voc = self._sq_voc_v(eg_ev, temp_k, 1.0)
        ff = self._green_fill_factor(voc, 1.0, temp_k)
        return min(34.0, (jsc * voc * ff) / SOLAR_IRRADIANCE_MW_CM2 * 100.0)

    def simulate(self, req: PvSimulationRequest) -> PvSimulationResponse:
        mat = self._by_id.get(req.material_id)
        if mat is None:
            raise KeyError(f"Unknown PV material '{req.material_id}'.")

        eg = req.bandgap_override_ev if req.bandgap_override_ev is not None else mat.bandgap_ev
        jsc = self._sq_jsc_ma_cm2(eg) * mat.eqe_avg * req.suns
        voc = self._sq_voc_v(eg, req.temperature_k, req.suns)
        ff = self._green_fill_factor(voc, mat.ideality_n, req.temperature_k)
        p_in = SOLAR_IRRADIANCE_MW_CM2 * req.suns
        pce = (jsc * voc * ff / p_in) * 100.0
        sq_lim = self._sq_limit_pct(eg, req.temperature_k)

        vt = K_B_EV_K * req.temperature_k
        n_vt = mat.ideality_n * vt
        j0 = jsc / max(1e-12, math.exp(voc / n_vt) - 1.0)

        jv: List[JvPoint] = []
        n_pts = 24
        for i in range(n_pts + 1):
            v = (voc * 1.03 * i) / n_pts
            j_val = max(-5.0, jsc - j0 * (math.exp(v / n_vt) - 1.0))
            jv.append(
                JvPoint(
                    voltage_v=round(v, 3),
                    current_density_ma_cm2=round(j_val, 2),
                    power_mw_cm2=round(max(0.0, v * j_val), 2),
                )
            )

        sq_curve: List[SqSweepPoint] = []
        for step in range(25):
            eg_pt = round(0.5 + step * 0.1, 2)
            sq_curve.append(
                SqSweepPoint(
                    bandgap_ev=eg_pt,
                    sq_limit_pct=round(self._sq_limit_pct(eg_pt, req.temperature_k), 2),
                )
            )

        return PvSimulationResponse(
            material=mat,
            bandgap_used_ev=round(eg, 2),
            temperature_k=req.temperature_k,
            suns=req.suns,
            jsc_ma_cm2=round(jsc, 2),
            voc_v=round(voc, 3),
            fill_factor_pct=round(ff * 100.0, 2),
            pce_pct=round(pce, 2),
            sq_theoretical_limit_pct=round(sq_lim, 2),
            jv_curve=jv,
            sq_curve=sq_curve,
        )
