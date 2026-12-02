"""
Chemical Process Safety & Toxicology Assessment Service.
"""
from typing import List
from services.chemistry.app.data.toxicology_compendium_data import TOXICOLOGY_SUBSTANCES
from services.chemistry.app.models.toxicology_compendium import (
    ExposureAssessmentRequest,
    ExposureAssessmentResponse,
    ToxicologySubstanceSpec,
)


class ToxicologyCompendiumService:
    """Evaluates 8-hour TWA exposure, IDLH margin, and Saturated Vapor Hazard Ratio."""

    def __init__(self) -> None:
        self._substances = {item["id"]: ToxicologySubstanceSpec(**item) for item in TOXICOLOGY_SUBSTANCES}

    def list_substances(self) -> List[ToxicologySubstanceSpec]:
        return list(self._substances.values())

    def assess_exposure(self, req: ExposureAssessmentRequest) -> ExposureAssessmentResponse:
        if req.substance_id not in self._substances:
            raise KeyError(f"Unknown substance_id: {req.substance_id}")

        sub = self._substances[req.substance_id]
        twa_8hr = req.measured_concentration_ppm * (req.exposure_hours / 8.0)
        tlv_ratio = twa_8hr / sub.tlv_twa_ppm
        idlh_ratio = req.measured_concentration_ppm / sub.idlh_ppm
        svc_ppm = (sub.vapor_pressure_mmhg_25c / 760.0) * 1_000_000.0
        vhr = svc_ppm / sub.tlv_twa_ppm

        if idlh_ratio >= 1.0:
            risk = "CRITICAL: Immediately Dangerous to Life or Health (IDLH)"
            rec = "Evacuate immediately; SCBA/supplied-air respirator and emergency containment required."
        elif tlv_ratio >= 1.0:
            risk = "HIGH: Exceeds ACGIH TLV-TWA"
            rec = "Implement local exhaust ventilation (LEV), closed-system transfer, and respiratory PPE."
        elif tlv_ratio >= 0.5:
            risk = "MODERATE: Action Level (>= 50% TLV-TWA)"
            rec = "Increase air changes per hour (ACH) and perform continuous personal air monitoring."
        else:
            risk = "LOW: Within ACGIH TLV-TWA"
            rec = "Maintain standard laboratory fume hood operation and periodic monitoring."

        return ExposureAssessmentResponse(
            substance=sub,
            twa_8hr_ppm=round(twa_8hr, 4),
            tlv_ratio=round(tlv_ratio, 3),
            idlh_ratio=round(idlh_ratio, 4),
            saturated_vapor_ppm=round(svc_ppm, 1),
            vapor_hazard_ratio=round(vhr, 1),
            risk_classification=risk,
            control_recommendation=rec,
        )
