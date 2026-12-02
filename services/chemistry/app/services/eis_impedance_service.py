"""
Electrochemical Impedance Spectroscopy (EIS) Randles-Warburg Service.
"""
import math
from typing import List
from services.chemistry.app.models.eis_impedance import (
    EisFrequencyPoint,
    EisSimulationRequest,
    EisSimulationResponse,
)


class EisImpedanceService:
    """Computes complex Randles-Warburg impedance Z(w) across logarithmic frequency sweeps."""

    def simulate(self, req: EisSimulationRequest) -> EisSimulationResponse:
        cdl_f = req.cdl_uf * 1e-6
        n_pts = 25
        log_min = math.log10(req.freq_min_hz)
        log_max = math.log10(req.freq_max_hz)
        points: List[EisFrequencyPoint] = []

        for i in range(n_pts):
            log_f = log_min + (log_max - log_min) * (i / (n_pts - 1))
            freq = 10.0 ** log_f
            omega = 2.0 * math.pi * freq

            # Warburg impedance: Zw = sigma / sqrt(w) * (1 - j)
            w_mag = req.warburg_sigma / math.sqrt(omega)
            z_f = complex(req.rct_ohm + w_mag, -w_mag)
            y_total = (1.0 / z_f) + complex(0.0, omega * cdl_f)
            z_total = complex(req.rs_ohm, 0.0) + (1.0 / y_total)

            z_real = z_total.real
            z_imag_neg = -z_total.imag
            z_mag = abs(z_total)
            phase_deg = math.degrees(math.atan2(z_total.imag, z_total.real))

            points.append(
                EisFrequencyPoint(
                    frequency_hz=round(freq, 4),
                    z_real_ohm=round(z_real, 3),
                    z_imag_neg_ohm=round(z_imag_neg, 3),
                    z_mag_ohm=round(z_mag, 3),
                    phase_deg=round(phase_deg, 2),
                )
            )

        char_freq = 1.0 / (2.0 * math.pi * req.rct_ohm * cdl_f)
        return EisSimulationResponse(
            characteristic_freq_hz=round(char_freq, 2),
            semicircle_peak_neg_z_imag_ohm=round(req.rct_ohm / 2.0, 2),
            low_freq_z_real_ohm=points[0].z_real_ohm,
            points=points,
        )
