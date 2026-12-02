import type {
  ChemistryProblemSpec,
  ProblemAttemptRequest,
  ProblemAttemptResponse,
} from '../types/problemBank';

const FALLBACK_PROBLEMS: ChemistryProblemSpec[] = [
  {
    id: 'eq-02',
    domain: 'equilibrium',
    difficulty: 'Foundational',
    title: 'Weak Acid Buffer pH (Henderson-Hasselbalch)',
    prompt: 'Calculate the pH of a buffer containing 0.25 M acetic acid (pKa = 4.76) and 0.40 M sodium acetate.',
    equation: 'pH = pKa + log10([A-]/[HA])',
    answer: 4.96,
    tolerance: 0.03,
    units: 'pH',
    worked_solution: 'pH = 4.76 + log10(0.40 / 0.25) = 4.96.',
  },
  {
    id: 'spec-01',
    domain: 'spectroscopy',
    difficulty: 'Foundational',
    title: 'Beer-Lambert Law Molar Absorptivity',
    prompt: 'A 2.50e-5 M solution in a 1.00 cm cuvette has absorbance A = 0.425 at 510 nm. Calculate epsilon in M^-1 cm^-1.',
    equation: 'epsilon = A / (b * c)',
    answer: 17000,
    tolerance: 100,
    units: 'M^-1 cm^-1',
    worked_solution: 'epsilon = 0.425 / (1.00 * 2.50e-5) = 17,000 M^-1 cm^-1.',
  },
];

export const problemBankService = {
  async listProblems(domain?: string): Promise<ChemistryProblemSpec[]> {
    try {
      const qs = domain ? `?domain=${encodeURIComponent(domain)}` : '';
      const resp = await fetch(`/api/v1/chemistry/problem-bank/problems${qs}`);
      if (!resp.ok) throw new Error(`HTTP ${resp.status}`);
      const data = (await resp.json()) as { problems: ChemistryProblemSpec[] };
      return data.problems;
    } catch {
      return domain ? FALLBACK_PROBLEMS.filter((p) => p.domain === domain) : FALLBACK_PROBLEMS;
    }
  },

  async gradeAttempt(req: ProblemAttemptRequest): Promise<ProblemAttemptResponse> {
    try {
      const resp = await fetch('/api/v1/chemistry/problem-bank/grade', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(req),
      });
      if (!resp.ok) throw new Error(`HTTP ${resp.status}`);
      return (await resp.json()) as ProblemAttemptResponse;
    } catch {
      const prob = FALLBACK_PROBLEMS.find((p) => p.id === req.problem_id) ?? FALLBACK_PROBLEMS[0];
      return {
        problem_id: prob.id,
        correct: Math.abs(req.submitted_answer - prob.answer) <= prob.tolerance,
        submitted_answer: req.submitted_answer,
        expected_answer: prob.answer,
        units: prob.units,
        worked_solution: prob.worked_solution,
      };
    }
  },
};
