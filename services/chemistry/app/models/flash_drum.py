from typing import List
from pydantic import BaseModel, Field


class FlashComponentInput(BaseModel):
    name: str
    z_feed: float = Field(gt=0.0, lt=1.0)
    k_value: float = Field(gt=0.01, le=100.0)


class FlashDrumRequest(BaseModel):
    """Input parameters for Isothermal Flash Drum (Rachford-Rice VLE)."""

    components: List[FlashComponentInput] = Field(
        default_factory=lambda: [
            FlashComponentInput(name="Propane", z_feed=0.30, k_value=3.2),
            FlashComponentInput(name="n-Butane", z_feed=0.45, k_value=1.15),
            FlashComponentInput(name="n-Pentane", z_feed=0.25, k_value=0.42),
        ],
        min_length=2,
        max_length=10,
    )
    feed_flow_mol_s: float = Field(default=100.0, gt=0.1, le=10000.0)


class FlashComponentResult(BaseModel):
    name: str
    z_feed: float
    k_value: float
    x_liquid: float
    y_vapor: float


class FlashDrumResponse(BaseModel):
    vapor_fraction_v_f: float
    vapor_flow_mol_s: float
    liquid_flow_mol_s: float
    phase_state: str
    components: List[FlashComponentResult]
