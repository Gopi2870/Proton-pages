from app.models.batch_crystallization import BatchCrystallizationRequest
from app.services.batch_crystallization_service import BatchCrystallizationService


def test_cubic_cooling_yields_larger_crystals_than_natural_cooling():
    cubic_req = BatchCrystallizationRequest(cooling_profile="cubic")
    natural_req = BatchCrystallizationRequest(cooling_profile="natural")

    cubic_res = BatchCrystallizationService.simulate(cubic_req)
    natural_res = BatchCrystallizationService.simulate(natural_req)

    assert cubic_res.crystal_yield_pct > 0
    assert cubic_res.mean_crystal_size_um > 50.0
    assert cubic_res.mean_crystal_size_um > natural_res.mean_crystal_size_um


def test_batch_crystallization_trajectory_monotonic_temp():
    req = BatchCrystallizationRequest(cooling_profile="linear", initial_temp_c=65.0, final_temp_c=20.0)
    res = BatchCrystallizationService.simulate(req)
    temps = [pt.temp_c for pt in res.trajectory]
    assert temps[0] == 65.0
    assert temps[-1] == 20.0
    assert all(temps[i] >= temps[i + 1] for i in range(len(temps) - 1))
