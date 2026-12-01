"""
Curated Multi-Domain Chemistry Quiz Bank, Server-Side Grading Engine, Mastery Telemetry & Achievements.
"""
import json
import uuid
from dataclasses import dataclass
from datetime import datetime, timezone
from typing import Dict, List, Optional
from sqlalchemy.orm import Session

from services.chemistry.app.db.models.assessment import DomainMastery, QuizAttempt, UserAchievement
from services.chemistry.app.schemas.quiz import (
    AchievementOut,
    DifficultyLevel,
    DomainMasteryOut,
    QuestionCheckResponse,
    QuestionResultOut,
    QuizAttemptHistoryOut,
    QuizAttemptOut,
    QuizDetailOut,
    QuizOptionOut,
    QuizQuestionOut,
    QuizSummaryOut,
    StudentMasteryOverviewOut,
)


@dataclass(frozen=True)
class _OptionSpec:
    id: str
    label: str
    nomenclature: str
    rationale: str
    is_correct: bool


@dataclass(frozen=True)
class _QuestionSpec:
    id: str
    number: int
    topic: str
    subtopic: str
    difficulty: DifficultyLevel
    points: int
    prompt: str
    hint: str
    options: tuple[_OptionSpec, ...]


@dataclass(frozen=True)
class _QuizSpec:
    id: str
    title: str
    course_code: str
    domain: str
    description: str
    difficulty: DifficultyLevel
    time_limit_seconds: int
    questions: tuple[_QuestionSpec, ...]

    @property
    def total_questions(self) -> int:
        return len(self.questions)

    @property
    def total_points(self) -> int:
        return sum(q.points for q in self.questions)


@dataclass(frozen=True)
class _AchievementSpec:
    badge_code: str
    title: str
    description: str
    category: str
    xp_reward: int


DOMAIN_ORDER: tuple[str, ...] = (
    "Organic Reaction Mechanisms",
    "Thermodynamics & Kinetics",
    "Acid-Base & Equilibrium",
    "Spectroscopic Structure Elucidation",
    "Inorganic & Quantum Chemistry",
)


ACHIEVEMENT_CATALOG: tuple[_AchievementSpec, ...] = (
    _AchievementSpec(
        badge_code="first-assessment",
        title="Laboratory Initiate",
        description="Complete and submit your first graded chemistry assessment.",
        category="Milestone",
        xp_reward=100,
    ),
    _AchievementSpec(
        badge_code="honor-roll-score",
        title="Tier-A Scholar",
        description="Achieve a score of 90% or higher on any chemistry quiz.",
        category="Excellence",
        xp_reward=250,
    ),
    _AchievementSpec(
        badge_code="perfect-precision",
        title="Stoichiometric Perfection",
        description="Earn 100% full marks on any graded chemistry assessment.",
        category="Excellence",
        xp_reward=400,
    ),
    _AchievementSpec(
        badge_code="organic-strategist",
        title="Synthesis Strategist",
        description="Reach 80%+ mastery in Organic Reaction Mechanisms.",
        category="Organic",
        xp_reward=300,
    ),
    _AchievementSpec(
        badge_code="thermo-architect",
        title="Gibbs Architect",
        description="Reach 80%+ mastery in Thermodynamics & Kinetics.",
        category="Physical",
        xp_reward=300,
    ),
    _AchievementSpec(
        badge_code="spectroscopy-sleuth",
        title="Spectral Sleuth",
        description="Reach 80%+ mastery in Spectroscopic Structure Elucidation.",
        category="Analytical",
        xp_reward=300,
    ),
    _AchievementSpec(
        badge_code="polymath-chemist",
        title="ACS Cross-Disciplinary Polymath",
        description="Complete assessments across at least 3 distinct chemistry domains.",
        category="Breadth",
        xp_reward=500,
    ),
    _AchievementSpec(
        badge_code="rapid-catalyst",
        title="Rapid Catalyst",
        description="Submit a quiz with at least 80% score in under 5 minutes.",
        category="Speed",
        xp_reward=200,
    ),
)


QUIZ_BANK: tuple[_QuizSpec, ...] = (
    _QuizSpec(
        id="quiz-sn2-mechanisms",
        title="Reaction Mechanisms & Stereochemistry (SN2/SN1/E2)",
        course_code="CHEM 204",
        domain="Organic Reaction Mechanisms",
        description="Evaluate nucleophilic substitution pathways, Walden inversion, polarimetry enantiomeric excess, and hybridization.",
        difficulty="Intermediate",
        time_limit_seconds=1800,
        questions=(
            _QuestionSpec(
                id="q-1",
                number=1,
                topic="Hybridization",
                subtopic="Orbital Geometry",
                difficulty="Introductory",
                points=15,
                prompt="What is the hybridization and ideal bond angle around the carbonyl carbon in acetone (CH3COCH3)?",
                hint="Count sigma bonding domains plus lone pairs around the carbonyl carbon (steric number 3).",
                options=(
                    _OptionSpec("opt-1-a", "sp3, 109.5 deg", "Tetrahedral geometry", "Incorrect; three sigma bonds and one pi bond correspond to three sp2 hybrid domains.", False),
                    _OptionSpec("opt-1-b", "sp2, 120 deg", "Trigonal planar geometry", "Correct; the carbonyl carbon forms three sigma bonds and one C=O pi bond, giving sp2 trigonal planar geometry (~120 deg).", True),
                    _OptionSpec("opt-1-c", "sp, 180 deg", "Linear geometry", "Incorrect; sp carbons occur in alkynes, nitriles, or allenes with two pi bonds.", False),
                ),
            ),
            _QuestionSpec(
                id="q-2",
                number=2,
                topic="Conformations",
                subtopic="Cyclohexane Chair Stability",
                difficulty="Intermediate",
                points=15,
                prompt="In trans-1,4-dimethylcyclohexane, which chair conformer minimizes steric strain?",
                hint="Equatorial positions eliminate syn-1,3-diaxial steric interactions with ring C-H bonds.",
                options=(
                    _OptionSpec("opt-2-a", "Diequatorial (1e, 4e)", "Low-energy equatorial chair", "Correct; both methyl groups occupy equatorial sites and avoid 1,3-diaxial steric repulsions.", True),
                    _OptionSpec("opt-2-b", "Diaxial (1a, 4a)", "High-energy axial chair", "Incorrect; both axial methyl groups experience severe 1,3-diaxial clashes (~14 kJ/mol penalty).", False),
                    _OptionSpec("opt-2-c", "Twist-boat conformer", "Non-chair conformer", "Incorrect; twist-boat conformations suffer ~23 kJ/mol higher torsional and steric energy than chair conformers.", False),
                ),
            ),
            _QuestionSpec(
                id="q-3",
                number=3,
                topic="Inductive Effects",
                subtopic="pKa & Conjugate Base Stability",
                difficulty="Intermediate",
                points=15,
                prompt="Why is trichloroacetic acid (pKa = 0.65) roughly 10,000 times more acidic than acetic acid (pKa = 4.76)?",
                hint="Examine how electron-withdrawing substituents alter charge density on the carboxylate conjugate base.",
                options=(
                    _OptionSpec("opt-3-a", "Steric inhibition of O-H bonding", "Steric hindrance", "Incorrect; proton transfer is predominantly governed by conjugate base electronic stabilization here.", False),
                    _OptionSpec("opt-3-b", "Strong -I inductive withdrawal by three Cl atoms", "Inductive conjugate-base stabilization", "Correct; three electronegative chlorine atoms pull electron density through sigma bonds, delocalizing negative charge on Cl3CCOO-.", True),
                    _OptionSpec("opt-3-c", "Alpha C-H hyperconjugation", "Orbital donation", "Incorrect; trichloroacetic acid has no alpha hydrogens and hyperconjugation would destabilize an anion.", False),
                ),
            ),
            _QuestionSpec(
                id="q-4",
                number=4,
                topic="Stereochemistry",
                subtopic="Optical Rotation & Enantiomeric Excess",
                difficulty="Intermediate",
                points=15,
                prompt="A chiral 2-butanol sample exhibits [alpha] = +9.2 deg while optically pure (S)-(+)-2-butanol has [alpha] = +13.5 deg. What is its enantiomeric excess?",
                hint="Compute ee = ([alpha]observed / [alpha]pure) x 100%, then % major = 50% + ee/2.",
                options=(
                    _OptionSpec("opt-4-a", "ee = 50.0% (75.0% S, 25.0% R)", "Partial resolution", "Incorrect; 9.2 / 13.5 exceeds 0.50.", False),
                    _OptionSpec("opt-4-b", "ee = 68.1% (84.1% S, 15.9% R)", "Polarimetric composition", "Correct; ee = (9.2 / 13.5) x 100% = 68.1%, yielding 50 + 34.05 = 84.1% (S).", True),
                    _OptionSpec("opt-4-c", "ee = 84.0% (92.0% S, 8.0% R)", "Overestimated excess", "Incorrect; 84.1% is the percentage of major enantiomer (S), not the enantiomeric excess itself.", False),
                ),
            ),
            _QuestionSpec(
                id="q-5",
                number=5,
                topic="Carbocation Rearrangements",
                subtopic="SN1 vs Hydride Shift",
                difficulty="Advanced",
                points=20,
                prompt="Solvolysis of 3-methyl-2-bromobutane in aqueous ethanol proceeds predominantly via SN1. What is the major substitution product?",
                hint="Secondary carbocations readily undergo a fast 1,2-hydride shift when an adjacent tertiary carbon is available.",
                options=(
                    _OptionSpec("opt-5-a", "3-methyl-2-ethoxybutane only", "Direct un-rearranged substitution", "Incorrect; a secondary carbocation rapidly rearranges to the much more stable tertiary carbocation.", False),
                    _OptionSpec("opt-5-b", "2-ethoxy-2-methylbutane (rearranged tertiary ether)", "1,2-hydride shift SN1 product", "Correct; loss of Br- forms a 2-deg carbocation that undergoes 1,2-hydride shift to the 3-deg 2-methylbutan-2-yl cation before ethanol capture.", True),
                    _OptionSpec("opt-5-c", "1-bromo-3-methylbutane", "Halide migration", "Incorrect; carbon skeleton hydride shifts produce stable tertiary alcohols/ethers rather than primary bromides.", False),
                ),
            ),
            _QuestionSpec(
                id="q-6",
                number=6,
                topic="Reaction Mechanisms",
                subtopic="SN2 Bimolecular Nucleophilic Substitution",
                difficulty="Advanced",
                points=20,
                prompt="Reaction of (2R)-2-bromobutane with NaCN in anhydrous DMSO at 298 K yields which stereoisomer as the primary organic product?",
                hint="In polar aprotic DMSO, CN- is an unsolvated strong nucleophile performing concerted 180-deg backside attack.",
                options=(
                    _OptionSpec("opt-6-a", "(2S)-2-methylbutanenitrile", "Complete Walden inversion (SN2)", "Correct; concerted backside attack by cyanide on (2R)-2-bromobutane proceeds through a trigonal bipyramidal TS, inverting configuration to (2S)-2-methylbutanenitrile.", True),
                    _OptionSpec("opt-6-b", "(2R)-2-methylbutanenitrile", "Retention of configuration", "Incorrect; classical SN2 always inverts the stereocenter.", False),
                    _OptionSpec("opt-6-c", "(+/-)-2-methylbutanenitrile (Racemic)", "Planar carbocation SN1", "Incorrect; polar aprotic DMSO disfavors SN1 ionization while amplifying CN- nucleophilicity for SN2.", False),
                    _OptionSpec("opt-6-d", "2-butene (E2 elimination)", "Elimination pathway", "Incorrect; CN- (pKa of HCN = 9.2) is a good nucleophile and weak base, favoring SN2 over E2.", False),
                ),
            ),
        ),
    ),
    _QuizSpec(
        id="quiz-thermo-kinetics",
        title="Chemical Thermodynamics, Free Energy & Reaction Kinetics",
        course_code="CHEM 331",
        domain="Thermodynamics & Kinetics",
        description="Assess Gibbs spontaneity, Arrhenius activation barriers, steady-state rate laws, and van 't Hoff equilibrium shifts.",
        difficulty="Intermediate",
        time_limit_seconds=1500,
        questions=(
            _QuestionSpec(
                id="tk-1",
                number=1,
                topic="Gibbs Free Energy",
                subtopic="Temperature-Dependent Spontaneity",
                difficulty="Introductory",
                points=20,
                prompt="For a reaction with deltaH = +45 kJ/mol and deltaS = +150 J/(mol*K), above what minimum temperature does the reaction become spontaneous?",
                hint="Set deltaG = deltaH - T*deltaS = 0 and match kJ and J units carefully.",
                options=(
                    _OptionSpec("tk-1-a", "250 K", "Below crossover temperature", "Incorrect; at 250 K, T*deltaS = 37.5 kJ/mol < 45 kJ/mol so deltaG > 0.", False),
                    _OptionSpec("tk-1-b", "300 K", "Crossover T = deltaH / deltaS", "Correct; T = 45,000 J/mol / 150 J/(mol*K) = 300 K; above 300 K, deltaG becomes negative.", True),
                    _OptionSpec("tk-1-c", "450 K", "Excess threshold", "Incorrect; spontaneity begins immediately above 300 K.", False),
                ),
            ),
            _QuestionSpec(
                id="tk-2",
                number=2,
                topic="Reaction Kinetics",
                subtopic="Half-Life Order Diagnostics",
                difficulty="Intermediate",
                points=20,
                prompt="A drug decomposes cleanly such that each successive half-life (t1/2) remains constant regardless of initial concentration [A]0. What is the reaction order and rate constant unit?",
                hint="Compare half-life dependencies: zero-order proportional to [A]0, first-order constant, second-order proportional to 1/[A]0.",
                options=(
                    _OptionSpec("tk-2-a", "Zero order; M/s", "Concentration-independent rate", "Incorrect; zero-order half-life t1/2 = [A]0/(2k) shrinks as concentration falls.", False),
                    _OptionSpec("tk-2-b", "First order; s^-1", "Exponential decay t1/2 = ln(2)/k", "Correct; only first-order kinetics has a concentration-independent half-life t1/2 = ln(2)/k with rate constant in s^-1.", True),
                    _OptionSpec("tk-2-c", "Second order; M^-1*s^-1", "Hyperbolic decay", "Incorrect; second-order half-life t1/2 = 1/(k[A]0) doubles on each halving.", False),
                ),
            ),
            _QuestionSpec(
                id="tk-3",
                number=3,
                topic="Arrhenius Catalysis",
                subtopic="Activation Energy Reduction",
                difficulty="Intermediate",
                points=20,
                prompt="At 298 K (R = 8.314 J/(mol*K)), a catalyst lowers activation energy Ea by 11.4 kJ/mol without changing the pre-exponential factor A. By approximately what factor does the rate constant k increase?",
                hint="Evaluate exp(deltaEa / (R*T)) with deltaEa = 11,400 J/mol and R*T ~ 2,478 J/mol.",
                options=(
                    _OptionSpec("tk-3-a", "Roughly 4.6-fold", "Linear approximation", "Incorrect; Ea appears inside the exponential Arrhenius term exp(-Ea/RT), not linearly.", False),
                    _OptionSpec("tk-3-b", "Roughly 100-fold", "exp(11,400 / 2,478) ~ exp(4.60) ~ 100", "Correct; lowering Ea by 11.4 kJ/mol at 298 K multiplies k by exp(4.60) ~ 99.5 (~100x).", True),
                    _OptionSpec("tk-3-c", "Roughly 10,000-fold", "Double-step barrier reduction", "Incorrect; a 10,000-fold speedup at 298 K requires lowering Ea by ~22.8 kJ/mol.", False),
                ),
            ),
            _QuestionSpec(
                id="tk-4",
                number=4,
                topic="Chemical Equilibrium",
                subtopic="Equilibrium Constant & Free Energy",
                difficulty="Intermediate",
                points=20,
                prompt="Which statement is strictly true whenever a reaction mixture has standard Gibbs free energy deltaG_rxn^o < 0?",
                hint="Recall deltaG^o = -R*T*ln(K_eq).",
                options=(
                    _OptionSpec("tk-4-a", "K_eq > 1 at standard temperature", "Thermodynamically product-favored", "Correct; deltaG^o < 0 implies ln(K_eq) > 0, so K_eq > 1.", True),
                    _OptionSpec("tk-4-b", "The reaction reaches equilibrium instantaneously", "Kinetic speed fallacy", "Incorrect; deltaG^o measures thermodynamic equilibrium, not activation barrier Ea or rate.", False),
                    _OptionSpec("tk-4-c", "Reaction is spontaneous at any non-standard Q > K_eq", "Non-standard Q comparison", "Incorrect; when Q > K_eq, instantaneous deltaG = RT*ln(Q/K) > 0, favoring reverse reaction.", False),
                ),
            ),
            _QuestionSpec(
                id="tk-5",
                number=5,
                topic="Mechanistic Kinetics",
                subtopic="Pre-Equilibrium Approximation",
                difficulty="Advanced",
                points=20,
                prompt="Given fast reversible step 1: 2 NO <-> N2O2 (K_eq = k1/k-1) followed by slow step 2: N2O2 + H2 -> N2O + H2O (k2), what is the predicted overall rate law?",
                hint="Express intermediate [N2O2] = K_eq*[NO]^2 in terms of measurable reactant concentrations.",
                options=(
                    _OptionSpec("tk-5-a", "Rate = k_obs [NO][H2]", "Bimolecular simple collision", "Incorrect; two NO molecules combine before reacting with H2.", False),
                    _OptionSpec("tk-5-b", "Rate = k_obs [NO]^2 [H2]", "Third-order overall pre-equilibrium law", "Correct; substituting [N2O2] = (k1/k-1)[NO]^2 into k2[N2O2][H2] yields Rate = (k2*k1/k-1)[NO]^2[H2].", True),
                    _OptionSpec("tk-5-c", "Rate = k_obs [NO]^2", "H2-independent", "Incorrect; H2 participates directly in the rate-determining slow step 2.", False),
                ),
            ),
        ),
    ),
    _QuizSpec(
        id="quiz-acid-base-equilibria",
        title="Acid-Base Equilibria, Buffer Capacity & Solubility",
        course_code="CHEM 102",
        domain="Acid-Base & Equilibrium",
        description="Master Henderson-Hasselbalch buffers, polyprotic speciation, equivalence-point pH, and common-ion Ksp.",
        difficulty="Introductory",
        time_limit_seconds=1500,
        questions=(
            _QuestionSpec(
                id="ab-1",
                number=1,
                topic="Buffers",
                subtopic="Henderson-Hasselbalch Ratio",
                difficulty="Introductory",
                points=20,
                prompt="An acetate buffer contains 0.20 M CH3COOH (pKa = 4.76) and 0.20 M CH3COONa. What is the solution pH at 25 deg C?",
                hint="When [A-] = [HA], log10([A-]/[HA]) = 0.",
                options=(
                    _OptionSpec("ab-1-a", "pH = 4.76", "Equimolar buffer condition", "Correct; by Henderson-Hasselbalch, pH = pKa + log(0.20/0.20) = 4.76.", True),
                    _OptionSpec("ab-1-b", "pH = 7.00", "Neutral water pH", "Incorrect; equimolar weak acid/conjugate base buffers maintain pH near their pKa (4.76).", False),
                    _OptionSpec("ab-1-c", "pH = 9.24", "pKb confusion", "Incorrect; 9.24 equals 14 - pKa = pKb, not buffer pH.", False),
                ),
            ),
            _QuestionSpec(
                id="ab-2",
                number=2,
                topic="Titrations",
                subtopic="Equivalence Point Speciation",
                difficulty="Intermediate",
                points=20,
                prompt="When titrating 25.0 mL of 0.10 M formic acid (pKa = 3.75) with 0.10 M NaOH, what characterizes the exact equivalence point?",
                hint="At equivalence, all HCOOH has been converted to its weak conjugate base HCOO-.",
                options=(
                    _OptionSpec("ab-2-a", "pH = 7.00 due to exact stoichiometric neutralization", "Strong acid equivalence fallacy", "Incorrect; only strong acid + strong base titrations give pH 7.00 at 25 deg C.", False),
                    _OptionSpec("ab-2-b", "pH > 7.00 due to hydrolysis of formate ion (HCOO-)", "Weak acid conjugate-base hydrolysis", "Correct; formate acts as a weak base in water (HCOO- + H2O <-> HCOOH + OH-), shifting equivalence pH basic (~8.2).", True),
                    _OptionSpec("ab-2-c", "pH = 3.75 (pKa)", "Half-equivalence point", "Incorrect; pH = pKa occurs at the half-equivalence point (12.5 mL NaOH added).", False),
                ),
            ),
            _QuestionSpec(
                id="ab-3",
                number=3,
                topic="Polyprotic Acids",
                subtopic="Amphiprotic Intermediate Species",
                difficulty="Intermediate",
                points=20,
                prompt="What is the approximate pH of an aqueous 0.10 M NaHCO3 solution given carbonic acid pKa1 = 6.35 and pKa2 = 10.33?",
                hint="For concentrated amphiprotic salts (NaHA), pH is well approximated by (pKa1 + pKa2) / 2.",
                options=(
                    _OptionSpec("ab-3-a", "pH ~ 8.34", "Amphiprotic mean (pKa1 + pKa2)/2", "Correct; bicarbonate is amphiprotic, so pH ~ (6.35 + 10.33)/2 = 8.34.", True),
                    _OptionSpec("ab-3-b", "pH ~ 6.35", "First ionization buffer", "Incorrect; 6.35 corresponds to equimolar H2CO3 / HCO3-.", False),
                    _OptionSpec("ab-3-c", "pH ~ 10.33", "Second ionization buffer", "Incorrect; 10.33 corresponds to equimolar HCO3- / CO3^2-.", False),
                ),
            ),
            _QuestionSpec(
                id="ab-4",
                number=4,
                topic="Solubility Equilibria",
                subtopic="Common-Ion Suppression",
                difficulty="Intermediate",
                points=20,
                prompt="AgCl has Ksp = 1.8 x 10^-10 at 25 deg C. What is the molar solubility of AgCl dissolved in 0.10 M NaCl?",
                hint="Write Ksp = [Ag+][Cl-] ~ s * (0.10 + s) ~ 0.10 * s.",
                options=(
                    _OptionSpec("ab-4-a", "1.3 x 10^-5 M", "Pure water solubility", "Incorrect; 1.3 x 10^-5 M is sqrt(Ksp), the solubility in pure water without common Cl-.", False),
                    _OptionSpec("ab-4-b", "1.8 x 10^-9 M", "Common-ion depressed solubility", "Correct; [Ag+] = Ksp / [Cl-] = 1.8e-10 / 0.10 = 1.8 x 10^-9 M.", True),
                    _OptionSpec("ab-4-c", "1.8 x 10^-11 M", "Unit inversion error", "Incorrect; dividing by 0.10 increases the exponent from -10 to -9.", False),
                ),
            ),
            _QuestionSpec(
                id="ab-5",
                number=5,
                topic="Precipitation Criteria",
                subtopic="Reaction Quotient Qsp vs Ksp",
                difficulty="Introductory",
                points=20,
                prompt="Equal volumes of BaCl2 and Na2SO4 are mixed such that instantaneous [Ba2+][SO4^2-] exceeds Ksp(BaSO4) = 1.1 x 10^-10. What occurs?",
                hint="Compare ion product Qsp against Ksp.",
                options=(
                    _OptionSpec("ab-5-a", "Solid BaSO4 precipitates until Qsp equals Ksp", "Supersaturated precipitation", "Correct; when Qsp > Ksp, the solution is supersaturated and BaSO4(s) precipitates.", True),
                    _OptionSpec("ab-5-b", "No solid forms because solution is unsaturated", "Undersaturated condition", "Incorrect; Qsp < Ksp corresponds to undersaturation.", False),
                    _OptionSpec("ab-5-c", "Ksp doubles to accommodate added ions", "Constant misconception", "Incorrect; Ksp depends only on temperature, not ion concentrations.", False),
                ),
            ),
        ),
    ),
    _QuizSpec(
        id="quiz-spectroscopy-elucidation",
        title="IR, 1H NMR & Mass Spectrometry Structure Elucidation",
        course_code="CHEM 245",
        domain="Spectroscopic Structure Elucidation",
        description="Interpret FTIR carbonyl shifts, NMR multiplicity & chemical shifts, DBE unsaturation, and MS isotope patterns.",
        difficulty="Advanced",
        time_limit_seconds=1500,
        questions=(
            _QuestionSpec(
                id="sp-1",
                number=1,
                topic="FTIR Spectroscopy",
                subtopic="Carbonyl Stretching Frequency",
                difficulty="Intermediate",
                points=20,
                prompt="Which functional group displays both a strong sharp C=O stretch near 1715 cm^-1 AND a broad O-H band spanning 2500-3300 cm^-1?",
                hint="Hydrogen-bonded carboxylic acid dimers create a distinctively broad O-H envelope overlapping sp3 C-H stretches.",
                options=(
                    _OptionSpec("sp-1-a", "Alcohol + Ketone physical mixture only", "Narrower O-H near 3350 cm^-1", "Incorrect; typical alcohol O-H centers around 3300-3500 cm^-1 without extending down to 2500 cm^-1.", False),
                    _OptionSpec("sp-1-b", "Carboxylic acid (-COOH)", "Dimerized acidic O-H + C=O", "Correct; carboxylic acids exhibit a strong C=O stretch (~1710-1715 cm^-1) paired with a very broad 2500-3300 cm^-1 O-H stretch.", True),
                    _OptionSpec("sp-1-c", "Ester (-COOR)", "Lacks O-H stretch", "Incorrect; esters absorb near 1735-1750 cm^-1 and have no O-H band.", False),
                ),
            ),
            _QuestionSpec(
                id="sp-2",
                number=2,
                topic="1H NMR Spectroscopy",
                subtopic="Spin-Spin Splitting Patterns",
                difficulty="Intermediate",
                points=20,
                prompt="An unknown ester C4H8O2 exhibits a 2H quartet at 4.1 ppm, a 3H singlet at 2.0 ppm, and a 3H triplet at 1.25 ppm. Identify the ester.",
                hint="A 2H quartet (~4.1 ppm) coupled to a 3H triplet (~1.25 ppm) identifies an -OCH2CH3 ethyl group.",
                options=(
                    _OptionSpec("sp-2-a", "Methyl propanoate", "Produces -OCH3 singlet near 3.7 ppm", "Incorrect; methyl propanoate would show a 3H singlet near 3.7 ppm and a CH2 quartet near 2.3 ppm.", False),
                    _OptionSpec("sp-2-b", "Ethyl acetate", "CH3C(=O)OCH2CH3", "Correct; the CH2 bound to ester oxygen resonates at 4.1 ppm (quartet) next to CH3 at 1.25 ppm (triplet), while acetyl CH3 appears as a 3H singlet at 2.0 ppm.", True),
                    _OptionSpec("sp-2-c", "Propyl formate", "Aldehydic formate proton at ~8.0 ppm", "Incorrect; formates exhibit a diagnostic 1H singlet near 8.0 ppm.", False),
                ),
            ),
            _QuestionSpec(
                id="sp-3",
                number=3,
                topic="Unsaturation",
                subtopic="Degree of Unsaturation (DBE)",
                difficulty="Introductory",
                points=20,
                prompt="How many degrees of unsaturation (IHD / rings + pi bonds) are present in molecular formula C7H7NO?",
                hint="Use DBE = C + 1 - (H + X - N)/2.",
                options=(
                    _OptionSpec("sp-3-a", "4", "Missing nitrogen correction", "Incorrect; subtracting N instead of adding N undercounts unsaturation.", False),
                    _OptionSpec("sp-3-b", "5", "7 + 1 - (7 - 1)/2 = 5", "Correct; DBE = 7 + 1 - (7 - 1)/2 = 5 (for example benzamide: 4 for benzene ring + 1 for carbonyl).", True),
                    _OptionSpec("sp-3-c", "6", "Miscounted hydrogen parity", "Incorrect; 8 - 3 equals 5.", False),
                ),
            ),
            _QuestionSpec(
                id="sp-4",
                number=4,
                topic="Mass Spectrometry",
                subtopic="Halogen Isotope Cluster Analysis",
                difficulty="Intermediate",
                points=20,
                prompt="A mass spectrum displays two molecular ion peaks [M]+ and [M+2]+ in an approximate 1:1 intensity ratio. Which heteroatom is indicated?",
                hint="Compare natural isotopic abundances: 35Cl:37Cl (~3:1) vs 79Br:81Br (~1:1).",
                options=(
                    _OptionSpec("sp-4-a", "One chlorine atom (Cl)", "3:1 M : M+2 ratio", "Incorrect; natural chlorine (75.8% 35Cl, 24.2% 37Cl) yields a ~3:1 M:M+2 doublet.", False),
                    _OptionSpec("sp-4-b", "One bromine atom (Br)", "1:1 M : M+2 ratio", "Correct; bromine consists of 50.7% 79Br and 49.3% 81Br, producing virtually equal-height M and M+2 peaks.", True),
                    _OptionSpec("sp-4-c", "One sulfur atom (S)", "~4.2% M+2 intensity", "Incorrect; 34S is only ~4.2% abundant relative to 32S.", False),
                ),
            ),
            _QuestionSpec(
                id="sp-5",
                number=5,
                topic="13C NMR Spectroscopy",
                subtopic="Molecular Symmetry & Signal Counting",
                difficulty="Intermediate",
                points=20,
                prompt="How many distinct 13C NMR signals are expected for 1,4-dichlorobenzene under broadband proton decoupling?",
                hint="Identify homotopic/equivalent carbons related by D2h mirror planes and inversion center.",
                options=(
                    _OptionSpec("sp-5-a", "2 signals", "One ipso C-Cl signal + four equivalent aromatic C-H carbons", "Correct; all four protonated ring carbons are symmetry-equivalent and both ipso C-Cl carbons are equivalent, yielding 2 total signals.", True),
                    _OptionSpec("sp-5-b", "3 signals", "Meta-isomer symmetry (1,3-dichlorobenzene)", "Incorrect; 3 signals occurs in 1,4-unsymmetrical para-disubstituted benzenes or symmetric 1,3-disubstituted rings (actually 4 for 1,3).", False),
                    _OptionSpec("sp-5-c", "4 signals", "1,3-dichlorobenzene count", "Incorrect; 1,4-dichlorobenzene has higher D2h symmetry.", False),
                ),
            ),
        ),
    ),
    _QuizSpec(
        id="quiz-electrochem-quantum",
        title="Electrochemistry, Coordination CFT & Quantum Orbitals",
        course_code="CHEM 351",
        domain="Inorganic & Quantum Chemistry",
        description="Analyze Nernst cell potentials, octahedral crystal field splitting, magnetic moments, and quantum angular momentum numbers.",
        difficulty="Advanced",
        time_limit_seconds=1500,
        questions=(
            _QuestionSpec(
                id="eq-1",
                number=1,
                topic="Galvanic Cells",
                subtopic="Standard Reduction Potentials",
                difficulty="Introductory",
                points=20,
                prompt="Given E^o(Cu2+/Cu) = +0.34 V and E^o(Zn2+/Zn) = -0.76 V, what is the standard cell potential E^o_cell for a spontaneous Zn | Zn2+ || Cu2+ | Cu galvanic cell?",
                hint="E^o_cell = E^o_cathode - E^o_anode (never multiply E^o by stoichiometric coefficients).",
                options=(
                    _OptionSpec("eq-1-a", "+0.42 V", "Wrong sign subtraction", "Incorrect; E^o_cathode - E^o_anode = 0.34 - (-0.76).", False),
                    _OptionSpec("eq-1-b", "+1.10 V", "Spontaneous Daniell cell potential", "Correct; Cu2+ is reduced at the cathode (+0.34 V) and Zn oxidized at the anode (-0.76 V), giving +0.34 - (-0.76) = +1.10 V.", True),
                    _OptionSpec("eq-1-c", "-1.10 V", "Electrolytic polarity", "Incorrect; a spontaneous galvanic cell always exhibits E^o_cell > 0.", False),
                ),
            ),
            _QuestionSpec(
                id="eq-2",
                number=2,
                topic="Nernst Equation",
                subtopic="Concentration Cell Potential",
                difficulty="Intermediate",
                points=20,
                prompt="In a spontaneous galvanic reaction with n = 2 electrons transferred, how does E_cell respond if product ion concentrations increase so reaction quotient Q > 1?",
                hint="Apply E = E^o - (0.0592 V / n) * log10(Q) at 298 K.",
                options=(
                    _OptionSpec("eq-2-a", "E_cell decreases below E^o", "Product accumulation lowers driving force", "Correct; since Q > 1 implies log10(Q) > 0, the subtracted term (RT/nF)ln(Q) decreases E_cell.", True),
                    _OptionSpec("eq-2-b", "E_cell increases above E^o", "Reactant-rich direction", "Incorrect; E_cell exceeds E^o when Q < 1.", False),
                    _OptionSpec("eq-2-c", "E_cell remains fixed at E^o until zero", "Constant voltage fallacy", "Incorrect; cell potential varies continuously logarithmically with Q until reaching 0 V at equilibrium.", False),
                ),
            ),
            _QuestionSpec(
                id="eq-3",
                number=3,
                topic="Crystal Field Theory",
                subtopic="Spectrochemical Series & Spin States",
                difficulty="Advanced",
                points=20,
                prompt="Why is [Fe(CN)6]4- (d6 Fe2+) diamagnetic whereas [Fe(H2O)6]2+ (d6 Fe2+) is strongly paramagnetic with 4 unpaired electrons?",
                hint="Compare crystal field splitting delta_o against spin-pairing energy P across CN- vs H2O ligands.",
                options=(
                    _OptionSpec("eq-3-a", "CN- is a strong-field pi-acceptor ligand (delta_o > P), forcing low-spin t2g^6", "Strong-field low-spin pairing", "Correct; CN- produces a large delta_o exceeding pairing energy P, pairing all six d electrons in t2g^6 eg^0 (S = 0).", True),
                    _OptionSpec("eq-3-b", "H2O oxidizes Fe2+ to Fe4+", "Oxidation state error", "Incorrect; iron remains +2 (d6) in both octahedral complexes.", False),
                    _OptionSpec("eq-3-c", "[Fe(CN)6]4- adopts tetrahedral geometry", "Coordination geometry error", "Incorrect; [Fe(CN)6]4- is strictly octahedral (CN = 6).", False),
                ),
            ),
            _QuestionSpec(
                id="eq-4",
                number=4,
                topic="Quantum Mechanics",
                subtopic="Allowed Quantum Numbers",
                difficulty="Introductory",
                points=20,
                prompt="Which set of quantum numbers (n, l, ml, ms) represents a valid orbital electron state in a hydrogen-like atom?",
                hint="Verify constraints: n >= 1, 0 <= l <= n-1, -l <= ml <= +l, ms = +/- 1/2.",
                options=(
                    _OptionSpec("eq-4-a", "(n=3, l=3, ml=0, ms=+1/2)", "Invalid l = n", "Incorrect; maximum azimuthal quantum number l for n=3 is l=2 (3d).", False),
                    _OptionSpec("eq-4-b", "(n=3, l=2, ml=-2, ms=-1/2)", "Valid 3d orbital state", "Correct; for n=3, l=2 is allowed and ml = -2 falls within [-2, +2], with ms = -1/2.", True),
                    _OptionSpec("eq-4-c", "(n=2, l=1, ml=+2, ms=+1/2)", "Invalid |ml| > l", "Incorrect; for l=1 (2p), ml can only be -1, 0, or +1.", False),
                ),
            ),
            _QuestionSpec(
                id="eq-5",
                number=5,
                topic="Molecular Orbitals",
                subtopic="MO Paramagnetism & Bond Order",
                difficulty="Intermediate",
                points=20,
                prompt="Using diatomic Molecular Orbital (MO) theory, what are the bond order and magnetic behavior of ground-state O2?",
                hint="Fill 12 valence electrons into sigma2s, sigma2s*, sigma2p, pi2p, pi2p*.",
                options=(
                    _OptionSpec("eq-5-a", "Bond order 2.0, diamagnetic", "Lewis dot artifact", "Incorrect; simple Lewis structures miss the two degenerate singly occupied pi2p* orbitals.", False),
                    _OptionSpec("eq-5-b", "Bond order 2.0, paramagnetic (2 unpaired electrons)", "Hund's rule in degenerate pi2p*", "Correct; 8 bonding minus 4 antibonding electrons gives bond order (8-4)/2 = 2.0, with 2 parallel electrons in pi2p*.", True),
                    _OptionSpec("eq-5-c", "Bond order 2.5, paramagnetic", "Superoxide/O2+ confusion", "Incorrect; bond order 2.5 belongs to O2+ (11 valence electrons).", False),
                ),
            ),
        ),
    ),
)


class QuizService:
    """Service layer managing curated chemistry quizzes, authoritative grading, mastery, and badges."""

    def __init__(self) -> None:
        self._quizzes: Dict[str, _QuizSpec] = {q.id: q for q in QUIZ_BANK}

    def list_quizzes(
        self,
        domain: Optional[str] = None,
        difficulty: Optional[str] = None,
    ) -> List[QuizSummaryOut]:
        items: List[QuizSummaryOut] = []
        for q in QUIZ_BANK:
            if domain and domain.lower() not in q.domain.lower():
                continue
            if difficulty and q.difficulty.lower() != difficulty.lower():
                continue
            items.append(
                QuizSummaryOut(
                    id=q.id,
                    title=q.title,
                    course_code=q.course_code,
                    domain=q.domain,
                    description=q.description,
                    difficulty=q.difficulty,
                    total_questions=q.total_questions,
                    total_points=q.total_points,
                    time_limit_seconds=q.time_limit_seconds,
                )
            )
        return items

    def get_quiz(self, quiz_id: str) -> Optional[QuizDetailOut]:
        spec = self._quizzes.get(quiz_id)
        if spec is None:
            return None
        return QuizDetailOut(
            id=spec.id,
            title=spec.title,
            course_code=spec.course_code,
            domain=spec.domain,
            description=spec.description,
            difficulty=spec.difficulty,
            total_questions=spec.total_questions,
            total_points=spec.total_points,
            time_limit_seconds=spec.time_limit_seconds,
            questions=[
                QuizQuestionOut(
                    id=q.id,
                    number=q.number,
                    topic=q.topic,
                    subtopic=q.subtopic,
                    difficulty=q.difficulty,
                    points=q.points,
                    prompt=q.prompt,
                    hint=q.hint,
                    options=[
                        QuizOptionOut(id=o.id, label=o.label, nomenclature=o.nomenclature)
                        for o in q.options
                    ],
                )
                for q in spec.questions
            ],
        )

    def check_single_question(
        self,
        quiz_id: str,
        question_id: str,
        selected_option_id: str,
    ) -> Optional[QuestionCheckResponse]:
        spec = self._quizzes.get(quiz_id)
        if spec is None:
            return None
        question = next((q for q in spec.questions if q.id == question_id), None)
        if question is None:
            raise KeyError(f"Question '{question_id}' not found in quiz '{quiz_id}'.")
        selected = next((o for o in question.options if o.id == selected_option_id), None)
        if selected is None:
            raise ValueError(f"Option '{selected_option_id}' is invalid for question '{question_id}'.")
        correct = next(o for o in question.options if o.is_correct)
        return QuestionCheckResponse(
            question_id=question.id,
            selected_option_id=selected.id,
            is_correct=selected.is_correct,
            correct_option_id=correct.id,
            rationale=selected.rationale,
            points_possible=question.points,
        )

    @staticmethod
    def _grade_tier(score_percent: float) -> str:
        if score_percent >= 90.0:
            return "Tier A (Distinction)"
        if score_percent >= 80.0:
            return "Tier B (Proficient)"
        if score_percent >= 70.0:
            return "Tier C (Developing)"
        return "Needs Remediation"

    @staticmethod
    def _mastery_status(mastery_percent: float, attempts: int) -> str:
        if attempts == 0:
            return "Unassessed"
        if mastery_percent >= 90.0:
            return "Mastery"
        if mastery_percent >= 80.0:
            return "Advanced Mastery"
        if mastery_percent >= 65.0:
            return "Proficient"
        return "Developing"

    def submit_quiz(
        self,
        db: Session,
        user_id: str,
        quiz_id: str,
        answers: Dict[str, str],
        time_spent_seconds: int,
    ) -> Optional[QuizAttemptOut]:
        spec = self._quizzes.get(quiz_id)
        if spec is None:
            return None

        earned_points = 0
        correct_count = 0
        question_results: List[QuestionResultOut] = []

        for q in spec.questions:
            selected_id = answers.get(q.id)
            correct_opt = next(o for o in q.options if o.is_correct)
            selected_opt = next((o for o in q.options if o.id == selected_id), None) if selected_id else None
            is_correct = bool(selected_opt and selected_opt.is_correct)
            q_earned = q.points if is_correct else 0
            earned_points += q_earned
            if is_correct:
                correct_count += 1
            rationale = selected_opt.rationale if selected_opt else f"Unanswered. Correct answer: {correct_opt.label}."
            question_results.append(
                QuestionResultOut(
                    question_id=q.id,
                    number=q.number,
                    topic=q.topic,
                    selected_option_id=selected_opt.id if selected_opt else None,
                    correct_option_id=correct_opt.id,
                    is_correct=is_correct,
                    earned_points=q_earned,
                    max_points=q.points,
                    rationale=rationale,
                )
            )

        max_points = spec.total_points
        score_percent = round((earned_points / max_points) * 100.0, 1) if max_points > 0 else 0.0
        now = datetime.now(timezone.utc)

        attempt = QuizAttempt(
            id=str(uuid.uuid4()),
            user_id=user_id,
            quiz_id=spec.id,
            quiz_title=spec.title,
            course_code=spec.course_code,
            domain=spec.domain,
            earned_points=earned_points,
            max_points=max_points,
            score_percent=score_percent,
            time_spent_seconds=time_spent_seconds,
            answers_json=json.dumps({r.question_id: r.selected_option_id for r in question_results}),
            submitted_at=now,
        )
        db.add(attempt)

        # Update or insert DomainMastery
        mastery = (
            db.query(DomainMastery)
            .filter(DomainMastery.user_id == user_id, DomainMastery.domain == spec.domain)
            .first()
        )
        if mastery is None:
            mastery = DomainMastery(
                id=str(uuid.uuid4()),
                user_id=user_id,
                domain=spec.domain,
                attempts_count=1,
                correct_count=correct_count,
                total_questions_seen=spec.total_questions,
                mastery_percent=score_percent,
                status_label=self._mastery_status(score_percent, 1),
                updated_at=now,
            )
            db.add(mastery)
        else:
            prev_n = mastery.attempts_count
            new_mastery = round(((mastery.mastery_percent * prev_n) + score_percent) / (prev_n + 1), 1)
            mastery.attempts_count = prev_n + 1
            mastery.correct_count += correct_count
            mastery.total_questions_seen += spec.total_questions
            mastery.mastery_percent = new_mastery
            mastery.status_label = self._mastery_status(new_mastery, mastery.attempts_count)
            mastery.updated_at = now

        db.flush()
        newly_unlocked = self._evaluate_and_unlock_achievements(db, user_id, score_percent, time_spent_seconds, now)
        db.commit()
        db.refresh(attempt)

        return QuizAttemptOut(
            id=attempt.id,
            quiz_id=attempt.quiz_id,
            quiz_title=attempt.quiz_title,
            course_code=attempt.course_code,
            domain=attempt.domain,
            earned_points=attempt.earned_points,
            max_points=attempt.max_points,
            score_percent=attempt.score_percent,
            grade_tier=self._grade_tier(attempt.score_percent),
            time_spent_seconds=attempt.time_spent_seconds,
            submitted_at=attempt.submitted_at,
            newly_unlocked_badges=newly_unlocked,
            question_results=question_results,
        )

    def _evaluate_and_unlock_achievements(
        self,
        db: Session,
        user_id: str,
        latest_score: float,
        latest_time_seconds: int,
        now: datetime,
    ) -> List[AchievementOut]:
        existing_codes = {
            row.badge_code
            for row in db.query(UserAchievement).filter(UserAchievement.user_id == user_id).all()
        }
        all_mastery = db.query(DomainMastery).filter(DomainMastery.user_id == user_id).all()
        mastery_by_domain = {m.domain: m.mastery_percent for m in all_mastery}
        assessed_domains = [m for m in all_mastery if m.attempts_count > 0]
        total_attempts = sum(m.attempts_count for m in all_mastery)

        conditions = {
            "first-assessment": total_attempts >= 1,
            "honor-roll-score": latest_score >= 90.0,
            "perfect-precision": latest_score >= 100.0,
            "organic-strategist": mastery_by_domain.get("Organic Reaction Mechanisms", 0.0) >= 80.0,
            "thermo-architect": mastery_by_domain.get("Thermodynamics & Kinetics", 0.0) >= 80.0,
            "spectroscopy-sleuth": mastery_by_domain.get("Spectroscopic Structure Elucidation", 0.0) >= 80.0,
            "polymath-chemist": len(assessed_domains) >= 3,
            "rapid-catalyst": latest_score >= 80.0 and 0 < latest_time_seconds <= 300,
        }

        newly_unlocked: List[AchievementOut] = []
        for spec in ACHIEVEMENT_CATALOG:
            if spec.badge_code in existing_codes:
                continue
            if conditions.get(spec.badge_code, False):
                record = UserAchievement(
                    id=str(uuid.uuid4()),
                    user_id=user_id,
                    badge_code=spec.badge_code,
                    title=spec.title,
                    description=spec.description,
                    category=spec.category,
                    xp_reward=spec.xp_reward,
                    unlocked_at=now,
                )
                db.add(record)
                newly_unlocked.append(
                    AchievementOut(
                        badge_code=spec.badge_code,
                        title=spec.title,
                        description=spec.description,
                        category=spec.category,
                        xp_reward=spec.xp_reward,
                        unlocked=True,
                        unlocked_at=now,
                    )
                )
        return newly_unlocked

    def get_student_mastery(self, db: Session, user_id: str) -> StudentMasteryOverviewOut:
        stored_domains = {
            m.domain: m
            for m in db.query(DomainMastery).filter(DomainMastery.user_id == user_id).all()
        }
        recent_attempts = (
            db.query(QuizAttempt)
            .filter(QuizAttempt.user_id == user_id)
            .order_by(QuizAttempt.submitted_at.desc())
            .limit(10)
            .all()
        )
        achievements = (
            db.query(UserAchievement)
            .filter(UserAchievement.user_id == user_id)
            .all()
        )

        domain_rows: List[DomainMasteryOut] = []
        assessed_scores: List[float] = []
        weak_domains: List[str] = []

        for domain in DOMAIN_ORDER:
            rec = stored_domains.get(domain)
            if rec is None:
                domain_rows.append(
                    DomainMasteryOut(
                        domain=domain,
                        attempts_count=0,
                        correct_count=0,
                        total_questions_seen=0,
                        mastery_percent=0.0,
                        status_label="Unassessed",
                        updated_at=None,
                    )
                )
                weak_domains.append(domain)
            else:
                domain_rows.append(DomainMasteryOut.model_validate(rec))
                assessed_scores.append(rec.mastery_percent)
                if rec.mastery_percent < 85.0:
                    weak_domains.append(domain)

        overall_mastery = round(sum(assessed_scores) / len(assessed_scores), 1) if assessed_scores else 0.0
        estimated_gpa = round((overall_mastery / 100.0) * 4.0, 2) if assessed_scores else 0.0
        acs_percentile = min(99, max(0, round(overall_mastery * 0.98))) if assessed_scores else 0
        total_attempts = sum(d.attempts_count for d in domain_rows)
        total_xp = sum(a.xp_reward for a in achievements)

        recommended_quiz_ids = [
            q.id for q in QUIZ_BANK if q.domain in weak_domains
        ][:3] or [q.id for q in QUIZ_BANK[:2]]

        return StudentMasteryOverviewOut(
            overall_mastery_percent=overall_mastery,
            estimated_gpa=estimated_gpa,
            acs_percentile_estimate=acs_percentile,
            total_attempts=total_attempts,
            total_xp=total_xp,
            domains=domain_rows,
            recommended_quiz_ids=recommended_quiz_ids,
            recent_attempts=[QuizAttemptHistoryOut.model_validate(a) for a in recent_attempts],
        )

    def list_achievements(self, db: Session, user_id: str) -> List[AchievementOut]:
        unlocked_map = {
            a.badge_code: a.unlocked_at
            for a in db.query(UserAchievement).filter(UserAchievement.user_id == user_id).all()
        }
        return [
            AchievementOut(
                badge_code=spec.badge_code,
                title=spec.title,
                description=spec.description,
                category=spec.category,
                xp_reward=spec.xp_reward,
                unlocked=spec.badge_code in unlocked_map,
                unlocked_at=unlocked_map.get(spec.badge_code),
            )
            for spec in ACHIEVEMENT_CATALOG
        ]
