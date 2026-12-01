"""
API Schemas re-exporting Chemical Hazard & Safety Compatibility Matrix structures.
"""
from services.chemistry.app.models.chemical_safety import (
    CompatibilityGroup,
    HazardInteractionWarning,
    HazardSeverity,
    NfpaDiamond,
    ReagentSafetyProfile,
    SafetyCompatibilityRequest,
    SafetyCompatibilityResponse,
    StorageSegregationGroup,
)

__all__ = [
    "CompatibilityGroup",
    "HazardInteractionWarning",
    "HazardSeverity",
    "NfpaDiamond",
    "ReagentSafetyProfile",
    "SafetyCompatibilityRequest",
    "SafetyCompatibilityResponse",
    "StorageSegregationGroup",
]
