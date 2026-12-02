from pydantic import BaseModel, Field

class BatchDistillationRequest(BaseModel):
    initial_charge_mol: float = Field(100.0, gt=0, description="Initial still charge W0 (mol)")
    initial_mole_fraction: float = Field(0.5, gt=0.01, lt=0.99, description="Initial light-key mole fraction x0")
    final_mole_fraction: float = Field(0.15, gt=0.005, lt=0.98, description="Final residue mole fraction x_W")
    relative_volatility: float = Field(2.5, gt=1.05, description="Constant relative volatility alpha")

class BatchDistillationResponse(BaseModel):
    residue_moles: float
    distillate_moles: float
    avg_distillate_mole_fraction: float
    recovery_fraction: float
    vapor_mole_fraction_final: float
