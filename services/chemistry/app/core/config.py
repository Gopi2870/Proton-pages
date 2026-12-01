"""
Application Configuration for the Chemistry Engine.
"""
import os
from dataclasses import dataclass, field
from typing import List


def _parse_cors_origins() -> List[str]:
    raw = os.getenv(
        "CORS_ORIGINS",
        "http://localhost:5173,http://127.0.0.1:5173,http://localhost:3000,http://127.0.0.1:3000",
    )
    return [origin.strip() for origin in raw.split(",") if origin.strip()]


@dataclass
class ChemistryConfig:
    APP_NAME: str = "Proton Pages Chemistry Engine"
    API_V1_PREFIX: str = "/api/v1/chemistry"
    VERSION: str = "1.0.0"
    DEBUG: bool = os.getenv("DEBUG", "False").lower() in ("true", "1", "t")
    MAX_FORMULA_LENGTH: int = 256
    MAX_EQUATION_SPECIES: int = 30
    NUMERICAL_TOLERANCE: float = 1e-4
    CORS_ORIGINS: List[str] = field(default_factory=_parse_cors_origins)

config = ChemistryConfig()
