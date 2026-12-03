import type { CompressorRequest, CompressorResponse } from '../types/compressor';

export async function simulateCompressor(req: CompressorRequest): Promise<CompressorResponse> {
  try {
    const res = await fetch('/api/v1/chemistry/compressor/simulate', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(req),
    });
    if (res.ok) {
      return (await res.json()) as CompressorResponse;
    }
  } catch {
    // Fallback to deterministic local isentropic compressor model
  }

  const t1K = req.suction_temp_c + 273.15;
  const pr = req.discharge_pressure_bar / req.suction_pressure_bar;
  const k = req.gamma_cp_cv;
  const t2sK = t1K * Math.pow(pr, (k - 1) / k);
  const t2K = t1K + (t2sK - t1K) / req.isentropic_efficiency;

  const rKjKmolK = 8.31446;
  const nDotKmolS = req.molar_flow_kmol_h / 3600;
  const cpMolar = (k / (k - 1)) * rKjKmolK;
  const powerKw = nDotKmolS * cpMolar * (t2K - t1K);

  return {
    compression_ratio: Number(pr.toFixed(2)),
    isentropic_outlet_temp_c: Number((t2sK - 273.15).toFixed(1)),
    actual_outlet_temp_c: Number((t2K - 273.15).toFixed(1)),
    shaft_power_kw: Number(powerKw.toFixed(2)),
  };
}
