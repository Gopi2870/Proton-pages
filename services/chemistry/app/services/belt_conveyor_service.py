from services.chemistry.app.models.belt_conveyor import (
    BeltConveyorRequest,
    BeltConveyorResponse,
)


class BeltConveyorService:
    @staticmethod
    def simulate(req: BeltConveyorRequest) -> BeltConveyorResponse:
        # CEMA / DIN 22101 belt conveyor power:
        # Mass flow in kg/s
        m_dot = req.mass_flow_tph * 1000.0 / 3600.0
        g = 9.81
        # Horizontal friction power: P_H = f * L * (m_dot * g) / 1000 [kW]
        p_horiz_kw = req.friction_factor_f * req.conveyor_length_m * m_dot * g / 1000.0
        # Lift power: P_lift = m_dot * g * H / 1000 [kW]
        p_lift_kw = m_dot * g * req.lift_height_m / 1000.0
        p_shaft_kw = p_horiz_kw + p_lift_kw
        p_motor_kw = p_shaft_kw / req.drive_efficiency
        # Effective belt tension T_e = P_shaft (W) / v (m/s) -> kN
        t_eff_kn = p_shaft_kw / req.belt_speed_m_s

        return BeltConveyorResponse(
            horizontal_power_kw=round(p_horiz_kw, 2),
            lift_power_kw=round(p_lift_kw, 2),
            total_shaft_power_kw=round(p_shaft_kw, 2),
            motor_power_kw=round(p_motor_kw, 2),
            effective_belt_tension_kn=round(t_eff_kn, 2),
        )
