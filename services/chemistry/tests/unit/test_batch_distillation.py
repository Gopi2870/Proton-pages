from services.chemistry.app.models.batch_distillation import BatchDistillationRequest
from services.chemistry.app.services.batch_distillation_service import BatchDistillationService


def test_batch_distillation_rayleigh():
    res = BatchDistillationService.simulate(BatchDistillationRequest())
    assert 0 < res.residue_moles < 100.0
    assert res.distillate_moles > 0
    assert res.avg_distillate_mole_fraction > 0.5
    assert 0 < res.recovery_fraction <= 1.0
