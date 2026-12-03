from pydantic import BaseModel, Field

class CompressorRequest(BaseModel):
    suction_pressure_bar: float = Field(1.013, gt=0.1, description="Suction pressure P1 (bar abs)")
    discharge_pressure_bar: float = Field(6.0, gt=0.2, description="Discharge pressure P2 (bar abs)")
    suction_temp_c: float = Field(25.0, gt=-100, lt=300, description="Suction gas temperature T1 (C)")
    molar_flow_kmol_h: float = Field(50.0, gt=0.1, description="Gas molar flow rate (kmol/h)")
    gamma_cp_cv: float = Field(1.4, gt=1.05, lt=1.7, description="Heat capacity ratio k = Cp/Cv")
    isentropic_efficiency: float = Field(0.78, gt=0.3, le=1.0, description="Isentropic efficiency eta_s")

class CompressorResponse(BaseModel):
    compression_ratio: float
    isentropic_outlet_temp_c: float
    actual_outlet_temp_c: float
    shaft_power_kw: float
