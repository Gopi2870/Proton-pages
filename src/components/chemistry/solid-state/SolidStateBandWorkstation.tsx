import React, { useEffect, useState } from 'react';
import { Cpu, Thermometer, Zap } from 'lucide-react';
import { solidStateService } from '../../../services/solidStateService';
import {
  BandSimulationResult,
  DopingType,
  SemiconductorMaterial,
} from '../../../types/solidState';

export const SolidStateBandWorkstation: React.FC = () => {
  const [materials, setMaterials] = useState<SemiconductorMaterial[]>([]);
  const [materialId, setMaterialId] = useState('si');
  const [temperatureK, setTemperatureK] = useState(300);
  const [dopingType, setDopingType] = useState<DopingType>('n_type');
  const [dopantExponent, setDopantExponent] = useState(16);
  const [result, setResult] = useState<BandSimulationResult | null>(null);

  useEffect(() => {
    solidStateService.listMaterials().then((items) => {
      if (items.length > 0) setMaterials(items);
    });
  }, []);

  useEffect(() => {
    let mounted = true;
    const dopantConc = dopingType === 'intrinsic' ? 0 : Math.pow(10, dopantExponent);
    solidStateService
      .simulateBands({
        materialId,
        temperatureK,
        dopingType,
        dopantConcentrationCm3: dopantConc,
      })
      .then((res) => {
        if (mounted) setResult(res);
      });
    return () => {
      mounted = false;
    };
  }, [materialId, temperatureK, dopingType, dopantExponent]);

  const formatSci = (val: number) => {
    if (val === 0) return '0';
    return val.toExponential(2);
  };

  // SVG plot helpers
  const renderDispersionSvg = (sim: BandSimulationResult) => {
    const pts = sim.dispersionCurve;
    if (pts.length === 0) return null;
    const width = 560;
    const height = 260;
    const minE = Math.min(...pts.map((p) => p.valenceBandEv), -1.0) - 0.3;
    const maxE = Math.max(...pts.map((p) => p.conductionBandEv), sim.fermiLevelRelVbmEv) + 0.4;
    const scaleX = (k: number) => 45 + ((k + 1) / 2) * (width - 70);
    const scaleY = (e: number) => height - 28 - ((e - minE) / (maxE - minE)) * (height - 52);

    const vbPath = pts
      .map((p, idx) => `${idx === 0 ? 'M' : 'L'} ${scaleX(p.kNormalized).toFixed(1)} ${scaleY(p.valenceBandEv).toFixed(1)}`)
      .join(' ');
    const cbPath = pts
      .map((p, idx) => `${idx === 0 ? 'M' : 'L'} ${scaleX(p.kNormalized).toFixed(1)} ${scaleY(p.conductionBandEv).toFixed(1)}`)
      .join(' ');
    const efY = scaleY(sim.fermiLevelRelVbmEv);
    const eiY = scaleY(sim.intrinsicFermiRelVbmEv);

    return (
      <svg viewBox={`0 0 ${width} ${height}`} className="w-full h-64 rounded-xl bg-slate-950 border border-slate-800">
        {/* Fermi & Intrinsic Reference Lines */}
        <line x1={45} x2={width - 25} y1={eiY} y2={eiY} stroke="#64748b" strokeDasharray="3 4" strokeWidth={1.2} />
        <line x1={45} x2={width - 25} y1={efY} y2={efY} stroke="#f59e0b" strokeDasharray="6 3" strokeWidth={2} />
        <text x={width - 150} y={Math.max(14, efY - 6)} fill="#f59e0b" fontSize="11" fontWeight="bold">
          Ef = {sim.fermiLevelRelVbmEv.toFixed(2)} eV
        </text>
        {/* Gamma Point Vertical Axis */}
        <line x1={scaleX(0)} x2={scaleX(0)} y1={16} y2={height - 24} stroke="#334155" strokeWidth={1} />
        {/* Dispersion Curves */}
        <path d={vbPath} fill="none" stroke="#38bdf8" strokeWidth={2.5} />
        <path d={cbPath} fill="none" stroke="#10b981" strokeWidth={2.5} />
        <text x={52} y={24} fill="#10b981" fontSize="11" fontWeight="bold">Conduction Band E_c(k)</text>
        <text x={52} y={height - 10} fill="#38bdf8" fontSize="11" fontWeight="bold">Valence Band E_v(k) • k = [-pi/a, +pi/a]</text>
      </svg>
    );
  };

  return (
    <div className="space-y-4">
      <div className="bg-surface-container-lowest border border-surface-container-low rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-bold text-on-surface flex items-center gap-2">
            <Cpu className="w-5 h-5 text-primary" />
            Solid-State Band Structure &amp; Semiconductor Doping Workstation
          </h2>
          <p className="text-xs text-on-surface-variant">
            Model Varshni bandgap temperature shifts, Brillouin zone dispersion, optical cutoff, and dopant Fermi levels.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
        {/* Controls */}
        <div className="lg:col-span-4 bg-surface-container-lowest border border-surface-container-low rounded-xl p-4 space-y-4 text-xs">
          <div>
            <label className="block text-outline font-semibold mb-1">Semiconductor Crystal</label>
            <select
              value={materialId}
              onChange={(e) => setMaterialId(e.target.value)}
              className="w-full px-3 py-2 rounded-lg bg-surface-container-low border border-surface-container"
            >
              {materials.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.formula} — {m.name} ({m.gapNature})
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="flex justify-between font-semibold text-outline mb-1">
              <span className="flex items-center gap-1"><Thermometer className="w-3.5 h-3.5" /> Temperature</span>
              <span className="font-mono text-primary">{temperatureK} K</span>
            </label>
            <input
              type="range"
              min={77}
              max={1000}
              step={10}
              value={temperatureK}
              onChange={(e) => setTemperatureK(Number(e.target.value))}
              className="w-full accent-primary"
            />
          </div>

          <div>
            <label className="block text-outline font-semibold mb-1">Doping Regime</label>
            <div className="grid grid-cols-3 gap-1.5">
              {(['intrinsic', 'n_type', 'p_type'] as DopingType[]).map((dt) => (
                <button
                  key={dt}
                  type="button"
                  onClick={() => setDopingType(dt)}
                  className={`py-1.5 rounded-lg font-semibold capitalize border ${
                    dopingType === dt
                      ? 'bg-primary text-on-primary border-primary'
                      : 'bg-surface-container-low text-on-surface-variant border-surface-container'
                  }`}
                >
                  {dt.replace('_', '-')}
                </button>
              ))}
            </div>
          </div>

          {dopingType !== 'intrinsic' && (
            <div>
              <label className="flex justify-between font-semibold text-outline mb-1">
                <span className="flex items-center gap-1"><Zap className="w-3.5 h-3.5" /> Dopant Density</span>
                <span className="font-mono text-primary">10^{dopantExponent} cm^-3</span>
              </label>
              <input
                type="range"
                min={12}
                max={19}
                step={0.5}
                value={dopantExponent}
                onChange={(e) => setDopantExponent(Number(e.target.value))}
                className="w-full accent-primary"
              />
            </div>
          )}

          {result && (
            <div className="p-3 rounded-lg bg-surface-container-low border border-surface-container space-y-1">
              <div className="font-bold text-on-surface">{result.material.crystalStructure}</div>
              <p className="text-on-surface-variant">{result.material.applicationNotes}</p>
            </div>
          )}
        </div>

        {/* Visualization & Readouts */}
        <div className="lg:col-span-8 bg-surface-container-lowest border border-surface-container-low rounded-xl p-5 space-y-4 text-xs">
          {result && (
            <>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h3 className="text-base font-bold text-on-surface">
                    {result.material.name} ({result.material.formula}) @ {result.temperatureK} K
                  </h3>
                  <span className="font-mono text-outline">{result.conductivityRegime}</span>
                </div>
                <span className="px-3 py-1 rounded-full bg-secondary-fixed text-on-secondary-fixed-variant font-mono font-bold">
                  E_g(T) = {result.bandgapAtTEv} eV ({result.opticalCutoffWavelengthNm} nm)
                </span>
              </div>

              {renderDispersionSvg(result)}

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div className="p-3 rounded-lg bg-surface-container-low">
                  <div className="text-outline">Intrinsic n_i</div>
                  <div className="font-mono font-bold text-sm">{formatSci(result.intrinsicCarrierNiCm3)} cm^-3</div>
                </div>
                <div className="p-3 rounded-lg bg-surface-container-low">
                  <div className="text-outline">Electrons (n)</div>
                  <div className="font-mono font-bold text-sm text-emerald-500">{formatSci(result.electronConcentrationNCm3)}</div>
                </div>
                <div className="p-3 rounded-lg bg-surface-container-low">
                  <div className="text-outline">Holes (p)</div>
                  <div className="font-mono font-bold text-sm text-sky-400">{formatSci(result.holeConcentrationPCm3)}</div>
                </div>
                <div className="p-3 rounded-lg bg-surface-container-low">
                  <div className="text-outline">Optical Appearance</div>
                  <div className="font-semibold text-[11px]">{result.predictedOpticalAppearance}</div>
                </div>
              </div>

              <div className="p-2.5 rounded-lg bg-surface-container-low text-[11px] text-outline italic">
                {result.simulationNote}
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
};
