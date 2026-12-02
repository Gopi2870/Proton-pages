import React, { useEffect, useState } from 'react';
import { problemBankService } from '../../../services/problemBankService';
import type { ChemistryProblemSpec, ProblemAttemptResponse } from '../../../types/problemBank';

export const ProblemBankWorkstation: React.FC = () => {
  const [problems, setProblems] = useState<ChemistryProblemSpec[]>([]);
  const [domain, setDomain] = useState<string>('');
  const [selectedId, setSelectedId] = useState<string>('eq-02');
  const [answerInput, setAnswerInput] = useState<string>('4.96');
  const [gradeResult, setGradeResult] = useState<ProblemAttemptResponse | null>(null);

  useEffect(() => {
    void problemBankService.listProblems(domain || undefined).then((items) => {
      setProblems(items);
      if (items.length > 0 && !items.some((p) => p.id === selectedId)) {
        setSelectedId(items[0].id);
      }
    });
  }, [domain, selectedId]);

  const activeProblem = problems.find((p) => p.id === selectedId) ?? problems[0];

  const handleGrade = async () => {
    if (!activeProblem) return;
    const numeric = Number(answerInput);
    if (Number.isNaN(numeric)) return;
    const res = await problemBankService.gradeAttempt({
      problem_id: activeProblem.id,
      submitted_answer: numeric,
    });
    setGradeResult(res);
  };

  return (
    <div className="space-y-4 rounded-xl border border-slate-700/60 bg-slate-900/70 p-5 text-slate-100">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="text-lg font-semibold text-indigo-300">
            Multi-Domain Chemistry Problem &amp; Worked-Solution Bank
          </h2>
          <p className="text-xs text-slate-400">
            Interactive numerical grading with tolerance checks across equilibrium, kinetics, electrochemistry, quantum &amp; spectroscopy
          </p>
        </div>
        <select
          value={domain}
          onChange={(e) => {
            setDomain(e.target.value);
            setGradeResult(null);
          }}
          className="rounded border border-slate-700 bg-slate-800 px-2.5 py-1.5 text-xs"
        >
          <option value="">All Domains</option>
          <option value="equilibrium">Equilibrium</option>
          <option value="kinetics">Kinetics</option>
          <option value="electrochemistry">Electrochemistry</option>
          <option value="quantum">Quantum</option>
          <option value="spectroscopy">Spectroscopy</option>
        </select>
      </div>

      {activeProblem && (
        <div className="space-y-3 rounded-lg bg-slate-800/80 p-4">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>
              {activeProblem.domain.toUpperCase()} • {activeProblem.difficulty}
            </span>
            <span>Equation: {activeProblem.equation}</span>
          </div>
          <div className="text-sm font-medium text-slate-100">{activeProblem.title}</div>
          <p className="text-xs text-slate-300">{activeProblem.prompt}</p>

          <div className="flex flex-wrap items-center gap-2 pt-1">
            <select
              value={selectedId}
              onChange={(e) => {
                setSelectedId(e.target.value);
                setGradeResult(null);
              }}
              className="rounded border border-slate-700 bg-slate-900 px-2 py-1.5 text-xs"
            >
              {problems.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.title}
                </option>
              ))}
            </select>
            <input
              type="text"
              value={answerInput}
              onChange={(e) => setAnswerInput(e.target.value)}
              placeholder={`Answer (${activeProblem.units})`}
              className="w-36 rounded border border-slate-700 bg-slate-900 px-2.5 py-1.5 text-xs"
            />
            <button
              type="button"
              onClick={() => void handleGrade()}
              className="rounded bg-indigo-500 px-3 py-1.5 text-xs font-medium text-white hover:bg-indigo-400"
            >
              Check Answer
            </button>
          </div>

          {gradeResult && (
            <div
              className={`rounded-md p-3 text-xs ${
                gradeResult.correct
                  ? 'bg-emerald-500/15 text-emerald-200'
                  : 'bg-rose-500/15 text-rose-200'
              }`}
            >
              <div className="font-semibold">
                {gradeResult.correct ? 'Correct!' : 'Incorrect'} (Expected: {gradeResult.expected_answer}{' '}
                {gradeResult.units})
              </div>
              <div className="mt-1 text-slate-300">{gradeResult.worked_solution}</div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
