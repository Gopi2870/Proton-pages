"""
API response schemas for Electrochemical Impedance Spectroscopy (EIS).
"""
from services.chemistry.app.models.eis_impedance import EisSimulationResponse


class EisSimulateApiResponse(EisSimulationResponse):
    pass
