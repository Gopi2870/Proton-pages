import React, { useEffect, useState } from 'react';
import { Dna, HeartPulse, Activity } from 'lucide-react';
import { bioinorganicService } from '../../../services/bioinorganicService';
import {
  EnzymeKineticsResult,
  InhibitionMode,
  MetalloenzymeProfile,
  OxygenBindingResult,
  OxygenCarrierType,
} from '../../../types/bioinorganic';

export const BioinorganicWorkstation: React.FC = () => {
  const [tab, setTab] = useState<'oxygen' | 'kinetics' | 'catalog'>('oxygen');
  const [enzymes, setEnzymes] = useState<MetalloenzymeProfile[]>([]);

  // Oxygen Cooperativity controls
  const [carrier, setCarrier] = useState<OxygenCarrierType>('hemoglobin');
  const [bloodPh, setBloodPh] = useState(7.4);
  const [tempC, setTempC] = useState(37.0);
  const [bpgMm, setBpgMm] = useState(4.5);
  const [o2Result, setO2Result] = useState<OxygenBindingResult | null>(null);

  // Michaelis-Menten controls
  const [vmax, setVmax] = useState(120);
  const [km, setKm] = useState(2.5);
  const [inhibMode, setInhibMode] = useState<InhibitionMode>('competitive');
  const [inhibConc, setInhibConc] = useState(3.0);
  const [ki, setKi] = useState(1.5);
  const [kineticsResult, setKineticsResult] = useState<EnzymeKineticsResult | null>(null);

  useEffect(() => {
    bioinorganicService.listMetalloenzymes().then(setEnzymes);
  }, []);

  useEffect(() => {
    let mounted = true;
    bioinorganicService
      .simulateOxygenBinding({ carrier, bloodPh, temperatureC: tempC, bpgMm })
      .then((res) => {
        if (mounted) setO2Result(res);
      });
    return () => {
      mounted = false;
    };
  }, [carrier, bloodPh, tempC, bpgMm]);

  useEffect(() => {
    let mounted = true;
    bioinorganicService
      .simulateEnzymeKinetics({
        vmaxUmMin: vmax,
        kmMm: km,
        inhibitionMode: inhibMode,
        inhibitorConcMm: inhibConc,
        kiMm: ki,
        maxSubstrateMm: 20,
      })
      .then((res) => {
        if (mounted) setKineticsResult(res);
      });
    return () => {
      mounted = false;
    };
  }, [vmax, km, inhibMode, inhibConc, ki]);

  const renderOxygenSvg = (res: OxygenBindingResult) => {
    const pts = res.curve;
    if (pts.length === 0) return null;
    const w = 520;
    const h = 230;
    const sx = (p: number) => 42 + (p / 120) * (w - 64);
    const sy = (y: number) => h - 28 - y * (h - 48);
    const path = pts
      .map((pt, i) => `${i === 0 ? 'M' : 'L'} ${sx(pt.po2Mmhg).toFixed(1)} ${sy(pt.fractionalSaturationY).toFixed(1)}`)
      .join(' ');

    return (
      <svg viewBox={`0 0 ${w} ${h}`} className="w-full h-56 rounded-xl bg-slate-950 border border-slate-800">
        <line x1={sx(res.p50Mmhg)} x2={sx(res.p50Mmhg)} y1={sy(0)} y2={sy(0.5)} stroke="#f59e0b" strokeDasharray="4 4" />
        <line x1={42} x2={sx(res.p50Mmhg)} y1={sy(0.5)} y2={sy(0.5)} stroke="#f59e0b" strokeDasharray="4 4" />
        <path d={path} fill="none" stroke="#10b981" strokeWidth={2.8} />
        <text x={sx(res.p50Mmhg) + 6} y={sy(0.5) - 6} fill="#f59e0b" fontSize="11" fontWeight="bold">
          P50 = {res.p50Mmhg} mmHg (n = {res.hillCoefficientN})
        </text>
        <text x={48} y={20} fill="#e2e8f0" fontSize="11">Fractional Saturation Y vs. pO2 (0 - 120 mmHg)</text>
      </svg>
    );
  };

  return (
    <div className="space-y-4">
      <div className="bg-surface-container-lowest border border-surface-container-low rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-bold text-on-surface flex items-center gap-2">
            <Dna className="w-5 h-5 text-primary" />
            Bioinorganic Metalloenzymes &amp; Cooperativity Workstation
          </h2>
          <p className="text-xs text-on-surface-variant">
            Explore heme O2 Hill cooperativity (Bohr effect), metalloenzyme active sites, and reversible inhibition kinetics.
          </p>
        </div>

        <div className="flex items-center gap-1 bg-surface-container-low p-1 rounded-lg text-xs">
          <button
            type="button"
            onClick={() => setTab('oxygen')}
            className={`px-3 py-1.5 rounded-md font-semibold ${
              tab === 'oxygen' ? 'bg-primary text-on-primary shadow-xs' : 'text-on-surface-variant'
            }`}
          >
            O2 Cooperativity
          </button>
          <button
            type="button"
            onClick={() => setTab('kinetics')}
            className={`px-3 py-1.5 rounded-md font-semibold ${
              tab === 'kinetics' ? 'bg-primary text-on-primary shadow-xs' : 'text-on-surface-variant'
            }`}
          >
            Enzyme Inhibition
          </button>
          <button
            type="button"
            onClick={() => setTab('catalog')}
            className={`px-3 py-1.5 rounded-md font-semibold ${
              tab === 'catalog' ? 'bg-primary text-on-primary shadow-xs' : 'text-on-surface-variant'
            }`}
          >
            Metalloenzyme Atlas
          </button>
        </div>
      </div>

      {tab === 'oxygen' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
          <div className="lg:col-span-4 bg-surface-container-lowest border border-surface-container-low rounded-xl p-4 space-y-4 text-xs">
            <div className="flex gap-2">
              {(['hemoglobin', 'myoglobin'] as OxygenCarrierType[]).map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => setCarrier(c)}
                  className={`flex-1 py-2 rounded-lg font-semibold capitalize border ${
                    carrier === c ? 'bg-primary text-on-primary border-primary' : 'bg-surface-container-low border-surface-container'
                  }`}
                >
                  {c}
                </button>
              ))}
            </div>

            <div>
              <label className="flex justify-between font-semibold text-outline mb-1">
                <span>Blood pH (Bohr Shift)</span>
                <span className="font-mono text-primary">{bloodPh.toFixed(2)}</span>
              </label>
              <input
                type="range"
                min={6.8}
                max={7.8}
                step={0.05}
                value={bloodPh}
                onChange={(e) => setBloodPh(Number(e.target.value))}
                disabled={carrier === 'myoglobin'}
                className="w-full accent-primary"
              />
            </div>

            <div>
              <label className="flex justify-between font-semibold text-outline mb-1">
                <span>Body Temperature</span>
                <span className="font-mono text-primary">{tempC.toFixed(1)} °C</span>
              </label>
              <input
                type="range"
                min={25}
                max={43}
                step={0.5}
                value={tempC}
                onChange={(e) => setTempC(Number(e.target.value))}
                disabled={carrier === 'myoglobin'}
                className="w-full accent-primary"
              />
            </div>

            <div>
              <label className="flex justify-between font-semibold text-outline mb-1">
                <span>2,3-BPG Concentration</span>
                <span className="font-mono text-primary">{bpgMm.toFixed(1)} mM</span>
              </label>
              <input
                type="range"
                min={0}
                max={10}
                step={0.5}
                value={bpgMm}
                onChange={(e) => setBpgMm(Number(e.target.value))}
                disabled={carrier === 'myoglobin'}
                className="w-full accent-primary"
              />
            </div>
          </div>

          <div className="lg:col-span-8 bg-surface-container-lowest border border-surface-container-low rounded-xl p-5 space-y-4 text-xs">
            {o2Result && (
              <>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="text-base font-bold text-on-surface flex items-center gap-2 capitalize">
                    <HeartPulse className="w-4 h-4 text-rose-500" /> {o2Result.carrier} Saturation Curve
                  </h3>
                  <span className="px-3 py-1 rounded-full bg-emerald-500/15 text-emerald-500 font-mono font-bold">
                    Net Delivery: {o2Result.o2DeliveryEfficiencyPct}%
                  </span>
                </div>

                {renderOxygenSvg(o2Result)}

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  <div className="p-3 rounded-lg bg-surface-container-low">
                    <div className="text-outline">P50 Affinity</div>
                    <div className="font-mono font-bold text-sm">{o2Result.p50Mmhg} mmHg</div>
                  </div>
                  <div className="p-3 rounded-lg bg-surface-container-low">
                    <div className="text-outline">Alveoli (100 mmHg)</div>
                    <div className="font-mono font-bold text-sm">{o2Result.lungSaturationPct}%</div>
                  </div>
                  <div className="p-3 rounded-lg bg-surface-container-low">
                    <div className="text-outline">Resting Tissue (40)</div>
                    <div className="font-mono font-bold text-sm">{o2Result.restingTissueSaturationPct}%</div>
                  </div>
                  <div className="p-3 rounded-lg bg-surface-container-low">
                    <div className="text-outline">Active Muscle (20)</div>
                    <div className="font-mono font-bold text-sm">{o2Result.activeMuscleSaturationPct}%</div>
                  </div>
                </div>

                <p className="p-3 rounded-lg bg-surface-container-low border border-surface-container">
                  {o2Result.bohrShiftExplanation}
                </p>
              </>
            )}
          </div>
        </div>
      )}

      {tab === 'kinetics' && kineticsResult && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
          <div className="lg:col-span-4 bg-surface-container-lowest border border-surface-container-low rounded-xl p-4 space-y-3 text-xs">
            <h3 className="text-sm font-bold text-on-surface flex items-center gap-1.5">
              <Activity className="w-4 h-4 text-primary" /> Inhibitor Parameters
            </h3>
            <select
              value={inhibMode}
              onChange={(e) => setInhibMode(e.target.value as InhibitionMode)}
              className="w-full px-3 py-2 rounded-lg bg-surface-container-low border border-surface-container"
            >
              <option value="none">Uninhibited Control</option>
              <option value="competitive">Competitive Inhibitor</option>
              <option value="uncompetitive">Uncompetitive Inhibitor</option>
              <option value="noncompetitive">Noncompetitive Inhibitor</option>
            </select>
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="block text-outline mb-1">Vmax (uM/min)</label>
                <input type="number" value={vmax} min={10} max={2000} onChange={(e) => setVmax(Number(e.target.value))} className="w-full px-2 py-1.5 rounded bg-surface-container-low border border-surface-container font-mono" />
              </div>
              <div>
                <label className="block text-outline mb-1">Km (mM)</label>
                <input type="number" step="0.5" value={km} min={0.1} max={100} onChange={(e) => setKm(Number(e.target.value))} className="w-full px-2 py-1.5 rounded bg-surface-container-low border border-surface-container font-mono" />
              </div>
              <div>
                <label className="block text-outline mb-1">[I] (mM)</label>
                <input type="number" step="0.5" value={inhibConc} min={0} max={100} onChange={(e) => setInhibConc(Number(e.target.value))} className="w-full px-2 py-1.5 rounded bg-surface-container-low border border-surface-container font-mono" />
              </div>
              <div>
                <label className="block text-outline mb-1">Ki (mM)</label>
                <input type="number" step="0.5" value={ki} min={0.1} max={100} onChange={(e) => setKi(Number(e.target.value))} className="w-full px-2 py-1.5 rounded bg-surface-container-low border border-surface-container font-mono" />
              </div>
            </div>
          </div>

          <div className="lg:col-span-8 bg-surface-container-lowest border border-surface-container-low rounded-xl p-5 space-y-3 text-xs">
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div className="p-3 rounded-lg bg-surface-container-low">
                <div className="text-outline">Apparent Vmax</div>
                <div className="font-mono font-bold text-sm">{kineticsResult.apparentVmaxUmMin} uM/min</div>
              </div>
              <div className="p-3 rounded-lg bg-surface-container-low">
                <div className="text-outline">Apparent Km</div>
                <div className="font-mono font-bold text-sm">{kineticsResult.apparentKmMm} mM</div>
              </div>
              <div className="p-3 rounded-lg bg-surface-container-low">
                <div className="text-outline">Alpha</div>
                <div className="font-mono font-bold text-sm">{kineticsResult.alphaFactor}</div>
              </div>
              <div className="p-3 rounded-lg bg-surface-container-low">
                <div className="text-outline">Alpha Prime</div>
                <div className="font-mono font-bold text-sm">{kineticsResult.alphaPrimeFactor}</div>
              </div>
            </div>
            <p className="p-3 rounded-lg bg-surface-container-low border border-surface-container">
              {kineticsResult.kineticSignature}
            </p>
          </div>
        </div>
      )}

      {tab === 'catalog' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
          {enzymes.map((enz) => (
            <div
              key={enz.id}
              className="bg-surface-container-lowest border border-surface-container-low rounded-xl p-4 space-y-2"
            >
              <div className="flex justify-between items-start gap-2">
                <h4 className="text-sm font-bold text-on-surface">{enz.name}</h4>
                <span className="px-2 py-0.5 rounded bg-primary/15 text-primary font-mono text-[11px] font-semibold">
                  {enz.metalCofactor}
                </span>
              </div>
              <div className="text-outline font-mono">{enz.coordinationGeometry} • {enz.oxidationStates}</div>
              <p className="text-on-surface-variant">{enz.biologicalReaction}</p>
              <p className="text-outline italic">{enz.spinAndSpectroscopyNote}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
