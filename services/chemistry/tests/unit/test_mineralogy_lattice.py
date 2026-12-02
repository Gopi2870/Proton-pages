"""
Unit Tests for Inorganic Mineralogy Atlas & Kapustinskii Lattice Energy Calculator.
"""
import pytest

from services.chemistry.app.models.mineralogy_lattice import LatticeEnergyRequest
from services.chemistry.app.services.mineralogy_lattice_service import (
    MineralogyLatticeService,
)


def test_nacl_mgo_al2o3_kapustinskii_and_radius_ratios():
    svc = MineralogyLatticeService()
    assert len(svc.list_minerals()) >= 12
    assert len(svc.list_minerals("Cubic")) >= 5

    nacl = svc.compute_lattice(LatticeEnergyRequest(cation_id="sh-na", anion_id="sh-cl"))
    assert nacl.formula_unit == "NaCl"
    assert nacl.kapustinskii_u_kj_mol == pytest.approx(-753.4, abs=5.0)
    assert "Octahedral" in nacl.predicted_geometry

    # MgO high-charge 2:2 lattice ~ -3836 kJ/mol
    mgo = svc.compute_lattice(LatticeEnergyRequest(cation_id="sh-mg2", anion_id="sh-o2"))
    assert mgo.formula_unit == "MgO"
    assert mgo.kapustinskii_u_kj_mol < -3700.0

    # Al2O3 stoichiometry m=2, x=3
    al2o3 = svc.compute_lattice(LatticeEnergyRequest(cation_id="sh-al3", anion_id="sh-o2"))
    assert al2o3.stoich_m == 2 and al2o3.stoich_x == 3
    assert "Tetrahedral" in al2o3.predicted_geometry


def test_invalid_ion_ids_raise_key_error():
    svc = MineralogyLatticeService()
    with pytest.raises(KeyError):
        svc.compute_lattice(LatticeEnergyRequest(cation_id="sh-cl", anion_id="sh-na"))
