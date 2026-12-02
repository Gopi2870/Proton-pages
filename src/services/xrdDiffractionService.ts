import type {
  XrdCrystalSpec,
  XrdSimulationRequest,
  XrdSimulationResponse,
} from '../types/xrdDiffraction';

const FALLBACK_CRYSTALS: XrdCrystalSpec[] = [
  {
    id: 'si-diamond',
    name: 'Silicon (Si)',
    formula: 'Si',
    lattice_type: 'Diamond Cubic',
    space_group: 'Fd-3m',
    a_angstrom: 5.4309,
    notes: 'NIST SRM 640 silicon powder diffraction standard.',
  },
  {
    id: 'nacl-rocksalt',
    name: 'Sodium Chloride (NaCl)',
    formula: 'NaCl',
    lattice_type: 'FCC',
    space_group: 'Fm-3m',
    a_angstrom: 5.6402,
    notes: 'Rocksalt FCC lattice.',
  },
];

export const xrdDiffractionService = {
  async listCrystals(): Promise<XrdCrystalSpec[]> {
    try {
      const resp = await fetch('/api/v1/chemistry/xrd/crystals');
      if (!resp.ok) throw new Error(`HTTP ${resp.status}`);
      const data = (await resp.json()) as { crystals: XrdCrystalSpec[] };
      return data.crystals;
    } catch {
      return FALLBACK_CRYSTALS;
    }
  },

  async simulate(req: XrdSimulationRequest): Promise<XrdSimulationResponse> {
    try {
      const resp = await fetch('/api/v1/chemistry/xrd/simulate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(req),
      });
      if (!resp.ok) throw new Error(`HTTP ${resp.status}`);
      return (await resp.json()) as XrdSimulationResponse;
    } catch {
      const crystal = FALLBACK_CRYSTALS.find((c) => c.id === req.crystal_id) ?? FALLBACK_CRYSTALS[0];
      const d111 = crystal.a_angstrom / Math.sqrt(3);
      const theta = Math.asin(req.wavelength_angstrom / (2 * d111));
      const twoTheta = (2 * theta * 180) / Math.PI;
      const fwhm = ((0.9 * req.wavelength_angstrom) / (req.crystallite_size_nm * 10 * Math.cos(theta))) * (180 / Math.PI);
      return {
        crystal,
        wavelength_angstrom: req.wavelength_angstrom,
        crystallite_size_nm: req.crystallite_size_nm,
        peaks: [
          {
            h: 1,
            k: 1,
            l: 1,
            d_spacing_angstrom: Number(d111.toFixed(4)),
            two_theta_deg: Number(twoTheta.toFixed(2)),
            fwhm_deg: Number(fwhm.toFixed(3)),
            relative_intensity: 80.6,
          },
        ],
      };
    }
  },
};
