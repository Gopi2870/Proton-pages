import React, { useEffect, useState } from 'react';
import { xrdDiffractionService } from '../../../services/xrdDiffractionService';
import type { XrdCrystalSpec, XrdSimulationResponse } from '../../../types/xrdDiffraction';

export const XrdDiffractionWorkstation: React.FC = () => {
  const [crystals, setCrystals] = useState<XrdCrystalSpec[]>([]);
  const [crystalId, setCrystalId] = useState('si-diamond');
  const [wavelength, setWavelength] = useState(1.5406);
  const [crystalliteSize, setCrystalliteSize] = useState(45);
  const [result, setResult] = useState<XrdSimulationResponse | null>(null);

  useEffect(() => {
    void xrdDiffractionService.listCrystals().then(setCrystals);
  }, []);

  useEffect(() => {
    void xrdDiffractionService
      .simulate({
        crystal_id: crystalId,
        wavelength_angstrom: wavelength,
        crystallite_size_nm: crystalliteSize,
      })
      .then(setResult);
  }, [crystalId, wavelength, crystalliteSize]);

  return (
    <div className="space-y-4 rounded-xl border border-slate-700/60 bg-slate-900/70 p-5 text-slate-100">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="text-lg font-semibold text-sky-300">
            X-Ray Powder Diffraction &amp; Bragg&apos;s Law Indexing
          </h2>
          <p className="text-xs text-slate-400">
            Systematic absences, d-spacing indexing &amp; Scherrer crystallite size broadening
          </p>
        </div>
        {result && (
          <span className="rounded-full bg-sky-500/20 px-3 py-1 text-xs font-medium text-sky-200">
            {result.crystal.lattice_type} ({result.crystal.space_group})
          </span>
        )}
      </div>

      <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
        <label className="text-xs">
          <span className="mb-1 block text-slate-400">Crystal Standard</span>
          <select
            value={crystalId}
            onChange={(e) => setCrystalId(e.target.value)}
            className="w-full rounded border border-slate-700 bg-slate-800 px-2 py-1.5 text-sm"
          >
            {crystals.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name} (a = {c.a_angstrom} Å)
              </option>
            ))}
          </select>
        </label>

        <label className="text-xs">
          <span className="mb-1 block text-slate-400">X-Ray Source (λ Å)</span>
          <select
            value={wavelength}
            onChange={(e) => setWavelength(Number(e.target.value))}
            className="w-full rounded border border-slate-700 bg-slate-800 px-2 py-1.5 text-sm"
          >
            <option value={1.5406}>Cu Kα (1.5406 Å)</option>
            <option value={0.7107}>Mo Kα (0.7107 Å)</option>
            <option value={1.7889}>Co Kα (1.7889 Å)</option>
          </select>
        </label>

        <label className="text-xs">
          <span className="mb-1 block text-slate-400">Crystallite Size: {crystalliteSize} nm</span>
          <input
            type="range"
            min={5}
            max={200}
            value={crystalliteSize}
            onChange={(e) => setCrystalliteSize(Number(e.target.value))}
            className="w-full accent-sky-400"
          />
        </label>
      </div>

      {result && result.peaks.length > 0 && (
        <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
          {result.peaks.slice(0, 4).map((p) => (
            <div key={`${p.h}${p.k}${p.l}`} className="rounded-lg bg-slate-800/80 p-3">
              <div className="text-xs text-slate-400">
                ({p.h}{p.k}{p.l}) • d = {p.d_spacing_angstrom} Å
              </div>
              <div className="text-base font-semibold text-sky-300">2θ = {p.two_theta_deg}°</div>
              <div className="text-[11px] text-slate-400">FWHM = {p.fwhm_deg}°</div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
