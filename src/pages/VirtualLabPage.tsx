import React, { useState } from 'react';
import { LabReagent, TitrationSession } from '../types/chemistry';
import { experimentsService } from '../services/experiments';
import { LAB_REAGENTS } from '../data/labReagentsData';
import { ReagentShelf } from '../components/chemistry/virtual-lab/ReagentShelf';
import { TitrationRig } from '../components/chemistry/virtual-lab/TitrationRig';
import { ObservationLog } from '../components/chemistry/virtual-lab/ObservationLog';

import { CalorimeterRig } from '../components/chemistry/virtual-lab/CalorimeterRig';
import { SpectrophotometerRig } from '../components/chemistry/spectroscopy/SpectrophotometerRig';
import { GasLawsPistonRig } from '../components/chemistry/virtual-lab/GasLawsPistonRig';
import { ChromatographyWorkstation } from '../components/chemistry/chromatography/ChromatographyWorkstation';
import { ColligativeWorkstation } from '../components/chemistry/colligative/ColligativeWorkstation';
import { TernaryPhaseDiagramWorkstation } from '../components/chemistry/equilibria/TernaryPhaseDiagramWorkstation';
import { SurfaceChemistryWorkstation } from '../components/chemistry/surface/SurfaceChemistryWorkstation';
import { NuclearDecayWorkstation } from '../components/chemistry/nuclear/NuclearDecayWorkstation';
import { StatisticalThermoWorkstation } from '../components/chemistry/thermo/StatisticalThermoWorkstation';
import { NonEquilibriumThermoWorkstation } from '../components/chemistry/thermo/NonEquilibriumThermoWorkstation';
import { SupramolecularWorkstation } from '../components/chemistry/supramolecular/SupramolecularWorkstation';
import { DynamicCovalentWorkstation } from '../components/chemistry/dynamic-covalent/DynamicCovalentWorkstation';
import { PhotochemistryWorkstation } from '../components/chemistry/photochemistry/PhotochemistryWorkstation';
import { MicrofluidicsWorkstation } from '../components/chemistry/microfluidics/MicrofluidicsWorkstation';
import { HydrodynamicElectrochemistryWorkstation } from '../components/chemistry/electrochemistry/HydrodynamicElectrochemistryWorkstation';
import { MassSpectrometryWorkstation } from '../components/chemistry/analytical/MassSpectrometryWorkstation';
import { RadicalReactionNetworkWorkstation } from '../components/chemistry/kinetics/RadicalReactionNetworkWorkstation';
import { AtmosphericAerosolWorkstation } from '../components/chemistry/atmospheric/AtmosphericAerosolWorkstation';
import { ChemicalSafetyWorkstation } from '../components/chemistry/safety/ChemicalSafetyWorkstation';
import { OrganometallicWorkstation } from '../components/chemistry/organometallic/OrganometallicWorkstation';
import { SolidStateBandWorkstation } from '../components/chemistry/solid-state/SolidStateBandWorkstation';
import { BioinorganicWorkstation } from '../components/chemistry/bioinorganic/BioinorganicWorkstation';
import { PericyclicWorkstation } from '../components/chemistry/pericyclic/PericyclicWorkstation';
import { CoupledSpectroscopyWorkstation } from '../components/chemistry/spectroscopy/CoupledSpectroscopyWorkstation';
import { ReferenceHandbookWorkstation } from '../components/chemistry/reference/ReferenceHandbookWorkstation';
import { RetrosynthesisWorkstation } from '../components/chemistry/retrosynthesis/RetrosynthesisWorkstation';
import { ElectrolyteActivityWorkstation } from '../components/chemistry/electrolyte/ElectrolyteActivityWorkstation';
import { ReactorDesignWorkstation } from '../components/chemistry/reactors/ReactorDesignWorkstation';
import { AsymmetricCatalysisWorkstation } from '../components/chemistry/catalysis/AsymmetricCatalysisWorkstation';
import { DistillationWorkstation } from '../components/chemistry/distillation/DistillationWorkstation';
import { EnzymeKineticsWorkstation } from '../components/chemistry/enzymes/EnzymeKineticsWorkstation';
import { MorseRovibrationalWorkstation } from '../components/chemistry/spectroscopy/MorseRovibrationalWorkstation';
import { EdtaChelometryWorkstation } from '../components/chemistry/chelometry/EdtaChelometryWorkstation';
import { GreenChemistryWorkstation } from '../components/chemistry/green/GreenChemistryWorkstation';
import { LatimerFrostWorkstation } from '../components/chemistry/inorganic/LatimerFrostWorkstation';
import { SpectralAtlasWorkstation } from '../components/chemistry/spectroscopy/SpectralAtlasWorkstation';
import { MineralogyLatticeWorkstation } from '../components/chemistry/inorganic/MineralogyLatticeWorkstation';
import { PolyproticSpeciationWorkstation } from '../components/chemistry/equilibrium/PolyproticSpeciationWorkstation';
import { PhotovoltaicsWorkstation } from '../components/chemistry/materials/PhotovoltaicsWorkstation';
import { DftBenchmarkWorkstation } from '../components/chemistry/quantum/DftBenchmarkWorkstation';
import { PolymerFloryWorkstation } from '../components/chemistry/materials/PolymerFloryWorkstation';
import { ToxicologyCompendiumWorkstation } from '../components/chemistry/safety/ToxicologyCompendiumWorkstation';
import { ProblemBankWorkstation } from '../components/chemistry/education/ProblemBankWorkstation';
import { XrdDiffractionWorkstation } from '../components/chemistry/materials/XrdDiffractionWorkstation';
import { EisImpedanceWorkstation } from '../components/chemistry/electrochemistry/EisImpedanceWorkstation';
import { HeatExchangerWorkstation } from '../components/chemistry/engineering/HeatExchangerWorkstation';
import { AdsorptionIsothermWorkstation } from '../components/chemistry/surface/AdsorptionIsothermWorkstation';
import { PackedBedReactorWorkstation } from '../components/chemistry/engineering/PackedBedReactorWorkstation';
import { BatchCrystallizationWorkstation } from '../components/chemistry/engineering/BatchCrystallizationWorkstation';
import { MembraneSeparationWorkstation } from '../components/chemistry/engineering/MembraneSeparationWorkstation';
import { ProcessControlWorkstation } from '../components/chemistry/engineering/ProcessControlWorkstation';
import { FluidizedBedWorkstation } from '../components/chemistry/engineering/FluidizedBedWorkstation';
import { LiquidExtractionWorkstation } from '../components/chemistry/engineering/LiquidExtractionWorkstation';
import { RotaryFiltrationWorkstation } from '../components/chemistry/engineering/RotaryFiltrationWorkstation';
import { CycloneSeparatorWorkstation } from '../components/chemistry/engineering/CycloneSeparatorWorkstation';
import { CoolingTowerWorkstation } from '../components/chemistry/engineering/CoolingTowerWorkstation';
import { GasAbsorptionWorkstation } from '../components/chemistry/engineering/GasAbsorptionWorkstation';
import { BioreactorMonodWorkstation } from '../components/chemistry/engineering/BioreactorMonodWorkstation';
import { FlashDrumWorkstation } from '../components/chemistry/engineering/FlashDrumWorkstation';
import { PipeFlowWorkstation } from '../components/chemistry/engineering/PipeFlowWorkstation';
import { GasCompressorWorkstation } from '../components/chemistry/engineering/GasCompressorWorkstation';
import { SedimentationWorkstation } from '../components/chemistry/engineering/SedimentationWorkstation';
import { CentrifugeSeparationWorkstation } from '../components/chemistry/engineering/CentrifugeSeparationWorkstation';
import { RefrigerationCycleWorkstation } from '../components/chemistry/engineering/RefrigerationCycleWorkstation';
import { TrayDryerWorkstation } from '../components/chemistry/engineering/TrayDryerWorkstation';
import { EvaporatorDesignWorkstation } from '../components/chemistry/engineering/EvaporatorDesignWorkstation';
import { RankineCycleWorkstation } from '../components/chemistry/engineering/RankineCycleWorkstation';
import { FlowMeterWorkstation } from '../components/chemistry/engineering/FlowMeterWorkstation';
import { CombustionFlameWorkstation } from '../components/chemistry/engineering/CombustionFlameWorkstation';
import { ThermalRunawayWorkstation } from '../components/chemistry/engineering/ThermalRunawayWorkstation';
import { AgitatorMixingWorkstation } from '../components/chemistry/engineering/AgitatorMixingWorkstation';
import { IonExchangeWorkstation } from '../components/chemistry/engineering/IonExchangeWorkstation';
import { SprayDryerWorkstation } from '../components/chemistry/engineering/SprayDryerWorkstation';
import { JouleThomsonWorkstation } from '../components/chemistry/engineering/JouleThomsonWorkstation';
import { UltrafiltrationWorkstation } from '../components/chemistry/engineering/UltrafiltrationWorkstation';
import { BatchDistillationWorkstation } from '../components/chemistry/engineering/BatchDistillationWorkstation';
import { LeachingWorkstation } from '../components/chemistry/engineering/LeachingWorkstation';
import { RotaryFilterWorkstation } from '../components/chemistry/engineering/RotaryFilterWorkstation';
import { CycloneWorkstation } from '../components/chemistry/engineering/CycloneWorkstation';
import { ErgunWorkstation } from '../components/chemistry/engineering/ErgunWorkstation';
import { FlotationWorkstation } from '../components/chemistry/engineering/FlotationWorkstation';
import { MsmprWorkstation } from '../components/chemistry/engineering/MsmprWorkstation';
import { HydrocycloneWorkstation } from '../components/chemistry/engineering/HydrocycloneWorkstation';
import { BeltConveyorWorkstation } from '../components/chemistry/engineering/BeltConveyorWorkstation';
import { BallMillWorkstation } from '../components/chemistry/engineering/BallMillWorkstation';
import { CentrifugalPumpWorkstation } from '../components/chemistry/engineering/CentrifugalPumpWorkstation';
import { OrificeMeterWorkstation } from '../components/chemistry/engineering/OrificeMeterWorkstation';
import { ControlValveWorkstation } from '../components/chemistry/engineering/ControlValveWorkstation';
import { PipeFrictionWorkstation } from '../components/chemistry/engineering/PipeFrictionWorkstation';
import { NpshWorkstation } from '../components/chemistry/engineering/NpshWorkstation';
import { CompressorWorkstation } from '../components/chemistry/engineering/CompressorWorkstation';
import { SteamTurbineWorkstation } from '../components/chemistry/engineering/SteamTurbineWorkstation';
import { RefrigerationWorkstation } from '../components/chemistry/engineering/RefrigerationWorkstation';
import { BoilerWorkstation } from '../components/chemistry/engineering/BoilerWorkstation';
import { FlareStackWorkstation } from '../components/chemistry/engineering/FlareStackWorkstation';
import { ScrubberWorkstation } from '../components/chemistry/engineering/ScrubberWorkstation';
import { EspWorkstation } from '../components/chemistry/engineering/EspWorkstation';
import { BaghouseWorkstation } from '../components/chemistry/engineering/BaghouseWorkstation';

interface VirtualLabPageProps {
  onAskAi: (prompt: string) => void;
}

export const VirtualLabPage: React.FC<VirtualLabPageProps> = ({ onAskAi }) => {
  const [activeRig, setActiveRig] = useState<
    | 'titration'
    | 'calorimetry'
    | 'spectroscopy'
    | 'gas-laws'
    | 'chromatography'
    | 'colligative'
    | 'ternary-lle'
    | 'surface-chemistry'
    | 'nuclear-decay'
    | 'statistical-thermo'
    | 'non-equilibrium-thermo'
    | 'supramolecular'
    | 'dynamic-covalent'
    | 'photochemistry'
    | 'microfluidics'
    | 'hydrodynamic-electrochemistry'
    | 'mass-spectrometry'
    | 'radical-reactions'
    | 'atmospheric-aerosol'
    | 'chemical-safety'
    | 'organometallic-catalysis'
    | 'solid-state-band'
    | 'bioinorganic'
    | 'pericyclic-fmo'
    | 'coupled-spectroscopy'
    | 'reference-handbook'
    | 'retrosynthesis'
    | 'electrolyte-activity'
    | 'reactor-design'
    | 'asymmetric-catalysis'
    | 'distillation-vle'
    | 'enzyme-kinetics'
    | 'morse-rovibrational'
    | 'edta-chelometry'
    | 'green-chemistry'
    | 'latimer-frost'
    | 'spectral-atlas'
    | 'mineralogy-lattice'
    | 'polyprotic-speciation'
    | 'photovoltaics'
    | 'dft-benchmark'
    | 'polymer-flory'
    | 'toxicology-compendium'
    | 'problem-bank'
    | 'xrd-diffraction'
    | 'eis-impedance'
    | 'heat-exchanger'
    | 'adsorption-isotherm'
    | 'packed-bed-reactor'
    | 'batch-crystallization'
    | 'membrane-separation'
    | 'process-control'
    | 'fluidized-bed'
    | 'liquid-extraction'
    | 'rotary-filtration'
    | 'cyclone-separator'
    | 'cooling-tower'
    | 'gas-absorption'
    | 'bioreactor-monod'
    | 'flash-drum'
    | 'pipe-flow'
    | 'gas-compressor'
    | 'sedimentation'
    | 'centrifuge-separation'
    | 'refrigeration-cycle'
    | 'tray-dryer'
    | 'evaporator-design'
    | 'rankine-cycle'
    | 'flow-meter'
    | 'combustion-flame'
    | 'thermal-runaway'
    | 'agitator-mixing'
    | 'ion-exchange'
    | 'spray-dryer'
    | 'joule-thomson'
    | 'ultrafiltration'
    | 'batch-distillation'
    | 'leaching'
    | 'rotary-filter'
    | 'cyclone'
    | 'ergun'
    | 'merkel-cooling-tower'
    | 'flotation'
    | 'msmpr'
    | 'hydrocyclone'
    | 'belt-conveyor'
    | 'ball-mill'
    | 'centrifugal-pump'
    | 'orifice-meter'
    | 'control-valve'
    | 'pipe-friction'
    | 'npsh-cavitation'
    | 'compressor'
    | 'steam-turbine'
    | 'refrigeration'
    | 'boiler'
    | 'flare-stack'
    | 'scrubber'
    | 'esp'
    | 'baghouse'
    | 'npsh'
  >('titration');
  const [reagents] = useState<LabReagent[]>(LAB_REAGENTS);
  const [session, setSession] = useState<TitrationSession>(() =>
    experimentsService.createInitialSession()
  );

  const handleDispense = (volumeMl: number) => {
    const newVolume = Math.min(50.0, session.titrantVolumeAdded + volumeMl);
    const newStep = experimentsService.calculateTitrationStep(newVolume);

    setSession((prev) => ({
      ...prev,
      titrantVolumeAdded: newVolume,
      currentPh: newStep.pH,
      isEndpointReached: newStep.pH >= 8.2,
      dataPoints: [...prev.dataPoints, newStep],
    }));
  };

  const handleToggleStirrer = () => {
    setSession((prev) => ({ ...prev, stirrerActive: !prev.stirrerActive }));
  };

  const handleReset = () => {
    setSession(experimentsService.createInitialSession());
  };

  const handleSelectTitrant = (reagent: LabReagent) => {
    setSession((prev) => ({ ...prev, titrant: reagent }));
  };

  const handleSelectAnalyte = (reagent: LabReagent) => {
    setSession((prev) => ({ ...prev, analyte: reagent }));
  };

  return (
    <div className="flex flex-col w-full p-space-md lg:p-space-lg space-y-space-md">
      {/* Top Header Command Strip */}
      <div className="bg-surface-container-lowest rounded-xl p-space-md shadow-sm border border-surface-container-low flex flex-col sm:flex-row sm:items-center justify-between gap-space-sm">
        <div className="flex items-center gap-space-sm">
          <div className="w-10 h-10 rounded-lg bg-secondary-container flex items-center justify-center text-on-secondary-container">
            <span className="material-symbols-outlined text-[24px]">experiment</span>
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="font-headline-md text-headline-md text-on-surface font-bold">
                Virtual Chemistry Laboratory
              </h1>
              <span className="px-2 py-0.5 rounded-full bg-secondary-fixed text-on-secondary-fixed-variant font-code-sm text-code-sm font-semibold">
                {activeRig === 'titration'
                  ? 'Rig #2: Acid-Base Titration'
                  : activeRig === 'calorimetry'
                  ? 'Rig #1: Calorimetry'
                  : activeRig === 'spectroscopy'
                  ? 'Rig #3: UV-Vis Spectrophotometer'
                  : activeRig === 'gas-laws'
                  ? 'Rig #4: Gas Laws & Kinetic Theory'
                  : activeRig === 'chromatography'
                  ? 'Rig #5: Analytical Chromatography'
                  : activeRig === 'colligative'
                  ? 'Rig #6: Colligative Solutions & Osmometry'
                  : activeRig === 'ternary-lle'
                  ? 'Rig #7: Ternary LLE & Phase Equilibria'
                  : activeRig === 'surface-chemistry'
                  ? 'Rig #8: Surface Chemistry & BET Adsorption'
                  : activeRig === 'nuclear-decay'
                  ? 'Rig #9: Nuclear Decay & Radiochemistry'
                  : activeRig === 'statistical-thermo'
                  ? 'Rig #10: Statistical Thermodynamics & Partition Functions'
                  : activeRig === 'non-equilibrium-thermo'
                  ? 'Rig #11: Non-Equilibrium Thermodynamics & Onsager'
                  : activeRig === 'supramolecular'
                  ? 'Rig #12: Supramolecular Host-Guest Chemistry'
                  : activeRig === 'dynamic-covalent'
                  ? 'Rig #13: Dynamic Covalent & Constitutional Networks'
                  : activeRig === 'photochemistry'
                  ? 'Rig #14: Photochemistry & Jablonski Energy Diagram'
                  : activeRig === 'microfluidics'
                  ? 'Rig #15: Microfluidics & Droplet Flow Reactor'
                  : activeRig === 'atmospheric-aerosol'
                  ? 'Rig #19: Atmospheric Chemistry & Aerosol Microphysics'
                  : activeRig === 'chemical-safety'
                  ? 'Rig #20: Chemical Hazard & GHS Compatibility Matrix'
                  : activeRig === 'organometallic-catalysis'
                  ? 'Rig #21: Organometallic Catalysis & 18e Complex Builder'
                  : activeRig === 'solid-state-band'
                  ? 'Rig #22: Solid-State Band Structure & Doping Lab'
                  : activeRig === 'bioinorganic'
                  ? 'Rig #23: Bioinorganic Metalloenzymes & Cooperativity'
                  : activeRig === 'pericyclic-fmo'
                  ? 'Rig #24: Woodward-Hoffmann Pericyclic & FMO Analyzer'
                  : activeRig === 'coupled-spectroscopy'
                  ? 'Rig #25: Coupled NMR + FTIR + EI-MS Elucidation Lab'
                  : activeRig === 'reference-handbook'
                  ? 'Rig #26: Quantitative Reference Handbook & Galvanic Cell Pairer'
                  : activeRig === 'retrosynthesis'
                  ? 'Rig #27: Organic Retrosynthesis & Protecting Group Planner'
                  : activeRig === 'electrolyte-activity'
                  ? 'Rig #28: Electrolyte Activity & Kohlrausch Conductivity Lab'
                  : activeRig === 'reactor-design'
                  ? 'Rig #29: Chemical Reactor CSTR vs. PFR Levenspiel Design'
                  : activeRig === 'asymmetric-catalysis'
                  ? 'Rig #30: Asymmetric Catalysis & Chiral HPLC Simulator'
                  : activeRig === 'distillation-vle'
                  ? 'Rig #31: McCabe-Thiele Fractional Distillation & Antoine VLE'
                  : activeRig === 'enzyme-kinetics'
                  ? 'Rig #32: Enzyme Catalysis, Inhibition & Allosteric Kinetics'
                  : activeRig === 'morse-rovibrational'
                  ? 'Rig #33: Morse Oscillator & Rovibrational P/R-Branch IR'
                  : activeRig === 'edta-chelometry'
                  ? 'Rig #34: Complexometric EDTA Chelometry & Conditional Kf\''
                  : activeRig === 'green-chemistry'
                  ? 'Rig #35: Green Chemistry E-Factor, PMI & CHEM21 Solvent Guide'
                  : activeRig === 'latimer-frost'
                  ? 'Rig #36: Inorganic Latimer Chains & Frost Oxidation-State Diagrams'
                  : activeRig === 'spectral-atlas'
                  ? 'Rig #37: Multi-Technique NMR/FTIR/UV-Vis/MS Correlation Atlas'
                  : activeRig === 'mineralogy-lattice'
                  ? 'Rig #38: Inorganic Mineralogy & Kapustinskii Crystal Lattices'
                  : activeRig === 'polyprotic-speciation'
                  ? 'Rig #39: Polyprotic Alpha Speciation & Van Slyke Buffer Lab'
                  : activeRig === 'photovoltaics'
                  ? 'Rig #40: Semiconductor Photovoltaics & Shockley-Queisser Limit'
                  : activeRig === 'dft-benchmark'
                  ? 'Rig #41: DFT Functional & Basis Set Benchmark Engine'
                  : activeRig === 'polymer-flory'
                  ? 'Rig #42: Polymer MWD & Flory-Huggins Thermodynamics'
                  : activeRig === 'toxicology-compendium'
                  ? 'Rig #43: Chemical Process Safety & Toxicology Compendium'
                  : activeRig === 'problem-bank'
                  ? 'Rig #44: Multi-Domain Chemistry Problem & Solution Bank'
                  : activeRig === 'xrd-diffraction'
                  ? 'Rig #45: X-Ray Powder Diffraction & Bragg Indexing'
                  : activeRig === 'eis-impedance'
                  ? 'Rig #46: Electrochemical Impedance Spectroscopy (EIS)'
                  : activeRig === 'heat-exchanger'
                  ? 'Rig #47: Heat Exchanger LMTD & ε-NTU Design Lab'
                  : activeRig === 'adsorption-isotherm'
                  ? 'Rig #48: Adsorption Isotherms & BET Surface Area'
                  : activeRig === 'packed-bed-reactor'
                  ? 'Rig #49: Packed-Bed Catalytic Reactor (PBR) & Thiele Modulus'
                  : activeRig === 'batch-crystallization'
                  ? 'Rig #50: Batch Crystallization & Population Balance'
                  : activeRig === 'membrane-separation'
                  ? 'Rig #51: Membrane Separation & Gas Permeation / RO'
                  : activeRig === 'process-control'
                  ? 'Rig #52: Process Control & PID Loop Tuning'
                  : activeRig === 'fluidized-bed'
                  ? 'Rig #53: Fluidized Bed Hydrodynamics & U_mf'
                  : activeRig === 'liquid-extraction'
                  ? 'Rig #54: Liquid-Liquid Extraction & Kremser Cascade'
                  : activeRig === 'rotary-filtration'
                  ? 'Rig #55: Rotary Drum Filtration & Cake Compressibility'
                  : activeRig === 'cyclone-separator'
                  ? 'Rig #56: Cyclone Separator & Lapple Grade Efficiency'
                  : activeRig === 'cooling-tower'
                  ? 'Rig #57: Cooling Tower Psychrometrics & Merkel NTU'
                  : activeRig === 'gas-absorption'
                  ? 'Rig #58: Gas Absorption & Stripping Packed Column'
                  : activeRig === 'bioreactor-monod'
                  ? 'Rig #59: Chemostat Bioreactor & Monod Kinetics'
                  : activeRig === 'flash-drum'
                  ? 'Rig #60: Flash Drum & Rachford-Rice Multicomponent VLE'
                  : activeRig === 'pipe-flow'
                  ? 'Rig #61: Pipe Flow & Darcy-Weisbach Friction / Pump Head'
                  : activeRig === 'gas-compressor'
                  ? 'Rig #62: Isentropic & Multistage Gas Compressor'
                  : activeRig === 'sedimentation'
                  ? 'Rig #63: Gravity Sedimentation & Thickener Design'
                  : activeRig === 'centrifuge-separation'
                  ? 'Rig #64: Centrifugal Separation & Sigma Factor Scale-Up'
                  : activeRig === 'refrigeration-cycle'
                  ? 'Rig #65: Vapor-Compression Refrigeration & COP'
                  : activeRig === 'tray-dryer'
                  ? 'Rig #66: Tray Dryer & Constant/Falling-Rate Kinetics'
                  : activeRig === 'evaporator-design'
                  ? 'Rig #67: Multiple-Effect Evaporator & BPE'
                  : activeRig === 'rankine-cycle'
                  ? 'Rig #68: Steam Rankine Cycle & Thermal Efficiency'
                  : activeRig === 'flow-meter'
                  ? 'Rig #69: Orifice & Venturi Differential Pressure Flowmeter'
                  : activeRig === 'combustion-flame'
                  ? 'Rig #70: Adiabatic Flame Temperature & Combustion'
                  : activeRig === 'thermal-runaway'
                  ? 'Rig #71: Thermal Runaway & Semenov Criterion'
                  : activeRig === 'agitator-mixing'
                  ? 'Rig #72: Stirred-Tank Mixing & Rushton Turbine'
                  : activeRig === 'ion-exchange'
                  ? 'Rig #73: Ion-Exchange Column & Thomas Breakthrough'
                  : activeRig === 'spray-dryer'
                  ? 'Rig #74: Spray Dryer & Droplet Evaporation'
                  : activeRig === 'joule-thomson'
                  ? 'Rig #75: Joule-Thomson Valve & Isenthalpic Expansion'
                  : activeRig === 'ultrafiltration'
                  ? 'Rig #76: Ultrafiltration & Gel-Layer Polarization'
                  : activeRig === 'batch-distillation'
                  ? 'Rig #77: Batch Distillation & Rayleigh Equation'
                  : activeRig === 'leaching'
                  ? 'Rig #78: Solid-Liquid Leaching & Shrinking-Core'
                  : activeRig === 'rotary-filter'
                  ? 'Rig #79: Rotary Vacuum Drum Filter'
                  : activeRig === 'cyclone'
                  ? 'Rig #80: Cyclone Separator & Lapple Cut-Size'
                  : activeRig === 'ergun'
                  ? 'Rig #81: Packed-Bed Pressure Drop & Ergun'
                  : activeRig === 'merkel-cooling-tower'
                  ? 'Rig #82: Cooling Tower & Merkel NTU'
                  : activeRig === 'flotation'
                  ? 'Rig #83: Froth Flotation & First-Order Kinetics'
                  : activeRig === 'msmpr'
                  ? 'Rig #84: MSMPR Crystallizer & Population Balance'
                  : activeRig === 'hydrocyclone'
                  ? 'Rig #85: Hydrocyclone & Plitt Cut-Size'
                  : activeRig === 'belt-conveyor'
                  ? 'Rig #86: Belt Conveyor & CEMA Bulk Transport'
                  : activeRig === 'ball-mill'
                  ? 'Rig #87: Ball Mill & Bond Work Index'
                  : activeRig === 'centrifugal-pump'
                  ? 'Rig #88: Centrifugal Pump & Affinity Laws'
                  : activeRig === 'orifice-meter'
                  ? 'Rig #89: Orifice & Venturi Flow Meter'
                  : activeRig === 'control-valve'
                  ? 'Rig #90: Control Valve Sizing (Cv)'
                  : activeRig === 'pipe-friction'
                  ? 'Rig #91: Pipe Flow & Colebrook-White Friction'
                  : activeRig === 'npsh-cavitation'
                  ? 'Rig #92: Pump NPSHa & Cavitation Margin'
                  : activeRig === 'compressor'
                  ? 'Rig #93: Gas Compressor & Isentropic Efficiency'
                  : activeRig === 'steam-turbine'
                  ? 'Rig #94: Steam Turbine & Rankine Cycle'
                  : activeRig === 'refrigeration'
                  ? 'Rig #95: Vapor-Compression Refrigeration & COP'
                  : activeRig === 'boiler'
                  ? 'Rig #96: Steam Boiler Efficiency & ASME Heat-Loss'
                  : activeRig === 'flare-stack'
                  ? 'Rig #97: Flare Stack Radiation & API 521'
                  : activeRig === 'scrubber'
                  ? 'Rig #98: Venturi Wet Scrubber & Collection'
                  : activeRig === 'esp'
                  ? 'Rig #99: Electrostatic Precipitator (ESP)'
                  : activeRig === 'baghouse'
                  ? 'Rig #100: Baghouse Fabric Filter & Air-to-Cloth'
                  : 'Rig #16: Electroanalytical Stripping & RDE Hydrodynamics'}
              </span>
            </div>
            <p className="font-body-sm text-body-sm text-on-surface-variant">
              High-precision simulation with volumetric glassware, automated burette stopcocks, and live electrodes
            </p>
          </div>
        </div>

        {/* Rig Switcher Tabs & Reset */}
        <div className="flex items-center gap-2">
          <div className="flex items-center gap-1 bg-surface-container-low p-1 rounded-lg">
            <button
              type="button"
              onClick={() => setActiveRig('titration')}
              className={`px-3 py-1.5 rounded-md font-label-md text-xs font-semibold transition ${
                activeRig === 'titration'
                  ? 'bg-surface-container-lowest text-primary shadow-xs'
                  : 'text-on-surface-variant hover:text-on-surface'
              }`}
            >
              Titration Workcell
            </button>
            <button
              type="button"
              onClick={() => setActiveRig('calorimetry')}
              className={`px-3 py-1.5 rounded-md font-label-md text-xs font-semibold transition ${
                activeRig === 'calorimetry'
                  ? 'bg-surface-container-lowest text-primary shadow-xs'
                  : 'text-on-surface-variant hover:text-on-surface'
              }`}
            >
              Calorimeter Rig
            </button>
            <button
              type="button"
              onClick={() => setActiveRig('spectroscopy')}
              className={`px-3 py-1.5 rounded-md font-label-md text-xs font-semibold transition ${
                activeRig === 'spectroscopy'
                  ? 'bg-surface-container-lowest text-primary shadow-xs'
                  : 'text-on-surface-variant hover:text-on-surface'
              }`}
            >
              Spectrophotometer
            </button>
            <button
              type="button"
              onClick={() => setActiveRig('gas-laws')}
              className={`px-3 py-1.5 rounded-md font-label-md text-xs font-semibold transition ${
                activeRig === 'gas-laws'
                  ? 'bg-surface-container-lowest text-primary shadow-xs'
                  : 'text-on-surface-variant hover:text-on-surface'
              }`}
            >
              Piston Chamber
            </button>
            <button
              type="button"
              onClick={() => setActiveRig('chromatography')}
              className={`px-3 py-1.5 rounded-md font-label-md text-xs font-semibold transition ${
                activeRig === 'chromatography'
                  ? 'bg-surface-container-lowest text-primary shadow-xs'
                  : 'text-on-surface-variant hover:text-on-surface'
              }`}
            >
              Chromatography Workstation
            </button>
            <button
              type="button"
              onClick={() => setActiveRig('colligative')}
              className={`px-3 py-1.5 rounded-md font-label-md text-xs font-semibold transition ${
                activeRig === 'colligative'
                  ? 'bg-surface-container-lowest text-primary shadow-xs'
                  : 'text-on-surface-variant hover:text-on-surface'
              }`}
            >
              Colligative Solutions
            </button>
            <button
              type="button"
              onClick={() => setActiveRig('ternary-lle')}
              className={`px-3 py-1.5 rounded-md font-label-md text-xs font-semibold transition ${
                activeRig === 'ternary-lle'
                  ? 'bg-surface-container-lowest text-primary shadow-xs'
                  : 'text-on-surface-variant hover:text-on-surface'
              }`}
            >
              Ternary LLE Rig
            </button>
            <button
              type="button"
              onClick={() => setActiveRig('surface-chemistry')}
              className={`px-3 py-1.5 rounded-md font-label-md text-xs font-semibold transition ${
                activeRig === 'surface-chemistry'
                  ? 'bg-surface-container-lowest text-primary shadow-xs'
                  : 'text-on-surface-variant hover:text-on-surface'
              }`}
            >
              Surface Chemistry & BET
            </button>
            <button
              type="button"
              onClick={() => setActiveRig('nuclear-decay')}
              className={`px-3 py-1.5 rounded-md font-label-md text-xs font-semibold transition ${
                activeRig === 'nuclear-decay'
                  ? 'bg-surface-container-lowest text-primary shadow-xs'
                  : 'text-on-surface-variant hover:text-on-surface'
              }`}
            >
              Nuclear Decay & Bateman
            </button>
            <button
              type="button"
              onClick={() => setActiveRig('statistical-thermo')}
              className={`px-3 py-1.5 rounded-md font-label-md text-xs font-semibold transition ${
                activeRig === 'statistical-thermo'
                  ? 'bg-surface-container-lowest text-primary shadow-xs'
                  : 'text-on-surface-variant hover:text-on-surface'
              }`}
            >
              Statistical Thermodynamics
            </button>
            <button
              onClick={() => setActiveRig('non-equilibrium-thermo')}
              className={`px-3 py-1.5 rounded-lg text-label-md font-label-md transition-colors ${
                activeRig === 'non-equilibrium-thermo'
                  ? 'bg-primary text-on-primary shadow-xs'
                  : 'text-on-surface-variant hover:text-on-surface hover:bg-surface-container'
              }`}
            >
              Non-Equilibrium Thermo
            </button>
            <button
              onClick={() => setActiveRig('supramolecular')}
              className={`px-3 py-1.5 rounded-lg text-label-md font-label-md transition-colors ${
                activeRig === 'supramolecular'
                  ? 'bg-primary text-on-primary shadow-xs'
                  : 'text-on-surface-variant hover:text-on-surface hover:bg-surface-container'
              }`}
            >
              Supramolecular
            </button>
            <button
              onClick={() => setActiveRig('dynamic-covalent')}
              className={`px-3 py-1.5 rounded-lg text-label-md font-label-md transition-colors ${
                activeRig === 'dynamic-covalent'
                  ? 'bg-primary text-on-primary shadow-xs'
                  : 'text-on-surface-variant hover:text-on-surface hover:bg-surface-container'
              }`}
            >
              Dynamic Covalent & DCL
            </button>
            <button
              onClick={() => setActiveRig('photochemistry')}
              className={`px-3 py-1.5 rounded-lg text-label-md font-label-md transition-colors ${
                activeRig === 'photochemistry'
                  ? 'bg-primary text-on-primary shadow-xs'
                  : 'text-on-surface-variant hover:text-on-surface hover:bg-surface-container'
              }`}
            >
              Photochemistry & FRET
            </button>
            <button
              onClick={() => setActiveRig('microfluidics')}
              className={`px-3 py-1.5 rounded-lg text-label-md font-label-md transition-colors ${
                activeRig === 'microfluidics'
                  ? 'bg-primary text-on-primary shadow-xs'
                  : 'text-on-surface-variant hover:text-on-surface hover:bg-surface-container'
              }`}
            >
              Microfluidics & Droplets
            </button>
            <button
              onClick={() => setActiveRig('hydrodynamic-electrochemistry')}
              className={`px-3 py-1.5 rounded-lg text-label-md font-label-md transition-colors ${
                activeRig === 'hydrodynamic-electrochemistry'
                  ? 'bg-primary text-on-primary shadow-xs'
                  : 'text-on-surface-variant hover:text-on-surface hover:bg-surface-container'
              }`}
            >
              RDE & Stripping
            </button>
            <button
              onClick={() => setActiveRig('mass-spectrometry')}
              className={`px-3 py-1.5 rounded-lg text-label-md font-label-md transition-colors ${
                activeRig === 'mass-spectrometry'
                  ? 'bg-primary text-on-primary shadow-xs'
                  : 'text-on-surface-variant hover:text-on-surface hover:bg-surface-container'
              }`}
            >
              GC/LC Mass Spec
            </button>
            <button
              onClick={() => setActiveRig('radical-reactions')}
              className={`px-3 py-1.5 rounded-lg text-label-md font-label-md transition-colors ${
                activeRig === 'radical-reactions'
                  ? 'bg-primary text-on-primary shadow-xs'
                  : 'text-on-surface-variant hover:text-on-surface hover:bg-surface-container'
              }`}
            >
              Radical Reactions & Stiff ODE
            </button>
            <button
              onClick={() => setActiveRig('atmospheric-aerosol')}
              className={`px-3 py-1.5 rounded-lg text-label-md font-label-md transition-colors ${
                activeRig === 'atmospheric-aerosol'
                  ? 'bg-primary text-on-primary shadow-xs'
                  : 'text-on-surface-variant hover:text-on-surface hover:bg-surface-container'
              }`}
            >
              Atmospheric Aerosol Microphysics
            </button>
            <button
              onClick={() => setActiveRig('chemical-safety')}
              className={`px-3 py-1.5 rounded-lg text-label-md font-label-md transition-colors ${
                activeRig === 'chemical-safety'
                  ? 'bg-primary text-on-primary shadow-xs'
                  : 'text-on-surface-variant hover:text-on-surface hover:bg-surface-container'
              }`}
            >
              GHS &amp; Safety Matrix
            </button>
            <button
              onClick={() => setActiveRig('organometallic-catalysis')}
              className={`px-3 py-1.5 rounded-lg text-label-md font-label-md transition-colors ${
                activeRig === 'organometallic-catalysis'
                  ? 'bg-primary text-on-primary shadow-xs'
                  : 'text-on-surface-variant hover:text-on-surface hover:bg-surface-container'
              }`}
            >
              Organometallic Catalysis
            </button>
            <button
              onClick={() => setActiveRig('solid-state-band')}
              className={`px-3 py-1.5 rounded-lg text-label-md font-label-md transition-colors ${
                activeRig === 'solid-state-band'
                  ? 'bg-primary text-on-primary shadow-xs'
                  : 'text-on-surface-variant hover:text-on-surface hover:bg-surface-container'
              }`}
            >
              Solid-State Band Structure
            </button>
            <button
              onClick={() => setActiveRig('bioinorganic')}
              className={`px-3 py-1.5 rounded-lg text-label-md font-label-md transition-colors ${
                activeRig === 'bioinorganic'
                  ? 'bg-primary text-on-primary shadow-xs'
                  : 'text-on-surface-variant hover:text-on-surface hover:bg-surface-container'
              }`}
            >
              Bioinorganic Metalloenzymes
            </button>
            <button
              onClick={() => setActiveRig('pericyclic-fmo')}
              className={`px-3 py-1.5 rounded-lg text-label-md font-label-md transition-colors ${
                activeRig === 'pericyclic-fmo'
                  ? 'bg-primary text-on-primary shadow-xs'
                  : 'text-on-surface-variant hover:text-on-surface hover:bg-surface-container'
              }`}
            >
              Woodward-Hoffmann FMO
            </button>
            <button
              onClick={() => setActiveRig('coupled-spectroscopy')}
              className={`px-3 py-1.5 rounded-lg text-label-md font-label-md transition-colors ${
                activeRig === 'coupled-spectroscopy'
                  ? 'bg-primary text-on-primary shadow-xs'
                  : 'text-on-surface-variant hover:text-on-surface hover:bg-surface-container'
              }`}
            >
              Coupled NMR/FTIR/MS
            </button>
            <button
              onClick={() => setActiveRig('reference-handbook')}
              className={`px-3 py-1.5 rounded-lg text-label-md font-label-md transition-colors ${
                activeRig === 'reference-handbook'
                  ? 'bg-primary text-on-primary shadow-xs'
                  : 'text-on-surface-variant hover:text-on-surface hover:bg-surface-container'
              }`}
            >
              Reference Handbook
            </button>
            <button
              onClick={() => setActiveRig('retrosynthesis')}
              className={`px-3 py-1.5 rounded-lg text-label-md font-label-md transition-colors ${
                activeRig === 'retrosynthesis'
                  ? 'bg-primary text-on-primary shadow-xs'
                  : 'text-on-surface-variant hover:text-on-surface hover:bg-surface-container'
              }`}
            >
              Retrosynthesis Lab
            </button>
            <button
              onClick={() => setActiveRig('electrolyte-activity')}
              className={`px-3 py-1.5 rounded-lg text-label-md font-label-md transition-colors ${
                activeRig === 'electrolyte-activity'
                  ? 'bg-primary text-on-primary shadow-xs'
                  : 'text-on-surface-variant hover:text-on-surface hover:bg-surface-container'
              }`}
            >
              Electrolyte & Debye-Hückel
            </button>
            <button
              onClick={() => setActiveRig('reactor-design')}
              className={`px-3 py-1.5 rounded-lg text-label-md font-label-md transition-colors ${
                activeRig === 'reactor-design'
                  ? 'bg-primary text-on-primary shadow-xs'
                  : 'text-on-surface-variant hover:text-on-surface hover:bg-surface-container'
              }`}
            >
              CSTR / PFR Reactors
            </button>
            <button
              onClick={() => setActiveRig('asymmetric-catalysis')}
              className={`px-3 py-1.5 rounded-lg text-label-md font-label-md transition-colors ${
                activeRig === 'asymmetric-catalysis'
                  ? 'bg-primary text-on-primary shadow-xs'
                  : 'text-on-surface-variant hover:text-on-surface hover:bg-surface-container'
              }`}
            >
              Asymmetric Catalysis
            </button>
            <button
              onClick={() => setActiveRig('distillation-vle')}
              className={`px-3 py-1.5 rounded-lg text-label-md font-label-md transition-colors ${
                activeRig === 'distillation-vle'
                  ? 'bg-primary text-on-primary shadow-xs'
                  : 'text-on-surface-variant hover:text-on-surface hover:bg-surface-container'
              }`}
            >
              McCabe-Thiele Distillation
            </button>
            <button
              onClick={() => setActiveRig('enzyme-kinetics')}
              className={`px-3 py-1.5 rounded-lg text-label-md font-label-md transition-colors ${
                activeRig === 'enzyme-kinetics'
                  ? 'bg-primary text-on-primary shadow-xs'
                  : 'text-on-surface-variant hover:text-on-surface hover:bg-surface-container'
              }`}
            >
              Enzyme Kinetics Lab
            </button>
            <button
              onClick={() => setActiveRig('morse-rovibrational')}
              className={`px-3 py-1.5 rounded-lg text-label-md font-label-md transition-colors ${
                activeRig === 'morse-rovibrational'
                  ? 'bg-primary text-on-primary shadow-xs'
                  : 'text-on-surface-variant hover:text-on-surface hover:bg-surface-container'
              }`}
            >
              Rovibrational IR
            </button>
            <button
              onClick={() => setActiveRig('edta-chelometry')}
              className={`px-3 py-1.5 rounded-lg text-label-md font-label-md transition-colors ${
                activeRig === 'edta-chelometry'
                  ? 'bg-primary text-on-primary shadow-xs'
                  : 'text-on-surface-variant hover:text-on-surface hover:bg-surface-container'
              }`}
            >
              EDTA Chelometry
            </button>
            <button
              onClick={() => setActiveRig('green-chemistry')}
              className={`px-3 py-1.5 rounded-lg text-label-md font-label-md transition-colors ${
                activeRig === 'green-chemistry'
                  ? 'bg-primary text-on-primary shadow-xs'
                  : 'text-on-surface-variant hover:text-on-surface hover:bg-surface-container'
              }`}
            >
              Green Chemistry PMI
            </button>
            <button
              onClick={() => setActiveRig('latimer-frost')}
              className={`px-3 py-1.5 rounded-lg text-label-md font-label-md transition-colors ${
                activeRig === 'latimer-frost'
                  ? 'bg-primary text-on-primary shadow-xs'
                  : 'text-on-surface-variant hover:text-on-surface hover:bg-surface-container'
              }`}
            >
              Latimer &amp; Frost Redox
            </button>
            <button
              onClick={() => setActiveRig('spectral-atlas')}
              className={`px-3 py-1.5 rounded-lg text-label-md font-label-md transition-colors ${
                activeRig === 'spectral-atlas'
                  ? 'bg-primary text-on-primary shadow-xs'
                  : 'text-on-surface-variant hover:text-on-surface hover:bg-surface-container'
              }`}
            >
              Spectral Correlation Atlas
            </button>
            <button
              onClick={() => setActiveRig('mineralogy-lattice')}
              className={`px-3 py-1.5 rounded-lg text-label-md font-label-md transition-colors ${
                activeRig === 'mineralogy-lattice'
                  ? 'bg-primary text-on-primary shadow-xs'
                  : 'text-on-surface-variant hover:text-on-surface hover:bg-surface-container'
              }`}
            >
              Mineralogy &amp; Lattices
            </button>
            <button
              onClick={() => setActiveRig('polyprotic-speciation')}
              className={`px-3 py-1.5 rounded-lg text-label-md font-label-md transition-colors ${
                activeRig === 'polyprotic-speciation'
                  ? 'bg-primary text-on-primary shadow-xs'
                  : 'text-on-surface-variant hover:text-on-surface hover:bg-surface-container'
              }`}
            >
              Polyprotic Speciation
            </button>
            <button
              onClick={() => setActiveRig('photovoltaics')}
              className={`px-3 py-1.5 rounded-lg text-label-md font-label-md transition-colors ${
                activeRig === 'photovoltaics'
                  ? 'bg-primary text-on-primary shadow-xs'
                  : 'text-on-surface-variant hover:text-on-surface hover:bg-surface-container'
              }`}
            >
              Solar Photovoltaics
            </button>
            <button
              onClick={() => setActiveRig('dft-benchmark')}
              className={`px-3 py-1.5 rounded-lg text-label-md font-label-md transition-colors ${
                activeRig === 'dft-benchmark'
                  ? 'bg-primary text-on-primary shadow-xs'
                  : 'text-on-surface-variant hover:text-on-surface hover:bg-surface-container'
              }`}
            >
              DFT Benchmark
            </button>
            <button
              onClick={() => setActiveRig('polymer-flory')}
              className={`px-3 py-1.5 rounded-lg text-label-md font-label-md transition-colors ${
                activeRig === 'polymer-flory'
                  ? 'bg-primary text-on-primary shadow-xs'
                  : 'text-on-surface-variant hover:text-on-surface hover:bg-surface-container'
              }`}
            >
              Polymer Flory-Huggins
            </button>
            <button
              onClick={() => setActiveRig('toxicology-compendium')}
              className={`px-3 py-1.5 rounded-lg text-label-md font-label-md transition-colors ${
                activeRig === 'toxicology-compendium'
                  ? 'bg-primary text-on-primary shadow-xs'
                  : 'text-on-surface-variant hover:text-on-surface hover:bg-surface-container'
              }`}
            >
              Toxicology &amp; Safety
            </button>
            <button
              onClick={() => setActiveRig('problem-bank')}
              className={`px-3 py-1.5 rounded-lg text-label-md font-label-md transition-colors ${
                activeRig === 'problem-bank'
                  ? 'bg-primary text-on-primary shadow-xs'
                  : 'text-on-surface-variant hover:text-on-surface hover:bg-surface-container'
              }`}
            >
              Problem Bank
            </button>
            <button
              onClick={() => setActiveRig('xrd-diffraction')}
              className={`px-3 py-1.5 rounded-lg text-label-md font-label-md transition-colors ${
                activeRig === 'xrd-diffraction'
                  ? 'bg-primary text-on-primary shadow-xs'
                  : 'text-on-surface-variant hover:text-on-surface hover:bg-surface-container'
              }`}
            >
              XRD Diffraction
            </button>
            <button
              onClick={() => setActiveRig('eis-impedance')}
              className={`px-3 py-1.5 rounded-lg text-label-md font-label-md transition-colors ${
                activeRig === 'eis-impedance'
                  ? 'bg-primary text-on-primary shadow-xs'
                  : 'text-on-surface-variant hover:text-on-surface hover:bg-surface-container'
              }`}
            >
              EIS Impedance
            </button>
            <button
              onClick={() => setActiveRig('heat-exchanger')}
              className={`px-3 py-1.5 rounded-lg text-label-md font-label-md transition-colors ${
                activeRig === 'heat-exchanger'
                  ? 'bg-primary text-on-primary shadow-xs'
                  : 'text-on-surface-variant hover:text-on-surface hover:bg-surface-container'
              }`}
            >
              Heat Exchanger
            </button>
            <button
              onClick={() => setActiveRig('adsorption-isotherm')}
              className={`px-3 py-1.5 rounded-lg text-label-md font-label-md transition-colors ${
                activeRig === 'adsorption-isotherm'
                  ? 'bg-primary text-on-primary shadow-xs'
                  : 'text-on-surface-variant hover:text-on-surface hover:bg-surface-container'
              }`}
            >
              Adsorption &amp; BET
            </button>
            <button
              onClick={() => setActiveRig('packed-bed-reactor')}
              className={`px-3 py-1.5 rounded-lg text-label-md font-label-md transition-colors ${
                activeRig === 'packed-bed-reactor'
                  ? 'bg-primary text-on-primary shadow-xs'
                  : 'text-on-surface-variant hover:text-on-surface hover:bg-surface-container'
              }`}
            >
              Packed-Bed Reactor
            </button>
            <button
              onClick={() => setActiveRig('batch-crystallization')}
              className={`px-3 py-1.5 rounded-lg text-label-md font-label-md transition-colors ${
                activeRig === 'batch-crystallization'
                  ? 'bg-primary text-on-primary shadow-xs'
                  : 'text-on-surface-variant hover:text-on-surface hover:bg-surface-container'
              }`}
            >
              Crystallization PBE
            </button>
            <button
              onClick={() => setActiveRig('membrane-separation')}
              className={`px-3 py-1.5 rounded-lg text-label-md font-label-md transition-colors ${
                activeRig === 'membrane-separation'
                  ? 'bg-primary text-on-primary shadow-xs'
                  : 'text-on-surface-variant hover:text-on-surface hover:bg-surface-container'
              }`}
            >
              Membrane Separation
            </button>
            <button
              onClick={() => setActiveRig('process-control')}
              className={`px-3 py-1.5 rounded-lg text-label-md font-label-md transition-colors ${
                activeRig === 'process-control'
                  ? 'bg-primary text-on-primary shadow-xs'
                  : 'text-on-surface-variant hover:text-on-surface hover:bg-surface-container'
              }`}
            >
              Process Control PID
            </button>
            <button
              onClick={() => setActiveRig('fluidized-bed')}
              className={`px-3 py-1.5 rounded-lg text-label-md font-label-md transition-colors ${
                activeRig === 'fluidized-bed'
                  ? 'bg-primary text-on-primary shadow-xs'
                  : 'text-on-surface-variant hover:text-on-surface hover:bg-surface-container'
              }`}
            >
              Fluidized Bed
            </button>
            <button
              onClick={() => setActiveRig('liquid-extraction')}
              className={`px-3 py-1.5 rounded-lg text-label-md font-label-md transition-colors ${
                activeRig === 'liquid-extraction'
                  ? 'bg-primary text-on-primary shadow-xs'
                  : 'text-on-surface-variant hover:text-on-surface hover:bg-surface-container'
              }`}
            >
              Liquid Extraction
            </button>
            <button
              onClick={() => setActiveRig('rotary-filtration')}
              className={`px-3 py-1.5 rounded-lg text-label-md font-label-md transition-colors ${
                activeRig === 'rotary-filtration'
                  ? 'bg-primary text-on-primary shadow-xs'
                  : 'text-on-surface-variant hover:text-on-surface hover:bg-surface-container'
              }`}
            >
              Rotary Filtration
            </button>
            <button
              onClick={() => setActiveRig('cyclone-separator')}
              className={`px-3 py-1.5 rounded-lg text-label-md font-label-md transition-colors ${
                activeRig === 'cyclone-separator'
                  ? 'bg-primary text-on-primary shadow-xs'
                  : 'text-on-surface-variant hover:text-on-surface hover:bg-surface-container'
              }`}
            >
              Cyclone Separator
            </button>
            <button
              onClick={() => setActiveRig('merkel-cooling-tower')}
              className={`px-3 py-1.5 rounded-lg text-label-md font-label-md transition-colors ${
                activeRig === 'merkel-cooling-tower'
                  ? 'bg-primary text-on-primary shadow-xs'
                  : 'text-on-surface-variant hover:text-on-surface hover:bg-surface-container'
              }`}
            >
              Cooling Tower
            </button>
            <button
              onClick={() => setActiveRig('flotation')}
              className={`px-3 py-1.5 rounded-lg text-label-md font-label-md transition-colors ${
                activeRig === 'flotation'
                  ? 'bg-primary text-on-primary shadow-xs'
                  : 'text-on-surface-variant hover:text-on-surface hover:bg-surface-container'
              }`}
            >
              Flotation
            </button>
            <button
              onClick={() => setActiveRig('msmpr')}
              className={`px-3 py-1.5 rounded-lg text-label-md font-label-md transition-colors ${
                activeRig === 'msmpr'
                  ? 'bg-primary text-on-primary shadow-xs'
                  : 'text-on-surface-variant hover:text-on-surface hover:bg-surface-container'
              }`}
            >
              MSMPR
            </button>
            <button
              onClick={() => setActiveRig('hydrocyclone')}
              className={`px-3 py-1.5 rounded-lg text-label-md font-label-md transition-colors ${
                activeRig === 'hydrocyclone'
                  ? 'bg-primary text-on-primary shadow-xs'
                  : 'text-on-surface-variant hover:text-on-surface hover:bg-surface-container'
              }`}
            >
              Hydrocyclone
            </button>
            <button
              onClick={() => setActiveRig('belt-conveyor')}
              className={`px-3 py-1.5 rounded-lg text-label-md font-label-md transition-colors ${
                activeRig === 'belt-conveyor'
                  ? 'bg-primary text-on-primary shadow-xs'
                  : 'text-on-surface-variant hover:text-on-surface hover:bg-surface-container'
              }`}
            >
              Belt Conveyor
            </button>
            <button
              onClick={() => setActiveRig('ball-mill')}
              className={`px-3 py-1.5 rounded-lg text-label-md font-label-md transition-colors ${
                activeRig === 'ball-mill'
                  ? 'bg-primary text-on-primary shadow-xs'
                  : 'text-on-surface-variant hover:text-on-surface hover:bg-surface-container'
              }`}
            >
              Ball Mill
            </button>
            <button
              onClick={() => setActiveRig('centrifugal-pump')}
              className={`px-3 py-1.5 rounded-lg text-label-md font-label-md transition-colors ${
                activeRig === 'centrifugal-pump'
                  ? 'bg-primary text-on-primary shadow-xs'
                  : 'text-on-surface-variant hover:text-on-surface hover:bg-surface-container'
              }`}
            >
              Centrifugal Pump
            </button>
            <button
              onClick={() => setActiveRig('orifice-meter')}
              className={`px-3 py-1.5 rounded-lg text-label-md font-label-md transition-colors ${
                activeRig === 'orifice-meter'
                  ? 'bg-primary text-on-primary shadow-xs'
                  : 'text-on-surface-variant hover:text-on-surface hover:bg-surface-container'
              }`}
            >
              Orifice Meter
            </button>
            <button
              onClick={() => setActiveRig('control-valve')}
              className={`px-3 py-1.5 rounded-lg text-label-md font-label-md transition-colors ${
                activeRig === 'control-valve'
                  ? 'bg-primary text-on-primary shadow-xs'
                  : 'text-on-surface-variant hover:text-on-surface hover:bg-surface-container'
              }`}
            >
              Control Valve
            </button>
            <button
              onClick={() => setActiveRig('pipe-friction')}
              className={`px-3 py-1.5 rounded-lg text-label-md font-label-md transition-colors ${
                activeRig === 'pipe-friction'
                  ? 'bg-primary text-on-primary shadow-xs'
                  : 'text-on-surface-variant hover:text-on-surface hover:bg-surface-container'
              }`}
            >
              Pipe Friction
            </button>
            <button
              onClick={() => setActiveRig('npsh-cavitation')}
              className={`px-3 py-1.5 rounded-lg text-label-md font-label-md transition-colors ${
                activeRig === 'npsh-cavitation'
                  ? 'bg-primary text-on-primary shadow-xs'
                  : 'text-on-surface-variant hover:text-on-surface hover:bg-surface-container'
              }`}
            >
              NPSH Cavitation
            </button>
            <button
              onClick={() => setActiveRig('compressor')}
              className={`px-3 py-1.5 rounded-lg text-label-md font-label-md transition-colors ${
                activeRig === 'compressor'
                  ? 'bg-primary text-on-primary shadow-xs'
                  : 'text-on-surface-variant hover:text-on-surface hover:bg-surface-container'
              }`}
            >
              Compressor
            </button>
            <button
              onClick={() => setActiveRig('steam-turbine')}
              className={`px-3 py-1.5 rounded-lg text-label-md font-label-md transition-colors ${
                activeRig === 'steam-turbine'
                  ? 'bg-primary text-on-primary shadow-xs'
                  : 'text-on-surface-variant hover:text-on-surface hover:bg-surface-container'
              }`}
            >
              Steam Turbine
            </button>
            <button
              onClick={() => setActiveRig('refrigeration')}
              className={`px-3 py-1.5 rounded-lg text-label-md font-label-md transition-colors ${
                activeRig === 'refrigeration'
                  ? 'bg-primary text-on-primary shadow-xs'
                  : 'text-on-surface-variant hover:text-on-surface hover:bg-surface-container'
              }`}
            >
              Refrigeration
            </button>
            <button
              onClick={() => setActiveRig('boiler')}
              className={`px-3 py-1.5 rounded-lg text-label-md font-label-md transition-colors ${
                activeRig === 'boiler'
                  ? 'bg-primary text-on-primary shadow-xs'
                  : 'text-on-surface-variant hover:text-on-surface hover:bg-surface-container'
              }`}
            >
              Boiler Efficiency
            </button>
            <button
              onClick={() => setActiveRig('flare-stack')}
              className={`px-3 py-1.5 rounded-lg text-label-md font-label-md transition-colors ${
                activeRig === 'flare-stack'
                  ? 'bg-primary text-on-primary shadow-xs'
                  : 'text-on-surface-variant hover:text-on-surface hover:bg-surface-container'
              }`}
            >
              Flare Stack
            </button>
            <button
              onClick={() => setActiveRig('scrubber')}
              className={`px-3 py-1.5 rounded-lg text-label-md font-label-md transition-colors ${
                activeRig === 'scrubber'
                  ? 'bg-primary text-on-primary shadow-xs'
                  : 'text-on-surface-variant hover:text-on-surface hover:bg-surface-container'
              }`}
            >
              Venturi Scrubber
            </button>
            <button
              onClick={() => setActiveRig('esp')}
              className={`px-3 py-1.5 rounded-lg text-label-md font-label-md transition-colors ${
                activeRig === 'esp'
                  ? 'bg-primary text-on-primary shadow-xs'
                  : 'text-on-surface-variant hover:text-on-surface hover:bg-surface-container'
              }`}
            >
              ESP Precipitator
            </button>
            <button
              onClick={() => setActiveRig('baghouse')}
              className={`px-3 py-1.5 rounded-lg text-label-md font-label-md transition-colors ${
                activeRig === 'baghouse'
                  ? 'bg-primary text-on-primary shadow-xs'
                  : 'text-on-surface-variant hover:text-on-surface hover:bg-surface-container'
              }`}
            >
              Baghouse Filter
            </button>
            <button
              onClick={() => setActiveRig('npsh')}
              className={`px-3 py-1.5 rounded-lg text-label-md font-label-md transition-colors ${
                activeRig === 'npsh'
                  ? 'bg-primary text-on-primary shadow-xs'
                  : 'text-on-surface-variant hover:text-on-surface hover:bg-surface-container'
              }`}
            >
              NPSHa
            </button>
            <button
              onClick={() => setActiveRig('gas-absorption')}
              className={`px-3 py-1.5 rounded-lg text-label-md font-label-md transition-colors ${
                activeRig === 'gas-absorption'
                  ? 'bg-primary text-on-primary shadow-xs'
                  : 'text-on-surface-variant hover:text-on-surface hover:bg-surface-container'
              }`}
            >
              Gas Absorption
            </button>
            <button
              onClick={() => setActiveRig('bioreactor-monod')}
              className={`px-3 py-1.5 rounded-lg text-label-md font-label-md transition-colors ${
                activeRig === 'bioreactor-monod'
                  ? 'bg-primary text-on-primary shadow-xs'
                  : 'text-on-surface-variant hover:text-on-surface hover:bg-surface-container'
              }`}
            >
              Bioreactor Monod
            </button>
            <button
              onClick={() => setActiveRig('flash-drum')}
              className={`px-3 py-1.5 rounded-lg text-label-md font-label-md transition-colors ${
                activeRig === 'flash-drum'
                  ? 'bg-primary text-on-primary shadow-xs'
                  : 'text-on-surface-variant hover:text-on-surface hover:bg-surface-container'
              }`}
            >
              Flash Drum VLE
            </button>
            <button
              onClick={() => setActiveRig('pipe-flow')}
              className={`px-3 py-1.5 rounded-lg text-label-md font-label-md transition-colors ${
                activeRig === 'pipe-flow'
                  ? 'bg-primary text-on-primary shadow-xs'
                  : 'text-on-surface-variant hover:text-on-surface hover:bg-surface-container'
              }`}
            >
              Pipe Flow
            </button>
            <button
              onClick={() => setActiveRig('gas-compressor')}
              className={`px-3 py-1.5 rounded-lg text-label-md font-label-md transition-colors ${
                activeRig === 'gas-compressor'
                  ? 'bg-primary text-on-primary shadow-xs'
                  : 'text-on-surface-variant hover:text-on-surface hover:bg-surface-container'
              }`}
            >
              Gas Compressor
            </button>
            <button
              onClick={() => setActiveRig('sedimentation')}
              className={`px-3 py-1.5 rounded-lg text-label-md font-label-md transition-colors ${
                activeRig === 'sedimentation'
                  ? 'bg-primary text-on-primary shadow-xs'
                  : 'text-on-surface-variant hover:text-on-surface hover:bg-surface-container'
              }`}
            >
              Sedimentation
            </button>
            <button
              onClick={() => setActiveRig('centrifuge-separation')}
              className={`px-3 py-1.5 rounded-lg text-label-md font-label-md transition-colors ${
                activeRig === 'centrifuge-separation'
                  ? 'bg-primary text-on-primary shadow-xs'
                  : 'text-on-surface-variant hover:text-on-surface hover:bg-surface-container'
              }`}
            >
              Centrifuge Sigma
            </button>
            <button
              onClick={() => setActiveRig('refrigeration-cycle')}
              className={`px-3 py-1.5 rounded-lg text-label-md font-label-md transition-colors ${
                activeRig === 'refrigeration-cycle'
                  ? 'bg-primary text-on-primary shadow-xs'
                  : 'text-on-surface-variant hover:text-on-surface hover:bg-surface-container'
              }`}
            >
              Refrigeration COP
            </button>
            <button
              onClick={() => setActiveRig('tray-dryer')}
              className={`px-3 py-1.5 rounded-lg text-label-md font-label-md transition-colors ${
                activeRig === 'tray-dryer'
                  ? 'bg-primary text-on-primary shadow-xs'
                  : 'text-on-surface-variant hover:text-on-surface hover:bg-surface-container'
              }`}
            >
              Tray Dryer
            </button>
            <button
              onClick={() => setActiveRig('evaporator-design')}
              className={`px-3 py-1.5 rounded-lg text-label-md font-label-md transition-colors ${
                activeRig === 'evaporator-design'
                  ? 'bg-primary text-on-primary shadow-xs'
                  : 'text-on-surface-variant hover:text-on-surface hover:bg-surface-container'
              }`}
            >
              Evaporator
            </button>
            <button
              onClick={() => setActiveRig('rankine-cycle')}
              className={`px-3 py-1.5 rounded-lg text-label-md font-label-md transition-colors ${
                activeRig === 'rankine-cycle'
                  ? 'bg-primary text-on-primary shadow-xs'
                  : 'text-on-surface-variant hover:text-on-surface hover:bg-surface-container'
              }`}
            >
              Rankine Cycle
            </button>
            <button
              onClick={() => setActiveRig('flow-meter')}
              className={`px-3 py-1.5 rounded-lg text-label-md font-label-md transition-colors ${
                activeRig === 'flow-meter'
                  ? 'bg-primary text-on-primary shadow-xs'
                  : 'text-on-surface-variant hover:text-on-surface hover:bg-surface-container'
              }`}
            >
              Flowmeter
            </button>
            <button
              onClick={() => setActiveRig('combustion-flame')}
              className={`px-3 py-1.5 rounded-lg text-label-md font-label-md transition-colors ${
                activeRig === 'combustion-flame'
                  ? 'bg-primary text-on-primary shadow-xs'
                  : 'text-on-surface-variant hover:text-on-surface hover:bg-surface-container'
              }`}
            >
              Combustion Flame
            </button>
            <button
              onClick={() => setActiveRig('thermal-runaway')}
              className={`px-3 py-1.5 rounded-lg text-label-md font-label-md transition-colors ${
                activeRig === 'thermal-runaway'
                  ? 'bg-primary text-on-primary shadow-xs'
                  : 'text-on-surface-variant hover:text-on-surface hover:bg-surface-container'
              }`}
            >
              Thermal Runaway
            </button>
            <button
              onClick={() => setActiveRig('agitator-mixing')}
              className={`px-3 py-1.5 rounded-lg text-label-md font-label-md transition-colors ${
                activeRig === 'agitator-mixing'
                  ? 'bg-primary text-on-primary shadow-xs'
                  : 'text-on-surface-variant hover:text-on-surface hover:bg-surface-container'
              }`}
            >
              Agitator Mixing
            </button>
            <button
              onClick={() => setActiveRig('ion-exchange')}
              className={`px-3 py-1.5 rounded-lg text-label-md font-label-md transition-colors ${
                activeRig === 'ion-exchange'
                  ? 'bg-primary text-on-primary shadow-xs'
                  : 'text-on-surface-variant hover:text-on-surface hover:bg-surface-container'
              }`}
            >
              Ion Exchange
            </button>
            <button
              onClick={() => setActiveRig('spray-dryer')}
              className={`px-3 py-1.5 rounded-lg text-label-md font-label-md transition-colors ${
                activeRig === 'spray-dryer'
                  ? 'bg-primary text-on-primary shadow-xs'
                  : 'text-on-surface-variant hover:text-on-surface hover:bg-surface-container'
              }`}
            >
              Spray Dryer
            </button>
            <button
              onClick={() => setActiveRig('joule-thomson')}
              className={`px-3 py-1.5 rounded-lg text-label-md font-label-md transition-colors ${
                activeRig === 'joule-thomson'
                  ? 'bg-primary text-on-primary shadow-xs'
                  : 'text-on-surface-variant hover:text-on-surface hover:bg-surface-container'
              }`}
            >
              Joule-Thomson
            </button>
            <button
              onClick={() => setActiveRig('ultrafiltration')}
              className={`px-3 py-1.5 rounded-lg text-label-md font-label-md transition-colors ${
                activeRig === 'ultrafiltration'
                  ? 'bg-primary text-on-primary shadow-xs'
                  : 'text-on-surface-variant hover:text-on-surface hover:bg-surface-container'
              }`}
            >
              Ultrafiltration
            </button>
            <button
              onClick={() => setActiveRig('batch-distillation')}
              className={`px-3 py-1.5 rounded-lg text-label-md font-label-md transition-colors ${
                activeRig === 'batch-distillation'
                  ? 'bg-primary text-on-primary shadow-xs'
                  : 'text-on-surface-variant hover:text-on-surface hover:bg-surface-container'
              }`}
            >
              Batch Distillation
            </button>
            <button
              onClick={() => setActiveRig('leaching')}
              className={`px-3 py-1.5 rounded-lg text-label-md font-label-md transition-colors ${
                activeRig === 'leaching'
                  ? 'bg-primary text-on-primary shadow-xs'
                  : 'text-on-surface-variant hover:text-on-surface hover:bg-surface-container'
              }`}
            >
              Leaching
            </button>
            <button
              onClick={() => setActiveRig('rotary-filter')}
              className={`px-3 py-1.5 rounded-lg text-label-md font-label-md transition-colors ${
                activeRig === 'rotary-filter'
                  ? 'bg-primary text-on-primary shadow-xs'
                  : 'text-on-surface-variant hover:text-on-surface hover:bg-surface-container'
              }`}
            >
              Rotary Filter
            </button>
            <button
              onClick={() => setActiveRig('cyclone')}
              className={`px-3 py-1.5 rounded-lg text-label-md font-label-md transition-colors ${
                activeRig === 'cyclone'
                  ? 'bg-primary text-on-primary shadow-xs'
                  : 'text-on-surface-variant hover:text-on-surface hover:bg-surface-container'
              }`}
            >
              Cyclone
            </button>
            <button
              onClick={() => setActiveRig('ergun')}
              className={`px-3 py-1.5 rounded-lg text-label-md font-label-md transition-colors ${
                activeRig === 'ergun'
                  ? 'bg-primary text-on-primary shadow-xs'
                  : 'text-on-surface-variant hover:text-on-surface hover:bg-surface-container'
              }`}
            >
              Ergun Bed
            </button>
            <button
              onClick={() => setActiveRig('merkel-cooling-tower')}
              className={`px-3 py-1.5 rounded-lg text-label-md font-label-md transition-colors ${
                activeRig === 'merkel-cooling-tower'
                  ? 'bg-primary text-on-primary shadow-xs'
                  : 'text-on-surface-variant hover:text-on-surface hover:bg-surface-container'
              }`}
            >
              Cooling Tower
            </button>
            <button
              onClick={() => setActiveRig('flotation')}
              className={`px-3 py-1.5 rounded-lg text-label-md font-label-md transition-colors ${
                activeRig === 'flotation'
                  ? 'bg-primary text-on-primary shadow-xs'
                  : 'text-on-surface-variant hover:text-on-surface hover:bg-surface-container'
              }`}
            >
              Flotation
            </button>
            <button
              onClick={() => setActiveRig('msmpr')}
              className={`px-3 py-1.5 rounded-lg text-label-md font-label-md transition-colors ${
                activeRig === 'msmpr'
                  ? 'bg-primary text-on-primary shadow-xs'
                  : 'text-on-surface-variant hover:text-on-surface hover:bg-surface-container'
              }`}
            >
              MSMPR
            </button>
            <button
              onClick={() => setActiveRig('hydrocyclone')}
              className={`px-3 py-1.5 rounded-lg text-label-md font-label-md transition-colors ${
                activeRig === 'hydrocyclone'
                  ? 'bg-primary text-on-primary shadow-xs'
                  : 'text-on-surface-variant hover:text-on-surface hover:bg-surface-container'
              }`}
            >
              Hydrocyclone
            </button>
            <button
              onClick={() => setActiveRig('belt-conveyor')}
              className={`px-3 py-1.5 rounded-lg text-label-md font-label-md transition-colors ${
                activeRig === 'belt-conveyor'
                  ? 'bg-primary text-on-primary shadow-xs'
                  : 'text-on-surface-variant hover:text-on-surface hover:bg-surface-container'
              }`}
            >
              Belt Conveyor
            </button>
            <button
              onClick={() => setActiveRig('ball-mill')}
              className={`px-3 py-1.5 rounded-lg text-label-md font-label-md transition-colors ${
                activeRig === 'ball-mill'
                  ? 'bg-primary text-on-primary shadow-xs'
                  : 'text-on-surface-variant hover:text-on-surface hover:bg-surface-container'
              }`}
            >
              Ball Mill
            </button>
            <button
              onClick={() => setActiveRig('centrifugal-pump')}
              className={`px-3 py-1.5 rounded-lg text-label-md font-label-md transition-colors ${
                activeRig === 'centrifugal-pump'
                  ? 'bg-primary text-on-primary shadow-xs'
                  : 'text-on-surface-variant hover:text-on-surface hover:bg-surface-container'
              }`}
            >
              Centrifugal Pump
            </button>
            <button
              onClick={() => setActiveRig('orifice-meter')}
              className={`px-3 py-1.5 rounded-lg text-label-md font-label-md transition-colors ${
                activeRig === 'orifice-meter'
                  ? 'bg-primary text-on-primary shadow-xs'
                  : 'text-on-surface-variant hover:text-on-surface hover:bg-surface-container'
              }`}
            >
              Orifice Meter
            </button>
            <button
              onClick={() => setActiveRig('control-valve')}
              className={`px-3 py-1.5 rounded-lg text-label-md font-label-md transition-colors ${
                activeRig === 'control-valve'
                  ? 'bg-primary text-on-primary shadow-xs'
                  : 'text-on-surface-variant hover:text-on-surface hover:bg-surface-container'
              }`}
            >
              Control Valve
            </button>
            <button
              onClick={() => setActiveRig('pipe-friction')}
              className={`px-3 py-1.5 rounded-lg text-label-md font-label-md transition-colors ${
                activeRig === 'pipe-friction'
                  ? 'bg-primary text-on-primary shadow-xs'
                  : 'text-on-surface-variant hover:text-on-surface hover:bg-surface-container'
              }`}
            >
              Pipe Friction
            </button>
            <button
              onClick={() => setActiveRig('npsh-cavitation')}
              className={`px-3 py-1.5 rounded-lg text-label-md font-label-md transition-colors ${
                activeRig === 'npsh-cavitation'
                  ? 'bg-primary text-on-primary shadow-xs'
                  : 'text-on-surface-variant hover:text-on-surface hover:bg-surface-container'
              }`}
            >
              NPSH Cavitation
            </button>
            <button
              onClick={() => setActiveRig('compressor')}
              className={`px-3 py-1.5 rounded-lg text-label-md font-label-md transition-colors ${
                activeRig === 'compressor'
                  ? 'bg-primary text-on-primary shadow-xs'
                  : 'text-on-surface-variant hover:text-on-surface hover:bg-surface-container'
              }`}
            >
              Compressor
            </button>
            <button
              onClick={() => setActiveRig('steam-turbine')}
              className={`px-3 py-1.5 rounded-lg text-label-md font-label-md transition-colors ${
                activeRig === 'steam-turbine'
                  ? 'bg-primary text-on-primary shadow-xs'
                  : 'text-on-surface-variant hover:text-on-surface hover:bg-surface-container'
              }`}
            >
              Steam Turbine
            </button>
            <button
              onClick={() => setActiveRig('refrigeration')}
              className={`px-3 py-1.5 rounded-lg text-label-md font-label-md transition-colors ${
                activeRig === 'refrigeration'
                  ? 'bg-primary text-on-primary shadow-xs'
                  : 'text-on-surface-variant hover:text-on-surface hover:bg-surface-container'
              }`}
            >
              Refrigeration
            </button>
            <button
              onClick={() => setActiveRig('boiler')}
              className={`px-3 py-1.5 rounded-lg text-label-md font-label-md transition-colors ${
                activeRig === 'boiler'
                  ? 'bg-primary text-on-primary shadow-xs'
                  : 'text-on-surface-variant hover:text-on-surface hover:bg-surface-container'
              }`}
            >
              Boiler Efficiency
            </button>
            <button
              onClick={() => setActiveRig('flare-stack')}
              className={`px-3 py-1.5 rounded-lg text-label-md font-label-md transition-colors ${
                activeRig === 'flare-stack'
                  ? 'bg-primary text-on-primary shadow-xs'
                  : 'text-on-surface-variant hover:text-on-surface hover:bg-surface-container'
              }`}
            >
              Flare Stack
            </button>
            <button
              onClick={() => setActiveRig('scrubber')}
              className={`px-3 py-1.5 rounded-lg text-label-md font-label-md transition-colors ${
                activeRig === 'scrubber'
                  ? 'bg-primary text-on-primary shadow-xs'
                  : 'text-on-surface-variant hover:text-on-surface hover:bg-surface-container'
              }`}
            >
              Venturi Scrubber
            </button>
            <button
              onClick={() => setActiveRig('esp')}
              className={`px-3 py-1.5 rounded-lg text-label-md font-label-md transition-colors ${
                activeRig === 'esp'
                  ? 'bg-primary text-on-primary shadow-xs'
                  : 'text-on-surface-variant hover:text-on-surface hover:bg-surface-container'
              }`}
            >
              ESP Precipitator
            </button>
            <button
              onClick={() => setActiveRig('baghouse')}
              className={`px-3 py-1.5 rounded-lg text-label-md font-label-md transition-colors ${
                activeRig === 'baghouse'
                  ? 'bg-primary text-on-primary shadow-xs'
                  : 'text-on-surface-variant hover:text-on-surface hover:bg-surface-container'
              }`}
            >
              Baghouse Filter
            </button>
            <button
              onClick={() => setActiveRig('npsh')}
              className={`px-3 py-1.5 rounded-lg text-label-md font-label-md transition-colors ${
                activeRig === 'npsh'
                  ? 'bg-primary text-on-primary shadow-xs'
                  : 'text-on-surface-variant hover:text-on-surface hover:bg-surface-container'
              }`}
            >
              NPSHa
            </button>
          </div>

          {activeRig === 'titration' && (
            <button
              onClick={handleReset}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-surface-container text-on-surface hover:bg-surface-container-high transition-colors font-label-md text-label-md"
              type="button"
            >
              <span className="material-symbols-outlined text-[18px]">restart_alt</span>
              <span>Clean Glassware</span>
            </button>
          )}
        </div>
      </div>

      {/* Main Laboratory Rig Viewport */}
      {activeRig === 'baghouse' ? (
        <BaghouseWorkstation />
      ) : activeRig === 'esp' ? (
        <EspWorkstation />
      ) : activeRig === 'scrubber' ? (
        <ScrubberWorkstation />
      ) : activeRig === 'flare-stack' ? (
        <FlareStackWorkstation />
      ) : activeRig === 'boiler' ? (
        <BoilerWorkstation />
      ) : activeRig === 'refrigeration' ? (
        <RefrigerationWorkstation />
      ) : activeRig === 'steam-turbine' ? (
        <SteamTurbineWorkstation />
      ) : activeRig === 'compressor' ? (
        <CompressorWorkstation />
      ) : activeRig === 'npsh-cavitation' ? (
        <NpshWorkstation />
      ) : activeRig === 'pipe-friction' ? (
        <PipeFrictionWorkstation />
      ) : activeRig === 'control-valve' ? (
        <ControlValveWorkstation />
      ) : activeRig === 'orifice-meter' ? (
        <OrificeMeterWorkstation />
      ) : activeRig === 'centrifugal-pump' ? (
        <CentrifugalPumpWorkstation />
      ) : activeRig === 'ball-mill' ? (
        <BallMillWorkstation />
      ) : activeRig === 'belt-conveyor' ? (
        <BeltConveyorWorkstation />
      ) : activeRig === 'hydrocyclone' ? (
        <HydrocycloneWorkstation />
      ) : activeRig === 'msmpr' ? (
        <MsmprWorkstation />
      ) : activeRig === 'flotation' ? (
        <FlotationWorkstation />
      ) : activeRig === 'merkel-cooling-tower' ? (
        <CoolingTowerWorkstation />
      ) : activeRig === 'ergun' ? (
        <ErgunWorkstation />
      ) : activeRig === 'cyclone' ? (
        <CycloneWorkstation />
      ) : activeRig === 'rotary-filter' ? (
        <RotaryFilterWorkstation />
      ) : activeRig === 'leaching' ? (
        <LeachingWorkstation />
      ) : activeRig === 'batch-distillation' ? (
        <BatchDistillationWorkstation />
      ) : activeRig === 'ultrafiltration' ? (
        <UltrafiltrationWorkstation />
      ) : activeRig === 'joule-thomson' ? (
        <JouleThomsonWorkstation />
      ) : activeRig === 'spray-dryer' ? (
        <SprayDryerWorkstation />
      ) : activeRig === 'ion-exchange' ? (
        <IonExchangeWorkstation />
      ) : activeRig === 'agitator-mixing' ? (
        <AgitatorMixingWorkstation />
      ) : activeRig === 'thermal-runaway' ? (
        <ThermalRunawayWorkstation />
      ) : activeRig === 'combustion-flame' ? (
        <CombustionFlameWorkstation />
      ) : activeRig === 'flow-meter' ? (
        <FlowMeterWorkstation />
      ) : activeRig === 'rankine-cycle' ? (
        <RankineCycleWorkstation />
      ) : activeRig === 'evaporator-design' ? (
        <EvaporatorDesignWorkstation />
      ) : activeRig === 'tray-dryer' ? (
        <TrayDryerWorkstation />
      ) : activeRig === 'refrigeration-cycle' ? (
        <RefrigerationCycleWorkstation />
      ) : activeRig === 'centrifuge-separation' ? (
        <CentrifugeSeparationWorkstation />
      ) : activeRig === 'sedimentation' ? (
        <SedimentationWorkstation />
      ) : activeRig === 'gas-compressor' ? (
        <GasCompressorWorkstation />
      ) : activeRig === 'pipe-flow' ? (
        <PipeFlowWorkstation />
      ) : activeRig === 'flash-drum' ? (
        <FlashDrumWorkstation />
      ) : activeRig === 'bioreactor-monod' ? (
        <BioreactorMonodWorkstation />
      ) : activeRig === 'gas-absorption' ? (
        <GasAbsorptionWorkstation />
      ) : activeRig === 'cooling-tower' ? (
        <CoolingTowerWorkstation />
      ) : activeRig === 'cyclone-separator' ? (
        <CycloneSeparatorWorkstation />
      ) : activeRig === 'rotary-filtration' ? (
        <RotaryFiltrationWorkstation />
      ) : activeRig === 'liquid-extraction' ? (
        <LiquidExtractionWorkstation />
      ) : activeRig === 'fluidized-bed' ? (
        <FluidizedBedWorkstation />
      ) : activeRig === 'process-control' ? (
        <ProcessControlWorkstation />
      ) : activeRig === 'membrane-separation' ? (
        <MembraneSeparationWorkstation />
      ) : activeRig === 'batch-crystallization' ? (
        <BatchCrystallizationWorkstation />
      ) : activeRig === 'packed-bed-reactor' ? (
        <PackedBedReactorWorkstation />
      ) : activeRig === 'adsorption-isotherm' ? (
        <AdsorptionIsothermWorkstation />
      ) : activeRig === 'heat-exchanger' ? (
        <HeatExchangerWorkstation />
      ) : activeRig === 'eis-impedance' ? (
        <EisImpedanceWorkstation />
      ) : activeRig === 'xrd-diffraction' ? (
        <XrdDiffractionWorkstation />
      ) : activeRig === 'problem-bank' ? (
        <ProblemBankWorkstation />
      ) : activeRig === 'toxicology-compendium' ? (
        <ToxicologyCompendiumWorkstation />
      ) : activeRig === 'polymer-flory' ? (
        <PolymerFloryWorkstation />
      ) : activeRig === 'dft-benchmark' ? (
        <DftBenchmarkWorkstation />
      ) : activeRig === 'photovoltaics' ? (
        <PhotovoltaicsWorkstation />
      ) : activeRig === 'polyprotic-speciation' ? (
        <PolyproticSpeciationWorkstation />
      ) : activeRig === 'mineralogy-lattice' ? (
        <MineralogyLatticeWorkstation />
      ) : activeRig === 'spectral-atlas' ? (
        <SpectralAtlasWorkstation />
      ) : activeRig === 'latimer-frost' ? (
        <LatimerFrostWorkstation />
      ) : activeRig === 'green-chemistry' ? (
        <GreenChemistryWorkstation />
      ) : activeRig === 'edta-chelometry' ? (
        <EdtaChelometryWorkstation />
      ) : activeRig === 'morse-rovibrational' ? (
        <MorseRovibrationalWorkstation />
      ) : activeRig === 'enzyme-kinetics' ? (
        <EnzymeKineticsWorkstation />
      ) : activeRig === 'distillation-vle' ? (
        <DistillationWorkstation />
      ) : activeRig === 'asymmetric-catalysis' ? (
        <AsymmetricCatalysisWorkstation />
      ) : activeRig === 'reactor-design' ? (
        <ReactorDesignWorkstation />
      ) : activeRig === 'electrolyte-activity' ? (
        <ElectrolyteActivityWorkstation />
      ) : activeRig === 'retrosynthesis' ? (
        <RetrosynthesisWorkstation />
      ) : activeRig === 'reference-handbook' ? (
        <ReferenceHandbookWorkstation />
      ) : activeRig === 'coupled-spectroscopy' ? (
        <CoupledSpectroscopyWorkstation />
      ) : activeRig === 'pericyclic-fmo' ? (
        <PericyclicWorkstation />
      ) : activeRig === 'bioinorganic' ? (
        <BioinorganicWorkstation />
      ) : activeRig === 'solid-state-band' ? (
        <SolidStateBandWorkstation />
      ) : activeRig === 'organometallic-catalysis' ? (
        <OrganometallicWorkstation />
      ) : activeRig === 'chemical-safety' ? (
        <ChemicalSafetyWorkstation />
      ) : activeRig === 'atmospheric-aerosol' ? (
        <AtmosphericAerosolWorkstation />
      ) : activeRig === 'radical-reactions' ? (
        <RadicalReactionNetworkWorkstation />
      ) : activeRig === 'mass-spectrometry' ? (
        <MassSpectrometryWorkstation />
      ) : activeRig === 'hydrodynamic-electrochemistry' ? (
        <HydrodynamicElectrochemistryWorkstation />
      ) : activeRig === 'microfluidics' ? (
        <MicrofluidicsWorkstation />
      ) : activeRig === 'photochemistry' ? (
        <PhotochemistryWorkstation />
      ) : activeRig === 'dynamic-covalent' ? (
        <DynamicCovalentWorkstation />
      ) : activeRig === 'supramolecular' ? (
        <SupramolecularWorkstation />
      ) : activeRig === 'non-equilibrium-thermo' ? (
        <NonEquilibriumThermoWorkstation />
      ) : activeRig === 'statistical-thermo' ? (
        <StatisticalThermoWorkstation />
      ) : activeRig === 'nuclear-decay' ? (
        <NuclearDecayWorkstation />
      ) : activeRig === 'surface-chemistry' ? (
        <SurfaceChemistryWorkstation />
      ) : activeRig === 'ternary-lle' ? (
        <TernaryPhaseDiagramWorkstation />
      ) : activeRig === 'colligative' ? (
        <ColligativeWorkstation />
      ) : activeRig === 'chromatography' ? (
        <ChromatographyWorkstation />
      ) : activeRig === 'spectroscopy' ? (
        <SpectrophotometerRig />
      ) : activeRig === 'calorimetry' ? (
        <CalorimeterRig />
      ) : activeRig === 'gas-laws' ? (
        <GasLawsPistonRig />
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-space-md items-start">
        {/* Left Column: Inventory & Reagent Rack (3 cols) */}
        <div className="lg:col-span-3">
          <ReagentShelf
            reagents={reagents}
            activeTitrant={session.titrant}
            activeAnalyte={session.analyte}
            onSelectTitrant={handleSelectTitrant}
            onSelectAnalyte={handleSelectAnalyte}
          />
        </div>

        {/* Center Column: Central Glassware Viewport & Controls (6 cols) */}
        <div className="lg:col-span-6">
          <TitrationRig
            session={session}
            onDispense={handleDispense}
            onToggleStirrer={handleToggleStirrer}
          />
        </div>

        {/* Right Column: Sensor Metrics & Experiment Log (3 cols) */}
        <div className="lg:col-span-3">
          <ObservationLog
            session={session}
            onReset={handleReset}
            onAskAi={() =>
              onAskAi(
                `Analyze the acid-base titration of 0.1 M HCl with 0.1 M NaOH using phenolphthalein indicator at equivalence point V = ${session.titrantVolumeAdded.toFixed(
                  2
                )} mL`
              )
            }
          />
        </div>
      </div>
    )}
  </div>
);
};
