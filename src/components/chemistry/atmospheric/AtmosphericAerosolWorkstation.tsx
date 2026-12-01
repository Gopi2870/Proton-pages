import React, { useMemo, useState } from 'react';
import { atmosphericAerosolService } from '../../../services/atmosphericAerosolService';

type AerosolTab = 'distribution' | 'coagulation' | 'partitioning';

export const AtmosphericAerosolWorkstation: React.FC = () => {
  const regimes = useMemo(() => atmosphericAerosolService.getCuratedRegimes(), []);
  const [activeTab, setActiveTab] = useState<AerosolTab>('distribution');
  const [regimeId, setRegimeId] = useState<string>('urban_polluted');

  // Distribution & Optics parameters
  const [temperatureK, setTemperatureK] = useState<number>(298.15);
  const [rhPct, setRhPct] = useState<number>(55);
  const [customKappa, setCustomKappa] = useState<number>(0.35);

  // Coagulation & Nucleation parameters
  const [h2so4Exp, setH2so4Exp] = useState<number>(7.4); // 10^7.4 ~ 2.5e7 cm^-3
  const [nh3Ppb, setNh3Ppb] = useState<number>(2.0);
  const [pressureHpa, setPressureHpa] = useState<number>(1013.25);
  const [durationHours, setDurationHours] = useState<number>(12);

  // Thermodynamic Gas-Particle Partitioning parameters
  const [sulfateUg, setSulfateUg] = useState<number>(8.0);
  const [nitrateUg, setNitrateUg] = useState<number>(12.0);
  const [ammoniumUg, setAmmoniumUg] = useState<number>(6.5);

  const selectedRegime = useMemo(
    () => regimes.find((r) => r.id === regimeId) || regimes[0],
    [regimes, regimeId]
  );

  const handleSelectRegime = (id: string) => {
    setRegimeId(id);
    const found = regimes.find((r) => r.id === id);
    if (found) {
      setCustomKappa(found.kappaHygroscopicity);
      setSulfateUg(found.sulfateUgM3);
      setNitrateUg(found.nitrateUgM3);
      setAmmoniumUg(found.ammoniumUgM3);
    }
  };

  const sizeResult = useMemo(
    () =>
      atmosphericAerosolService.evaluateSizeDistributionLocally({
        regimeId,
        temperatureK,
        relativeHumidityPct: rhPct,
        kappaHygroscopicity: customKappa,
        binsCount: 60,
      }),
    [regimeId, temperatureK, rhPct, customKappa]
  );

  const coagResult = useMemo(
    () =>
      atmosphericAerosolService.evaluateCoagulationLocally({
        regimeId,
        h2so4VaporCm3: Math.pow(10, h2so4Exp),
        nh3Ppb,
        temperatureK,
        pressureHpa,
        relativeHumidityPct: rhPct,
        durationHours,
        stepsCount: 24,
      }),
    [regimeId, h2so4Exp, nh3Ppb, temperatureK, pressureHpa, rhPct, durationHours]
  );

  const partResult = useMemo(
    () =>
      atmosphericAerosolService.evaluatePartitioningLocally({
        totalSulfateUgM3: sulfateUg,
        totalNitrateUgM3: nitrateUg,
        totalAmmoniumUgM3: ammoniumUg,
        temperatureK,
        relativeHumidityPct: rhPct,
        kappaHygroscopicity: customKappa,
      }),
    [sulfateUg, nitrateUg, ammoniumUg, temperatureK, rhPct, customKappa]
  );

  // SVG path generator for Size Distribution (log10 Dp from 3 nm to 10,000 nm)
  const distSvg = useMemo(() => {
    const w = 640;
    const h = 230;
    const padL = 52;
    const padR = 20;
    const padT = 18;
    const padB = 34;
    const plotW = w - padL - padR;
    const plotH = h - padT - padB;

    const pts = sizeResult.distributionCurve;
    const maxN = Math.max(1, ...pts.map((p) => p.dnDlogdpCm3));
    const maxV = Math.max(1e-6, ...pts.map((p) => p.dvDlogdpUm3Cm3));
    const logMin = Math.log10(3.0);
    const logMax = Math.log10(10000.0);

    const toX = (dp: number) =>
      padL + ((Math.log10(dp) - logMin) / (logMax - logMin)) * plotW;

    const pathN = pts
      .map((p, idx) => {
        const x = toX(p.diameterNm);
        const y = padT + plotH - (p.dnDlogdpCm3 / maxN) * plotH;
        return `${idx === 0 ? 'M' : 'L'} ${x.toFixed(1)} ${y.toFixed(1)}`;
      })
      .join(' ');

    const pathV = pts
      .map((p, idx) => {
        const x = toX(p.diameterNm);
        const y = padT + plotH - (p.dvDlogdpUm3Cm3 / maxV) * plotH;
        return `${idx === 0 ? 'M' : 'L'} ${x.toFixed(1)} ${y.toFixed(1)}`;
      })
      .join(' ');

    const ticks = [10, 100, 1000, 2500, 10000];
    return { w, h, padL, padT, plotW, plotH, pathN, pathV, ticks, toX };
  }, [sizeResult]);

  // SVG path generator for Coagulation Time Evolution
  const coagSvg = useMemo(() => {
    const w = 640;
    const h = 220;
    const padL = 52;
    const padR = 20;
    const padT = 18;
    const padB = 32;
    const plotW = w - padL - padR;
    const plotH = h - padT - padB;

    const pts = coagResult.trajectory;
    const maxTot = Math.max(1, ...pts.map((p) => p.totalNumberCm3));
    const maxT = Math.max(0.5, durationHours);

    const makePath = (accessor: (p: (typeof pts)[number]) => number) =>
      pts
        .map((p, idx) => {
          const x = padL + (p.timeHours / maxT) * plotW;
          const y = padT + plotH - (accessor(p) / maxTot) * plotH;
          return `${idx === 0 ? 'M' : 'L'} ${x.toFixed(1)} ${y.toFixed(1)}`;
        })
        .join(' ');

    return {
      w,
      h,
      padL,
      padT,
      plotW,
      plotH,
      pathTotal: makePath((p) => p.totalNumberCm3),
      pathNuc: makePath((p) => p.nucleationCm3),
      pathAit: makePath((p) => p.aitkenCm3),
      pathAcc: makePath((p) => p.accumulationCm3),
    };
  }, [coagResult, durationHours]);

  // SVG path generator for kappa-Kohler Hygroscopic Growth Curve
  const kohlerSvg = useMemo(() => {
    const w = 640;
    const h = 210;
    const padL = 52;
    const padR = 20;
    const padT = 18;
    const padB = 32;
    const plotW = w - padL - padR;
    const plotH = h - padT - padB;

    const pts = partResult.kohlerGrowthCurve;
    const maxGf = Math.max(1.5, ...pts.map((p) => p.growthFactor));
    const pathGf = pts
      .map((p, idx) => {
        const x = padL + ((p.relativeHumidityPct - 10) / 80) * plotW;
        const y = padT + plotH - ((p.growthFactor - 1.0) / Math.max(0.2, maxGf - 1.0)) * plotH;
        return `${idx === 0 ? 'M' : 'L'} ${x.toFixed(1)} ${y.toFixed(1)}`;
      })
      .join(' ');

    return { w, h, padL, padT, plotW, plotH, pathGf, maxGf };
  }, [partResult]);

  return (
    <div className="space-y-space-md">
      {/* Header & Regime Selector */}
      <div className="bg-surface-container-lowest rounded-2xl p-space-md border border-surface-container-high shadow-xs flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="font-headline-md text-headline-md font-bold text-on-surface">
              Atmospheric Chemistry & Aerosol Microphysics
            </h2>
            <span className="px-2 py-0.5 rounded-full bg-secondary-fixed text-on-secondary-fixed-variant font-code-sm text-[11px] font-semibold">
              SIMULATED MICROPHYSICS
            </span>
          </div>
          <p className="font-body-sm text-body-sm text-on-surface-variant mt-0.5">
            {selectedRegime.description}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <select
            aria-label="Atmospheric Aerosol Regime"
            value={regimeId}
            onChange={(e) => handleSelectRegime(e.target.value)}
            className="px-3 py-2 rounded-xl bg-surface-container-low border border-surface-container-high text-on-surface font-label-md text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-primary/40"
          >
            {regimes.map((r) => (
              <option key={r.id} value={r.id}>
                {r.name} ({r.environment})
              </option>
            ))}
          </select>

          <div className="flex items-center gap-1 bg-surface-container p-1 rounded-xl">
            {(
              [
                ['distribution', 'Size Spectra & Optics'],
                ['coagulation', 'Nucleation & Coagulation'],
                ['partitioning', 'Gas-Particle & κ-Köhler'],
              ] as const
            ).map(([id, label]) => (
              <button
                key={id}
                type="button"
                onClick={() => setActiveTab(id)}
                className={`px-3 py-1.5 rounded-lg font-label-md text-xs font-semibold transition-all ${
                  activeTab === id
                    ? 'bg-surface-container-lowest text-primary shadow-xs'
                    : 'text-on-surface-variant hover:text-on-surface'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-space-md">
        {/* Left Controls */}
        <div className="lg:col-span-4 bg-surface-container-lowest rounded-2xl p-space-md border border-surface-container-high space-y-4">
          <h3 className="font-label-md font-bold text-on-surface uppercase tracking-wider text-xs">
            Meteorological & Chemical Controls
          </h3>

          <div className="space-y-3">
            <div>
              <div className="flex justify-between text-xs font-semibold text-on-surface mb-1">
                <span>Ambient Temperature</span>
                <span className="font-code-sm text-primary">{temperatureK.toFixed(1)} K</span>
              </div>
              <input
                type="range"
                min={230}
                max={325}
                step={0.5}
                value={temperatureK}
                onChange={(e) => setTemperatureK(parseFloat(e.target.value))}
                className="w-full accent-[#D47942]"
              />
            </div>

            <div>
              <div className="flex justify-between text-xs font-semibold text-on-surface mb-1">
                <span>Relative Humidity (RH)</span>
                <span className="font-code-sm text-primary">{rhPct.toFixed(0)}%</span>
              </div>
              <input
                type="range"
                min={10}
                max={96}
                step={1}
                value={rhPct}
                onChange={(e) => setRhPct(parseFloat(e.target.value))}
                className="w-full accent-[#D47942]"
              />
            </div>

            <div>
              <div className="flex justify-between text-xs font-semibold text-on-surface mb-1">
                <span>Hygroscopicity Parameter (κ)</span>
                <span className="font-code-sm text-primary">{customKappa.toFixed(2)}</span>
              </div>
              <input
                type="range"
                min={0.05}
                max={1.2}
                step={0.05}
                value={customKappa}
                onChange={(e) => setCustomKappa(parseFloat(e.target.value))}
                className="w-full accent-[#D47942]"
              />
            </div>

            {activeTab === 'coagulation' && (
              <>
                <div>
                  <div className="flex justify-between text-xs font-semibold text-on-surface mb-1">
                    <span>log10 [H2SO4(g)] (molecules/cm³)</span>
                    <span className="font-code-sm text-primary">
                      {Math.pow(10, h2so4Exp).toExponential(2)}
                    </span>
                  </div>
                  <input
                    type="range"
                    min={5.5}
                    max={8.5}
                    step={0.1}
                    value={h2so4Exp}
                    onChange={(e) => setH2so4Exp(parseFloat(e.target.value))}
                    className="w-full accent-[#D47942]"
                  />
                </div>

                <div>
                  <div className="flex justify-between text-xs font-semibold text-on-surface mb-1">
                    <span>Ammonia Mixing Ratio [NH3]</span>
                    <span className="font-code-sm text-primary">{nh3Ppb.toFixed(1)} ppb</span>
                  </div>
                  <input
                    type="range"
                    min={0.1}
                    max={25}
                    step={0.2}
                    value={nh3Ppb}
                    onChange={(e) => setNh3Ppb(parseFloat(e.target.value))}
                    className="w-full accent-[#D47942]"
                  />
                </div>

                <div>
                  <div className="flex justify-between text-xs font-semibold text-on-surface mb-1">
                    <span>Atmospheric Pressure</span>
                    <span className="font-code-sm text-primary">{pressureHpa.toFixed(0)} hPa</span>
                  </div>
                  <input
                    type="range"
                    min={100}
                    max={1020}
                    step={10}
                    value={pressureHpa}
                    onChange={(e) => setPressureHpa(parseFloat(e.target.value))}
                    className="w-full accent-[#D47942]"
                  />
                </div>

                <div>
                  <div className="flex justify-between text-xs font-semibold text-on-surface mb-1">
                    <span>Simulation Horizon</span>
                    <span className="font-code-sm text-primary">{durationHours} hr</span>
                  </div>
                  <input
                    type="range"
                    min={2}
                    max={48}
                    step={2}
                    value={durationHours}
                    onChange={(e) => setDurationHours(parseFloat(e.target.value))}
                    className="w-full accent-[#D47942]"
                  />
                </div>
              </>
            )}

            {activeTab === 'partitioning' && (
              <>
                <div>
                  <div className="flex justify-between text-xs font-semibold text-on-surface mb-1">
                    <span>Total Sulfate (SO₄²⁻)</span>
                    <span className="font-code-sm text-primary">{sulfateUg.toFixed(1)} µg/m³</span>
                  </div>
                  <input
                    type="range"
                    min={0.5}
                    max={40}
                    step={0.5}
                    value={sulfateUg}
                    onChange={(e) => setSulfateUg(parseFloat(e.target.value))}
                    className="w-full accent-[#D47942]"
                  />
                </div>

                <div>
                  <div className="flex justify-between text-xs font-semibold text-on-surface mb-1">
                    <span>Total Nitrate (HNO₃ + NO₃⁻)</span>
                    <span className="font-code-sm text-primary">{nitrateUg.toFixed(1)} µg/m³</span>
                  </div>
                  <input
                    type="range"
                    min={0.5}
                    max={50}
                    step={0.5}
                    value={nitrateUg}
                    onChange={(e) => setNitrateUg(parseFloat(e.target.value))}
                    className="w-full accent-[#D47942]"
                  />
                </div>

                <div>
                  <div className="flex justify-between text-xs font-semibold text-on-surface mb-1">
                    <span>Total Ammonia (NH₃ + NH₄⁺)</span>
                    <span className="font-code-sm text-primary">{ammoniumUg.toFixed(1)} µg/m³</span>
                  </div>
                  <input
                    type="range"
                    min={0.2}
                    max={30}
                    step={0.2}
                    value={ammoniumUg}
                    onChange={(e) => setAmmoniumUg(parseFloat(e.target.value))}
                    className="w-full accent-[#D47942]"
                  />
                </div>
              </>
            )}
          </div>

          <div className="p-3 rounded-xl bg-surface-container-low border border-surface-container-high text-[11px] text-on-surface-variant leading-relaxed">
            <strong>Model Note:</strong> Calculations use multimodal lognormal integrals, Fuchs-Sutugin Brownian kernels, and Mozurkewich thermodynamic equilibria for educational simulation (not direct ambient air-quality measurements).
          </div>
        </div>

        {/* Right Visualization & Telemetry */}
        <div className="lg:col-span-8 space-y-space-md">
          {activeTab === 'distribution' && (
            <>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div className="p-3.5 rounded-xl bg-surface-container-lowest border border-surface-container-high">
                  <span className="text-[11px] text-on-surface-variant block">Total Number N</span>
                  <span className="font-code-md text-lg font-bold text-primary">
                    {sizeResult.totalNumberCm3.toLocaleString()} cm⁻³
                  </span>
                </div>
                <div className="p-3.5 rounded-xl bg-surface-container-lowest border border-surface-container-high">
                  <span className="text-[11px] text-on-surface-variant block">Hydrated PM2.5</span>
                  <span className="font-code-md text-lg font-bold text-secondary">
                    {sizeResult.pm25UgM3.toFixed(1)} µg/m³
                  </span>
                </div>
                <div className="p-3.5 rounded-xl bg-surface-container-lowest border border-surface-container-high">
                  <span className="text-[11px] text-on-surface-variant block">Extinction (550 nm)</span>
                  <span className="font-code-md text-lg font-bold text-on-surface">
                    {sizeResult.extinctionCoeffMmInv.toFixed(1)} Mm⁻¹
                  </span>
                </div>
                <div className="p-3.5 rounded-xl bg-surface-container-lowest border border-surface-container-high">
                  <span className="text-[11px] text-on-surface-variant block">Visual Range</span>
                  <span className="font-code-md text-lg font-bold text-on-surface">
                    {sizeResult.koschmiederVisibilityKm.toFixed(1)} km
                  </span>
                </div>
              </div>

              <div className="bg-surface-container-lowest rounded-2xl p-space-md border border-surface-container-high">
                <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                  <h4 className="font-label-md font-bold text-on-surface">
                    Multimodal Aerosol Size Distribution (dN/dlogDp & dV/dlogDp)
                  </h4>
                  <div className="flex items-center gap-4 text-xs">
                    <span className="flex items-center gap-1.5">
                      <span className="w-3 h-0.5 bg-[#D47942] inline-block" /> Number (dN/dlogDp)
                    </span>
                    <span className="flex items-center gap-1.5">
                      <span className="w-3 h-0.5 bg-[#8B572A] inline-block" /> Volume (dV/dlogDp)
                    </span>
                  </div>
                </div>

                <svg viewBox={`0 0 ${distSvg.w} ${distSvg.h}`} className="w-full h-56">
                  <line
                    x1={distSvg.padL}
                    y1={distSvg.padT + distSvg.plotH}
                    x2={distSvg.padL + distSvg.plotW}
                    y2={distSvg.padT + distSvg.plotH}
                    stroke="#C8B9AE"
                  />
                  <line
                    x1={distSvg.padL}
                    y1={distSvg.padT}
                    x2={distSvg.padL}
                    y2={distSvg.padT + distSvg.plotH}
                    stroke="#C8B9AE"
                  />
                  {distSvg.ticks.map((t) => {
                    const x = distSvg.toX(t);
                    return (
                      <g key={t}>
                        <line
                          x1={x}
                          y1={distSvg.padT}
                          x2={x}
                          y2={distSvg.padT + distSvg.plotH}
                          stroke="#EFE4DC"
                          strokeDasharray="3 3"
                        />
                        <text
                          x={x}
                          y={distSvg.padT + distSvg.plotH + 18}
                          textAnchor="middle"
                          fontSize="10"
                          fill="#6B5B53"
                        >
                          {t >= 1000 ? `${(t / 1000).toFixed(1)} µm` : `${t} nm`}
                        </text>
                      </g>
                    );
                  })}
                  <path d={distSvg.pathN} fill="none" stroke="#D47942" strokeWidth="2.5" />
                  <path
                    d={distSvg.pathV}
                    fill="none"
                    stroke="#8B572A"
                    strokeWidth="2"
                    strokeDasharray="5 3"
                  />
                </svg>

                <p className="text-xs text-on-surface-variant mt-2">{sizeResult.scientificNotes}</p>
              </div>
            </>
          )}

          {activeTab === 'coagulation' && (
            <>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div className="p-3.5 rounded-xl bg-surface-container-lowest border border-surface-container-high">
                  <span className="text-[11px] text-on-surface-variant block">Nucleation Rate J₀</span>
                  <span className="font-code-md text-lg font-bold text-primary">
                    {coagResult.initialNucleationRateCm3S.toFixed(3)} cm⁻³s⁻¹
                  </span>
                </div>
                <div className="p-3.5 rounded-xl bg-surface-container-lowest border border-surface-container-high">
                  <span className="text-[11px] text-on-surface-variant block">Condensation Sink</span>
                  <span className="font-code-md text-lg font-bold text-secondary">
                    {coagResult.condensationSinkSInv.toFixed(4)} s⁻¹
                  </span>
                </div>
                <div className="p-3.5 rounded-xl bg-surface-container-lowest border border-surface-container-high">
                  <span className="text-[11px] text-on-surface-variant block">K(nuc, acc) Kernel</span>
                  <span className="font-code-md text-lg font-bold text-on-surface">
                    {coagResult.coagulationKernelScavCm3S.toExponential(2)}
                  </span>
                </div>
                <div className="p-3.5 rounded-xl bg-surface-container-lowest border border-surface-container-high">
                  <span className="text-[11px] text-on-surface-variant block">Final Total N(t)</span>
                  <span className="font-code-md text-lg font-bold text-on-surface">
                    {coagResult.finalTotalNumberCm3.toLocaleString()} cm⁻³
                  </span>
                </div>
              </div>

              <div className="bg-surface-container-lowest rounded-2xl p-space-md border border-surface-container-high">
                <h4 className="font-label-md font-bold text-on-surface mb-3">
                  Modal Coagulation & Ternary Nucleation Trajectory ({durationHours} h)
                </h4>
                <svg viewBox={`0 0 ${coagSvg.w} ${coagSvg.h}`} className="w-full h-56">
                  <line
                    x1={coagSvg.padL}
                    y1={coagSvg.padT + coagSvg.plotH}
                    x2={coagSvg.padL + coagSvg.plotW}
                    y2={coagSvg.padT + coagSvg.plotH}
                    stroke="#C8B9AE"
                  />
                  <line
                    x1={coagSvg.padL}
                    y1={coagSvg.padT}
                    x2={coagSvg.padL}
                    y2={coagSvg.padT + coagSvg.plotH}
                    stroke="#C8B9AE"
                  />
                  <path d={coagSvg.pathTotal} fill="none" stroke="#2C302E" strokeWidth="2.5" />
                  <path d={coagSvg.pathNuc} fill="none" stroke="#D47942" strokeWidth="2" />
                  <path d={coagSvg.pathAit} fill="none" stroke="#8B572A" strokeWidth="2" />
                  <path
                    d={coagSvg.pathAcc}
                    fill="none"
                    stroke="#2E7D32"
                    strokeWidth="2"
                    strokeDasharray="4 3"
                  />
                </svg>
                <p className="text-xs text-on-surface-variant mt-2">{coagResult.microphysicsSummary}</p>
              </div>
            </>
          )}

          {activeTab === 'partitioning' && (
            <>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div className="p-3.5 rounded-xl bg-surface-container-lowest border border-surface-container-high">
                  <span className="text-[11px] text-on-surface-variant block">Neutralization Ratio R</span>
                  <span className="font-code-md text-lg font-bold text-primary">
                    {partResult.sulfateNeutralizationRatio.toFixed(2)}
                  </span>
                </div>
                <div className="p-3.5 rounded-xl bg-surface-container-lowest border border-surface-container-high">
                  <span className="text-[11px] text-on-surface-variant block">Particulate NO₃⁻</span>
                  <span className="font-code-md text-lg font-bold text-secondary">
                    {partResult.particulateNo3UgM3.toFixed(2)} µg/m³
                  </span>
                </div>
                <div className="p-3.5 rounded-xl bg-surface-container-lowest border border-surface-container-high">
                  <span className="text-[11px] text-on-surface-variant block">Wet Inorganic PM2.5</span>
                  <span className="font-code-md text-lg font-bold text-on-surface">
                    {partResult.inorganicPm25WetUgM3.toFixed(2)} µg/m³
                  </span>
                </div>
                <div className="p-3.5 rounded-xl bg-surface-container-lowest border border-surface-container-high">
                  <span className="text-[11px] text-on-surface-variant block">NH₄NO₃ DRH</span>
                  <span className="font-code-md text-lg font-bold text-on-surface">
                    {partResult.deliquescenceRhPct.toFixed(1)}%
                  </span>
                </div>
              </div>

              <div className="bg-surface-container-lowest rounded-2xl p-space-md border border-surface-container-high space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h4 className="font-label-md font-bold text-on-surface">
                    κ-Köhler Hygroscopic Diameter Growth Factor (gf) vs RH
                  </h4>
                  <span className="px-2.5 py-0.5 rounded-full bg-surface-container text-xs font-semibold text-primary">
                    {partResult.chemicalRegime}
                  </span>
                </div>

                <svg viewBox={`0 0 ${kohlerSvg.w} ${kohlerSvg.h}`} className="w-full h-52">
                  <line
                    x1={kohlerSvg.padL}
                    y1={kohlerSvg.padT + kohlerSvg.plotH}
                    x2={kohlerSvg.padL + kohlerSvg.plotW}
                    y2={kohlerSvg.padT + kohlerSvg.plotH}
                    stroke="#C8B9AE"
                  />
                  <line
                    x1={kohlerSvg.padL}
                    y1={kohlerSvg.padT}
                    x2={kohlerSvg.padL}
                    y2={kohlerSvg.padT + kohlerSvg.plotH}
                    stroke="#C8B9AE"
                  />
                  <path d={kohlerSvg.pathGf} fill="none" stroke="#D47942" strokeWidth="2.5" />
                </svg>

                <p className="text-xs text-on-surface-variant">{partResult.thermodynamicNotes}</p>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
};
