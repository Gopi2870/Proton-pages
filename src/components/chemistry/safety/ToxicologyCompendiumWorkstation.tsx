import React, { useEffect, useState } from 'react';
import { toxicologyCompendiumService } from '../../../services/toxicologyCompendiumService';
import type {
  ExposureAssessmentResponse,
  ToxicologySubstanceSpec,
} from '../../../types/toxicologyCompendium';

export const ToxicologyCompendiumWorkstation: React.FC = () => {
  const [substances, setSubstances] = useState<ToxicologySubstanceSpec[]>([]);
  const [substanceId, setSubstanceId] = useState('benzene');
  const [concPpm, setConcPpm] = useState(1.5);
  const [hours, setHours] = useState(8);
  const [result, setResult] = useState<ExposureAssessmentResponse | null>(null);

  useEffect(() => {
    void toxicologyCompendiumService.listSubstances().then(setSubstances);
  }, []);

  useEffect(() => {
    void toxicologyCompendiumService
      .assessExposure({
        substance_id: substanceId,
        measured_concentration_ppm: concPpm,
        exposure_hours: hours,
      })
      .then(setResult);
  }, [substanceId, concPpm, hours]);

  return (
    <div className="space-y-4 rounded-xl border border-slate-700/60 bg-slate-900/70 p-5 text-slate-100">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="text-lg font-semibold text-amber-300">
            Chemical Process Safety &amp; Toxicology Compendium
          </h2>
          <p className="text-xs text-slate-400">
            ACGIH TLV-TWA, OSHA PEL, IDLH, LD50 &amp; Saturated Vapor Hazard Ratio (VHR)
          </p>
        </div>
        {result && (
          <span className="rounded-full bg-amber-500/20 px-3 py-1 text-xs font-medium text-amber-200">
            {result.risk_classification}
          </span>
        )}
      </div>

      <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
        <label className="text-xs">
          <span className="mb-1 block text-slate-400">Chemical Substance</span>
          <select
            value={substanceId}
            onChange={(e) => setSubstanceId(e.target.value)}
            className="w-full rounded border border-slate-700 bg-slate-800 px-2 py-1.5 text-sm"
          >
            {substances.map((s) => (
              <option key={s.id} value={s.id}>
                {s.name} ({s.formula}, CAS {s.cas})
              </option>
            ))}
          </select>
        </label>

        <label className="text-xs">
          <span className="mb-1 block text-slate-400">Measured Concentration: {concPpm} ppm</span>
          <input
            type="range"
            min={0.1}
            max={500}
            step={0.5}
            value={concPpm}
            onChange={(e) => setConcPpm(Number(e.target.value))}
            className="w-full accent-amber-400"
          />
        </label>

        <label className="text-xs">
          <span className="mb-1 block text-slate-400">Shift Duration: {hours} h</span>
          <input
            type="range"
            min={1}
            max={12}
            step={0.5}
            value={hours}
            onChange={(e) => setHours(Number(e.target.value))}
            className="w-full accent-amber-400"
          />
        </label>
      </div>

      {result && (
        <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
          <div className="rounded-lg bg-slate-800/80 p-3">
            <div className="text-xs text-slate-400">8-hr TWA / TLV Ratio</div>
            <div className="text-lg font-semibold text-amber-300">
              {result.twa_8hr_ppm} ppm ({result.tlv_ratio}x)
            </div>
          </div>
          <div className="rounded-lg bg-slate-800/80 p-3">
            <div className="text-xs text-slate-400">NFPA 704 (H / F / R)</div>
            <div className="text-lg font-semibold text-cyan-300">
              {result.substance.nfpa_health} / {result.substance.nfpa_flammability} /{' '}
              {result.substance.nfpa_reactivity}
            </div>
          </div>
          <div className="rounded-lg bg-slate-800/80 p-3">
            <div className="text-xs text-slate-400">IDLH / Oral LD50</div>
            <div className="text-lg font-semibold text-rose-300">
              {result.substance.idlh_ppm} ppm / {result.substance.ld50_oral_rat_mg_kg} mg/kg
            </div>
          </div>
          <div className="rounded-lg bg-slate-800/80 p-3">
            <div className="text-xs text-slate-400">Vapor Hazard Ratio</div>
            <div className="text-lg font-semibold text-emerald-300">
              {result.vapor_hazard_ratio.toLocaleString()}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
