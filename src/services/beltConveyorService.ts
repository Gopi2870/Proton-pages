import type { BeltConveyorRequest, BeltConveyorResponse } from '../types/beltConveyor';

export async function simulateBeltConveyor(
  req: BeltConveyorRequest
): Promise<BeltConveyorResponse> {
  try {
    const res = await fetch('/api/v1/chemistry/belt-conveyor/simulate', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(req),
    });
    if (res.ok) {
      return (await res.json()) as BeltConveyorResponse;
    }
  } catch {
    // Fallback to deterministic local CEMA belt conveyor model
  }

  const mDot = (req.mass_flow_tph * 1000) / 3600;
  const g = 9.81;
  const pHorizKw = (req.friction_factor_f * req.conveyor_length_m * mDot * g) / 1000;
  const pLiftKw = (mDot * g * req.lift_height_m) / 1000;
  const pShaftKw = pHorizKw + pLiftKw;
  const pMotorKw = pShaftKw / req.drive_efficiency;
  const tEffKn = pShaftKw / req.belt_speed_m_s;

  return {
    horizontal_power_kw: Number(pHorizKw.toFixed(2)),
    lift_power_kw: Number(pLiftKw.toFixed(2)),
    total_shaft_power_kw: Number(pShaftKw.toFixed(2)),
    motor_power_kw: Number(pMotorKw.toFixed(2)),
    effective_belt_tension_kn: Number(tEffKn.toFixed(2)),
  };
}
