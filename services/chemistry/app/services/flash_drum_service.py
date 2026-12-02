from typing import List

from app.models.flash_drum import (
    FlashComponentResult,
    FlashDrumRequest,
    FlashDrumResponse,
)


class FlashDrumService:
    """Scientific engine for Isothermal Flash Drum (Rachford-Rice Newton-Raphson Solver)."""

    @classmethod
    def simulate(cls, req: FlashDrumRequest) -> FlashDrumResponse:
        total_z = sum(c.z_feed for c in req.components)
        comps = [
            (c.name, c.z_feed / total_z, c.k_value)
            for c in req.components
        ]

        f_0 = sum(z * (k - 1.0) for _, z, k in comps)
        f_1 = sum(z * (k - 1.0) / k for _, z, k in comps)

        if f_0 <= 0.0:
            psi = 0.0
            state = "Subcooled Liquid"
        elif f_1 >= 0.0:
            psi = 1.0
            state = "Superheated Vapor"
        else:
            state = "Two-Phase VLE"
            psi = 0.5
            for _ in range(30):
                f_val = sum(z * (k - 1.0) / (1.0 + psi * (k - 1.0)) for _, z, k in comps)
                df_val = -sum(
                    z * ((k - 1.0) ** 2) / ((1.0 + psi * (k - 1.0)) ** 2)
                    for _, z, k in comps
                )
                if abs(df_val) < 1e-12:
                    break
                psi_next = psi - f_val / df_val
                psi = max(0.0, min(1.0, psi_next))
                if abs(f_val) < 1e-8:
                    break

        results: List[FlashComponentResult] = []
        for name, z, k in comps:
            x_i = z / (1.0 + psi * (k - 1.0))
            y_i = k * x_i
            results.append(
                FlashComponentResult(
                    name=name,
                    z_feed=round(z, 4),
                    k_value=round(k, 3),
                    x_liquid=round(x_i, 4),
                    y_vapor=round(y_i, 4),
                )
            )

        v_flow = req.feed_flow_mol_s * psi
        l_flow = req.feed_flow_mol_s * (1.0 - psi)

        return FlashDrumResponse(
            vapor_fraction_v_f=round(psi, 5),
            vapor_flow_mol_s=round(v_flow, 2),
            liquid_flow_mol_s=round(l_flow, 2),
            phase_state=state,
            components=results,
        )
