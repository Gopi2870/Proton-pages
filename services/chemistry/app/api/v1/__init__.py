"""
API v1 Router Aggregator.
"""
from fastapi import APIRouter
from services.chemistry.app.api.v1.endpoints.health import router as health_router
from services.chemistry.app.api.v1.endpoints.elements import router as elements_router
from services.chemistry.app.api.v1.endpoints.compounds import router as compounds_router
from services.chemistry.app.api.v1.endpoints.formulas import router as formulas_router
from services.chemistry.app.api.v1.endpoints.reactions import router as reactions_router
from services.chemistry.app.api.v1.endpoints.stoichiometry import router as stoichiometry_router
from services.chemistry.app.api.v1.endpoints.mixer import router as mixer_router
from services.chemistry.app.api.v1.endpoints.search import router as search_router
from services.chemistry.app.api.v1.endpoints.auth import router as auth_router
from services.chemistry.app.api.v1.endpoints.bookmarks import router as bookmarks_router
from services.chemistry.app.api.v1.endpoints.experiments import router as experiments_router
from services.chemistry.app.api.v1.endpoints.thermo import router as thermo_router
from services.chemistry.app.api.v1.endpoints.electrochemistry import router as electrochemistry_router
from services.chemistry.app.api.v1.endpoints.virtual_lab import router as virtual_lab_router
from services.chemistry.app.api.v1.endpoints.spectroscopy import router as spectroscopy_router
from services.chemistry.app.api.v1.endpoints.kinetics import router as kinetics_router
from services.chemistry.app.api.v1.endpoints.gas_laws import router as gas_laws_router
from services.chemistry.app.api.v1.endpoints.crystallography import router as crystallography_router
from services.chemistry.app.api.v1.endpoints.mechanisms import router as mechanisms_router
from services.chemistry.app.api.v1.endpoints.quantum import router as quantum_router
from services.chemistry.app.api.v1.endpoints.chromatography import router as chromatography_router
from services.chemistry.app.api.v1.endpoints.polymers import router as polymers_router
from services.chemistry.app.api.v1.endpoints.equilibrium import router as equilibrium_router
from services.chemistry.app.api.v1.endpoints.colligative import router as colligative_router
from services.chemistry.app.api.v1.endpoints.molecular_dynamics import router as md_router
from services.chemistry.app.api.v1.endpoints.electroanalytical import router as electroanalytical_router
from services.chemistry.app.api.v1.endpoints.ternary_lle import router as ternary_lle_router
from services.chemistry.app.api.v1.endpoints.coordination_cft import router as coordination_cft_router
from services.chemistry.app.api.v1.endpoints.stiff_kinetics import router as stiff_kinetics_router
from services.chemistry.app.api.v1.endpoints.surface_chemistry import router as surface_chemistry_router
from services.chemistry.app.api.v1.endpoints.nuclear_decay import router as nuclear_decay_router
from services.chemistry.app.api.v1.endpoints.statistical_thermo import router as statistical_thermo_router
from services.chemistry.app.api.v1.endpoints.non_equilibrium_thermo import router as non_equilibrium_thermo_router
from services.chemistry.app.api.v1.endpoints.supramolecular import router as supramolecular_router
from services.chemistry.app.api.v1.endpoints.dynamic_covalent import router as dynamic_covalent_router
from services.chemistry.app.api.v1.endpoints.photochemistry import router as photochemistry_router
from services.chemistry.app.api.v1.endpoints.microfluidics import router as microfluidics_router
from services.chemistry.app.api.v1.endpoints.hydrodynamic_electrochemistry import router as hydrodynamic_electrochemistry_router
from services.chemistry.app.api.v1.endpoints.compound_database import router as compound_database_router
from services.chemistry.app.api.v1.endpoints.mass_spectrometry import router as mass_spectrometry_router
from services.chemistry.app.api.v1.endpoints.dft_quantum import router as dft_quantum_router
from services.chemistry.app.api.v1.endpoints.education_problems import router as education_problems_router
from services.chemistry.app.api.v1.endpoints.biomolecule import router as biomolecule_router
from services.chemistry.app.api.v1.endpoints.crystallography_spacegroup import router as crystallography_spacegroup_router
from services.chemistry.app.api.v1.endpoints.radical_reactions import router as radical_reactions_router
from services.chemistry.app.api.v1.endpoints.semi_empirical import router as semi_empirical_router
from services.chemistry.app.api.v1.endpoints.cheminformatics import router as cheminformatics_router
from services.chemistry.app.api.v1.endpoints.atmospheric_aerosol import router as atmospheric_aerosol_router
from services.chemistry.app.api.v1.endpoints.chemical_safety import router as chemical_safety_router
from services.chemistry.app.api.v1.endpoints.organometallic import router as organometallic_router
from services.chemistry.app.api.v1.endpoints.solid_state import router as solid_state_router
from services.chemistry.app.api.v1.endpoints.bioinorganic import router as bioinorganic_router
from services.chemistry.app.api.v1.endpoints.pericyclic import router as pericyclic_router
from services.chemistry.app.api.v1.endpoints.coupled_spectroscopy import router as coupled_spectroscopy_router
from services.chemistry.app.api.v1.endpoints.reference_handbook import router as reference_handbook_router
from services.chemistry.app.api.v1.endpoints.retrosynthesis import router as retrosynthesis_router
from services.chemistry.app.api.v1.endpoints.electrolyte import router as electrolyte_router
from services.chemistry.app.api.v1.endpoints.reactor_design import router as reactor_design_router
from services.chemistry.app.api.v1.endpoints.asymmetric_catalysis import router as asymmetric_catalysis_router
from services.chemistry.app.api.v1.endpoints.distillation import router as distillation_router
from services.chemistry.app.api.v1.endpoints.enzyme_kinetics import router as enzyme_kinetics_router
from services.chemistry.app.api.v1.endpoints.morse_rovibrational import router as morse_rovibrational_router
from services.chemistry.app.api.v1.endpoints.edta_chelometry import router as edta_chelometry_router
from services.chemistry.app.api.v1.endpoints.green_chemistry import router as green_chemistry_router
from services.chemistry.app.api.v1.endpoints.latimer_frost import router as latimer_frost_router
from services.chemistry.app.api.v1.endpoints.spectral_atlas import router as spectral_atlas_router
from services.chemistry.app.api.v1.endpoints.mineralogy_lattice import router as mineralogy_lattice_router
from services.chemistry.app.api.v1.endpoints.polyprotic_speciation import router as polyprotic_speciation_router
from services.chemistry.app.api.v1.endpoints.photovoltaics import router as photovoltaics_router
from services.chemistry.app.api.v1.endpoints.dft_benchmark import router as dft_benchmark_router
from services.chemistry.app.api.v1.endpoints.polymer_flory import router as polymer_flory_router
from services.chemistry.app.api.v1.endpoints.toxicology_compendium import router as toxicology_compendium_router
from services.chemistry.app.api.v1.endpoints.problem_bank import router as problem_bank_router
from services.chemistry.app.api.v1.endpoints.xrd_diffraction import router as xrd_diffraction_router
from services.chemistry.app.api.v1.endpoints.eis_impedance import router as eis_impedance_router
from services.chemistry.app.api.v1.endpoints.heat_exchanger import router as heat_exchanger_router
from services.chemistry.app.api.v1.endpoints.adsorption_isotherm import router as adsorption_isotherm_router
from services.chemistry.app.api.v1.endpoints.packed_bed_reactor import router as packed_bed_reactor_router
from services.chemistry.app.api.v1.endpoints.batch_crystallization import router as batch_crystallization_router
from services.chemistry.app.api.v1.endpoints.membrane_separation import router as membrane_separation_router
from services.chemistry.app.api.v1.endpoints.process_control import router as process_control_router
from services.chemistry.app.api.v1.endpoints.fluidized_bed import router as fluidized_bed_router
from services.chemistry.app.api.v1.endpoints.liquid_extraction import router as liquid_extraction_router
from services.chemistry.app.api.v1.endpoints.rotary_filtration import router as rotary_filtration_router
from services.chemistry.app.api.v1.endpoints.cyclone_separator import router as cyclone_separator_router
from services.chemistry.app.api.v1.endpoints.cooling_tower import router as cooling_tower_router
from services.chemistry.app.api.v1.endpoints.flotation import router as flotation_router
from services.chemistry.app.api.v1.endpoints.msmpr import router as msmpr_router
from services.chemistry.app.api.v1.endpoints.hydrocyclone import router as hydrocyclone_router
from services.chemistry.app.api.v1.endpoints.belt_conveyor import router as belt_conveyor_router
from services.chemistry.app.api.v1.endpoints.ball_mill import router as ball_mill_router
from services.chemistry.app.api.v1.endpoints.centrifugal_pump import router as centrifugal_pump_router
from services.chemistry.app.api.v1.endpoints.orifice_meter import router as orifice_meter_router
from services.chemistry.app.api.v1.endpoints.control_valve import router as control_valve_router
from services.chemistry.app.api.v1.endpoints.pipe_friction import router as pipe_friction_router
from services.chemistry.app.api.v1.endpoints.npsh import router as npsh_router
from services.chemistry.app.api.v1.endpoints.compressor import router as compressor_router
from services.chemistry.app.api.v1.endpoints.steam_turbine import router as steam_turbine_router
from services.chemistry.app.api.v1.endpoints.refrigeration import router as refrigeration_router
from services.chemistry.app.api.v1.endpoints.boiler import router as boiler_router
from services.chemistry.app.api.v1.endpoints.flare_stack import router as flare_stack_router
from services.chemistry.app.api.v1.endpoints.scrubber import router as scrubber_router
from services.chemistry.app.api.v1.endpoints.esp import router as esp_router
from services.chemistry.app.api.v1.endpoints.baghouse import router as baghouse_router
from services.chemistry.app.api.v1.endpoints.npsh import router as npsh_router
from services.chemistry.app.api.v1.endpoints.compressor import router as compressor_router
from services.chemistry.app.api.v1.endpoints.steam_turbine import router as steam_turbine_router
from services.chemistry.app.api.v1.endpoints.refrigeration import router as refrigeration_router
from services.chemistry.app.api.v1.endpoints.boiler import router as boiler_router
from services.chemistry.app.api.v1.endpoints.flare_stack import router as flare_stack_router
from services.chemistry.app.api.v1.endpoints.scrubber import router as scrubber_router
from services.chemistry.app.api.v1.endpoints.esp import router as esp_router
from services.chemistry.app.api.v1.endpoints.baghouse import router as baghouse_router
from services.chemistry.app.api.v1.endpoints.gas_absorption import router as gas_absorption_router
from services.chemistry.app.api.v1.endpoints.bioreactor_monod import router as bioreactor_monod_router
from services.chemistry.app.api.v1.endpoints.flash_drum import router as flash_drum_router
from services.chemistry.app.api.v1.endpoints.pipe_flow import router as pipe_flow_router
from services.chemistry.app.api.v1.endpoints.gas_compressor import router as gas_compressor_router
from services.chemistry.app.api.v1.endpoints.sedimentation import router as sedimentation_router
from services.chemistry.app.api.v1.endpoints.centrifuge_separation import router as centrifuge_separation_router
from services.chemistry.app.api.v1.endpoints.refrigeration_cycle import router as refrigeration_cycle_router
from services.chemistry.app.api.v1.endpoints.tray_dryer import router as tray_dryer_router
from services.chemistry.app.api.v1.endpoints.evaporator_design import router as evaporator_design_router
from services.chemistry.app.api.v1.endpoints.rankine_cycle import router as rankine_cycle_router
from services.chemistry.app.api.v1.endpoints.flow_meter import router as flow_meter_router
from services.chemistry.app.api.v1.endpoints.combustion_flame import router as combustion_flame_router
from services.chemistry.app.api.v1.endpoints.thermal_runaway import router as thermal_runaway_router
from services.chemistry.app.api.v1.endpoints.agitator_mixing import router as agitator_mixing_router
from services.chemistry.app.api.v1.endpoints.ion_exchange import router as ion_exchange_router
from services.chemistry.app.api.v1.endpoints.spray_dryer import router as spray_dryer_router
from services.chemistry.app.api.v1.endpoints.joule_thomson import router as joule_thomson_router
from services.chemistry.app.api.v1.endpoints.ultrafiltration import router as ultrafiltration_router
from services.chemistry.app.api.v1.endpoints.batch_distillation import router as batch_distillation_router
from services.chemistry.app.api.v1.endpoints.leaching import router as leaching_router
from services.chemistry.app.api.v1.endpoints.rotary_filter import router as rotary_filter_router
from services.chemistry.app.api.v1.endpoints.cyclone import router as cyclone_router
from services.chemistry.app.api.v1.endpoints.ergun import router as ergun_router
from services.chemistry.app.api.v1.endpoints.cooling_tower import router as cooling_tower_router
from services.chemistry.app.api.v1.endpoints.flotation import router as flotation_router
from services.chemistry.app.api.v1.endpoints.msmpr import router as msmpr_router
from services.chemistry.app.api.v1.endpoints.hydrocyclone import router as hydrocyclone_router
from services.chemistry.app.api.v1.endpoints.belt_conveyor import router as belt_conveyor_router
from services.chemistry.app.api.v1.endpoints.ball_mill import router as ball_mill_router
from services.chemistry.app.api.v1.endpoints.centrifugal_pump import router as centrifugal_pump_router
from services.chemistry.app.api.v1.endpoints.orifice_meter import router as orifice_meter_router
from services.chemistry.app.api.v1.endpoints.control_valve import router as control_valve_router
from services.chemistry.app.api.v1.endpoints.pipe_friction import router as pipe_friction_router
from services.chemistry.app.api.v1.endpoints.npsh import router as npsh_router
from services.chemistry.app.api.v1.endpoints.compressor import router as compressor_router
from services.chemistry.app.api.v1.endpoints.steam_turbine import router as steam_turbine_router
from services.chemistry.app.api.v1.endpoints.refrigeration import router as refrigeration_router
from services.chemistry.app.api.v1.endpoints.boiler import router as boiler_router
from services.chemistry.app.api.v1.endpoints.flare_stack import router as flare_stack_router
from services.chemistry.app.api.v1.endpoints.scrubber import router as scrubber_router
from services.chemistry.app.api.v1.endpoints.esp import router as esp_router
from services.chemistry.app.api.v1.endpoints.baghouse import router as baghouse_router
from services.chemistry.app.api.v1.endpoints.npsh import router as npsh_router
from services.chemistry.app.api.v1.endpoints.compressor import router as compressor_router
from services.chemistry.app.api.v1.endpoints.steam_turbine import router as steam_turbine_router
from services.chemistry.app.api.v1.endpoints.refrigeration import router as refrigeration_router
from services.chemistry.app.api.v1.endpoints.boiler import router as boiler_router
from services.chemistry.app.api.v1.endpoints.flare_stack import router as flare_stack_router
from services.chemistry.app.api.v1.endpoints.scrubber import router as scrubber_router
from services.chemistry.app.api.v1.endpoints.esp import router as esp_router
from services.chemistry.app.api.v1.endpoints.baghouse import router as baghouse_router
from services.chemistry.app.api.v1.endpoints.education import router as education_router
from services.chemistry.app.api.v1.endpoints.quizzes import router as quizzes_router
from services.chemistry.app.api.v1.endpoints.study_planner import router as study_planner_router
from services.chemistry.app.api.v1.endpoints.admin import router as admin_router

api_v1_router = APIRouter(prefix="/api/v1")

# Mount sub-routers
api_v1_router.include_router(health_router)
api_v1_router.include_router(elements_router, prefix="/chemistry")
api_v1_router.include_router(compounds_router, prefix="/chemistry")
api_v1_router.include_router(formulas_router, prefix="/chemistry")
api_v1_router.include_router(reactions_router, prefix="/chemistry")
api_v1_router.include_router(stoichiometry_router, prefix="/chemistry")
api_v1_router.include_router(mixer_router, prefix="/chemistry")
api_v1_router.include_router(thermo_router, prefix="/chemistry")
api_v1_router.include_router(electrochemistry_router, prefix="/chemistry")
api_v1_router.include_router(virtual_lab_router, prefix="/chemistry")
api_v1_router.include_router(spectroscopy_router, prefix="/chemistry")
api_v1_router.include_router(kinetics_router, prefix="/chemistry")
api_v1_router.include_router(gas_laws_router, prefix="/chemistry")
api_v1_router.include_router(crystallography_router)
api_v1_router.include_router(mechanisms_router)
api_v1_router.include_router(quantum_router)
api_v1_router.include_router(chromatography_router)
api_v1_router.include_router(polymers_router)
api_v1_router.include_router(equilibrium_router)
api_v1_router.include_router(colligative_router, prefix="/chemistry")
api_v1_router.include_router(md_router, prefix="/chemistry")
api_v1_router.include_router(electroanalytical_router, prefix="/chemistry")
api_v1_router.include_router(ternary_lle_router, prefix="/chemistry")
api_v1_router.include_router(coordination_cft_router, prefix="/chemistry")
api_v1_router.include_router(stiff_kinetics_router, prefix="/chemistry")
api_v1_router.include_router(surface_chemistry_router, prefix="/chemistry")
api_v1_router.include_router(nuclear_decay_router, prefix="/chemistry")
api_v1_router.include_router(statistical_thermo_router, prefix="/chemistry")
api_v1_router.include_router(non_equilibrium_thermo_router, prefix="/chemistry")
api_v1_router.include_router(supramolecular_router, prefix="/chemistry")
api_v1_router.include_router(dynamic_covalent_router, prefix="/chemistry")
api_v1_router.include_router(packed_bed_reactor_router, prefix="/chemistry/packed-bed-reactor", tags=["Packed-Bed Reactor"])
api_v1_router.include_router(batch_crystallization_router, prefix="/chemistry/batch-crystallization", tags=["Batch Crystallization"])
api_v1_router.include_router(membrane_separation_router, prefix="/chemistry/membrane-separation", tags=["Membrane Separation"])
api_v1_router.include_router(process_control_router, prefix="/chemistry/process-control", tags=["Process Control"])
api_v1_router.include_router(fluidized_bed_router, prefix="/chemistry/fluidized-bed", tags=["Fluidized Bed"])
api_v1_router.include_router(liquid_extraction_router, prefix="/chemistry/liquid-extraction", tags=["Liquid-Liquid Extraction"])
api_v1_router.include_router(rotary_filtration_router, prefix="/chemistry/rotary-filtration", tags=["Rotary Filtration"])
api_v1_router.include_router(cyclone_separator_router, prefix="/chemistry/cyclone-separator", tags=["Cyclone Separator"])
api_v1_router.include_router(cooling_tower_router, prefix="/chemistry/cooling-tower", tags=["Cooling Tower"])
api_v1_router.include_router(flotation_router, prefix="/chemistry/flotation", tags=["Flotation"])
api_v1_router.include_router(msmpr_router, prefix="/chemistry/msmpr", tags=["MSMPR"])
api_v1_router.include_router(hydrocyclone_router, prefix="/chemistry/hydrocyclone", tags=["Hydrocyclone"])
api_v1_router.include_router(belt_conveyor_router, prefix="/chemistry/belt-conveyor", tags=["Belt Conveyor"])
api_v1_router.include_router(ball_mill_router, prefix="/chemistry/ball-mill", tags=["Ball Mill"])
api_v1_router.include_router(centrifugal_pump_router, prefix="/chemistry/centrifugal-pump", tags=["Centrifugal Pump"])
api_v1_router.include_router(orifice_meter_router, prefix="/chemistry/orifice-meter", tags=["Orifice Meter"])
api_v1_router.include_router(control_valve_router, prefix="/chemistry/control-valve", tags=["Control Valve"])
api_v1_router.include_router(pipe_friction_router, prefix="/chemistry/pipe-friction", tags=["Pipe Friction"])
api_v1_router.include_router(npsh_router, prefix="/chemistry/npsh", tags=["NPSH"])
api_v1_router.include_router(compressor_router, prefix="/chemistry/compressor", tags=["Compressor"])
api_v1_router.include_router(steam_turbine_router, prefix="/chemistry/steam-turbine", tags=["Steam Turbine"])
api_v1_router.include_router(refrigeration_router, prefix="/chemistry/refrigeration", tags=["Refrigeration"])
api_v1_router.include_router(boiler_router, prefix="/chemistry/boiler", tags=["Boiler"])
api_v1_router.include_router(flare_stack_router, prefix="/chemistry/flare-stack", tags=["Flare Stack"])
api_v1_router.include_router(scrubber_router, prefix="/chemistry/scrubber", tags=["Scrubber"])
api_v1_router.include_router(esp_router, prefix="/chemistry/esp", tags=["ESP"])
api_v1_router.include_router(baghouse_router, prefix="/chemistry/baghouse", tags=["Baghouse"])
api_v1_router.include_router(npsh_router, prefix="/chemistry/npsh", tags=["NPSH"])
api_v1_router.include_router(compressor_router, prefix="/chemistry/compressor", tags=["Compressor"])
api_v1_router.include_router(steam_turbine_router, prefix="/chemistry/steam-turbine", tags=["Steam Turbine"])
api_v1_router.include_router(refrigeration_router, prefix="/chemistry/refrigeration", tags=["Refrigeration"])
api_v1_router.include_router(boiler_router, prefix="/chemistry/boiler", tags=["Boiler"])
api_v1_router.include_router(flare_stack_router, prefix="/chemistry/flare-stack", tags=["Flare Stack"])
api_v1_router.include_router(scrubber_router, prefix="/chemistry/scrubber", tags=["Scrubber"])
api_v1_router.include_router(esp_router, prefix="/chemistry/esp", tags=["ESP"])
api_v1_router.include_router(baghouse_router, prefix="/chemistry/baghouse", tags=["Baghouse"])
api_v1_router.include_router(gas_absorption_router, prefix="/chemistry/gas-absorption", tags=["Gas Absorption"])
api_v1_router.include_router(bioreactor_monod_router, prefix="/chemistry/bioreactor-monod", tags=["Bioreactor Monod"])
api_v1_router.include_router(flash_drum_router, prefix="/chemistry/flash-drum", tags=["Flash Drum"])
api_v1_router.include_router(pipe_flow_router, prefix="/chemistry/pipe-flow", tags=["Pipe Flow"])
api_v1_router.include_router(gas_compressor_router, prefix="/chemistry/gas-compressor", tags=["Gas Compressor"])
api_v1_router.include_router(sedimentation_router, prefix="/chemistry/sedimentation", tags=["Sedimentation"])
api_v1_router.include_router(centrifuge_separation_router, prefix="/chemistry/centrifuge-separation", tags=["Centrifuge Separation"])
api_v1_router.include_router(refrigeration_cycle_router, prefix="/chemistry/refrigeration-cycle", tags=["Refrigeration Cycle"])
api_v1_router.include_router(tray_dryer_router, prefix="/chemistry/tray-dryer", tags=["Tray Dryer"])
api_v1_router.include_router(evaporator_design_router, prefix="/chemistry/evaporator-design", tags=["Evaporator Design"])
api_v1_router.include_router(rankine_cycle_router, prefix="/chemistry/rankine-cycle", tags=["Rankine Cycle"])
api_v1_router.include_router(flow_meter_router, prefix="/chemistry/flow-meter", tags=["Flow Meter"])
api_v1_router.include_router(combustion_flame_router, prefix="/chemistry/combustion-flame", tags=["Combustion Flame"])
api_v1_router.include_router(thermal_runaway_router, prefix="/chemistry/thermal-runaway", tags=["Thermal Runaway"])
api_v1_router.include_router(agitator_mixing_router, prefix="/chemistry/agitator-mixing", tags=["Agitator Mixing"])
api_v1_router.include_router(ion_exchange_router, prefix="/chemistry/ion-exchange", tags=["Ion Exchange"])
api_v1_router.include_router(spray_dryer_router, prefix="/chemistry/spray-dryer", tags=["Spray Dryer"])
api_v1_router.include_router(joule_thomson_router, prefix="/chemistry/joule-thomson", tags=["Joule-Thomson"])
api_v1_router.include_router(ultrafiltration_router, prefix="/chemistry/ultrafiltration", tags=["Ultrafiltration"])
api_v1_router.include_router(batch_distillation_router, prefix="/chemistry/batch-distillation", tags=["Batch Distillation"])
api_v1_router.include_router(leaching_router, prefix="/chemistry/leaching", tags=["Leaching"])
api_v1_router.include_router(rotary_filter_router, prefix="/chemistry/rotary-filter", tags=["Rotary Filter"])
api_v1_router.include_router(cyclone_router, prefix="/chemistry/cyclone", tags=["Cyclone"])
api_v1_router.include_router(ergun_router, prefix="/chemistry/ergun", tags=["Ergun"])
api_v1_router.include_router(cooling_tower_router, prefix="/chemistry/cooling-tower", tags=["Cooling Tower"])
api_v1_router.include_router(flotation_router, prefix="/chemistry/flotation", tags=["Flotation"])
api_v1_router.include_router(msmpr_router, prefix="/chemistry/msmpr", tags=["MSMPR"])
api_v1_router.include_router(hydrocyclone_router, prefix="/chemistry/hydrocyclone", tags=["Hydrocyclone"])
api_v1_router.include_router(belt_conveyor_router, prefix="/chemistry/belt-conveyor", tags=["Belt Conveyor"])
api_v1_router.include_router(ball_mill_router, prefix="/chemistry/ball-mill", tags=["Ball Mill"])
api_v1_router.include_router(centrifugal_pump_router, prefix="/chemistry/centrifugal-pump", tags=["Centrifugal Pump"])
api_v1_router.include_router(orifice_meter_router, prefix="/chemistry/orifice-meter", tags=["Orifice Meter"])
api_v1_router.include_router(control_valve_router, prefix="/chemistry/control-valve", tags=["Control Valve"])
api_v1_router.include_router(pipe_friction_router, prefix="/chemistry/pipe-friction", tags=["Pipe Friction"])
api_v1_router.include_router(npsh_router, prefix="/chemistry/npsh", tags=["NPSH"])
api_v1_router.include_router(compressor_router, prefix="/chemistry/compressor", tags=["Compressor"])
api_v1_router.include_router(steam_turbine_router, prefix="/chemistry/steam-turbine", tags=["Steam Turbine"])
api_v1_router.include_router(refrigeration_router, prefix="/chemistry/refrigeration", tags=["Refrigeration"])
api_v1_router.include_router(boiler_router, prefix="/chemistry/boiler", tags=["Boiler"])
api_v1_router.include_router(flare_stack_router, prefix="/chemistry/flare-stack", tags=["Flare Stack"])
api_v1_router.include_router(scrubber_router, prefix="/chemistry/scrubber", tags=["Scrubber"])
api_v1_router.include_router(esp_router, prefix="/chemistry/esp", tags=["ESP"])
api_v1_router.include_router(baghouse_router, prefix="/chemistry/baghouse", tags=["Baghouse"])
api_v1_router.include_router(npsh_router, prefix="/chemistry/npsh", tags=["NPSH"])
api_v1_router.include_router(compressor_router, prefix="/chemistry/compressor", tags=["Compressor"])
api_v1_router.include_router(steam_turbine_router, prefix="/chemistry/steam-turbine", tags=["Steam Turbine"])
api_v1_router.include_router(refrigeration_router, prefix="/chemistry/refrigeration", tags=["Refrigeration"])
api_v1_router.include_router(boiler_router, prefix="/chemistry/boiler", tags=["Boiler"])
api_v1_router.include_router(flare_stack_router, prefix="/chemistry/flare-stack", tags=["Flare Stack"])
api_v1_router.include_router(scrubber_router, prefix="/chemistry/scrubber", tags=["Scrubber"])
api_v1_router.include_router(esp_router, prefix="/chemistry/esp", tags=["ESP"])
api_v1_router.include_router(baghouse_router, prefix="/chemistry/baghouse", tags=["Baghouse"])
api_v1_router.include_router(photochemistry_router, prefix="/chemistry")
api_v1_router.include_router(microfluidics_router, prefix="/chemistry")
api_v1_router.include_router(hydrodynamic_electrochemistry_router, prefix="/chemistry")
api_v1_router.include_router(compound_database_router, prefix="/chemistry")
api_v1_router.include_router(mass_spectrometry_router, prefix="/chemistry")
api_v1_router.include_router(dft_quantum_router, prefix="/chemistry")
api_v1_router.include_router(biomolecule_router)
api_v1_router.include_router(crystallography_spacegroup_router)
api_v1_router.include_router(radical_reactions_router)
api_v1_router.include_router(semi_empirical_router)
api_v1_router.include_router(cheminformatics_router, prefix="/chemistry")
api_v1_router.include_router(atmospheric_aerosol_router, prefix="/chemistry")
api_v1_router.include_router(chemical_safety_router, prefix="/chemistry")
api_v1_router.include_router(organometallic_router, prefix="/chemistry")
api_v1_router.include_router(solid_state_router, prefix="/chemistry")
api_v1_router.include_router(bioinorganic_router, prefix="/chemistry")
api_v1_router.include_router(pericyclic_router, prefix="/chemistry")
api_v1_router.include_router(coupled_spectroscopy_router, prefix="/chemistry")
api_v1_router.include_router(reference_handbook_router, prefix="/chemistry")
api_v1_router.include_router(retrosynthesis_router, prefix="/chemistry")
api_v1_router.include_router(electrolyte_router, prefix="/chemistry")
api_v1_router.include_router(reactor_design_router, prefix="/chemistry")
api_v1_router.include_router(asymmetric_catalysis_router, prefix="/chemistry")
api_v1_router.include_router(distillation_router, prefix="/chemistry")
api_v1_router.include_router(enzyme_kinetics_router, prefix="/chemistry")
api_v1_router.include_router(morse_rovibrational_router, prefix="/chemistry")
api_v1_router.include_router(edta_chelometry_router, prefix="/chemistry")
api_v1_router.include_router(green_chemistry_router, prefix="/chemistry")
api_v1_router.include_router(latimer_frost_router, prefix="/chemistry")
api_v1_router.include_router(spectral_atlas_router, prefix="/chemistry")
api_v1_router.include_router(mineralogy_lattice_router, prefix="/chemistry")
api_v1_router.include_router(polyprotic_speciation_router, prefix="/chemistry")
api_v1_router.include_router(photovoltaics_router, prefix="/chemistry")
api_v1_router.include_router(dft_benchmark_router, prefix="/chemistry/dft-benchmark", tags=["DFT Benchmark"])
api_v1_router.include_router(polymer_flory_router, prefix="/chemistry/polymer-flory", tags=["Polymer Flory-Huggins"])
api_v1_router.include_router(toxicology_compendium_router, prefix="/chemistry/toxicology", tags=["Toxicology & Safety"])
api_v1_router.include_router(problem_bank_router, prefix="/chemistry/problem-bank", tags=["Problem Bank"])
api_v1_router.include_router(xrd_diffraction_router, prefix="/chemistry/xrd", tags=["X-Ray Diffraction"])
api_v1_router.include_router(eis_impedance_router, prefix="/chemistry/eis", tags=["Electrochemical Impedance"])
api_v1_router.include_router(heat_exchanger_router, prefix="/chemistry/heat-exchanger", tags=["Heat Exchanger"])
api_v1_router.include_router(adsorption_isotherm_router, prefix="/chemistry/adsorption", tags=["Adsorption Isotherms"])
api_v1_router.include_router(search_router, prefix="/chemistry")

# User persistence, auth, bookmarks, virtual lab notebook, and education platform
api_v1_router.include_router(auth_router)
api_v1_router.include_router(bookmarks_router)
api_v1_router.include_router(experiments_router)
api_v1_router.include_router(education_router)
api_v1_router.include_router(education_problems_router)
api_v1_router.include_router(quizzes_router)
api_v1_router.include_router(study_planner_router)
api_v1_router.include_router(admin_router)



