import React, { useState, useEffect, useCallback } from 'react';
import {
  quizService,
  QuizDetailItem,
  QuizSummaryItem,
  QuestionCheckResult,
  QuizAttemptResult,
} from '../../services/quizService';
import { ReactionPathwaySvg } from './ReactionPathwaySvg';

export const QuizView: React.FC = () => {
  const [quizzes, setQuizzes] = useState<QuizSummaryItem[]>([]);
  const [activeQuizId, setActiveQuizId] = useState<string>('quiz-sn2-mechanisms');
  const [quiz, setQuiz] = useState<QuizDetailItem | null>(null);
  const [currentIndex, setCurrentIndex] = useState<number>(0);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [feedbackMap, setFeedbackMap] = useState<Record<string, QuestionCheckResult>>({});
  const [showHint, setShowHint] = useState<boolean>(false);
  const [timeLeft, setTimeLeft] = useState<number>(1800);
  const [initialDuration, setInitialDuration] = useState<number>(1800);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [submissionResult, setSubmissionResult] = useState<QuizAttemptResult | null>(null);

  useEffect(() => {
    let mounted = true;
    quizService.listQuizzes().then((items) => {
      if (mounted && items.length > 0) {
        setQuizzes(items);
      }
    });
    return () => {
      mounted = false;
    };
  }, []);

  const loadQuiz = useCallback(async (quizId: string) => {
    setIsLoading(true);
    setSubmissionResult(null);
    setShowHint(false);
    setAnswers({});
    setFeedbackMap({});
    setCurrentIndex(0);
    try {
      const detail = await quizService.getQuiz(quizId);
      setQuiz(detail);
      setTimeLeft(detail.timeLimitSeconds);
      setInitialDuration(detail.timeLimitSeconds);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    loadQuiz(activeQuizId);
  }, [activeQuizId, loadQuiz]);

  // Countdown timer
  useEffect(() => {
    if (submissionResult || isLoading) return;
    const timer = setInterval(() => {
      setTimeLeft((prev) => Math.max(0, prev - 1));
    }, 1000);
    return () => clearInterval(timer);
  }, [submissionResult, isLoading]);

  const formatTimer = (seconds: number) => {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m}:${s < 10 ? '0' : ''}${s}`;
  };

  if (isLoading || !quiz || quiz.questions.length === 0) {
    return (
      <div className="p-8 max-w-5xl mx-auto text-center text-on-surface-variant">
        Loading chemistry assessment module...
      </div>
    );
  }

  const currentQ = quiz.questions[currentIndex] || quiz.questions[0];
  const selectedOptionId = answers[currentQ.id] || '';
  const currentFeedback = feedbackMap[currentQ.id];

  const liveEstimatedScore = quiz.questions.reduce((acc, q) => {
    const fb = feedbackMap[q.id];
    return acc + (fb?.isCorrect ? q.points : 0);
  }, 0);

  const handleSelectOption = async (optionId: string) => {
    if (submissionResult) return;
    setAnswers((prev) => ({
      ...prev,
      [currentQ.id]: optionId,
    }));
    const checkRes = await quizService.checkQuestion(quiz.id, currentQ.id, optionId);
    setFeedbackMap((prev) => ({
      ...prev,
      [currentQ.id]: checkRes,
    }));
  };

  const handleNext = () => {
    if (currentIndex < quiz.questions.length - 1) {
      setCurrentIndex((prev) => prev + 1);
      setShowHint(false);
    }
  };

  const handlePrev = () => {
    if (currentIndex > 0) {
      setCurrentIndex((prev) => prev - 1);
      setShowHint(false);
    }
  };

  const handleSubmitAssessment = async () => {
    if (isSubmitting) return;
    setIsSubmitting(true);
    try {
      const elapsedSeconds = Math.max(1, initialDuration - timeLeft);
      const result = await quizService.submitQuiz(quiz, answers, elapsedSeconds);
      setSubmissionResult(result);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="flex flex-col w-full h-full">
      {/* Domain Assessment Selector Bar */}
      {quizzes.length > 0 && (
        <div className="px-space-md lg:px-space-lg py-2 bg-surface-container-low border-b border-surface-container-high flex items-center gap-2 overflow-x-auto">
          <span className="font-label-sm text-[11px] uppercase font-bold text-outline whitespace-nowrap mr-1">
            ACS Assessments:
          </span>
          {quizzes.map((item) => {
            const active = item.id === activeQuizId;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveQuizId(item.id)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-colors ${
                  active
                    ? 'bg-primary text-on-primary shadow-xs'
                    : 'bg-surface-container-lowest text-on-surface-variant hover:text-on-surface border border-surface-container-high'
                }`}
              >
                {item.courseCode}: {item.domain}
              </button>
            );
          })}
        </div>
      )}

      {/* Top Assessment Header */}
      <section className="px-space-md lg:px-space-lg py-3 bg-surface-container-lowest border-b border-surface-container-low shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-lg bg-tertiary-fixed text-on-tertiary-fixed flex items-center justify-center font-bold">
            <span className="material-symbols-outlined text-[20px]">quiz</span>
          </div>
          <div>
            <h1 className="font-headline-sm text-body-md font-bold text-on-surface">
              {quiz.title}
            </h1>
            <span className="font-body-sm text-body-sm text-on-surface-variant">
              {quiz.courseCode} • {quiz.totalQuestions} Questions ({quiz.totalPoints} Points) • {quiz.difficulty}
            </span>
          </div>
        </div>

        {/* Question Palette & Timer */}
        <div className="flex items-center gap-4 flex-wrap">
          <div className="flex items-center gap-1">
            {quiz.questions.map((qItem, i) => {
              const isAnswered = Boolean(answers[qItem.id]);
              const isActive = i === currentIndex;

              return (
                <div
                  key={qItem.id}
                  onClick={() => {
                    setCurrentIndex(i);
                    setShowHint(false);
                  }}
                  className={`h-2 rounded-full cursor-pointer transition-all ${
                    isActive
                      ? 'w-10 bg-primary-container shadow-xs'
                      : isAnswered
                      ? 'w-7 bg-secondary'
                      : 'w-6 bg-surface-container-high'
                  }`}
                  title={`Question ${qItem.number}: ${isActive ? 'Active' : isAnswered ? 'Answered' : 'Unanswered'}`}
                />
              );
            })}
          </div>

          <div className="flex items-center gap-1.5 px-3 py-1 rounded-lg bg-surface-container font-code-sm text-code-sm font-bold text-on-surface">
            <span className="material-symbols-outlined text-[16px] text-error">timer</span>
            <span>{formatTimer(timeLeft)}</span>
          </div>
        </div>
      </section>

      {/* Main Assessment Split View */}
      <div className="max-w-7xl mx-auto w-full p-space-md lg:p-space-lg">
        {submissionResult && (
          <div className="mb-6 bg-surface-container-lowest border border-emerald-500/40 rounded-xl p-5 shadow-sm space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <div className="text-xs font-semibold uppercase text-emerald-700">
                  Graded Submission Recorded
                </div>
                <h2 className="text-xl font-bold text-on-surface">
                  {submissionResult.earnedPoints} / {submissionResult.maxPoints} Points ({submissionResult.scorePercent}%) — {submissionResult.gradeTier}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => loadQuiz(activeQuizId)}
                className="px-4 py-2 rounded-lg bg-primary text-on-primary text-xs font-semibold hover:opacity-90"
              >
                Retake Assessment
              </button>
            </div>

            {submissionResult.newlyUnlockedBadges.length > 0 && (
              <div className="p-3 rounded-lg bg-amber-50 border border-amber-200 text-amber-950 text-xs space-y-1">
                <div className="font-bold">Newly Unlocked Chemistry Badges:</div>
                <div className="flex flex-wrap gap-2">
                  {submissionResult.newlyUnlockedBadges.map((b) => (
                    <span key={b.badgeCode} className="px-2.5 py-1 rounded-full bg-amber-200/70 font-semibold">
                      {b.title} (+{b.xpReward} XP)
                    </span>
                  ))}
                </div>
              </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
              {submissionResult.questionResults.map((qr) => (
                <div
                  key={qr.questionId}
                  className={`p-3 rounded-lg border text-xs ${
                    qr.isCorrect
                      ? 'bg-emerald-50/70 border-emerald-200 text-emerald-950'
                      : 'bg-error-container/30 border-error-container text-on-error-container'
                  }`}
                >
                  <div className="font-bold flex justify-between">
                    <span>Q{qr.number}: {qr.topic}</span>
                    <span>{qr.earnedPoints}/{qr.maxPoints} pts</span>
                  </div>
                  <p className="mt-1 opacity-90">{qr.rationale}</p>
                </div>
              ))}
            </div>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-space-lg items-start">
          {/* Center Workspace (Col 8) */}
          <section className="lg:col-span-8 flex flex-col gap-space-md">
            <article className="bg-surface-container-lowest rounded-xl p-space-md lg:p-space-lg border border-surface-container-low shadow-sm flex flex-col gap-space-md">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="px-2.5 py-1 rounded-full bg-surface-container text-on-surface-variant font-label-sm text-label-sm font-semibold">
                    {currentQ.topic}
                  </span>
                  <span className="px-2.5 py-1 rounded-full bg-secondary-fixed text-on-secondary-fixed-variant font-code-sm text-code-sm font-medium">
                    {currentQ.subtopic}
                  </span>
                  <span className="px-2 py-0.5 rounded-full bg-error-container/60 text-error font-code-sm text-code-sm font-semibold">
                    Difficulty: {currentQ.difficulty}
                  </span>
                </div>

                <span className="font-code-sm text-code-sm text-outline font-semibold">
                  Points: {currentQ.points}
                </span>
              </div>

              <div className="space-y-1.5">
                <div className="font-label-sm text-[11px] text-outline uppercase font-semibold">
                  Question {currentQ.number} of {quiz.totalQuestions}
                </div>
                <h2 className="font-headline-sm text-headline-sm text-on-surface font-semibold leading-relaxed">
                  {currentQ.prompt}
                </h2>
              </div>

              {quiz.id === 'quiz-sn2-mechanisms' && currentQ.id === 'q-6' && (
                <ReactionPathwaySvg />
              )}

              <div className="space-y-3 pt-2">
                <span className="font-label-sm text-[11px] text-outline uppercase font-semibold">
                  Select Best Chemical Response:
                </span>

                <div className="space-y-2.5">
                  {currentQ.options.map((opt) => {
                    const isSelected = selectedOptionId === opt.id;
                    const checked = currentFeedback?.selectedOptionId === opt.id;
                    return (
                      <div
                        key={opt.id}
                        onClick={() => handleSelectOption(opt.id)}
                        className={`p-3.5 rounded-xl border cursor-pointer transition-all ${
                          isSelected
                            ? 'bg-primary-fixed/20 border-primary ring-1 ring-primary shadow-xs'
                            : 'bg-surface-container-lowest border-surface-container-high hover:bg-surface-container-low'
                        }`}
                      >
                        <div className="flex items-start gap-3">
                          <input
                            type="radio"
                            name={`q-${currentQ.id}`}
                            checked={isSelected}
                            onChange={() => handleSelectOption(opt.id)}
                            className="mt-1 accent-primary w-4 h-4"
                          />
                          <div className="flex-1">
                            <div className="font-label-md text-label-md font-bold text-on-surface">
                              {opt.label}
                            </div>
                            <div className="font-body-sm text-body-sm text-on-surface-variant mt-0.5">
                              {opt.nomenclature}
                            </div>

                            {checked && currentFeedback && (
                              <div
                                className={`mt-2.5 p-2.5 rounded-lg text-body-sm font-body-sm ${
                                  currentFeedback.isCorrect
                                    ? 'bg-emerald-50 text-emerald-900 border border-emerald-200'
                                    : 'bg-error-container/40 text-on-error-container border border-error-container'
                                }`}
                              >
                                <div className="font-bold mb-0.5 flex items-center gap-1">
                                  <span className="material-symbols-outlined text-[16px]">
                                    {currentFeedback.isCorrect ? 'check_circle' : 'cancel'}
                                  </span>
                                  <span>
                                    {currentFeedback.isCorrect ? 'Correct Scientific Rationale' : 'Diagnostic Rationale'}
                                  </span>
                                </div>
                                <p className="leading-relaxed">{currentFeedback.rationale}</p>
                              </div>
                            )}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className="flex items-center justify-between pt-3 border-t border-surface-container-low">
                <button
                  type="button"
                  onClick={() => setShowHint(!showHint)}
                  className="flex items-center gap-1.5 text-primary hover:underline font-label-md text-label-md font-semibold"
                >
                  <span className="material-symbols-outlined text-[18px]">lightbulb</span>
                  <span>{showHint ? 'Hide Hint' : 'View Mechanistic Hint'}</span>
                </button>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={handlePrev}
                    disabled={currentIndex === 0}
                    className="px-3.5 py-1.5 rounded-lg bg-surface-container text-on-surface hover:bg-surface-container-high transition-colors font-label-md text-label-md disabled:opacity-50"
                  >
                    Previous
                  </button>
                  <button
                    type="button"
                    onClick={handleNext}
                    disabled={currentIndex === quiz.questions.length - 1}
                    className="px-4 py-1.5 rounded-lg bg-primary-container text-on-primary hover:bg-primary transition-colors font-label-md text-label-md font-semibold disabled:opacity-50"
                  >
                    Next Question
                  </button>
                </div>
              </div>

              {showHint && (
                <div className="p-3 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 text-body-sm space-y-1">
                  <span className="font-bold flex items-center gap-1">
                    <span className="material-symbols-outlined text-[16px]">tips_and_updates</span>
                    Hint:
                  </span>
                  <p>{currentQ.hint}</p>
                </div>
              )}
            </article>
          </section>

          {/* Right Sidebar: Assessment Summary (Col 4) */}
          <aside className="lg:col-span-4 space-y-space-md">
            <div className="bg-surface-container-lowest rounded-xl p-space-md border border-surface-container-low shadow-sm space-y-3">
              <h3 className="font-headline-sm text-label-md font-bold text-on-surface">
                Assessment Summary
              </h3>

              <div className="p-3 rounded-lg bg-surface-container-low flex items-center justify-between font-code-sm">
                <span className="text-on-surface-variant">Completed Questions</span>
                <span className="font-bold text-primary">
                  {Object.keys(answers).length} / {quiz.totalQuestions}
                </span>
              </div>

              <div className="p-3 rounded-lg bg-surface-container-low flex items-center justify-between font-code-sm">
                <span className="text-on-surface-variant">Validated Score</span>
                <span className="font-bold text-emerald-600">
                  {submissionResult ? submissionResult.earnedPoints : liveEstimatedScore} / {quiz.totalPoints} Pts
                </span>
              </div>

              <button
                type="button"
                disabled={isSubmitting || Boolean(submissionResult)}
                onClick={handleSubmitAssessment}
                className="w-full py-2.5 rounded-xl bg-primary-container text-on-primary font-label-md text-label-md font-semibold hover:bg-primary transition-colors shadow-xs disabled:opacity-50"
              >
                {isSubmitting
                  ? 'Grading Assessment...'
                  : submissionResult
                  ? 'Assessment Submitted'
                  : 'Submit Assessment'}
              </button>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
};
