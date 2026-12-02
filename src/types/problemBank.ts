export interface ChemistryProblemSpec {
  id: string;
  domain: string;
  difficulty: string;
  title: string;
  prompt: string;
  equation: string;
  answer: number;
  tolerance: number;
  units: string;
  worked_solution: string;
}

export interface ProblemAttemptRequest {
  problem_id: string;
  submitted_answer: number;
}

export interface ProblemAttemptResponse {
  problem_id: string;
  correct: boolean;
  submitted_answer: number;
  expected_answer: number;
  units: string;
  worked_solution: string;
}
