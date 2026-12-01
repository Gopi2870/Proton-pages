"""
Chemical Hazard, GHS/NFPA-704 Classification, and Reagent Incompatibility Audit Engine.
Reference basis: NFPA 704, UN GHS Rev. 10, and ACS "Identifying and Evaluating Hazards in Research Laboratories".
"""
from itertools import combinations
from typing import Dict, List, Optional, Tuple

from services.chemistry.app.models.chemical_safety import (
    CompatibilityGroup,
    HazardInteractionWarning,
    HazardSeverity,
    NfpaDiamond,
    ReagentSafetyProfile,
    SafetyCompatibilityRequest,
    SafetyCompatibilityResponse,
    StorageSegregationGroup,
)


SAFETY_REAGENT_DB: Tuple[ReagentSafetyProfile, ...] = (
    ReagentSafetyProfile(
        id="h2so4-conc",
        name="Sulfuric Acid (Concentrated 98%)",
        formula="H2SO4",
        cas_number="7664-93-9",
        compatibility_group=CompatibilityGroup.STRONG_ACID,
        ghs_pictograms=["GHS05 Corrosive"],
        signal_word="Danger",
        nfpa=NfpaDiamond(health=3, flammability=0, instability=2, special="W"),
        storage_cabinet="Dedicated Inorganic Corrosive Acid Cabinet",
        ppe_required=["Splash Goggles", "Face Shield", "Butyl/Neoprene Gloves", "Acid Apron"],
        engineering_controls="Chemical Fume Hood; never add water directly to concentrated acid.",
        spill_protocol="Neutralize cautiously with sodium bicarbonate or vermiculite-soda ash absorbent.",
    ),
    ReagentSafetyProfile(
        id="hno3-conc",
        name="Nitric Acid (Concentrated 70%)",
        formula="HNO3",
        cas_number="7697-37-2",
        compatibility_group=CompatibilityGroup.OXIDIZER,
        ghs_pictograms=["GHS03 Oxidizer", "GHS05 Corrosive", "GHS06 Acute Toxicity"],
        signal_word="Danger",
        nfpa=NfpaDiamond(health=4, flammability=0, instability=1, special="OX"),
        storage_cabinet="Oxidizing Acids Secondary Containment Tray (Away from Organics/Acetic Acid)",
        ppe_required=["Splash Goggles", "Face Shield", "Butyl/Viton Gloves", "Flame-Resistant Coat"],
        engineering_controls="Fume Hood mandatory; generates toxic brown NO2/NOx vapors on contact with organics or metals.",
        spill_protocol="Cover with inorganic dry absorbent; do NOT use organic sawdust or paper towels (ignition risk).",
    ),
    ReagentSafetyProfile(
        id="hcl-conc",
        name="Hydrochloric Acid (37%)",
        formula="HCl",
        cas_number="7647-01-0",
        compatibility_group=CompatibilityGroup.STRONG_ACID,
        ghs_pictograms=["GHS05 Corrosive", "GHS07 Exclamation"],
        signal_word="Danger",
        nfpa=NfpaDiamond(health=3, flammability=0, instability=1),
        storage_cabinet="Dedicated Inorganic Corrosive Acid Cabinet",
        ppe_required=["Splash Goggles", "Nitrile/Neoprene Gloves", "Lab Coat"],
        engineering_controls="Chemical Fume Hood to prevent HCl gas inhalation.",
        spill_protocol="Neutralize with sodium carbonate / calcium hydroxide slurry.",
    ),
    ReagentSafetyProfile(
        id="hf-aq",
        name="Hydrofluoric Acid (49%)",
        formula="HF",
        cas_number="7664-39-3",
        compatibility_group=CompatibilityGroup.STRONG_ACID,
        ghs_pictograms=["GHS05 Corrosive", "GHS06 Acute Toxicity"],
        signal_word="Danger",
        nfpa=NfpaDiamond(health=4, flammability=0, instability=1),
        storage_cabinet="Locked Polyethylene-Lined Acid Cabinet (Never Store in Glass)",
        ppe_required=["Calcium Gluconate Kit Ready", "Heavy Neoprene Gloves", "Face Shield", "Acid Apron"],
        engineering_controls="Dedicated HF Fume Hood; calcium gluconate 2.5% gel must be immediately accessible.",
        spill_protocol="Evacuate if >50 mL; apply calcium-based HF neutralizing absorbent.",
    ),
    ReagentSafetyProfile(
        id="naoh-conc",
        name="Sodium Hydroxide (6 M Aqueous)",
        formula="NaOH",
        cas_number="1310-73-2",
        compatibility_group=CompatibilityGroup.STRONG_BASE,
        ghs_pictograms=["GHS05 Corrosive"],
        signal_word="Danger",
        nfpa=NfpaDiamond(health=3, flammability=0, instability=1),
        storage_cabinet="Corrosive Base Cabinet (Segregated from Acids & Metals)",
        ppe_required=["Splash Goggles", "Nitrile Gloves", "Lab Coat"],
        engineering_controls="Bench/Fume Hood; avoid contact with aluminum or zinc (evolves H2).",
        spill_protocol="Neutralize slowly with dilute citric or hydrochloric acid absorbent.",
    ),
    ReagentSafetyProfile(
        id="koh-pellets",
        name="Potassium Hydroxide",
        formula="KOH",
        cas_number="1310-58-3",
        compatibility_group=CompatibilityGroup.STRONG_BASE,
        ghs_pictograms=["GHS05 Corrosive", "GHS07 Exclamation"],
        signal_word="Danger",
        nfpa=NfpaDiamond(health=3, flammability=0, instability=1),
        storage_cabinet="Corrosive Base Cabinet (Moisture-Tight)",
        ppe_required=["Splash Goggles", "Nitrile Gloves", "Lab Coat"],
        engineering_controls="Fume Hood during exothermic dissolution.",
        spill_protocol="Sweep solid carefully; neutralize aqueous solution with dilute weak acid.",
    ),
    ReagentSafetyProfile(
        id="nh4oh-conc",
        name="Ammonium Hydroxide (28-30% NH3)",
        formula="NH4OH",
        cas_number="1336-21-6",
        compatibility_group=CompatibilityGroup.AMINE_AMMONIA,
        ghs_pictograms=["GHS05 Corrosive", "GHS09 Environment"],
        signal_word="Danger",
        nfpa=NfpaDiamond(health=3, flammability=0, instability=0),
        storage_cabinet="Corrosive Base Cabinet (Vented)",
        ppe_required=["Splash Goggles", "Butyl Gloves", "Lab Coat"],
        engineering_controls="Strict Fume Hood use; pungent NH3 vapor irritates airways.",
        spill_protocol="Dilute cautiously inside hood or neutralize with dilute acetic acid.",
    ),
    ReagentSafetyProfile(
        id="naocl-bleach",
        name="Sodium Hypochlorite (12.5% Solution)",
        formula="NaOCl",
        cas_number="7681-52-9",
        compatibility_group=CompatibilityGroup.HYPOCHLORITE,
        ghs_pictograms=["GHS03 Oxidizer", "GHS05 Corrosive", "GHS09 Environment"],
        signal_word="Danger",
        nfpa=NfpaDiamond(health=3, flammability=0, instability=1, special="OX"),
        storage_cabinet="Oxidizer / Cool Vented Cabinet (Segregated from Acids & Ammonia)",
        ppe_required=["Splash Goggles", "Nitrile Gloves", "Lab Coat"],
        engineering_controls="Fume Hood if handling concentrated solutions.",
        spill_protocol="Reduce cautiously with dilute sodium thiosulfate before disposal.",
    ),
    ReagentSafetyProfile(
        id="h2o2-30",
        name="Hydrogen Peroxide (30% Aqueous)",
        formula="H2O2",
        cas_number="7722-84-1",
        compatibility_group=CompatibilityGroup.OXIDIZER,
        ghs_pictograms=["GHS03 Oxidizer", "GHS05 Corrosive", "GHS07 Exclamation"],
        signal_word="Danger",
        nfpa=NfpaDiamond(health=3, flammability=0, instability=2, special="OX"),
        storage_cabinet="Vented Cold Oxidizer Cabinet (Vented Cap Bottle)",
        ppe_required=["Splash Goggles", "Face Shield", "Nitrile/Neoprene Gloves", "Lab Coat"],
        engineering_controls="Fume Hood; metal impurities catalyze violent O2 decomposition.",
        spill_protocol="Flush copiously with water; do not return spilled material to container.",
    ),
    ReagentSafetyProfile(
        id="kmno4-solid",
        name="Potassium Permanganate",
        formula="KMnO4",
        cas_number="7722-64-7",
        compatibility_group=CompatibilityGroup.OXIDIZER,
        ghs_pictograms=["GHS03 Oxidizer", "GHS07 Exclamation", "GHS09 Environment"],
        signal_word="Danger",
        nfpa=NfpaDiamond(health=1, flammability=0, instability=1, special="OX"),
        storage_cabinet="Dry Inorganic Oxidizer Cabinet",
        ppe_required=["Safety Goggles", "Nitrile Gloves", "Lab Coat"],
        engineering_controls="Weigh away from organic solvents and glycerol/polyols (spontaneous ignition).",
        spill_protocol="Sweep into clean container or reduce aqueous spill with bisulfite.",
    ),
    ReagentSafetyProfile(
        id="nacn-solid",
        name="Sodium Cyanide",
        formula="NaCN",
        cas_number="143-33-9",
        compatibility_group=CompatibilityGroup.TOXIC_ANION_SALT,
        ghs_pictograms=["GHS06 Acute Toxicity", "GHS09 Environment"],
        signal_word="Danger",
        nfpa=NfpaDiamond(health=4, flammability=0, instability=0),
        storage_cabinet="Locked Poisons / Cyanide Vault (Strictly Isolated from Acids)",
        ppe_required=["Double Nitrile Gloves", "Splash Goggles", "Lab Coat", "HCN Monitor"],
        engineering_controls="Dedicated Fume Hood with working HCN detector and antidote protocol.",
        spill_protocol="Keep strictly alkaline (pH > 11); oxidize carefully only under trained hazmat protocol.",
    ),
    ReagentSafetyProfile(
        id="na2s-solid",
        name="Sodium Sulfide Hydrate",
        formula="Na2S",
        cas_number="1313-82-2",
        compatibility_group=CompatibilityGroup.TOXIC_ANION_SALT,
        ghs_pictograms=["GHS05 Corrosive", "GHS06 Acute Toxicity", "GHS09 Environment"],
        signal_word="Danger",
        nfpa=NfpaDiamond(health=3, flammability=1, instability=1),
        storage_cabinet="Toxic Corrosive Shelf (Segregated from All Acids)",
        ppe_required=["Splash Goggles", "Nitrile Gloves", "Lab Coat"],
        engineering_controls="Fume Hood mandatory; acidification releases lethal H2S gas.",
        spill_protocol="Absorb in alkaline media; scrub H2S vapor with basic hypochlorite scrubber.",
    ),
    ReagentSafetyProfile(
        id="na-metal",
        name="Sodium Metal (Storing in Mineral Oil)",
        formula="Na",
        cas_number="7440-23-5",
        compatibility_group=CompatibilityGroup.WATER_REACTIVE,
        ghs_pictograms=["GHS02 Flammable", "GHS05 Corrosive"],
        signal_word="Danger",
        nfpa=NfpaDiamond(health=3, flammability=3, instability=2, special="W"),
        storage_cabinet="Dry Water-Reactive Cabinet under Mineral Oil / Argon",
        ppe_required=["Face Shield", "Flame-Resistant Nomex Coat", "Leather/Heavy Nitrile Gloves"],
        engineering_controls="Dry Inert Hood/Glovebox; Class D fire extinguisher immediately nearby.",
        spill_protocol="Smother with dry sand/Class D Met-L-X; NEVER apply water or CO2.",
        water_reactive=True,
    ),
    ReagentSafetyProfile(
        id="lialh4-solid",
        name="Lithium Aluminum Hydride (LiAlH4)",
        formula="LiAlH4",
        cas_number="16853-85-3",
        compatibility_group=CompatibilityGroup.WATER_REACTIVE,
        ghs_pictograms=["GHS02 Flammable", "GHS05 Corrosive"],
        signal_word="Danger",
        nfpa=NfpaDiamond(health=3, flammability=4, instability=2, special="W"),
        storage_cabinet="Dry Water-Reactive Cabinet under Nitrogen",
        ppe_required=["Face Shield", "Flame-Resistant Coat", "Dry Heavy Gloves"],
        engineering_controls="Oven-dried glassware under N2/Ar; Class D dry sand bucket nearby.",
        spill_protocol="Smother with dry dolomite/sand; NEVER use water or halogenated extinguishers.",
        water_reactive=True,
    ),
    ReagentSafetyProfile(
        id="nabh4-solid",
        name="Sodium Borohydride",
        formula="NaBH4",
        cas_number="16940-66-2",
        compatibility_group=CompatibilityGroup.REDUCING_AGENT,
        ghs_pictograms=["GHS02 Flammable", "GHS05 Corrosive", "GHS06 Acute Toxicity"],
        signal_word="Danger",
        nfpa=NfpaDiamond(health=3, flammability=2, instability=2, special="W"),
        storage_cabinet="Dry Reducing Agent Cabinet",
        ppe_required=["Splash Goggles", "Nitrile Gloves", "Flame-Resistant Coat"],
        engineering_controls="Fume Hood; evolves flammable H2 upon contact with acids or protic solvents.",
        spill_protocol="Keep dry; quench controlled aliquots cautiously in cold 2-propanol inside hood.",
    ),
    ReagentSafetyProfile(
        id="ether-diethyl",
        name="Diethyl Ether (Anhydrous)",
        formula="(C2H5)2O",
        cas_number="60-29-7",
        compatibility_group=CompatibilityGroup.PEROXIDE_FORMER,
        ghs_pictograms=["GHS02 Flammable", "GHS07 Exclamation"],
        signal_word="Danger",
        nfpa=NfpaDiamond(health=2, flammability=4, instability=1),
        flash_point_c=-45.0,
        storage_cabinet="Explosion-Proof Flammables Refrigerator / Flammables Cabinet (Peroxide Dated)",
        ppe_required=["Safety Goggles", "Flame-Resistant Coat", "Nitrile Gloves"],
        engineering_controls="Fume Hood free of hotplates/sparks; test for peroxides before distillation.",
        spill_protocol="Eliminate all ignition sources; absorb with non-sparking solvent sorbent.",
        peroxide_former=True,
    ),
    ReagentSafetyProfile(
        id="thf-anhydrous",
        name="Tetrahydrofuran (THF)",
        formula="C4H8O",
        cas_number="109-99-9",
        compatibility_group=CompatibilityGroup.PEROXIDE_FORMER,
        ghs_pictograms=["GHS02 Flammable", "GHS07 Exclamation", "GHS08 Health Hazard"],
        signal_word="Danger",
        nfpa=NfpaDiamond(health=2, flammability=3, instability=1),
        flash_point_c=-14.0,
        storage_cabinet="Flammables Cabinet (BHT Stabilized / Date-Tracked)",
        ppe_required=["Safety Goggles", "Butyl/Viton Gloves", "Flame-Resistant Coat"],
        engineering_controls="Fume Hood; test peroxide strips (< 25 ppm) before concentrating.",
        spill_protocol="Absorb with universal flammable pad; vent well.",
        peroxide_former=True,
    ),
    ReagentSafetyProfile(
        id="acetone",
        name="Acetone",
        formula="(CH3)2CO",
        cas_number="67-64-1",
        compatibility_group=CompatibilityGroup.FLAMMABLE_SOLVENT,
        ghs_pictograms=["GHS02 Flammable", "GHS07 Exclamation"],
        signal_word="Danger",
        nfpa=NfpaDiamond(health=1, flammability=3, instability=0),
        flash_point_c=-20.0,
        storage_cabinet="Flammable Liquids Safety Cabinet",
        ppe_required=["Safety Goggles", "Butyl Gloves", "Flame-Resistant Coat"],
        engineering_controls="Fume Hood; high vapor pressure and flash hazard; avoid chloroform+base.",
        spill_protocol="Shut off ignition sources; absorb with inert absorbent.",
    ),
    ReagentSafetyProfile(
        id="methanol",
        name="Methanol",
        formula="CH3OH",
        cas_number="67-56-1",
        compatibility_group=CompatibilityGroup.FLAMMABLE_SOLVENT,
        ghs_pictograms=["GHS02 Flammable", "GHS06 Acute Toxicity", "GHS08 Health Hazard"],
        signal_word="Danger",
        nfpa=NfpaDiamond(health=2, flammability=3, instability=0),
        flash_point_c=11.0,
        storage_cabinet="Flammable Liquids Safety Cabinet",
        ppe_required=["Splash Goggles", "Butyl/Nitrile Gloves", "Flame-Resistant Coat"],
        engineering_controls="Fume Hood; burns with nearly invisible blue flame; ocular/systemic toxicity.",
        spill_protocol="Dilute only for small trace spills; absorb larger spills with vermiculite.",
    ),
    ReagentSafetyProfile(
        id="ethanol-abs",
        name="Ethanol (Absolute 200 Proof)",
        formula="CH3CH2OH",
        cas_number="64-17-5",
        compatibility_group=CompatibilityGroup.FLAMMABLE_SOLVENT,
        ghs_pictograms=["GHS02 Flammable"],
        signal_word="Danger",
        nfpa=NfpaDiamond(health=2, flammability=3, instability=0),
        flash_point_c=13.0,
        storage_cabinet="Flammable Liquids Safety Cabinet",
        ppe_required=["Safety Goggles", "Nitrile Gloves", "Flame-Resistant Coat"],
        engineering_controls="Keep away from open flames, hot surfaces, and strong oxidizers.",
        spill_protocol="Eliminate ignition sources and absorb with inert spill pillow.",
    ),
    ReagentSafetyProfile(
        id="hexane",
        name="n-Hexane",
        formula="C6H14",
        cas_number="110-54-3",
        compatibility_group=CompatibilityGroup.FLAMMABLE_SOLVENT,
        ghs_pictograms=["GHS02 Flammable", "GHS08 Health Hazard", "GHS09 Environment"],
        signal_word="Danger",
        nfpa=NfpaDiamond(health=2, flammability=3, instability=0),
        flash_point_c=-22.0,
        storage_cabinet="Flammable Liquids Safety Cabinet",
        ppe_required=["Safety Goggles", "Nitrile Gloves", "Flame-Resistant Coat"],
        engineering_controls="Fume Hood mandatory; chronic peripheral neuropathy hazard.",
        spill_protocol="Absorb with activated carbon/clay absorbent; prevent drain entry.",
    ),
    ReagentSafetyProfile(
        id="chcl3",
        name="Chloroform",
        formula="CHCl3",
        cas_number="67-66-3",
        compatibility_group=CompatibilityGroup.HALOGENATED_SOLVENT,
        ghs_pictograms=["GHS06 Acute Toxicity", "GHS08 Health Hazard"],
        signal_word="Danger",
        nfpa=NfpaDiamond(health=2, flammability=0, instability=0),
        storage_cabinet="Toxic / Halogenated Waste & Solvent Cabinet (Segregated from Strong Bases & Acetone)",
        ppe_required=["Splash Goggles", "Viton/PVA Gloves", "Lab Coat"],
        engineering_controls="Fume Hood strictly required; reacts explosively with acetone + strong base.",
        spill_protocol="Cover with inert solvent pad; collect into dedicated halogenated bottle.",
    ),
    ReagentSafetyProfile(
        id="dmso",
        name="Dimethyl Sulfoxide (DMSO)",
        formula="(CH3)2SO",
        cas_number="67-68-5",
        compatibility_group=CompatibilityGroup.FLAMMABLE_SOLVENT,
        ghs_pictograms=[],
        signal_word="Warning",
        nfpa=NfpaDiamond(health=1, flammability=1, instability=0),
        flash_point_c=87.0,
        storage_cabinet="Combustible Organic Cabinet",
        ppe_required=["Butyl Gloves (Thin Nitrile Permeated)", "Safety Goggles", "Lab Coat"],
        engineering_controls="Caution: rapidly penetrates skin and carries dissolved toxins/cyanides into bloodstream.",
        spill_protocol="Absorb with paper/vermiculite; wash skin promptly with soap and water.",
    ),
    ReagentSafetyProfile(
        id="water-di",
        name="Deionized Water (Aqueous Medium)",
        formula="H2O",
        cas_number="7732-18-5",
        compatibility_group=CompatibilityGroup.AQUEOUS_NEUTRAL,
        ghs_pictograms=[],
        signal_word="None",
        nfpa=NfpaDiamond(health=0, flammability=0, instability=0),
        storage_cabinet="General Laboratory Bench",
        ppe_required=["Standard Safety Glasses"],
        engineering_controls="Standard lab ventilation; violently reactive only with pyrophorics/alkali metals/anhydrides.",
        spill_protocol="Wipe clean with mop or paper towels.",
    ),
)


class ChemicalSafetyService:
    """Deterministic chemical hazard classification and reaction incompatibility engine."""

    def __init__(self) -> None:
        self._by_id: Dict[str, ReagentSafetyProfile] = {r.id: r for r in SAFETY_REAGENT_DB}

    def list_reagents(
        self,
        search: Optional[str] = None,
        compatibility_group: Optional[CompatibilityGroup] = None,
        min_nfpa_health: Optional[int] = None,
    ) -> List[ReagentSafetyProfile]:
        results: List[ReagentSafetyProfile] = []
        q = search.strip().lower() if search else None
        for r in SAFETY_REAGENT_DB:
            if compatibility_group and r.compatibility_group != compatibility_group:
                continue
            if min_nfpa_health is not None and r.nfpa.health < min_nfpa_health:
                continue
            if q and not (
                q in r.name.lower()
                or q in r.formula.lower()
                or q in r.cas_number.lower()
            ):
                continue
            results.append(r)
        return results

    def get_reagent(self, reagent_id: str) -> Optional[ReagentSafetyProfile]:
        return self._by_id.get(reagent_id)

    @staticmethod
    def _evaluate_pair(a: ReagentSafetyProfile, b: ReagentSafetyProfile) -> List[HazardInteractionWarning]:
        warnings: List[HazardInteractionWarning] = []
        groups = {a.compatibility_group, b.compatibility_group}
        names = (a.name, b.name)

        if CompatibilityGroup.STRONG_ACID in groups and CompatibilityGroup.TOXIC_ANION_SALT in groups:
            warnings.append(
                HazardInteractionWarning(
                    reagent_a=names[0],
                    reagent_b=names[1],
                    severity=HazardSeverity.CRITICAL,
                    reaction_class="Acidification -> Toxic Gas Evolution",
                    toxic_byproducts=["HCN (g) / H2S (g) Lethal Gas"],
                    mechanism_summary="Protonation of CN- or S2- rapidly releases volatile, acutely lethal HCN or H2S gas.",
                    mitigation="NEVER acidify cyanide or sulfide solutions outside sealed scrubbed traps; maintain pH > 11.",
                )
            )

        if CompatibilityGroup.HYPOCHLORITE in groups and CompatibilityGroup.AMINE_AMMONIA in groups:
            warnings.append(
                HazardInteractionWarning(
                    reagent_a=names[0],
                    reagent_b=names[1],
                    severity=HazardSeverity.CRITICAL,
                    reaction_class="Hypochlorite Oxidation -> Chloramine Generation",
                    toxic_byproducts=["NH2Cl", "NHCl2", "N2H4 (trace hydrazine)"],
                    mechanism_summary="Oxidative chlorination of ammonia/amines generates acute respiratory-toxic chloramines.",
                    mitigation="Keep bleach completely segregated from ammonia/amines; vent immediately if mixed.",
                )
            )

        if CompatibilityGroup.HYPOCHLORITE in groups and CompatibilityGroup.STRONG_ACID in groups:
            warnings.append(
                HazardInteractionWarning(
                    reagent_a=names[0],
                    reagent_b=names[1],
                    severity=HazardSeverity.CRITICAL,
                    reaction_class="Acidification of Hypochlorite -> Chlorine Gas",
                    toxic_byproducts=["Cl2 (g) Pulmonary Edema Gas"],
                    mechanism_summary="Acid shifts hypochlorite equilibrium to HOCl/Cl2, liberating toxic greenish-yellow chlorine gas.",
                    mitigation="Never mix bleach with acid cleaners or mineral acids; handle waste separately.",
                )
            )

        if CompatibilityGroup.WATER_REACTIVE in groups and groups & {
            CompatibilityGroup.AQUEOUS_NEUTRAL,
            CompatibilityGroup.STRONG_ACID,
            CompatibilityGroup.STRONG_BASE,
            CompatibilityGroup.HYPOCHLORITE,
            CompatibilityGroup.AMINE_AMMONIA,
            CompatibilityGroup.OXIDIZER,
        }:
            warnings.append(
                HazardInteractionWarning(
                    reagent_a=names[0],
                    reagent_b=names[1],
                    severity=HazardSeverity.CRITICAL,
                    reaction_class="Violent Exothermic Hydrolysis / H2 Ignition",
                    toxic_byproducts=["H2 (g) Explosive Vapor", "Aerosolized Caustic Alkali"],
                    mechanism_summary="Water-reactive alkali metals or hydrides reduce protons exothermically, igniting liberated H2 gas.",
                    mitigation="Maintain strictly anhydrous conditions under argon/nitrogen; keep Class D extinguisher ready.",
                )
            )

        if CompatibilityGroup.OXIDIZER in groups and groups & {
            CompatibilityGroup.FLAMMABLE_SOLVENT,
            CompatibilityGroup.PEROXIDE_FORMER,
            CompatibilityGroup.REDUCING_AGENT,
        }:
            warnings.append(
                HazardInteractionWarning(
                    reagent_a=names[0],
                    reagent_b=names[1],
                    severity=HazardSeverity.CRITICAL,
                    reaction_class="Oxidizer + Reducible Organic Fire/Explosion Hazard",
                    toxic_byproducts=["NOx / Flammable Aerosols / Thermal Runaway"],
                    mechanism_summary="Concentrated oxidizers react violently with alcohols, ethers, ketones, or hydrides, risking spontaneous ignition.",
                    mitigation="Segregate oxidizers from flammables/reducing agents; avoid organic peroxides formation.",
                )
            )

        ids = {a.id, b.id}
        if "chcl3" in ids and CompatibilityGroup.STRONG_BASE in groups:
            warnings.append(
                HazardInteractionWarning(
                    reagent_a=names[0],
                    reagent_b=names[1],
                    severity=HazardSeverity.HIGH,
                    reaction_class="Deprotonation -> Dichlorocarbene & CO Runaway",
                    toxic_byproducts=["CO (g)", ":CCl2 Reactive Carbene"],
                    mechanism_summary="Strong hydroxide bases alpha-deprotonate CHCl3 to dichlorocarbene, leading to violent exothermic decomposition.",
                    mitigation="Avoid storing or mixing chloroform with concentrated NaOH/KOH.",
                )
            )

        if {"chcl3", "acetone"} <= ids:
            warnings.append(
                HazardInteractionWarning(
                    reagent_a=names[0],
                    reagent_b=names[1],
                    severity=HazardSeverity.HIGH,
                    reaction_class="Haloform / Chloretone Exothermic Condensation",
                    toxic_byproducts=["Chloretone (Exothermic Vaporization)"],
                    mechanism_summary="In trace base contamination, acetone and chloroform undergo strongly exothermic nucleophilic condensation (explosion risk in closed bottles).",
                    mitigation="Segregate halogenated solvents from non-halogenated ketone waste carboys.",
                )
            )

        if CompatibilityGroup.STRONG_ACID in groups and CompatibilityGroup.STRONG_BASE in groups:
            warnings.append(
                HazardInteractionWarning(
                    reagent_a=names[0],
                    reagent_b=names[1],
                    severity=HazardSeverity.MODERATE,
                    reaction_class="Strongly Exothermic Neutralization (DeltaH ~ -57 kJ/mol)",
                    toxic_byproducts=["Steam / Acid-Base Aerosol Mist"],
                    mechanism_summary="Rapid proton transfer releases substantial heat capable of boiling aqueous mixtures or splattering corrosives.",
                    mitigation="Add acid/base slowly with ice-bath cooling and vigorous stirring in a fume hood.",
                )
            )

        return warnings

    def audit_compatibility(self, request: SafetyCompatibilityRequest) -> SafetyCompatibilityResponse:
        selected: List[ReagentSafetyProfile] = []
        seen_ids = set()
        for rid in request.reagent_ids:
            prof = self._by_id.get(rid)
            if prof is None:
                raise KeyError(f"Unknown reagent safety ID '{rid}'.")
            if rid not in seen_ids:
                selected.append(prof)
                seen_ids.add(rid)

        warnings: List[HazardInteractionWarning] = []
        for a, b in combinations(selected, 2):
            warnings.extend(self._evaluate_pair(a, b))

        # Flag intrinsic peroxide-forming or water-reactive hazards even in single-reagent audits
        for r in selected:
            if r.peroxide_former and request.ambient_temp_c > 25.0:
                warnings.append(
                    HazardInteractionWarning(
                        reagent_a=r.name,
                        reagent_b="Thermal Elevation / Air Exposure",
                        severity=HazardSeverity.HIGH,
                        reaction_class="Organic Peroxide Shock-Sensitivity Risk",
                        toxic_byproducts=["Explosive Hydroperoxides"],
                        mechanism_summary="Peroxide-forming ethers/THF concentrate shock-sensitive peroxides at elevated temperatures or evaporation.",
                        mitigation="Verify < 25 ppm peroxides with test strips prior to heating or rotary evaporation.",
                    )
                )

        severity_rank = {
            HazardSeverity.LOW: 0,
            HazardSeverity.MODERATE: 1,
            HazardSeverity.HIGH: 2,
            HazardSeverity.CRITICAL: 3,
        }
        highest = HazardSeverity.LOW
        for w in warnings:
            if severity_rank[w.severity] > severity_rank[highest]:
                highest = w.severity
        if highest == HazardSeverity.LOW and any(r.nfpa.health >= 3 or r.nfpa.flammability >= 3 for r in selected):
            highest = HazardSeverity.MODERATE

        ppe_set: List[str] = []
        seen_ppe = set()
        for r in selected:
            for item in r.ppe_required:
                if item not in seen_ppe:
                    ppe_set.append(item)
                    seen_ppe.add(item)

        needs_inert = any(r.water_reactive for r in selected)
        needs_hood = needs_inert or any(
            r.nfpa.health >= 2 or r.nfpa.flammability >= 3 for r in selected
        ) or bool(warnings)
        ventilation = (
            "Inert Atmosphere Glovebox / Schlenk Line with Class D Dry Extinguisher"
            if needs_inert
            else "Certified Chemical Fume Hood (Minimum 100 fpm Face Velocity)"
            if needs_hood
            else "Standard General Chemistry Laboratory Ventilation"
        )

        cabinets: Dict[str, List[str]] = {}
        for r in selected:
            cabinets.setdefault(r.storage_cabinet, []).append(r.name)

        return SafetyCompatibilityResponse(
            selected_reagents=selected,
            overall_risk_level=highest,
            safe_to_mix_on_bench=(highest == HazardSeverity.LOW and not warnings),
            warnings=warnings,
            required_ppe=ppe_set,
            ventilation_requirement=ventilation,
            storage_segregation=[
                StorageSegregationGroup(cabinet=cab, reagent_names=names)
                for cab, names in cabinets.items()
            ],
            safety_disclaimer=(
                "Educational chemical compatibility screening reference only. "
                "Always verify primary SDS documents and institutional EH&S SOPs before laboratory handling."
            ),
        )
