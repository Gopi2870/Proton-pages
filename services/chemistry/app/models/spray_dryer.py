from pydantic import BaseModel, Field


class SprayDryerRequest(BaseModel):
    """Input parameters for Spray Dryer & Droplet Evaporation Lab."""

    inlet_air_temp_c: float = Field(default=180.0, gt=80.0, le=400.0)
    outlet_air_temp_c: float = Field(default=85.0, gt=40.0, le=180.0)
    feed_rate_kg_h: float = Field(default=200.0, gt=5.0, le=10000.0)
    feed_solids_frac: float = Field(default=0.25, gt=0.05, lt=0.7)
    droplet_diameter_um: float = Field(default=80.0, gt=10.0, le=500.0)


class SprayDryerResponse(BaseModel):
    evaporation_rate_kg_h: float
    powder_rate_kg_h: float
    thermal_efficiency_pct: float
    droplet_evap_time_s: float
    required_air_flow_kg_h: float
