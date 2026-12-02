import { describe, expect, it } from 'vitest';
import { problemBankService } from './problemBankService';

describe('problemBankService', () => {
  it('lists chemistry problems and grades numerical attempts via fallback', async () => {
    const probs = await problemBankService.listProblems();
    expect(probs.length).toBeGreaterThanOrEqual(2);

    const ok = await problemBankService.gradeAttempt({
      problem_id: 'eq-02',
      submitted_answer: 4.96,
    });
    expect(ok.correct).toBe(true);
  });
});
