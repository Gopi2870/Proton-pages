from pydantic import BaseModel, Field

class FlotationRequest(BaseModel):
    rate_constant_min_inv: float = Field(0.45, gt=0, description="First-order flotation rate constant k (1/min)")
    residence_time_min: float = Field(4.0, gt=0, description="Mean cell residence time tau (min)")
    num_cells_in_series: int = Field(4, ge=1, le=20, description="Number of flotation cells in bank N")
    max_recovery_fraction: float = Field(0.92, gt=0.1, le=1.0, description="Ultimate recoverable fraction R_inf")
    feed_grade_pct: float = Field(1.5, gt=0, lt=100, description="Feed ore grade (%)")

class FlotationResponse(BaseModel):
    bank_recovery_fraction: float
    single_cell_recovery: float
    tailings_grade_pct: float
    enrichment_ratio: float
