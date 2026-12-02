import React, { useEffect, useState } from 'react';
import { Sun, Zap, Activity } from 'lucide-react';
import { photovoltaicsService } from '../../../services/photovoltaicsService';
import { PvMaterialSpec, PvSimulationResult } from '../../../types/photovoltaics';

export const PhotovoltaicsWorkstation: React.FC = () => {
  const [materials, setMaterials] = useState<PvMaterialSpec[]>([]);
  const [materialId, setMaterialId] = useState('pv-gaas');
  const [temperatureK, setTemperatureK] = useState(298.15);
  const [suns, setSuns] = useState(1.0);
  const [result, setResult] = useState<PvSimulationResult | null>(null);

  useEffect(() => {
    photovoltaicsService.listMaterials().then((rows) => {
      if (rows.length > 0) setMaterials(rows);
    });
  }, []);

  useEffect(() => {
    let mounted = true;
    photovoltaicsService
      .simulate({ materialId, temperatureK, suns })
      .then((res) => {
        if (mounted) setResult(res);
      });
    return () => {
      mounted = false;
    };
  }, [materialId, temperatureK, suns]);

  const renderJvSvg = (res: PvSimulationResult) => {
    const pts = res.jvCurve.filter((p) => p.currentDensityMaCm2 >= 0);
    if (pts.length < 2) return null;
    const maxV = Math.max(res.vocV * 1.05, 0.5);
    const maxJ = Math.max(res.jscMaCm2 * 1.1, 10);
    const poly = pts
      .map((p) => `${(40 + (p.voltageV / maxV) * 285).toFixed(1)},${(145 - (p.currentDensityMaCm2 / maxJ) * 120).toFixed(1)}`)
      .join(' ');
    return (
      <svg viewBox="0 0 340 170" className="w-full h-48 bg-surface-container-lowest rounded-xl border border-outline-variant/40">
        <line x1="40" y1="20" x2="40" y2="145" stroke="currentColor" strokeOpacity="0.25" />
        <line x1="40" y1="145" x2="328" y2="145" stroke="currentColor" strokeOpacity="0.25" />
        <polyline fill="none" stroke="rgb(245, 158, 11)" strokeWidth="2.5" points={poly} />
        <text x="125" y="162" fontSize="10" fill="currentColor" opacity="0.7">
          Bias Voltage V (0 – {res.vocV.toFixed(2)} V)
        </text>
      </svg>
    );
  };

  return (
    <div className="bg-surface-container-low rounded-2xl border border-outline-variant/50 p-6 shadow-xs space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-outline-variant/50 pb-4">
        <div>
          <h2 className="text-title-lg font-title-lg text-on-surface flex items-center gap-2">
            <Sun className="w-5 h-5 text-amber-500" />
            Semiconductor Photovoltaics &amp; Shockley-Queisser Limit Lab
          </h2>
          <p className="text-body-sm text-on-surface-variant">
            Detailed-balance AM1.5G photocurrent Jsc, open-circuit voltage Voc, fill factor, and illuminated diode J-V curves.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="space-y-4 bg-surface-container rounded-xl p-4 border border-outline-variant/50">
          <label className="block space-y-1 text-body-xs">
            <span className="text-on-surface-variant">Semiconductor Absorber</span>
            <select
              value={materialId}
              onChange={(e) => setMaterialId(e.target.value)}
              className="w-full px-3 py-2 rounded-xl bg-surface-container-low border border-outline-variant/60"
            >
              {materials.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.name} ({m.bandgapEv} eV)
                </option>
              ))}
            </select>
          </label>

          <div>
            <div className="flex justify-between text-body-xs mb-1">
              <span>Cell Temperature</span>
              <span className="font-mono text-primary">
                {temperatureK.toFixed(1)} K ({(temperatureK - 273.15).toFixed(1)} °C)
              </span>
            </div>
            <input
              type="range"
              min={250}
              max={360}
              step={5}
              value={temperatureK}
              onChange={(e) => setTemperatureK(Number(e.target.value))}
              className="w-full accent-primary"
            />
          </div>

          <div>
            <div className="flex justify-between text-body-xs mb-1">
              <span>Solar Concentration (Suns)</span>
              <span className="font-mono">{suns.toFixed(1)}×</span>
            </div>
            <input
              type="range"
              min={0.2}
              max={5.0}
              step={0.2}
              value={suns}
              onChange={(e) => setSuns(Number(e.target.value))}
              className="w-full accent-primary"
            />
          </div>
        </div>

        {result && (
          <div className="lg:col-span-2 space-y-5">
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div className="bg-surface-container rounded-xl p-3 border border-outline-variant/40">
                <div className="text-label-xs text-on-surface-variant">PCE (Efficiency)</div>
                <div className="text-title-md font-mono text-primary">{result.pcePct.toFixed(2)}%</div>
              </div>
              <div className="bg-surface-container rounded-xl p-3 border border-outline-variant/40">
                <div className="text-label-xs text-on-surface-variant">SQ Limit ({result.bandgapUsedEv} eV)</div>
                <div className="text-title-md font-mono text-amber-600 dark:text-amber-400">
                  {result.sqTheoreticalLimitPct.toFixed(1)}%
                </div>
              </div>
              <div className="bg-surface-container rounded-xl p-3 border border-outline-variant/40">
                <div className="text-label-xs text-on-surface-variant flex items-center gap-1">
                  <Zap className="w-3.5 h-3.5" /> Jsc / Voc
                </div>
                <div className="text-body-sm font-mono">
                  {result.jscMaCm2.toFixed(1)} / {result.vocV.toFixed(2)} V
                </div>
              </div>
              <div className="bg-surface-container rounded-xl p-3 border border-outline-variant/40">
                <div className="text-label-xs text-on-surface-variant">Fill Factor</div>
                <div className="text-title-md font-mono">{result.fillFactorPct.toFixed(1)}%</div>
              </div>
            </div>

            <div className="space-y-1.5">
              <h3 className="text-label-sm text-on-surface-variant flex items-center gap-1.5">
                <Activity className="w-4 h-4 text-amber-500" /> Illuminated J-V Diode Curve (mA/cm² vs. V)
              </h3>
              {renderJvSvg(result)}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
