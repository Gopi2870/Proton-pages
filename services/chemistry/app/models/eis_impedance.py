"""
Pydantic models for Electrochemical Impedance Spectroscopy (EIS) & Randles Circuit.
"""
from typing import List
from pydantic import BaseModel, Field


class EisSimulationRequest(BaseModel):
    rs_ohm: float = Field(12.0, ge=0.1, le=5000.0, description="Solution resistance Rs (Ohm)")
    rct_ohm: float = Field(150.0, ge=1.0, le=50000.0, description="Charge-transfer resistance Rct (Ohm)")
    cdl_uf: float = Field(25.0, ge=0.1, le=5000.0, description="Double-layer capacitance Cdl (uF)")
    warburg_sigma: float = Field(18.0, ge=0.0, le=1000.0, description="Warburg coefficient sigma (Ohm*s^-0.5)")
    freq_min_hz: float = Field(0.05, ge=0.001, le=100.0)
    freq_max_hz: float = Field(100000.0, ge=100.0, le=1000000.0)


class EisFrequencyPoint(BaseModel):
    frequency_hz: float
    z_real_ohm: float
    z_imag_neg_ohm: float
    z_mag_ohm: float
    phase_deg: float


class EisSimulationResponse(BaseModel):
    characteristic_freq_hz: float
    semicircle_peak_neg_z_imag_ohm: float
    low_freq_z_real_ohm: float
    points: List[EisFrequencyPoint]
