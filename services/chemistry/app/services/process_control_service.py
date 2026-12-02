from collections import deque
from typing import List

from app.models.process_control import (
    ProcessControlRequest,
    ProcessControlResponse,
    ProcessControlTimePoint,
)


class ProcessControlService:
    """Closed-loop FOPDT + PID simulation and tuning engine."""

    @staticmethod
    def compute_tuning(req: ProcessControlRequest) -> tuple[float, float, float]:
        kp = req.process_gain_kp
        tau = req.time_constant_tau_s
        theta = max(0.5, req.dead_time_theta_s)

        if req.tuning_rule == "ziegler_nichols":
            kc = (1.2 * tau) / (kp * theta)
            tau_i = 2.0 * theta
            tau_d = 0.5 * theta
            return kc, tau_i, tau_d

        if req.tuning_rule == "imc":
            tau_c = max(0.8 * theta, 0.25 * tau)
            kc = (tau + 0.5 * theta) / (kp * (tau_c + 0.5 * theta))
            tau_i = tau + 0.5 * theta
            tau_d = (tau * theta) / (2.0 * tau + theta)
            return kc, tau_i, tau_d

        return req.manual_kc, req.manual_tau_i_s, req.manual_tau_d_s

    @classmethod
    def simulate(cls, req: ProcessControlRequest) -> ProcessControlResponse:
        kc, tau_i, tau_d = cls.compute_tuning(req)
        dt = 0.5
        steps = int(req.sim_duration_s / dt)
        delay_steps = max(0, int(round(req.dead_time_theta_s / dt)))
        delay_buf: deque[float] = deque([0.0] * (delay_steps + 1), maxlen=delay_steps + 1)

        y = 0.0
        integral = 0.0
        prev_err = req.setpoint_step
        iae = 0.0
        itae = 0.0
        max_y = 0.0
        settling_time = req.sim_duration_s

        trajectory: List[ProcessControlTimePoint] = []
        sample_every = max(1, steps // 40)

        for i in range(steps + 1):
            t = i * dt
            sp = req.setpoint_step
            err = sp - y
            iae += abs(err) * dt
            itae += t * abs(err) * dt

            if y > max_y:
                max_y = y

            if abs(err) > 0.02 * sp:
                settling_time = t

            p_term = kc * err
            integral += (kc / tau_i) * err * dt
            d_term = kc * tau_d * ((err - prev_err) / dt) if i > 0 else 0.0
            prev_err = err

            u = max(0.0, min(100.0, p_term + integral + d_term))
            delay_buf.append(u)
            u_delayed = delay_buf[0]

            if i % sample_every == 0 or i == steps:
                trajectory.append(
                    ProcessControlTimePoint(
                        time_s=round(t, 2),
                        setpoint=round(sp, 3),
                        process_variable=round(y, 4),
                        controller_output=round(u, 3),
                    )
                )

            # FOPDT Euler integration: tau * dy/dt + y = Kp * u(t - theta)
            dy = ((req.process_gain_kp * u_delayed - y) / req.time_constant_tau_s) * dt
            y += dy

        overshoot_pct = max(0.0, ((max_y - req.setpoint_step) / req.setpoint_step) * 100.0)

        return ProcessControlResponse(
            tuning_rule=req.tuning_rule,
            kc=round(kc, 4),
            tau_i_s=round(tau_i, 2),
            tau_d_s=round(tau_d, 2),
            overshoot_pct=round(overshoot_pct, 2),
            settling_time_s=round(settling_time, 1),
            iae=round(iae, 2),
            itae=round(itae, 1),
            trajectory=trajectory,
        )
