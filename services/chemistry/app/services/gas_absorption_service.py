import math
from typing import List

from app.models.gas_absorption import (
    AbsorptionProfilePoint,
    GasAbsorptionRequest,
    GasAbsorptionResponse,
)


class GasAbsorptionService:
    """Scientific engine for Packed-Column Gas Absorption (Colburn NTU / HTU)."""

    @classmethod
    def simulate(cls, req: GasAbsorptionRequest) -> GasAbsorptionResponse:
        g = req.gas_flow_mol_s
        l = req.liquid_flow_mol_s
        m = req.henry_slope_m
        y_in = req.inlet_gas_mole_frac
        y_out = y_in * (1.0 - req.target_removal_pct / 100.0)

        a = l / (m * g)
        if abs(a - 1.0) < 1e-5:
            ntu_og = (y_in - y_out) / max(y_out, 1e-9)
        else:
            ratio = (y_in / max(y_out, 1e-9)) * (1.0 - 1.0 / a) + (1.0 / a)
            ntu_og = math.log(max(1.0001, ratio)) / (1.0 - 1.0 / a)

        packing_height = ntu_og * req.htu_og_m
        x_out = (g / l) * (y_in - y_out)

        profile: List[AbsorptionProfilePoint] = []
        for i in range(11):
            frac = i / 10.0
            y_z = y_in * ((y_out / y_in) ** frac)
            x_z = x_out * (1.0 - frac)
            profile.append(
                AbsorptionProfilePoint(
                    height_frac=round(frac, 2),
                    gas_mole_frac=round(y_z, 5),
                    liquid_mole_frac=round(x_z, 5),
                )
            )

        return GasAbsorptionResponse(
            absorption_factor_a=round(a, 4),
            outlet_gas_mole_frac=round(y_out, 6),
            outlet_liquid_mole_frac=round(x_out, 5),
            ntu_og=round(ntu_og, 3),
            packing_height_m=round(packing_height, 3),
            profile=profile,
        )
