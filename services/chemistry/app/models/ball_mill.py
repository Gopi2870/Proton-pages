from pydantic import BaseModel, Field

class BallMillRequest(BaseModel):
    bond_work_index_kwh_t: float = Field(14.5, gt=1, description="Bond Work Index W_i (kWh/short ton)")
    feed_p80_um: float = Field(12000.0, gt=50, description="Feed 80% passing size F_80 (um)")
    product_p80_um: float = Field(150.0, gt=5, description="Product 80% passing size P_80 (um)")
    throughput_tph: float = Field(120.0, gt=1, description="Ore feed rate (tonnes/h)")
    mill_efficiency: float = Field(0.9, gt=0.4, le=1.0, description="Mechanical drive efficiency")

class BallMillResponse(BaseModel):
    specific_energy_kwh_t: float
    shaft_power_kw: float
    motor_power_kw: float
    reduction_ratio: float
