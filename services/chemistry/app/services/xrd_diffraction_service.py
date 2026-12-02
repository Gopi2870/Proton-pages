"""
X-Ray Powder Diffraction & Bragg's Law Indexing Service.
"""
import math
from typing import List
from services.chemistry.app.data.xrd_diffraction_data import XRD_CRYSTALS
from services.chemistry.app.models.xrd_diffraction import (
    XrdCrystalSpec,
    XrdPeakPoint,
    XrdSimulationRequest,
    XrdSimulationResponse,
)


class XrdDiffractionService:
    """Computes Bragg 2-theta peaks, systematic absences, and Scherrer FWHM broadening."""

    def __init__(self) -> None:
        self._crystals = {item["id"]: XrdCrystalSpec(**item) for item in XRD_CRYSTALS}

    def list_crystals(self) -> List[XrdCrystalSpec]:
        return list(self._crystals.values())

    def _is_allowed(self, lattice_type: str, h: int, k: int, l: int) -> bool:
        if h == 0 and k == 0 and l == 0:
            return False
        if lattice_type == "Simple Cubic":
            return True
        if lattice_type == "BCC":
            return (h + k + l) % 2 == 0
        parities = {h % 2, k % 2, l % 2}
        if len(parities) != 1:
            return False
        if lattice_type == "Diamond Cubic":
            return (h % 2 == 1) or ((h + k + l) % 4 == 0)
        return True

    def simulate(self, req: XrdSimulationRequest) -> XrdSimulationResponse:
        if req.crystal_id not in self._crystals:
            raise KeyError(f"Unknown crystal_id: {req.crystal_id}")

        crystal = self._crystals[req.crystal_id]
        peaks: List[XrdPeakPoint] = []
        seen_q2 = set()

        for h in range(0, 5):
            for k in range(0, h + 1):
                for l in range(0, k + 1):
                    if not self._is_allowed(crystal.lattice_type, h, k, l):
                        continue
                    q2 = h * h + k * k + l * l
                    if q2 == 0 or q2 in seen_q2:
                        continue
                    seen_q2.add(q2)
                    d = crystal.a_angstrom / math.sqrt(q2)
                    sin_theta = req.wavelength_angstrom / (2.0 * d)
                    if sin_theta >= 0.99:
                        continue
                    theta_rad = math.asin(sin_theta)
                    two_theta = math.degrees(2.0 * theta_rad)
                    if two_theta < 10.0 or two_theta > 120.0:
                        continue

                    # Scherrer equation: beta (rad) = K * lambda / (D_angstrom * cos(theta))
                    d_nm_to_ang = req.crystallite_size_nm * 10.0
                    fwhm_rad = (0.9 * req.wavelength_angstrom) / (d_nm_to_ang * math.cos(theta_rad))
                    fwhm_deg = math.degrees(fwhm_rad)
                    intensity = round(100.0 / (1.0 + 0.08 * q2), 1)
                    peaks.append(
                        XrdPeakPoint(
                            h=h,
                            k=k,
                            l=l,
                            d_spacing_angstrom=round(d, 4),
                            two_theta_deg=round(two_theta, 2),
                            fwhm_deg=round(fwhm_deg, 3),
                            relative_intensity=intensity,
                        )
                    )

        peaks.sort(key=lambda p: p.two_theta_deg)
        return XrdSimulationResponse(
            crystal=crystal,
            wavelength_angstrom=req.wavelength_angstrom,
            crystallite_size_nm=req.crystallite_size_nm,
            peaks=peaks[:12],
        )
